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
exports.writeCommandFilesToDirectory = writeCommandFilesToDirectory;
exports.generateInitResultMessage = generateInitResultMessage;
exports.deleteCommandFiles = deleteCommandFiles;
exports.initializeCommandFiles = initializeCommandFiles;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs_1 = require("fs");
const constants_1 = require("../constants");
const state_1 = require("../state");
const logger_1 = require("../utils/logger");
const file_1 = require("../utils/file");
const version_1 = require("../utils/version");
const template_1 = require("./template");
const ignore_1 = require("./ignore");
// ==================== 常量定义 ====================
const USER_HOME_ENV_VARS = ['HOME', 'USERPROFILE'];
/**
 * 加载所有模板文件到 Map
 */
async function loadTemplates(currentVersion) {
    const templateMap = new Map();
    try {
        const templatePromises = constants_1.TEMPLATE_FILES.map(async (templateName) => {
            const content = await (0, template_1.getCommandTemplate)(templateName, currentVersion);
            return { name: templateName, content };
        });
        const templates = await Promise.all(templatePromises);
        templates.forEach(({ name, content }) => {
            templateMap.set(name, content);
        });
        (0, logger_1.log)(`成功读取 ${templates.length} 个模板文件（版本: ${currentVersion}）`);
    }
    catch (error) {
        (0, logger_1.log)(`读取模板文件失败: ${(0, logger_1.getErrorMessage)(error)}`, 'error');
    }
    return templateMap;
}
/**
 * 写入命令文件到指定目录
 */
async function writeCommandFilesToDirectory(commandsDir, templateMap, currentVersion) {
    await (0, file_1.ensureDirectoryExists)(commandsDir);
    let skipped = 0;
    let written = 0;
    const writeTasks = constants_1.TEMPLATE_FILES.map(async (templateName) => {
        const filePath = path.join(commandsDir, templateName);
        const templateContent = templateMap.get(templateName) || await (0, template_1.getCommandTemplate)(templateName, currentVersion);
        const isVersionMatch = await (0, version_1.checkCommandFileVersion)(filePath, currentVersion);
        if (isVersionMatch) {
            (0, logger_1.log)(`命令文件 ${templateName} 版本已是最新，跳过覆盖`);
            skipped++;
            return;
        }
        const needWrite = await (0, file_1.shouldWriteFile)(filePath, templateContent);
        if (needWrite) {
            await fs_1.promises.writeFile(filePath, templateContent, 'utf-8');
            written++;
        }
    });
    await Promise.all(writeTasks);
    return { skipped, written };
}
/**
 * 获取用户主目录路径
 */
function getUserHomePath() {
    for (const envVar of USER_HOME_ENV_VARS) {
        const homePath = process.env[envVar];
        if (homePath) {
            return homePath;
        }
    }
    return null;
}
/**
 * 生成初始化结果消息
 */
function generateInitResultMessage(successCount, skippedCount, failCount, currentVersion) {
    if (successCount > 0) {
        if (skippedCount > 0) {
            return failCount > 0
                ? `已为 ${successCount} 个位置创建/更新命令文件，${skippedCount} 个已是最新版本跳过，${failCount} 个失败`
                : `已为 ${successCount} 个位置创建/更新命令文件，${skippedCount} 个已是最新版本跳过`;
        }
        else {
            const fileList = constants_1.TEMPLATE_FILES.join(', ');
            return failCount > 0
                ? `已为 ${successCount} 个位置创建命令文件（${fileList}），${failCount} 个失败`
                : `已为 ${successCount} 个位置创建/更新命令文件（${fileList}）`;
        }
    }
    else if (skippedCount > 0 && failCount === 0) {
        return `所有命令文件已是最新版本（${currentVersion}），无需更新`;
    }
    else if (failCount > 0) {
        return `创建命令文件失败: ${failCount} 个`;
    }
    return null;
}
/**
 * 判断文件是否为历史命令文件
 */
function isLegacyCommandFile(fileName) {
    return constants_1.LEGACY_COMMAND_FILES.includes(fileName);
}
/**
 * 判断文件是否为已知模板文件
 */
function isKnownTemplateFile(fileName, templateNameSet) {
    return templateNameSet.has(fileName);
}
/**
 * 获取模板长度（带缓存）
 */
async function getTemplateLength(templateName, currentVersion, cache) {
    if (cache.has(templateName)) {
        return cache.get(templateName);
    }
    const templateContent = await (0, template_1.getCommandTemplate)(templateName, currentVersion);
    const length = Math.max(templateContent.length, 1);
    cache.set(templateName, length);
    return length;
}
/**
 * 判断在卸载模式下是否应删除文件
 */
async function shouldDeleteInUninstallMode(filePath, fileName, templateNameSet) {
    const content = await fs_1.promises.readFile(filePath, 'utf-8');
    const fileVersion = (0, version_1.extractVersionFromContent)(content);
    // 删除所有已知模板文件
    if (isKnownTemplateFile(fileName, templateNameSet)) {
        (0, logger_1.log)(`命令文件 ${fileName} 属于插件模板文件，准备删除（卸载模式）`);
        return true;
    }
    // 删除所有带版本标记的文件（可能是插件生成的）
    if (fileVersion) {
        (0, logger_1.log)(`命令文件 ${fileName} 含有 Cursor Helper 版本标记，准备删除（卸载模式）`);
        return true;
    }
    // 删除历史命令文件
    if (isLegacyCommandFile(fileName)) {
        (0, logger_1.log)(`命令文件 ${fileName} 命中历史列表，准备删除（卸载模式）`);
        return true;
    }
    // 其他文件保留
    (0, logger_1.log)(`命令文件 ${fileName} 未识别为插件文件，保留`);
    return false;
}
/**
 * 判断已知模板文件是否应删除
 */
async function shouldDeleteKnownTemplateFile(filePath, fileName, currentVersion, templateLengthCache) {
    const content = await fs_1.promises.readFile(filePath, 'utf-8');
    const templateLength = await getTemplateLength(fileName, currentVersion, templateLengthCache);
    const diffRatio = Math.abs(content.length - templateLength) / templateLength;
    if (diffRatio <= constants_1.CONTENT_LENGTH_TOLERANCE) {
        (0, logger_1.log)(`命令文件 ${fileName} 与模板长度差异 ${diffRatio.toFixed(2)}，判定为一致，跳过删除`);
        return false;
    }
    const fileVersion = (0, version_1.extractVersionFromContent)(content);
    if (!fileVersion) {
        (0, logger_1.log)(`命令文件 ${fileName} 缺少版本标记且与模板差异较大，删除`);
        return true;
    }
    const versionCompare = (0, version_1.compareVersions)(currentVersion, fileVersion);
    if (versionCompare > 0) {
        (0, logger_1.log)(`命令文件 ${fileName} 版本较低（${fileVersion}），将删除后重新生成`);
        return true;
    }
    (0, logger_1.log)(`命令文件 ${fileName} 版本（${fileVersion}）不低于当前版本（${currentVersion}），保留`);
    return false;
}
/**
 * 判断是否应删除命令文件
 */
async function shouldDeleteCommandFile(filePath, fileName, currentVersion, deleteAll, templateNameSet, templateLengthCache) {
    // 卸载模式：删除所有插件相关文件
    if (deleteAll) {
        return shouldDeleteInUninstallMode(filePath, fileName, templateNameSet);
    }
    // 正常模式：只删除无效命令文件
    if (isLegacyCommandFile(fileName)) {
        (0, logger_1.log)(`命令文件 ${fileName} 命中历史列表，准备删除`);
        return true;
    }
    if (isKnownTemplateFile(fileName, templateNameSet)) {
        return shouldDeleteKnownTemplateFile(filePath, fileName, currentVersion, templateLengthCache);
    }
    // 未知文件：如果带版本标记则删除
    const content = await fs_1.promises.readFile(filePath, 'utf-8');
    const fileVersion = (0, version_1.extractVersionFromContent)(content);
    if (fileVersion) {
        (0, logger_1.log)(`未知命令文件 ${fileName} 含有 Cursor Helper 标签，删除`);
        return true;
    }
    (0, logger_1.log)(`未知命令文件 ${fileName} 未识别为插件文件，保留`);
    return false;
}
/**
 * 删除命令目录中的文件
 */
async function deleteFilesInDirectory(commandsDir, files, shouldDelete) {
    const filesToDelete = [];
    // 并行检查哪些文件需要删除
    const checkResults = await Promise.allSettled(files.map(async (file) => {
        const filePath = path.join(commandsDir, file);
        try {
            const shouldDeleteFile = await shouldDelete(filePath, file);
            return { file, shouldDelete: shouldDeleteFile };
        }
        catch (error) {
            (0, logger_1.log)(`检测命令文件 ${filePath} 是否需要删除时出错: ${(0, logger_1.getErrorMessage)(error)}`, 'warn');
            return { file, shouldDelete: false };
        }
    }));
    // 收集需要删除的文件
    for (const result of checkResults) {
        if (result.status === 'fulfilled' && result.value.shouldDelete) {
            filesToDelete.push(result.value.file);
        }
    }
    if (filesToDelete.length === 0) {
        return [];
    }
    // 并行删除文件
    await Promise.allSettled(filesToDelete.map(async (file) => {
        const filePath = path.join(commandsDir, file);
        try {
            await fs_1.promises.unlink(filePath);
            (0, logger_1.log)(`已删除命令文件: ${filePath}`);
        }
        catch (error) {
            (0, logger_1.log)(`删除命令文件 ${filePath} 失败: ${(0, logger_1.getErrorMessage)(error)}`, 'error');
        }
    }));
    return filesToDelete;
}
/**
 * 处理单个命令目录
 */
async function processCommandDirectory(folderName, commandsDir, currentVersion, deleteAll, templateNameSet, templateLengthCache, stats) {
    try {
        await fs_1.promises.access(commandsDir);
    }
    catch {
        (0, logger_1.log)(`${folderName} 的命令目录不存在，跳过删除`);
        stats.notFoundCount++;
        return;
    }
    let files;
    try {
        files = await fs_1.promises.readdir(commandsDir);
    }
    catch (error) {
        (0, logger_1.log)(`读取目录 ${commandsDir} 失败: ${(0, logger_1.getErrorMessage)(error)}`, 'error');
        stats.failCount++;
        return;
    }
    if (files.length === 0) {
        (0, logger_1.log)(`${folderName} 的命令目录为空`);
        stats.notFoundCount++;
        return;
    }
    const shouldDelete = (filePath, fileName) => shouldDeleteCommandFile(filePath, fileName, currentVersion, deleteAll, templateNameSet, templateLengthCache);
    const filesToDelete = await deleteFilesInDirectory(commandsDir, files, shouldDelete);
    if (filesToDelete.length === 0) {
        (0, logger_1.log)(`${folderName} 没有需要清理的命令文件`);
        return;
    }
    stats.deletedCount += filesToDelete.length;
    // 如果目录为空，删除目录
    try {
        const remainingFiles = await fs_1.promises.readdir(commandsDir);
        if (remainingFiles.length === 0) {
            await fs_1.promises.rmdir(commandsDir);
            (0, logger_1.log)(`已删除空目录: ${commandsDir}`);
        }
    }
    catch (error) {
        (0, logger_1.log)(`检查目录 ${commandsDir} 是否为空时出错: ${(0, logger_1.getErrorMessage)(error)}`, 'warn');
    }
}
/**
 * 清空无效命令文件（删除历史命令、低版本命令、未知但带标记的命令）
 * @param silent 是否静默模式，静默模式下不显示用户消息
 * @param deleteAll 是否删除所有命令文件（包括当前版本），用于插件卸载场景
 */
async function deleteCommandFiles(silent = false, deleteAll = false) {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    const state = (0, state_1.getExtensionState)();
    const currentVersion = state.extensionContext.extension.packageJSON?.version || constants_1.DEFAULT_VERSION;
    (0, logger_1.log)('开始清空无效命令文件');
    const stats = {
        deletedCount: 0,
        failCount: 0,
        notFoundCount: 0,
    };
    const templateLengthCache = new Map();
    const templateNameSet = new Set(constants_1.TEMPLATE_FILES);
    if (workspaceFolders && workspaceFolders.length > 0) {
        for (const folder of workspaceFolders) {
            await processCommandDirectory(folder.name, path.join(folder.uri.fsPath, constants_1.CURSOR_DIR, constants_1.COMMANDS_DIR), currentVersion, deleteAll, templateNameSet, templateLengthCache, stats);
        }
    }
    else {
        const userHome = getUserHomePath();
        if (!userHome) {
            (0, logger_1.log)('无法获取用户主目录，跳过全局命令文件删除', 'warn');
            if (!silent) {
                vscode.window.showWarningMessage('无法获取用户主目录，已跳过全局命令文件删除');
            }
            return;
        }
        await processCommandDirectory('用户目录', path.join(userHome, constants_1.CURSOR_DIR, constants_1.COMMANDS_DIR), currentVersion, deleteAll, templateNameSet, templateLengthCache, stats);
    }
    if (!silent) {
        if (stats.deletedCount > 0) {
            const message = stats.failCount > 0
                ? `已删除 ${stats.deletedCount} 个命令文件，另有 ${stats.failCount} 个删除失败`
                : `已成功删除 ${stats.deletedCount} 个命令文件`;
            vscode.window.showInformationMessage(message);
        }
        else if (stats.failCount > 0) {
            vscode.window.showWarningMessage(`清空命令文件时出现 ${stats.failCount} 个错误，详情请查看输出`);
        }
        else if (stats.notFoundCount > 0) {
            vscode.window.showInformationMessage('没有找到需要删除的命令文件');
        }
    }
}
/**
 * 初始化所有工作区的命令文件
 */
async function initializeCommandFiles() {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    const state = (0, state_1.getExtensionState)();
    const currentVersion = state.extensionContext.extension.packageJSON?.version || constants_1.DEFAULT_VERSION;
    (0, logger_1.log)(`开始初始化命令文件，当前插件版本: ${currentVersion}`);
    // 先清理已废弃的文件（静默模式，不显示用户消息）
    try {
        await deleteCommandFiles(true);
    }
    catch (error) {
        (0, logger_1.log)(`清理已废弃文件时出错: ${(0, logger_1.getErrorMessage)(error)}`, 'warn');
        // 不阻止初始化流程继续执行
    }
    let successCount = 0;
    let failCount = 0;
    let skippedCount = 0;
    // 并行读取所有模板文件（带版本标记）
    (0, logger_1.log)('开始并行读取模板文件...');
    const templateMap = await loadTemplates(currentVersion);
    // 如果有工作区文件夹，为每个工作区创建命令文件
    if (workspaceFolders && workspaceFolders.length > 0) {
        const workspacePromises = workspaceFolders.map(async (folder) => {
            try {
                const workspaceRoot = folder.uri.fsPath;
                const commandsDir = path.join(workspaceRoot, constants_1.CURSOR_DIR, constants_1.COMMANDS_DIR);
                const result = await writeCommandFilesToDirectory(commandsDir, templateMap, currentVersion);
                skippedCount += result.skipped;
                return { success: true, folderName: folder.name };
            }
            catch (error) {
                (0, logger_1.log)(`初始化工作区 ${folder.name} 失败: ${(0, logger_1.getErrorMessage)(error)}`, 'error');
                return { success: false, folderName: folder.name };
            }
        });
        const results = await Promise.all(workspacePromises);
        results.forEach((result) => {
            if (result.success) {
                successCount++;
            }
            else {
                failCount++;
            }
        });
        // 启动时自动更新 .gitignore 文件（检查规则是否存在，不存在则追加，静默模式）
        try {
            (0, logger_1.log)('启动时自动执行 gitignore 文件管理');
            await (0, ignore_1.manageIgnoreFiles)(true);
            (0, logger_1.log)('gitignore 文件管理执行完成');
        }
        catch (error) {
            (0, logger_1.log)(`启动时更新 .gitignore 文件失败: ${(0, logger_1.getErrorMessage)(error)}`, 'warn');
            // 不阻止初始化流程继续执行
        }
    }
    else {
        // 非工作区情况下，在用户目录创建命令文件
        const userHome = getUserHomePath();
        if (!userHome) {
            (0, logger_1.log)('无法获取用户主目录，跳过全局命令文件创建', 'warn');
            vscode.window.showWarningMessage('无法获取用户主目录，已跳过全局命令文件创建');
            return;
        }
        try {
            const globalCommandsDir = path.join(userHome, constants_1.CURSOR_DIR, constants_1.COMMANDS_DIR);
            const result = await writeCommandFilesToDirectory(globalCommandsDir, templateMap, currentVersion);
            skippedCount += result.skipped;
            successCount++;
            const filePaths = constants_1.TEMPLATE_FILES.map(name => path.join(globalCommandsDir, name));
            (0, logger_1.log)(`已在用户目录创建命令文件: ${filePaths.join(', ')}`);
        }
        catch (error) {
            (0, logger_1.log)(`在用户目录创建命令文件失败: ${(0, logger_1.getErrorMessage)(error)}`, 'error');
            failCount++;
        }
        try {
            await (0, ignore_1.manageIgnoreFiles)(true, [{ rootPath: userHome, folderName: '用户目录' }]);
        }
        catch (error) {
            (0, logger_1.log)(`在用户目录管理忽略文件失败: ${(0, logger_1.getErrorMessage)(error)}`, 'warn');
        }
    }
    // 显示结果消息
    const message = generateInitResultMessage(successCount, skippedCount, failCount, currentVersion);
    if (message) {
        if (failCount > 0 && successCount === 0) {
            vscode.window.showErrorMessage(message);
        }
        else {
            vscode.window.showInformationMessage(message);
        }
    }
}
//# sourceMappingURL=command.js.map