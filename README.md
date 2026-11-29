# Agentic Design Patterns · 交互式学习平台

围绕 Antonio Gulli 同名著作（《Agentic Design Patterns: A Hands-On Guide to Building Intelligent Systems》）章节结构制作的**纯前端交互式学习网站**。

> 本站的讲解、流程图、示例代码与测验题均为原创编写，属于学习摘要，不含原书正文。书籍版权归作者所有；原始资料请以 [GitHub 仓库](https://github.com/evoiz/Agentic-Design-Patterns) 为准。

## 功能

### 基础层
- **28 个主题**：21 章正文 + 7 篇附录，按 4 个学习阶段 + 附录组织
- **原创中文精讲**：核心思路、学习目标、关键概念、代码骨架、常见误区
- **交互式流程图**：每个模式一张 SVG 流程图，点击/键盘选中节点查看步骤说明
- **随堂测验**：每主题 3 道基础题，提交后即时反馈与解析
- **学习进度**：本机保存完成状态、测验成绩、收藏与笔记，含徽章与各阶段进度
- **搜索与筛选**：按章节名、英文名、概念关键词搜索；模式图谱按阶段筛选

### 深化层（基于原书 PDF 逐节整理）
- **原书精读**：按原书真实小节顺序整理 242 节中文摘要，采用编号分栏排版；保留原书的具体例子、数字与 prompt 措辞
- **阅读宽度可调**：拖动正文右边缘，或在「学习进度 → 阅读宽度」用滑块调整（720–1440px），偏好保存在本机；窄宽度下自动加大行距
- **框架代码示例**：62 段取自原书的代码，覆盖 LangChain / LangGraph / Google ADK / CrewAI / OpenAI API 等
- **深度测验**：84 道深度题，考察原书细节与设计权衡，附带解析
- **实战项目**：每章一个可验收的跨模式实战项目
- **交互实验室**：28 个可编辑的浏览器沙箱示例，模拟 LLM / 工具 / 记忆 / 审批，逐步显示执行轨迹。沙箱运行在隔离 iframe 中，有 3 秒超时与无限循环拦截，不调用外部 API、不产生费用

## 本地运行

直接用浏览器打开 `index.html` 即可（无需安装依赖）。

如果想用本地服务器：

```bash
cd agentic-patterns-learning
python -m http.server 8123
# 打开 http://localhost:8123
```

## 部署到 GitHub Pages

仓库中已包含 `.github/workflows/deploy.yml`。将本目录内容提交到仓库后：

1. 进入仓库 **Settings → Pages**
2. Build and deployment 的 Source 选择 **GitHub Actions**
3. 推送到 `main` 分支即自动发布

如果不用 Actions，也可以把目录内容推到 `gh-pages` 分支，并在 Pages 设置中选择该分支。

## 内容来源与版权

- 原书 PDF 仅用于研究解析，**未随本平台发布**；抽取脚本与中间文本也已移除。
- `content/deep-1.js` 至 `deep-4.js` 是依据原书正文逐节整理的**原创中文摘要**，保留原书的具体例子、数字与 prompt 措辞，但不复制原书段落。
- `codeExamples` 中的代码来自原书示例，按其原有框架标注（LangChain / LangGraph / Google ADK / CrewAI / OpenAI API 等）；原书没有代码的附录，明确标注为「工程补充伪代码」。
- 书籍版权归 Antonio Gulli 所有；原始资料见 [GitHub 仓库](https://github.com/evoiz/Agentic-Design-Patterns)。

## 数据结构

基础内容集中在 `data.js` 的 `window.DATA`；深化内容在 `content/deep-*.js` 的 `window.DEEP`（按 ID 索引，含 `sections`、`deepIdea`、`useCases`、`tradeoffs`、`codeExamples`、`pitfalls`、`deepQuiz`、`project`）。浏览器沙箱示例在 `sandbox.js` 的 `window.SANDBOX.demos`。

```js
{
  id: 1, num: '01', kind: 'chapter', part: 1,
  title: '提示链', en: 'Prompt Chaining',
  level: '入门', minutes: 25, tags: [...],
  summary: '...', idea: ['...', '...'],
  objectives: [...], concepts: [{ term, desc }],
  diagram: 'chain', steps: [...], stepDesc: [...],
  codeTitle: '...', code: '...', pitfalls: [...],
  quiz: [{ q, options, answer, explain }],
  notebook: 'Chapter_01_Prompt_Chaining_(Code_Example).ipynb'
}
```

新增主题只需向数组追加一个对象；流程图类型从 `app.js` 的 `LAYOUTS` 中选取或新增布局。

## 进度存储

使用 `localStorage` 键 `agentic-patterns-progress-v1`，保存：

- `completed`：已完成主题 ID
- `scores`：每章最好成绩与尝试次数
- `notes`：每章笔记
- `bookmarks`：收藏的主题
- `last`：最近访问的章节

在「学习进度」页可一键重置。

## 浏览器支持

面向现代浏览器（Chrome / Edge / Firefox / Safari 当前版本）。使用原生 `<progress>`、`<dialog>`、`:has()`、`<search>`、`<fieldset>` 等标准特性；代码区在窄屏下自动换行。
