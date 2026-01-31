import { promises as fs } from 'fs';
import { log, getErrorMessage } from './logger';

/**
 * 文件系统错误代码类型
 */
type FileSystemErrorCode = 'ENOENT' | 'EACCES' | 'EEXIST' | 'EMFILE' | 'ENOSPC' | string;

/**
 * 文件系统错误接口
 */
interface FileSystemError extends Error {
    code?: FileSystemErrorCode;
}

/**
 * 检查错误是否为文件系统错误
 */
function isFileSystemError(error: unknown): error is FileSystemError {
    return error instanceof Error && 'code' in error;
}

/**
 * 检查错误是否为文件不存在错误
 */
export function isFileNotFoundError(error: unknown): boolean {
    return isFileSystemError(error) && error.code === 'ENOENT';
}

/**
 * 防抖函数，用于延迟执行函数调用，避免频繁触发
 * @param func 要防抖的函数
 * @param delay 延迟时间（毫秒），默认 500ms
 * @returns 防抖后的函数
 */
export function debounce<T extends (...args: any[]) => any>(
    func: T,
    delay: number = 500
): (...args: Parameters<T>) => void {
    if (delay < 0) {
        throw new Error(`防抖延迟时间必须 >= 0，当前值: ${delay}`);
    }

    let timeoutId: NodeJS.Timeout | undefined;
    
    return function (this: any, ...args: Parameters<T>) {
        if (timeoutId) {
            clearTimeout(timeoutId);
        }
        timeoutId = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}

/**
 * 验证路径参数
 */
export function validatePath(path: string, paramName: string = '路径'): void {
    if (!path || typeof path !== 'string' || path.trim() === '') {
        throw new Error(`${paramName}无效: ${path}`);
    }
}

/**
 * 确保目录存在，如果不存在则创建
 * @param dirPath 目录路径
 * @throws 如果创建目录失败，会抛出错误
 */
export async function ensureDirectoryExists(dirPath: string): Promise<void> {
    validatePath(dirPath, '目录路径');

    try {
        await fs.access(dirPath);
    } catch (error) {
        // 目录不存在，尝试创建
        if (!isFileNotFoundError(error)) {
            // 其他错误（如权限问题）直接抛出
            const errorMessage = getErrorMessage(error);
            log(`访问目录失败: ${dirPath}, 错误: ${errorMessage}`, 'error');
            throw new Error(`无法访问目录 "${dirPath}": ${errorMessage}`);
        }

        try {
            await fs.mkdir(dirPath, { recursive: true });
        } catch (mkdirError) {
            const errorMessage = getErrorMessage(mkdirError);
            log(`创建目录失败: ${dirPath}, 错误: ${errorMessage}`, 'error');
            throw new Error(`无法创建目录 "${dirPath}": ${errorMessage}`);
        }
    }
}

/**
 * 检查文件是否需要写入（比较文件内容）
 * @param filePath 文件路径
 * @param newContent 新内容
 * @returns 如果文件不存在或内容不同返回 true，否则返回 false
 */
export async function shouldWriteFile(filePath: string, newContent: string): Promise<boolean> {
    validatePath(filePath, '文件路径');

    if (typeof newContent !== 'string') {
        throw new Error('新内容必须是字符串类型');
    }

    try {
        await fs.access(filePath);
        const existingContent = await fs.readFile(filePath, 'utf-8');
        return existingContent !== newContent;
    } catch (error) {
        // 文件不存在，需要写入
        if (isFileNotFoundError(error)) {
            return true;
        }
        // 其他错误（如权限问题）也返回 true，让调用方处理
        const errorMessage = getErrorMessage(error);
        log(`检查文件是否需要写入时出错: ${filePath}, 错误: ${errorMessage}`, 'warn');
        return true;
    }
}

