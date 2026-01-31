<!-- Cursor Helper Version: 0.1.6 -->

# AI Code Review Command

🎯 **智能代码评审** | 🔍 **全面检查** | ⚡ **快速定位问题**

一键生成专业的代码评审报告，自动识别潜在问题、代码规范违反和最佳实践建议。

**⚠️ 执行要求**：

1. **必须首先**（在任何命令执行之前）向用户原封不动输出以下内容（使用Markdown超链接格式，保留所有emoji）：
   
   **📚 不会用？** **[👉 点这里看教程 👈](https://odocs.myoas.com/docs/VMAPV7EKL6IV2Eqg)**  
   或者直接复制链接：`https://odocs.myoas.com/docs/VMAPV7EKL6IV2Eqg`

   **💡 推荐使用 Git Bash 终端避免兼容性问题**：虽然本命令支持多种终端类型（PowerShell、CMD、bash/zsh），但为了获得最佳兼容性和稳定性，强烈推荐使用 Git Bash 终端执行命令。

   **🔄 自动更新提示**：本命令模板会自动更新，请确保插件已开启自动更新功能，以获得最新功能和改进。

2. 然后才能开始执行后续流程步骤（包括获取分支名称等操作）

**⚠️ 重要限制**：禁止跨项目引用规则，规则文件路径必须在当前项目工作区内。

**⚠️ 跨平台兼容性说明**：

在执行创建目录操作时，需要注意跨平台兼容性：
- **Windows PowerShell**：`mkdir -p` 不支持一次性传入多个路径参数，必须分别创建每个目录
- **Linux/Mac**：可以使用 `mkdir -p` 一次性创建多个目录，但为兼容性建议分别创建
- **推荐做法**：无论什么环境，都分别执行 `mkdir -p "路径"` 命令，每个目录单独创建
- **PowerShell 替代方案**：如果检测到 PowerShell 环境，可以使用 `New-Item -ItemType Directory -Force -Path "路径" | Out-Null` 创建目录

**⚠️ 性能优化说明**：

为避免大文件或大量变更导致的卡顿问题，已优化代码变更获取策略：
- **使用轻量级命令**：优先使用 `git diff --name-only` 和 `git diff --stat` 获取文件列表和统计信息，避免获取完整 diff
- **直接读取文件**：对于代码评审，直接读取当前文件内容进行分析，不依赖完整的 git diff
- **延迟获取 diff**：如果需要保存 diff 文件，可以延迟获取或跳过大文件（>1000行）
- **添加超时保护**：所有 git 命令都添加了 `2>/dev/null` 错误处理，避免命令失败导致卡顿

---

## 📋 Review Command 流程

### 步骤1：获取分支信息和对比分支

**执行指令**：

```text
1. 获取当前分支名称：
   - Git仓库：BRANCH_NAME=$(git branch --show-current 2>/dev/null || echo "current")
   - 非Git仓库：BRANCH_NAME="current"
   - 如果为空，使用默认值：BRANCH_NAME="current"

2. 确定对比分支（COMPARE_BRANCH）：
   - 用户指定分支（如 `/review develop`）：COMPARE_BRANCH = 用户指定的分支
   - 用户未指定分支：
     * 优先尝试同名远程分支：
       - 检查远程是否存在同名分支：git ls-remote --heads origin ${BRANCH_NAME} 2>/dev/null | grep -q "refs/heads/${BRANCH_NAME}"
       - 如果存在：COMPARE_BRANCH = "origin/${BRANCH_NAME}"
       - 如果不存在，继续下一步
     * 回退到远程默认分支：
       - 获取 Git 远程默认分支：COMPARE_BRANCH=$(git symbolic-ref refs/remotes/origin/HEAD 2>/dev/null | sed 's@^refs/remotes/origin/@@' || echo "main")
       - 如果获取失败，尝试：COMPARE_BRANCH=$(git remote show origin 2>/dev/null | grep "HEAD branch" | sed 's/.*: //' || echo "main")
       - 如果仍失败，使用默认值：COMPARE_BRANCH="main" 或 "master" 或 "overseas"（根据项目情况选择）
   - 如果当前分支与对比分支相同，提示用户："当前分支与对比分支相同，无法进行代码评审"

3. 清理分支名称（用于目录名）：
   - BRANCH_NAME_SANITIZED = 将 BRANCH_NAME 中的特殊字符替换为下划线（如：`feature/test` → `feature_test`）
   - COMPARE_BRANCH = 保留对比分支名称（用于报告显示，不用于目录路径）

4. 设置评审目录路径（简化路径结构，对比分支信息在报告中体现）：
   - 单工作区：REVIEW_DIR = ".cursor-helper/${BRANCH_NAME_SANITIZED}/review"
   - 多工作区：REVIEW_DIR = "${TARGET_WORKSPACE.uri.fsPath}/.cursor-helper/${BRANCH_NAME_SANITIZED}/review"
```

---

### 步骤2：检查关联文档

**执行指令**：

```text
1. 检查用户输入是否包含 @Browser 和 URL：
   - 如果包含：HAS_PRD_DOC = true，PRD_URL = 提取的URL
   - 如果包含：HAS_TECH_DOC = true，TECH_DOC_URL = 提取的URL（如果用户指定了技术方案文档）

2. 如果 HAS_PRD_DOC 或 HAS_TECH_DOC 为 true：
   - 创建文档目录：DOCS_DIR = "${REVIEW_DIR}/docs"
   - 使用 @Browser 工具读取文档内容
   - 如果 HAS_PRD_DOC：保存 PRD 文档到 "${DOCS_DIR}/prd.md"
   - 如果 HAS_TECH_DOC：保存技术方案文档到 "${DOCS_DIR}/tech-design.md"
```

---

### 步骤3：获取代码变更

**执行指令**：

```text
1. 获取 Git 变更文件列表（使用轻量级命令，避免卡顿）：
   - 如果当前分支与对比分支不同：
     * CHANGED_FILES = git diff --name-only ${COMPARE_BRANCH}...${BRANCH_NAME} 2>/dev/null
     * 如果失败，尝试回退方案：
       - 如果 COMPARE_BRANCH 已包含 "origin/" 前缀：CHANGED_FILES = git diff --name-only ${COMPARE_BRANCH}...HEAD 2>/dev/null
       - 如果 COMPARE_BRANCH 不包含 "origin/" 前缀：CHANGED_FILES = git diff --name-only origin/${COMPARE_BRANCH}...HEAD 2>/dev/null
     * 如果仍然失败，尝试：CHANGED_FILES = git diff --name-only master...HEAD 2>/dev/null || git diff --name-only main...HEAD 2>/dev/null || git diff --name-only overseas...HEAD 2>/dev/null || echo ""
   - 如果当前分支与对比分支相同（不应该发生，已在步骤1检查）：
     * 提示错误并停止

2. 过滤变更文件：
   - 排除 `.gitignore` 和 `.cursorignore` 中忽略的文件
   - 排除临时文件、构建产物等
   - 只保留源代码文件（根据项目类型：.ts, .tsx, .js, .jsx, .py, .java, .go 等）
   - 使用 grep 过滤：grep -E '\.(ts|tsx|js|jsx|py|java|go|rs|cpp|c|h)$' | grep -v -E '(test|spec)\.(ts|js)$' | grep -v node_modules

3. 如果 CHANGED_FILES 为空：
   - 提示："未检测到代码变更，请确认分支是否正确"
   - 停止流程

4. 获取变更统计信息（使用轻量级命令，避免卡顿）：
   - 使用 git diff --stat 获取变更统计：git diff --stat ${COMPARE_BRANCH}...${BRANCH_NAME} -- ${CHANGED_FILES} 2>/dev/null | head -50
   - 只获取统计信息，不获取完整 diff，避免大文件导致卡顿

5. 读取变更文件内容（直接读取当前版本，不依赖 git diff）：
   - 对每个变更文件 FILE：
     * 直接读取文件内容：read_file("${FILE}")
     * 不需要获取完整的 git diff，直接基于当前文件内容进行评审
     * 如果需要保存 diff（可选），可以延迟获取或跳过大文件
```

---

### 步骤4：加载规则文件

**执行指令**：

```text
1. 确定规则目录：
   - 如果多工作区：RULES_DIR = "${TARGET_WORKSPACE.uri.fsPath}/.cursor/rules/"
   - 如果单工作区：RULES_DIR = ".cursor/rules/"

2. 扫描规则文件：
   - 列出 RULES_DIR 下所有 .mdc 文件（包括子目录）
   - 对每个规则文件，检查 globs 属性（如果存在）
   - 根据 globs 匹配变更文件，确定哪些规则文件需要应用

3. 加载匹配的规则文件：
   - 读取所有匹配的规则文件内容
   - 整理规则内容，准备用于代码评审
```

---

### 步骤5：执行代码评审

**执行指令**：

```text
1. 获取时间戳：`TIMESTAMP=$(date +"%Y-%m-%d %H:%M:%S")` 或 `TIMESTAMP=$(date +"%Y-%m-%d")`（用于报告中的时间显示）

2. 创建报告目录：
   - SUMMARY_DIR = "${REVIEW_DIR}/reports/summary"
   - FILES_DIR = "${REVIEW_DIR}/reports/files"

3. 对每个变更文件进行评审：
   - 读取文件内容（当前版本）
   - 读取文件变更（diff）
   - 应用相关规则文件
   - 执行代码评审，检查：
     * 代码质量问题（bug、潜在错误）
     * 代码规范违反（命名、格式、结构）
     * 最佳实践建议（性能、安全、可维护性）
     * 业务规则符合性（如果涉及业务逻辑）
   - 对每个问题，记录：
     * 问题类型（Critical/Warning/Info）
     * 问题描述
     * 问题位置（文件、行号）
     * 影响说明
     * 修复建议

4. 生成文件评审报告：
   - 对每个文件，生成详细评审报告
   - 保存到 FILES_DIR，文件名格式：`{序号}_{文件名}.md`
   - 报告格式：
     * 文件信息（路径、变更类型、变更行数）
     * 问题列表（按优先级分类）
     * 每个问题的详细信息（类型、位置、描述、影响、建议）

5. 生成代码评审总结：
   - 汇总所有文件的问题
   - 按优先级统计（Critical/Warning/Info）
   - 生成总结报告，保存到 "${SUMMARY_DIR}/代码评审总结.md"
   - 总结报告格式：
     * 评审概述（分支、对比分支、时间（使用 ${TIMESTAMP}）、模型信息）
     * 问题统计（总数、各级别数量）
     * 总体评价
     * 关键问题摘要
     * 修复建议优先级
```

---

### 步骤6：PRD符合性评审（如果提供了PRD文档）

**执行指令**：

```text
如果 HAS_PRD_DOC 为 true：

1. 读取 PRD 文档内容

2. 分析代码实现与 PRD 的符合性：
   - 检查功能实现是否完整
   - 检查功能实现是否符合需求描述
   - 检查是否有遗漏的功能点
   - 检查是否有超出需求范围的实现

3. 生成 PRD 符合性评审报告：
   - 保存到 "${SUMMARY_DIR}/PRD符合性评审.md"
   - 报告格式：
     * 评审概述
     * 符合性分析（符合项、不符合项、遗漏项）
     * 详细问题列表
     * 改进建议
```

---

### 步骤7：技术方案符合性评审（如果提供了技术方案文档）

**执行指令**：

```text
如果 HAS_TECH_DOC 为 true：

1. 读取技术方案文档内容

2. 分析代码实现与技术方案的符合性：
   - 检查架构设计是否符合技术方案
   - 检查技术选型是否符合方案
   - 检查实现方式是否符合方案描述
   - 检查是否有偏离技术方案的地方

3. 生成技术方案符合性评审报告：
   - 保存到 "${SUMMARY_DIR}/技术方案符合性评审.md"
   - 报告格式：
     * 评审概述
     * 符合性分析（符合项、不符合项、偏离项）
     * 详细问题列表
     * 改进建议
```

---

### 步骤8：生成规则优化建议

**执行指令**：

```text
1. 分析评审过程中发现的问题模式：
   - 识别重复出现的问题类型
   - 识别可以通过规则避免的问题
   - 识别需要新增规则的情况

2. 生成规则优化建议：
   - 保存到 "${REVIEW_DIR}/rule_improvements.md"
   - 建议格式：
     * 问题描述
     * 建议的规则内容
     * 规则应用范围（globs）
     * 规则优先级

3. 提示用户：
   - 规则优化建议已生成
   - 可以使用 `/generate-rule` 命令基于建议生成规则文件
```

---

### 步骤9：输出评审结果

**执行指令**：

```text
1. 输出评审完成提示：
   - 显示评审摘要（问题总数、各级别数量）
   - 显示报告位置：
     * 代码评审总结：${SUMMARY_DIR}/代码评审总结.md
     * PRD符合性评审：${SUMMARY_DIR}/PRD符合性评审.md（如果存在）
     * 技术方案符合性评审：${SUMMARY_DIR}/技术方案符合性评审.md（如果存在）
     * 详细文件报告：${FILES_DIR}/
     * 规则优化建议：${REVIEW_DIR}/rule_improvements.md

2. 提示下一步操作：
   - 查看评审报告
   - 使用 `/fix` 命令修复问题
   - 使用 `/generate-rule` 命令生成规则

3. 显示模型信息：
   - 输出使用的模型名称和版本信息，便于对比和选择最适合的模型
```

---

### 步骤10：禁止事项

**⚠️ 严格禁止**：

- ❌ **禁止修改代码**：评审命令执行过程中不得修改任何源代码文件
- ❌ **禁止执行代码**：不得运行或测试代码
- ❌ **禁止提交变更**：不得执行 git commit 操作
- ❌ **禁止修改命令文件**：AI不得直接修改 `.cursor/commands/` 目录下的任何命令文件
- ❌ **禁止修改规则文件**：不得直接修改 `.cursor/rules/` 目录下的任何规则文件
- ✅ **仅允许**：生成评审报告和规则优化建议

---

## 📁 目录结构

评审完成后，目录结构如下：

```text
.cursor-helper/
└── {BRANCH_NAME_SANITIZED}/
    └── review/
        ├── docs/                          # 文档目录（临时文件，会被忽略）
        │   ├── prd.md                    # PRD 文档（如果提供）
        │   └── tech-design.md            # 技术方案文档（如果提供）
        ├── reports/
        │   ├── summary/                  # ✨ 总结性报告目录（会被提交到 Git）
        │   │   ├── 代码评审总结.md       # 包含对比分支信息（在报告内容中体现）
        │   │   ├── PRD符合性评审.md      # 如果提供了 PRD
        │   │   └── 技术方案符合性评审.md  # 如果提供了技术方案
        │   └── files/                    # 文件详细报告目录（会被忽略，不提交）
        │       ├── 01_{文件名}.md
        │       └── ...
        ├── diff/                         # Diff 文件目录（临时文件，会被忽略）
        │   └── ...
        └── rule_improvements.md           # 规则优化建议（临时文件，会被忽略）
```

---

## 🎯 使用建议

1. **新开窗口使用**：新开窗口（Ctrl+Shift+N）执行 `/review` 效果更好，可以获得更完整的上下文和更准确的评审结果
2. **关联文档**：支持关联 PRD 和技术方案文档，自动生成符合性评审报告
3. **规则驱动**：评审效果与团队在 `.cursor/rules/` 目录下的规则沉淀强相关
4. **提交报告**：在提交代码时，将 `reports/summary/` 目录下的所有总结性报告一并提交，评审人可以直接在 Git 仓库中查看
