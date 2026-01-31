<!-- Cursor Helper Version: 0.1.6 -->

# AI Help Command

🚀 **代码评审** | 🛠️ **自动修复** | 📝 **规则管理**

欢迎使用 Cursor Helper！本插件提供代码评审、自动修复、规则管理等实用功能，帮助提升代码质量和开发效率。

**⚠️ 执行要求**：

1. **必须首先**（在任何命令执行之前）向用户原封不动输出以下内容（使用Markdown超链接格式，保留所有emoji）：
   
   **📚 不会用？** **[👉 点这里看教程 👈](https://odocs.myoas.com/docs/VMAPV7EKL6IV2Eqg)**  
   或者直接复制链接：`https://odocs.myoas.com/docs/VMAPV7EKL6IV2Eqg`

   **💡 推荐使用 Git Bash 终端避免兼容性问题**：虽然本命令支持多种终端类型（PowerShell、CMD、bash/zsh），但为了获得最佳兼容性和稳定性，强烈推荐使用 Git Bash 终端执行命令。

   **🔄 自动更新提示**：本命令模板会自动更新，请确保插件已开启自动更新功能，以获得最新功能和改进。

2. 然后才能开始执行后续流程步骤

## 📋 Help Command 流程

### 步骤1：显示帮助信息

**执行指令**：

```text
1. 输出帮助文档标题和欢迎信息
2. 显示可用命令列表：/review、/fix、/generate-rule 等，包括命令面板命令
3. 显示常见问题及解答
4. 显示下一步操作推荐
```

---

### 步骤2：禁止事项

**⚠️ 严格禁止**：

- ❌ **禁止修改代码**：帮助命令执行过程中不得修改任何源代码文件
- ❌ **禁止执行代码**：不得运行或测试代码
- ❌ **禁止提交变更**：不得执行 git commit 操作
- ❌ **禁止修改命令文件**：AI不得直接修改 `.cursor/commands/` 目录下的任何命令文件
- ❌ **禁止直接更新规则文件**：不得直接修改 `.cursor/rules/` 目录下的任何规则文件
- ✅ **仅允许**：显示帮助信息和文档内容

---

## 🎯 可用命令

### `/review` - 代码评审

对代码变更进行全面的 AI 代码评审。

**用法**：
```
/review                    # 对比主分支
/review develop            # 指定分支
/review @Browser <URL>     # 关联需求文档
```

### `/fix` - 代码修复

基于评审报告自动修复代码问题。

**用法**：
```
/fix
```

**流程**：先执行 `/review` 生成报告，再执行 `/fix` 修复。

### `/generate-rule` - 生成规则

基于规则优化建议或业务文档直接生成规则文件到 `.cursor/rules/` 目录，规则自动生效。

**用法**：
```
/generate-rule                    # 基于 rule_improvements.md 生成
/generate-rule @Browser <URL>      # 基于业务文档生成（无规则时）
```

**流程**：先执行 `/review` 生成 `rule_improvements.md`，然后执行 `/generate-rule` 直接生成规则文件到 `.cursor/rules/`，规则自动生效。

---

## 🔧 命令面板命令

以下命令需要通过命令面板（`Ctrl+Shift+P` / `Cmd+Shift+P`）执行：

### 初始化 / 更新 Cursor Helper 命令

手动创建或更新 Cursor Helper 的命令文件。

**用法**：
1. 打开命令面板：`Ctrl+Shift+P` (Windows/Linux) 或 `Cmd+Shift+P` (Mac)
2. 搜索：`初始化 / 更新 Cursor Helper 命令`
3. 执行命令

**功能**：
- ✅ 为所有工作区创建/更新命令文件
- ✅ 自动检测版本，更新到最新版本
- ✅ 支持多工作区环境

**何时使用**：
- 🔄 插件更新后，确保命令文件是最新版本
- 🔄 命令文件被误删或修改后，需要恢复
- 🔄 切换工作区后，确保命令文件已正确创建

### 清空无效 Cursor Helper 命令

清空所有无效的命令文件，解决缓存问题。

**用法**：
1. 打开命令面板：`Ctrl+Shift+P` (Windows/Linux) 或 `Cmd+Shift+P` (Mac)
2. 搜索：`清空无效 Cursor Helper 命令`
3. 确认清空操作（此操作不可恢复）

**功能**：
- ✅ 清空所有工作区的命令文件
- ✅ 解决 Cursor 缓存问题
- ✅ 清空后需要重新执行初始化命令

**何时使用**：
- 🔄 **命令显示是新版但实际执行的是旧版**（Cursor 缓存问题）
- 🔄 命令文件异常，需要完全重置
- 🔄 更新命令文件后，Cursor 仍使用缓存的旧版本

**完整流程**：
1. 执行 "清空无效 Cursor Helper 命令" 清空所有命令文件
2. 执行 "初始化 / 更新 Cursor Helper 命令" 重新创建命令文件
3. 执行 `Developer: Reload Window` 重新加载窗口

---

## ❓ 常见问题

**Q: 如何查看详细的命令文档？**  
A: 命令文件保存在 `.cursor/commands/` 目录，或查看[详细教程](https://odocs.myoas.com/docs/VMAPV7EKL6IV2Eqg)。

**Q: 插件安装后没有自动创建命令文件？**  
A: 插件会在工作区打开时自动创建命令文件。如果未自动创建，可以手动执行：打开命令面板（默认 `Ctrl+Shift+P` / `Cmd+Shift+P`，可能因系统或自定义设置而异）→ 输入 `初始化 / 更新 Cursor Helper 命令`。

**Q: 插件更新后命令文件会自动更新吗？**  
A: 是的！插件更新后会自动检测版本，如果命令文件版本不匹配，会自动更新到最新版本。你也可以手动执行初始化命令强制更新。

**Q: 命令显示是新版但实际执行的是旧版怎么办？**  
A: 这是 Cursor 缓存问题。可以尝试：1) 执行 `Developer: Reload Window` 重新加载窗口；2) 重启 Cursor；3) 使用 "清空无效 Cursor Helper 命令" 功能清空后重新初始化（最彻底）。详细说明请查看技术文档。

**Q: 支持哪些 Git 仓库？**  
A: 支持所有 Git 仓库，自动识别主分支（main/master/develop）。非 Git 仓库也支持。

---

## 🚀 下一步操作推荐

### ✨ 推荐操作

- 📖 **查看教程**：访问[详细教程](https://odocs.myoas.com/docs/VMAPV7EKL6IV2Eqg)了解完整功能
- 🔍 **开始评审**：使用 `/review` 命令开始代码评审
- 🛠️ **自动修复**：使用 `/fix` 命令自动修复代码问题
- 📝 **生成规则**：使用 `/generate-rule` 生成代码评审规则
- 📚 **获取帮助**：输入 `/help` 获取详细操作指引
- 🔧 **命令管理**：通过命令面板（`Ctrl+Shift+P`）执行 "初始化 / 更新 Cursor Helper 命令" 或 "清空无效 Cursor Helper 命令"

### 💡 使用技巧

- 建议先执行 `/review` 生成评审报告，再执行 `/fix` 进行修复
- 规则文件保存在 `.cursor/rules/` 目录，会自动加载和应用
- 命令文件保存在 `.cursor/commands/` 目录，可以查看详细文档
- 💡 **需要帮助？** 输入 `/help` 获取详细操作指引

**推荐流程**：
```bash
/review  →  /fix  →  /generate-rule
```

---

## 🎯 问题有奖反馈（欢迎来吐槽！）

**💬 老哥有话要说？有奖反馈等你来拿！**

- 😤 **使用体验很烂？** 快来吐槽，有奖！
- 💡 **有强烈的功能诉求？** 赶紧提建议，有奖！
- 🐛 **遇到 bug 了？** 别憋着，说出来，有奖！
- ✨ **有更好的想法？** 我们洗耳恭听，有奖！

### 🔗 有奖反馈入口

**[👉 点击这里，说出你的想法，赢取奖励 👈](https://odocs.myoas.com/sheets/erAdP9Bx8jCDw7AG/MODOC)**

或者直接复制链接：`https://odocs.myoas.com/sheets/erAdP9Bx8jCDw7AG/MODOC`

---

**⭐ 如果这个插件对你有帮助，欢迎给个 Star！**
