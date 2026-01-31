// ==================== 配置常量 ====================
export const INITIALIZATION_DELAY_MS = 1000;
export const OUTPUT_CHANNEL_NAME = 'Cursor Helper';
export const TEMPLATE_FILES = ['review.md', 'fix.md', 'help.md', 'generate-rule.md', 'organize-rules.md'] as const;

// 已废弃的文件列表（早期版本创建但没有版本标记的文件）
export const DEPRECATED_FILES = ['import-rule.md'] as const;

// 历史命令文件（无需再维护，命中就直接删除）
export const LEGACY_COMMAND_FILES: readonly string[] = [...DEPRECATED_FILES];

// 内容长度对比容差（用于判断文件是否与模板接近）
export const CONTENT_LENGTH_TOLERANCE = 0.15;

// 目录和路径常量
export const CURSOR_DIR = '.cursor';
export const COMMANDS_DIR = 'commands';
export const TEMPLATES_DIR = 'templates';
export const CURSOR_HELPER_DIR = '.cursor-helper'; // Cursor Helper 生成文件的根目录

// 版本标记相关常量
export const VERSION_MARKER_PATTERN = /<!--\s*Cursor Helper Version:\s*([^\s]+)\s*-->/i;
export const VERSION_MARKER_REPLACE_PATTERN = /<!--\s*Cursor Helper Version:\s*[^\s]+\s*-->\s*\n?/i;

// Gitignore 版本标记相关常量
export const GITIGNORE_VERSION_MARKER_PATTERN = /#\s*Cursor Helper Version:\s*([^\s]+)/i;
export const GITIGNORE_VERSION_MARKER_REPLACE_PATTERN = /#\s*Cursor Helper Version:\s*[^\s]+\s*\n?/i;

// 默认版本号
export const DEFAULT_VERSION = '0.0.0';

// 错误模板标题映射
export const ERROR_TEMPLATE_TITLES: Record<string, string> = {
    'fix.md': 'AI Code Fix Command',
    'help.md': 'AI Help Command',
    'generate-rule.md': 'AI Rule Generate Command',
    'organize-rules.md': 'AI Rules Organize Command',
    'review.md': 'AI Code Review Command',
};

// ==================== 扩展生命周期常量 ====================
export const ACTIVATION_MESSAGE_DELAY_MS = INITIALIZATION_DELAY_MS + 500;
export const WORKSPACE_WATCHER_DEBOUNCE_MS = 500;

// ==================== 命令确认对话框 ====================
export const DELETE_COMMAND_CONFIRM_MESSAGE = '确定要清空无效命令文件吗？此操作不可恢复。';
export const DELETE_COMMAND_CONFIRM_BUTTON = '清空';
export const DELETE_COMMAND_CANCEL_BUTTON = '取消';

// ==================== 初始化上下文标识 ====================
export const INIT_CONTEXT_ACTIVATION = '激活时';
export const INIT_CONTEXT_DELAYED = '延迟';
export const INIT_CONTEXT_WORKSPACE_CHANGE = '工作区变化后';
export const INIT_CONTEXT_DEFAULT = '初始化';

