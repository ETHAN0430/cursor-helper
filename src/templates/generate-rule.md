<!-- Cursor Helper Version: 0.1.6 -->

# AI Rule Generate Command

📝 **智能规则生成** | 🎯 **自动识别** | ⚡ **一键生效**

基于评审建议、用户纠正或业务文档，自动生成代码评审规则文件，规则直接保存到 `.cursor/rules/` 并自动生效。

**⚠️ 执行要求**：

1. **必须首先**（在任何命令执行之前）向用户原封不动输出以下内容（使用Markdown超链接格式，保留所有emoji）：
   
   **📚 不会用？** **[👉 点这里看教程 👈](https://odocs.myoas.com/docs/VMAPV7EKL6IV2Eqg)**  
   或者直接复制链接：`https://odocs.myoas.com/docs/VMAPV7EKL6IV2Eqg`

   **💡 推荐使用 Git Bash 终端避免兼容性问题**：虽然本命令支持多种终端类型（PowerShell、CMD、bash/zsh），但为了获得最佳兼容性和稳定性，强烈推荐使用 Git Bash 终端执行命令。

   **🔄 自动更新提示**：本命令模板会自动更新，请确保插件已开启自动更新功能，以获得最新功能和改进。

2. 然后才能开始执行后续流程步骤

**⚠️ 重要限制**：禁止跨项目引用规则，规则文件路径必须在当前项目工作区内。

---

## 📋 Generate Rule Command 流程

### 💡 产品迭代提示

**🚧 功能迭代中**：我们已经识别到规则相关命令在用户体验上有优化空间，正在持续迭代中！

**欢迎提供建议**：
- 💡 如果您在使用过程中有任何建议或遇到问题，欢迎通过有奖反馈告诉我们
- 🎯 您的反馈对我们非常重要，帮助我们持续改进产品体验
- 🚀 我们会根据用户反馈不断优化规则相关功能的用户体验

**⚠️ 跨平台兼容性说明**：

在执行创建目录操作时，需要注意跨平台兼容性：
- **Windows PowerShell**：`mkdir -p` 不支持一次性传入多个路径参数，必须分别创建每个目录
- **Linux/Mac**：可以使用 `mkdir -p` 一次性创建多个目录，但为兼容性建议分别创建
- **推荐做法**：无论什么环境，都分别执行 `mkdir -p "路径"` 命令，每个目录单独创建
- **PowerShell 替代方案**：如果检测到 PowerShell 环境，可使用 `New-Item -ItemType Directory -Force -Path "路径" | Out-Null` 创建目录

---

### 步骤1：确定规则生成来源

**执行指令**：

```text
1. 获取分支名称：BRANCH_NAME=$(git branch --show-current 2>/dev/null || echo "current")
2. 检查用户纠正错误（必须主动识别）：检查用户输入模式（纠正、修正、理解错误等），分析对话历史，如识别到则设置 SOURCE_TYPE="user_correction"，提取纠正内容、AI错误理解、正确理解、错误原因
3. 检查规则优化建议文件（注意：兼容新旧路径结构）：
   - **优先查找新路径结构**：`.cursor-helper/${BRANCH_NAME}/review/rule_improvements.md`
   - **兼容旧路径结构**（如果没有找到新路径）：查找 `.cursor-helper/${BRANCH_NAME}/*/review/rule_improvements.md` 或 `.cursor-helper/${BRANCH_NAME}/review/*/rule_improvements.md`（旧版本路径）
   - 如果找到多个文件，优先使用最新的（按修改时间）
   - 如果找到文件，设置 `RULE_IMPROVEMENTS_FILE` 为找到的文件路径，并设置 `SOURCE_TYPE="rule_improvements"`
   - 如果未找到，继续后续检查
4. 检查业务文档：如用户输入包含 @Browser 和 URL 则设置 SOURCE_TYPE="business_doc"，如包含粘贴内容则设置 SOURCE_TYPE="business_doc_content"
5. **多项目工作区处理**：检查现有规则文件，确定当前项目工作区，`RULES_DIR = TARGET_WORKSPACE.uri.fsPath + "/.cursor/rules/"`（多工作区）或 `".cursor/rules"`（单工作区），列出规则文件
6. 确定生成模式：按优先级选择（user_correction > rule_improvements > business_doc > 默认模式），默认模式需主动分析项目整体情况
```

---

### 步骤2：读取数据源

**执行指令**：

```text
请根据 SOURCE_TYPE 执行以下操作：

**如果 SOURCE_TYPE="user_correction"：**
1. 深入分析用户纠正的错误：
   - **提取纠正内容**：
     * 用户纠正的具体内容（如：应该是 X 而不是 Y，或：X是我写错成Y 而不是X要删除）
     * AI之前的错误理解（如：认为要删除X）
     * 正确的理解（如：用户写错了，应该是X，不需要删除）
     * **注意**：使用通用占位符（X、Y）而不是硬编码特定的业务概念名称，保证规则的通用性
   
   - **分析错误类型**：
     * 识别错误类型：理解错误、方向错误、操作错误、业务概念混淆等
     * 判断是用户写错还是AI理解错
     * 判断是应该删除还是应该修改
     * **检查是否涉及业务概念混淆**：
       - 如果用户纠正涉及业务概念（如：X是我写错成Y），检查是否是业务概念混淆
       - 如果是业务概念混淆，检查是否存在相关的业务规则文件（通过规则文件的描述或内容匹配）
       - 如果存在相关规则文件，使用 `@.cursor/rules/{RELATIVE_PATH}` 格式引用（`RELATIVE_PATH` 为相对于 `.cursor/rules/` 的相对路径，包含 `.mdc` 扩展名，使用正斜杠 `/`）
       - 理解业务概念的含义和区别，不能混淆不同的业务概念
   
   - **分析AI理解错误的原因**：
     * 表面原因和根本原因分析
     * 业务概念理解错误（如果涉及）：分析业务概念混淆的原因
     * 思维模式问题：过度解读、方向理解错误等
     * 识别错误的根本原因：没有理解用户意图、没有区分错误来源、没有分析上下文等

2. 生成避免类似错误的规则：
   - **规则名称**：基于错误类型命名（如：用户纠正识别规范、代码评审理解规范、业务概念理解规范）
   - **规则描述**：说明如何避免类似的错误
   - **错误案例分析**：
     * 详细分析本次错误的原因（包括表面原因和根本原因）
     * 说明正确的理解方法
     * 提供错误类型分类和识别方法
     * **如果涉及业务概念混淆**：
       - 详细分析业务概念混淆的原因
       - 说明如何正确理解业务概念
       - 提供业务概念理解的检查清单
       - **使用通用占位符**：使用 X、Y、业务概念A、业务概念B 等占位符，不硬编码特定的业务概念名称
   
   - **正确的分析方法**：
     * 如何理解用户意图
     * 如何区分用户错误和代码错误
     * 如何分析对话上下文
     * **如果涉及业务概念**：
       * 如何理解业务概念的定义和计算公式
       * 如何区分相似的业务概念
       * 如何理解业务规则和业务逻辑
       * 如果存在相关的业务规则文件，**⚠️ 必须使用正确的规则引用格式**：
         - 提取规则文件的相对路径：`RELATIVE_PATH`（相对于 `.cursor/rules/` 的相对路径）
         - 确保 `RELATIVE_PATH` 包含文件扩展名 `.mdc`，使用正斜杠 `/` 作为路径分隔符
         - 使用 Cursor 规则引用语法：`@.cursor/rules/{RELATIVE_PATH}`
         - 示例：`@.cursor/rules/business/concept-definitions.mdc`
         - **禁止**：不能只使用文件名（如 `concept-definitions`），必须使用完整相对路径（如 `business/concept-definitions.mdc`）
   
   - **检查清单**：提供避免类似错误的检查项

3. 检查是否需要生成业务概念理解规则：
   - 如果用户纠正涉及业务概念混淆，检查是否存在相关的业务规则文件（通过规则文件的描述或内容匹配）
   - 如果不存在，生成业务概念理解规范
   - 如果已存在，在生成的规则中引用现有规范

4. 分析代码库，了解技术栈和代码风格：
   - 确保生成的规则符合项目的技术栈和代码风格
   - 如果涉及业务概念，理解代码中业务概念的使用方式

**如果 SOURCE_TYPE="rule_improvements"：**
1. 读取 rule_improvements.md 文件内容
2. 解析规则优化建议，提取：
   - 规则缺失场景
   - 需要新增的规则
   - 规则优化建议
3. 分析代码库，了解技术栈和代码风格

**如果 SOURCE_TYPE="business_doc"：**
1. 使用 @Browser 打开业务文档 URL
2. 完整读取业务文档内容
3. 保存文档内容到变量 BUSINESS_DOC_CONTENT
4. 分析代码库，了解技术栈和代码风格
5. 结合业务文档和代码库，识别需要规则约束的场景

**如果 SOURCE_TYPE="business_doc_content"：**
1. 直接使用用户粘贴的业务文档内容
2. 分析代码库，了解技术栈和代码风格
3. 结合业务文档和代码库，识别需要规则约束的场景

**如果都没有（默认模式）：**
1. **分析项目整体情况**：
   - 读取项目 README.md 文件（如果存在），了解项目概述、技术栈、开发规范
   - 读取 package.json（如果存在），了解项目依赖、脚本、配置
   - 分析项目目录结构，了解项目架构和组织方式
   - 识别项目类型（Web应用、API服务、库、工具等）
   - 识别技术栈（前端框架、后端框架、数据库、工具链等）
   
2. **分析代码库**：
   - 扫描主要源代码目录，了解代码风格和编码模式
   - 识别代码模式和常见实践
   - 分析代码中的约定和规范（命名、结构、组织方式）
   - 识别代码中的潜在问题和需要标准化的场景
   
3. **分析现有规则文件**（如果存在）：
   - 读取现有规则文件，了解已有规则
   - 识别规则缺失和需要补充的场景
   - 避免生成重复的规则
   
4. **基于项目情况生成规则**：
   - 根据项目类型和技术栈生成相应的规则
   - 根据 README 中的开发规范生成规则
   - 根据代码库中的实际模式生成规则
   - 识别规则缺失和需要标准化的场景
   - **优先生成基础规则**：
     * 代码风格规范（基于项目实际代码风格）
     * 命名规范（基于项目命名约定）
     * 错误处理规范（基于项目错误处理模式）
     * 日志记录规范（基于项目日志使用情况）
     * 项目特定的业务规则（如果可以从 README 或代码中识别）
```

---

### 步骤3：确定规则文件保存位置和文件名

**执行指令**：

```text
1. **多项目工作区处理**：确定保存位置，获取工作区，如多项目则确定当前项目工作区（优先级：当前打开文件 → Git根目录 → rule_improvements路径 → 第一个工作区），`RULES_DIR = TARGET_WORKSPACE.uri.fsPath + "/.cursor/rules/"`（多工作区）或 `USER_HOME + "/.cursor/rules/"`（单工作区），`SAVE_MODE = "workspace"` 或 `"global"`
2. 创建生成规则工作目录：
   - 新路径：`GENERATE_RULE_DIR=".cursor-helper/${BRANCH_NAME}/generate-rule"`
   - 旧路径（兼容）：如果 `SOURCE_TYPE="rule_improvements"` 且 `RULE_IMPROVEMENTS_FILE` 路径包含对比分支信息（格式：`.cursor-helper/${BRANCH_NAME}/*/review/rule_improvements.md`），兼容旧路径结构
   - 创建目录：`mkdir -p "${GENERATE_RULE_DIR}"`（注意：在 PowerShell 中，如果此命令失败，使用 `New-Item -ItemType Directory -Force -Path "${GENERATE_RULE_DIR}" | Out-Null`）
3. 确定规则分类：根据 SOURCE_TYPE 判断（business_doc→business，user_correction→分析内容判断，rule_improvements→分析建议性质，默认→分析代码库），默认分类为 technical，确定分类目录
4. 确保规则目录存在（注意：必须分别创建，不能一次性传入多个路径，特别是在 PowerShell 中）：
   - 递归创建 RULES_DIR：`mkdir -p "${RULES_DIR}"`（如果失败，在 PowerShell 中使用 `New-Item -ItemType Directory -Force -Path "${RULES_DIR}" | Out-Null`）
   - 递归创建 BUSINESS_RULES_DIR：`mkdir -p "${BUSINESS_RULES_DIR}"`（如果失败，在 PowerShell 中使用 `New-Item -ItemType Directory -Force -Path "${BUSINESS_RULES_DIR}" | Out-Null`）
   - 递归创建 TECHNICAL_RULES_DIR：`mkdir -p "${TECHNICAL_RULES_DIR}"`（如果失败，在 PowerShell 中使用 `New-Item -ItemType Directory -Force -Path "${TECHNICAL_RULES_DIR}" | Out-Null`）

5. **分析规则内容并拆分规则主题**：
   - **⚠️ 重要**：必须分析规则内容，识别规则主题，按主题拆分规则
   - 识别规则主题（如：logging、naming、exception、error-handling、code-style、business-concept等）
   - **规则主题识别**：
     * 日志记录、日志格式、日志级别 → "logging"
     * 命名规范、变量命名、函数命名、类命名 → "naming"
     * 异常处理、错误处理、异常类型 → "exception" 或 "error-handling"
     * 业务概念、业务逻辑、业务规则 → "business-concept"
     * 代码风格、代码格式 → "code-style"
     * 其他主题根据规则内容识别
   - **拆分规则**：
     * 如果规则内容包含多个主题，必须拆分成多个规则文件
     * 例如：如果同时包含 logging、naming、exception 规则，必须生成 3 个独立的规则文件
     * `RULE_TOPICS = []`（规则主题列表）
     * 对每个主题 `TOPIC in RULE_TOPICS`：
       - `TOPIC_RULES = 提取属于该主题的规则`
       - 为每个主题生成独立的规则文件

6. **检查现有规则文件并确定文件名**：
   - **⚠️ 重要**：必须检查现有规则文件，如果内容相似则合并，不要创建新文件
   - 对每个规则主题 `TOPIC in RULE_TOPICS`：
     * **检查现有规则文件**：
       - 读取 `CATEGORY_RULES_DIR` 目录下所有 `.mdc` 文件
       - 对每个现有规则文件 `EXISTING_RULE_FILE`：
         - 读取文件内容，提取规则主题和描述
         - 计算与当前主题规则的相似度（通过内容匹配、主题匹配、描述匹配）
         - 如果相似度 > 0.3（高度相似）：
           - `MERGE_TARGET = EXISTING_RULE_FILE`
           - `MERGE_MODE = "merge"`（合并模式）
           - 跳过创建新文件，将在步骤4中合并到现有文件
         - 如果相似度 <= 0.3：
           - `MERGE_MODE = "create"`（创建新文件模式）
     
     * **生成文件名**（仅在 MERGE_MODE = "create" 时）：
       - **⚠️ 严格禁止**：禁止使用任何形式的 `generated-from`、`generated-`、`improvements`、`user-correction`、`correction` 等标记性命名
       - **⚠️ 必须基于规则内容生成文件名**：文件名必须直接反映规则的实际内容，而不是数据来源
       - **文件名生成规则**：
         * **优先基于规则标题**：提取规则文件中的第一个一级标题（`# 标题`），转换为 kebab-case
           - 例如：标题为"日志记录规范" → 文件名 = "logging-standards"
           - 例如：标题为"用户纠正识别规范" → 文件名 = "user-correction-identification"（基于内容，不是标记）
         * **其次基于规则主题**：如果标题不够具体，使用规则主题 `FILENAME = TOPIC`（如：logging、naming、exception）
         * **最后基于规则描述**：如果主题不够具体，提取规则描述中的关键词，转换为 kebab-case
           - 例如：规则描述为"变量命名规范" → 文件名 = "variable-naming-standards"
           - 例如：规则描述为"异常处理规范" → 文件名 = "exception-handling-standards"
         * **文件名必须清晰表达规则内容**：任何人看到文件名就能理解规则是关于什么的
       - **检查文件是否已存在**：
         * `RULE_FILE_PATH = CATEGORY_RULES_DIR + FILENAME + ".mdc"`
         * 如果文件已存在且不是合并目标：
           - 添加数字后缀：`FILENAME = FILENAME + "-" + 递增数字`
           - 重新构建：`RULE_FILE_PATH = CATEGORY_RULES_DIR + FILENAME + ".mdc"`
       - **验证文件名**：生成文件名后，检查是否包含禁止的标记词，如包含则重新生成
```

---

### 步骤4：生成规则文件

**执行指令**：

```text
1. **按主题生成规则文件**（对每个规则主题 `TOPIC in RULE_TOPICS`）：
   - **如果 MERGE_MODE = "merge"**：读取现有文件，分析结构，在合适位置插入新规则，更新文件描述
   - **如果 MERGE_MODE = "create"**：生成规则文件内容（frontmatter、标题、描述、规则章节、示例），规则之间用分隔线分隔
   - **规则文件格式要求**：文件开头包含 frontmatter（必须包含 globs 和 apply 模式配置），每个规则作为独立章节，包含规则名称、描述、适用范围、规则内容、示例

2. 规则生成原则：
   - 基于数据源（user_correction、rule_improvements 或业务文档）生成具体规则
   - 规则要具体、可执行，不要过于抽象
   - 提供清晰的示例（正确和错误）
   - **⚠️ 重要：设置合适的 globs 模式和 apply 模式**：
     * **globs 模式配置**：
       - 使用步骤3中确定的 `TARGET_WORKSPACE`，不要重新确定工作区
       - `CURRENT_WORKSPACE = TARGET_WORKSPACE.uri.fsPath`，分析代码结构确定 globs 模式
       - **避免范围过大的全局模式**（如 `**/*`、`**/*.{ts,js}`），优先使用相对路径模式（如 `src/**/*.ts`）
       - **多项目工作区处理**：确保 globs 不匹配其他工作区文件，优先使用相对路径，在规则描述和 frontmatter 中明确标识适用工作区
     * **apply 模式配置**（必须在 frontmatter 中配置）：
       - **applyAlways**：规则始终应用，无论文件或上下文如何（适用于通用规范，如代码风格、命名规范）
       - **applyIntelligently**：根据特定条件或上下文智能应用规则（适用于需要上下文判断的规则）
       - **applyToSpecificFiles**：仅对特定文件或文件类型应用规则（适用于特定场景的规则）
       - **applyManually**：需要手动触发规则的应用（适用于可选规则）
       - **根据规则性质选择合适的 apply 模式**：分析规则内容，判断规则应该何时应用，选择合适的模式
   - 如果是 user_correction 类型，必须包含：
     * 错误案例分析：详细分析错误的原因
     * 正确的分析方法：说明应该如何分析
     * 检查清单：提供避免类似错误的检查项
   - **如果涉及业务概念混淆**：
     * 如果存在相关的业务规则文件，必须引用这些规则文件
     * 如果存在相关的业务规则文件，使用 `@.cursor/rules/{RELATIVE_PATH}` 格式引用（`RELATIVE_PATH` 为相对于 `.cursor/rules/` 的相对路径，包含 `.mdc` 扩展名，使用正斜杠 `/`）
     * 必须说明如何正确理解业务概念
     * 必须提供业务概念理解的检查清单
     * 如果不存在相关业务规则文件，应该生成或建议生成
   - **保证通用性**：
     * 规则应该通用，不硬编码特定的业务概念名称
     * 使用占位符或示例说明（如：X、Y、业务概念A、业务概念B）
     * 规则应该适用于所有业务概念，而不仅仅是特定的概念
     * 不硬编码特定的规则文件名，通过规则文件的描述或内容自动发现相关规则
   - **⚠️ 防止范围过大规则干扰**：
     * 在规则文件的 frontmatter 中，如果使用全局模式，添加注释说明适用范围
     * 在规则描述中明确说明：本规则仅适用于当前工作区
     * 避免生成可能干扰其他工作区的规则

3. **保存规则文件**：验证 `RULE_FILE_PATH` 在 `TARGET_WORKSPACE` 内，写入文件（UTF-8编码），显示保存位置和操作类型（合并/创建），记录到 `GENERATED_FILES`
4. 获取时间戳：`TIMESTAMP=$(date +"%Y-%m-%d %H:%M:%S")` 或 `TIMESTAMP=$(date +"%Y%m%d_%H%M%S")`，规则文件末尾元数据使用 `TIMESTAMP` 变量
5. 生成规则生成报告（强制步骤，总分格式）：报告文件路径 REPORT_FILE="${GENERATE_RULE_DIR}/generated_rules.md"（如已存在则添加时间戳后缀），必须创建报告文档，包含以下内容：
     * **第一部分：核心结论**（最前面，突出显示）：
       - 报告标题：# 规则生成报告
       - 生成时间：${TIMESTAMP}
       - 当前使用的模型：当前使用的AI模型名称
       - **生成结果总结**（1-3句话总结生成结果，突出显示）：
         * 如果 MERGE_OPERATIONS.length > 0 && CREATE_OPERATIONS.length > 0：✅ **成功生成 ${CREATE_OPERATIONS.length} 个新规则文件，合并 ${MERGE_OPERATIONS.length} 个相似规则文件**
         * 如果 MERGE_OPERATIONS.length > 0 && CREATE_OPERATIONS.length == 0：✅ **成功合并 ${MERGE_OPERATIONS.length} 个相似规则文件，未创建新文件**
         * 如果 MERGE_OPERATIONS.length == 0 && CREATE_OPERATIONS.length > 0：✅ **成功生成 ${CREATE_OPERATIONS.length} 个新规则文件**
         * 如果 MERGE_OPERATIONS.length == 0 && CREATE_OPERATIONS.length == 0：⚠️ **未生成新规则文件，请检查数据源和规则内容**
     * **第二部分：统计摘要**（关键数据一目了然）：
       - 数据源类型：SOURCE_TYPE（user_correction/rule_improvements/business_doc/business_doc_content/codebase）
       - 规则分类：RULE_CATEGORY（business/technical）
       - 规则文件列表：GENERATED_FILES（所有生成或合并的文件路径）
       - 规则主题列表：RULE_TOPICS（所有规则主题，如：logging、naming、exception）
       - 合并操作数：${MERGE_OPERATIONS.length}
       - 创建操作数：${CREATE_OPERATIONS.length}
       - 保存模式：SAVE_MODE（workspace/global）
     * **第三部分：操作详情**（详细记录）：
       - 合并操作列表：MERGE_OPERATIONS（如果有合并操作，记录合并的文件）
       - 创建操作列表：CREATE_OPERATIONS（如果有创建操作，记录创建的文件）
     * **第四部分：生成详情**（详细说明）：
       - 生成规则概述：简要说明生成的规则内容和目的
       - 规则生成详情：
         * 如果 SOURCE_TYPE="user_correction"：记录用户纠正的错误、AI的错误理解、正确的理解、错误原因分析
         * 如果 SOURCE_TYPE="rule_improvements"：记录规则优化建议的来源和内容
         * 如果 SOURCE_TYPE="business_doc" 或 "business_doc_content"：记录业务文档的来源和关键内容
         * 如果都没有：记录代码库分析的结果和识别的规则模式
       - 生成的规则内容摘要：简要说明生成的规则文件包含哪些规则
       - 规则适用范围：globs 模式和适用文件类型
     * **第五部分：后续建议**：
       - 如何使用和调整生成的规则
   - 将报告内容写入文件：REPORT_FILE
   - 使用 UTF-8 编码
   - 验证报告文件已成功生成
   - 如果报告文件未生成，生成流程视为未完成
```

---

### 步骤5：规则文件格式

**生成的规则文件格式**：

```markdown
---
globs:
  - "**/*.{ts,tsx,js,jsx}"  # 根据实际需要调整，避免范围过大
apply: applyAlways  # 或 applyIntelligently / applyToSpecificFiles / applyManually，根据规则性质选择
---

# 生成的代码评审规则

本文档包含基于规则优化建议/业务文档生成的代码评审规则。

## 规则 1：{规则名称}

### 规则描述
{规则的详细描述，说明规则的目的和适用场景}

### 适用范围
- 文件类型：{文件类型说明}
- 代码模式：{适用的代码模式}

### 规则内容
{具体的规则内容，详细说明需要检查的内容}

### 示例

#### ✅ 正确示例
\`\`\`typescript
// 正确的代码示例
\`\`\`

#### ❌ 错误示例
\`\`\`typescript
// 错误的代码示例
\`\`\`

---

## 规则 2：{规则名称}
...

---

**生成时间**: ${TIMESTAMP}  # ⚠️ 必须使用动态生成的 TIMESTAMP，禁止硬编码
**数据源**: {数据源类型}  # 仅用于记录，不影响文件名
**项目类型**: {项目类型}
```

---

### 步骤6：输出和提示

**执行指令**：

```text
1. 显示成功消息：如生成多个规则文件则列出所有文件路径和操作类型，如只生成一个则显示单个文件信息，显示规则分类、保存模式、报告路径
2. 提示规则已生效：规则文件已保存到 `.cursor/rules/{RULE_CATEGORY}/` 目录，会在执行 `/review` 时自动加载和使用，规则文件会根据 globs 属性自动匹配变更文件
3. 提供使用建议：查看规则文件确认是否符合需求，查看报告了解详细信息，根据实际情况调整 globs 模式和 apply 模式以及规则内容
4. 可选：询问用户是否打开文件查看
```

**输出位置**：

```
.cursor/rules/
└── {filename}.mdc  # 生成的规则文件（直接生效）

.cursor-helper/{branch_name}/generate-rule/
└── generated_rules.md  # 规则生成报告（强制生成）
```

---

## 💡 使用示例

### 示例 1：基于用户纠正错误生成规则

```bash
# 用户纠正AI的错误理解
/generate-rule
# 用户输入：我刚刚还纠正你了ctr的事情 你理解错了 你为什么会理解错？总结成rule下次避免
```

**流程**：
1. AI识别用户纠正错误的情况
2. AI分析理解错误的原因
3. AI生成避免类似错误的规则文件到 `.cursor/rules/`
4. 规则文件自动生效，无需额外导入步骤

### 示例 2：基于规则优化建议生成规则

```bash
# 先执行评审
/review

# 然后基于 rule_improvements.md 生成规则
/generate-rule
```

**流程**：
1. `/review` 生成评审报告和 `rule_improvements.md`
2. `/generate-rule` 读取 `rule_improvements.md`，直接生成规则文件到 `.cursor/rules/`
3. 规则文件自动生效，无需额外导入步骤

### 示例 3：基于业务文档生成规则（无现有规则）

```bash
# 提供业务文档 URL
/generate-rule @Browser https://your-business-doc-link.com

# 或直接粘贴业务文档内容
/generate-rule
# 然后粘贴业务文档内容
```

**流程**：
1. `/generate-rule` 读取业务文档
2. 分析代码库，了解技术栈和代码风格
3. 结合业务文档和代码库，直接生成规则文件到 `.cursor/rules/`
4. 规则文件自动生效，无需额外导入步骤

### 示例 4：基于项目整体情况生成规则（无数据源）

```bash
# 直接生成规则（无数据源，无评审报告）
/generate-rule
```

**流程**：
1. `/generate-rule` 读取项目 README.md（如果存在），了解项目概述、技术栈、开发规范
2. `/generate-rule` 读取 package.json（如果存在），了解项目依赖、脚本、配置
3. `/generate-rule` 分析项目目录结构，了解项目架构和组织方式
4. `/generate-rule` 扫描主要源代码目录，了解代码风格和编码模式
5. `/generate-rule` 基于项目实际情况生成规则（代码风格、命名规范、错误处理、日志记录等）
6. 规则文件自动生效，无需额外导入步骤

**适用场景**：
- 新项目初始化，需要快速生成基础规则
- 没有执行过 `/review`，但需要生成规则
- 希望基于项目整体情况生成规则，而不是基于评审报告

---

## 📁 目录结构

规则生成完成后，目录结构如下：

```text
.cursor/rules/
├── business/
│   └── {filename}.mdc  # 业务规则文件（直接生效）
└── technical/
    └── {filename}.mdc  # 技术规则文件（直接生效）

.cursor-helper/{branch_name}/generate-rule/
└── generated_rules.md  # 规则生成报告（强制生成）
```

---

## ✅ 生成检查清单

规则生成完成后，必须确认：

- [ ] 规则文件已成功生成：`{RULE_FILE_PATH}` 必须存在且内容完整 ✅ **强制检查**
- [ ] **规则生成报告已生成**：`${GENERATE_RULE_DIR}/generated_rules.md` 必须存在且内容完整 ✅ **强制检查**
- [ ] 规则文件格式正确（包含 frontmatter、globs 模式和 apply 模式配置）
- [ ] 规则内容符合数据源要求
- [ ] 多工作区情况下，规则文件保存到正确的工作区
- [ ] 规则生成报告包含所有必需内容（生成时间、数据源类型、规则概述、生成详情等）

**⚠️ 重要**：如果规则文件或规则生成报告未生成，生成流程视为未完成

---

## ⚠️ 禁止事项

**⚠️ 严格禁止**：

- ❌ **禁止修改命令文件**：AI不得直接修改 `.cursor/commands/` 目录下的任何命令文件
- ❌ **禁止跳过规则生成报告生成**：必须生成规则生成报告文件
- ✅ **允许修改规则文件**：可以修改已存在的规则文件，但必须生成规则生成报告
- ✅ **修改规则文件时必须**：在规则生成报告中记录所有修改内容，包括修改的文件、修改的位置、修改的原因和修改后的内容
- ✅ **仅允许**：生成或修改规则文件到 `.cursor/rules/` 目录，生成规则生成报告

---

## 🚀 下一步操作推荐

### ✨ 推荐操作

- 📖 **查看规则**：打开 `.cursor/rules/{RULE_CATEGORY}/` 目录查看生成的规则文件（business/technical）
- 📋 **查看报告**：打开 `.cursor-helper/{BRANCH_NAME}/generate-rule/generated_rules.md` 查看规则生成报告
- 🔍 **调整规则**：根据项目需求调整规则内容、globs 模式和 apply 模式
- 🔄 **应用规则**：执行 `/review` 命令时，规则会自动加载和应用
- 📝 **继续生成**：基于其他评审报告或业务文档继续生成规则
- 📚 **获取帮助**：输入 `/help` 获取详细操作指引

### 💡 使用技巧

- 规则文件会根据 globs 属性自动匹配变更文件
- 建议先执行 `/review` 生成 `rule_improvements.md`，再执行 `/generate-rule`
- 规则文件直接生效，无需额外导入步骤
- 💡 **需要帮助？** 输入 `/help` 获取详细操作指引

**推荐流程**：
```bash
/review  →  /generate-rule  →  调整规则  →  /review（验证）
```

---

## 🎯 问题有奖反馈（欢迎来吐槽！）

**💬 老哥有话要说？有奖反馈等你来拿！**

- 😤 **生成效果很烂？** 快来吐槽，有奖！
- 💡 **有强烈的功能诉求？** 赶紧提建议，有奖！
- 🐛 **遇到 bug 了？** 别憋着，说出来，有奖！
- ✨ **有更好的想法？** 我们洗耳恭听，有奖！

### 🔗 有奖反馈入口

**[👉 点击这里，说出你的想法，赢取奖励 👈](https://odocs.myoas.com/sheets/erAdP9Bx8jCDw7AG/MODOC)**

或者直接复制链接：`https://odocs.myoas.com/sheets/erAdP9Bx8jCDw7AG/MODOC`
