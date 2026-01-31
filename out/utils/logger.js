"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getErrorMessage = getErrorMessage;
exports.log = log;
const state_1 = require("../state");
/**
 * 统一错误处理：提取错误消息
 * @param error 错误对象
 * @returns 错误消息字符串
 */
function getErrorMessage(error) {
    if (error instanceof Error) {
        return error.message;
    }
    if (typeof error === 'string') {
        return error;
    }
    if (error && typeof error === 'object' && 'message' in error) {
        return String(error.message);
    }
    return String(error);
}
/**
 * 日志级别前缀映射
 */
const LOG_LEVEL_PREFIX = {
    error: '[ERROR]',
    warn: '[WARN]',
    info: '[INFO]',
};
/**
 * 验证日志消息
 */
function validateLogMessage(message) {
    return !!message && typeof message === 'string' && message.trim() !== '';
}
/**
 * 日志记录函数
 * @param message 日志消息
 * @param level 日志级别，默认为 'info'
 */
function log(message, level = 'info') {
    if (!validateLogMessage(message)) {
        console.warn('[Logger] 日志消息无效，已忽略');
        return;
    }
    const timestamp = new Date().toISOString();
    const prefix = LOG_LEVEL_PREFIX[level];
    const logLine = `${timestamp} ${prefix} ${message}`;
    try {
        const state = (0, state_1.getExtensionState)();
        const channel = state.outputChannel;
        channel.appendLine(logLine);
        // 错误级别同时输出到控制台
        if (level === 'error') {
            console.error(logLine);
        }
    }
    catch (error) {
        // 如果扩展状态未初始化，直接输出到控制台
        // 记录初始化失败的错误，但不抛出，确保日志功能降级可用
        const fallbackMessage = `[${level.toUpperCase()}] ${message}`;
        if (level === 'error') {
            console.error(fallbackMessage);
            console.error('[Logger] 扩展状态未初始化，使用控制台输出');
        }
        else {
            console.log(fallbackMessage);
        }
    }
}
//# sourceMappingURL=logger.js.map