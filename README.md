# FM24 War Room

**Football Manager 2024 幕后建队与引援战情室** —— 面向场下管理（阵容深度规划、转会球探筛选、辅导小组配置、跨赛季成长追踪与合同体检）的本地 Web 看板 + 增强版 AI 球探 MCP 工作流。

> **零外部前端依赖 · 零 LLM Token 存档同步 · 开箱自带 Demo 数据预览**

---

## 核心特性

- **11 人阵型与位置深度看板**：可视化查看每个首发与轮换位置的阵容厚度（充裕 / 偏薄 / 急需补强）与角色契合度。
- **候选球员名单与双人属性对比抽屉**：内置 54 项完整属性、隐藏性格与角色评分，支持任意两名球员同屏对比。
- **辅导小组（Mentoring）规划**：按真实隐藏性格（职业、意志、野心、抗压、争议等）科学编组，规避负向性格传染。
- **跨月 / 跨赛季成长追踪与体检雷达**：本地留存轻量快照（`planner/snapshots/`），即便 FM 滚动覆盖存档也能追踪球员 CA 与属性涨跌，并自动预警即将到期的合同与租借。
- **0 Token 一键同步 `.fm` 存档**：`planner/server.js` 与 `planner/sync_from_save.js` 直接调用本地解析器，无需消耗 LLM Token 即可更新数值并保留你的中文批注。
- **增强版 `fm-open-scout` MCP Server（Git Submodule）**：在 [YanivGabay/fm-open-scout](https://github.com/YanivGabay/fm-open-scout) 基础上扩展了细分战术角色评分（SK / BPD / WB / IWB / DLP / BWM / SV / BBM / MEZ / AP / SS / IF / IW / AF / PF / DLF / TF）、合同到期筛选、惯用脚、身高、最小/最大属性与隐藏性格阈值过滤、零匹配瓶颈提示以及跨存档对比（`compare_saves`）。

---

## 快速开始

### 1. 克隆仓库（含子模块）

```bash
git clone --recurse-submodules https://github.com/FBTOY/fm24-warroom.git
cd fm24-warroom
```

如果克隆时忘记加 `--recurse-submodules`，可执行：

```bash
git submodule update --init --recursive
```

### 2. 安装 MCP 依赖

需要 **Node.js 20+**。

```bash
cd fm-open-scout
npm install
cd ..
```

### 3. 直接预览 Demo 看板

项目内置了一套完全虚构的俱乐部演示数据（`planner/data.demo.js` 与 `planner/profiles.demo.js`），不含任何个人存档信息。直接启动本地服务即可浏览全部功能：

```bash
node planner/server.js
```

浏览器打开 `http://127.0.0.1:3456` 即可体验。

### 4. 接入你的 FM24 本地存档

1. 复制 MCP 配置模板：
   ```bash
   cp .cursor/mcp.example.json .cursor/mcp.json
   ```
2. 编辑 `.cursor/mcp.json`，将 `<YOUR_REPO_PATH>` 改为本仓库绝对路径，将 `<YOUR_DOCUMENTS>` 改为你的 FM24 存档目录（例如 `.../Sports Interactive/Football Manager 2024/games`）。
3. 同步存档（任选一种方式）：
   - 在看板网页右上角点击 **⚡ 同步存档**；
   - 或在终端运行：
     ```bash
     node planner/sync_from_save.js
     ```

首次同步会在本地生成 `planner/data.js`、`planner/profiles.js` 与 `planner/snapshots/`（均已被 `.gitignore` 忽略，不会泄露你的个人存档数据），自动替换 Demo 演示数据。

---

## 项目结构

```text
fm24-warroom/
├── planner/                  # 本地零依赖 Web 战情室与同步引擎
│   ├── index.html            # 前端主页面
│   ├── app.js                # 看板交互、对比抽屉与成长视图
│   ├── styles.css            # 浅色/深色主题样式
│   ├── server.js             # 本地轻量 HTTP 服务与同步 API
│   ├── sync_from_save.js     # 0-Token 存档解析与快照归档脚本
│   ├── data.demo.js          # 虚构演示数据（阵容/目标/辅导组）
│   └── profiles.demo.js      # 虚构演示数据（属性/成长/体检）
├── fm-open-scout/            # Git Submodule（增强版 FM 存档解析 MCP）
├── .cursor/mcp.example.json  # Cursor MCP 配置模板
├── RESEARCH.md               # FM24 AI Agent 技术路线调研记录
└── LICENSE                   # GNU GPL v3.0
```

---

## 致谢与开源协议

- 本项目主仓库（`fm24-warroom`）采用 **[GNU General Public License v3.0 (GPL-3.0)](./LICENSE)** 协议开源。
- 子模块 `fm-open-scout` 基于 **[YanivGabay/fm-open-scout](https://github.com/YanivGabay/fm-open-scout)**（**[MIT License](./fm-open-scout/LICENSE)**）进行 Fork 与功能增强，并保留其原始 MIT 协议与原作者版权声明。
