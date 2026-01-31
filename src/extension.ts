import * as vscode from 'vscode';
import {
    INITIALIZATION_DELAY_MS,
    ACTIVATION_MESSAGE_DELAY_MS,
    WORKSPACE_WATCHER_DEBOUNCE_MS,
    DELETE_COMMAND_CONFIRM_MESSAGE,
    DELETE_COMMAND_CONFIRM_BUTTON,
    DELETE_COMMAND_CANCEL_BUTTON,
    INIT_CONTEXT_ACTIVATION,
    INIT_CONTEXT_DELAYED,
    INIT_CONTEXT_WORKSPACE_CHANGE,
    INIT_CONTEXT_DEFAULT,
} from './constants';
import { initializeExtensionState, cleanupExtensionState } from './state';
import { log, getErrorMessage } from './utils/logger';
import { debounce } from './utils/file';
import { initializeCommandFiles, deleteCommandFiles } from './services/command';
import { manageIgnoreFiles } from './services/ignore';
import { clearTemplateCache } from './services/template';

// ==================== 扩展生命周期 ====================

/**
 * 定时器资源管理器
 * 统一管理所有定时器资源，确保正确清理
 */
class TimerManager {
    private readonly timers = new Set<NodeJS.Timeout>();

    /**
     * 创建定时器并自动管理
     * @param callback 回调函数
     * @param delay 延迟时间（毫秒）
     * @returns 定时器引用，可用于取消
     */
    setTimeout(callback: () => void, delay: number): NodeJS.Timeout {
        if (delay < 0) {
            throw new Error(`定时器延迟时间必须 >= 0，当前值: ${delay}`);
        }

        const timer = setTimeout(() => {
            this.timers.delete(timer);
            callback();
        }, delay);
        
        this.timers.add(timer);
        return timer;
    }

    /**
     * 取消指定的定时器
     * @param timer 要取消的定时器
     */
    clearTimeout(timer: NodeJS.Timeout): void {
        if (this.timers.has(timer)) {
            clearTimeout(timer);
            this.timers.delete(timer);
        }
    }

    /**
     * 清理所有定时器
     */
    clearAll(): void {
        this.timers.forEach(timer => clearTimeout(timer));
        this.timers.clear();
    }

    /**
     * 获取当前活跃的定时器数量
     */
    getActiveCount(): number {
        return this.timers.size;
    }

    /**
     * 检查是否有活跃的定时器
     */
    hasActiveTimers(): boolean {
        return this.timers.size > 0;
    }
}

/**
 * 初始化上下文类型
 */
type InitContext = typeof INIT_CONTEXT_ACTIVATION | typeof INIT_CONTEXT_DELAYED | typeof INIT_CONTEXT_WORKSPACE_CHANGE | typeof INIT_CONTEXT_DEFAULT;

/**
 * 初始化状态管理器
 * 防止重复初始化，跟踪初始化状态
 */
class InitializationManager {
    private isInitializing = false;
    private hasInitialized = false;

    /**
     * 执行初始化（带防重复逻辑）
     * @param initializer 初始化函数
     * @param context 初始化上下文
     */
    async execute(initializer: () => Promise<void>, context: InitContext): Promise<void> {
        if (this.isInitializing) {
            log(`初始化已在进行中，跳过 ${context}`, 'info');
            return;
        }

        // 激活时的初始化只执行一次
        if (this.hasInitialized && context === INIT_CONTEXT_ACTIVATION) {
            log('初始化已完成，跳过重复初始化', 'info');
            return;
        }

        this.isInitializing = true;
        try {
            await initializer();
            this.hasInitialized = true;
        } catch (error) {
            const errorMsg = getErrorMessage(error);
            log(`${context}初始化失败: ${errorMsg}`, 'error');
            throw error;
        } finally {
            this.isInitializing = false;
        }
    }

    /**
     * 重置初始化状态（用于工作区变化时）
     */
    reset(): void {
        this.hasInitialized = false;
        this.isInitializing = false;
    }

    /**
     * 检查是否已初始化
     */
    isInitialized(): boolean {
        return this.hasInitialized;
    }
}

// 全局资源管理
const timerManager = new TimerManager();
const initManager = new InitializationManager();

/**
 * 命令处理函数类型
 */
type CommandHandler = () => Promise<void>;

/**
 * 包装异步命令处理函数，统一错误处理
 * 
 * 该函数用于包装异步命令处理函数，提供统一的错误处理机制。
 * 当命令执行失败时，会自动记录错误日志并显示错误消息给用户。
 * 
 * @param handler - 要包装的异步命令处理函数，必须返回 Promise<void>
 * @param errorMessage - 错误消息前缀，当命令执行失败时会显示为 "{errorMessage}: {实际错误信息}"
 * @returns 包装后的命令处理函数，返回类型为 CommandHandler（即 () => Promise<void>）
 * 
 * @example
 * ```typescript
 * const wrappedHandler = wrapCommandHandler(
 *   async () => { await someCommand(); },
 *   '执行命令失败'
 * );
 * await wrappedHandler(); // 如果失败，会显示 "执行命令失败: {错误信息}"
 * ```
 */
function wrapCommandHandler(
    handler: CommandHandler,
    errorMessage: string
): CommandHandler {
    return async () => {
        try {
            await handler();
        } catch (error) {
            const errorMsg = getErrorMessage(error);
            const fullMessage = `${errorMessage}: ${errorMsg}`;
            log(fullMessage, 'error');
            vscode.window.showErrorMessage(fullMessage);
        }
    };
}

/**
 * 命令 ID 常量
 */
const COMMAND_IDS = {
    INIT_COMMAND: 'codeReview.initCommand',
    DELETE_COMMAND: 'codeReview.deleteCommand',
    MANAGE_GITIGNORE: 'codeReview.manageGitignore',
} as const;

/**
 * 注册所有扩展命令
 * @param context 扩展上下文
 * @returns 所有注册的命令 Disposable 数组
 */
function registerCommands(context: vscode.ExtensionContext): vscode.Disposable[] {
    const disposables: vscode.Disposable[] = [];

    // 注册命令：初始化 Cursor 命令文件
    disposables.push(
        vscode.commands.registerCommand(
            COMMAND_IDS.INIT_COMMAND,
            wrapCommandHandler(initializeCommandFiles, '初始化命令文件失败')
        )
    );

    // 注册命令：清空无效命令（带确认对话框）
    disposables.push(
        vscode.commands.registerCommand(
            COMMAND_IDS.DELETE_COMMAND,
            wrapCommandHandler(async () => {
                const confirm = await vscode.window.showWarningMessage(
                    DELETE_COMMAND_CONFIRM_MESSAGE,
                    { modal: true },
                    DELETE_COMMAND_CONFIRM_BUTTON,
                    DELETE_COMMAND_CANCEL_BUTTON
                );

                if (confirm === DELETE_COMMAND_CONFIRM_BUTTON) {
                    await deleteCommandFiles();
                }
            }, '清空命令文件失败')
        )
    );

    // 注册命令：管理 Gitignore 文件
    disposables.push(
        vscode.commands.registerCommand(
            COMMAND_IDS.MANAGE_GITIGNORE,
            wrapCommandHandler(manageIgnoreFiles, '管理 Gitignore 文件失败')
        )
    );

    return disposables;
}

/**
 * 执行初始化命令文件（带错误处理和状态管理）
 * @param context 初始化上下文
 */
async function executeInitialization(context: InitContext = INIT_CONTEXT_DEFAULT): Promise<void> {
    await initManager.execute(
        async () => {
            await initializeCommandFiles();
        },
        context
    );
}

/**
 * 安全执行初始化（捕获错误，不抛出）
 * @param context 初始化上下文
 */
async function safeExecuteInitialization(context: InitContext): Promise<void> {
    try {
        await executeInitialization(context);
    } catch (error) {
        const errorMsg = getErrorMessage(error);
        log(`${context}初始化失败: ${errorMsg}`, 'error');
        // 不抛出错误，避免影响扩展激活流程
    }
}

/**
 * 初始化命令文件（智能等待工作区就绪）
 */
function initializeWhenReady(): void {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    
    if (workspaceFolders && workspaceFolders.length > 0) {
        // 工作区已加载，立即执行（不阻塞）
        safeExecuteInitialization(INIT_CONTEXT_ACTIVATION);
    } else {
        // 工作区未加载，延迟执行
        timerManager.setTimeout(() => {
            safeExecuteInitialization(INIT_CONTEXT_DELAYED);
        }, INITIALIZATION_DELAY_MS);
    }
}

/**
 * 显示启动提示消息
 * @param version 扩展版本号
 * @returns Disposable 用于清理定时器
 */
function showActivationMessage(version: string): vscode.Disposable {
    const message = `Cursor Helper 已激活（版本 ${version}）！💡 输入 /help 获取操作指引`;
    
    const timer = timerManager.setTimeout(() => {
        vscode.window.showInformationMessage(message, { modal: false });
    }, ACTIVATION_MESSAGE_DELAY_MS);

    // 返回一个 Disposable 用于清理定时器
    return new vscode.Disposable(() => {
        timerManager.clearTimeout(timer);
    });
}

/**
 * 设置工作区监听器
 * @returns 工作区监听器的 Disposable
 */
function setupWorkspaceWatcher(): vscode.Disposable {
    const debouncedInitialize = debounce(() => {
        // 工作区变化时重置初始化状态，允许重新初始化
        initManager.reset();
        safeExecuteInitialization(INIT_CONTEXT_WORKSPACE_CHANGE);
    }, WORKSPACE_WATCHER_DEBOUNCE_MS);

    return vscode.workspace.onDidChangeWorkspaceFolders(() => {
        debouncedInitialize();
    });
}

/**
 * 清理所有资源
 */
function cleanupResources(): void {
    timerManager.clearAll();
    initManager.reset();
}

/**
 * 扩展激活函数
 * @param context VSCode 扩展上下文
 */
export function activate(context: vscode.ExtensionContext): void {
    try {
        // 初始化扩展状态
        initializeExtensionState(context);
        
        const currentVersion = context.extension.packageJSON.version;
        log(`Cursor Helper 插件已激活，版本: ${currentVersion}`);

        // 显示启动提示（注册清理）
        const messageDisposable = showActivationMessage(currentVersion);
        context.subscriptions.push(messageDisposable);

        // 注册所有命令
        const commandDisposables = registerCommands(context);
        context.subscriptions.push(...commandDisposables);

        // 设置工作区监听器
        const workspaceWatcher = setupWorkspaceWatcher();
        context.subscriptions.push(workspaceWatcher);

        // 执行初始化（不阻塞激活流程）
        initializeWhenReady();
    } catch (error) {
        const errorMsg = getErrorMessage(error);
        log(`扩展激活失败: ${errorMsg}`, 'error');
        // 即使激活失败，也尝试清理已创建的资源
        cleanupResources();
        throw error;
    }
}

/**
 * 扩展停用函数
 */
export function deactivate(): void {
    log('Cursor Helper 插件已停用');
    
    try {
        // 清理所有资源
        cleanupResources();
        
        // 插件卸载时自动删除所有命令文件（静默模式，不显示用户消息）
        // deleteAll=true 表示删除所有命令文件，包括当前版本的
        deleteCommandFiles(true, true).catch(error => {
            const errorMsg = getErrorMessage(error);
            log(`卸载时删除命令文件失败: ${errorMsg}`, 'warn');
            // 不阻止清理流程继续执行
        });
        
        clearTemplateCache();
        cleanupExtensionState();
    } catch (error) {
        const errorMsg = getErrorMessage(error);
        log(`扩展停用清理失败: ${errorMsg}`, 'error');
        // 即使清理失败，也尝试清理剩余资源
        cleanupResources();
    }
}