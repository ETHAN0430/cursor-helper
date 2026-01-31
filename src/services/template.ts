import * as path from 'path';
import { promises as fs } from 'fs';
import { getExtensionState } from '../state';
import { 
    TEMPLATES_DIR, 
    ERROR_TEMPLATE_TITLES, 
    VERSION_MARKER_REPLACE_PATTERN 
} from '../constants';
import { log, getErrorMessage } from '../utils/logger';

// ==================== 模板管理 ====================
interface CachedTemplate {
    content: string;
    version?: string;
}

const templateCache = new Map<string, CachedTemplate>();

/**
 * 获取错误模板内容
 */
function getErrorTemplate(templateName: string, errorMessage: string, version?: string): string {
    const title = ERROR_TEMPLATE_TITLES[templateName] || 'AI Command';
    const errorTemplate = `# ${title}\n\n⚠️ 模板文件加载失败，请检查插件安装。\n\n错误信息: ${errorMessage}`;
    return version ? `<!-- Cursor Helper Version: ${version} -->\n\n${errorTemplate}` : errorTemplate;
}

/**
 * 添加版本标记到模板内容
 */
function addVersionMarker(content: string, version: string): string {
    const versionMarker = `<!-- Cursor Helper Version: ${version} -->\n\n`;
    if (VERSION_MARKER_REPLACE_PATTERN.test(content)) {
        return content.replace(VERSION_MARKER_REPLACE_PATTERN, versionMarker);
    }
    return versionMarker + content;
}

/**
 * 构建缓存键
 */
function buildCacheKey(templateName: string, version?: string): string {
    return `${templateName}:${version || 'no-version'}`;
}

/**
 * 检查缓存是否有效
 */
function isCacheValid(cached: CachedTemplate | undefined, version?: string): boolean {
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
async function readTemplateFile(templateName: string, version?: string): Promise<string> {
    const state = getExtensionState();
    const templatePath = path.join(state.extensionPath, 'src', TEMPLATES_DIR, templateName);
    let templateContent = await fs.readFile(templatePath, 'utf-8');
    
    if (version) {
        templateContent = addVersionMarker(templateContent, version);
    }
    
    return templateContent;
}

/**
 * 获取命令模板内容（从文件读取，带缓存）
 */
export async function getCommandTemplate(templateName: string = 'review.md', version?: string): Promise<string> {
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
    } catch (error: unknown) {
        const errorMessage = getErrorMessage(error);
        log(`读取模板文件 ${templateName} 失败: ${errorMessage}`, 'error');
        const errorTemplate = getErrorTemplate(templateName, errorMessage, version);
        // 错误模板不缓存，避免缓存错误状态
        return errorTemplate;
    }
}

/**
 * 清除模板缓存
 */
export function clearTemplateCache(): void {
    templateCache.clear();
}

