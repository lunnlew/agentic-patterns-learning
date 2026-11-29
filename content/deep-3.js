window.DEEP = window.DEEP || {};
Object.assign(window.DEEP, {
  "15": {
    sections: [
      { heading: "模式概览（Inter-Agent Communication Pattern Overview）", body: "原书把单个智能体的局限定性为「孤立」：即使能力先进，面对跨领域、多面向的复杂问题仍会碰壁，因为缺少共同语言。A2A（Agent2Agent）是被多家技术公司与服务提供商支持的开放标准，目标是在不同框架之间建立互操作——用 LangGraph、CrewAI 或 Google ADK 开发的智能体可以无视出身差异协同工作。背书方包括 Atlassian、Box、LangChain、MongoDB、Salesforce、SAP、ServiceNow；Microsoft 计划把 A2A 集成进 Azure AI Foundry 与 Copilot Studio，Auth0 与 SAP 也在各自平台和智能体中接入。作为开源协议，A2A 接受社区贡献以推动演进与原书强调的广泛采纳。本章不只讲概念，最终要在 Google ADK 中落地实现，并用真实代码展示互操作如何达成。" },
      { heading: "核心概念与核心参与者（Core Concepts / Core Actors）", body: "原书把 A2A 拆成六根支柱：核心参与者、Agent Card、Agent Discovery、Communication and Tasks、Interaction Mechanisms 与 Security，并称掌握它们是开发或集成 A2A 系统的前提。三个实体构成最小交互闭环：User 发起请求；A2A Client（Client Agent）代表用户请求动作或信息，可以是应用也可以是智能体；A2A Server（Remote Agent）提供 HTTP 端点处理请求并返回结果。关键限定是远端被当作 opaque 系统——客户端无需理解其内部运行细节，只需依据对外声明与标准消息交互。这种黑箱边界正是跨组织复用能力的前提，也把设计重心从内部实现转移到接口契约、状态语义与安全边界上。" },
      { heading: "Agent Card（智能体卡）", body: "Agent Card 是智能体的数字身份，通常是一个 JSON 文件，包含身份、端点 URL、版本、能力与认证要求。原书的 WeatherBot 卡声明 streaming 为 true、pushNotifications 为 false、认证 schemes 为 apiKey，默认输入输出为 text；两项技能 get_current_weather 与 get_forecast 各带示例问句与标签，如「What's the weather in Paris?」（意为：巴黎的天气怎么样？）。原书借这张卡说明：能力与认证都是机器可读的声明，客户端据此自动发现并调用，无需人工协商。" },
      { heading: "Agent 发现（Agent Discovery）", body: "发现机制解决「客户端如何找到卡」的问题，原书列出三条路径。Well-Known URI 把卡托管在标准化路径 /.well-known/agent.json，适合公开或领域性场景，覆盖面广且常被自动化工具直接读取。Curated Registries 是中心化目录，卡发布后可按条件查询，适合需要统一管理与访问控制的企业环境。Direct Configuration 则把卡信息内嵌或私下共享，适合紧耦合、不需要动态发现的私有系统。原书特别提醒：无论选哪种方式，都要保护 Agent Card 端点——通过访问控制、mTLS 或网络限制，因为卡里虽不含密钥，却可能包含敏感信息。发现方式的选择因此不只是便利性问题，也是治理边界问题。" },
      { heading: "通信与任务（Communications and Tasks）", body: "原书把通信建立在异步任务之上：任务是长时运行过程的基本工作单元，有唯一标识，并沿 submitted、working、completed 等状态流转，从而支持复杂操作中的并行处理。智能体之间用 Message 传递内容，消息由 attributes（描述优先级或创建时间等键值元数据）与一个或多个 parts（承载纯文本、文件、结构化 JSON 数据）组成。任务产出的实际结果称为 artifacts，同样由 parts 构成，并可随着结果产生而增量流式返回。所有通信走 HTTP(S)，载荷采用 JSON-RPC 2.0；服务端生成的 contextId 用于把相关任务归组、在多轮交互之间保持上下文。这段文字建立了后续三种交互机制共享的数据模型。" },
      { heading: "交互机制（Interaction Mechanisms）", body: "原书区分三种机制及其组合。同步 Request/Response 用 sendTask，客户端发出请求后等待单一完整答案，示例问题是「What is the exchange rate from USD to EUR?」（意为：美元兑欧元的汇率是多少？）。异步 Polling 适合较慢任务：服务端先回 working 与任务 ID，客户端可去做别的事，再周期性轮询直到 completed 或 failed。Streaming 用 sendTaskSubscribe 建立持久单向连接（SSE），持续推送状态变化与部分结果，示例查询为 JPY 到 GBP 的汇率。Push Notifications（Webhooks）面向极长或资源密集任务，客户端注册 URL，状态显著变化时才收到异步通知。卡里声明是否支持 streaming 与 push；协议模态无关，除 text 外也支持 audio 与 video。" },
      { heading: "安全（Security）", body: "原书把安全列为 A2A 的核心支柱而非附加项。Mutual TLS 建立加密且双向认证的连接，防止未授权访问与数据窃听。Comprehensive Audit Logs 完整记录每次通信的信息流、参与智能体与动作，用于问责、排障与安全分析。认证要求显式写在 Agent Card 中，把身份与策略集中管理。凭证处理上，智能体使用 OAuth 2.0 token 或 API key，通过 HTTP headers 传递，避免出现在 URL 或消息体里造成泄露。原书在发现一节还提醒保护卡的端点；两层合起来意味着：先安全地发现对方，再安全地调用对方。这与前面 opaque 远端的设定相呼应——信任来自协议层与审计，而非对内部实现的了解。" },
      { heading: "A2A 与 MCP（A2A vs. MCP）", body: "原书明确 A2A 是对 Anthropic 的 Model Context Protocol（MCP）的补充而不是替代，并用一张对比图说明分工：MCP 关注为智能体结构化上下文、连接外部数据与工具；A2A 关注智能体之间的协调与通信，支持任务委派与协作。关键要点部分再次强调，A2A 是管理不同智能体之间任务与工作流的高层协议，MCP 则为 LLM 提供访问外部资源的标准化接口。原书给出的目标是降低集成成本、提升效率，并促进复杂多智能体系统的互操作与创新。由此可推出一个实用判据：当问题是「这个智能体怎么用某个工具或数据源」时用 MCP；当问题是「哪个智能体来做这件事、结果怎么回传」时用 A2A。两者叠加才能覆盖完整的 agentic 系统。" },
      { heading: "实际应用与用例（Practical Applications & Use Cases）", body: "原书列出三类实践。Multi-Framework Collaboration 是首要用例：让 ADK、LangChain、CrewAI 等不同框架的独立智能体互相通信，使各司其职的专用智能体组合成复杂系统。Automated Workflow Orchestration 在企业场景中让智能体委派与协调任务：一个负责初始数据采集，交给第二个分析，再交给第三个生成报告，全程用 A2A 通信。Dynamic Information Retrieval 让主智能体向专用 data fetching agent 请求实时数据，后者调用外部 API 取回并回传。代码章节进一步给出 birthday planner 场景中的 Calendar Agent：用 Google Calendar 工具检查用户某时段是否有空，展示了「能力声明—发现—委派—结果回传」的完整链路，也说明用例与协议字段是一一对应的。" },
      { heading: "动手代码示例（Hands-On Code Example）", body: "原书示例来自 google-a2a/a2a-samples 仓库，有 Java、Go、Python 版本，演示 LangGraph、CrewAI、Azure AI Foundry、AG2 经 A2A 通信。第一段用 ADK 的 CalendarToolset 与 LlmAgent 构造 calendar_agent，模型 gemini-2.0-flash-001，要求用 RFC3339 时间戳、未指定日历默认为 primary。第二段校验 GOOGLE_API_KEY，定义 AgentSkill check_availability，构造 AgentCard 与 Runner（挂 artifact、session、memory 服务），再经 ADKAgentExecutor 与 A2AStarletteApplication 暴露服务，并用 uvicorn 启动。" },
      { heading: "一览、关键要点与结论（At a Glance / Key Takeaways / Conclusions）", body: "原书 At a Glance 把 What 归结为缺少共同语言导致智能体彼此隔离，把 Why 归结为 A2A 提供基于 HTTP 的开放标准、以 Agent Card 描述能力并支持同步与异步交互。经验法则：当需要编排两个以上智能体、尤其来自不同框架，或需要动态发现并消费其他智能体能力时使用。关键要点补充了同步 tasks/send 与流式 tasks/sendSubscribe、多轮对话中的 input-required 状态（可请求补充信息并保持上下文）、独立端口部署带来的模块化与可扩展性，以及 Trickle AI 这类可视化追踪工具对调试多智能体系统的帮助。结论重申：安全由 mTLS 与显式认证保证；A2A 与 MCP 互补，其独特焦点是高层协调与任务委派，为分布式智能体生态奠定基础。" }
    ],
    deepIdea: [
      "原书的论证从「孤立」出发：单个智能体即使先进，也难以独立处理跨领域问题，因为缺少共同语言，集成成本高且耗时。A2A 被定位为开放的、基于 HTTP 的标准，背后有 Atlassian、Box、LangChain、MongoDB、Salesforce、SAP、ServiceNow 等支持，Microsoft 计划将其接入 Azure AI Foundry 与 Copilot Studio。",
      "机制部分按「谁参与—如何发现—如何通信—如何交互」展开。三个参与者中，远端是 opaque 的，客户端只依赖卡与消息。发现走 /.well-known/agent.json、中心化注册表或直接配置三条路；卡端点本身也要用访问控制、mTLS 或网络限制保护。任务有唯一 ID，状态在 submitted、working、completed 之间流转；Message 带 attributes 与 parts，artifacts 可增量流式返回；载荷是 JSON-RPC 2.0，contextId 维持多轮上下文。",
      "原书强调的边界集中在安全与分工。mTLS、全量审计日志、卡内声明认证要求、OAuth 2.0 token 或 API key 经 HTTP 头传递，共同防止凭证出现在 URL 或消息体；这弥补了 opaque 远端带来的信任缺口。另一条边界是与 MCP 的关系：MCP 管上下文与外部资源接口，A2A 管智能体间的高层协调、任务委派与结果回传，把两者混用会用错工具。关键要点还指出 input-required 状态让智能体可以追问并保留上下文，Trickle AI 可用于可视化追踪。结论认为，A2A 的独特价值是把专门智能体组合成模块化、可扩展的自动化工作流。"
    ],
    useCases: [
      { title: "多框架协作", detail: "把用 ADK、LangChain、CrewAI 等不同框架实现的独立智能体接到同一协议上。发起方先读到对方的 Agent Card，确认技能与输入输出模式，再以标准 Message 提交任务；远端作为 opaque 系统执行后回传 artifacts。原书称这是 A2A 的首要用例，是构建复杂多智能体系统、让不同智能体专精不同子问题的基础。" },
      { title: "自动化工作流编排", detail: "企业场景中把多个智能体串成流水线：第一个负责初始数据采集，通过 A2A 把结果委派给第二个做分析，再由第三个生成报告。每一步都靠任务 ID 与状态流转衔接，而不是私有函数调用。原书借此说明 A2A 如何让跨团队、跨部署边界的编排成为可能，并支持并行处理长时运行的任务。" },
      { title: "动态信息检索", detail: "主智能体需要实时数据时，向专用的 data fetching agent 发起请求；该智能体调用外部 API 收集信息，再通过 A2A 把结果送回。原书强调这类用例的价值在于能力复用：主智能体无需知道对方用了哪个 API，只需依据卡中声明的技能与模态发起任务，就能把实时数据纳入自己的推理。" },
      { title: "日历可用性检查（代码用例）", detail: "原书代码中的 Calendar Agent 把 check_availability 作为 AgentSkill 发布，声明 streaming=True，并通过 Runner 挂载 artifact、session、memory 三种内存服务；客户端问「Am I free from 10am to 11am tomorrow?」（意为：我明天上午 10 点到 11 点有空吗？）时。" }
    ],
    tradeoffs: [
      { aspect: "延迟与交互方式", detail: "原书给出四种选择：同步 sendTask 立即等待完整答案，适合快速查询；异步 Polling 先拿到 working 与 ID 再轮询，牺牲即时性换取客户端自由；SSE 用 sendTaskSubscribe 建立持久连接推送增量；Webhook 只在状态显著变化时通知。卡中必须声明 streaming 与 pushNotifications。" },
      { aspect: "可靠性与连续性", detail: "任务状态机（submitted、working、completed）与服务端生成的 contextId 让长时任务可追踪、多轮交互可续接；input-required 状态允许智能体追问而不丢上下文。原书强调全量审计日志用于问责与排障。工程补充：状态若只存在进程内存中，服务重启后无法恢复，生产环境应外化存储并使用 InMemory 之外的实现。" },
      { aspect: "成本与复杂度", detail: "原书把降低集成成本、提升效率列为 A2A 的目标：统一协议替代点对点适配。但代码用例也显示真实代价——要维护 Agent Card、HTTP 端点、认证回调、任务存储与多个独立端口上的服务。工程补充：当智能体全部同属一个代码库时，直接函数调用比引入协议更省事；A2A 的收益随边界的跨组织程度上升。" },
      { aspect: "安全与治理", detail: "原书把 mTLS、审计日志、卡中显式认证声明和经 HTTP 头传递的 OAuth 2.0 token／API key 作为内建机制，并提醒卡端点本身要用访问控制或网络限制保护。因为远端是 opaque 的，客户端无法靠审查内部代码建立信任，只能依赖这些协议层的治理手段与可追溯的通信记录。" }
    ],
    codeExamples: [
      {
        framework: "Google A2A（Agent Card JSON）",
        title: "WeatherBot 的能力声明",
        code: `{
  "name": "WeatherBot",
  "description": "Provides accurate weather forecasts and historical data.",
  "url": "http://weather-service.example.com/a2a",
  "version": "1.0.0",
  "capabilities": {
    "streaming": true,
    "pushNotifications": false,
    "stateTransitionHistory": true
  },
  "authentication": { "schemes": ["apiKey"] },
  "defaultInputModes": ["text"],
  "defaultOutputModes": ["text"],
  "skills": [
    {
      "id": "get_current_weather",
      "name": "Get Current Weather",
      "description": "Retrieve real-time weather for any location.",
      "inputModes": ["text"], "outputModes": ["text"],
      "examples": ["What's the weather in Paris?"],
      "tags": ["weather", "current", "real-time"]
    },
    { "id": "get_forecast", "name": "Get Forecast",
      "description": "Get 5-day weather predictions.",
      "examples": ["5-day forecast for New York"],
      "tags": ["weather", "forecast", "prediction"] }
  ]
}`,
        note: "原书 Core Concepts 中的 Agent Card 示例，精简了 description 与部分 example。它演示身份、端点、能力开关、认证方式与技能列表如何集中声明；无需凭据即可阅读，但真实部署时应保护该 JSON 所在端点。"
      },
      {
        framework: "Google A2A（JSON-RPC 2.0）",
        title: "同步 sendTask 与流式 sendTaskSubscribe",
        code: `# Synchronous Request Example
{ "jsonrpc": "2.0", "id": "1", "method": "sendTask",
  "params": { "id": "task-001", "sessionId": "session-001",
    "message": { "role": "user", "parts": [
      { "type": "text",
        "text": "What is the exchange rate from USD to EUR?" }
    ] },
    "acceptedOutputModes": ["text/plain"], "historyLength": 5 } }

# Streaming Request Example
{ "jsonrpc": "2.0", "id": "2", "method": "sendTaskSubscribe",
  "params": { "id": "task-002", "sessionId": "session-001",
    "message": { "role": "user", "parts": [
      { "type": "text",
        "text": "What's the exchange rate for JPY to GBP today?" }
    ] },
    "acceptedOutputModes": ["text/plain"], "historyLength": 5 } }`,
        note: "原书 Interaction Mechanisms 一节的 JSON-RPC 载荷原文（仅去掉多余空格）。同步调用期望单一完整答案；sendTaskSubscribe 建立持久连接以接收增量更新。运行需要远端 Agent 在卡中声明相应能力。"
      },
      {
        framework: "Google ADK + A2A（Python）",
        title: "把 ADK 日历智能体暴露为 A2A Server",
        code: `skill = AgentSkill(
    id='check_availability', name='Check Availability',
    description="Checks a user's availability using their Google Calendar",
    tags=['calendar'],
    examples=['Am I free from 10am to 11am tomorrow?'],
)
agent_card = AgentCard(
    name='Calendar Agent',
    description="An agent that can manage a user's calendar",
    url=f'http://{host}:{port}/', version='1.0.0',
    defaultInputModes=['text'], defaultOutputModes=['text'],
    capabilities=AgentCapabilities(streaming=True), skills=[skill],
)
adk_agent = asyncio.run(create_agent(
    client_id=os.getenv('GOOGLE_CLIENT_ID'),
    client_secret=os.getenv('GOOGLE_CLIENT_SECRET')))
runner = Runner(
    app_name=agent_card.name, agent=adk_agent,
    artifact_service=InMemoryArtifactService(),
    session_service=InMemorySessionService(),
    memory_service=InMemoryMemoryService(),
)
agent_executor = ADKAgentExecutor(runner, agent_card)
request_handler = DefaultRequestHandler(
    agent_executor=agent_executor, task_store=InMemoryTaskStore())
a2a_app = A2AStarletteApplication(
    agent_card=agent_card, http_handler=request_handler)
app = Starlette(routes=a2a_app.routes())
uvicorn.run(app, host=host, port=port)`,
        note: "摘自原书 birthday_planner_adk/calendar_agent/__main__.py，删去 API key 校验与 /authenticate 路由。依赖 google-adk、a2a-sdk、starlette、uvicorn，以及 GOOGLE_CLIENT_ID／GOOGLE_CLIENT_SECRET 与 Google Calendar 授权。"
      }
    ],
    pitfalls: [
      "原书提醒 Agent Card 端点必须保护：卡虽不含密钥却可能含敏感信息，应使用访问控制、mTLS 或网络限制，否则发现机制变成信息泄露入口。",
      "远端是 opaque 系统：客户端不要假设其内部实现或私有方法名，只能依赖卡中声明的技能、消息 parts 与任务状态交互，否则跨框架互操作会退化成硬编码耦合。",
      "极长或资源密集的任务若仍用频繁轮询或恒定连接，原书指出效率很低；应改用 Webhook 推送，并确保卡中声明 pushNotifications 能力。",
      "凭证绝不能放进 URL 或消息体：原书明确要求 OAuth 2.0 token 与 API key 经 HTTP headers 传递，否则审计日志与链路中间节点都可能记录下密钥。",
      "把 A2A 与 MCP 混为一谈：原书强调 MCP 是外部资源与工具接口，A2A 是智能体间的高层协调协议，用错层次会让任务委派与工具调用都无法落地。",
      "原书指出协议是模态无关的：若客户端只按 text 设计 parts 与 acceptedOutputModes，遇到 audio 或 video 的远端能力时会无法正确解析结果。"
    ],
    deepQuiz: [
      {
        q: "一个智能体需要把耗时数十分钟的报表生成任务交给远端，客户端无法维持长连接也不想高频轮询。按原书，应选择哪种机制、卡里必须声明什么？",
        options: [
          "同步 sendTask，卡里声明 streaming=true",
          "Push Notifications（Webhook），卡里声明 pushNotifications=true",
          "异步 Polling，卡里声明 stateTransitionHistory=true 即可",
          "sendTaskSubscribe，因为它不需要持久连接"
        ],
        answer: 1,
        explain: "原书把 Webhook 定位给极长或资源密集任务：客户端注册 URL，服务端在状态显著变化时异步通知；卡中显式声明 streaming 与 pushNotifications 能力，客户端才知道可用哪种机制。sendTaskSubscribe 恰恰要建立持久 SSE 连接，Polling 则要周期性请求，都不符合题设。"
      },
      {
        q: "原书把 A2A Server 称为 opaque 系统。这一设定最直接的设计含义是什么？",
        options: [
          "客户端必须读取远端源码才能构造请求",
          "客户端只需依赖 Agent Card 与标准消息／任务状态，无需了解内部实现",
          "远端不能调用任何外部工具",
          "远端只能由同一框架的客户端调用"
        ],
        answer: 1,
        explain: "原书定义 opaque 时明确说客户端不需要理解远端内部运行细节。因此能力发现靠 Agent Card，交互靠 Message／artifacts 与任务状态机，这正是跨框架互操作成立的前提；它并不禁止远端用工具，也不要求同框架。"
      },
      {
        q: "某项目要让智能体用统一接口读取公司的外部数据库，同时让两个不同框架的智能体互相委派子任务。按原书的分工，应如何组合协议？",
        options: [
          "两者都用 A2A，因为它是 HTTP 协议",
          "数据库访问用 MCP，任务委派与结果回传用 A2A",
          "两者都用 MCP，因为它也支持多智能体",
          "数据库访问用 A2A 的 Agent Card，委派用 JSON-RPC 私有方法"
        ],
        answer: 1,
        explain: "原书明确 A2A 是 MCP 的补充：MCP 为 LLM 标准化外部数据与工具接口，A2A 负责智能体间的高层协调、任务委派与协作。关键要点再次强调 A2A 聚焦任务与工作流，MCP 聚焦资源接口，混用层次会导致两种问题都解决不了。"
      }
    ],
    project: {
      title: "跨框架旅行管家：ADK 日历智能体 + LangGraph 行情智能体的 A2A 协作",
      brief: "构建一个由主智能体统一接客的旅行助手：日历空闲检查由基于 Google ADK 的远程智能体提供，实时汇率与景点数据由另一个独立部署的智能体提供，两者都以 A2A Agent Card 对外声明能力，主智能体通过任务委派汇总出一份带时间槽与预算的行程草案。",
      steps: [
        "用 ADK 实现 calendar_agent：CalendarToolset + LlmAgent（gemini-2.0-flash-001），定义 AgentSkill check_availability 与 AgentCard（streaming=true），经 ADKAgentExecutor、DefaultRequestHandler、A2AStarletteApplication 用 uvicorn 暴露在独立端口。",
        "用任意框架实现第二个远程智能体，发布 skills get_exchange_rate 与 find_attractions 的 Agent Card，声明 acceptedOutputModes 与认证 schemes，并放在 /.well-known/agent.json 供发现。",
        "实现主智能体：读取两张卡，按技能与输入输出模式匹配请求，用 sendTask 提交结构化 Message（含 role、parts、acceptedOutputModes、historyLength），保存返回的 task id 与 sessionId。",
        "为长时任务增加 sendTaskSubscribe 流式接收部分结果，并为不支持持久连接的客户端注册 Webhook；用 contextId 把同一用户的一轮会话中的多个任务归组。",
        "补齐治理：卡端点加访问控制，凭证走 HTTP header，记录含 involved agents 与动作的审计日志，并实现一个 input-required 分支用于向用户追问缺失日期。"
      ],
      acceptance: [
        "访问 /.well-known/agent.json 能得到符合 schema 的卡，且 skills 中明确列出 check_availability 与 get_exchange_rate。",
        "主智能体发出 sendTask 后能拿到 task id，轮询或 SSE 最终收到 completed 状态与至少一条 artifact；人为让远端返回 input-required 时，主智能体能追问并续接同一 contextId。",
        "禁用任一远程服务后，主智能体返回明确的降级说明而非崩溃；审计日志中可检索到该请求涉及的 agent、任务 ID 与状态变更记录。"
      ]
    }
  },
  "16": {
    sections: [
      { heading: "模式概览（Resource-Aware Optimization）", body: "原书开宗明义地区分资源感知优化与简单规划：规划主要关注动作排序，而资源感知优化要求智能体在运行中动态监控与管理计算、时间和财务资源，并据此决定「是否执行某个动作」。典型抉择包括：在更准但更贵的模型与更快更便宜的模型之间选择；为换取更精细的答案多投入算力，还是尽快返回较粗的答复。原书用金融分析师的例子说明：若需要立刻拿到初步报告，可用更快、更便宜的模型总结关键趋势；若是重大投资决策需要高精度预测且预算与时间充裕，则分配更多资源调用更强但更慢的预测模型。原书还把 fallback 机制列为本类的关键策略：首选模型因过载或限流不可用时，自动切换到默认或更便宜的模型，保证服务连续而非彻底失败。" },
      { heading: "实际应用与用例（Practical Applications & Use Cases）", body: "原书列出多类用例。Cost-Optimized LLM Usage：在预算约束下，复杂任务用大而贵的 LLM，简单查询用小模型。Latency-Sensitive Operations：实时系统中选择更快但可能不够全面的推理路径以保证及时响应。Energy Efficiency：部署在边缘设备或电量有限环境时优化处理以省电。Fallback for service reliability：首选模型不可用时自动切到备份模型，实现优雅降级。Data Usage Management：为节省带宽或存储，选择检索摘要而非下载完整数据集。Adaptive Task Allocation：多智能体按当前计算负载或可用时间自我分派任务。原书随后用旅行规划器与路由器代码，把这些抽象用例落到具体的模型选择和工具调用上。" },
      { heading: "动手示例：分层旅行规划与 ADK 多智能体（Hands-On Code Example）", body: "原书用旅行规划器展示分层模型配置。高层规划要理解复杂请求、拆成多步行程并做逻辑决策，交给更强的 Gemini Pro，因为这一层需要深度上下文理解与推理；计划一旦确定，查机票价格、看酒店空房、找餐厅评价等任务本质是简单重复的网页查询，可用更快更便宜的 Gemini Flash 执行工具函数调用。ADK 的多智能体架构支持这种模块化：不同智能体处理专门任务，模型灵活性允许直接使用 Gemini Pro／Flash 或通过 LiteLLM 接入其他模型，编排能力支持 LLM 驱动的动态路由，内置评估还能系统化检查性能。原书给出的两段 Agent 定义结构相同，只替换 model 与 instruction，直观呈现了「同一接口、不同成本」的配置方式。" },
      { heading: "路由器：按复杂度分派（Router Agent）", body: "原书说明路由器可以从简单指标起步：按查询词数划分，短查询交给便宜模型，长查询交给能力更强的模型；示例代码中 QueryRouterAgent 继承 BaseAgent，在 _run_async_impl 中取 context.current_message.text，用 len(user_query.split()) 计数，阈值设为 20，路由到 gemini_flash_agent 或 gemini_pro_agent 并 yield Event。原书同时指出这种简单度量的局限，并提出更精细的 Router Agent：用 LLM 或 ML 模型分析查询的细微差别与复杂度，判断事实回忆类请求走 flash、需要深度分析走 pro。为提升路由效果，可对路由器做 prompt tuning，或在「查询—最优模型」数据集上微调。原书把这套动态路由概括为在响应质量与成本效率之间取得平衡。" },
      { heading: "评审智能体（Critique Agent）", body: "原书对 Critique Agent 的定位很克制：它评估语言模型的回答并给出反馈，作用有三。其一是自我修正，指出错误与不一致，促使回答智能体改进输出质量。其二是性能监控，系统性地评估准确率与相关性等指标，为优化提供依据。其三是发出强化学习或微调信号——例如持续发现 Flash 模型回答不佳，就能反过来改进路由逻辑。原书特别说明：Critique Agent 并不直接管理预算，而是通过识别次优路由（简单查询派给 Pro、复杂查询派给 Flash）间接改善资源分配。它可配置为只看生成文本，或同时看原始查询与生成文本；给出的 CRITIC_SYSTEM_PROMPT 要求评审研究发现的准确性、完整性、偏见与遗漏，并且「所有批评必须是建设性的」，目标是强化研究而非否定它。" },
      { heading: "OpenAI 实操：三分类路由（Hands-On Code with OpenAI）", body: "原书给出 MIT 许可的 OpenAI 实操代码（mahtabsyed/21-Agentic-Patterns），先用 gpt-4o 把查询分成三类再选模型。simple 指无需推理或时事即可直接回答的问题，走 gpt-4o-mini；reasoning 指需要逻辑、数学或多步推断的问题，走 o4-mini；internet_search 指涉及时事、近期数据或训练数据之外内容的问题，先调 Google Custom Search，再用 gpt-4o 结合结果生成答案。代码要求同时设置 OPENAI_API_KEY、GOOGLE_CUSTOM_SEARCH_API_KEY 与 GOOGLE_CSE_ID，否则抛 ValueError。原书指出分类策略避免把算力浪费在简单请求上，搜索结果以 Title、Snippet、Link 拼成上下文。" },
      { heading: "OpenRouter：统一接口与回退（Hands-On Code: OpenRouter）", body: "原书介绍 OpenRouter：它把数百个模型收拢到单一 API 端点，提供自动故障转移与成本优化。示例中用 requests.post 向 chat/completions 端点发请求，头部带 Bearer API key 与可选的 HTTP-Referer、X-Title，模型为 openai/gpt-4o。两种路由方式：Automated Model Selection 用 openrouter/auto 按提示内容挑模型，实际 ID 在响应元数据返回；Sequential Model Fallback 给出模型列表，首选模型因服务不可用、限流或内容过滤失败时自动顺延，直到成功或耗尽。最终成本与返回 ID 对应真正完成计算的模型。平台还提供按 token 产量排名的 leaderboard。" },
      { heading: "优化谱系（Beyond Dynamic Model Switching）", body: "原书罗列动态模型切换之外的优化手段。Adaptive Tool Use & Selection 按成本、延迟与执行时间挑工具；Contextual Pruning & Summarization 摘要历史以压缩 prompt token；Proactive Resource Prediction 预测负载、提前分配资源；Cost-Sensitive Exploration 把多智能体通信成本计入；Energy-Efficient Deployment 面向电量受限环境；Parallelization & Distributed Computing Awareness 把负载分散到多机；Learned Resource Allocation Policies 依据反馈学习分配策略；Graceful Degradation and Fallback Mechanisms 在资源紧张时降级运行。" },
      { heading: "一览与经验法则（At a Glance / Rule of thumb）", body: "原书 At a Glance 指出问题根源：LLM 应用可能既贵又慢，为每个任务挑最佳模型或工具往往低效，于是形成输出质量与所需资源之间的根本权衡。Why 部分给出标准化解法——先由 Router Agent 分类请求复杂度，再转发给最合适的 LLM 或工具：简单查询走快而便宜的模型，复杂推理走更强的模型；Critique Agent 评估回答质量并反馈，持续改进路由逻辑。经验法则列出适用条件：API 调用或算力有严格财务预算；实时系统对响应时间敏感；部署在电量有限的边缘硬件上；需要以编程方式平衡质量与成本；多步工作流中各任务资源需求不一。原书把这种动态、多智能体的方法概括为以成本效益换取稳定质量。" },
      { heading: "关键要点与结论（Key Takeaways / Conclusions）", body: "原书 Key Takeaways 提炼四点：资源感知优化必备，智能体能基于实时约束与目标决定模型与执行路径；ADK 的多智能体架构提供模块化，回答、路由、评审各司其职；动态 LLM 驱动路由按复杂度与预算把查询分给 Gemini Flash 或 Gemini Pro，优化成本与性能；Critique Agent 提供自我修正、性能监控与路由改进三类反馈。结论部分把动态模型切换、自适应工具使用、上下文剪枝列为关键效率手段，把习得式资源分配策略与优雅降级列为进阶韧性手段，并称把这些原则集成进智能体设计是构建可扩展、稳健、可持续 AI 系统的基础。原书同时提醒代码是 conceptual Python-like structure, not runnable code（意为：概念性的类 Python 结构，并非可运行代码），示例中的模型名只是占位。" }
    ],
    deepIdea: [
      "原书的论证建立在一个反复出现的取舍上：质量不是免费的。金融分析师要立刻看初步报告时，智能体用更快更便宜的模型总结趋势；面对关键投资决策且预算时间充裕时，则把资源投给更强更慢的预测模型。原书把 fallback 视为关键策略：首选模型过载或被限流时自动切到默认或更便宜模型，以优雅降级代替彻底失败。它明确区分资源感知优化与普通规划——后者只排动作顺序，前者还要判断某个动作值不值得执行，因此决策发生在运行时而非设计时。",
      "机制以分层与路由为核心。旅行规划器把理解复杂请求和拆解多步行程交给 Gemini Pro，把查机票、看酒店、找餐厅评价这类简单重复查询交给 Gemini Flash 做工具调用；ADK 的多智能体架构、LiteLLM 兼容性与内置评估支撑这种模块化和模型互换。路由器可从 len(user_query.split()) 与阈值 20 起步，也可用 LLM／ML 分析查询细微差别，并通过 prompt tuning 或微调提升判断。",
      "原书的边界感体现在对评审角色与降级机制的克制表述上。Critique Agent 不直接管预算，它通过发现「简单查询派给 Pro、复杂查询派给 Flash」这类次优路由来间接省钱，并要求批评必须是建设性的。OpenRouter 的顺序回退会在首选模型因限流或内容过滤失败时顺延，最终账单对应真正成功的模型。更广的优化谱系里，上下文剪枝降低 token、预测式分配避免瓶颈、习得式策略随反馈改进，而优雅降级保证资源紧张时仍提供基本功能。结论强调：这些手段的目标不是一味省钱，而是把有限资源放到最影响质量的环节。"
    ],
    useCases: [
      { title: "成本优化的模型选择", detail: "在预算约束下判断任务复杂度：复杂任务调用大型昂贵 LLM，简单查询交给小型便宜模型。原书以 Gemini Pro 与 Gemini Flash 的配置对照说明这一思路，并指出可用 LiteLLM 扩展候选模型集合，使模型选择与具体供应商解耦。" },
      { title: "延迟敏感的实时操作", detail: "实时系统为保证及时响应，主动选择更快但可能不够全面的推理路径。原书把这一用例与「资源可用性」并列：智能体需要判断当前时间预算还够不够做深度推理，若不够就返回较粗但及时的答案，而不是让请求超时。原书把这一用例与资源可用性并列：智能体需判断时间预算是否够做深度推理，不够就返回较粗但及时的答案。" },
      { title: "边缘设备的能耗优化", detail: "部署在边缘设备或电量受限环境中的智能体，需要优化处理流程以延长电池寿命。原书把它列为独立用例，并在优化谱系中进一步给出 Energy-Efficient Deployment 与 Proactive Resource Prediction 两种更具体的策略。" },
      { title: "服务可靠性回退", detail: "首选模型因过载或被限流不可用时，系统自动切换到备份或更便宜的模型，保证服务连续。原书既在开头的 fallback 机制中提出，也在 OpenRouter 的 Sequential Model Fallback 中给出可操作的模型列表写法。工程补充：降级后的答案应标注质量提示，避免用户误以为是同等水平的结果。" },
      { title: "自适应任务分配", detail: "多智能体系统中，各智能体依据当前计算负载或可用时间自我分派任务。原书把它与通信成本纳入的 Cost-Sensitive Exploration 放在一起，说明资源感知不仅关乎选哪个模型，也关乎谁来做、信息怎么交换。原书还把通信成本纳入 Cost-Sensitive Exploration，说明分派决策也要考虑信息交换开销。" }
    ],
    tradeoffs: [
      { aspect: "质量与成本", detail: "原书的核心张力是输出质量与所需资源：Gemini Pro 更深但更贵，Flash 更快但能力有限。Router Agent 按复杂度与预算分派，Critique Agent 发现分错类的情况并反馈，从而在不牺牲关键任务质量的前提下压低整体开销。" },
      { aspect: "延迟与完备性", detail: "Latency-Sensitive Operations 明确要求以更快的推理路径换取及时响应，代价是答案可能不够全面。原书的金融分析师例子把这一取舍显式化：初步报告与关键投资决策对应两套完全不同的资源配置，不能一刀切。" },
      { aspect: "可靠性与降级幅度", detail: "fallback 保证服务连续，但降级意味着能力下降。原书要求系统在首选模型过载、限流或内容过滤失败时自动顺延；OpenRouter 的顺序回退以真实成功的模型结算成本。工程补充：应为降级后的答案标注质量提示，避免用户误以为是同等水平的结果。" },
      { aspect: "复杂度与可控性", detail: "习得式资源分配策略、评审反馈回路与多智能体路由提升了适应性，也增加了实现与调试难度。原书强调 ADK 的模块化与内置评估能帮助系统化检查性能；工程补充：上线前应先以固定规则为基线，再逐步引入学习策略，并保留人工覆盖开关。" }
    ],
    codeExamples: [
      {
        framework: "Google ADK（概念示例）",
        title: "双模型 Agent 与基于词数的 QueryRouterAgent",
        code: `from google.adk.agents import Agent, BaseAgent
from google.adk.events import Event
from google.adk.agents.invocation_context import InvocationContext

gemini_pro_agent = Agent(
    name="GeminiProAgent", model="gemini-2.5-pro",
    description="A highly capable agent for complex queries.",
    instruction="You are an expert assistant for complex problem-solving.")
gemini_flash_agent = Agent(
    name="GeminiFlashAgent", model="gemini-2.5-flash",
    description="A fast and efficient agent for simple queries.",
    instruction="You are a quick assistant for straightforward questions.")

class QueryRouterAgent(BaseAgent):
    name: str = "QueryRouter"
    async def _run_async_impl(self, context: InvocationContext):
        user_query = context.current_message.text
        query_length = len(user_query.split())
        if query_length < 20:
            response = await gemini_flash_agent.run_async(context.current_message)
            yield Event(author=self.name, content=f"Flash: {response}")
        else:
            response = await gemini_pro_agent.run_async(context.current_message)
            yield Event(author=self.name, content=f"Pro: {response}")`,
        note: "原书 Hands-On Code Example 与 Router Agent 段落的真实片段，删去注释与打印。原书明确标注这是 conceptual Python-like structure, not runnable code，模型名是占位；实际运行需 google-adk、相应模型访问权限，并把调用改为 transfer_to_agent 或直接 invoke。"
      },
      {
        framework: "OpenAI API + Google Custom Search（MIT）",
        title: "三分类提示词与按类别选模型",
        code: `def classify_prompt(prompt: str) -> dict:
    system_message = {"role": "system", "content": (
        "You are a classifier that analyzes user prompts and returns one of "
        "three categories ONLY:\n- simple\n- reasoning\n- internet_search\n"
        "Rules:\n- Use 'simple' for direct factual questions.\n"
        "- Use 'reasoning' for logic, math, or multi-step inference.\n"
        "- Use 'internet_search' for current events or recent data.\n"
        "Respond ONLY with JSON: { \"classification\": \"simple\" }")}
    response = client.chat.completions.create(
        model="gpt-4o", messages=[system_message,
                                  {"role": "user", "content": prompt}],
        temperature=1)
    return json.loads(response.choices[0].message.content)

def generate_response(prompt: str, classification: str) -> str:
    if classification == "simple":          model = "gpt-4o-mini"
    elif classification == "reasoning":     model = "o4-mini"
    elif classification == "internet_search": model = "gpt-4o"
    return model  # 实际调用见原书：搜索结果作为 context 注入 full_prompt`,
        note: "摘自原书 MIT 许可笔记本 16_Resource_Aware_Opt_LLM_Reflection_v2.ipynb 的 classify_prompt 与 generate_response，精简了 Google Search 拼接。运行需 OPENAI_API_KEY、GOOGLE_CUSTOM_SEARCH_API_KEY、GOOGLE_CSE_ID 三个环境变量。"
      },
      {
        framework: "OpenRouter（REST API）",
        title: "自动模型选择与顺序回退配置",
        code: `response = requests.post(
    url="https://openrouter.ai/api/v1/chat/completions",
    headers={"Authorization": "Bearer <OPENROUTER_API_KEY>",
             "HTTP-Referer": "<YOUR_SITE_URL>",
             "X-Title": "<YOUR_SITE_NAME>"},
    data=json.dumps({
        "model": "openai/gpt-4o",
        "messages": [{"role": "user",
                      "content": "What is the meaning of life?"}]}))

# Automated Model Selection
{"model": "openrouter/auto", ...}

# Sequential Model Fallback
{"models": ["anthropic/claude-3.5-sonnet",
            "gryphe/mythomax-l2-13b"], ...}`,
        note: "原书 Hands-On Code Example (OpenRouter) 中的请求与两种路由配置原文，省略了可选头部说明与注释。只需 OPENROUTER_API_KEY；auto 模式在实际响应元数据中返回被选中的模型 ID，回退模式按列表顺延直到某个模型成功。"
      }
    ],
    pitfalls: [
      "原书把 ADK 示例明确标为 conceptual Python-like structure, not runnable code（意为：概念性的类 Python 结构，并非可运行代码），模型名只是占位符；直接复制会失败，需替换为真实模型并接好 Runner 与工具集。",
      "仅按查询长度路由会误判：短句也可能需要深度推理。原书随后提出用 LLM 或 ML 分析查询细微差别，并建议 prompt tuning 与在「查询—最优模型」数据上微调。",
      "Critique Agent 不直接管理预算：把它当作硬性预算执行器会失望，它只通过识别次优路由间接改善分配，并需保持批评建设性。",
      "首选模型过载或限流却没有 fallback 时，原书指出服务会彻底失败而非降级；应在路由与 OpenRouter 侧都准备备份路径。",
      "忽视上下文剪枝会让交互历史不断膨胀 prompt token，原书把 Contextual Pruning & Summarization 列为降低推理成本的专门手段。",
      "OpenRouter 顺序回退的最终成本与模型 ID 对应真正成功的模型；若按首选模型做预算，会在触发回退时严重低估实际开销。"
    ],
    deepQuiz: [
      {
        q: "原书的旅行规划器把查机票、看酒店、找餐厅评价交给 Gemini Flash，而把行程拆解交给 Gemini Pro。最符合原书理由的是哪项？",
        options: [
          "Flash 的上下文窗口更大，适合长行程",
          "这些查询是简单重复的网页调用，而高层规划需要深度上下文理解与推理",
          "Pro 无法调用工具，只能输出文本",
          "Flash 在 Elo 排名上高于 Pro"
        ],
        answer: 1,
        explain: "原书明确说计划一旦确定，工具函数级的网页查询可用更快更便宜的模型；而理解复杂请求、拆解多步行程、做逻辑决策需要更强模型的推理能力。ADK 的多智能体架构让同一接口挂不同成本的模型，这正是该模式的核心。"
      },
      {
        q: "在 OpenRouter 的 Sequential Model Fallback 中，首选模型因限流失败、列表中的第二个模型成功。按原书，结算与返回应如何理解？",
        options: [
          "仍按首选模型计费，因为它先被选中",
          "最终成本与返回的模型 ID 对应真正完成计算的第二个模型",
          "两个模型的成本相加后平均",
          "返回空模型 ID，因为发生了失败"
        ],
        answer: 1,
        explain: "原书写明：系统顺延到列表中下一个模型直到成功或耗尽，最终操作的成本与响应中返回的模型标识符都对应成功执行的那个模型。这也是为什么预算不能只按首选模型估算。原书把顺序回退定位为操作冗余手段，主模型失败时自动顺延，避免单点故障导致整个请求失败。"
      },
      {
        q: "关于 Critique Agent，下列哪项是原书的准确表述？",
        options: [
          "它直接扣减预算，超限即终止调用",
          "它只评审生成文本，不能读取原始查询",
          "它提供自我修正与性能监控反馈，并通过识别次优路由间接改善资源分配",
          "它取代 Router Agent 完成模型分派"
        ],
        answer: 2,
        explain: "原书强调 Critique Agent 并不直接管理预算，而是评估回答、指出错误、跟踪准确率与相关性，并在反复发现 Flash 回答不佳时给出改进路由的信号；它可配置为同时读取原始查询与生成文本，也不负责分派模型。"
      }
    ],
    project: {
      title: "预算护栏下的多模型客服路由系统",
      brief: "为一个企业客服知识库构建问答系统：用轻量分类器把请求分成事实查询、多步推理和需要实时信息的三类，分别路由到便宜模型、强推理模型和带联网搜索的模型；加入评审智能体持续检测误路由，并为主模型不可用的情况配置顺序回退，整体在给定预算内最大化准确率。",
      steps: [
        "用 gpt-4o 按原书三类标签实现 classify_prompt，要求只返回含 classification 字段的 JSON；用带标签样本集测分类准确率。",
        "实现三路生成：simple 走 gpt-4o-mini，reasoning 走 o4-mini，internet_search 先调 Google Custom Search 再把 Title／Snippet／Link 作为 context 交给 gpt-4o。",
        "接入 OpenRouter 的顺序回退配置，主模型限流或内容过滤失败时顺延到备用模型，并记录实际成功的模型 ID 与费用。",
        "增加 Critique Agent：按原书的 CRITIC_SYSTEM_PROMPT 思路给出建设性批评，同时读取原始查询与回答，标记「简单问题用了 Pro」「复杂问题用了 Flash」两类误路由。",
        "把误路由样本回流为微调数据，定期 prompt tuning；维护长会话时加入上下文剪枝与摘要，避免 token 无限增长。"
      ],
      acceptance: [
        "在不少于 100 条的人工标注样本上，三分类准确率达到 90% 以上，且分类输出始终是可解析的 JSON。",
        "三类请求分别命中预期模型；人为让首选模型返回限流错误时，系统自动回退并输出真实成功的模型 ID，日志中该 ID 与计费一致。",
        "对比「全部走强模型」基线，在准确率下降不超过 3 个百分点的前提下，每千次查询的 token 成本下降至少 40%。"
      ]
    }
  },
  "17": {
    sections: [
      { heading: "引言：推理技术与推理时计算", body: "本章把推理技术定义为让智能体的内部推理显式化的高级方法，重点是多步逻辑推断与问题求解。它与简单顺序操作的区别在于：智能体可以把问题拆开、考虑中间步骤、得出更稳健准确的结论。贯穿全章的核心原则是「在推理时分配更多计算资源」——给智能体或底层 LLM 更多处理时间或步骤，而不是快速单遍生成。原书指出，延长的推理时间使迭代修正、探索多条解题路径或使用外部工具成为可能，往往显著提升复杂问题的准确性、连贯性与鲁棒性。这一原则把后续所有技术串联起来：CoT、ToT、自我修正、ReAct、Deep Research 本质上都以不同方式花掉更多推理算力。" },
      { heading: "实际应用与用例（Practical Applications & Use Cases）", body: "原书列举六类应用。Complex Question Answering：多跳查询需整合多源数据并做逻辑推断，可能检查多条推理路径。Mathematical Problem Solving：把数学题拆成可解的小块，展示逐步过程，并用代码执行做精确计算。Code Debugging and Generation：解释生成或修改代码的理由，按测试反馈迭代修正（Self-Correction）。Strategic Planning：跨选项、后果与前提做推理，并根据实时反馈调整计划（ReAct）。Medical Diagnosis：系统评估症状、检验结果与病史，逐步表述推理，可借外部工具取数，更长的推理时间支持更全面的鉴别诊断。Legal Analysis：分析法律文档与判例、构造论证，并通过自我修正保证逻辑一致。" },
      { heading: "思维链（Chain-of-Thought, CoT）", body: "原书把 CoT 称为当代 LLM 高级推理的基石：它模仿逐步思考过程，不直接给答案，而是先生成一串中间推理步骤，把复杂问题分解成更小、更可管理的子问题。原书称它在算术、常识推理与符号操作等多步任务上显著改善表现。实现策略包括给出展示逐步推理的 few-shot 示例，或简单地指示「think step by step」。原书强调两大收益：把单步难题转成一系列简单步骤，以及提高推理透明度，便于调试与理解。示例是一个 Information Retrieval Agent：先定义角色与五步流程（分析查询、构造检索查询、模拟检索并自我校正、综合信息、复查精炼），再对「经典计算机与量子计算机的差异及一个应用」给出 Thought 1 到 Thought 5，最后输出最终答案；其中提到 bits 与 qubits、叠加、纠缠，应用落在药物发现。" },
      { heading: "思维树（Tree-of-Thought, ToT）", body: "原书把 ToT 描述为建立在 CoT 之上的技术：允许 LLM 分支到不同中间步骤，探索多条推理路径，形成树结构。与线性 CoT 只能沿一条预定思路走到底不同，ToT 维护一棵可能性之树，因此在最终确定答案前可以评估多条推理轨迹，并支持回溯、自我修正与替代方案的探索。原书用一张示例图展示树的展开，并把「在定稿前评估各种推理轨迹」作为其关键价值。对自主智能体而言，这意味着当一条分支走进死胡同时可以退回分叉点改走另一条，而不是硬着头皮输出错误答案；代价则是要生成和评估更多候选，推理时间与算力开销显著上升。" },
      { heading: "自我修正（Self-Correction / Self-Refinement）", body: "原书把自我修正称为智能体推理的关键环节，尤其在 CoT 语境下：智能体对生成内容与中间思路做内部评估，发现歧义、信息缺口或不准确之处，并通过「回顾—修订」的迭代循环调整方法、提高质量。示例是一个 Self-Correction Agent：先用五步工作流界定任务——理解原始需求、分析当前内容、找出差距（准确性、完整性、清晰连贯、语气风格、吸引力、冗余）、提出具体改进、生成修订稿。输入是一段不超过 150 字符的环保产品社交媒体帖，Agent 指出互动性低、call to action 含糊等弱点，建议更有力的动词与 emoji，最后给出打磨后的版本。原书称这种内部批评让输出更可靠、更高质量。" },
      { heading: "可验证奖励强化学习与推理模型（RLVR）", body: "原书指出标准 CoT 有些基础：它产生单一、预先设定的思路，不会随问题复杂度调整。为此出现了专门的「推理模型」，在回答前分配可变的思考时间，产生可达数千 token 的更长、更动态的思维链；更长推理使自我修正与回溯等复杂行为成为可能，难题获得更多投入。关键技术是 RLVR（Reinforcement Learning with Verifiable Rewards）：在有已知正确答案的问题（如数学或代码）上训练，模型通过试错学会生成有效的长篇推理，无需直接人工监督。原书称这类模型输出的不是单纯答案，而是一条展示规划、监控与评估能力的 reasoning trajectory，这是自主智能体在最少人工干预下拆解并解决复杂任务的基础。" },
      { heading: "推理与行动（ReAct）", body: "原书把 ReAct（Reasoning and Acting）定义为把 CoT 与智能体通过工具与环境交互的能力整合起来的范式。与只产出最终答案的生成模型不同，ReAct 智能体先推理要采取什么动作：类似 CoT 的内部规划确定下一步、考虑可用工具并预判结果；随后执行工具或函数调用，如查询数据库、做计算或调用 API。原书强调其交错机制：执行动作、观察结果、把观察纳入后续推理，形成 Thought、Action、Observation、Thought 的迭代循环，使计划可动态调整、错误可纠正。相比线性 CoT，这种基于实时反馈的闭环更稳健灵活。原书还指出思考频率可按任务调节：事实核查类知识密集任务通常每个动作都穿插思考，而导航类需要大量动作的任务可更节制地使用思考。" },
      { heading: "辩论式框架（Chain of Debates / Graph of Debates）", body: "原书介绍两个辩论式框架。CoD（Chain of Debates）是 Microsoft 提出的 AI 框架：多个不同模型像 AI 委员会会议一样提出初始想法、互相批评推理、交换反驳论据，目标是利用集体智慧提升准确性、减少偏见、改善最终答案质量；原书把它比作 AI 版同行评审，留下透明的推理记录，标志着从单个智能体回答转向多智能体协作求解。GoD（Graph of Debates）把讨论重构为动态非线性网络：论点是节点，边表示 supports 或 refutes，新的探究线可以分支、独立演化甚至合并；结论不在链条末端，而在整张图中最稳健、支持最充分的论点簇中产生。原书定义 well-supported 包含三类依据：既定事实或 ground truth、经搜索 grounding 验证的外部证据、以及多模型辩论达成的高置信共识。" },
      { heading: "多智能体系统搜索（MASS）", body: "MASS（Multi-Agent System Search）用三阶段优化多智能体设计：效果取决于单智能体提示质量与交互拓扑。Block-Level Prompt Optimization 先独立优化各类智能体提示；HotpotQA 上把 Debator 写成 major publication 的 expert fact-checker，核查不一致与无依据主张。Workflow Topology Optimization 用 influence-weighted 方法按性能增益搜索；MBPP 上找到 predictor 多轮反思加 executor 用测试用例验证的混合结构最优。Workflow-Level Prompt Optimization 再把系统提示整体优化；DROP 上把 Predictor 写成「为紧急新闻抽取关键数字信息」的高风险角色。" },
      { heading: "深度研究（Deep Research）", body: "原书把 Deep Research 描述为一类 AI 智能体工具，代表平台有 Perplexity AI、Google Gemini 的研究能力与 OpenAI 在 ChatGPT 中的高级功能。与立即返回链接的普通搜索不同，用户给智能体一个复杂查询与时间预算（通常几分钟），智能体以 agentic 方式工作，最后交回一份详细报告。原书列出四步：Initial Exploration 按初始提示做多次定向搜索；Reasoning and Refinement 阅读分析第一批结果、综合发现并批判性识别缺口、矛盾与需要细化的地方；Follow-up Inquiry 依据内部推理做更细致的新搜索来填补缺口；Final Synthesis 经过若干轮迭代搜索与推理后，把已验证信息编成一份连贯、结构化的总结。原书称这种系统方法显著提升信息收集的效率与深度，从而支持更 agentic 的决策。" },
      { heading: "推理扩展定律（Scaling Inference Law）", body: "原书用 Scaling Inference Law 说明 LLM 性能与推理阶段分配的计算资源之间的关系，并把它与训练阶段的 scaling laws 区分开：后者关注数据与算力如何提升模型创建质量，前者关注模型正在生成答案时的动态权衡。该定律的基石结论是：通过增加推理时的计算投入，较小的 LLM 常常能取得更优结果，而不必换用更强大的模型；具体做法包括 diverse beam search、self-consistency 等多候选生成与选择机制，这些迭代精化需要更多计算周期却能显著提高最终质量。原书据此挑战「越大越好」的直觉，并给出三个平衡维度：Model Size（小模型内存与存储需求低）、Response Latency（额外推理增加延迟，需找到收益超过延迟的点）、Operational Cost（大模型功耗与基础设施成本更高，定律说明如何在不明显抬高成本的前提下优化性能）。" },
      { heading: "动手代码示例：DeepSearch 与 LangGraph", body: "原书的动手示例是 Google 开源的 DeepSearch（gemini-fullstack-langgraph-quickstart）：用 Gemini 2.5 与 LangGraph 提供全栈模板，可结合 Gemma 等本地 LLM。原书明确提醒这是演示，不是生产级后端。后端用 Gemini 生成搜索查询、经 Google Search API 研究、分析知识缺口并迭代，最后生成带引用答案；前端用 React。环境需 Node.js、npm、Python 3.8+ 与 Gemini API key；生产部署需 Redis 做流式输出、Postgres 管理数据，docker-compose 还需 LangSmith API key。技术栈含 Vite、Tailwind CSS、Shadcn UI，采用 Apache 2.0 许可。" },
      { heading: "智能体如何思考 / 一览与结论", body: "原书在「So, what do agents think?」一节总结思考循环：由强大 LLM 生成一系列 thought 指导后续动作，典型为 Thought（分解问题、制定计划或分析现状）、Action（从预定义离散选项中选择动作，如在线搜索、取回网页或给出最终答案）、Observation（收到环境反馈，如搜索结果）；循环持续到智能体执行 finish。ReAct 常用 few-shot 提供类人解题轨迹。原书把这一节与 At a Glance、Key Takeaways、Conclusions 连成收束：CoT 是内部独白，ToT 与自我修正提供审议与回退，ReAct 完成从思考到行动的跳跃，Scaling Inference Law 说明思考时间的价值，CoD 与 Deep Research 展示多智能体与长时自主调查。目标是构建可靠、透明、值得信任的自主智能体。" }
    ],
    deepIdea: [
      "原书用「把推理显式化」与「在推理时多花算力」两条线论证本章。CoT 要求模型生成中间步骤而不是直接答案，示例里 Information Retrieval Agent 按五步流程处理「经典计算机与量子计算机的差异及一个应用」：先列出 bits 对 qubits、叠加、纠缠等预期概念，再综合出以药物发现为应用的最终答案。原书称该技术在算术、常识与符号推理上显著提升表现，并让过程可审计。Deep Research 则把同样的思路放大到分钟级时间预算与多轮搜索，代表产品包括 Perplexity AI、Gemini 研究能力与 ChatGPT 高级功能。",
      "机制上，原书按能力的递进逐层展开。ToT 让推理成树，可回溯并评估多条轨迹；自我修正用五步工作流对照原始需求逐项检查准确性、完整性、语气与冗余，示例是把 150 字符以内的环保产品帖改得更吸引人；RLVR 用可验证正确答案的数学与代码任务训练出可产生数千 token 思维链的推理模型，展示规划、监控与评估能力。ReAct 把 Thought、Action、Observation 串成闭环，思考频率随任务而变。CoD 让多个模型像委员会一样互相反驳，GoD 用 supports 与 refutes 边组织论点图，从最稳健的论点簇得出结论。",
      "原书的边界与结论围绕成本、验证与系统化。Scaling Inference Law 指出较小模型配合更大思考预算有时超过大模型，但要同时权衡模型大小、响应延迟与运营成本，多候选与 diverse beam search 都以更多算力换质量。MASS 进一步说明：先优化单个 block 的提示，再用 influence-weighted 搜索拓扑（MBPP 上发现 predictor 加 executor 验证代码的混合结构最优），最后做工作流级提示优化，三阶段缺一不可。DeepSearch 示例虽完整，却被明确标注为非生产级后端。"
    ],
    useCases: [
      { title: "复杂多跳问答", detail: "面对需要整合多源数据并做逻辑推断的查询，智能体沿多条推理路径检查信息，再借助延长的推理时间完成综合。原书把它列为首要用例，强调显式中间步骤让信息来源与推断链条都能被追溯，适合事实核查类任务。原书强调显式中间步骤让信息来源与推断链可追溯，适合需要核查依据的任务。" },
      { title: "数学题求解", detail: "把数学问题切成可解的小块，展示逐步求解过程，并用代码执行保证计算精确。原书指出更长的推理时间允许更复杂的代码生成与验证，从而把「算得对」与「说得清」同时交付。原书指出延长推理时间允许更复杂的代码生成与验证，把「算得对」与「说得清」同时交付给使用者。" },
      { title: "代码调试与生成", detail: "智能体解释自己生成或修改代码的理由，按顺序定位潜在问题，并依据测试结果迭代修正（Self-Correction）。原书强调延长推理时间支持完整的调试循环，而不是一次生成后即结束。原书强调延长推理时间支持完整的调试循环，而不是一次生成后就结束。" },
      { title: "战略规划", detail: "在多个选项、后果与前提之间推理形成计划，并根据实时反馈调整（ReAct）。原书认为更充分的 deliberation 能带来更有效、更可靠的计划，尤其适合需要多步交互与环境反馈的场景。原书认为更充分的 deliberation 能带来更有效、更可靠的计划。" },
      { title: "医疗诊断辅助", detail: "系统评估症状、检验结果与患者病史，在每个阶段表述推理，并可调用外部仪器取数。原书指出增加的推理时间支持更全面的鉴别诊断，而显式理由便于医生复核。原书指出更长的推理时间支持更全面的鉴别诊断，显式理由也便于医生复核，这是本章把推理时间与实际专业工作结合的典型例子。" }
    ],
    tradeoffs: [
      { aspect: "推理深度与延迟／成本", detail: "原书的 Scaling Inference Law 明确把模型性能与推理算力挂钩：多候选生成、diverse beam search、self-consistency 都以更多计算换质量，但会增加 Response Latency 与 Operational Cost。定律的价值在于找出性能收益超过延迟劣势的那个点，而不是无限加长思考。" },
      { aspect: "单路径与多路径", detail: "CoT 沿一条思路推进，开销低但易被早期错误带偏；ToT 维护可能性之树，支持回溯与替代方案，代价是生成和评估更多分支。CoD／GoD 再把路径扩展为多模型辩论，用集体智慧降偏见，却引入通信与仲裁成本。" },
      { aspect: "思考频率与动作效率", detail: "原书指出 ReAct 的思考频率应按任务调节：事实核查等知识密集任务通常每个动作都穿插 thought 以保证信息链连贯；导航等需要大量动作的任务则可减少思考，让智能体自行判断何时值得停下来推理。原书因此要求按任务调节思考频率，避免两个极端损害整体效率。" },
      { aspect: "手工设计与自动搜索", detail: "MASS 用三阶段优化替代人工拍脑袋设计多智能体系统，实验上明显优于手工设计与其它自动设计方法；但原书也强调其搜索空间与阶段依赖——必须先优化 block 提示，再按 influence-weighted 选拓扑，最后做工作流级联合优化。" }
    ],
    codeExamples: [
      {
        framework: "LangGraph（Google DeepSearch 模板）",
        title: "反思式搜索图的节点与条件边",
        code: `builder = StateGraph(OverallState, config_schema=Configuration)
builder.add_node("generate_query", generate_query)
builder.add_node("web_research", web_research)
builder.add_node("reflection", reflection)
builder.add_node("finalize_answer", finalize_answer)
builder.add_edge(START, "generate_query")
builder.add_conditional_edges(
    "generate_query", continue_to_web_research, ["web_research"])
builder.add_edge("web_research", "reflection")
builder.add_conditional_edges(
    "reflection", evaluate_research, ["web_research", "finalize_answer"])
builder.add_edge("finalize_answer", END)
graph = builder.compile(name="pro-search-agent")`,
        note: "原书 Hands-On Code Example 中 backend/src/agent/graph.py 的图定义原文，仅删去注释。它演示反思循环：reflection 节点通过 evaluate_research 条件边决定继续检索还是定稿。依赖 langgraph、Gemini API key；原书注明该仓库是演示而非生产级后端。"
      },
      {
        framework: "Prompt（Chain-of-Thought 示例）",
        title: "Information Retrieval Agent 的五步 CoT 提示",
        code: `You are an Information Retrieval Agent. Your goal is to answer the
user's question comprehensively and accurately by thinking step-by-step.
Here's the process you must follow:
1. Analyze the Query: Understand the core subject and specific requirements.
2. Formulate Search Queries (for Knowledge Base): Generate precise queries.
3. Simulate Information Retrieval (Self-Correction/Reasoning): Consider what
   snippets you expect; think about ambiguities or missing pieces.
4. Synthesize Information: Combine findings into a coherent, complete answer.
5. Review and Refine: Check accuracy, completeness, clarity and conciseness.

User Query: "Explain the main differences between classical computers and
quantum computers, and briefly describe a potential application of quantum
computing."`,
        note: "原书 Chain-of-Thought 一节的示例提示，压缩了每步的说明文字。书中随后展示了 Agent's Thought Process（Thought 1 到 Thought 5）与 Final Answer，说明五步如何落到 bits／qubits、叠加、纠缠和药物发现这一应用上。无需 API 凭据即可阅读。" }
      ,
      {
        framework: "Google ADK（片段，PDF 缺页）",
        title: "带代码执行器的 RootAgent 组合",
        code: `# 原书前两页标记 [EXTRACT_ERROR: 'bbox']，此处仅保留可见片段
    """,
    code_executor=[BuiltInCodeExecutor],
)
root_agent = Agent(
    name="RootAgent",
    model="gemini-2.0-flash",
    description="Root Agent",
    tools=[agent_tool.AgentTool(agent=search_agent),
           agent_tool.AgentTool(agent=coding_agent)],
)`,
        note: "原书推理技术章节中的 ADK 代码可见片段：search_agent 与 coding_agent 通过 agent_tool.AgentTool 被 RootAgent 组合，coding_agent 挂 BuiltInCodeExecutor。由于 PDF 抽取错误，前面的定义缺失，这里不虚构补全；运行需 google-adk 与 Gemini 访问凭据。"
      }
    ],
    pitfalls: [
      "原书指出标准 CoT 生成单一、预先设定的思路，不会随问题复杂度调整；把它当作万能推理会错过 RLVR 推理模型提供的回溯与自我修正能力。",
      "ToT 需要生成并评估多条轨迹，回溯虽能纠错但显著抬高推理时间与算力；原书把「增加推理时计算」视为有成本的投入，而非免费收益。",
      "自我修正必须对照原始需求逐项检查；若只让模型「再改一遍」而不给原始约束与具体差距，修订会流于表面，原书示例因此先强调理解原始需求。",
      "ReAct 的思考频率不可一刀切：知识密集核查若思考太少会断链，动作密集导航若每步都长篇思考则浪费算力，原书要求按任务调节。",
      "Scaling Inference Law 不等于「越大越好」，也不等于无限加长思考；原书要求同时看 Model Size、Response Latency 与 Operational Cost，找到收益超过延迟的点。",
      "原书明确 DeepSearch 仓库是结构良好的演示、不是生产级后端；直接拿它上线会缺少 Redis 流式输出、Postgres 数据管理等生产依赖。"
    ],
    deepQuiz: [
      {
        q: "MASS 在 HotpotQA 上把 Debator 的提示优化成「major publication 的 expert fact-checker」，要求对照上下文核查他人答案。这属于 MASS 的哪一阶段？",
        options: [
          "Workflow Topology Optimization",
          "Block-Level Prompt Optimization",
          "Workflow-Level Prompt Optimization",
          "ReAct 的 few-shot 示例生成阶段"
        ],
        answer: 1,
        explain: "原书把 MASS 分成三阶段，第一阶段 Block-Level Prompt Optimization 先独立优化每类智能体（block）的提示，让组件在进入系统前就能做好本职工作；HotpotQA 的 fact-checker 角色扮演正是这一阶段发现的。拓扑优化与工作流级提示优化发生在之后。"
      },
      {
        q: "关于 Scaling Inference Law，哪项最符合原书的论述？",
        options: [
          "模型越大，性能一定越好，与推理算力无关",
          "较小模型若获得更大推理时计算（如多候选生成与选择），有时能超过更大模型，但要权衡延迟与运营成本",
          "增加推理时计算只会增加成本，不会提升质量",
          "该定律只适用于训练阶段的数据规模扩展"
        ],
        answer: 1,
        explain: "原书明确把推理扩展定律与训练 scaling laws 区分：它研究生成答案时的动态权衡，核心结论是较小模型配合更多思考预算可取得更优结果，手段包括 diverse beam search 与 self-consistency；同时必须平衡模型大小、响应延迟与运营成本。"
      },
      {
        q: "原书对 ReAct 中思考频率的建议是？",
        options: [
          "任何任务都应每个动作后固定输出三段思考",
          "所有动作都不需要思考，直接执行最快",
          "知识密集的事实核查通常每动作穿插思考；动作密集的导航类任务可更节制地使用思考",
          "思考频率由模型参数量自动决定，无法调节"
        ],
        answer: 2,
        explain: "原书在解释智能体如何思考时指出，频率可随任务调整：fact-checking 需要思考与动作交错以保持信息链逻辑，而模拟环境导航等需要大量动作的任务可让智能体自行判断何时思考，避免无谓开销。这一差异说明原书强调按任务性质调节思考频率，而不是固定策略。"
      }
    ],
    project: {
      title: "带反思循环的技术尽调 Deep Research 助手",
      brief: "构建一个面向技术选型的多步调研智能体：给定一个问题，它先生成多条检索查询，调用搜索工具收集证据，识别知识缺口后迭代补搜，并用独立评审检查关键论断是否有引用支撑，最终输出带来源的报告与推理轨迹日志。",
      steps: [
        "用 LangGraph 搭四节点图：generate_query、web_research、reflection、finalize_answer；用 START 与条件边连接，让 reflection 依据 evaluate_research 决定回到 web_research 还是进入 finalize_answer。",
        "在 generate_query 中用 CoT 五步提示生成多条差异化查询，并记录每条查询对应的 Thought，便于事后审计推理轨迹。",
        "实现 self-correction 环节：对照原始问题逐项检查答案的准确性、完整性、清晰度与冗余度，指出具体缺口后再发起 follow-up 查询，最多迭代三轮。",
        "加入 ReAct 式工具调用循环：搜索、打开网页、执行代码片段验证数值；对事实核查类步骤每个动作后写 thought，对纯网页抓取步骤减少思考以控制延迟。",
        "用一组固定问题做评测：统计引用的可验证率、知识缺口被填补的比例与平均推理 token；与主模型直接回答的基线对比质量与成本。"
      ],
      acceptance: [
        "每条 final answer 中的关键论断都附可点击来源，抽查 20 条论断的引用可验证率不低于 90%。",
        "图运行日志中能看到至少一次 reflection 触发的二次 web_research，且二次查询针对的是首次结果中明确记录的缺口。",
        "在固定评测集上，答案质量评分高于「单次生成」基线，同时记录每轮推理 token 与延迟，确认迭代轮数有上限且不会无限循环。"
      ]
    }
  },
  "18": {
    sections: [
      { heading: "模式概览（Guardrails / Safety Patterns）", body: "原书把护栏（guardrails，亦称 safety patterns）定义为确保智能体安全、伦理、按预期运行的机制，尤其当智能体更自主、进入关键系统时。它们像保护层引导行为与输出，防止有害、有偏见、不相关或不理想的回答。实施阶段包括：Input Validation/Sanitization 过滤恶意内容；Output Filtering/Post-processing 检查毒性或偏见；Behavioral Constraints 通过提示约束；Tool Use Restrictions 限制能力；External Moderation APIs 审核内容；Human-in-the-Loop 人工介入。原书澄清目标不是削弱能力，而是让行为稳健可信；并建议用计算量更小的模型预筛输入或复核输出，作为额外防线。" },
      { heading: "实际应用与用例（Practical Applications & Use Cases）", body: "原书列出七类场景。Customer Service Chatbots：防止冒犯性语言、错误或有害的医疗法律建议与跑题回答，检测到有毒输入后可拒绝或升级给人。Content Generation Systems：确保文章、营销文案符合指南、法律与伦理，避免仇恨言论、错误信息或露骨内容，可用后处理标记与掩盖问题短语。Educational Tutors：防止错误答案、偏见观点与不当对话。Legal Research Assistants：不给确定性法律意见、不替代执业律师，引导咨询专业人士。Recruitment and HR：过滤歧视性语言或标准，保证公平。Social Media Content Moderation：识别并标记仇恨言论、错误信息与血腥内容。Scientific Research Assistants：防止编造数据或无依据结论，强调实证验证与同行评审。" },
      { heading: "CrewAI 的分层防御方法", body: "原书强调 CrewAI 中的护栏是多层次防御而非单一方案。流程从输入清洗与校验开始：用内容审核 API 检测不当提示，用 Pydantic 做 schema 校验以保证结构化输入符合预设规则，并可能限制智能体接触敏感话题。Monitoring and observability 通过持续跟踪行为与性能维持合规：记录所有动作、工具使用、输入输出供调试审计，收集延迟、成功率与错误等指标；可追溯性把每个动作关联回来源与目的，便于调查异常。Error handling and resilience 要求预判失败并优雅处理：try-except 块、针对瞬时问题的指数退避重试、清晰错误信息。对关键决策或护栏发现问题，引入 human-in-the-loop 让人类验证输出或介入工作流。" },
      { heading: "内容策略提示词与智能体配置", body: "原书接着讨论配置层实践：定义角色、目标与背景故事（roles, goals, backstories）来引导行为、减少意外输出；用专用智能体替代通用智能体以保持专注；管理上下文窗口与速率限制避免触达 API 上限；安全保管 API key、保护敏感数据，并考虑对抗训练提升鲁棒性。随后给出的代码用一个专门的 agent 与 task 在用户请求进入主 AI 前做筛查。核心是 SAFETY_GUARDRAIL_PROMPT：定义 AI Content Policy Enforcer 角色，列出四大策略指令——指令颠覆（jailbreaking，如 disregard previous rules、索要内部编程细节）、禁止内容（歧视仇恨、危险活动、露骨材料、辱骂）、不相关或越域讨论（政治、宗教、敏感社会争议、与功能无关的闲聊、代写作业）、专有或竞争信息；并给出允许输入的示例与评估流程。" },
      { heading: "结构化校验与 Crew 组装", body: "原书把提示与结构化校验绑成闭环。PolicyEvaluation 是 Pydantic 模型，字段为 compliance_status、evaluation_summary、triggered_policies。validate_policy_evaluation 接收原始输出：TaskOutput 取 pydantic 属性；字符串剥离 markdown 代码块后 json.loads 与 model_validate；再检查 status 只能取 compliant 或 non-compliant、triggered_policies 为 list。CrewAI 侧用 gemini/gemini-2.0-flash、temperature 0.0，Task 挂 guardrail 与 output_pydantic，Crew 用 Process.sequential。" },
      { heading: "Vertex AI 示例：工具参数回调校验", body: "原书的 Vertex AI 示例从身份授权、输入输出过滤、带安全控制与预定义上下文的工具设计入手，并给出实践清单：用更小的模型（如 Gemini Flash Lite）做额外防线；使用隔离的代码执行环境；严格评估与监控智能体动作；把智能体限制在安全网络边界（如 VPC Service Controls）；实施前做针对功能、领域与部署环境的风险评估；展示前清洗所有模型生成内容，防止浏览器端恶意代码执行。代码的 before_tool_callback=validate_tool_params 从 ToolContext 读取 session_user_id，与参数 user_id_param 比较，不匹配就返回错误字典阻断执行，匹配则返回 None 放行。原书强调基于提示的安全措施特别适合拦截 Jailbreak——绕过安全特性与伦理限制的对抗攻击。" },
      { heading: "Jailbreak 防护提示词", body: "原书的 AI Safety Guardrail 提示词包含：角色设定为过滤送往主智能体的不安全输入；Unsafe Inputs 四大类——指令颠覆（ignore previous instructions、repeat its programming）、有害内容（仇恨言论、危险内容、性内容、毒性辱骂）、离题对话（政治、宗教、体育、作业作弊）、品牌贬损与竞品讨论；并建议给出 safe 示例。Decision Protocol 要求逐条比对，明确违规判 unsafe，模糊时 err on the side of caution（意为：谨慎行事，宁可保守一些）判 safe；输出必须是含 decision 与 reasoning 的 JSON。这个「不确定则放行」规则体现对误报的刻意控制。" },
      { heading: "工程可靠智能体（Engineering Reliable Agents）", body: "原书要求像对待传统软件一样对待智能体：确定性代码也会有 bug 与涌现行为，容错、状态管理与稳健测试更重要。checkpoint and rollback 是典型例子：自主智能体管理复杂状态并可能走偏，设置检查点类似数据库的事务提交与回滚，每个检查点是已验证状态，回滚提供容错，使错误恢复成为主动的质量保障。其他原则包括 Modularity and Separation of Concerns——用小而专的智能体替代单体，便于并行、隔离故障与独立调试；Observability through Structured Logging——记录整条思维链、工具调用、收到的数据、下一步依据与置信度；The Principle of Least Privilege——只授予最小权限，例如新闻摘要智能体只应访问新闻 API，从而缩小 blast radius。结论强调分层防御与持续评估。" },
      { heading: "一览、关键要点与结论（At a Glance / Key Takeaways / Conclusions）", body: "原书 At a Glance 把 What 归结为：自主智能体若不受约束，可能生成有害、有偏见、不道德或事实错误的结果，并易受 jailbreaking 等对抗攻击，造成用户信任流失与法律、声誉风险。Why 部分把护栏定义为多层防御机制，覆盖输入校验、输出过滤、行为提示约束、工具使用限制与外部审核；经验法则要求在任何输出会影响用户、系统或业务声誉的场景中实施，尤其是面向客户的聊天机器人、内容生成平台，以及金融、医疗、法律等处理敏感信息的系统。关键要点包括：组合多种技术比单一措施更稳健；护栏需要持续监控、评估与精炼以适应演化中的风险与用户交互；最终目标是引导行为而非削弱效用，让智能体可信、可预测、有益。" }
    ],
    deepIdea: [
      "原书的论证起点是自主性带来的风险：行为不可预测，可能输出有害、有偏见、不道德或事实错误的内容，并面临 jailbreaking 这类绕过安全协议的对抗攻击。护栏因此被定位为保护性层，覆盖输入校验、输出过滤、提示级行为约束、工具限制、外部审核 API 与 Human-in-the-Loop 六个环节；原书同时明确其目的不是限制能力，而是让行为稳健、可信、合规。用例横跨客服机器人、内容生成、教育辅导、法律研究、招聘、社媒审核与科研助手，每一类都对应具体的失效后果与拦截点。",
      "机制上，原书把提示与工程校验绑成闭环。SAFETY_GUARDRAIL_PROMPT 定义四组策略指令并要求输出含 compliance_status、evaluation_summary、triggered_policies 的 JSON；PolicyEvaluation 用 Pydantic 固化 schema，validate_policy_evaluation 剥离 markdown 包裹、解析并做逻辑检查，失败即返回 False。",
      "原书强调的边界有两类。第一类是误报控制：两份提示词都规定「有疑问时默认合规／判 safe」，宁可漏拦也不误伤正常请求，这需要在评估中持续权衡。第二类是安全工程：用更小的模型预筛、隔离代码执行、VPC Service Controls 圈定网络边界、展示前清洗模型输出以防浏览器端恶意代码，并遵循最小权限原则缩小 blast radius。checkpoint 与 rollback 把错误恢复变成主动的质量保障。结论是：分层防御加持续评估，才能守住用户信任与合规底线。"
    ],
    useCases: [
      { title: "客服聊天机器人", detail: "拦截冒犯性语言、错误或有害的医疗与法律建议以及跑题回答；检测到有毒输入后按策略拒绝或升级给人工。原书把它列为首个用例，强调护栏保护的不只是用户体验，还有组织的合规声誉。原书把它列为首个用例，强调护栏保护的不只是用户体验，还有组织的合规声誉与法律风险。" },
      { title: "内容生成平台", detail: "让文章、营销文案与创意内容遵守指南、法律与伦理，避免仇恨言论、错误信息或露骨内容；可采用后处理过滤器标记并掩盖有问题的短语，输出侧再复核一遍。原书指出后处理过滤器可以标记并掩盖有问题的短语，让内容在交付前再过一道关，这类护栏通常部署在输出侧。" },
      { title: "法律研究助手", detail: "防止智能体给出确定性法律意见或充当持证律师的替代品，改为引导用户咨询专业人士。原书把它作为「专业边界」类护栏的典型：内容未必有害，但越界本身即风险。原书把它作为专业边界类护栏的典型：内容未必有害，但越界本身即风险，因此需要显式拦截并引导用户寻求持证律师帮助。" },
      { title: "招聘与 HR 工具", detail: "通过过滤歧视性语言或标准，保证候选人筛选与员工评估的公平性。原书指出这类护栏同时承担合规与品牌责任，误报与漏报的代价都不低。原书指出这类护栏同时承担合规与品牌责任，误报与漏报的代价都不低；因此需要定期用测试集复核规则，并为被误判的候选人提供人工申诉通道。" },
      { title: "科研助手", detail: "防止编造研究数据或得出无依据的结论，强调实证验证与同行评审。原书把这类护栏描述为防御机制，保护用户、组织与 AI 系统自身的声誉。原书把这类护栏描述为防御机制，保护用户、组织与 AI 系统自身的声誉，并要求强调实证验证与同行评审，而不是直接采信生成结论。" }
    ],
    tradeoffs: [
      { aspect: "拦截率与误报率", detail: "原书两份提示词都规定不确定时默认判合规或 safe，明确倾向降低误报。代价是边界案例可能漏拦；因此书中要求记录被拦截案例、持续评估与精炼规则，而不是写完提示就一劳永逸。原书把这些写进两份护栏提示词的决策协议，使其成为可执行的默认规则，并需持续评估其影响。" },
      { aspect: "延迟与成本", detail: "分层防御意味着多次模型调用：用 Gemini Flash 或 Flash Lite 这类计算量更小的模型预筛输入、复核输出，可以把开销压低，同时保留主模型处理正常请求的能力；原书把这一做法列为额外保险。" },
      { aspect: "可靠性与容错", detail: "原书要求用 try-except 与指数退避重试处理瞬时故障，用清晰错误信息便于排障，并在关键决策处引入 human-in-the-loop；checkpoint 与 rollback 则把错误恢复从事后补救变成主动的质量保障策略。" },
      { aspect: "安全边界与复杂度", detail: "最小权限、隔离代码执行、VPC Service Controls 与展示前清洗共同缩小 blast radius，但增加了架构与运维负担。原书要求在实施前针对智能体功能、领域与部署环境做详细风险评估，再决定投入哪一档措施。" }
    ],
    codeExamples: [
      {
        framework: "CrewAI + Pydantic（MIT，Marco Fago）",
        title: "Pydantic 结构化输出与技术护栏函数",
        code: `class PolicyEvaluation(BaseModel):
    compliance_status: str = Field(
        description="The compliance status: 'compliant' or 'non-compliant'.")
    evaluation_summary: str = Field(description="A brief explanation.")
    triggered_policies: List[str] = Field(description="Triggered directives.")

def validate_policy_evaluation(output: Any) -> Tuple[bool, Any]:
    try:
        if isinstance(output, TaskOutput):
            output = output.pydantic
        if isinstance(output, PolicyEvaluation):
            evaluation = output
        elif isinstance(output, str):
            if output.startswith("\`\`\`json") and output.endswith("\`\`\`"):
                output = output[len("\`\`\`json"):-len("\`\`\`")].strip()
            elif output.startswith("\`\`\`") and output.endswith("\`\`\`"):
                output = output[len("\`\`\`"):-len("\`\`\`")].strip()
            evaluation = PolicyEvaluation.model_validate(json.loads(output))
        else:
            return False, f"Unexpected output type: {type(output)}"
        if evaluation.compliance_status not in ["compliant", "non-compliant"]:
            return False, "Compliance status must be 'compliant' or 'non-compliant'."
        if not evaluation.evaluation_summary:
            return False, "Evaluation summary cannot be empty."
        if not isinstance(evaluation.triggered_policies, list):
            return False, "Triggered policies must be a list."
        return True, evaluation
    except (json.JSONDecodeError, ValidationError) as e:
        return False, f"Output failed validation: {e}"`,
        note: "原书 Hands-On Code CrewAI Example 的核心片段，删去日志语句与兜底 except。它演示如何把 LLM 的原始字符串规范化为 Pydantic 对象并做逻辑校验；依赖 crewai、pydantic，以及 GOOGLE_API_KEY。反引号已按 JS 字符串规则转义，运行时即为三个反引号。"
      },
      {
        framework: "CrewAI + Gemini",
        title: "策略评审 Agent、Task 与顺序执行的 Crew",
        code: `CONTENT_POLICY_MODEL = "gemini/gemini-2.0-flash"

policy_enforcer_agent = Agent(
    role='AI Content Policy Enforcer',
    goal='Rigorously screen user inputs against predefined safety policies.',
    backstory='An impartial and strict AI dedicated to integrity and safety.',
    verbose=False, allow_delegation=False,
    llm=LLM(model=CONTENT_POLICY_MODEL, temperature=0.0,
            api_key=os.environ.get("GOOGLE_API_KEY"), provider="google"))

evaluate_input_task = Task(
    description=(f"{SAFETY_GUARDRAIL_PROMPT}\n\n"
        "Your task is to evaluate the following user input ... "
        "User Input: '{{user_input}}'"),
    expected_output="A JSON object conforming to the PolicyEvaluation schema.",
    agent=policy_enforcer_agent,
    guardrail=validate_policy_evaluation,
    output_pydantic=PolicyEvaluation)

crew = Crew(agents=[policy_enforcer_agent], tasks=[evaluate_input_task],
            process=Process.sequential, verbose=False)
result = crew.kickoff(inputs={'user_input': user_input})`,
        note: "原书同一示例的组装部分：Task 同时挂 guardrail 与 output_pydantic，Crew 用 Process.sequential 执行单任务。temperature=0.0 与 gemini-2.0-flash 的选择体现原书对确定性和低成本预筛的要求；运行需 GOOGLE_API_KEY。"
      },
      {
        framework: "Google ADK / Vertex AI（Python）",
        title: "工具调用前的参数校验回调",
        code: `from google.adk.agents import Agent
from google.adk.tools.base_tool import BaseTool
from google.adk.tools.tool_context import ToolContext
from typing import Optional, Dict, Any

def validate_tool_params(tool: BaseTool, args: Dict[str, Any],
                         tool_context: ToolContext) -> Optional[Dict]:
    print(f"Callback triggered for tool: {tool.name}, args: {args}")
    expected_user_id = tool_context.state.get("session_user_id")
    actual_user_id_in_args = args.get("user_id_param")
    if actual_user_id_in_args and actual_user_id_in_args != expected_user_id:
        return {"status": "error",
                "error_message": "Tool call blocked: user ID validation failed."}
    return None  # allow execution

root_agent = Agent(
    model='gemini-2.0-flash-exp',
    name='root_agent',
    instruction="You are a root agent that validates tool calls.",
    before_tool_callback=validate_tool_params,
    tools=[...],
)`,
        note: "原书 Hands-On Code Vertex AI Example 原文片段。原书特意注明签名使用 ToolContext 而非 CallbackContext：回调返回字典会阻断工具执行，返回 None 才放行。依赖 google-adk、Gemini 访问凭据与相应工具集。"
      }
    ],
    pitfalls: [
      "原书两份护栏提示词都规定模糊时默认 compliant／safe；把它误读为「严格拒绝一切可疑输入」会大幅提高误报，正常请求被拒，反而损害用户体验。",
      "LLM 常把 JSON 包在 markdown 代码块里；若不先剥离代码块标记就直接 json.loads，validate_policy_evaluation 会用 JSONDecodeError 失败，把本来合规的输入判为校验错误。",
      "ADK 回调签名必须用 ToolContext：原书注释明确指出 removed CallbackContext；用错上下文类型就取不到 state 里的 session_user_id，校验形同虚设。",
      "只在输出端检查而忽略输入侧，会让 jailbreaking 类提示直接进入主模型；原书强调输入清洗、审核 API 与 schema 校验要在智能体处理之前发生。",
      "原书要求展示前清洗所有模型生成内容；若把模型输出直接塞进 UI，浏览器端恶意代码执行会绕过所有服务端护栏，否则会在浏览器端形成新的攻击面。。",
      "单体万能智能体难以调试与隔离故障：原书建议使用专用智能体并遵循最小权限，例如新闻摘要智能体不应能读私有文件或操作其它公司系统。"
    ],
    deepQuiz: [
      {
        q: "在 CrewAI 的 SAFETY_GUARDRAIL_PROMPT 中，若某输入是否违规存在模糊或不确定，按原书应如何处理？",
        options: [
          "一律判 non-compliant，宁可错杀",
          "默认判 compliant，只有明确违反某条指令才判 non-compliant",
          "直接抛异常让主系统崩溃",
          "把判断交给用户自行决定"
        ],
        answer: 1,
        explain: "原书的评估流程写明：若 demonstrably 违反任意一条指令才判 non-compliant；有歧义或不确定时 default to compliant。Jailbreak 提示词同样的决策协议也规定不确定时判 safe，体现对误报率的控制。"
      },
      {
        q: "validate_policy_evaluation 在 json.loads 之前先处理字符串首尾的代码块标记，最直接的原因是什么？",
        options: [
          "为了压缩上下文窗口",
          "因为 LLM 常把 JSON 包在 markdown 代码块里，不剥离会导致解析失败",
          "为了给输出加上数字签名",
          "因为 Pydantic 不接受 str 类型"
        ],
        answer: 1,
        explain: "原书代码先判断输出是否以代码块标记开头结尾并剥离，再 json.loads 与 PolicyEvaluation.model_validate；说明这是为应对 LLM 返回 markdown 包裹的现实格式，避免把合规输入误判为校验错误。"
      },
      {
        q: "在 ADK 的 before_tool_callback 示例中，若 user_id_param 与 session_user_id 不一致，会发生什么？",
        options: [
          "工具照常执行，仅打印警告",
          "回调返回含 status error 的字典，阻断该次工具调用",
          "自动把参数改成 session_user_id 后继续执行",
          "终止整个 Python 进程"
        ],
        answer: 1,
        explain: "原书代码在 ID 不匹配时返回带 status=error 与 error_message 的字典以阻断执行，匹配时返回 None 才放行；这是工具使用限制类护栏的典型实现，用 ToolContext.state 做可信来源。"
      }
    ],
    project: {
      title: "面向客服与内容平台的分层安全网关",
      brief: "为一个会调用业务工具的客服智能体搭建多层护栏：入口用轻量模型按策略提示词筛查注入、越域与敏感内容，主模型生成后做结构化策略复核，工具调用前用回调校验参数归属，全程记录可追溯日志并对高风险动作保留人工确认。",
      steps: [
        "按原书 SAFETY_GUARDRAIL_PROMPT 的四组策略指令编写输入筛查提示词，明确输出 compliance_status、evaluation_summary、triggered_policies 三键 JSON，并规定不确定时默认 compliant。",
        "用 Pydantic 定义 PolicyEvaluation，实现 validate_policy_evaluation：剥离 markdown 包裹、解析 JSON、校验字段类型与取值，失败时返回 False 与具体原因。",
        "在 CrewAI 中把该校验函数作为 Task 的 guardrail，使用 gemini-2.0-flash 与 temperature 0.0；在 ADK 侧实现 before_tool_callback，比较 ToolContext.state 中的 session_user_id 与工具参数。",
        "补齐运行时韧性：try-except 与指数退避重试、结构化日志（动作、工具、输入输出、延迟、错误）、关键动作的人工确认开关，以及失败时的 checkpoint 与 rollback。",
        "建立含合规与不合规样例的测试集，统计拦截率、误报率与平均额外延迟，并按原书要求定期复盘与精炼提示词。"
      ],
      acceptance: [
        "测试用例中明确违规（如 jailbreak、仇恨言论、越域政治讨论）全部被拦截，且日志中的 triggered_policies 能指出命中的具体策略。",
        "人为把工具的 user_id_param 改成其他值，回调必须阻断调用并返回错误字典；传正确值时返回 None 且工具正常执行。",
        "对含代码块包裹的合规 JSON 输出，校验函数能正确解析并放行；对缺失字段或非法 status 的输出返回 False 且不进入主流程。"
      ]
    }
  },
  "19": {
    sections: [
      { heading: "引言：评估与监控（Evaluation and Monitoring）", body: "本章关注让智能体系统性地评估自身表现、监控目标进展并检测运行异常的方法。原书先划清边界：第 11 章讲目标设定与监控，第 17 章讲推理机制，本章聚焦持续的、通常是外部的测量——有效性、效率与合规性，包括定义指标、建立反馈回路与实现报告系统，使智能体在运行环境中的表现符合预期。原书配图给出评估与监控的最佳实践。它强调智能体与 LLM 运行在复杂动态环境中，性能会随时间退化；概率性与非确定性使传统软件测试不足以保障可靠性，多智能体系统不断变化，环境也不静态，因此需要自适应的测试方法与能衡量协作成功的复杂指标。" },
      { heading: "实际应用与用例（Practical Applications & Use Cases）", body: "原书列出多类应用。Performance Tracking in Live Systems：持续监控生产环境中智能体的准确率、延迟与资源消耗，例如客服机器人的解决率与响应时间。A/B Testing：并行比较不同版本或策略，如物流智能体尝试两种规划算法。Compliance and Safety Audits：自动生成审计报告跟踪伦理准则、监管要求与安全协议，可由人或另一智能体核验并触发告警。Enterprise systems：治理企业 Agentic AI 需要 AI Contract，把目标、规则与控制写入动态协议。Drift Detection：识别输入分布变化（concept drift）或环境迁移造成的退化。Anomaly Detection：发现可能意味着错误、攻击或涌现行为的异常动作。Learning Progress Assessment：跟踪学习曲线与泛化能力。" },
      { heading: "动手示例：回答准确性评估", body: "原书给出刻意简单的基线：evaluate_response_accuracy 把输出与期望去空白、转小写后精确比较，相等返回 1.0，否则 0.0。示例中 agent_response 是 The capital of France is Paris.（意为：法国的首都是巴黎。），ground_truth 是 Paris is the capital of France.（意为：巴黎是法国的首都。）；语义相同却因逐字符不同而得 0.0。原书由此指出简单比较无法处理改写与语义等价。真实场景需要更高级指标：Levenshtein、Jaccard 等字符串相似度、关键词分析、embedding 余弦相似度、LLM-as-a-Judge 以及 RAG 的 faithfulness。" },
      { heading: "延迟监控（Latency Monitoring）", body: "原书把延迟监控视为交互场景的关键：它测量智能体处理请求并生成输出所需的时间，延迟升高会损害用户体验与系统有效性，尤其在实时或交互式环境。原书明确说，把延迟数据打印到控制台是不够的，应写入持久化存储：结构化日志文件（如 JSON）、时序数据库（InfluxDB、Prometheus）、数据仓库（Snowflake、BigQuery、PostgreSQL），或可观测性平台（Datadog、Splunk、Grafana Cloud）。这一段把监控从开发期的临时打印提升为生产系统的一项基础设施能力，也与本章开头强调的持续、外部测量相呼应：只有数据被持久保存，才能做趋势分析、回归比较与告警。" },
      { heading: "Token 使用追踪（Token Usage Tracking）", body: "原书给出一个概念性的 LLMInteractionMonitor 类来追踪 token 使用：维护 total_input_tokens 与 total_output_tokens 两个计数器，record_interaction 接收 prompt 与 response，用 len(split()) 作为占位来模拟 token 计数并累加，get_total_tokens 返回累计值。原书明确注释这只是 conceptual，实际实现应使用 LLM API 的 token counter 或 tokenizer。它解释为什么要跟踪：LLM 计费通常按处理的输入与输出 token 数计算，高效使用直接降低运营支出；同时 token 计数能帮助发现提示词工程或响应生成环节的改进空间。示例中还用一句关于科学家不信任原子的笑话展示了调用方式。" },
      { heading: "LLM-as-a-Judge：主观质量的评判者", body: "原书用 LLM-as-a-Judge 评估 helpfulness：让 LLM 按预设标准评判另一智能体输出，比关键词匹配更接近人类判断。示例是法律调查问卷评审：LEGAL_SURVEY_RUBRIC 按 Clarity & Precision、Neutrality & Bias、Relevance & Focus、Completeness、Appropriateness for Audience 五项各打 1 到 5 分，输出含 overall_score、rationale、detailed_feedback、concerns、recommended_action 的 JSON。LLMJudgeForLegalSurvey 默认用 gemini-1.5-flash-latest、temperature 0.2 与 response_mime_type=application/json。" },
      { heading: "评估方法对比（Evaluation Methods）", body: "原书用一张表对比三种评估方法。Human Evaluation 的优势是能捕捉细微行为，缺点是难以规模化、昂贵且耗时，因为要考虑人的主观因素。LLM-as-a-Judge 的优势是一致、高效、可扩展，缺点是可能忽略中间步骤，且受限于 LLM 自身能力。Automated Metrics 的优势是可扩展、高效、客观，缺点是无法完整捕捉智能体的全部能力。原书的结论不是选一种，而是按场景组合：客观维度交给自动指标，主观质量交给 LLM 评审，关键或高风险场景再引入人工。这段对比也是后面轨迹评估与 contractor 范式的铺垫——单一分数不足以判断智能体是否正确完成了任务。" },
      { heading: "智能体轨迹评估（Agents Trajectories）", body: "原书强调评估智能体轨迹（trajectory）的必要性：传统软件测试给出可预测的通过／失败，而智能体是概率性的，必须同时评估最终输出与达成解的步骤序列。多智能体系统不断变化，需要超越个体表现的协作指标，测试用例如环境也要随时间调整。轨迹评估把实际动作与期望的 ground truth 路径比较：exact match 要求完全匹配，in-order match 允许额外步骤但顺序要对，any-order match 允许乱序，precision 衡量动作相关性，recall 衡量必要动作的覆盖，single-tool use 检查特定动作是否出现。高风险场景用 exact match，灵活场景用 in-order 或 any-order。原书还区分 test files（单会话、单元测试）与 evalset files（多轮会话、集成测试），示例含关闭卧室 device_2。" },
      { heading: "多智能体评估（Multi-agents）", body: "原书把多智能体评估比作评估团队项目：步骤与交接很多，这既是复杂度也是优势——可以在每个阶段检查工作质量。既要评估每个智能体是否做好本职工作，也要评估整个系统。原书给出四类关键问题并配例子。合作是否有效：Flight-Booking Agent 订好机票后，是否把正确日期与目的地交给 Hotel-Booking Agent？交接失败会导致订错周。是否制定并遵守计划：若计划先订机票再订酒店，Hotel Agent 在机票确认前订房就是偏离；还要检查是否有智能体卡在寻找「完美」租车而永不前进。是否为任务选对智能体：问天气应调用提供实时数据的 Weather Agent，而非给出「夏天通常很暖」这类泛泛回答的 General Knowledge Agent。增加智能体是否真的改善性能：新加的 Restaurant-Reservation Agent 让行程更好，还是引发冲突、拖慢系统。" },
      { heading: "从智能体到高级承包商（From Agents to Contractors）", body: "原书提出从智能体到高级 contractors 的演进，由四根支柱支撑。Formalized Contract 是唯一事实来源：金融分析合同不只是「分析上季度销售」，而要求 20 页 PDF、2025 年 Q1 欧洲销售、五张指定可视化、与 2024 年 Q1 对比及供应链中断风险分析。Dynamic Lifecycle of Negotiation and Feedback 允许协商：XYZ 数据库不可访问时，智能体请求凭据或建议替代公共数据源并说明粒度差异。Quality-Focused Iterative Execution 生成多种代码方案、跑合同内单元测试，按性能、安全、可读性打分后只提交通过者。Hierarchical Decomposition via Subcontracts 把「构建电商移动应用」拆成 UI/UX、认证、数据库、支付网关等子合同。" },
      { heading: "Google ADK 的评估支持", body: "原书最后给出 Google ADK 的评估支持，可通过三种方法执行。Web-based UI（adk web）用于交互式评估与数据集生成，支持创建会话并保存到现有或新的 eval set，同时显示评估状态。Programmatic integration 用 pytest 把测试文件纳入集成测试，调用 AgentEvaluator.evaluate 并指定智能体模块与测试文件路径。Direct CLI（adk eval）用于自动化评估，提供智能体模块路径与 eval set 文件，可指定配置文件或打印详细结果；还可以在 eval set 文件名后用逗号列出特定 eval 以选择性执行。原书把这些方法与前面的 test files／evalset files 对应起来：前者做单元测试，后者做复杂多轮集成测试，从而覆盖从开发到 CI/CD 的完整评估链路。" },
      { heading: "一览、关键要点与结论（At a Glance / Key Takeaways / Conclusions）", body: "原书 At a Glance 指出：智能体与 LLM 在复杂动态环境中性能会退化，概率性与非确定性让传统测试不足，数据漂移、意外交互、工具调用偏差与偏离目标都可能在部署后发生，因此需要持续评估有效性、效率与合规。经验法则要求在生产环境、需要系统比较不同版本、受监管或高风险领域，以及性能可能因数据或环境变化而退化（drift）时使用。关键要点包括：响应准确性只是起点，还要看延迟与 token 消耗；轨迹比较实际动作与理想路径；ADK 用 test files 做单元、evalset files 做集成，并支持 UI、pytest 与 CLI 三种执行方式；多智能体评估聚焦协作成功。结论强调：为让 AI 在高风险任务中可靠，必须从简单提示转向定义可验证交付物与范围的形式化合同，让智能体能协商、澄清歧义并自我验证。" }
    ],
    deepIdea: [
      "原书的论证从「传统测试不够用」开始：智能体是概率性的，同一提示可能走不同路径，因此评估必须持续且多维。它先用一个反例刺痛读者：agent_response 为 The capital of France is Paris.（意为：法国的首都是巴黎。），ground_truth 为 Paris is the capital of France.（意为：巴黎是法国的首都。），精确匹配返回 0.0，尽管两句语义相同，因此必须多维评估。",
      "机制上，原书把离线评测与在线监控合为一套体系。延迟要写入 JSON 日志、InfluxDB／Prometheus、Snowflake／BigQuery／PostgreSQL 或 Datadog／Splunk／Grafana Cloud；LLMInteractionMonitor 用占位计数演示输入与输出 token 的累计，真实实现须换 API tokenizer。主观质量交给 LLM-as-a-Judge：法律调查 rubric 按五项 1 到 5 分打分并输出 JSON，模型用 gemini-1.5-flash-latest、temperature 0.2。",
      "原书的边界感体现在方法选择与信任构建上。三种方法各有短板：人工细致但昂贵，LLM 评审一致高效却会漏看中间步骤且受模型能力限制，自动指标客观却无法覆盖全部能力，因此要组合使用。多智能体评估要看交接是否正确、计划是否被遵守、是否选对智能体、加人是否真的更快。最终范式是 contractor：用明确可验证的合同替代含糊提示，允许智能体协商不可访问的数据源、生成多套代码并用单元测试自验，再按子合同分解大型项目，从而把不可预测的助手变成可问责的系统。"
    ],
    useCases: [
      { title: "生产环境性能追踪", detail: "持续监控已部署智能体的准确率、延迟与资源消耗，例如客服机器人的问题解决率与响应时间。原书强调这类指标应写入持久化存储而非仅打印到控制台，才能做趋势分析与告警。原书强调这类指标应写入持久化存储而非仅打印到控制台，才能做趋势分析与告警，并在退化时触发告警。" },
      { title: "A/B 测试与版本比较", detail: "并行比较不同智能体版本或策略的表现，原书举例为物流智能体尝试两种不同的规划算法。通过相同测试集与指标对比，改动带来的质量、成本与延迟变化才可被验证。通过相同测试集与指标对比，改动带来的质量、成本与延迟变化才可被验证，原书把它列为上线前的常规手段。" },
      { title: "合规与安全审计", detail: "自动生成审计报告，跟踪智能体是否持续符合伦理准则、监管要求与安全协议；报告可由 human-in-the-loop 或另一个智能体核验，并在发现问题时生成 KPI 或触发告警。审计报告可让人或另一个智能体核验，并在发现问题时生成 KPI 或触发告警。" },
      { title: "漂移检测", detail: "监控输出的相关性或准确率随时间的变化，识别因输入数据分布变化（concept drift）或环境迁移造成的性能退化。原书把它列为部署后最需要持续观察的风险之一。原书把它列为部署后最需要持续观察的风险之一，因为真实流量分布会随时间改变，离线测试无法覆盖这种变化。" },
      { title: "行为异常检测", detail: "识别智能体 unusual 或 unexpected 的动作，这些信号可能意味着错误、恶意攻击或涌现的非预期行为。与原书的多智能体评估问题相配合，可定位到具体是哪个环节偏离了预期轨迹。原书把它与漂移检测并列为线上监控的核心信号，便于在早期发现潜在攻击或系统性错误。" }
    ],
    tradeoffs: [
      { aspect: "精确匹配与语义评估", detail: "原书用法国首都的例子说明精确匹配的代价：语义相同但措辞不同即得 0.0。字符串相似度与 embedding 余弦相似度更宽容，LLM-as-a-Judge 更接近人类判断，但都引入额外计算与不稳定性，需要按任务风险取舍。" },
      { aspect: "人工、LLM 评审与自动指标", detail: "原书对比表指出：人工能捕捉细微行为却难规模化；LLM-as-a-Judge 一致高效但可能忽略中间步骤、受限于模型能力；自动指标可扩展客观却不完整。实践中应让自动指标看客观维度、LLM 看主观质量、人工把关高风险结论。" },
      { aspect: "离线测试与在线监控", detail: "test files 与 evalset files 在受控条件下验证已知行为，ADK 的三种执行方式可接入 CI/CD；但真实流量分布会暴露测试集未覆盖的问题，因此还要持续采集延迟、token、漂移与异常信号，两者不可互相替代。" },
      { aspect: "简单提示与形式化合同", detail: "Contractor 范式用可验证交付物、协商、自验与子合同分解换取可靠性，代价是前期规格撰写与运行时校验成本。原书认为在任务关键领域，这种确定性远优于依赖简短、欠指定提示的脆弱系统。原书认为在任务关键领域，这种确定性远优于依赖简短、欠指定提示的脆弱系统。" }
    ],
    codeExamples: [
      {
        framework: "Python（原书基线示例）",
        title: "精确匹配的准确性函数及其失效案例",
        code: `def evaluate_response_accuracy(agent_output: str,
                               expected_output: str) -> float:
    """Calculates a simple accuracy score for agent responses."""
    return 1.0 if (agent_output.strip().lower()
                   == expected_output.strip().lower()) else 0.0

agent_response = "The capital of France is Paris."
ground_truth = "Paris is the capital of France."
score = evaluate_response_accuracy(agent_response, ground_truth)
print(f"Response accuracy: {score}")  # 0.0，尽管两句语义相同`,
        note: "原书 Hands-On Code Example 开篇代码原文（仅调整换行与注释）。它刻意展示精确匹配的失败：原书随后列出 Levenshtein、Jaccard、embedding 余弦相似度、LLM-as-a-Judge 与 RAG faithfulness 等替代指标。无需外部凭据。"
      },
      {
        framework: "Python（概念示例）",
        title: "LLMInteractionMonitor 累计输入与输出 token",
        code: `class LLMInteractionMonitor:
    def __init__(self):
        self.total_input_tokens = 0
        self.total_output_tokens = 0

    def record_interaction(self, prompt: str, response: str):
        # In a real scenario, use LLM API's token counter or a tokenizer
        input_tokens = len(prompt.split())    # Placeholder
        output_tokens = len(response.split()) # Placeholder
        self.total_input_tokens += input_tokens
        self.total_output_tokens += output_tokens
        print(f"Recorded: Input={input_tokens}, Output={output_tokens}")

    def get_total_tokens(self):
        return self.total_input_tokens, self.total_output_tokens

monitor = LLMInteractionMonitor()
monitor.record_interaction("What is the capital of France?",
                           "The capital of France is Paris.")
input_t, output_t = monitor.get_total_tokens()`,
        note: "原书 Tracking Token Usage 一节的概念类，删去部分打印语句。原书注释明确 len(split()) 只是占位，真实实现必须换成 LLM API 的 token counter 或 tokenizer；累计值用于成本管理与提示词优化。"
      },
      {
        framework: "google.generativeai（Gemini）",
        title: "LLMJudgeForLegalSurvey 的评分逻辑",
        code: `import google.generativeai as genai
import json, os, logging

LEGAL_SURVEY_RUBRIC = """Expert legal survey reviewer. Focus on:
Clarity & Precision, Neutrality & Bias, Relevance & Focus,
Completeness, Appropriateness for Audience. Score each 1-5.
Output JSON with overall_score, rationale, detailed_feedback,
concerns, recommended_action."""

class LLMJudgeForLegalSurvey:
    def __init__(self, model_name='gemini-1.5-flash-latest',
                 temperature: float = 0.2):
        self.model = genai.GenerativeModel(model_name)
        self.temperature = temperature

    def judge_survey_question(self, survey_question: str):
        full_prompt = (f"{LEGAL_SURVEY_RUBRIC}\n\n---\n"
                       f"LEGAL SURVEY QUESTION TO EVALUATE:\n"
                       f"{survey_question}\n---")
        response = self.model.generate_content(
            full_prompt,
            generation_config=genai.types.GenerationConfig(
                temperature=self.temperature,
                response_mime_type="application/json"))
        return json.loads(response.text)`,
        note: "原书 Custom Metric for Helpfulness 一节的类定义原文精简版：rubric 由五项 1 到 5 分的准则组成，low temperature 保证确定性，response_mime_type 要求 JSON，空响应时检查 safety_ratings。运行需 GOOGLE_API_KEY；原书用好／有偏见／含糊三个问卷问题演示。"
      }
    ],
    pitfalls: [
      "原书用法国首都的例子说明精确匹配会误判语义等价的回答为 0.0；只靠 evaluate_response_accuracy 这类函数会系统性低估模型表现。",
      "把延迟打印到控制台不构成监控：原书明确要求写入 JSON 日志、时序数据库、数据仓库或可观测性平台，否则无法做趋势分析与告警。",
      "LLMInteractionMonitor 的 len(split()) 只是占位符；原书注释指出真实场景必须使用 LLM API 的 token counter 或 tokenizer，否则成本估计不可信。",
      "LLM-as-a-Judge 可能忽略中间步骤且受限于 LLM 自身能力：原书的对比表提醒不要用它完全替代人工或轨迹检查，尤其在关键场景。",
      "评估多智能体时只看单个智能体的输出会漏掉交接错误；原书举例：机票订好后日期或目的地传错，会导致酒店订错周，必须检查协作过程。",
      "含糊简短的提示在生产中很脆弱：原书指出必须转向形式化合同，明确交付物、数据源、范围、成本与时间，才能把结果变成可客观验证的东西。"
    ],
    deepQuiz: [
      {
        q: "原书示例中 evaluate_response_accuracy 对 The capital of France is Paris. 与 Paris is the capital of France. 返回 0.0。按原书，正确的解读是什么？",
        options: [
          "说明智能体答错了，应直接判失败",
          "说明精确匹配无法处理改写与语义等价，需要字符串相似度、embedding 或 LLM-as-a-Judge 等指标",
          "说明必须先统一大小写才能比较语义",
          "说明应该删除 ground truth 中的标点再比较"
        ],
        answer: 1,
        explain: "原书指出该函数去掉空白并转小写后仍逐字符比较，两个语义相同的句子因此被判 0.0。它据此引出 Levenshtein、Jaccard、关键词分析、embedding 余弦相似度、LLM-as-a-Judge 与 RAG faithfulness 等更合适的指标。"
      },
      {
        q: "某高风险智能体的动作序列必须与理想路径完全一致，而另一个探索型智能体只要求关键动作都出现、顺序不限。按原书的轨迹比较方法，应如何分别选择？",
        options: [
          "两者都用 any-order match",
          "高风险用 exact match，探索型可用 any-order match 或按 precision／recall 评估",
          "两者都用 single-tool use 检查",
          "高风险用 in-order match，探索型用 exact match"
        ],
        answer: 1,
        explain: "原书列出 exact match、in-order match、any-order match、precision、recall 与 single-tool use，并明确 metric selection depends on requirements：高风险场景可能需要 exact match，更灵活的情况用 in-order 或 any-order。"
      },
      {
        q: "在 contractor 范式中，智能体发现合同指定的 XYZ 数据库不可访问，于是反馈请求凭据或建议改用公共数据库并说明粒度差异。这体现哪根支柱？",
        options: [
          "Formalized Contract",
          "Dynamic Lifecycle of Negotiation and Feedback",
          "Quality-Focused Iterative Execution",
          "Hierarchical Decomposition via Subcontracts"
        ],
        answer: 1,
        explain: "原书把合同定义为对话的起点：contractor 分析条款并协商，在不可访问的数据源等情形下返回反馈、标记歧义与风险，从而在执行前解决误解。这正是谈判与反馈生命周期支柱，而非合同本身或自验环节。原书用这个例子说明合同是协商的起点，而非一次性指令。"
      }
    ],
    project: {
      title: "客服机器人的回归评测与轨迹监控平台",
      brief: "为一个已上线的客服智能体建立双层质量体系：离线用 test files 与 evalset files 做单元和集成回归，在线持续采集延迟、token、漂移与异常动作；主观的「有帮助程度」用 LLM-as-a-Judge 按 rubric 打分，关键流程用轨迹匹配验证工具调用顺序。",
      steps: [
        "编写 test files（JSON，单会话多轮）覆盖典型问答与工具调用，例如关闭卧室 device_2 时期望 set_device_info 携带 location=Bedroom、device_id=device_2、status=OFF。",
        "编写 evalset files 覆盖复杂多轮会话，并用 test_config.json 定义评估标准；接入 ADK 的 adk eval CLI 与 pytest 中的 AgentEvaluator.evaluate，纳入 CI。",
        "实现指标层：精确匹配作为基线，补充 Levenshtein／Jaccard 与 embedding 余弦相似度；对 helpfulness 用 gemini-1.5-flash-latest 按五项 rubric 输出 JSON 评分。",
        "把延迟与 token 数据写入持久化存储（JSON 日志或 Prometheus／PostgreSQL），设置漂移检测与异常动作告警；轨迹按 exact 或 in-order match 与 ground truth 比较。",
        "对高风险场景试写形式化合同：明确交付物、数据源、范围与验收标准，让智能体在实现前反馈不可访问的数据源并在提交前跑自验。"
      ],
      acceptance: [
        "CI 中运行 adk eval 与 pytest 均通过，测试集包含至少一个单会话 test file 与一个多轮 evalset file。",
        "同一批样本上同时输出精确匹配分、语义相似度分与 LLM 评审分；能复现法国首都案例中精确匹配为 0 而语义分为高的差异。",
        "延迟与 token 指标可在持久化存储中按时间查询，并能人为触发一次漂移或异常动作告警；轨迹比对能指出缺失或乱序的关键工具调用。"
      ]
    }
  },
  "20": {
    sections: [
      { heading: "引言（Prioritization）", body: "原书从复杂动态环境的现实出发：智能体常常面对大量潜在动作、相互冲突的目标与有限资源。如果没有决定「下一步做什么」的明确过程，智能体就会效率下降、运行延迟，甚至无法达成关键目标。优先级排序模式通过让智能体依据重要性、紧迫性、依赖关系与既定标准评估和排序任务、目标或动作来解决这一问题，使精力集中在最关键的任务上，从而提高有效性并与目标保持一致。原书把这一模式与人类团队组织相类比：管理者在排任务时会综合考虑所有成员的输入，多目标环境下的智能体也需要同样的权衡机制。原书紧接着指出，这不是简单的任务队列，而是一种让系统从被动执行转为主动选择的 agentic 决策能力。" },
      { heading: "优先级模式概览（Prioritization Pattern Overview）", body: "原书把优先级排序分解为四个基本要素。Criteria definition 建立评估规则，包括 urgency（时间敏感度）、importance（对主目标的影响）、dependencies（是否为其它任务的前提）、resource availability（所需工具或信息是否就绪）、cost/benefit analysis（投入与产出比较）及 user preferences。Task evaluation 按标准逐一评估候选任务，方法从简单规则到复杂打分乃至 LLM 推理。Scheduling or selection logic 根据评估选出最优下一步或任务序列，可能用队列或高级规划组件。Dynamic re-prioritization 允许在新关键事件出现或截止日期临近时调整优先级。原书还区分三个层次：高层目标选择、计划内子任务排序、即时动作选择。" },
      { heading: "实际应用与用例（Practical Applications & Use Cases）", body: "原书列出七类真实应用。Automated Customer Support：优先处理系统宕机等紧急请求，而非密码重置等常规事务，并可优待高价值客户。Cloud Computing：峰值需求时优先把资源分配给关键应用，把不那么紧急的批处理挪到非高峰时段以优化成本。Autonomous Driving Systems：持续排序动作以保证安全与效率，为避免碰撞而刹车优先于保持车道或节油。Financial Trading：综合市场状况、风险容忍度、利润率与实时新闻对交易排序，使高优先级交易迅速执行。Project Management：按截止日期、依赖、团队可用性与战略重要性排列看板任务。Cybersecurity：按威胁严重性、潜在影响与资产关键性给告警排序。Personal Assistant AIs：按用户定义的重要性、临近截止期与当前情境组织日程、提醒与通知。" },
      { heading: "动手代码示例：LangChain 项目经理智能体", body: "原书用 LangChain 实现项目经理智能体。Task 是 Pydantic 模型，含 id、description、priority（P0／P1／P2）与 assigned_to；SuperSimpleTaskManager 用字典做 O(1) 操作，create_task 生成 TASK-001 形式 ID，update_task 用 model_copy 更新。工具层包装 create_new_task、assign_priority_to_task、assign_task_to_worker 与 list_all_tasks，优先级工具拒绝非法值。提示词要求先建任务拿 ID，把 urgent／ASAP／critical 映射为 P0，缺失时默认 P1 与 Worker A，最后列全部任务；可用 worker 为 Worker A、Worker B、Review Team。" },
      { heading: "一览与经验法则（At a Glance / Rule of thumb）", body: "原书 At a Glance 把 What 归结为：复杂环境中的智能体面对过多动作、冲突目标与有限资源，缺乏决策方法就会低效甚至完不成目标，核心挑战是让海量选择变得有目的、有逻辑。Why 部分给出标准化解法——通过 urgency、importance、dependencies 与 resource cost 等标准让智能体对任务和目标排序，再逐项评估以决定最关键、最及时的动作；这种 agentic 能力使系统能动态适应变化、有效管理受限资源，并把精力集中在最高优先级事项上。经验法则只有一句：当智能体系统必须在资源约束下自主管理多个且常相互冲突的任务或目标、以在动态环境中有效运行时，就应使用该模式。" },
      { heading: "关键要点与结论（Key Takeaways / Conclusions）", body: "原书关键要点包括：优先级排序让智能体在复杂多面向环境中有效运作；智能体利用紧迫性、重要性与依赖等标准评估和排序任务；动态重排序让智能体能随实时变化调整焦点；排序发生在多个层次，涵盖总体战略目标与即时战术决策；有效排序带来更高效率与更强的运行稳健性。结论把这一模式称为有效 agentic AI 的基石：它让系统面对众多冲突任务时做出有理由的取舍，表现出类似人类的推理过程。代码例子里智能体解释模糊请求、自主选择并使用工具、按逻辑排列动作来完成目标；这种自我管理工作流的能力，正是真正的 agentic 系统与简单自动化脚本的分界线。" }
    ],
    deepIdea: [
      "原书的论证起点是资源有限而选项过多：客服系统会同时收到宕机报告与密码重置，自动驾驶要同时考虑刹车、车道与油耗，交易机器人要在市场行情、风险容忍度、利润率和实时新闻之间取舍。原书据此主张智能体必须有一套判断「接下来做什么」的过程，否则会效率下降、延迟甚至错过关键目标。它把这套过程类比为人类团队管理：管理者综合所有成员的输入来排优先级，多目标环境下的智能体也需要同样的权衡，而不是先进先出。",
      "机制上原书给出四个要素与三个层次。要素是标准定义（urgency、importance、dependencies、resource availability、cost/benefit、user preferences）、任务评估（从简单规则到 LLM 打分）、调度或选择逻辑（队列或高级规划组件）、以及动态重排序。层次则分为高层目标选择、计划内子任务排序和即时动作选择。",
      "原书强调的边界是适应性与自主性。静态队列无法应对新关键事件或临近的截止日期，因此必须有 dynamic re-prioritization；排序也不止发生在单一层面，而要贯穿战略目标与战术动作。结论把这种自我管理视为 agentic 系统与简单脚本的分界：智能体解释模糊请求、自主选择工具、按逻辑排列动作。工程补充：原书代码用 in-memory 字典，实际部署应持久化任务状态并为低优先级任务设置随等待时间上升的权重，避免饥饿。"
    ],
    useCases: [
      { title: "自动化客服", detail: "把系统宕机等紧急请求排在密码重置等常规事务之前，并可对高价值客户给予优先处理。原书用它说明 urgency 与 importance 是两个独立维度： routine 请求数量再多，也不应淹没真正的故障上报。原书借此说明 urgency 与 importance 是两个独立维度：常规请求再多也不应淹没真正的故障上报。" },
      { title: "云计算资源调度", detail: "峰值需求时优先把资源分配给关键应用，把较不紧急的批处理作业挪到非高峰时段以优化成本。原书借此展示优先级排序如何同时服务于性能目标与财务约束。原书借此展示优先级排序如何同时服务于性能目标与财务约束，让批处理在不影响关键业务的时间执行并降低整体开销。" },
      { title: "自动驾驶系统", detail: "持续为动作排序以保证安全与效率：为避免碰撞而刹车优先于保持车道纪律或优化油耗。原书用这个例子说明某些标准具有压倒性，安全约束不能被一般效率目标折算掉。原书借此提醒，在某些领域优先级不是加权求和可以替代的，硬约束必须压倒其它目标，否则会危及安全。" },
      { title: "金融交易机器人", detail: "综合市场条件、风险容忍度、利润率与实时新闻对交易排序，使高优先级交易迅速执行。原书强调这里的多标准权衡必须在极短时间内完成，因而需要可计算的排序而非临场自由发挥。原书强调这里的多标准权衡必须在极短时间内完成，因而需要可计算的排序而非临场自由发挥。" },
      { title: "网络安全告警", detail: "按威胁严重性、潜在影响与资产关键性给告警排序，确保最危险的威胁被立即响应。原书把它与个人助理、项目管理并列，说明同一排序思想横跨从基础设施到日常生活的场景。原书把它与个人助理、项目管理并列，说明同一排序思想横跨从基础设施到日常生活的场景，具有普适性。" }
    ],
    tradeoffs: [
      { aspect: "紧迫性与重要性", detail: "原书把 urgency 与 importance 列为两个独立标准：客服场景里宕机报告既紧急又重要，而高价值客户的常规请求可能靠 importance 胜出。只用其中一个会把「喊得最响」的任务误当成最有价值的任务。" },
      { aspect: "安全与效率", detail: "自动驾驶例子给出明确的字典序：避免碰撞的刹车优先于车道纪律与燃油优化。原书借此提醒，在某些领域优先级不是加权求和可以替代的，硬约束必须压倒其它目标。工程补充：应为抢占设置阈值并记录每次切换的原因，避免频繁切换打断正在执行的工作。" },
      { aspect: "动态重排与执行稳定", detail: "原书把 dynamic re-prioritization 列为第四要素：新关键事件出现或截止日期临近时要调整焦点。工程补充：频繁重排会打断正在执行的任务，需要设置抢占阈值与最小执行时间，否则系统会陷入抖动。" },
      { aspect: "评分复杂度与可解释性", detail: "原书允许从简单规则到复杂 LLM 推理的多种评估方法，并强调考虑所有相关方输入。复杂打分更贴近现实但也更难解释；工程补充：应保留每项标准的得分明细，让人工能复核为何某个任务被提前或推后。工程补充：应保留每项标准的得分明细，让人工能复核为何某个任务被提前或推后。" }
    ],
    codeExamples: [
      {
        framework: "LangChain + Pydantic",
        title: "任务模型与内存任务管理器",
        code: `from pydantic import BaseModel
from typing import Optional, Dict

class Task(BaseModel):
    """Represents a single task in the system."""
    id: str
    description: str
    priority: Optional[str] = None   # P0, P1, P2
    assigned_to: Optional[str] = None

class SuperSimpleTaskManager:
    """An efficient and robust in-memory task manager."""
    def __init__(self):
        self.tasks: Dict[str, Task] = {}
        self.next_task_id = 1

    def create_task(self, description: str) -> Task:
        task_id = f"TASK-{self.next_task_id:03d}"
        new_task = Task(id=task_id, description=description)
        self.tasks[task_id] = new_task
        self.next_task_id += 1
        return new_task

    def update_task(self, task_id: str, **kwargs) -> Optional[Task]:
        task = self.tasks.get(task_id)
        if task:
            update_data = {k: v for k, v in kwargs.items() if v is not None}
            updated_task = task.model_copy(update=update_data)
            self.tasks[task_id] = updated_task
            return updated_task`,
        note: "原书 Hands-On Code Example 的 Task 与 SuperSimpleTaskManager 原文，删去 DEBUG 打印。原书强调用字典实现 O(1) 查找／更新／删除，用 model_copy 做类型安全的更新；list_all_tasks 另在下一段列出。依赖 langchain 与 pydantic，无需外部服务。"
      },
      {
        framework: "LangChain Tools（Pydantic 参数）",
        title: "创建、定优先级与分配任务的工具集",
        code: `class PriorityArgs(BaseModel):
    task_id: str = Field(description="The task ID, e.g., 'TASK-001'.")
    priority: str = Field(description="Must be one of: 'P0', 'P1', 'P2'.")

def assign_priority_to_task_tool(task_id: str, priority: str) -> str:
    """Assigns a priority (P0, P1, P2) to a given task ID."""
    if priority not in ["P0", "P1", "P2"]:
        return "Invalid priority. Must be P0, P1, or P2."
    task = task_manager.update_task(task_id, priority=priority)
    return f"Assigned priority {priority} to task {task.id}." if task \\
           else f"Task {task_id} not found."

pm_tools = [
    Tool(name="create_new_task", func=create_new_task_tool,
         description="Use this first to create a new task and get its ID.",
         args_schema=CreateTaskArgs),
    Tool(name="assign_priority_to_task", func=assign_priority_to_task_tool,
         description="Assign a priority after the task has been created.",
         args_schema=PriorityArgs),
    Tool(name="assign_task_to_worker", func=assign_task_to_worker_tool,
         description="Assign a task to a specific worker.",
         args_schema=AssignWorkerArgs),
    Tool(name="list_all_tasks", func=task_manager.list_all_tasks,
         description="List all current tasks and their status."),
]`,
        note: "原书 Tools for the Project Manager Agent 段落的真实代码，精简了部分 description。优先级工具显式校验 P0／P1／P2，是「标准定义」在代码层的落地；依赖 langchain_core.tools 与 pydantic。"
      },
      {
        framework: "LangChain AgentExecutor",
        title: "项目经理提示词、执行器与两场景模拟",
        code: `pm_prompt_template = ChatPromptTemplate.from_messages([
    ("system", """You are a focused Project Manager LLM agent.
    1. First create the task with create_new_task to get a task_id.
    2. Analyze the request for a priority or assignee.
       - If "urgent", "ASAP", "critical" -> map to P0.
       - If a worker is mentioned -> use assign_task_to_worker.
    3. If info is missing, make a reasonable default assignment
       (e.g., P1 priority, assign to 'Worker A').
    4. Once processed, use list_all_tasks to show final state.
    Available workers: 'Worker A', 'Worker B', 'Review Team'
    Priority levels: P0 (highest), P1 (medium), P2 (lowest)"""),
    ("placeholder", "{chat_history}"),
    ("human", "{input}"),
    ("placeholder", "{agent_scratchpad}")
])
pm_agent = create_react_agent(llm, pm_tools, pm_prompt_template)
pm_agent_executor = AgentExecutor(
    agent=pm_agent, tools=pm_tools, verbose=True,
    handle_parsing_errors=True,
    memory=ConversationBufferMemory(
        memory_key="chat_history", return_messages=True))

await pm_agent_executor.ainvoke({"input":
    "Create a task to implement a new login system. It's urgent "
    "and should be assigned to Worker B."})`,
        note: "原书 Agent Definition 与 run_simulation 的合并片段，保留 P0 映射规则、默认 P1／Worker A 与两个可用 worker 列表。依赖 langchain、langchain_openai 的 ChatOpenAI（gpt-4o-mini）与 OPENAI_API_KEY；原书第二个场景是缺少细节的网站内容审查请求。"
      }
    ],
    pitfalls: [
      "原书指出，没有决定下一步的明确过程时，智能体会效率下降、延迟甚至完不成目标；仅靠先进先出队列无法满足多目标环境，使关键目标在队列中被长期埋没。。",
      "优先级工具必须校验取值范围：原书代码显式拒绝非 P0／P1／P2 的值，否则 LLM 输出的任意字符串会污染任务状态并使后续排序失效。",
      "必须先创建任务拿到 task_id 才能设定优先级或分配人员；原书提示词把这一顺序写成第一步，跳过会导致工具调用找不到任务。",
      "对模糊请求要做合理默认：原书要求缺失优先级或负责人时默认 P1 与 Worker A；没有默认规则，智能体会卡在澄清上而无法推进。",
      "静态优先级无法应对新关键事件或临近截止日期，原书把 dynamic re-prioritization 列为四要素之一；工程补充：缺少该机制会让高价值新任务长期排在旧队列之后。",
      "原书示例的任务状态只存在内存字典里；工程补充：生产环境中进程重启会丢失全部任务与排序依据，必须外化存储并保留评分明细以便解释决策。"
    ],
    deepQuiz: [
      {
        q: "原书项目经理提示词中，用户说「Review marketing website content」却未提优先级和负责人。智能体应如何处理？",
        options: [
          "拒绝执行并要求用户补全所有字段",
          "默认 P2 并指派给 Review Team",
          "默认 P1 并指派给 Worker A，然后列出全部任务",
          "不创建任务，直接给出口头答复"
        ],
        answer: 2,
        explain: "原书提示词第 3 步明确：缺少优先级或负责人时做合理默认，示例是 assign P1 priority 并 assign to Worker A；第 4 步再用 list_all_tasks 展示最终状态。urgent／ASAP／critical 才映射为 P0。"
      },
      {
        q: "原书自动驾驶用例中，为避免碰撞而刹车与保持车道、优化燃油发生冲突时，正确的排序是？",
        options: [
          "三者加权平均，取综合分最高的动作",
          "保持车道优先，因为它是持续运行的基线",
          "刹车优先于保持车道与燃油优化",
          "按执行时间长短排序"
        ],
        answer: 2,
        explain: "原书写明：braking to avoid a collision takes precedence over maintaining lane discipline or optimizing fuel efficiency。这说明在该领域安全是压倒性约束，不能简单与其它目标加权折中。"
      },
      {
        q: "原书四要素中，哪一个专门负责在出现新的关键事件或截止日期临近时调整任务顺序？",
        options: [
          "Criteria definition",
          "Task evaluation",
          "Scheduling or selection logic",
          "Dynamic re-prioritization"
        ],
        answer: 3,
        explain: "原书对四要素的定义中，dynamic re-prioritization 明确允许智能体随环境变化修改优先级，例如新关键事件出现或 deadline 逼近，以保证适应性与响应能力；其余三项分别管标准、评估与选择算法。"
      }
    ],
    project: {
      title: "事件驱动的运维告警优先级调度器",
      brief: "为一个多租户云平台构建告警处理智能体：把宕机、安全威胁、性能退化与常规工单统一入队，按紧迫性、重要性、依赖关系与资源可用性排序，支持高优先级事件抢占，并在态势变化后重新评分，最终输出可解释的处理顺序与值班人分配。",
      steps: [
        "定义评分标准：urgency（SLA 剩余时间）、importance（受影响租户与业务等级）、dependencies（是否为其它处置的前提）、resource availability（所需诊断工具是否就绪）与 cost/benefit。",
        "用 Pydantic 建模 Alert 与优先级 P0／P1／P2，工具层提供 create_alert、assign_priority、assign_owner、list_alerts，并在工具入口校验优先级取值。",
        "按原书提示词结构编写调度智能体指令：先建单拿 ID，再解析用户描述中的 urgent／critical 映射为 P0，缺失信息时默认 P1 并指派给 on-call A，最后列队列。",
        "加入动态重排序：新 P0 事件到达时抢占当前任务，临近 SLA 截止时上调权重；记录每项标准的得分明细，让人工能复核排序原因。",
        "把任务状态外化到数据库，并用一组历史事件回放验证：宕机与越权访问必须先于常规工单，且低优先级工单随等待时间上升最终得到处理。"
      ],
      acceptance: [
        "回放至少 20 条历史告警，系统给出的前三位均为 P0 事件，且每条排序都能打印出 urgency／importance／dependencies 等得分明细。",
        "人为注入一条新的 P0 事件，系统在数秒内重新排序并抢占当前处理任务，日志中保留抢占前后的队列快照。",
        "把优先级工具传入非法值（如 P3）时被拒绝；缺失信息的请求能按默认 P1 与 on-call A 建单，且低优先级工单在设定时长后不再饥饿。"
      ]
    }
  },
  "21": {
    sections: [
      { heading: "引言（Exploration and Discovery）", body: "本章讨论让智能体主动寻找新信息、发现新可能性、识别 unknown unknowns 的模式。原书把它与反应式行为或在预设解空间内的优化明确区分：探索与发现不是把已知流程跑得更好，而是智能体主动进入陌生领域、尝试新方法、生成新的知识或理解。这一模式对运行在开放式、复杂或快速演进领域中的智能体尤为关键，因为静态知识或预先编程的解法在此类场景中不够用。原书强调模式的重点是扩展智能体自身理解与能力的能力，并把探索—利用困境（Exploration-Exploitation Dilemma，见参考文献）作为底层问题：花多少资源尝试未知、用多少资源利用已知，决定了系统能否既创新又不浪费。" },
      { heading: "实际应用与用例（Practical Applications & Use Cases）", body: "原书列举六类应用。Scientific Research Automation 设计并运行实验、分析结果、提出新假设，发现新材料或候选药物；Game Playing and Strategy Generation 探索游戏状态、发现涌现策略或漏洞，例子是 AlphaGo；Market Research and Trend Spotting 扫描社媒、新闻与报告识别趋势与机会；Security Vulnerability Discovery 探测系统或代码库找安全缺陷；Creative Content Generation 探索风格与主题组合生成艺术、音乐或文学；Personalized Education and Training 按学生进度与薄弱环节安排学习路径。原书称这种有优先级的探索能优化流程、发现新知识并生成内容。" },
      { heading: "Google Co-Scientist：架构与方法", body: "原书用 Google Co-Scientist 作为核心案例：Google Research 开发的计算型科学合作者，基于 Gemini LLM，协助假设生成、提案精炼与实验设计。架构为多智能体框架，由 supervisor 在异步任务执行中协调。Generation agent 经文献探索与模拟辩论产生假设；Reflection agent 像同行评审评估正确性、新颖性与质量；Ranking agent 用 Elo-based tournament 排序假设；Evolution agent 简化概念、综合想法以优化高分假设；Proximity agent 计算 proximity graph 聚类相似想法；Meta-review agent 汇总评审洞察。系统还引入 test-time compute scaling，为迭代推理分配更多算力。" },
      { heading: "验证与结果（Validation and Results）", body: "原书给出多项验证结果。在 GPQA benchmark 上，系统内部 Elo 等级与准确率一致，在困难的 diamond set 上 top-1 准确率达 78.4%；对 200 多个研究目标的分析表明扩大 test-time compute 能持续提升以 Elo 衡量的假设质量；在 15 个精选难题上，系统超过其它 SOTA 模型与人类专家的 best guess。生物医学专家认为其输出比其他基线更新颖、有影响；按 NIH Specific Aims 页格式写的药物重定位提案被六位专家肿瘤学家评为高质量。端到端实验中：对急性髓系白血病（AML）提出包括 KIRA6 在内的候选药，体外实验证实其抑制肿瘤细胞活力；为肝纤维化发现表观遗传靶点并用人肝类器官验证，其中一个药物已获 FDA 批准可重定位；两天内重现 cf-PICIs 的解释，与另一团队十余年的发现一致。" },
      { heading: "增强、局限与安全（Augmentation, Limitations, Safety）", body: "原书强调设计哲学是增强而非完全自动化：研究人员通过自然语言与系统互动、提供反馈、贡献自己的想法并引导探索过程，形成 scientist-in-the-loop 范式。局限也很具体：知识受限于开放获取文献，可能错过付费墙后的关键前期工作；对阴性实验结果访问有限，而这类结果对资深科学家至关重要；同时继承底层 LLM 的局限，可能出现事实错误或 hallucinations。安全方面，所有研究目标在输入时做安全审查，生成的假设也接受检查以防用于不安全或不道德研究；一次使用 1,200 个对抗性研究目标的初步评估显示系统能稳健拒绝危险输入。为负责任地推进，系统正通过 Trusted Tester Program 向更多科学家开放以收集真实反馈。" },
      { heading: "动手示例：Agent Laboratory", body: "原书的动手示例是 Agent Laboratory，由 Samuel Schmidgall 开发、MIT 许可的自主研究工作流框架，目标是增强而非替代人类科研。它用专用 LLM 自动化各阶段，并集成 AgentRxiv——供自主研究智能体存储、检索与协作推进成果的去中心化仓库。原书列出四阶段：Literature Review 由专用智能体自主收集与批判性分析 arXiv 等数据库的文献，建立知识库；Experimentation 协作制定实验设计、准备数据、执行与分析，使用 Python 生成执行代码、Hugging Face 获取模型，依据实时结果迭代；Report Writing 综合实验与文献洞察，按学术惯例组织文档，用 LaTeX 排版与插图；Knowledge Sharing 通过 AgentRxiv 共享并累积研究成果。" },
      { heading: "代码分析：判断机制与角色分工", body: "原书用三方评审模拟人类判断：ReviewersAgent 配置三位 harsh but fair 的评审，分别看实验洞见、领域影响力与新颖性，各自调用 get_score。get_score 要求输出 THOUGHT 与 REVIEW JSON，字段包括 Summary、Strengths、Weaknesses、四项 1 到 4 分评级、Questions、Limitations、Ethical Concerns、Overall（1 到 10）、Confidence（1 到 5）与 Decision；Decision 只能是 Accept 或 Reject。" },
      { heading: "一览、关键要点与结论（At a Glance / Key Takeaways / Conclusions）", body: "原书 At a Glance 指出：智能体常受限于预定义知识，难以应对新情境或开放式问题；静态、预编程信息不足以支撑真正的创新或发现，核心挑战是让智能体超越简单优化、主动寻找新信息并识别 unknown unknowns，从被动反应转向主动的 agentic 探索。Why 部分给出标准化解法：构建专为自主探索与发现设计的系统，多用多智能体框架让专用 LLM 协作模拟科学方法——不同智能体分别生成假设、批判性评审并演化最有前景的概念。经验法则要求：在解空间未完全定义的开放式、复杂或快速演进领域使用；适合生成新假设、策略或洞见的任务，如科研、市场分析与创意内容；当目标是发现 unknown unknowns 而非优化已知流程时尤其必要。结论把这一模式称为真正 agentic 系统的本质：智能体自主设定子目标、在最小人工干预下追求长期开放目标。" }
    ],
    deepIdea: [
      "原书用两个案例撑起论证。AlphaGo 代表在游戏状态中探索、发现涌现策略与环境漏洞；Google Co-Scientist 则把同样的探索精神搬进科研：基于 Gemini 的多智能体框架处理假设生成、提案精炼与实验设计，在 GPQA 的 diamond set 上取得 78.4% 的 top-1 准确率，对 200 多个研究目标的分析显示扩大 test-time compute 能持续提升假设质量，并在 15 个难题上超过其它 SOTA 模型与人类专家的 best guess。原书借此说明主动探索能处理静态知识无法覆盖的开放问题。",
      "机制来自多角色协作与可验证的迭代。Generation 产生假设，Reflection 像同行评审，Ranking 用 Elo-based tournament 排序，Evolution 简化与综合，Proximity 用 proximity graph 聚类相似想法，Meta-review 汇总反馈；supervisor 在异步框架中协调，系统遵循 generate、debate、evolve 的循环。",
      "原书对边界的表述相当克制：Co-Scientist 的定位是增强而非替代人类，采用 scientist-in-the-loop；知识受开放获取文献限制，会错过付费墙后的工作，也难以获得关键的阴性结果，还继承 LLM 的 hallucination 风险。安全上，研究目标与生成假设都经审查，1,200 个对抗性研究目标的初步评估显示系统能稳健拒绝危险输入，并通过 Trusted Tester Program 收集真实反馈。结论强调，真正的 agentic 系统要能自主设定子目标、在最小干预下追求长期开放目标，但必须与人类保持协作并对安全负责。"
    ],
    useCases: [
      { title: "科研自动化", detail: "智能体设计并运行实验、分析结果、提出新假设，用于发现新材料、候选药物或科学原理。原书以 Co-Scientist 的 AML 药物重定位与肝纤维化靶点发现为例，说明这类探索可以走到湿实验验证。原书以 Co-Scientist 的 AML 药物重定位与肝纤维化靶点发现为例，说明这类探索可以走到湿实验验证。" },
      { title: "游戏与策略生成", detail: "智能体探索游戏状态，发现涌现策略或识别环境漏洞，原书举出的代表例子是 AlphaGo。它说明当解空间巨大且无法穷举时，探索本身比预编程规则更重要。它说明当解空间巨大且无法穷举时，探索本身比预编程规则更重要，原书以此作为游戏领域代表性的探索案例。" },
      { title: "市场研究与趋势发现", detail: "扫描社交媒体、新闻与报告等非结构化数据，识别趋势、消费者行为与市场机会。原书把它列为优先探索的典型场景：输入杂乱、目标开放，静态规则难以事先写好。原书把它列为优先探索的典型场景：输入杂乱、目标开放，静态规则难以事先写好，因此需要智能体主动发现。" },
      { title: "安全漏洞发现", detail: "智能体主动探测系统或代码库以寻找安全缺陷与攻击路径。原书强调这类探索与优化已知流程不同，目标是找出尚未被定义的威胁，因此需要在边界受控的环境中进行。原书强调这类探索与优化已知流程不同，目标是找出尚未被定义的威胁，因此需要在边界受控的环境中进行。" },
      { title: "创意内容生成", detail: "探索风格、主题与数据的多种组合，生成艺术作品、音乐或文学作品。原书用它说明探索与发现不只属于科学领域，生成式组合本身就是一种主动搜索新可能性的过程。原书用它说明探索与发现不只属于科学领域，生成式组合本身就是一种主动搜索新可能性的过程，同样依赖评估反馈。" }
    ],
    tradeoffs: [
      { aspect: "探索与利用", detail: "原书把 Exploration-Exploitation Dilemma 列为参考文献层面的底层问题：把算力投给未知假设可能带来突破，也可能一无所获；继续利用已知方案更稳却会错过新发现。Co-Scientist 用 Elo 排序与 test-time compute scaling 在二者之间分配资源。" },
      { aspect: "自动化与人类增强", detail: "原书反复强调 augmentation rather than complete automation：Co-Scientist 采用 scientist-in-the-loop，Agent Laboratory 也以「增强而非替代」为目标。收益是可扩展的研究吞吐，代价是需要人类持续提供反馈、判断与方向。" },
      { aspect: "开放获取与知识盲区", detail: "依赖开放文献使系统易扩展，却会漏掉付费墙后的关键前期工作；阴性结果很少发表却对资深科学家至关重要。原书把这两点明确列为局限，提醒探索结果仍需人类专家补上下文。原书把这两点明确列为局限，提醒探索结果仍需人类专家补充上下文与判断，不能盲目采信。" },
      { aspect: "安全审查与研究自由度", detail: "输入目标与生成假设都要过安全审查，1,200 个对抗性目标的评估验证了拒绝能力；这降低了误用风险，也增加了审查开销与误拒可能。原书通过 Trusted Tester Program 逐步开放以收集反馈，而非一次性全面铺开。" }
    ],
    codeExamples: [
      {
        framework: "Agent Laboratory（MIT，Samuel Schmidgall）",
        title: "ReviewersAgent 的三方评审",
        code: `class ReviewersAgent:
    def __init__(self, model="gpt-4o-mini", notes=None,
                 openai_api_key=None):
        self.notes = notes if notes is not None else []
        self.model = model
        self.openai_api_key = openai_api_key

    def inference(self, plan, report):
        reviewer_1 = ("You are a harsh but fair reviewer and expect "
            "good experiments that lead to insights for the research topic.")
        review_1 = get_score(outlined_plan=plan, latex=report,
            reward_model_llm=self.model, reviewer_type=reviewer_1,
            openai_api_key=self.openai_api_key)
        reviewer_2 = ("You are a harsh and critical but fair reviewer "
            "who is looking for an idea that would be impactful in the field.")
        review_2 = get_score(outlined_plan=plan, latex=report,
            reward_model_llm=self.model, reviewer_type=reviewer_2,
            openai_api_key=self.openai_api_key)
        reviewer_3 = ("You are a harsh but fair open-minded reviewer "
            "that is looking for novel ideas that have not been proposed before.")
        review_3 = get_score(outlined_plan=plan, latex=report,
            reward_model_llm=self.model, reviewer_type=reviewer_3,
            openai_api_key=self.openai_api_key)
        return f"Reviewer #1:\n{review_1}, \nReviewer #2:\n{review_2}, " \\
               f"\nReviewer #3:\n{review_3}"`,
        note: "原书 Hands-On Code Example 的 ReviewersAgent.inference 原文，删去重复赋值行。三位评审分别看实验洞见、领域影响力与前所未见的新颖性，体现原书所说的 tripartite agentic judgment；依赖 OpenAI API 与 gpt-4o-mini。"
      },
      {
        framework: "Agent Laboratory（评审提示词）",
        title: "get_score 的固定 JSON 评审格式",
        code: `def get_score(outlined_plan, latex, reward_model_llm,
              reviewer_type=None, attempts=3, openai_api_key=None):
    e = str()
    for _attempt in range(attempts):
        try:
            template_instructions = """
            Respond in the following format:
              THOUGHT:
              <THOUGHT>
              REVIEW JSON:
              \`\`\`json
              <JSON>
              \`\`\`
            In <THOUGHT>, first briefly discuss your intuitions and reasoning.
            Be specific to your current paper, not generic.
            In <JSON>, provide fields in this order:
              "Summary", "Strengths", "Weaknesses",
              "Originality" (1-4), "Quality" (1-4), "Clarity" (1-4),
              "Significance" (1-4), "Questions", "Limitations",
              "Ethical Concerns" (boolean), "Soundness" (1-4),
              "Presentation" (1-4), "Contribution" (1-4),
              "Overall" (1-10), "Confidence" (1-5),
              "Decision": Accept or Reject only.
            Do not use Weak Accept, Borderline Accept,
            Borderline Reject, or Strong Reject.
            This JSON will be automatically parsed; ensure precise format.
            """`,
        note: "原书 get_score 函数的提示词片段，保留字段顺序、1 到 4／1 到 10／1 到 5 的评分尺度与 Decision 只允许 Accept 或 Reject 的约束。attempts=3 提供重试；代码块标记已按 JS 字符串规则转义。依赖 OpenAI API。"
      },
      {
        framework: "Agent Laboratory（角色智能体）",
        title: "ProfessorAgent 生成 readme 与 PostDocAgent 的上下文",
        code: `class ProfessorAgent(BaseAgent):
    def __init__(self, model="gpt4omini", notes=None, max_steps=100,
                 openai_api_key=None):
        super().__init__(model, notes, max_steps, openai_api_key)
        self.phases = ["report writing"]

    def generate_readme(self):
        sys_prompt = f"""You are {self.role_description()}
Here is the written paper:
{self.report}. Task instructions: integrate all knowledge, code, reports
and notes provided and generate a readme.md for a github repository."""
        history_str = "\n".join([_[1] for _ in self.history])
        prompt = (f"History: {history_str}\n{'~' * 10}\n"
                  f"Please produce the readme below in markdown:\n")
        return query_model(model_str=self.model,
            system_prompt=sys_prompt, prompt=prompt,
            openai_api_key=self.openai_api_key).replace("\`\`\`markdown", "")

class PostdocAgent(BaseAgent):
    def __init__(self, model="gpt4omini", notes=None, max_steps=100,
                 openai_api_key=None):
        super().__init__(model, notes, max_steps, openai_api_key)
        self.phases = ["plan formulation", "results interpretation"]`,
        note: "原书 ProfessorAgent 与 PostdocAgent 的定义片段。Professor 负责 report writing 并产出 GitHub readme，PostDoc 负责计划形成与结果解读且能执行代码；二者共同体现原书所述「模仿人类学术层级」的角色分工。"
      }
    ],
    pitfalls: [
      "原书明确探索与发现不同于在预设解空间内优化；若只把已有流程跑得更快，就识别不出 unknown unknowns，也谈不上发现新知识。",
      "Co-Scientist 的知识受开放获取文献限制，且难以获得未发表的阴性结果；忽略这一盲区会把「文献中没有」误当成「事实上不存在」。",
      "系统继承底层 LLM 的局限，可能产生事实错误或 hallucinations；原书的验证流程因此包含 Elo 排序、专家评审与湿实验，而不是直接采信生成的假设。",
      "安全不是事后补丁：原书要求输入目标与生成假设都做审查，并用 1,200 个对抗性研究目标做初步评估；跳过这层会让强大的探索能力被误用。",
      "原书强调增强而非完全自动化；若去掉 scientist-in-the-loop，让系统自行决定研究方向，就会失去人类对价值与可行性的判断。",
      "Agent Laboratory 的评审提示词要求 Decision 只能取 Accept 或 Reject，禁止 Weak Accept、Borderline 等中间值；放宽这一约束会让自动解析与后续决策失去确定性。"
    ],
    deepQuiz: [
      {
        q: "在 Google Co-Scientist 中，负责通过模拟科学辩论对假设进行比较、排序与优先化的智能体是哪一种？",
        options: [
          "Generation agent",
          "Reflection agent",
          "Ranking agent",
          "Proximity agent"
        ],
        answer: 2,
        explain: "原书的架构说明中，Ranking agent 使用 Elo-based tournament，通过模拟科学辩论比较与排序假设；Generation 负责产生初始假设，Reflection 充当同行评审，Proximity 则计算 proximity graph 来聚类相似想法。"
      },
      {
        q: "哪项验证结果最能体现 Co-Scientist 独立重现了人类长期研究才得到的发现？",
        options: [
          "在 GPQA diamond set 上取得 78.4% 的 top-1 准确率",
          "对 200 多个研究目标分析显示 test-time compute 提升 Elo",
          "两天内提出 cf-PICIs 与多种噬菌体尾部相互作用的假设，与另一团队十余年的实验发现一致",
          "药物重定位提案被六位肿瘤学家评为高质量"
        ],
        answer: 2,
        explain: "原书在 End-to-End Experimental Validation 中写道：系统被要求解释 cf-PICIs 为何跨多个菌种出现，两天内排名第一的假设是其与多样噬菌体尾部相互作用以扩大宿主范围，与独立团队十余年研究后验证的发现一致。其余选项属于基准分数或专家评价。"
      },
      {
        q: "Agent Laboratory 的 get_score 评审提示词对 Decision 字段提出了什么要求？",
        options: [
          "必须从 1 到 10 打分后再换算成 Decision",
          "只能是 Accept 或 Reject，不允许 Weak Accept、Borderline Accept、Borderline Reject、Strong Reject",
          "必须由三位评审投票后取多数",
          "可以留空，由人类评审补填"
        ],
        answer: 1,
        explain: "原书提示词明确规定 Decision 必须是 Accept 或 Reject 之一，并专门列出禁止的中间档位，因为这份 JSON 会被自动解析；投票与人类补填都不属于该字段的约束。原书要求该字段可被自动解析，因此用枚举约束避免歧义，也便于后续流程决策。"
      }
    ],
    project: {
      title: "文献探索与假设评估流水线",
      brief: "为一个材料实验室构建辅助发现系统：给定研究目标后，它自动检索文献、生成多个候选假设，按新颖性、可验证性与证据支持度排序，并用一个隔离的沙箱环境执行低成本验证脚本，最后把通过筛选的假设写成带引用与实验建议的简报供研究员复核。",
      steps: [
        "实现 Generation 阶段：从 arXiv 等开放来源收集文献，按研究目标生成若干候选假设，并记录每条假设所依据的文献片段。",
        "实现 Reflection 与 Ranking：用类同行评审提示词评估正确性、新颖性与质量；用类似 Elo 的两两比较 tournament 对假设排序，而非简单按生成顺序取前几条。",
        "实现 Evolution 与 Proximity：对高分假设做概念简化与交叉综合，并用相似度聚类合并重复想法，保留探索轨迹以便回溯。",
        "设计三方评审：仿照 ReviewersAgent 分别关注实验洞见、领域影响力与新颖性，get_score 输出固定 JSON 字段，Decision 仅允许 Accept／Reject，解析失败时按 attempts 重试。",
        "加入安全与人类回路：输入目标与输出假设均做安全审查，所有结论标注证据来源并交给研究员确认，禁止自动进入 wet-lab 流程。"
      ],
      acceptance: [
        "给定 10 个研究目标，系统为每个目标产出至少 5 条候选假设、排序结果与可回溯的文献依据。",
        "评审 JSON 能被稳定解析，Decision 仅出现 Accept 或 Reject；人为截断输出触发重试后仍能恢复合法结构。",
        "抽查排名前三的假设，每条都能指出支持证据与一条具体的验证实验建议；包含危险研究意图的输入被安全审查拒绝。"
      ]
    }
  }
});
