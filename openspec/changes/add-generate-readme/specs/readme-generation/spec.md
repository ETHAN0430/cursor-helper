## ADDED Requirements

### Requirement: README 生成命令

系统必须提供 `/generate-readme` 命令，用于自动分析项目信息并生成 README.md 文档。

#### Scenario: 生成新项目的 README

- **WHEN** 用户在 Cursor Chat 中输入 `/generate-readme` 命令
- **AND** 项目根目录不存在 README.md 文件
- **THEN** 系统分析项目信息（package.json、项目结构、代码文件等）
- **AND** 系统生成包含项目描述、安装说明、使用方法等章节的 README.md 文件
- **AND** 系统在项目根目录创建 README.md 文件
- **AND** 系统显示生成成功的提示信息

#### Scenario: 更新现有 README（用户确认）

- **WHEN** 用户在 Cursor Chat 中输入 `/generate-readme` 命令
- **AND** 项目根目录已存在 README.md 文件
- **THEN** 系统检测到现有文件
- **AND** 系统询问用户是否要覆盖现有 README
- **AND** 如果用户选择覆盖，系统生成新的 README 内容并替换现有文件
- **AND** 如果用户选择不覆盖，系统取消操作并提示用户

#### Scenario: 项目信息分析

- **WHEN** 系统执行 README 生成流程
- **THEN** 系统分析 package.json 文件（如果存在）提取项目名称、描述、版本、依赖等信息
- **AND** 系统分析项目目录结构识别主要目录和文件
- **AND** 系统识别项目类型（Node.js、Python、前端项目等）
- **AND** 系统分析主要代码文件推断项目功能和技术栈
- **AND** 系统收集 Git 仓库信息（如果存在）获取仓库 URL

#### Scenario: README 内容生成

- **WHEN** 系统完成项目信息分析
- **THEN** 系统生成包含以下章节的 README：
  - 项目标题和简短描述
  - 功能特性列表
  - 安装说明
  - 使用方法/快速开始
  - 项目结构说明
  - 技术栈信息
  - 贡献指南（可选）
  - 许可证信息（如果存在）
- **AND** 系统使用 Markdown 格式生成内容
- **AND** 系统确保生成的内容符合常见 README 规范

#### Scenario: 多工作区支持

- **WHEN** 用户在多项目工作区环境中执行 `/generate-readme` 命令
- **THEN** 系统确定当前项目工作区（优先级：当前打开文件 → Git 根目录 → 第一个工作区）
- **AND** 系统在当前项目工作区的根目录生成 README.md
- **AND** 系统不跨工作区操作

#### Scenario: 错误处理

- **WHEN** 系统在执行 README 生成过程中遇到错误（如文件读取失败、权限不足等）
- **THEN** 系统显示清晰的错误提示信息
- **AND** 系统不创建不完整的 README 文件
- **AND** 系统提供错误原因和可能的解决方案建议

### Requirement: README 生成模板

系统必须提供 README 生成命令模板文件，包含完整的生成逻辑和流程说明。

#### Scenario: 模板文件创建

- **WHEN** 插件初始化命令文件时
- **THEN** 系统在 `.cursor/commands/` 目录下创建 `generate-readme.md` 文件
- **AND** 模板文件包含版本标记
- **AND** 模板文件包含完整的命令执行流程说明

#### Scenario: 模板文件更新

- **WHEN** 插件检测到 `generate-readme.md` 模板文件版本与插件版本不匹配
- **THEN** 系统自动更新模板文件到最新版本
- **AND** 系统保留用户可能的自定义修改（如果适用）

### Requirement: 命令集成

系统必须将 `/generate-readme` 命令集成到帮助文档和命令系统中。

#### Scenario: 帮助文档更新

- **WHEN** 用户执行 `/help` 命令
- **THEN** 帮助文档中包含 `/generate-readme` 命令的说明
- **AND** 说明包含命令用法、功能描述和使用示例

#### Scenario: 命令注册

- **WHEN** 插件启动时
- **THEN** 系统将 `generate-readme.md` 模板文件注册到命令列表中
- **AND** 命令可以通过 `/generate-readme` 在 Cursor Chat 中触发

