# Project Context

## Purpose

**Cursor Helper** 是一个专为 Cursor/Trae 等 AI IDE 打造的零配置增强工具集。项目致力于成为 AI IDE 生态中最实用的增强工具集，提供代码评审、自动修复、规则管理等核心功能，让 AI 代码评审更高效、更智能。

**核心价值**：
- 🔧 **增强工具集**：提供 AI IDE 核心功能之外的实用增强工具
- 🎯 **生态补充者**：不做重复造轮子，专注补充和增强
- 💡 **开发者优先**：深度洞察开发者真实需求，提供开箱即用解决方案
- 📚 **规则资产化**：帮助团队将代码评审经验沉淀为可复用的业务规则

**产品定位**：
- 关注的产品：Cursor、Trae（字节跳动）、CodeBuddy（腾讯）、Qoder（阿里巴巴）
- 目标用户：使用 AI IDE 进行代码开发的团队和个人开发者
- 核心功能：代码评审、自动修复、规则辅助生成、规则整理、Gitignore 自动管理

## Tech Stack

### 核心技术
- **TypeScript** (ES2020) - 主要开发语言
- **VS Code Extension API** - 扩展开发框架
- **Node.js** - 运行时环境

### 开发工具
- **TypeScript Compiler** - 代码编译
- **VS Code** - 开发和调试环境
- **npm** - 包管理器

### 项目结构
- `src/` - 源代码目录
  - `extension.ts` - 扩展入口点
  - `services/` - 业务逻辑服务层
  - `utils/` - 工具函数
  - `templates/` - 命令模板文件
  - `constants.ts` - 常量定义
  - `state.ts` - 状态管理
  - `types.ts` - 类型定义
- `out/` - 编译输出目录
- `openspec/` - OpenSpec 规范目录
- `.cursor/commands/` - 生成的命令文件目录（工作区级别）

## Project Conventions

### Code Style

**TypeScript 配置**：
- 严格模式 (`strict: true`)
- ES2020 目标
- CommonJS 模块系统
- 启用源映射 (sourceMap)
- 强制一致的文件名大小写

**命名约定**：
- 文件名：kebab-case（如 `command.ts`, `file-utils.ts`）
- 变量和函数：camelCase
- 常量：UPPER_SNAKE_CASE
- 类型和接口：PascalCase

**代码规范**：
- 使用 JSDoc 注释标注函数和复杂逻辑
- 使用中文注释和日志消息（面向中文用户群体）
- 函数优先使用 `async/await`，避免回调嵌套
- 错误处理统一使用 `getErrorMessage()` 工具函数
- 日志使用统一的 `log()` 函数，支持 info/error/warn 级别

**代码组织**：
- 按功能模块组织代码（services, utils）
- 单一职责原则：每个文件专注于一个功能领域
- 避免循环依赖

### Architecture Patterns

**VS Code 扩展架构**：
- 扩展生命周期管理（activate/deactivate）
- 命令注册和菜单集成
- 输出通道用于日志记录
- 工作区状态管理

**模块化设计**：
- **Services 层** (`services/`): 核心业务逻辑
  - `command.ts` - 命令文件管理
  - `ignore.ts` - Gitignore 文件管理
  - `template.ts` - 模板缓存和管理
- **Utils 层** (`utils/`): 通用工具函数
  - `logger.ts` - 日志记录
  - `file.ts` - 文件操作
  - `version.ts` - 版本管理
- **State 管理** (`state.ts`): 全局状态管理
- **模板驱动** (`templates/`): 命令模板文件

**关键设计模式**：
- 依赖注入：通过 `getExtensionState()` 获取全局状态
- 模板模式：使用模板文件生成命令文件
- 版本管理：通过版本标记实现文件更新检测
- 防抖机制：避免频繁触发文件操作

**文件系统约定**：
- 命令文件位置：`.cursor/commands/`（工作区级别）
- 模板文件位置：`src/templates/`
- 评审报告位置：`cursor-helper/{branch_name}/review/reports/`
- 修复报告位置：`cursor-helper/{branch_name}/fix/`

### Testing Strategy

**当前状态**：
- 项目目前没有正式的测试框架配置
- 测试策略待完善

**未来规划**：
- 单元测试：测试工具函数和业务逻辑
- 集成测试：测试 VS Code 命令集成
- 手动测试：通过实际使用场景验证功能

### Git Workflow

**分支策略**：
- 主分支：`main` 或 `master`
- 功能分支：从主分支创建，完成功能后合并
- 使用语义化版本控制 (Semantic Versioning)

**提交约定**：
- 提交信息使用中文或英文描述清晰的功能变更
- 遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/) 版本规范
- 重大变更记录在 `CHANGELOG.md`

**版本管理**：
- 版本号格式：`MAJOR.MINOR.PATCH`
- 版本变更记录在 `CHANGELOG.md`
- 版本号同步到 `package.json`

## Domain Context

**VS Code 扩展开发**：
- 扩展通过 `package.json` 配置命令、菜单和激活事件
- 使用 `vscode` 命名空间访问 VS Code API
- 扩展生命周期：activate（激活）→ 运行 → deactivate（停用）
- 工作区概念：支持多根工作区（multi-root workspace）

**Cursor IDE 集成**：
- Cursor 基于 VS Code，兼容 VS Code 扩展
- Cursor 使用 `.cursor/commands/` 目录存放自定义命令文件
- 命令文件是 Markdown 格式，通过 `/` 前缀触发
- Cursor 会自动加载工作区 `.cursor/commands/` 目录下的命令

**代码评审工作流**：
1. 用户输入 `/review` 命令
2. AI 读取命令模板，执行代码评审
3. 生成评审报告（总结 + 详细报告）
4. 用户输入 `/fix` 命令修复问题
5. 用户输入 `/generate-rule` 将评审建议沉淀为规则
6. 规则保存在 `.cursor/rules/` 目录

**规则系统**：
- 规则文件存储在 `.cursor/rules/` 目录
- 规则是 Markdown 格式的提示词文件
- Cursor 会自动加载规则文件作为 AI 上下文
- 规则质量直接影响评审效果

**报告结构**：
- 双层报告结构：总结报告（可提交） + 详细报告（临时文件）
- 总结报告位置：`reports/summary/`
- 详细报告位置：`reports/files/`
- Gitignore 自动配置，只提交总结报告

## Important Constraints

**技术约束**：
- VS Code 版本要求：`^1.80.0`（最低支持版本）
- Node.js 运行时环境要求
- 跨平台支持：Windows、macOS、Linux

**功能约束**：
- 命令文件必须在工作区级别创建（不支持全局用户级别，除非无工作区）
- 命令文件版本管理：通过版本标记检测是否需要更新
- 模板文件必须在构建时存在
- Gitignore 管理采用追加模式（不删除用户自定义规则）

**业务约束**：
- 评审效果与团队业务规则强相关
- 规则文件需要团队主动维护和优化
- 插件提供工具，但不替代业务规则的制定

**性能约束**：
- 文件操作需要异步处理，避免阻塞
- 使用防抖机制避免频繁触发
- 模板文件缓存机制减少 I/O 操作

**安全约束**：
- 不修改用户已有文件内容（除非明确需要更新）
- 不执行 Git 提交操作（除非用户明确要求）
- 不访问外部网络资源（纯本地工具）

## External Dependencies

**核心依赖**：
- `@types/vscode` - VS Code API 类型定义
- `@types/node` - Node.js 类型定义

**开发依赖**：
- `typescript` - TypeScript 编译器

**运行时依赖**：
- VS Code 或 Cursor IDE（作为宿主环境）
- Node.js 运行时（由 VS Code/Cursor 提供）

**无外部服务依赖**：
- 本项目是纯本地工具，不依赖任何外部 API 或服务
- 所有功能基于文件系统和 VS Code API 实现
