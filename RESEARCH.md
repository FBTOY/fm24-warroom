# FM24 AI Agent 方案调研记录

> 记录日期：2026-11-30  
> 目标：通过 AI Agent 读取 Football Manager 2024（FM24）数据，为游戏提供阵容、引援、战术等建议。

---

## 三条主流技术路线

### 路线一：直接解析 `.fm` 存档 + MCP Server（当前优先试用）

**原理**：游戏内正常保存（`Ctrl+S`），本地工具直接解析 `.fm` 二进制存档，通过 MCP 暴露给 Cursor / Claude / Codex 等 Agent。

* **[YanivGabay/fm-open-scout](https://github.com/YanivGabay/fm-open-scout)**（最直接匹配）
  * **构成**：Rust `.fm` 存档解析器（支持 FM24/26/27）+ Node.js MCP Server + 球探 Skill (`skills/fm-scout/SKILL.md`)。
  * **可读取数据**：全库球员 CA/PA、全部 54 项属性（含隐藏属性）、性格、位置、俱乐部、合同/薪资/身价、上次转会费、租借关系。
  * **MCP 工具**：
    * `list_saves` / `load_save`：列出并加载本地最新存档。
    * `search_players`：按角色、位置、CA/PA、年龄、身价、薪资、自由球员、"愿意加盟本队"等条件筛选与排序。
    * `player`：单球员完整档案（含隐藏属性与性格）。
    * `squad` / `compare_squads`：本队阵容、各位置最佳 11 人、与竞争对手的实力差距。
    * `similar_players`：按能力或踢球风格找相似球员。
    * `project_player`：估算球员未来属性成长（现实预期 / 上限）。
  * **依赖**：Node.js 20+，首次运行时自动从 GitHub Release 下载对应系统的 Rust 解析器并校验 SHA-256。
* **[oguzhanozfe/fm-career-mcp](https://github.com/oguzhanozfe/fm-career-mcp)**
  * 基于 `fm_save_parser` 扩展了 `build_tactic`（构建战术）、`staff_audit`（职员审计）、`review_match`（赛后复盘）等工具，还提供 `fair` 模式（只读主教练可见信息）。但主要针对 FM27 打磨，FM24 下依赖 `fmsave` 的比赛复盘功能受限。

* **优点**：零手动导出，保存存档即可提问；数据完整、查询快。
* **缺点**：缺少比赛实战统计（xG、传球、跑动等）与实时战术板；默认包含 CA/PA 与隐藏属性（如需“真实无剧透模式”需通过 Prompt 或二次封装过滤）。

---

### 路线二：实时读取运行中的 `fm.exe` 内存

**原理**：类似 Genie Scout / FMRTE，附加到运行中的 FM24 进程读取内存，无需保存。

* **[barak14/fm-editor](https://github.com/barak14/fm-editor)**
  * 原生支持 Windows 下的 FM24（Steam / Epic），可实时读取球员、职员、俱乐部、球场。
  * 自带只读 MCP Server（`fm-editor.exe --mcp-only --mcp-port 7884`），但接口偏底层（`search_entities`、`read_entity_fields` 等），适合做数据源二次封装。
* **[Forsti37/FM24-Companion](https://github.com/Forsti37/FM24-Companion)**
  * 非 LLM Agent，但针对 FM24 (24.4.2) 实现了完整的实时内存读取（体力/比赛状态、轮换、发展、合同建议），可作为后续自研参考。

* **优点**：真正实时，能拿到当天体力、伤病、士气、职员、财务等动态信息。
* **缺点**：强绑定 FM24 具体版本号与平台（Steam/Epic）；读取进程内存可能触发杀毒软件误报。

---

### 路线三：游戏内导出 HTML 视图（`Ctrl+P`）+ AI 分析

**原理**：在 FM24 阵容/球探/数据中心加载自定义视图（`.fmf`），`Ctrl+A` → `Ctrl+P` 打印为网页（HTML），再由脚本或 Agent 解析。

* **[laweh-dev/fm-save-copilot](https://github.com/laweh-dev/fm-save-copilot)**：提供现成 `.fmf` 视图（球队属性、联赛/市场、球队比赛统计），导入 HTML 生成体育总监报告。
* **[tankgriffin/FM24App](https://github.com/tankgriffin/FM24App)**：导入 CSV/HTML 阵容，带战术板与 AI 战术建议。

* **优点**：保留战争迷雾（不看隐藏属性/PA）；唯一能轻松拿到比赛实战统计（xG、关键传球、抢断、上场时间等）的方案，适合战术复盘与 Moneyball 数据流。
* **缺点**：每次更新数据需手动导出；海外现成工具大多要求游戏界面切换为英文（自研解析器可支持中文表头）。

---

## 方案对比

| 维度 | 路线一：`.fm` 存档 MCP | 路线二：实时内存读取 | 路线三：HTML 导出 |
| :--- | :--- | :--- | :--- |
| 现成可用度 | 高（`fm-open-scout` 开箱即用） | 中（偏底层或非 Agent） | 高（但多为英文版） |
| 操作成本 | 极低（游戏内保存即可） | 极低（运行中实时读） | 中（需手动 `Ctrl+P` 导出） |
| 比赛统计/战术数据 | 弱 | 中 | 强 |
| 是否保留战争迷雾 | 否（默认含 CA/PA/隐藏） | 否 | 是 |
| 适合场景 | 球探挖人、阵容评估、卖人/补强 | 实时排兵布阵、状态监控 | 战术复盘、Moneyball、沉浸式助教 |

## 后续演进思路

1. **阶段 1（当前）**：直接接入 `fm-open-scout` MCP 体验对话式球探与阵容分析。
2. **阶段 2（可选）**：若需要中文优化、屏蔽隐藏属性/PA（真实模式）或加入比赛统计复盘，可在路线一基础上补充路线三的中文 HTML 视图解析。
