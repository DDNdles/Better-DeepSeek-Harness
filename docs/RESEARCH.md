# Claude Desktop（Code 标签页）输出风格调研

> 调研日期：2026-12-11。范围：Claude Desktop 内的 **Claude Code 会话输出风格**，而非普通 Claude 聊天的语气设置，也不是模型、推理强度或权限模式。
>
> 证据分层：**官方文档**说明产品机制；**本机查询**说明当前环境列出的选项与设置；**示例**仅用于说明预期表现，不是五种风格的实际 A/B 实测。调研期间未切换本会话、未修改用户设置或调用付费 API 对五种风格逐一跑样例。

## 一、结论速览

本机 Code 设置接口列出 `default`、`Concise`、`Explanatory`、`Learning`、`Proactive` 五项，当前用户级默认值是 **Learning**。官方文档把 Default 算作无额外风格，并称另有四种内置风格。输出风格是施加于整个会话的**行为和表达指令**，不是强制策略；通常不改变工程任务的权限边界，也不等同于切换模型。来源：[官方输出风格文档](https://code.claude.com/docs/en/output-styles)。

| 风格 | 核心变化 | 适用情境 | 典型代价/注意 |
|---|---|---|---|
| Default | 无额外风格指令，采用标准软件工程系统提示 | 常规编码与讨论 | 信息密度和语气由一般指令及任务决定 |
| Concise | 首句给结果，省略开场、逐步叙述和结尾复述 | 已熟悉项目、只想快速看结论 | 仍应完整呈现错误、失败、安全警告及用户明确索要的细节 |
| Explanatory | 完成任务，并穿插简短 `Insight` 说明选择依据 | 学习代码库的设计脉络 | 回复通常更长，输出 token 可能增加 |
| Learning | 在 Explanatory 基础上，留一小段有真实设计取舍的代码让人写 | 希望动手练习而非只读解释 | 遇到合适任务会写入 `TODO(human)` 并暂停等待参与，节奏变慢 |
| Proactive | 立即开始，例行决策自行作合理假设；不主动进入规划模式 | 希望减少例行问答和停顿 | 仍须对删除数据或改动共享/生产系统先确认；权限提示照常发生 |

上述效果是官方设计目标，不是可靠的逐次保证；实际输出还受到用户要求、系统/项目规则、工具权限与任务性质影响。

## 二、逐项行为与示意

### 1. Default

不选额外输出风格。Claude Code 使用为软件工程任务准备的标准系统提示。**不是**“没有任何指令”，而是没有附加的风格指令。适合想把任务要求写在单次提示里、或不想被固定叙事风格影响的会话。

**同题示意**（题目：修复一个空值处理错误）：`已修复空值分支并运行相关测试。变更位于……`。这是说明性的模拟，不代表真实调用记录。

### 2. Concise

回答第一句直接陈述结果或答案；省略开场白、过程旁白和结尾复述。简单问题默认约一至三句，但用户要求细讲时仍应充分解释；失败测试、错误输出、安全提醒和破坏性操作确认不应为追求简短而省略。**简短的是沟通，不是降低工程验证质量。**

**同题示意**：`已修复空值处理，相关测试通过。修改了……`。

### 3. Explanatory

保留 Default 的任务执行方式，同时在修改前后插入标为 `Insight` 的短说明，通常是两三条与当前代码库有关的设计依据，而非泛泛讲语法。适合需要理解“为什么这样写”的维护、交接与代码导览。

**同题示意**：`已修复……`，随后附 `Insight`，解释为何沿用现有验证层而非在每个调用点重复判空。

### 4. Learning

兼有 Explanatory 的洞见说明，并在存在**真实设计决策**的小段代码上邀请用户亲自实现；模型先放置 `TODO(human)`，交代上下文、具体任务和权衡，然后停止等待，用户完成后再继续集成。常规样板代码仍由 Claude 处理。适合教学和结对练习；时间紧、需要无人值守完成交付时未必合适。

**同题示意**：先完成错误处理外围结构，在有两种合理回退策略的分支留 `TODO(human)`，邀请用户写几行决策逻辑。不是说所有任务都会触发练习；纯文档调研没有必要人为制造练习空缺。

### 5. Proactive

收到任务后尽快动手，例行决策自行作合理假设，不主动进入 plan mode（除非用户要求规划）；用户可以随时纠偏。其风格指令要求在删除数据或更改共享/生产系统前在对话中确认。**风格不会改变权限模式**，工具调用仍受现有审批机制约束。

**同题示意**：依据现有测试与项目惯例选择空值语义，直接实施并验证；若修复涉及清空生产数据，则必须停下确认。

## 三、Desktop 中如何选择、何时生效

- **本机观察**：Code 标签页设置接口返回上述五项；用户级默认 `output_style = Learning`。这只证明当前查询时的用户默认设置，不证明每个已运行会话一定都是 Learning，也不证明存在自定义风格。
- **Desktop UI**：官方文档指向 Settings → Code（部分版本名称为 Claude Code）。Desktop 中 `/config` 会打开应用设置，**不会**弹出终端 `/config` 的菜单。会话标题栏的 Output style 菜单可对当前会话选择风格；更改用户默认值只影响后续新会话，两者应区分。
- **设置文件**：全局默认可在 `~/.claude/settings.json` 设置 `"outputStyle": "Explanatory"`；项目个人覆盖写在 `.claude/settings.local.json`，团队共享写在 `.claude/settings.json`。JSON 值大小写要与显示名一致，例如 `Learning` 而非 `learning`；终端 `/output-style concise` 命令参数不区分大小写。
- **优先级**：受管理设置 > 命令行单会话设置 > 项目本地 > 项目共享 > 用户设置。官方称命令或菜单通常把选择写到项目本地文件；本应用的会话标题栏控制与用户默认设置是两个不同作用域，切勿把“当前会话切换”误写成“全局默认已变”。
- **生效与缓存**：在支持即时切换的 Claude Code 版本中，切换后从**下一条用户消息**起生效。新风格指令作为后续对话消息追加，之前的提示缓存前缀仍可复用；风格本身可能增加输入 token，Explanatory/Learning 通常增加输出 token，Concise 倾向于缩短输出。官方特别指出旧版 v2.1.251 以前需 `/clear` 或新会话才生效。不同嵌入版本应以实际菜单和行为为准。

设置作用域与切换细节：[输出风格](https://code.claude.com/docs/en/output-styles#change-your-output-style)、[设置优先级](https://code.claude.com/docs/en/settings#settings-precedence)、[切换时的缓存行为](https://code.claude.com/docs/en/prompt-caching#changing-output-style)。

## 四、自定义风格：从需求到配置

在用户级 `~/.claude/output-styles/` 或项目级 `.claude/output-styles/` 放 Markdown 文件；文件名通常就是风格名，也可在 YAML frontmatter 写 `name`。项目中从工作目录至仓库根目录的嵌套目录均可能被加载，同名时离工作目录最近者优先。插件也可以附带输出风格；受管理策略可配置其自身的风格目录。

示意（**不会创建或启用**，仅作可复制模板）：

```markdown
---
name: Evidence First
description: Start with verified facts, then decisions
keep-coding-instructions: true
---

For each technical conclusion, distinguish observations from assumptions.
When editing code, cite the files and tests that support your choice.
Keep routine replies short unless the user asks for a detailed explanation.
```

`keep-coding-instructions: true` 对仍需编码的自定义风格尤其重要：在**完整系统提示**模式下，自定义风格默认不保留 Claude Code 内置的软件工程指导部分；设为 true 可保留。若使用精简系统提示，这个字段不产生该效果。其他 frontmatter 字段：`description` 是选择器说明；`force-for-plugin` 仅适用于插件风格，启用后可自动强制选择。字段拼错会被忽略；YAML 解析失败时会按文件名加载而不应用元数据。终端会话中修改风格文件后需重启 Claude Code 才能重新读取。详见[自定义风格与 frontmatter](https://code.claude.com/docs/en/output-styles#create-a-custom-output-style)。

## 五、与其他机制的边界

| 需求 | 更适合的机制 | 原因 |
|---|---|---|
| 所有回答都偏短、偏教学或更主动 | 输出风格 | 会话级沟通与协作方式 |
| 仓库结构、运行命令、团队约定 | `CLAUDE.md` | 项目知识，不应和说话风格捆绑 |
| 某一类任务的专门步骤 | Skill | 按任务匹配，不污染其他对话 |
| 每次编辑后都必须运行格式化、禁止某类命令 | Hook/权限规则 | 风格只是可遵循的指令，不能保证强制执行 |
| 具有独立模型与工具的专门助手 | Subagent | 独立上下文；通常不继承主会话的风格，fork 例外 |
| 工具调用是否自动批准 | 权限模式 | Proactive 不能替代权限审批 |
| 回答背后的推理深度或模型 | 模型/effort 设置 | 与输出风格是不同控制轴 |

官方对[功能选型](https://code.claude.com/docs/en/output-styles#choose-between-an-output-style-and-other-features)及[作用机制](https://code.claude.com/docs/en/output-styles#how-output-styles-work)有进一步说明。

## 六、在这个项目中的建议与研究限制

1. 写代码并希望顺便理解项目设计：选 **Explanatory**；需要自己练习关键决策：选 **Learning**。
2. 需要迅速读取结果或大批量短问答：选 **Concise**；希望例行事项少打断：选 **Proactive**；无稳定偏好：选 **Default**。
3. 如果要做真正可复现的 A/B 对比，应在**相同模型、相同权限、同一提交、相同输入、独立会话**下记录完整回复、工具调用、是否等待用户、测试结果和 token；不要拿本文的模拟句子冒充实验。
4. 本调研没有逐一切换本 Desktop 会话测试，也未拿到产品内部私有 system prompt；内置行为以官方公开文档为准。终端中的 `claude --version` 在当前 Bash 环境不可用，故未核实本机 Claude Code 二进制版本。全局指导中提到的 `SKILLS_INDEX.md` 在本会话可访问路径下不存在，因此已检查可用技能列表并调用相关 Claude 文档技能，未凭空声称读过该索引。

## 七、资料与核对记录

- [Claude Code 官方文档：Output styles](https://code.claude.com/docs/en/output-styles)——定义、五项行为、自定义风格、版本限制、使用边界。
- [Claude Code 官方文档：Settings](https://code.claude.com/docs/en/settings)——配置文件作用域、优先级、Desktop `/config` 行为。
- [Claude Code 官方文档：Prompt caching](https://code.claude.com/docs/en/prompt-caching#changing-output-style)——会话中切换风格如何影响缓存与生效时点。
- 本机 Code 设置接口 `get_settings`（2026-12-11）：`output_styles = [default, Concise, Explanatory, Learning, Proactive]`；用户级默认 `Learning`。这属于本地观察，非公开网页来源。
