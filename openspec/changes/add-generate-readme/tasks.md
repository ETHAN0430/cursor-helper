## 1. 实施准备

- [ ] 1.1 确认项目结构和现有命令模式
- [ ] 1.2 查看现有模板文件的格式和结构
- [ ] 1.3 确定 README 生成需要分析的项目信息

## 2. 创建规范文件

- [ ] 2.1 创建 `openspec/changes/add-generate-readme/specs/readme-generation/spec.md` 规范文件
- [ ] 2.2 定义 README 生成的需求和场景
- [ ] 2.3 验证规范格式正确性

## 3. 创建命令模板

- [ ] 3.1 创建 `src/templates/generate-readme.md` 模板文件
- [ ] 3.2 实现项目结构分析逻辑
- [ ] 3.3 实现 README 内容生成逻辑
- [ ] 3.4 添加版本标记
- [ ] 3.5 添加错误处理和用户提示

## 4. 更新常量配置

- [ ] 4.1 在 `src/constants.ts` 的 `TEMPLATE_FILES` 中添加 `'generate-readme.md'`
- [ ] 4.2 在 `ERROR_TEMPLATE_TITLES` 中添加新模板的标题映射
- [ ] 4.3 验证常量定义正确

## 5. 更新帮助文档

- [ ] 5.1 在 `src/templates/help.md` 中添加 `/generate-readme` 命令说明
- [ ] 5.2 更新命令列表和使用示例
- [ ] 5.3 验证帮助文档格式正确

## 6. 测试验证

- [ ] 6.1 测试命令文件生成和更新
- [ ] 6.2 测试 README 生成功能（不同项目类型）
- [ ] 6.3 测试覆盖现有 README 的确认流程
- [ ] 6.4 验证生成的 README 质量和准确性

## 7. 文档更新

- [ ] 7.1 更新 README.md 添加新功能说明（如果适用）
- [ ] 7.2 更新 CHANGELOG.md 记录新功能

