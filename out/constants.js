"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INIT_CONTEXT_DEFAULT = exports.INIT_CONTEXT_WORKSPACE_CHANGE = exports.INIT_CONTEXT_DELAYED = exports.INIT_CONTEXT_ACTIVATION = exports.DELETE_COMMAND_CANCEL_BUTTON = exports.DELETE_COMMAND_CONFIRM_BUTTON = exports.DELETE_COMMAND_CONFIRM_MESSAGE = exports.WORKSPACE_WATCHER_DEBOUNCE_MS = exports.ACTIVATION_MESSAGE_DELAY_MS = exports.ERROR_TEMPLATE_TITLES = exports.DEFAULT_VERSION = exports.GITIGNORE_VERSION_MARKER_REPLACE_PATTERN = exports.GITIGNORE_VERSION_MARKER_PATTERN = exports.VERSION_MARKER_REPLACE_PATTERN = exports.VERSION_MARKER_PATTERN = exports.CURSOR_HELPER_DIR = exports.TEMPLATES_DIR = exports.COMMANDS_DIR = exports.CURSOR_DIR = exports.CONTENT_LENGTH_TOLERANCE = exports.LEGACY_COMMAND_FILES = exports.DEPRECATED_FILES = exports.TEMPLATE_FILES = exports.OUTPUT_CHANNEL_NAME = exports.INITIALIZATION_DELAY_MS = void 0;
// ==================== 配置常量 ====================
exports.INITIALIZATION_DELAY_MS = 1000;
exports.OUTPUT_CHANNEL_NAME = 'Cursor Helper';
exports.TEMPLATE_FILES = ['review.md', 'fix.md', 'help.md', 'generate-rule.md', 'organize-rules.md'];
// 已废弃的文件列表（早期版本创建但没有版本标记的文件）
exports.DEPRECATED_FILES = ['import-rule.md'];
// 历史命令文件（无需再维护，命中就直接删除）
exports.LEGACY_COMMAND_FILES = [...exports.DEPRECATED_FILES];
// 内容长度对比容差（用于判断文件是否与模板接近）
exports.CONTENT_LENGTH_TOLERANCE = 0.15;
// 目录和路径常量
exports.CURSOR_DIR = '.cursor';
exports.COMMANDS_DIR = 'commands';
exports.TEMPLATES_DIR = 'templates';
exports.CURSOR_HELPER_DIR = '.cursor-helper'; // Cursor Helper 生成文件的根目录
// 版本标记相关常量
exports.VERSION_MARKER_PATTERN = /<!--\s*Cursor Helper Version:\s*([^\s]+)\s*-->/i;
exports.VERSION_MARKER_REPLACE_PATTERN = /<!--\s*Cursor Helper Version:\s*[^\s]+\s*-->\s*\n?/i;
// Gitignore 版本标记相关常量
exports.GITIGNORE_VERSION_MARKER_PATTERN = /#\s*Cursor Helper Version:\s*([^\s]+)/i;
exports.GITIGNORE_VERSION_MARKER_REPLACE_PATTERN = /#\s*Cursor Helper Version:\s*[^\s]+\s*\n?/i;
// 默认版本号
exports.DEFAULT_VERSION = '0.0.0';
// 错误模板标题映射
exports.ERROR_TEMPLATE_TITLES = {
    'fix.md': 'AI Code Fix Command',
    'help.md': 'AI Help Command',
    'generate-rule.md': 'AI Rule Generate Command',
    'organize-rules.md': 'AI Rules Organize Command',
    'review.md': 'AI Code Review Command',
};
// ==================== 扩展生命周期常量 ====================
exports.ACTIVATION_MESSAGE_DELAY_MS = exports.INITIALIZATION_DELAY_MS + 500;
exports.WORKSPACE_WATCHER_DEBOUNCE_MS = 500;
// ==================== 命令确认对话框 ====================
exports.DELETE_COMMAND_CONFIRM_MESSAGE = '确定要清空无效命令文件吗？此操作不可恢复。';
exports.DELETE_COMMAND_CONFIRM_BUTTON = '清空';
exports.DELETE_COMMAND_CANCEL_BUTTON = '取消';
// ==================== 初始化上下文标识 ====================
exports.INIT_CONTEXT_ACTIVATION = '激活时';
exports.INIT_CONTEXT_DELAYED = '延迟';
exports.INIT_CONTEXT_WORKSPACE_CHANGE = '工作区变化后';
exports.INIT_CONTEXT_DEFAULT = '初始化';
//# sourceMappingURL=constants.js.map