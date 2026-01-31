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
exports.migrateOldPathToNewPath = migrateOldPathToNewPath;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs_1 = require("fs");
const logger_1 = require("../utils/logger");
const logger_2 = require("../utils/logger");
/**
 * 迁移旧路径 cursor-helper 到新路径 .cursor-helper
 * 在启动时自动执行，静默模式（不显示用户消息）
 */
async function migrateOldPathToNewPath(silent = true) {
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders || workspaceFolders.length === 0) {
        return;
    }
    (0, logger_1.log)('开始检查并迁移旧路径 cursor-helper 到新路径 .cursor-helper');
    let successCount = 0;
    let failCount = 0;
    let skipCount = 0;
    for (const folder of workspaceFolders) {
        const workspaceRoot = folder.uri.fsPath;
        const oldPath = path.join(workspaceRoot, 'cursor-helper');
        const newPath = path.join(workspaceRoot, '.cursor-helper');
        try {
            // 检查旧路径是否存在
            let oldPathExists = false;
            try {
                const stats = await fs_1.promises.stat(oldPath);
                oldPathExists = stats.isDirectory();
            }
            catch {
                // 旧路径不存在，跳过
                skipCount++;
                continue;
            }
            if (!oldPathExists) {
                skipCount++;
                continue;
            }
            // 检查新路径是否已存在
            let newPathExists = false;
            try {
                const stats = await fs_1.promises.stat(newPath);
                newPathExists = stats.isDirectory();
            }
            catch {
                // 新路径不存在，可以迁移
            }
            if (newPathExists) {
                // 新路径已存在，记录警告但不迁移（避免覆盖）
                (0, logger_1.log)(`工作区 ${folder.name}: 新路径 .cursor-helper 已存在，跳过迁移旧路径 cursor-helper`, 'warn');
                skipCount++;
                continue;
            }
            // 执行迁移：重命名目录
            await fs_1.promises.rename(oldPath, newPath);
            (0, logger_1.log)(`工作区 ${folder.name}: 成功将 cursor-helper 迁移到 .cursor-helper`);
            successCount++;
            if (!silent) {
                vscode.window.showInformationMessage(`已自动迁移：${folder.name} 工作区的 cursor-helper 目录已重命名为 .cursor-helper`, { modal: false });
            }
        }
        catch (error) {
            const errorMessage = (0, logger_2.getErrorMessage)(error);
            (0, logger_1.log)(`工作区 ${folder.name}: 迁移 cursor-helper 失败: ${errorMessage}`, 'error');
            failCount++;
            if (!silent) {
                vscode.window.showWarningMessage(`迁移失败：${folder.name} 工作区的 cursor-helper 目录迁移失败: ${errorMessage}`, { modal: false });
            }
        }
    }
    (0, logger_1.log)(`路径迁移检查完成：成功 ${successCount} 个，失败 ${failCount} 个，跳过 ${skipCount} 个`);
}
//# sourceMappingURL=migration.js.map