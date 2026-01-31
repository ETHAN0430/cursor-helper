import { promises as fs } from 'fs';
import { VERSION_MARKER_PATTERN } from '../constants';
import { log, getErrorMessage } from './logger';
import { isFileNotFoundError, validatePath } from './file';

/**
 * 验证版本号字符串
 */
function validateVersion(version: string, paramName: string = '版本号'): void {
    if (!version || typeof version !== 'string' || version.trim() === '') {
        throw new Error(`${paramName}无效: ${version}`);
    }
}

/**
 * 比较两个语义化版本号
 * @param a 版本号 a
 * @param b 版本号 b
 * @returns 1 (a>b)、-1 (a<b)、0 (相等)
 * @throws 如果版本号格式无效
 */
export function compareVersions(a: string, b: string): number {
    validateVersion(a, '版本号 a');
    validateVersion(b, '版本号 b');

    const normalize = (version: string): number[] => {
        if (!version.trim()) {
            return [0];
        }
        return version
            .split('.')
            .map(part => {
                const num = parseInt(part.replace(/[^0-9]/g, ''), 10);
                return isNaN(num) ? 0 : num;
            });
    };

    const aParts = normalize(a);
    const bParts = normalize(b);
    const maxLength = Math.max(aParts.length, bParts.length);

    for (let i = 0; i < maxLength; i++) {
        const aVal = aParts[i] ?? 0;
        const bVal = bParts[i] ?? 0;
        if (aVal > bVal) {
            return 1;
        }
        if (aVal < bVal) {
            return -1;
        }
    }
    return 0;
}

/**
 * 从内容中提取版本号
 * @param content 文件内容
 * @returns 提取到的版本号，如果未找到则返回 null
 */
export function extractVersionFromContent(content: string): string | null {
    if (!content || typeof content !== 'string') {
        return null;
    }

    const match = content.match(VERSION_MARKER_PATTERN);
    if (match && match[1]) {
        const version = match[1].trim();
        return version || null;
    }
    return null;
}

/**
 * 检查命令文件版本是否与当前插件版本一致
 * @param filePath 命令文件路径
 * @param currentVersion 当前插件版本号
 * @returns 如果文件版本 >= 当前版本返回 true，否则返回 false
 */
export async function checkCommandFileVersion(filePath: string, currentVersion: string): Promise<boolean> {
    try {
        validatePath(filePath, '文件路径');
        validateVersion(currentVersion, '当前版本号');
    } catch (error) {
        const errorMessage = getErrorMessage(error);
        log(`检查文件版本失败: ${errorMessage}`, 'error');
        return false;
    }

    try {
        await fs.access(filePath);
        const content = await fs.readFile(filePath, 'utf-8');
        const match = content.match(VERSION_MARKER_PATTERN);
        
        if (match && match[1]) {
            const fileVersion = match[1].trim();
            log(`命令文件版本: ${fileVersion}, 当前插件版本: ${currentVersion}`);
            return compareVersions(fileVersion, currentVersion) >= 0;
        }
        
        log(`文件 ${filePath} 中未找到版本标记`, 'warn');
        return false;
    } catch (error) {
        if (isFileNotFoundError(error)) {
            log(`文件不存在: ${filePath}`, 'warn');
        } else {
            const errorMessage = getErrorMessage(error);
            log(`检查文件版本时出错: ${filePath}, 错误: ${errorMessage}`, 'error');
        }
        return false;
    }
}

