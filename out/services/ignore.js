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
exports.manageIgnoreFiles = manageIgnoreFiles;
const vscode = __importStar(require("vscode"));
const path = __importStar(require("path"));
const fs_1 = require("fs");
const constants_1 = require("../constants");
const state_1 = require("../state");
const logger_1 = require("../utils/logger");
/**
 * 生成版本标记块
 */
function createVersionMarker(version, title, description) {
    const descriptionLines = description.map(line => `# ${line}`).join('\n');
    const separator = '# ============================================';
    return [
        `# Cursor Helper Version: ${version}`,
        separator,
        `# ${title}`,
        separator,
        descriptionLines,
        separator,
        ''
    ].join('\n');
}
/**
 * 生成 Git 忽略规则内容
 */
function getGitignoreRules(version) {
    const helperDir = constants_1.CURSOR_HELPER_DIR;
    const separator = '# ============================================';
    const header = [
        separator,
        '# Git 忽略规则说明',
        separator,
        '# 本文件用于配置 Git 版本控制系统忽略的文件和目录',
        '# 被忽略的文件不会被 Git 跟踪，也不会被提交到代码仓库',
        '# ',
        '# 作用：',
        '# 1. 减少仓库体积：忽略构建产物、依赖包等大文件',
        '# 2. 保护敏感信息：忽略配置文件、密钥文件等',
        '# 3. 避免冲突：忽略个人配置、临时文件等',
        '# 4. 提高效率：只跟踪源代码和重要文档',
        separator,
        ''
    ].join('\n');
    const versionMarker = createVersionMarker(version, 'Cursor Helper AI 相关文件', [
        '说明：以下规则用于管理 Cursor Helper 插件生成的文件',
        '- 忽略临时文件和中间产物',
        '- 保留重要的评审报告和修复报告',
    ]);
    const rules = [
        '# 忽略 .cursor/commands 目录（Cursor 命令文件）',
        '# 说明：命令文件由插件管理，不需要提交到 Git',
        '.cursor/commands/',
        '',
        `# ${helperDir} 目录：只允许提交报告文件`,
        '# 忽略所有 diff 目录（临时文件）',
        '# 说明：diff 文件是代码对比的中间产物，评审完成后可以删除',
        `${helperDir}/**/diff/`,
        '',
        '# 忽略所有 docs 目录（PRD和技术方案文档）',
        '# 说明：PRD 和技术方案文档通常是临时下载的，不需要提交到 Git',
        `${helperDir}/**/docs/`,
        '',
        '# 忽略 rule_improvements.md（临时规则优化建议文件）',
        '# 说明：规则优化建议是临时文件，用于生成规则，不需要提交',
        `${helperDir}/**/rule_improvements.md`,
        '',
        '# 忽略 fix 目录下的修复计划文件（临时文件）',
        '# 说明：修复计划是修复过程的中间文件，修复完成后可以删除',
        `${helperDir}/**/fix/fix_plan.md`,
        '',
        '# 忽略评审报告中的 files 目录（详细的文件评审报告，diff 报告）',
        '# 说明：文件级别的详细报告通常很大，只保留总结性报告即可',
        `${helperDir}/**/review/reports/files/`,
        '',
        '# 备份文件（.bak）',
        '# ⚠️ 重要提示：如果因为 Cursor 无法访问文件而通过文件操作命令修改文件时，可能会遗留 .bak 备份文件',
        '# 这些备份文件应该被忽略，请记得及时删除遗留的 .bak 文件',
        '*.bak',
        '',
        separator,
        '# 保留的报告文件（这些文件会被提交到 Git）',
        separator,
        '# 说明：以下文件是重要的评审和修复记录，可以提交到 Git 仓库以便团队查看',
        '# ✅ 建议提交到 Git：这些报告文件记录了代码评审和修复的历史，有助于团队协作和代码质量追踪',
        `# - ${helperDir}/**/review/reports/summary/** （总结性评审报告）`,
        `# - ${helperDir}/**/fix/fix_report.md （修复报告）`,
        `# - ${helperDir}/**/organize-rules/** （规则整理报告）`,
        separator,
        ''
    ].join('\n');
    return header + versionMarker + rules;
}
/**
 * 获取 Cursorignore 规则内容（带版本标记）
 * @param version 版本号
 */
function getCursorignoreRules(version) {
    const helperDir = constants_1.CURSOR_HELPER_DIR;
    const separator = '# ============================================';
    const header = [
        separator,
        '# Cursor AI 索引忽略规则说明',
        separator,
        '# 本文件用于配置 Cursor AI 不索引的文件和目录',
        '# 被忽略的文件不会被 AI 读取和分析，减少上下文窗口占用',
        '# ',
        '# 作用：',
        '# 1. 提高 AI 响应速度：减少需要处理的文件数量',
        '# 2. 降低上下文消耗：排除不相关的文件（构建产物、依赖包等）',
        '# 3. 聚焦源代码：让 AI 专注于源代码和重要文档',
        '# 4. 保护隐私：排除敏感配置文件',
        separator,
        ''
    ].join('\n');
    const versionMarker = createVersionMarker(version, 'Cursor Helper 相关文件', [
        '说明：以下规则用于管理 Cursor Helper 插件的文件索引',
        `- 保留 ${helperDir}/ 目录：评审报告和修复报告需要被索引`,
        '- 保留 .cursor/rules/ 目录：规则文件需要被索引和应用',
        '- 保留 .cursor/commands/ 目录：命令文件需要被索引和执行',
    ]);
    const rules = [
        `!${helperDir}/`,
        '!.cursor/rules/',
        '!.cursor/commands/',
        ''
    ].join('\n');
    return header + versionMarker + rules;
}
function getIgnoreRules(kind, version) {
    return kind === 'gitignore' ? getGitignoreRules(version) : getCursorignoreRules(version);
}
function getIgnoreFileName(kind) {
    return kind === 'gitignore' ? '.gitignore' : '.cursorignore';
}
/**
 * 生成忽略文件管理结果消息
 */
function generateIgnoreResultMessage(results, kinds) {
    const messageBlocks = [];
    let hasFailure = false;
    for (const kind of kinds) {
        const kindResults = results.filter(result => result.kind === kind);
        if (kindResults.length === 0) {
            continue;
        }
        const createdFolders = kindResults.filter(r => r.status === 'created').map(r => r.folderName);
        const updatedFolders = kindResults.filter(r => r.status === 'updated').map(r => r.folderName);
        const skippedFolders = kindResults.filter(r => r.status === 'skipped').map(r => r.folderName);
        const failedFolders = kindResults.filter(r => r.status === 'failed').map(r => `${r.folderName}（${r.error}）`);
        if (failedFolders.length > 0) {
            hasFailure = true;
        }
        const segments = [];
        const fileLabel = getIgnoreFileName(kind);
        if (createdFolders.length > 0) {
            segments.push(`创建：${createdFolders.join(', ')}`);
        }
        if (updatedFolders.length > 0) {
            segments.push(`更新：${updatedFolders.join(', ')}`);
        }
        if (skippedFolders.length > 0) {
            segments.push(`已存在：${skippedFolders.join(', ')}`);
        }
        if (failedFolders.length > 0) {
            segments.push(`失败：${failedFolders.join(', ')}`);
        }
        if (segments.length > 0) {
            messageBlocks.push(`${fileLabel}: ${segments.join('；')}`);
        }
    }
    if (messageBlocks.length === 0) {
        return null;
    }
    return {
        message: messageBlocks.join('\n'),
        hasFailure,
    };
}
/**
 * 获取当前插件版本号
 */
function getCurrentVersion() {
    const state = (0, state_1.getExtensionState)();
    return state.extensionContext.extension.packageJSON?.version || constants_1.DEFAULT_VERSION;
}
/**
 * 检查文件是否已包含版本标记
 */
function hasVersionMarker(content) {
    return constants_1.GITIGNORE_VERSION_MARKER_PATTERN.test(content);
}
/**
 * 更新指定目录下的忽略文件
 */
async function updateIgnoreFile(rootPath, kind) {
    const fileName = getIgnoreFileName(kind);
    const filePath = path.join(rootPath, fileName);
    const currentVersion = getCurrentVersion();
    const rules = getIgnoreRules(kind, currentVersion);
    try {
        let existingContent = '';
        let fileExists = true;
        try {
            existingContent = await fs_1.promises.readFile(filePath, 'utf-8');
        }
        catch {
            fileExists = false;
        }
        if (fileExists) {
            if (hasVersionMarker(existingContent)) {
                (0, logger_1.log)(`${fileName} (${filePath}) 已包含 Cursor Helper 规则，跳过`);
                return { status: 'skipped', kind };
            }
            const trimmedContent = existingContent.trimEnd();
            const separator = trimmedContent.endsWith('\n') ? '\n' : '\n\n';
            const newContent = trimmedContent + separator + rules;
            await fs_1.promises.writeFile(filePath, newContent, 'utf-8');
            (0, logger_1.log)(`已更新 ${fileName}: ${filePath}`);
            return { status: 'updated', kind };
        }
        await fs_1.promises.writeFile(filePath, rules, 'utf-8');
        (0, logger_1.log)(`已创建 ${fileName}: ${filePath}`);
        return { status: 'created', kind };
    }
    catch (error) {
        const errorMessage = (0, logger_1.getErrorMessage)(error);
        (0, logger_1.log)(`更新 ${fileName} (${filePath}) 失败: ${errorMessage}`, 'error');
        return { status: 'failed', kind, error: errorMessage };
    }
}
/**
 * 执行忽略文件管理（支持工作区和额外目录）
 */
async function manageIgnoreFiles(silent = false, extraTargets = []) {
    const workspaceFolders = vscode.workspace.workspaceFolders ?? [];
    const workspaceTargets = workspaceFolders.map(folder => ({
        rootPath: folder.uri.fsPath,
        folderName: folder.name,
    }));
    const targets = [...workspaceTargets, ...extraTargets];
    if (targets.length === 0) {
        if (!silent) {
            vscode.window.showWarningMessage('请先打开一个工作区文件夹');
        }
        return;
    }
    (0, logger_1.log)('开始管理忽略文件');
    const kinds = ['gitignore', 'cursorignore'];
    const results = [];
    for (const target of targets) {
        for (const kind of kinds) {
            const result = await updateIgnoreFile(target.rootPath, kind);
            results.push({ ...result, folderName: target.folderName });
        }
    }
    if (silent) {
        return;
    }
    const messageResult = generateIgnoreResultMessage(results, kinds);
    if (messageResult) {
        if (messageResult.hasFailure) {
            vscode.window.showWarningMessage(messageResult.message);
        }
        else {
            vscode.window.showInformationMessage(messageResult.message);
        }
    }
}
//# sourceMappingURL=ignore.js.map