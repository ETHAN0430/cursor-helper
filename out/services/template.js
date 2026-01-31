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
exports.getCommandTemplate = getCommandTemplate;
exports.clearTemplateCache = clearTemplateCache;
const path = __importStar(require("path"));
const fs_1 = require("fs");
const state_1 = require("../state");
const constants_1 = require("../constants");
const logger_1 = require("../utils/logger");
const templateCache = new Map();
/**
 * 获取错误模板内容
 */
function getErrorTemplate(templateName, errorMessage, version) {
    const title = constants_1.ERROR_TEMPLATE_TITLES[templateName] || 'AI Command';
    const errorTemplate = `# ${title}\n\n⚠️ 模板文件加载失败，请检查插件安装。\n\n错误信息: ${errorMessage}`;
    return version ? `<!-- Cursor Helper Version: ${version} -->\n\n${errorTemplate}` : errorTemplate;
}
/**
 * 添加版本标记到模板内容
 */
function addVersionMarker(content, version) {
    const versionMarker = `<!-- Cursor Helper Version: ${version} -->\n\n`;
    if (constants_1.VERSION_MARKER_REPLACE_PATTERN.test(content)) {
        return content.replace(constants_1.VERSION_MARKER_REPLACE_PATTERN, versionMarker);
    }
    return versionMarker + content;
}
/**
 * 构建缓存键
 */
function buildCacheKey(templateName, version) {
    return `${templateName}:${version || 'no-version'}`;
}
/**
 * 检查缓存是否有效
 */
function isCacheValid(cached, version) {
    if (!cached) {
        return false;
    }
    // 如果没有指定版本，或缓存版本匹配，则缓存有效
    if (!version) {
        return true;
    }
    return cached.version === version;
}
/**
 * 读取模板文件内容
 */
async function readTemplateFile(templateName, version) {
    const state = (0, state_1.getExtensionState)();
    const templatePath = path.join(state.extensionPath, 'src', constants_1.TEMPLATES_DIR, templateName);
    let templateContent = await fs_1.promises.readFile(templatePath, 'utf-8');
    if (version) {
        templateContent = addVersionMarker(templateContent, version);
    }
    return templateContent;
}
/**
 * 获取命令模板内容（从文件读取，带缓存）
 */
async function getCommandTemplate(templateName = 'review.md', version) {
    const cacheKey = buildCacheKey(templateName, version);
    // 检查缓存
    const cached = templateCache.get(cacheKey);
    if (isCacheValid(cached, version) && cached) {
        return cached.content;
    }
    try {
        const templateContent = await readTemplateFile(templateName, version);
        // 更新缓存
        templateCache.set(cacheKey, { content: templateContent, version });
        return templateContent;
    }
    catch (error) {
        const errorMessage = (0, logger_1.getErrorMessage)(error);
        (0, logger_1.log)(`读取模板文件 ${templateName} 失败: ${errorMessage}`, 'error');
        const errorTemplate = getErrorTemplate(templateName, errorMessage, version);
        // 错误模板不缓存，避免缓存错误状态
        return errorTemplate;
    }
}
/**
 * 清除模板缓存
 */
function clearTemplateCache() {
    templateCache.clear();
}
//# sourceMappingURL=template.js.map