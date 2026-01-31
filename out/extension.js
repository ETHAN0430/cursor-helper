"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const constants_1 = require("./constants");
const state_1 = require("./state");
const logger_1 = require("./utils/logger");
const file_1 = require("./utils/file");
const command_1 = require("./services/command");
const ignore_1 = require("./services/ignore");
const template_1 = require("./services/template");
// ==================== 扩展生命周期 ====================
/**
 * 定时器资源管理器
 * 统一管理所有定时器资源，确保正确清理
 */
class TimerManager {
    constructor() {
        this.timers = new Set();
    }
    /**
     * 创建定时器并自动管理
     * @param callback 回调函数
     * @param delay 延迟时间（毫秒）
     * @returns 定时器引用，可用于取消
     */
    setTimeout(callback, delay) {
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
    clearTimeout(timer) {
        if (this.timers.has(timer)) {
            clearTimeout(timer);
            this.timers.delete(timer);
        }
    }
    /**
     * 清理所有定时器
     */
    clearAll() {
        this.timers.forEach(timer => clearTimeout(timer));
        this.timers.clear();
    }
    /**
     * 获取当前活跃的定时器数量
     */
    getActiveCount() {
        return this.timers.size;
    }
    /**
     * 检查是否有活跃的定时器
     */
    hasActiveTimers() {
        return this.timers.size > 0;
    }
}
/**
 * 初始化状态管理器
 * 防止重复初始化，跟踪初始化状态
 */
class InitializationManager {
    constructor() {
        this.isInitializing = false;
        this.hasInitialized = false;
    }
    /**
     * 执行初始化（带防重复逻辑）
     * @param initializer 初始化函数
     * @param context 初始化上下文
     */
    async execute(initializer, context) {
        if (this.isInitializing) {
            (0, logger_1.log)(`初始化已在进行中，跳过 ${context}`, 'info');
            return;
        }
        // 激活时的初始化只执行一次
        if (this.hasInitialized && context === constants_1.INIT_CONTEXT_ACTIVATION) {
            (0, logger_1.log)('初始化已完成，跳过重复初始化', 'info');
            return;
        }
        this.isInitializing = true;
        try {
            await initializer();
            this.hasInitialized = true;
        }
        catch (error) {
            const errorMsg = (0, logger_1.getErrorMessage)(error);
            (0, logger_1.log)(`${context}初始化失败: ${errorMsg}`, 'error');
            throw error;
        }
        finally {
            this.isInitializing = false;
        }
    }
    /**
     * 重置初始化状态（用于工作区变化时）
     */
    reset() {
        this.hasInitialized = false;
        this.isInitializing = false;
    }
    /**
     * 检查是否已初始化
     */
    isInitialized() {
        return this.hasInitialized;
    }
}
// 全局资源管理
const timerManager = new TimerManager();
const initManager = new InitializationManager();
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
function wrapCommandHandler(handler, errorMessage) {
    return async () => {
        try {
            await handler();
        }
        catch (error) {
            const errorMsg = (0, logger_1.getErrorMessage)(error);
            const fullMessage = `${errorMessage}: ${errorMsg}`;
            (0, logger_1.log)(fullMessage, 'error');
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
};
/**
 * 注册所有扩展命令
 * @param context 扩展上下文
 * @returns 所有注册的命令 Disposable 数组
 */
function registerCommands(context) {
    const disposables = [];
    // 注册命令：初始化 Cursor 命令文件
    disposables.push(vscode.commands.registerCommand(COMMAND_IDS.INIT_COMMAND, wrapCommandHandler(command_1.initializeCommandFiles, '初始化命令文件失败')));
    // 注册命令：清空无效命令（带确认对话框）
    disposables.push(vscode.commands.registerCommand(COMMAND_IDS.DELETE_COMMAND, wrapCommandHandler(async () => {
        const confirm = await vscode.window.showWarningMessage(constants_1.DELETE_COMMAND_CONFIRM_MESSAGE, { modal: true }, constants_1.DELETE_COMMAND_CONFIRM_BUTTON, constants_1.DELETE_COMMAND_CANCEL_BUTTON);
        if (confirm === constants_1.DELETE_COMMAND_CONFIRM_BUTTON) {
            await (0, command_1.deleteCommandFiles)();
        }
    }, '清空命令文件失败')));
    // 注册命令：管理 Gitignore 文件
    disposables.push(vscode.commands.registerCommand(COMMAND_IDS.MANAGE_GITIGNORE, wrapCommandHandler(ignore_1.manageIgnoreFiles, '管理 Gitignore 文件失败')));
    return disposables;
}
/**
 * 执行初始化命令文件（带错误处理和状态管理）
 * @param context 初始化上下文
 */
async function executeInitialization(context = constants_1.INIT_CONTEXT_DEFAULT) {
    await initManager.execute(async () => {
        await (0, command_1.initializeCommandFiles)();
    }, context);
}
/**
 * 安全执行初始化（捕获错误，不抛出）
 * @param context 初始化上下文
 */
async function safeExecuteInitialization(context) {
    try {
        await executeInitialization(context);
    }
    catch (error) {
        const errorMsg = (0, logger_1.getErrorMessage)(error);
        (0, logger_1.log)(`${context}初始化失败: ${errorMsg}`, 'error');
        // 不抛出错误，避免影响扩展激活流程
    }
}
/**
 * 初始化命令文件（智能等待工作区就绪）
 */
function initializeWhenReady() {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (workspaceFolders && workspaceFolders.length > 0) {
        // 工作区已加载，立即执行（不阻塞）
        safeExecuteInitialization(constants_1.INIT_CONTEXT_ACTIVATION);
    }
    else {
        // 工作区未加载，延迟执行
        timerManager.setTimeout(() => {
            safeExecuteInitialization(constants_1.INIT_CONTEXT_DELAYED);
        }, constants_1.INITIALIZATION_DELAY_MS);
    }
}
/**
 * 显示启动提示消息
 * @param version 扩展版本号
 * @returns Disposable 用于清理定时器
 */
function showActivationMessage(version) {
    const message = `Cursor Helper 已激活（版本 ${version}）！💡 输入 /help 获取操作指引`;
    const timer = timerManager.setTimeout(() => {
        vscode.window.showInformationMessage(message, { modal: false });
    }, constants_1.ACTIVATION_MESSAGE_DELAY_MS);
    // 返回一个 Disposable 用于清理定时器
    return new vscode.Disposable(() => {
        timerManager.clearTimeout(timer);
    });
}
/**
 * 设置工作区监听器
 * @returns 工作区监听器的 Disposable
 */
function setupWorkspaceWatcher() {
    const debouncedInitialize = (0, file_1.debounce)(() => {
        // 工作区变化时重置初始化状态，允许重新初始化
        initManager.reset();
        safeExecuteInitialization(constants_1.INIT_CONTEXT_WORKSPACE_CHANGE);
    }, constants_1.WORKSPACE_WATCHER_DEBOUNCE_MS);
    return vscode.workspace.onDidChangeWorkspaceFolders(() => {
        debouncedInitialize();
    });
}
/**
 * 清理所有资源
 */
function cleanupResources() {
    timerManager.clearAll();
    initManager.reset();
}
/**
 * 扩展激活函数
 * @param context VSCode 扩展上下文
 */
function activate(context) {
    try {
        // 初始化扩展状态
        (0, state_1.initializeExtensionState)(context);
        const currentVersion = context.extension.packageJSON.version;
        (0, logger_1.log)(`Cursor Helper 插件已激活，版本: ${currentVersion}`);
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
    }
    catch (error) {
        const errorMsg = (0, logger_1.getErrorMessage)(error);
        (0, logger_1.log)(`扩展激活失败: ${errorMsg}`, 'error');
        // 即使激活失败，也尝试清理已创建的资源
        cleanupResources();
        throw error;
    }
}
/**
 * 扩展停用函数
 */
function deactivate() {
    (0, logger_1.log)('Cursor Helper 插件已停用');
    try {
        // 清理所有资源
        cleanupResources();
        // 插件卸载时自动删除所有命令文件（静默模式，不显示用户消息）
        // deleteAll=true 表示删除所有命令文件，包括当前版本的
        (0, command_1.deleteCommandFiles)(true, true).catch(error => {
            const errorMsg = (0, logger_1.getErrorMessage)(error);
            (0, logger_1.log)(`卸载时删除命令文件失败: ${errorMsg}`, 'warn');
            // 不阻止清理流程继续执行
        });
        (0, template_1.clearTemplateCache)();
        (0, state_1.cleanupExtensionState)();
    }
    catch (error) {
        const errorMsg = (0, logger_1.getErrorMessage)(error);
        (0, logger_1.log)(`扩展停用清理失败: ${errorMsg}`, 'error');
        // 即使清理失败，也尝试清理剩余资源
        cleanupResources();
    }
}
//# sourceMappingURL=extension.js.map