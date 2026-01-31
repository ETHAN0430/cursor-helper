"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isFileNotFoundError = isFileNotFoundError;
exports.debounce = debounce;
exports.validatePath = validatePath;
exports.ensureDirectoryExists = ensureDirectoryExists;
exports.shouldWriteFile = shouldWriteFile;
const fs_1 = require("fs");
const logger_1 = require("./logger");
/**
 * 检查错误是否为文件系统错误
 */
function isFileSystemError(error) {
    return error instanceof Error && 'code' in error;
}
/**
 * 检查错误是否为文件不存在错误
 */
function isFileNotFoundError(error) {
    return isFileSystemError(error) && error.code === 'ENOENT';
}
/**
 * 防抖函数，用于延迟执行函数调用，避免频繁触发
 * @param func 要防抖的函数
 * @param delay 延迟时间（毫秒），默认 500ms
 * @returns 防抖后的函数
 */
function debounce(func, delay = 500) {
    if (delay < 0) {
        throw new Error(`防抖延迟时间必须 >= 0，当前值: ${delay}`);
    }
    let timeoutId;
    return function (...args) {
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
function validatePath(path, paramName = '路径') {
    if (!path || typeof path !== 'string' || path.trim() === '') {
        throw new Error(`${paramName}无效: ${path}`);
    }
}
/**
 * 确保目录存在，如果不存在则创建
 * @param dirPath 目录路径
 * @throws 如果创建目录失败，会抛出错误
 */
async function ensureDirectoryExists(dirPath) {
    validatePath(dirPath, '目录路径');
    try {
        await fs_1.promises.access(dirPath);
    }
    catch (error) {
        // 目录不存在，尝试创建
        if (!isFileNotFoundError(error)) {
            // 其他错误（如权限问题）直接抛出
            const errorMessage = (0, logger_1.getErrorMessage)(error);
            (0, logger_1.log)(`访问目录失败: ${dirPath}, 错误: ${errorMessage}`, 'error');
            throw new Error(`无法访问目录 "${dirPath}": ${errorMessage}`);
        }
        try {
            await fs_1.promises.mkdir(dirPath, { recursive: true });
        }
        catch (mkdirError) {
            const errorMessage = (0, logger_1.getErrorMessage)(mkdirError);
            (0, logger_1.log)(`创建目录失败: ${dirPath}, 错误: ${errorMessage}`, 'error');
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
async function shouldWriteFile(filePath, newContent) {
    validatePath(filePath, '文件路径');
    if (typeof newContent !== 'string') {
        throw new Error('新内容必须是字符串类型');
    }
    try {
        await fs_1.promises.access(filePath);
        const existingContent = await fs_1.promises.readFile(filePath, 'utf-8');
        return existingContent !== newContent;
    }
    catch (error) {
        // 文件不存在，需要写入
        if (isFileNotFoundError(error)) {
            return true;
        }
        // 其他错误（如权限问题）也返回 true，让调用方处理
        const errorMessage = (0, logger_1.getErrorMessage)(error);
        (0, logger_1.log)(`检查文件是否需要写入时出错: ${filePath}, 错误: ${errorMessage}`, 'warn');
        return true;
    }
}
//# sourceMappingURL=file.js.map