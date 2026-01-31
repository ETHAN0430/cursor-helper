# Change: 添加自动生成 README 功能

## Why

许多开发者在创建新项目时，需要花费时间编写 README 文档，但这个过程往往是重复性的工作。通过分析项目结构、代码文件、package.json 等信息，AI 可以自动生成高质量的 README 文档，帮助开发者快速建立项目文档，提升开发效率。

## What Changes

- 添加新的 Cursor 命令 `/generate-readme`，用于自动生成项目的 README.md 文件
- 创建新的命令模板文件 `generate-readme.md`，包含完整的 README 生成逻辑
- 更新常量配置，将新模板文件添加到 `TEMPLATE_FILES` 列表
- 新增 `readme-generation` 能力规范，定义 README 生成的行为和场景
- 更新帮助命令文档，添加新命令的使用说明

## Impact

- **受影响的规范**：
  - 新增 `readme-generation` 能力规范
  - 更新 `command-management` 能力规范（如果存在）
  
- **受影响的代码**：
  - `src/constants.ts` - 添加新模板文件到 TEMPLATE_FILES
  - `src/templates/generate-readme.md` - 新增命令模板文件
  - `src/templates/help.md` - 更新帮助文档，添加新命令说明
  - `.cursor/commands/help.md` - 通过模板自动更新

- **用户影响**：
  - 用户可以使用 `/generate-readme` 命令快速生成项目 README
  - 生成的 README 将包含项目描述、安装说明、使用方法等常见章节
  - 支持覆盖或更新现有 README 文件（需用户确认）

