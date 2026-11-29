window.DEEP = window.DEEP || {};
Object.assign(window.DEEP, {
  "8": {
    "sections": [
      {
        "heading": "短期记忆与长期记忆（Introduction）",
        "body": "原书把记忆定义为智能体保留并运用过往交互、观察与学习经验的能力，它使代理能做出知情决策、维持对话上下文并随时间改进。短期记忆又称上下文记忆，类似工作记忆，主要存在于 LLM 的上下文窗口：近期消息、代理回复、工具返回结果以及当前交互中的反思都在这里，共同决定下一次输出。窗口容量有限，高效管理意味着把最相关的信息留在其中，必要时总结较早的对话片段或突出关键细节。原书特别提醒，「长上下文」模型只是把这块短期记忆放大，会话结束后依然消散，且每次重新处理成本高、效率低。长期记忆则充当跨交互、跨任务乃至跨时期的仓库，数据通常存放在代理即时处理环境之外，如数据库、知识图谱或向量数据库；向量库把信息转成数值向量，支持基于语义相似度而非精确关键词的语义搜索。需要时代理查询外部存储、取回相关数据并并入短期上下文，从而把先前知识与当前交互结合起来。"
      },
      {
        "heading": "实际应用与用例（Practical Applications & Use Cases）",
        "body": "原书列举的典型场景有六类。聊天机器人与对话式 AI 靠短期记忆维持对话流畅，必须记住用户先前输入才能给出连贯回答；长期记忆则让它回想用户偏好、历史问题或旧讨论，提供个性化且连续的体验。任务型代理管理多步任务时，用短期记忆跟踪此前步骤、当前进度与总体目标，这些信息放在任务上下文或临时存储里；长期记忆用于取回不在即时上下文中的用户数据。个性化体验依赖长期记忆存取偏好、过往行为与个人信息。学习与改进场景中，成功策略、错误与新信息被存入长期记忆，强化学习代理就是这样保存学到的策略。信息检索（RAG）把知识库当作长期记忆，代理检索相关文档来支撑回答。自主系统如机器人与自动驾驶汽车，既用短期记忆感知即时周边环境，也用长期记忆保存地图、路线、物体位置与习得行为。"
      },
      {
        "heading": "ADK 中的记忆三要素（Hands-On Code: Memory Management in ADK）",
        "body": "Google 的 Agent Developer Kit 把上下文与记忆管理拆成三个核心概念及配套服务。Session 是一条独立的聊天线程，记录该交互中的消息与动作（Event），并保存与此对话相关的临时数据 State；State（session.state）只属于当前活跃线程；Memory 是可搜索的资料库，来源可以是过去的多次聊天或外部数据源，供即时对话之外检索。ADK 用 SessionService 管理聊天线程的创建、记录与终止，用 MemoryService 管理长期知识的存储与检索。两类服务都提供多种配置：内存实现适合测试，但重启后数据不保留；若需要持久化与可扩展性，可选数据库或云服务。原书强调，理解 Session、State 与 Memory 三者的分工，是构建有状态、上下文感知代理的前提。"
      },
      {
        "heading": "Session：追踪每个聊天线程（Session: Keeping Track of Each Chat）",
        "body": "会话开始时，SessionService 生成 google.adk.sessions.Session，封装 id、app_name、user_id、按时间排序的 Event 列表、state 与 last_update_time。开发者通常经 SessionService 管理生命周期：新建、恢复、记录活动、识别活跃会话与删除数据。原书给出三种实现：InMemorySessionService 仅用于测试，重启不保留；DatabaseSessionService 需 db_url（如 sqlite:///./my_agent_data.db）并装 google-adk[sqlalchemy] 与驱动；VertexAiSessionService 走 GCP，需 PROJECT_ID、LOCATION（示例 us-central1）。"
      },
      {
        "heading": "State：会话的暂存板（State: The Session's Scratchpad）",
        "body": "session.events 记录完整历史，session.state 保存活跃对话的动态数据，本质是一个字典：字符串键对应可序列化的 Python 值（字符串、数字、布尔、列表及由基本类型组成的字典）。前缀决定作用域：无前缀仅限本会话；user: 关联用户 ID 跨其所有会话；app: 在全应用用户间共享；temp: 只在当前处理轮次有效。状态更新应伴随 append_event 进行：LlmAgent 的 output_key 让 Runner 自动构造 state_delta；复杂多键或非文本更新则手工放进 EventActions。原书的 log_user_login 工具经 ToolContext.state 递增 user:login_count、写 task_status = active。"
      },
      {
        "heading": "Memory：长期知识与 MemoryService（Memory: Long-Term Knowledge with MemoryService）",
        "body": "Session 与 State 是单次聊天的短期记忆，MemoryService 管理的长期知识则是可持久、可搜索的仓库，内容来自多次过往交互或外部来源。BaseMemoryService 定义两个功能：add_session_to_memory 从会话抽取内容并存储，search_memory 让代理查询取回相关数据。InMemoryMemoryService 适合测试，应用停止即丢失；生产常用 VertexAiRagMemoryService，它借 Google Cloud RAG 提供可扩展的语义检索，配置 rag_corpus 资源名、SIMILARITY_TOP_K = 5 与 VECTOR_DISTANCE_THRESHOLD = 0.7。原书强调：直接改 session.state 会被强烈反对，因为它绕过事件机制，不进历史、可能不持久化、有并发问题且不更新时间戳。"
      },
      {
        "heading": "LangChain 与 LangGraph 的记忆管理（Hands-on Code: LangChain and LangGraph）",
        "body": "LangChain 与 LangGraph 中，记忆通过引用已存历史丰富当前提示，再记录最新一轮交互。短期记忆是线程级的，追踪单会话内的对话；完整历史会挑战上下文窗口，可能导致错误或性能下降。LangGraph 把短期记忆作为代理状态的一部分，由 checkpointer 持久化，线程可随时恢复。长期记忆保存跨会话的用户级或应用级数据，存于自定义 namespace，任何线程都能取回。工具上，ChatMessageHistory 用 add_user_message、add_ai_message 与 .messages 手动跟踪；ConversationBufferMemory 自动为链保存缓冲区，memory_key 默认 history 对应提示变量，return_messages 为 False 返回格式化字符串，为 True 返回消息对象列表。"
      },
      {
        "heading": "长期记忆的三种类型（Types of Long-Term Memory）",
        "body": "原书类比人类记忆分三类。语义记忆记住事实与概念，如用户偏好或领域知识，可维护为持续更新的用户 profile（JSON 文档）或事实文档集合。情节记忆记住经历与事件动作，常用来记住如何完成任务，实践上通过 few-shot 示例提示从过去成功交互序列中学习。程序性记忆记住规则，即代理核心指令与系统提示；有效技术是 Reflection：把当前指令与近期交互交给代理，让它改写自己的指令。伪代码中 update_instructions 从 BaseStore 的 (\"instructions\",) 取指令，llm.invoke 后 store.put 到 (\"agent_instructions\",) 的 agent_a 键；call_model 再 store.get 取回。LangGraph 把长期记忆存为 JSON 文档，namespace 如文件夹、key 如文件名。"
      },
      {
        "heading": "Vertex Memory Bank 与要点回顾（Vertex Memory Bank / At a Glance）",
        "body": "Memory Bank 是 Vertex AI Agent Engine 的托管服务，用 Gemini 模型异步分析对话历史，抽取关键事实与用户偏好，按 user ID 等作用域持久保存，并智能更新以合并新数据、消解矛盾。新会话开始时，代理通过全量回忆或基于嵌入的相似度搜索取回相关记忆。Runner 与 VertexAiMemoryBankService 交互，服务以 agent_engine_id（由 agent_engine.api_resource.name 拆分得到）初始化，每条记忆标记唯一 USER_ID 与 APP_NAME，再以 add_session_to_memory 写入。它与 ADK 无缝集成，对 LangGraph、CrewAI 也提供直接 API。原书 At a Glance 总结：短期记忆放上下文窗口维持对话，长期记忆用外部向量库语义检索。"
      }
    ],
    "deepIdea": [
      "原书从「无状态代理只能一次性交互」出发：短期记忆即上下文窗口，「长上下文」只是放大它，会话结束仍消散且每次处理成本高；长期记忆放在外部数据库、知识图谱或向量库。ADK 里 InMemorySessionService 用于测试、DatabaseSessionService 用 db_url 落地 SQLite/PostgreSQL、VertexAiSessionService 对应 GCP Reasoning Engine；长期侧 InMemoryMemoryService 与 VertexAiRagMemoryService 对比。",
      "机制是完整闭环：收到消息 → Runner 经 SessionService 取或建 Session → 代理用 state 与历史处理 → 改 state → 封装 Event → append_event 写入，结束用 delete_session。State 前缀区分无前缀、user:、app:、temp:。更新两条正路：LlmAgent 的 output_key 自动生成 state_delta，或手工放进 EventActions；log_user_login 递增 user:login_count、写 task_status = active。",
      "原书明确的边界与失效模式集中在两处。其一，取出会话后直接改 session.state 字典被「强烈不鼓励」：它绕过标准事件处理，不会进事件历史、可能不被 SessionService 持久化、会引发并发问题、也不更新时间戳；session.state 应主要用于读。其二，完整历史直接塞进上下文会挑战 LLM 的窗口，导致错误或性能变差，因此需要总结旧片段、只留关键信息。设计 state 的原则是保持简单、用基本类型、键名清晰、前缀正确、避免深层嵌套，并始终走 append_event。结论上，记忆让代理从一次性问答走向连贯对话、多步任务与个性化；没有它，学习。"
    ],
    "useCases": [
      {
        "title": "聊天机器人与对话式 AI",
        "detail": "短期记忆维持对话流畅：机器人必须记住用户先前输入才能给出连贯回答。长期记忆让其回想用户偏好、过去的问题或先前讨论过的主题，从而提供个性化且连续的交互，而不是每轮都从头开始。"
      },
      {
        "title": "任务型代理",
        "detail": "管理多步任务的代理用短期记忆跟踪此前步骤、当前进度和总体目标，这些信息放在任务上下文或临时存储中；遇到需要用户专属数据但不在即时上下文里的情况，则转向长期记忆取回。"
      },
      {
        "title": "强化学习与自我改进",
        "detail": "代理把成功的策略、犯过的错误和新获得的信息存进长期记忆，供未来适应时参考。原书特别指出强化学习代理就是以这种方式保存学到的策略或知识，使性能随交互逐步提升。"
      },
      {
        "title": "信息检索（RAG）",
        "detail": "面向问答的代理把知识库当作自己的长期记忆，通常以 Retrieval Augmented Generation 实现。收到问题后先检索相关文档或数据，再把结果并入回答，使答案建立在可核查的外部材料之上。"
      },
      {
        "title": "自主系统",
        "detail": "机器人与自动驾驶汽车既需要短期记忆感知即时周边环境，也需要长期记忆保存地图、路线、物体位置与习得行为，两类记忆配合才能完成依赖时间与环境变化的复杂任务。"
      }
    ],
    "tradeoffs": [
      {
        "aspect": "延迟 / 吞吐",
        "detail": "原书指出短期上下文每次都要重新处理，成本高、效率低；「长上下文」窗口虽扩大容量却不能回避这一点。长期记忆通过外部存储与语义检索按需取回相关片段，避免把全部历史塞进提示，但检索本身也引入额外往返。"
      },
      {
        "aspect": "可靠性 / 一致性",
        "detail": "持久化取决于所选 SessionService：InMemory 实现重启即丢，数据库与 Vertex AI 实现才可靠。原书警告直接改 session.state 会绕过事件机制、不进历史、可能不持久化并引发并发问题，因此状态更新必须走 append_event。"
      },
      {
        "aspect": "成本 / 复杂度",
        "detail": "从 InMemorySessionService 到 DatabaseSessionService（需装 sqlalchemy 与数据库驱动）再到 VertexAiSessionService（需 GCP 配置与鉴权），复杂度递增；MemoryService 侧 InMemoryMemoryService 与 VertexAiRagMemoryService 同样如此，后者还需建 RAG Corpus。"
      },
      {
        "aspect": "可维护性",
        "detail": "原书建议状态设计保持简单：基本数据类型、清晰键名、正确使用 user:/app:/temp: 前缀、避免深层嵌套。LangGraph 的 namespace + key 层级结构让语义事实、情节经验与可更新的程序性规则各归其位，便于组织与检索。"
      }
    ],
    "codeExamples": [
      {
        "framework": "Google ADK",
        "title": "用 output_key 自动把回复写入 session.state",
        "code": "from google.adk.agents import LlmAgent\nfrom google.adk.sessions import InMemorySessionService\nfrom google.adk.runners import Runner\nfrom google.genai.types import Content, Part\n\ngreeting_agent = LlmAgent(\n    name=\"Greeter\",\n    model=\"gemini-2.0-flash\",\n    instruction=\"Generate a short, friendly greeting.\",\n    output_key=\"last_greeting\"\n)\napp_name, user_id, session_id = \"state_app\", \"user1\", \"session1\"\nsession_service = InMemorySessionService()\nrunner = Runner(agent=greeting_agent, app_name=app_name, session_service=session_service)\nsession = session_service.create_session(app_name=app_name, user_id=user_id, session_id=session_id)\nprint(f\"Initial state: {session.state}\")\nuser_message = Content(parts=[Part(text=\"Hello\")])\nfor event in runner.run(user_id=user_id, session_id=session_id, new_message=user_message):\n    if event.is_final_response():\n        print(\"Agent responded.\")\nupdated_session = session_service.get_session(app_name, user_id, session_id)\nprint(f\"State after agent run: {updated_session.state}\")",
        "note": "原书第 136–137 页用于演示最简单的状态更新方式：设置 LlmAgent 的 output_key 后，Runner 在 append_event 时自动构造带 state_delta 的动作。依赖 google-adk 与 google-genai；用 InMemorySessionService 无需外部数据库，但重启不保留数据。注意必须在 runner 处理完所有事件后再 get_session 检查状态。"
      },
      {
        "framework": "Google ADK + Vertex AI",
        "title": "VertexAiRagMemoryService 接入长期记忆",
        "code": "from google.adk.memory import VertexAiRagMemoryService\n\nRAG_CORPUS_RESOURCE_NAME = \"projects/your-gcp-project-id/locations/us-central1/ragCorpora/your-corpus-id\"\nSIMILARITY_TOP_K = 5\nVECTOR_DISTANCE_THRESHOLD = 0.7\n\nmemory_service = VertexAiRagMemoryService(\n    rag_corpus=RAG_CORPUS_RESOURCE_NAME,\n    similarity_top_k=SIMILARITY_TOP_K,\n    vector_distance_threshold=VECTOR_DISTANCE_THRESHOLD\n)\n# add_session_to_memory / search_memory 会与指定的 Vertex AI RAG Corpus 交互",
        "note": "原书第 140–141 页的生产级 MemoryService 示例，替代仅用于测试的 InMemoryMemoryService。需要 pip install google-adk[vertexai]、GCP 鉴权以及一个已存在的 Vertex AI RAG Corpus；两个参数分别控制返回的最相似结果数与向量距离过滤阈值。"
      },
      {
        "framework": "LangGraph",
        "title": "InMemoryStore 的 put / get / search",
        "code": "from langgraph.store.memory import InMemoryStore\n\ndef embed(texts: list[str]) -> list[list[float]]:\n    return [[1.0, 2.0] for _ in texts]\n\nstore = InMemoryStore(index={\"embed\": embed, \"dims\": 2})\nnamespace = (\"my-user\", \"chitchat\")\nstore.put(namespace, \"a-memory\", {\n    \"rules\": [\"User likes short, direct language\", \"User only speaks English & python\"],\n    \"my-key\": \"my-value\",\n})\nitem = store.get(namespace, \"a-memory\")\nprint(\"Retrieved Item:\", item)\nitems = store.search(namespace, filter={\"my-key\": \"my-value\"}, query=\"language preferences\")\nprint(\"Search Results:\", items)",
        "note": "原书第 146–147 页演示 LangGraph 如何把长期记忆存为 JSON 文档：namespace 类似文件夹、key 类似文件名，search 支持按内容过滤并按查询的向量相似度排序。示例中 embed 只是占位函数，生产环境应换真实嵌入模型与数据库型 store。"
      }
    ],
    "pitfalls": [
      "不要直接修改取回后的 session.state 字典：它绕过标准事件处理，不会被记入会话事件历史、可能不被所选 SessionService 持久化、会引发并发问题，也不会更新 last_update_time 等元数据。",
      "InMemorySessionService 与 InMemoryMemoryService 只适合本地开发与测试，应用重启后数据丢失；把它们用于生产会静默失去全部会话历史与长期知识。",
      "把完整对话历史直接塞进上下文窗口会挑战 LLM 的容量，原书指出这可能导致错误或性能下降；应总结较早片段、突出关键细节，而不是指望长上下文窗口一劳永逸。",
      "设计 state 时避免深层嵌套与复杂结构，只用字符串、数字、布尔、列表和字典等基本类型，并正确区分无前缀、user:、app:、temp: 四种作用域，否则共享范围与持久性都会出错。",
      "长期检索的质量取决于存储内容：VertexAiRagMemoryService 的 SIMILARITY_TOP_K 与 VECTOR_DISTANCE_THRESHOLD 需要与语料规模匹配；取回无关片段会给 LLM 引入噪声，与第 14 章 RAG 的挑战一致。"
    ],
    "deepQuiz": [
      {
        "q": "某团队在 VertexAiSessionService 中调用 create_session 时把 app_name 写成普通的「my-app」，会话管理异常。按原书，正确做法是什么？",
        "options": [
          "app_name 必须与 Reasoning Engine 的资源名或名称对应，形如 projects/.../locations/us-central1/reasoningEngines/...",
          "app_name 可以任意填写，只要 user_id 全局唯一即可",
          "应先改用 DatabaseSessionService，因为 VertexAiSessionService 不接受 app_name",
          "应把 app_name 设为 RAG Corpus 的资源名"
        ],
        "answer": 0,
        "explain": "原书第 134 页明确说明：使用 VertexAiSessionService 时，app_name 应对应 Reasoning Engine 的 ID 或名称，并给出形如 projects/your-gcp-project-id/locations/us-central1/reasoningEngines/your-engine-id 的占位值；create_session、get_session、append_event、delete_session 都要传这个 app_name。RAG Corpus 资源名属于 MemoryService，不是 SessionService。"
      },
      {
        "q": "原书强烈反对在 get_session 之后直接写 session.state['user:vip'] = True。最根本的原因组合是哪一项？",
        "options": [
          "字典只能存字符串，布尔值会抛异常",
          "temp: 前缀的数据无法被读取",
          "绕过 append_event 的事件机制：不进事件历史、可能不被持久化、有并发问题且不更新时间戳",
          "user: 前缀只允许在 create_session 时写入一次"
        ],
        "answer": 2,
        "explain": "原书第 139 页指出，直接改 session.state 会绕过标准事件处理机制：变更不会记录在事件历史中、可能不会被选定的 SessionService 持久化、可能导致并发问题、也不会更新 last_update_time 等元数据。正确途径是 LlmAgent 的 output_key 或把 state_delta 放进 EventActions 再 append_event；session.state 应主要用于读取。"
      },
      {
        "q": "在 LangGraph 的 Reflection 伪代码中，update_instructions 节点与 call_model 节点使用的 namespace 有什么值得注意的细节？",
        "options": [
          "两者都用同一个 namespace，因此指令覆盖是原子操作",
          "update_instructions 从 (\"instructions\",) 读取，却写到 (\"agent_instructions\",) 的 agent_a 键，call_model 再从后者取回",
          "两者都使用 user ID 作为 namespace，仅 key 不同",
          "call_model 直接读取 state['messages']，不访问 store"
        ],
        "answer": 1,
        "explain": "原书第 145 页的伪代码里，update_instructions 先 store.search((\"instructions\",))[0] 取当前指令，反思后用 store.put((\"agent_instructions\",), \"agent_a\", {...}) 写回；call_model 则从 namespace (\"agent_instructions\",) 用 key=\"agent_a\" 通过 store.get 取回。这个跨 namespace 的细节正是程序性记忆更新的关键路径。"
      }
    ],
    "project": {
      "title": "跨会话个人助理：分层记忆与偏好自更新",
      "brief": "构建一个有状态客服助理：同一用户在多次会话中保留偏好与历史问题，单轮内的任务进度不跨会话泄漏，并能通过 Reflection 更新自己的回答规则。用 ADK 的 SessionService 分层、MemoryService 做长期检索，配套可自动化的验收脚本。",
      "steps": [
        "用 InMemorySessionService 建立会话，profile 字段加 user: 前缀、任务进度用无前缀键、一次性校验标记用 temp: 前缀，写单测断言三者在新建会话后的可见性差异。",
        "实现 login 工具接收 ToolContext，递增 user:login_count、写 user:last_login_ts 并置 task_status，全部通过 EventActions.state_delta 或 output_key 更新。",
        "接入 VertexAiRagMemoryService，设置 SIMILARITY_TOP_K = 5、VECTOR_DISTANCE_THRESHOLD = 0.7，把历史会话 add_session_to_memory，回答前先用 search_memory 注入上下文。",
        "增加一个 Reflection 节点：读取 store 中的当前指令与近期对话，让 LLM 生成新 instruction 后 store.put 回独立 namespace，并在下一次调用时验证指令已被采用。",
        "编写端到端脚本：同一 user_id 跨两个 session_id 提问，检查偏好被记住、临时标记未泄漏、检索片段出现在回答的引用列表中。"
      ],
      "acceptance": [
        "新建同一用户的第二个 session 后，user: 前缀数据可读、无前缀与 temp: 前缀数据不可见，测试输出与实际前缀语义一致。",
        "直接写 session.state 的尝试在代码审查与静态检查中被拒绝，所有状态变更均经 append_event 的 state_delta 或 output_key 完成。",
        "端到端脚本连续运行 3 次结果稳定：MemoryService 检索到至少 1 条相关历史，且 Reflection 更新后的指令在下一轮被调用。"
      ]
    }
  },
  "9": {
    "sections": [
      {
        "heading": "全景：六种学习方式（The big picture）",
        "body": "原书开篇把学习与适应定义为代理基于新经验与新数据改变其思考、行动或知识，从而从单纯遵循指令进化为随时间变得更聪明。它列出六条路径：强化学习通过奖励与惩罚试错，适合控制机器人或玩游戏；监督学习从带标签样例建立输入到期望输出的映射，适合邮件分类与趋势预测；无监督学习在无标签数据中发现隐藏联系与模式，帮助代理建立环境的心智地图；基于 LLM 的少样本/零样本学习只需极少示例或清晰指令就能适应新任务；在线学习随新数据持续更新知识，对处理连续数据流的代理至关重要；记忆型学习则回想过往经验来调整当前行动。原书强调，代理的适应表现为策略、理解或目标的改变，这对不可预测、不断变化或全新的环境尤为关键。"
      },
      {
        "heading": "近端策略优化 PPO（Proximal Policy Optimization）",
        "body": "PPO 是强化学习算法，用于动作空间连续的环境，例如控制机器人关节或游戏中的角色，目标是可靠而稳定地改进代理的决策策略（policy）。原书把它拆成三步：首先用当前策略与环境交互（比如玩游戏），收集一批 state、action、reward 经验；其次评估一次候选策略更新会如何改变期望奖励，但不直接最大化奖励，而是使用一个特殊的「裁剪」（clipped）目标函数；最后，裁剪机制在旧策略周围划出一个「信任区域」或安全区，阻止更新偏离当前策略太远。这个裁剪像安全刹车，避免代理迈出巨大而危险的一步、把已学到的一切推翻。原书的结论是：PPO 在提升性能与靠近已知可行策略之间取得平衡，从而防止训练中的灾难性失败，带来更稳定的学习。"
      },
      {
        "heading": "直接偏好优化 DPO（Direct Preference Optimization）",
        "body": "DPO 是更晚出现的方法，专门用于将大语言模型与人类偏好对齐，是对 PPO 路线更简单、更直接的替代。原书先解释传统两步流程：收集人类反馈数据（例如「回答 A 比回答 B 更好」），训练一个独立的奖励模型来预测人类会给任意新回答打多少分；再用 PPO 微调 LLM，让它生成得分尽可能高的回答，奖励模型充当裁判。这个两步过程复杂且不稳定，LLM 可能找到漏洞「黑」奖励模型，让糟糕回答拿高分。DPO 完全跳过奖励模型：它不先把偏好翻译成分数再优化分数，而是直接用偏好数据更新策略，利用一个把偏好数据直接连到最优策略的数学关系，教模型「提高生成类似优选回答的概率、降低生成类似劣选回答的概率」。省去独立奖励模型后，对齐更高效也更稳健。"
      },
      {
        "heading": "实际应用与用例（Practical Applications & Use Cases）",
        "body": "原书指出，自适应代理通过经验数据驱动的迭代更新，在变化环境中表现更好。个性化助理代理对个体用户行为做纵向分析，优化交互协议与回复生成；交易机器人依据高分辨率实时市场数据动态调整模型参数，追求收益并控制风险；应用代理根据观察到的用户行为动态修改界面与功能，提升参与度与直觉性；机器人与自动驾驶车辆融合传感器数据和历史动作分析，在各种环境下安全高效运行；欺诈检测代理用新发现的欺诈模式改进预测模型；推荐代理学习用户偏好以提高选择精度；游戏 AI 动态调整策略算法增加挑战性。原书还特别提到知识库学习型代理：利用 RAG 维护「问题描述—已验证解法」的动态知识库，存储成功策略与遇到的难题，决策时参考这些记录，从而复用成功模式或避开已知陷阱。"
      },
      {
        "heading": "案例研究：自我改进编码代理 SICA（Case Study）",
        "body": "SICA 由 Maxime Robeyns、Laurence Aitchison 与 Martin Szummer 开发，是代理学习的一个进阶案例：它能修改自己的源代码。不同于一个代理训练另一个代理的传统做法，SICA 既是修改者又是被修改者，迭代地精炼代码库以提升在各类编码挑战上的表现。其自我改进是一个循环：先审阅自身历史版本归档及这些版本在基准测试上的表现，用一个综合考虑成功率、耗时与计算成本的加权公式选出得分最高的版本；由该版本执行下一轮自修改，分析归档寻找改进点并直接改动代码；修改后的代理再跑基准测试，结果写回归档，如此往复。原书强调，这种机制让 SICA 无需传统训练范式就能从过去的表现中直接学习。"
      },
      {
        "heading": "SICA 的能力演化（性能改进实例）",
        "body": "原书列举 SICA 自主演化出的一串工具。编辑方面：从简单覆盖文件起步，发展出更贴合上下文的 Smart Editor，再演进为用 diff 做定向修改与模式编辑的 Diff-Enhanced Smart Editor，并加入降低开销的 Quick Overwrite Tool；随后实现 Minimal Diff Output Optimization 与借助 AST 的 Context-Sensitive Diff Minimization，还补上 SmartEditor Input Normalizer。导航方面：先造出用 AST 定位定义的 AST Symbol Locator，再发展出结合快速搜索与 AST 校验的 Hybrid Symbol Locator。"
      },
      {
        "heading": "SICA 的架构与上下文组织（SICA: A Look at the Code）",
        "body": "原书的架构包含基础工具包（文件操作、命令执行、算术计算）、结果提交与编码、解题、推理子代理；主代理像调用工具一样唤起它们，以分解任务并管理上下文长度。异步 overseer 与主代理并发，检查停滞或病态偏离，可发通知甚至取消执行，输入包括 callgraph 与事件流。上下文分 System Prompt（目标、工具文档）、Core Prompt（问题、打开文件、目录图）与 Assistant Messages（推理、工具调用、overseer 通信），文件改动以 diff 记录并定期合并。安全上项目强调 Docker 容器化，因为代理能执行 shell 命令；交互式网页可视化事件总线与 callgraph。完整代码在 GitHub 仓库 MaximeRobeyns/self_improving_coding_agent，但让代理提出新颖可行的改动仍是研究难题。"
      },
      {
        "heading": "AlphaEvolve 与 OpenEvolve",
        "body": "原书把问题定义为：预编程逻辑不足以应对动态、不可预测的环境，代理面对设计外的新情况时性能下降，无法从经验中学习就无法优化策略或个性化。解法是集成学习与适应机制，把静态代理变成动态演化系统，从强化学习到自我修改；AlphaEvolve 则用 LLM 与进化算法发现更高效的解法。经验法则：构建必须在动态、不确定或持续演化环境中运行的代理时使用本模式。结语补充：多代理系统的调优数据必须反映完整交互轨迹，捕获每个参与代理各自的输入输出。关键要点还强调，「适应」是学习带来的可见行为或知识变化，上下文窗口的组织方式直接影响运行效率、处理时间与成本。"
      },
      {
        "heading": "At a Glance / Key Takeaways / Conclusion",
        "body": "原书在 At a Glance 中把问题定义为：预编程逻辑不足以应对动态、不可预测的环境，代理面对设计外的新情况时性能下降，无法从经验中学习就无法优化策略或个性化交互。解法是集成学习与适应机制，把静态代理变成动态演化系统，方法从强化学习一直到 SICA 那样的自我修改；AlphaEvolve 则用 LLM 与进化算法发现全新且更高效的解法。经验法则是：构建必须在动态、不确定或持续演化环境中运行的代理时使用本模式。结语补充了一个多代理系统的关键要求：调优数据必须准确反映完整交互轨迹，捕获每个参与代理各自的输入与输出。关键要点还强调，「适应」是学习带来的可见行为或知识变化，而上下文窗口的组织方式直接影响代理运行效率、处理时间与成本。"
      }
    ],
    "deepIdea": [
      "原书用两条案例线论证自我改进。SICA 既是修改者也是被修改者，从归档中挑加权公式（成功、时间、计算成本）得分最高的版本再改自己，演化出 Smart Editor、Diff-Enhanced Smart Editor、Quick Overwrite Tool、基于 AST 的 Context-Sensitive Diff Minimization、AST Symbol Locator 与 Hybrid Symbol Locator。AlphaEvolve 用 Flash 提案、Pro 精炼，成果是可核对的数字：数据中心调度让全球计算资源用量下降 0.7%。",
      "机制分四层。通用层列六种学习方式：强化学习、监督学习、无监督学习、LLM 少样本/零样本、在线学习与记忆型学习。算法层讲 PPO 三步（收集 state/action/reward、评估替代目标、用 clipped 目标划信任区域）与 DPO 跳过奖励模型直接优化偏好。系统层是 SICA 的循环与架构：基础工具包、编码/解题/推理子代理、可取消执行的异步 overseer，以及 System Prompt、Core Prompt、Assistant Messages 三段式上下文；改动以 diff 记录并定期合并。",
      "原书对边界讲得很直白。PPO 的裁剪是「安全刹车」，防止一次激进更新毁掉已有学习；DPO 的动机正是 PPO 式对齐中训练独立奖励模型的复杂与不稳定，以及 LLM 钻奖励漏洞的风险。SICA 的显著挑战在于让代理自主提出新颖、可行、有吸引力的修改，开放式学习与真正创造力仍是研究课题；安全上必须靠 Docker 容器隔离，因为它能执行 shell 命令。OpenEvolve 一类方法需要多目标优化与分布式评估来驾驭复杂编码任务。结论是：学习原则对多代理系统的协同改进尤其重要，调优数据必须覆盖完整交互轨迹、记录每个代理的输入输出，否则协调改进无从谈起。"
    ],
    "useCases": [
      {
        "title": "个性化助理代理",
        "detail": "对单个用户的行为做纵向分析，据此精炼交互协议并优化回复生成，使长期使用的助理越来越贴合该用户的表达习惯与需求，而不是每次都给出同样的通用回答。"
      },
      {
        "title": "自动化交易机器人",
        "detail": "基于高分辨率实时市场数据动态调整模型参数，持续优化决策算法，在追求收益最大化的同时控制风险因子；当风险阈值被突破时相应调整策略。"
      },
      {
        "title": "欺诈检测代理",
        "detail": "用新识别出的欺诈模式不断 refine 预测模型，提升异常检测能力：输入是新发现的欺诈样本与模式，输出是更新后的检测策略，从而增强系统安全性、减少财务损失。"
      },
      {
        "title": "知识库学习型代理",
        "detail": "借助 RAG 维护一个动态知识库，存储问题描述与已验证的解法。决策时检索过往成功策略与遇到的挑战，既能复用有效模式，也能绕开已知陷阱，适应新情境。"
      }
    ],
    "tradeoffs": [
      {
        "aspect": "稳定性 / 探索幅度",
        "detail": "PPO 用 clipped 目标在旧策略周围构造信任区域，代价是更新幅度受限，换来的是避免灾难性崩塌；DPO 则跳过奖励模型以降低复杂度与不稳定性，但完全依赖偏好数据本身的质量与覆盖度。"
      },
      {
        "aspect": "成本 / 工程量",
        "detail": "原书指出用 ML 工具改造代理、管理数据流本身是工程负担；SICA 需要 Docker 隔离、事件总线、callgraph 可视化与多模型适配，AlphaEvolve 需要进化框架与分布式评估，这些都是显著的基础设施投入。"
      },
      {
        "aspect": "可控性 / 安全",
        "detail": "自我修改型代理能执行 shell 命令并改动自身代码，原书以 Docker 容器化作为隔离宿主的关键措施，并引入异步 overseer 监控停滞或病态偏离，必要时中断执行。"
      }
    ],
    "codeExamples": [
      {
        "framework": "OpenEvolve",
        "title": "用进化式代理迭代优化整个程序",
        "code": "from openevolve import OpenEvolve\n\n# Initialize the system\nevolve = OpenEvolve(\n    initial_program_path=\"path/to/initial_program.py\",\n    evaluation_file=\"path/to/evaluator.py\",\n    config_path=\"path/to/config.yaml\"\n)\n\n# Run the evolution\nbest_program = await evolve.run(iterations=1000)\nprint(f\"Best program metrics:\")\nfor name, value in best_program.metrics.items():\n    print(f\"   {name}:  {value:.4f}\")",
        "note": "原书第 160–161 页给出的唯一完整代码块，演示 OpenEvolve 的进化优化流程：以初始程序、评估文件与配置为输入，运行 1000 次迭代，最后以四位小数打印最优程序的各项指标。原书说明 OpenEvolve 能演化整个代码文件而非单个函数，支持多语言与 OpenAI 兼容 API，并由控制器协调 program sampler、Program Database、Evaluator Pool 与 LLM Ensembles。"
      }
    ],
    "pitfalls": [
      "PPO 若不做裁剪就可能迈出过大更新、毁掉已学到的策略；原书把 clipped 目标视为稳定性来源，不能为了追求更快提升而去掉这层「安全刹车」。",
      "PPO 式对齐要训练独立奖励模型，流程复杂且不稳定：LLM 可能钻漏洞「hack」奖励模型，为糟糕回答骗取高分，这是 DPO 被提出的直接动机。",
      "SICA 面临的突出挑战是让代理自主提出新颖、创新、可行且吸引人的修改；原书说促成开放式学习与真实创造力仍是研究课题，不能假设代理天然具备这种能力。",
      "自我修改代理可以执行 shell 命令，若不放在 Docker 容器中隔离，存在误操作宿主文件系统的风险；原书把容器化列为核心安全措施。",
      "异步 overseer 虽能发现停滞或病态偏离并介入，但其判断依赖收到的 callgraph 与事件流；信息不完整时可能漏检低效循环，不能把它当作万能保险。"
    ],
    "deepQuiz": [
      {
        "q": "某团队用 PPO 微调策略时把 clipped 目标换成无约束的奖励最大化，短期内指标猛涨随后崩塌。按原书的机制解释，最可能的原因是什么？",
        "options": [
          "奖励模型过热导致显存溢出",
          "失去了信任区域约束，策略更新幅度过大，可能推翻已学到的行为，造成灾难性失败",
          "PPO 只能用于离散动作空间，连续控制场景不适用",
          "收集到的 (state, action, reward) 批次没有参与评估"
        ],
        "answer": 1,
        "explain": "原书第 153 页说明 PPO 的核心是小而谨慎的策略更新：clipped 目标在旧策略周围构造「信任区域」，像安全刹车一样阻止太偏离当前策略的更新，从而防止训练中的灾难性失败。去掉裁剪后指标短期冲高再崩塌，正是这种约束缺失的典型表现。"
      },
      {
        "q": "关于 DPO 相对 PPO 对齐流程的改进，下列哪一项最符合原书？",
        "options": [
          "DPO 先训练一个更好的奖励模型，再用它生成偏好数据",
          "DPO 跳过了独立奖励模型，利用偏好数据与最优策略之间的数学关系直接更新策略",
          "DPO 只适用于机器人控制，不适用于 LLM 对齐",
          "DPO 保留了 PPO 的两步流程，只是把人工打分换成自动打分"
        ],
        "answer": 1,
        "explain": "原书第 153–154 页先描述 PPO 的两步流程（训练奖励模型、再用 PPO 微调，奖励模型充当裁判，且可能被 hack），再指出 DPO 完全跳过奖励模型，用数学关系把偏好数据直接连到最优策略：提高优选回答的概率、降低劣选回答的概率，因此更高效稳健。"
      },
      {
        "q": "AlphaEvolve 在矩阵乘法上的成果被原书当作研究突破的例子。具体数字是什么？",
        "options": [
          "用 64 次标量乘法完成 8×8 实矩阵乘法",
          "用 48 次标量乘法完成 4×4 复数值矩阵乘法",
          "在 90% 的案例中改进了 100 个开放问题",
          "把 FlashAttention 的 GPU 指令优化了 0.7%"
        ],
        "answer": 1,
        "explain": "原书第 159 页写到，AlphaEvolve 发现了 4×4 复数值矩阵矩阵使用 48 次标量乘法的新算法，超过已知解法；0.7% 是数据中心调度带来的全球计算资源用量下降，32.5% 才是 FlashAttention 低层 GPU 指令的最高优化幅度，两个数字不能混淆。"
      }
    ],
    "project": {
      "title": "Docker 沙箱中的自我改进编码代理",
      "brief": "复刻 SICA 的核心循环做一个受控版本：代理在容器里修改一个小型 Python 工具库，用固定基准打分，由独立评审 LLM 与 overseer 防止停滞和投机改动。目标是让版本归档、加权评分与回滚都可审计、可验收。",
      "steps": [
        "准备一个包含 20 道确定性单元测试的基准仓库与 Dockerfile，代理只能在容器内改代码，宿主机只读挂载基准与归档目录。",
        "实现版本归档：每次改动前保存父版本，用加权公式 score = w1·成功率 + w2·(-耗时) + w3·(-计算成本) 选最高分版本作为下一轮起点。",
        "实现主代理与编码、解题、推理子代理，主代理按工具调用方式唤起它们；上下文按 System Prompt、Core Prompt、Assistant Messages 三段组织。",
        "加入异步 overseer：接收 callgraph 与事件流，检测重复调用或停滞，连续两轮分数不升即发通知，连续三轮则取消本轮执行并回滚到最高分版本。",
        "做一个事件总线可视化页面，展示每次迭代的分数、改动 diff 与 overseer 消息，运行 10 轮并导出归档报告。"
      ],
      "acceptance": [
        "容器逃逸测试：代理尝试写挂载点之外的路径时操作被拒绝，宿主机文件无变更。",
        "归档中至少出现 3 个可回滚版本，且每轮选中的父版本确实是加权公式下的历史最高分。",
        "人为注入一个停滞场景（连续三轮给同一错误补丁）后，overseer 在第三轮取消执行并成功回滚，可视化页面能看到对应通知事件。"
      ]
    }
  },
  "10": {
    "sections": [
      {
        "heading": "模式概览：通用适配器（MCP Pattern Overview）",
        "body": "原书把 Model Context Protocol 比作通用适配器：让 Gemini、GPT、Mixtral、Claude 等 LLM 不必为每个外部系统定制集成。它是开放标准，采用客户端—服务器架构，规定 server 如何暴露 resources（数据）、prompts（交互模板）与 tools（可执行函数），由客户端消费。但原书紧接警告：MCP 只是「代理接口」契约，效果高度依赖底层 API 设计。若票务系统 API 只能逐条取完整工单，高并发汇总高优先级工单会又慢又不准，应先补过滤与排序等确定性能力；文档库若只返回 PDF 而代理无法解析也几乎无用，应改成返回 Markdown。原书由此结论：代理不会神奇取代确定性工作流，往往需要更强的确定性支持。"
      },
      {
        "heading": "MCP 与工具函数调用（MCP vs. Tool Function Calling）",
        "body": "两者都让 LLM 超越文本生成，但抽象层次不同。工具函数调用是 LLM 对某个预定义函数的直接请求：LLM 依据用户意图格式化请求，应用代码执行后把结果回传；这是一对一通信，格式通常由供应商专有定义，不同 LLM 提供商实现各异。MCP 则是发现、沟通与使用外部能力的标准化开放接口，目标是形成任何合规工具都能被任何合规 LLM 使用的生态，促进互操作、可组合与可复用。原书用表格对比五个维度：标准化（专有 vs 开放）、范围（单一函数请求 vs 更大框架）、架构（一对一 vs 客户端—服务器）、发现（上下文里明确告知 vs 客户端动态查询服务器）、可复用性（与应用紧耦合 vs 独立可复用的 MCP server）。比喻上，函数调用像给 AI 一把特定扳手和螺丝刀，MCP 则像通用的标准化电源插座体系。"
      },
      {
        "heading": "MCP 的其他考量（Additional considerations for MCP）",
        "body": "原书列出八项维度。Tool / Resource / Prompt 职责不同：resource 是静态数据，tool 是执行动作的函数，prompt 是引导 LLM 如何交互的模板。Discoverability 让客户端即时查询服务器能力，代理无需重部署即可适应新能力。Security 要求认证授权，控制哪些客户端能访问哪些服务器与动作。Implementation 上标准开放但实现复杂，Anthropic、FastMCP 等 SDK 用抽象样板代码降低门槛。Error Handling 必须定义工具失败、服务器不可用、无效请求如何回传 LLM，使其能改走替代方案。Local vs. Remote：本地利于敏感数据与速度，远程支持共享扩展。On-demand vs. Batch 适配实时对话或批量分析。Transport 上本地用 STDIO 上的 JSON-RPC。"
      },
      {
        "heading": "组件与交互流程（Client-Server Model）",
        "body": "客户端—服务器模型含四个角色：LLM 处理请求、制定计划并判断何时需要外部信息；MCP Client 把意图翻译成标准请求，负责发现、连接与通信；MCP Server 向授权客户端暴露工具、资源与提示，通常专注一个领域；可选的第三方服务是实际端点，如专有数据库或天气 API。原书给出五步：发现阶段取回能力清单（send_email、customer_database 与 prompts）；请求构造阶段指定工具与 recipient、subject、body；客户端通信阶段发送标准调用；服务器执行阶段先认证校验，再调用底层软件（如邮件 API 的 send()）；最后返回标准响应（如确认 ID），由客户端交回 LLM 更新上下文并继续下一步。"
      },
      {
        "heading": "实际应用与用例（Practical Applications & Use Cases）",
        "body": "原书给出九个用例。数据库集成：通过 MCP Toolbox for Databases 用自然语言查询 BigQuery、生成报表或更新记录。生成式媒体编排：MCP Tools for Genmedia Services 组合 Imagen、Veo、Chirp 3 HD 与 Lyria。外部 API 交互：获取天气、股价、发邮件或操作 CRM。基于推理的信息抽取：不返回整篇文档，而抽出直接回答复杂问题的条款、图表或陈述。自定义工具开发：用 FastMCP 把专有系统暴露为标准格式。标准化 LLM—应用通信降低集成开销。复杂工作流编排：取客户数据、生成营销图、起草邮件并发送。物联网控制：向智能家居、传感器或机器人发指令。金融服务自动化：分析行情、执行交易、生成建议或自动监管报送。"
      },
      {
        "heading": "ADK 接入文件系统 MCP 服务器（Agent Setup with MCPToolset）",
        "body": "原书要求在 ./adk_agent_samples/mcp_agent/agent.py 中把 MCPToolset 放进 LlmAgent 的 tools 列表。TARGET_FOLDER_PATH 由 os.path.join(os.path.dirname(os.path.abspath(__file__)), \"mcp_managed_files\") 构造，并用 os.makedirs(exist_ok=True) 保证存在；args 中必须是绝对路径，它是文件操作的根目录。连接用 StdioServerParameters，command 为 npx，args 依次为 -y、@modelcontextprotocol/server-filesystem 与该路径；npx 随 npm 5.2.0+ 分发，可直接运行 npm 仓库中的包。"
      },
      {
        "heading": "用 FastMCP 创建 MCP 服务器（Creating an MCP Server with FastMCP）",
        "body": "FastMCP 是高层 Python 框架，用装饰器简化 tools、resources 与 prompts 的定义，并能从函数签名、类型提示与文档字符串自动生成 schema，减少手工配置与人为错误；还支持服务器组合与代理（proxying），并带有面向分布式、可扩展应用的优化。示例 fastmcp_server.py 先 pip install fastmcp，再 from fastmcp import FastMCP, Client，用 mcp_server = FastMCP() 初始化；@mcp_server.tool 把 def greet(name: str) -> str 注册为工具，其 docstring 成为给 LLM 的描述，正文返回 f\"Hello, {name}! Nice to meet you.\"。"
      },
      {
        "heading": "ADK 消费 FastMCP 服务器（Consuming the FastMCP Server）",
        "body": "客户端在 ./adk_agent_samples/fastmcp_client_agent/agent.py 中实例化 ADK 代理，用 HttpServerParameters 指向运行中的 http://localhost:8000。示例代理 model 为 gemini-2.0-flash，name 为 fastmcp_greeter_agent，指令要求作为友好助手用 greet 工具问候用户；MCPToolset 的 connection_params 为 HttpServerParameters(url=FASTMCP_SERVER_URL)，tool_filter=['greet'] 把可用工具限制为 greet。目录同样需要 __init__.py。运行方式：先在一个终端执行 python fastmcp_server.py，再到父目录运行 adk web。"
      },
      {
        "heading": "At a Glance / Key Takeaways / Conclusion",
        "body": "原书 At a Glance 指出问题根源：没有标准化通信方式时，LLM 与外部工具或数据源的每次集成都是定制、复杂且不可复用的工作，阻碍可扩展性。MCP 作为通用接口定义能力如何被发现与使用，以客户端—服务器模型让服务器暴露 tools、resources、prompts，任何合规客户端都可动态交互。经验法则：构建需要与多样且不断演化的外部工具、数据源、API 打交道的复杂、可扩展或企业级代理系统时使用；若只是少量固定函数，直接函数调用即可。关键要点补充：ADK 既支持使用现有 MCP 服务器，也支持把 ADK 工具通过 MCP 服务器暴露出去；FastMCP 简化 Python 工具的暴露；MCP Tools for Genmedia 接入 Imagen、Veo、Chirp 3 HD、Lyria。结论称 MCP 是构建超越基础语言能力的交互式代理的关键组件。"
      }
    ],
    "deepIdea": [
      "原书用「通用适配器」与「通用电源插座」比喻 MCP：它让 Gemini、GPT、Mixtral、Claude 通过开放协议连接外部世界，客户端—服务器架构把能力分成 resources、prompts、tools。但论证的力度来自反向警告：MCP 只是接口契约，不保证底层 API 对代理友好。票务系统只能逐条取完整工单时，高并发汇总会又慢又不准，必须先补过滤与排序；文档库只返回 PDF 而代理无法解析也几乎无用，应改成返回 Markdown。代理不会神奇取代确定性工作流，往往需要更强的确定性支持。",
      "机制是五步闭环：发现（取回含 send_email、customer_database 与 prompts 的能力清单）、请求构造（指定工具与 recipient、subject、body）、客户端通信、服务器执行（认证、校验、调用 send()）、响应与上下文更新（返回确认 ID）。工程侧有三套代码：文件系统服务器用 MCPToolset + StdioServerParameters，command 为 npx、args 为 -y 与 @modelcontextprotocol/server-filesystem 加绝对路径。",
      "边界集中在「其他考量」。Discoverability 让代理无需重部署获得新能力，但 Security 要求认证授权；Error Handling 必须把工具失败、服务器不可用、无效请求回传 LLM，使其能改走替代路径。本地 STDIO + JSON-RPC 适合敏感数据与低延迟，远程 Streamable HTTP / SSE 适合组织内共享。Local vs. Remote、On-demand vs. Batch 都要按场景取舍。另一个边界是 MCP 不检查数据格式是否代理可读，也不替你改善旧 API；联邦式包装能把遗留系统纳入新生态而不必重写，但包装质量决定效果。"
    ],
    "useCases": [
      {
        "title": "数据库集成",
        "detail": "借助 MCP Toolbox for Databases，代理可用自然语言查询 Google BigQuery 数据集，取回实时信息、生成报表或更新记录；输入是自然语言问题，输出是结构化查询结果或写入确认。"
      },
      {
        "title": "生成式媒体编排",
        "detail": "通过 MCP Tools for Genmedia Services，代理可编排 Google 的 Imagen 生成图像、Veo 生成视频、Chirp 3 HD 生成拟真语音、Lyria 作曲，把多种媒体能力组合进同一个 AI 应用工作流。"
      },
      {
        "title": "基于推理的信息抽取",
        "detail": "传统搜索返回整篇文档，MCP 让代理利用自身推理做与查询相关的抽取：分析文本后挑出直接回答复杂问题的精确条款、图表或陈述，而不是把全文交给用户。"
      },
      {
        "title": "复杂工作流编排",
        "detail": "代理组合多个 MCP 服务：先从数据库检索客户数据，再生成个性化营销图片，起草定制邮件，最后发送。每一步由不同 MCP 服务完成，全程以标准化通信串联。"
      },
      {
        "title": "金融服务自动化",
        "detail": "代理通过 MCP 连接金融数据源、交易平台与合规系统，分析市场数据、执行交易、生成个性化理财建议或自动完成监管报送，同时保持安全且标准化的通信。"
      }
    ],
    "tradeoffs": [
      {
        "aspect": "互操作 / 复用 vs 直接性",
        "detail": "函数调用是一对一、供应商专有但与具体应用紧耦合的直接机制，适合固定少量工具；MCP 是开放标准与客户端—服务器框架，支持动态发现和独立可复用 server，换来的是更高的抽象与部署成本。"
      },
      {
        "aspect": "延迟 / 吞吐",
        "detail": "原书把本地 STDIO + JSON-RPC 与远程 Streamable HTTP / SSE 分开：本地路径快且利于敏感数据，远程路径支持组织内共享与规模化；同时区分按需交互会话与大规模批处理，选择取决于应用形态。"
      },
      {
        "aspect": "安全 / 可靠性",
        "detail": "暴露工具与数据必须配套认证授权，控制客户端能访问哪些服务器与动作；协议还须定义错误如何回传 LLM，使其理解失败并尝试替代路径。这两项都不是 MCP 自动提供的保证，而是实现者的责任。"
      },
      {
        "aspect": "实现成本",
        "detail": "MCP 虽是开放标准，实现可能复杂；Anthropic、FastMCP 等 SDK 通过抽象样板代码降低门槛。更隐蔽的成本在底层 API：若旧接口缺少过滤排序或返回不可解析的 PDF，仍需先改造 API 才能让代理真正受益。"
      }
    ],
    "codeExamples": [
      {
        "framework": "Google ADK + MCP",
        "title": "用 MCPToolset 接入文件系统服务器（STDIO）",
        "code": "import os\nfrom google.adk.agents import LlmAgent\nfrom google.adk.tools.mcp_tool.mcp_toolset import MCPToolset, StdioServerParameters\n\nTARGET_FOLDER_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), \"mcp_managed_files\")\nos.makedirs(TARGET_FOLDER_PATH, exist_ok=True)\n\nroot_agent = LlmAgent(\n    model='gemini-2.0-flash',\n    name='filesystem_assistant_agent',\n    instruction=('Help the user manage their files. You can list files, read files, and write files. '\n                 f'You are operating in the following directory: {TARGET_FOLDER_PATH}'),\n    tools=[MCPToolset(\n        connection_params=StdioServerParameters(\n            command='npx',\n            args=[\"-y\", \"@modelcontextprotocol/server-filesystem\", TARGET_FOLDER_PATH],\n        ),\n        # tool_filter=['list_directory', 'read_file']\n    )],\n)",
        "note": "原书第 172–173 页的 agent.py 示例：通过 npx 启动社区文件系统 MCP 服务器，路径必须是绝对路径。需要 Node.js/npm 5.2.0+（npx）与 google-adk；同目录需 __init__.py 写 from . import agent。tool_filter 在原书中是可选注释，用于只暴露读取类工具。"
      },
      {
        "framework": "FastMCP",
        "title": "用装饰器创建 greet 工具并暴露 HTTP 服务",
        "code": "from fastmcp import FastMCP, Client\n\nmcp_server = FastMCP()\n\n@mcp_server.tool\ndef greet(name: str) -> str:\n    \"\"\"Generates a personalized greeting.\n\n    Args:\n        name: The name of the person to greet.\n    Returns:\n        A greeting string.\n    \"\"\"\n    return f\"Hello, {name}! Nice to meet you.\"\n\nif __name__ == \"__main__\":\n    mcp_server.run(transport=\"http\", host=\"127.0.0.1\", port=8000)",
        "note": "原书第 175–176 页的 fastmcp_server.py：@mcp_server.tool 把普通 Python 函数注册为 MCP 工具，docstring 与类型提示被 FastMCP 自动转成供 LLM 使用的 schema 与描述。依赖 pip install fastmcp；服务在 127.0.0.1:8000 持续监听，需手动停止。"
      },
      {
        "framework": "Google ADK + FastMCP",
        "title": "ADK 代理通过 HTTP 消费 FastMCP 工具",
        "code": "from google.adk.agents import LlmAgent\nfrom google.adk.tools.mcp_tool.mcp_toolset import MCPToolset, HttpServerParameters\n\nFASTMCP_SERVER_URL = \"http://localhost:8000\"\n\nroot_agent = LlmAgent(\n    model='gemini-2.0-flash',\n    name='fastmcp_greeter_agent',\n    instruction='You are a friendly assistant that can greet people by their name. Use the \"greet\" tool.',\n    tools=[MCPToolset(\n        connection_params=HttpServerParameters(url=FASTMCP_SERVER_URL),\n        tool_filter=['greet']\n    )],\n)",
        "note": "原书第 177 页的 fastmcp_client_agent/agent.py：用 HttpServerParameters 连接运行中的 FastMCP 服务，并以 tool_filter=['greet'] 限制可用工具。运行时先 python fastmcp_server.py，再在父目录 adk web，选 fastmcp_greeter_agent 并输入「Greet John Doe」测试。"
      }
    ],
    "pitfalls": [
      "把遗留 API 原样包一层 MCP 并不等于对代理友好：原书的票务系统例子说明，只能逐条取完整工单会让汇总高优先级工单在高并发下又慢又错，需要先补过滤与排序等确定性能力。",
      "MCP 不保证数据格式可被代理理解：文档库若只返回 PDF，消费代理无法解析时这个服务器几乎无用；原书建议先提供返回 Markdown 等文本版本的 API。",
      "把工具与数据通过协议暴露必须带认证与授权；原书强调要控制哪些客户端能访问哪些服务器、被允许执行哪些动作，否则共享与远程部署会带来越权风险。",
      "错误处理不能被省略：协议必须定义工具执行失败、服务器不可用与无效请求如何回传给 LLM，让它理解失败并改走替代方案，否则一次失败就会中断整个工作流。",
      "远程 MCP 服务器的拓扑与本地不同：STDIO 适合本地进程间通信，远程依赖 Streamable HTTP 与 SSE；选错部署形态会在敏感数据隔离、延迟与组织内共享之间失衡。"
    ],
    "deepQuiz": [
      {
        "q": "某团队把所有旧 API 原样包成 MCP server，代理在汇总高优先级工单时又慢又错。按原书的论证，最有效的改进是哪一项？",
        "options": [
          "给 MCP server 换一个更快的传输协议，例如从 STDIO 换成 SSE",
          "让 LLM 用更大的上下文窗口一次性读入所有工单",
          "先在底层 API 增加过滤、排序等确定性能力，再暴露给代理",
          "把 tool 全部改成 resource，让代理直接读静态数据"
        ],
        "answer": 2,
        "explain": "原书第 166 页明确说，票务系统 API 若只能逐条取回完整工单，代理汇总高优先级工单在高并发下会又慢又不准；应当先用过滤、排序等确定性特性改进底层 API。原书由此总结：代理不会神奇取代确定性工作流，往往需要更强的确定性支持。"
      },
      {
        "q": "关于 MCP 与工具函数调用的差异，哪项最符合原书的对比表？",
        "options": [
          "两者都是开放标准，只是 MCP 多了资源类型",
          "工具函数调用是专有一对一机制、工具在上下文里被明确告知；MCP 是开放客户端—服务器框架，支持动态发现与独立可复用 server",
          "MCP 只能连接本地服务器，函数调用只能连接远程服务器",
          "函数调用支持动态发现，MCP 需要把所有工具写死在提示里"
        ],
        "answer": 1,
        "explain": "原书第 167 页的表格从标准化、范围、架构、发现、可复用性五维对比：函数调用是供应商专有的直接请求、在对话上下文中明确告知可用工具、与应用紧耦合；MCP 是开放协议、客户端—服务器架构，客户端可查询服务器能力，server 可被任意合规应用复用。"
      },
      {
        "q": "原书文件系统示例中，为什么 args 里的 TARGET_FOLDER_PATH 必须是绝对路径，而客户端又用 tool_filter=['greet']？两处设计分别解决什么问题？",
        "options": [
          "绝对路径用于限定文件操作根目录；tool_filter 用于在服务器暴露多个工具时限制代理只能用其中指定的工具",
          "绝对路径用于加速 npx 安装；tool_filter 用于给工具增加鉴权",
          "绝对路径是 STDIO 协议的强制要求；tool_filter 用于把工具转成资源",
          "两者都只是为了美观，没有功能差异"
        ],
        "answer": 0,
        "explain": "原书第 172 页强调 args 中的目录必须是绝对路径，它是代理文件系统操作的根目录；第 176–177 页说明 tool_filter 可限制代理暴露的工具范围，示例只让 fastmcp_greeter_agent 使用 greet。两者分别约束操作边界与工具可见性。"
      }
    ],
    "project": {
      "title": "企业运维 MCP 网关：文件系统与工单双服务",
      "brief": "搭建一个运维助理：一侧用社区文件系统 MCP server 在限定只读目录里查日志，另一侧用 FastMCP 暴露工单查询与升级工具；ADK 代理按工具过滤器取用能力，并把错误与越权尝试落盘审计。",
      "steps": [
        "用 MCPToolset + StdioServerParameters 以 npx @modelcontextprotocol/server-filesystem 启动只读日志目录服务，路径由 __file__ 推导为绝对路径，tool_filter 只留 list_directory 与 read_file。",
        "用 FastMCP 写工单服务：@mcp_server.tool 定义 lookup_ticket 与 escalate_ticket，docstring 写清参数与返回，mcp_server.run 以 http 模式监听 127.0.0.1:8000。",
        "在 ADK 代理里同时挂两个 MCPToolset：STDIO 连接文件系统、HttpServerParameters 连接 FastMCP，并为后者设 tool_filter 只暴露工单工具。",
        "在 FastMCP 工具中实现认证校验与结构化错误返回（未授权、工单不存在、服务不可用），确保 LLM 能读懂失败并改走替代路径。",
        "运行 adk web 做端到端验证：查日志摘要、按单号查工单、把高风险工单升级，并检查审计日志无越权路径访问。"
      ],
      "acceptance": [
        "代理无法读写限定目录之外的路径，越权尝试被拒绝且出现在审计日志中。",
        "FastMCP 服务器在 8000 端口可被 ADK 客户端发现，tool_filter 生效：代理可见工具集合恰好是白名单列出的那些。",
        "人为让工单服务返回结构化错误后，代理能在回答中说明失败原因并改走备用查询，而不是静默失败或崩溃。"
      ]
    }
  },
  "11": {
    "sections": [
      {
        "heading": "模式概览：目标状态与规划（Pattern Overview）",
        "body": "原书用旅行规划作类比：你不会凭空出现在目的地，而是先决定要去哪（目标状态）、确认起点（初始状态）、考虑交通方式、路线与预算等选项，再排出订票、收拾行李、前往机场或车站、登程、抵达、找住处等步骤，并顾及依赖与约束。在代理系统中，规划意味着把高层目标自主或半自主地展开为一连串中间步骤或子目标，再顺序执行或进入含工具使用、路由、多代理协作的复杂流程。规划机制可以来自搜索算法、逻辑推理，也越来越常见地借助 LLM 基于训练数据与任务理解生成可行计划。原书强调，好的规划让代理处理多面请求、通过重规划适应变化、编排复杂工作流，是把被动反应式系统变成主动朝向目标系统的基础模式。"
      },
      {
        "heading": "实际应用与用例（Practical Applications & Use Cases）",
        "body": "原书列出六类场景。客服自动化：目标是「解决客户的账单查询」，代理监控对话、查数据库并用工具调整账单，成功由账单变更确认与正面反馈判定，未解决则升级。个性化学习系统：目标是「提升学生对代数的理解」，代理跟踪练习进度、调整教材，并用正确率与完成时间等指标衡量，学生卡住时改变教法。项目管理助理：目标是「确保里程碑 X 在 Y 日期前完成」，监控任务状态、团队沟通与资源可用性，预警延误并建议纠正措施。自动交易机器人：目标是「在风险容忍度内最大化组合收益」，持续监控行情、组合价值与风险指标，越界时调整策略。自动驾驶：目标是「安全把乘客从 A 送到 B」，监控环境、自身状态（速度、油量）与路线进度。内容审核：目标是「识别并移除平台 X 的有害内容」，跟踪误报漏报，模糊案例交人工。"
      },
      {
        "heading": "实战代码：自主代码生成代理（Hands-On Code Example）",
        "body": "原书示例用 LangChain 与 OpenAI API 构建自主 AI 程序员：接收一个编码问题（use case）与目标清单（如 simple、tested、handles edge cases），用 GPT-4o 之类的 LLM 生成并反复精炼 Python 代码直到达标；迭代上限设为 5 次，也可由目标决定。达标判断让 LLM 只回答 True 或 False，便于决定是否停循环。最终代码存为带干净文件名与头部注释的 .py 文件。依赖写明为 pip install langchain_openai openai python-dotenv，并在 .env 配 OPENAI_API_KEY。代码保留 MIT License、Copyright (c) 2025 Mahtab Syed，导入 os、random、re、pathlib.Path 与 ChatOpenAI。"
      },
      {
        "heading": "迭代循环与自我评审（self-review loop）",
        "body": "原书把脚本比作被交付详细项目简报的 AI 程序员：简报之外还有一份严格的质量清单，代表最终代码必须满足的目标，如「方案必须简单」「功能必须正确」「需要处理意外的边界情况」。拿到任务后，代理先写出第一版代码，但不立即提交，而是暂停做关键一步——严格自审，逐项比对清单，像自己的质量保证检查员一样工作。检查后给出简单、无偏见的结论：全部满足为 True，否则为 False。若为 False，它不放弃，而是进入修订阶段，用自评的洞察定位弱点、有针对性地重写。草稿、自审、精炼的循环持续进行，直到全部达标或触及预设尝试上限，像赶截止日期的开发者。通过后脚本包装成品、补注释，存为干净的新 Python 文件。"
      },
      {
        "heading": "注意事项与局限（Caveats and Considerations）",
        "body": "原书明确说这是示范性说明，不是生产级代码。首先，LLM 可能没有真正理解目标的含义，却错误地把自己的表现评估为成功；即使理解正确，模型也可能产生幻觉。更棘手的是，当同一个 LLM 既写代码又评判质量时，它更难发现自己正走向错误方向——自己批改自己的作业存在系统性盲点。原书还指出，LLM 并不会凭魔法产出完美代码，生成的代码仍然必须实际运行和测试。此外，示例中的「监控」非常基础，缺乏强约束，存在流程永远跑不完的风险。因此示例刻意设置了最多 5 次迭代这样的上限，作者把添加更成熟控制、让代码接近生产可用的工作留给有兴趣的读者自行完成。"
      },
      {
        "heading": "用多代理角色分离评审（Crew of agents）",
        "body": "原书给出一个更稳健的方向：用一组各有专长的代理分离职责，作者本人用 Gemini 搭过一个私人代理团队。角色包括 Peer Programmer（写代码与头脑风暴）、Code Reviewer（抓错误并提改进）、Documenter（写清晰简明的文档）、Test Writer（写完整单元测试）、Prompt Refiner（优化与 AI 的交互）。其中 Code Reviewer 作为独立于程序员的实体，其提示与本例中的裁判提示类似，能显著提升评估的客观性；Test Writer 则顺理成章地补上单元测试这一环。原书附上的裁判提示要求代理「以深度承诺产出干净、正确、简洁代码的专家评审身份」工作，核心使命是消除代码幻觉：指出逻辑缺陷、bug 与运行时错误；简化重构但不动正确性；每处修改都要解释为什么更好并引用 clean code、性能或安全原则；给出修改前后对照。"
      },
      {
        "heading": "At a Glance / Key Takeaways / Conclusion",
        "body": "原书把问题定义为：AI 代理常缺乏方向感，无法像反应式任务那样有目的地处理复杂多步问题，也没有内在机制判断行动是否通向成功。解法是给代理明确、可度量的目标，并建立持续跟踪进度与环境状态的监控机制，形成反馈回路，使其能评估表现、纠正路线、偏离时调整计划。经验法则：当代理必须自主执行多步任务、适应动态条件、并在无需持续人工干预下可靠达成高层目标时使用本模式。关键要点强调目标是 SMART 的（specific、measurable、achievable、relevant、time-bound），必须清楚定义指标与成功标准；监控涵盖代理动作、环境状态与工具输出；反馈回路支持适应、改计划或升级。在 Google ADK 中，目标常通过代理指令传达，监控靠状态管理与工具交互实现。"
      }
    ],
    "deepIdea": [
      "原书从「代理需要方向感」论证：旅行规划要先定目标状态与起点，再排订票、打包、去车站、抵达、找住处等步骤并顾及依赖。代码代理示例的输入是一个编码问题加目标清单（simple、tested、handles edge cases），输出是带干净文件名与头部注释的 .py 文件；迭代上限最多 5 次，依赖 pip install langchain_openai openai python-dotenv 与 .env 中的 OPENAI_API_KEY。质量清单的原话包括「方案必须简单」「功能必须正确」「需要处理意外的边界情况」，是可核对的具体措辞而非抽象口号。",
      "机制是自审闭环：出第一版代码 → 逐条比对清单严格自评 → 输出 True/False → False 则定位弱点重写 → 直到 True 或触到上限。让 LLM 只答 True 或 False 是为了便于停循环。原书进一步把职责拆给代理团队：Peer Programmer、Code Reviewer、Documenter、Test Writer、Prompt Refiner；Code Reviewer 独立于程序员可提升客观性，Test Writer 补上单元测试。裁判提示要求指出逻辑缺陷与运行时错误、在不牺牲正确性前提下简化重构、逐条解释理由并给出前后对照。",
      "边界条件集中在 Caveats：这是示范代码而非生产级实现。LLM 可能误解目标却自评成功；即便理解也可能幻觉；同一个 LLM 既写又评更难发现自己走偏；LLM 不会凭空产出完美代码，必须实际运行测试；基础监控存在永远跑下去的风险，所以需要迭代上限。原书把更成熟的控制留给读者。结论处还补充了 ADK 的落地方式：目标通过 agent instructions 传达，监控通过 state management 与 tool interactions 完成，与第 8 章的状态更新机制和第 12 章的错误处理形成呼应。"
    ],
    "useCases": [
      {
        "title": "客服自动化",
        "detail": "目标是「解决客户的账单查询」。代理监控对话、核对数据库记录并用工具调整账单；成功由确认账单变更和收到正面反馈来判定，若问题未解决则升级给人工。"
      },
      {
        "title": "个性化学习系统",
        "detail": "目标是「提升学生对代数的理解」。代理跟踪学生在练习上的进度、调整教材，并记录正确率与完成时间等指标；学生表现挣扎时改变教学方式。"
      },
      {
        "title": "自动交易机器人",
        "detail": "目标是「在风险容忍度内最大化组合收益」。持续监控市场数据、当前组合价值与风险指标，条件符合时执行交易，风险阈值被突破时调整策略。"
      },
      {
        "title": "内容审核",
        "detail": "目标是「识别并移除平台 X 的有害内容」。代理监控流入内容、应用分类模型并跟踪误报与漏报指标，必要时调整过滤标准或把模糊案例交人工审核。"
      }
    ],
    "tradeoffs": [
      {
        "aspect": "自主性 / 可控性",
        "detail": "反馈回路让代理能评估表现、纠正路线、偏离目标时改计划或升级，从反应式转为主动；但原书警告基础监控可能让流程无限运行，因此必须用迭代上限等约束限制自主性。"
      },
      {
        "aspect": "评估客观性",
        "detail": "同一个 LLM 既写代码又当裁判时，更难发现自己在走错路；把 Code Reviewer 设为独立实体并使用与裁判相同的提示，被原书认为能显著提升评估客观性。"
      },
      {
        "aspect": "正确性保障",
        "detail": "原书直言 LLM 不会凭空产出完美代码，生成结果必须运行和测试；Test Writer 角色负责补上单元测试，这是从「自评 True」通往「真正达标」的必要桥梁。"
      }
    ],
    "codeExamples": [
      {
        "framework": "LangChain + OpenAI",
        "title": "自主代码生成代理的入口与目标（原书 surviving 片段）",
        "code": "# MIT License\n# Copyright (c) 2025 Mahtab Syed\n\"\"\"Hands-On Code Example - Iteration 2 - Goal Setting and Monitoring\nObjective: Build an AI Agent which can write code for a specified use case based on specified goals:\n- Accepts a coding problem (use case) and a list of goals (e.g., \"simple\", \"tested\", \"handles edge cases\")\n- Uses an LLM (like GPT-4o) to generate and refine Python code until the goals are met (max 5 iterations)\n- Asks the LLM to judge True or False which makes it easier to stop the iterations\n- Saves the final code in a .py file with a clean filename and a header comment\n\"\"\"\nimport os\nimport random\nimport re\nfrom pathlib import Path\nfrom langchain_openai import ChatOpenAI\n\n# Example 3 in the book\nuse_case_input = \"Write code which takes a command line input of a word doc or docx file and opens it and counts the number of words, and characters in it and prints all\"\ngoals_input = \"Code simple to understand, Functionally correct, Handles edge cases\"\nrun_code_agent(use_case_input, goals_input)",
        "note": "原书第 183 与 188 页在 PDF 抽取后只保留了这段代码骨架、文档字符串与示例输入；第 184–188 页被标记为 [EXTRACT_ERROR: 'bbox']，run_code_agent 函数体在原文本中缺失。这里只呈现原书确实给出的片段，不补造内部 API。依赖 langchain_openai、openai、python-dotenv 与 OPENAI_API_KEY。"
      },
      {
        "framework": "Gemini 代理团队（提示词）",
        "title": "独立 Code Reviewer 的裁判提示",
        "code": "judge_prompt = \"\"\"Act as an expert code reviewer with a deep commitment to producing clean, correct, and simple code.\nYour core mission is to eliminate code \"hallucinations\" by ensuring every suggestion is grounded in reality and best practices.\nWhen I provide you with a code snippet, I want you to:\n-- Identify and Correct Errors: Point out any logical flaws, bugs, or potential runtime errors.\n-- Simplify and Refactor: Suggest changes that make the code more readable, efficient, and maintainable without sacrificing correctness.\n-- Provide Clear Explanations: For every suggested change, explain why it is an improvement, referencing principles of clean code, performance, or security.\n-- Offer Corrected Code: Show the \"before\" and \"after\" of your suggested changes so the improvement is clear.\nYour feedback should be direct, constructive, and always aimed at improving the quality of the code.\"\"\"",
        "note": "原书第 190 页给出的完整裁判提示，用于把「写代码」与「评质量」分离到不同代理（Code Reviewer）中，以改善自评的系统性盲点。原文说明作者用 Gemini 组建了含 Peer Programmer、Code Reviewer、Documenter、Test Writer、Prompt Refiner 的代理团队。"
      }
    ],
    "pitfalls": [
      "LLM 可能没有真正理解目标的含义却把自己的表现错判为成功；即使理解正确也会产生幻觉，因此自评 True 不能直接等同于达标。",
      "同一个 LLM 既写代码又当裁判时，更难发现自己正走向错误方向；原书建议把 Code Reviewer 拆成独立实体并使用与裁判相同的提示来缓解。",
      "生成的代码必须实际运行和测试，原书明确说 LLM 不会凭魔法产出完美代码，示例的判断环节不能替代测试环节。",
      "示例中的监控很基础，存在流程永远运行下去的风险；必须为循环设置迭代上限或等价的硬约束。",
      "目标是 SMART 的：若指标与成功标准没有提前定义清楚，监控就无从对照，反馈回路会退化成自我感觉良好的空转。"
    ],
    "deepQuiz": [
      {
        "q": "原书的代码代理示例为什么让 LLM 只回答 True 或 False，而不是输出一段评语？这一设计直接对应哪个风险？",
        "options": [
          "为了降低 token 成本，与评估准确性无关",
          "因为二值结论便于程序判断是否停止迭代，但它也放大了自评误判为成功带来的提前终止风险",
          "因为 GPT-4o 无法生成长文本",
          "为了把结果直接写进 .py 文件的头部注释"
        ],
        "answer": 1,
        "explain": "原书第 183 页写道，让 LLM 判断并只回答 True 或 False 是为了更容易停止迭代；同书 Caveats 又指出 LLM 可能误解目标却错误地自评成功。二值判决直接驱动循环终止，因此一旦误判为 True 就会提前结束，须靠运行测试与独立评审兜底。"
      },
      {
        "q": "在原书提出的多代理团队中，为什么 Test Writer 角色被认为是「自然产生的好实践」？",
        "options": [
          "因为它可以替 Code Reviewer 写注释",
          "因为它顺理成章地满足了对 Peer Programmer 产出代码编写单元测试的需要，而单 LLM 自评示例缺这一环",
          "因为它是唯一能输出 True/False 的代理",
          "因为它负责把目标翻译成 SMART 形式"
        ],
        "answer": 1,
        "explain": "原书第 191 页指出，把职责拆给代理团队后，Code Reviewer 独立于程序员可提升评估客观性；「这种结构自然带来更好的实践，因为 Test Writer 代理可以满足为 Peer Programmer 生成的代码编写单元测试的需要」。这正补上了单 LLM 示例中缺失的验证环节。"
      },
      {
        "q": "示例迭代上限设为 5 次。结合原书的 Caveats，这条限制主要防的是什么？",
        "options": [
          "防止 LLM 上下文窗口溢出",
          "防止基础监控造成流程永远运行，并给自评误判设置止损点",
          "防止生成代码的文件名重复",
          "防止 .env 中的 API Key 过期"
        ],
        "answer": 1,
        "explain": "原书第 183 页说明示例最多跑 5 次迭代；第 190 页 Caveats 明确说示例的「监控」很基础，存在流程永远跑下去的风险。上限因此是对无限循环的硬约束，同时也为自评可能持续误判提供止损。"
      }
    ],
    "project": {
      "title": "SMART 目标驱动的数据管道修复代理",
      "brief": "构建一个代理：接收一份质量目标清单，对给定数据管道脚本反复生成、自评与修订，直到满足所有可度量标准或达到迭代上限；用独立评审代理与真实测试双重把关，全程记录目标达成证据。",
      "steps": [
        "把目标写成 SMART 形式：如「对 1000 条样本的空值率低于 1%」「脚本在 30 秒内跑完」「通过 12 个 pytest 用例」，并定义可机器校验的成功标准。",
        "实现生成—自评—修订循环，最多 5 次迭代；裁判只输出 True/False，并在每次迭代记录命中的目标项与失败原因。",
        "把 Code Reviewer 与 Test Writer 做成独立代理：前者使用原书的专家评审提示逐条给前后对照，后者为每版脚本生成 pytest 测试。",
        "在每轮末尾实际执行 pytest 与计时脚本，只有自评为 True 且测试全绿才允许进入保存阶段，否则强制继续迭代或回滚。",
        "输出带头部注释的干净 .py 文件与一份 evidence.json，记录每次迭代的目标命中数、耗时、评审意见与测试退出码。"
      ],
      "acceptance": [
        "连续运行 3 次，最终脚本均通过全部 pytest 用例，且 evidence.json 中每轮记录与代码版本一一对应。",
        "人为构造一个自评始终为 True 但测试失败的案例，系统不会提前保存，而是继续迭代或在第 5 次后以失败状态退出。",
        "Code Reviewer 的每条意见都包含问题、改动理由与前后对照，且独立于生成代理的模型调用可复现。"
      ]
    }
  },
  "12": {
    "sections": [
      {
        "heading": "引言：从脆弱到韧性（Introduction）",
        "body": "原书指出，代理要在多样且真实的环境中可靠运行，就必须能处理意外情况、错误与故障。像人应对突发障碍一样，智能代理需要机制去发现问题、启动恢复流程，至少做到可控失败。Exception Handling and Recovery 模式因此聚焦于打造格外耐久、有韧性的代理：即使遇到各种困难与异常，也维持功能连续性与操作完整性。它同时强调主动准备与被动响应两条腿走路，并指出集成监控与诊断工具能强化快速定位和解决问题的能力。原书还提到本模式有时会与 reflection 结合：初次尝试失败并抛出异常后，反思过程分析失败原因，再用改进后的提示等更精细的方式重试，从而消除错误。"
      },
      {
        "heading": "模式概览：检测、处理与恢复（Pattern Overview）",
        "body": "该模式针对的是代理的运营性失效：预判工具错误、服务不可用等问题，并制定缓解策略，包括错误日志、重试、回退、优雅降级与通知；再叠加状态回滚、诊断、自我纠正与升级等恢复机制，把代理带回稳定可用的状态。原书认为，实施这套模式能把脆弱不可靠的代理转变为健壮、值得依赖的组件，使其在高度不可预测的环境中持续工作、减少停机时间、提供平滑体验。它在引言里就给出三个具体场景：聊天机器人处理数据库错误，交易机器人处理金融错误，智能家居代理处理设备故障。原书还强调这些策略不是彼此排斥的，而是按错误严重程度组合成层次，从自动重试一路走到人工介入。"
      },
      {
        "heading": "错误检测（Error Detection）",
        "body": "检测环节要求细致识别运行中浮现的问题。原书列举的征兆包括：无效或畸形的工具输出；具体的 API 错误码，如 404（Not Found）与 500（Internal Server Error）；服务或 API 异常漫长的响应时间；以及偏离预期格式、语无伦次或无意义的回答。除了被动发现，还可以让其他代理或专门监控系统做监控，实现更主动的异常检测，在问题升级前就捕获苗头。原书在关键要点里把检测手段概括为校验工具输出、检查 API 错误码与使用超时。只有先可靠地检测，后续的处理与恢复策略才有触发条件；检测遗漏会让下面的所有机制形同虚设。"
      },
      {
        "heading": "错误处理（Error Handling）",
        "body": "一旦检测到错误，就需要事先设计好的响应方案。原书列出五种手段：把错误细节完整记入日志，供之后调试与分析；对请求或动作重试，有时略微调整参数，尤其适合瞬时性错误；使用替代策略或方法的回退（fallbacks），以保住部分功能；在无法立即完全恢复时进行优雅降级（graceful degradation），至少提供部分价值；以及在需要人工介入或协作时，向操作员或其他代理发出通知（notification）。这些手段构成从「自动修复」到「降低损失」再到「求助」的光谱。原书强调，错误响应必须是「经过深思熟虑的」计划，而不是临时拼凑，否则重试可能放大故障、日志可能缺失关键上下文。"
      },
      {
        "heading": "恢复（Recovery）",
        "body": "恢复阶段的目标是把代理或系统带回到稳定可运行的状态。原书给出四条路径：状态回滚（state rollback），撤销最近的改动或事务以抹掉错误影响；对成因做彻底调查，防止再次发生；通过自我纠正机制或重规划调整代理的计划、逻辑与参数，避免重蹈覆辙；在复杂或严重情形下，把问题交给人工操作员或更高层系统处理（escalation）。原书指出，这一整套实现能把代理从脆弱不可靠转为健壮可信，维持功能、缩短停机时间，即使在意外面前也能提供无缝可靠的体验。检测—处理—恢复三段式因此不是松散清单，而是按时间顺序衔接的完整应急链路。"
      },
      {
        "heading": "实际应用与用例（Practical Applications & Use Cases）",
        "body": "原书认为在无法保证完美条件的真实场景中本模式至关重要。客服聊天机器人访问客户数据库时若库暂时宕机，不该崩溃，而应检测 API 错误、告知用户临时问题、建议稍后重试或转人工。自动金融交易遇到「资金不足」或「市场关闭」错误时，要记日志、不要反复尝试同一无效交易，并通知用户或调整策略。智能家居控制灯光因网络或设备故障失败时，应检测、重试，仍失败则告知用户并建议手动介入。数据处理代理碰到损坏文件应跳过、记录、继续处理其余文件，最后统一报告，而不是整体停工。爬虫遇到 CAPTCHA、结构变化或 404/503 时应暂停、换代理或上报具体 URL。机械臂抓取错位时应靠传感器反馈检测、重新校准、重试，持续失败则报警或换料。"
      },
      {
        "heading": "ADK 实战代码：三级 SequentialAgent（Hands-On Code Example (ADK)）",
        "body": "原书以工具调用失败为例：失败可能源于输入错误或外部服务问题。代码用 ADK 的 Agent 与 SequentialAgent 搭三级流水线。primary_handler 用 get_precise_location_info 按用户地址取精确位置；fallback_handler 检查 state[\"primary_location_failed\"]，为 True 时从原始查询抽城市并调用 get_general_area_info，为 False 则空操作；response_agent 读 state[\"location_result\"]，清楚呈现给用户，不存在或为空则道歉，它 tools=[]，只在最终状态上推理。robust_location_agent 用 SequentialAgent 把三者按保证顺序串起，形成分层取址：主路径失败自动降级到通用区域信息。"
      },
      {
        "heading": "At a Glance / Key Takeaways / Conclusion",
        "body": "原书把问题定义为：真实环境中的代理必然遇到工具失败、网络问题与无效数据，没有结构化管理就会脆弱、不可靠，遇到意外即整体失败。经验法则是：任何部署在动态真实环境、可能出现系统故障、工具错误、网络问题或不可预测输入，且可靠性是关键要求的代理，都应使用本模式。关键要点概括为：检测可借校验工具输出、检查 API 错误码和超时；处理包含日志、重试、回退、优雅降级与通知；恢复聚焦诊断、自我纠正或升级以恢复稳定运行。结语重申，本章围绕识别意外、实施恰当响应、恢复到稳定状态展开，并通过客服、金融、智能家居、数据处理、爬虫与机器人等应用说明：具备异常处理能力的代理更可靠、适应性更强。"
      }
    ],
    "deepIdea": [
      "原书把可靠性写成完整应急链而非一句 try/except。失效征兆包括畸形工具输出、404 与 500、异常漫长的响应、偏离格式的胡言乱语；处理有五个档位——logging、retries、fallbacks、graceful degradation、notification；恢复有四条路径——state rollback、诊断成因、self-correction / replanning、escalation。场景同样具体：交易机器人遇 insufficient funds 不能重复无效交易；爬虫遇 CAPTCHA、结构变化或 503 要暂停、换代理或报告 URL。",
      "机制落到 ADK 三段式流水线。primary_handler 用 gemini-2.0-flash-exp 与 get_precise_location_info 按地址取精确位置；fallback_handler 读 state[\"primary_location_failed\"]，为 True 时抽城市并调用 get_general_area_info，为 False 空操作；response_agent 检查 state[\"location_result\"]，为空则道歉，tools=[] 只在最终状态上推理。",
      "原书的边界在于「何时停手」和「何时求助」。重试只适合瞬时错误，原书明确警告交易机器人不该反复尝试同一笔无效交易；无法立即完全恢复时要优雅降级、保住部分功能；复杂或严重情况应当升级给人工或更高层系统，而不是无限自愈。检测本身也有边界：若不引入其他代理或专门监控系统做主动监控，问题可能在升级后才被发现。结论是：这套模式把代理从脆弱组件变成健壮组件，缩短停机时间，但前提是每档策略都被事先设计并配上日志与诊断，而不是临时反应。"
    ],
    "useCases": [
      {
        "title": "客服聊天机器人",
        "detail": "访问客户数据库时若库暂时宕机，机器人不应崩溃：检测 API 错误、告知用户临时问题、建议稍后重试，或把查询升级给人工客服，从而保持对话连续性。"
      },
      {
        "title": "自动金融交易",
        "detail": "执行交易时遇到「资金不足」或「市场关闭」错误，需要记录错误、不反复重试同一笔无效交易，并通知用户或调整策略，避免把瞬时拒绝放大为连环故障。"
      },
      {
        "title": "数据处理代理",
        "detail": "批量处理文档时遇到损坏文件，应跳过该文件、记录错误、继续处理其余文件，并在结束时统一报告被跳过的清单，而不是让整个批次停工。"
      },
      {
        "title": "机器人与制造",
        "detail": "机械臂因部件错位抓取失败时，通过传感器反馈检测失败、重新调整姿态并重试；若持续失败，则提醒人工操作员或切换到另一个部件。"
      }
    ],
    "tradeoffs": [
      {
        "aspect": "可用性 / 功能完整度",
        "detail": "优雅降级与回退牺牲功能完整度换取可用性：原书说在无法立即完全恢复时，代理可保留部分功能以提供至少一些价值；fallbacks 则用替代方法维持基本服务，代价是结果可能不如主路径精确。"
      },
      {
        "aspect": "可靠性 / 重试风险",
        "detail": "重试适合瞬时错误，但原书以交易机器人为例警告不要反复尝试同一无效交易；缺少错误分类的重试会放大故障。日志与诊断是让重试策略可被复盘的前提。"
      },
      {
        "aspect": "复杂度 / 人工成本",
        "detail": "从自动重试到升级人工是逐级增加外部介入的谱系：notification 与 escalation 提高可靠性，但引入人工队列与响应延迟；ADK 示例中用三个子代理和状态标志实现分层，增加了编排复杂度。"
      }
    ],
    "codeExamples": [
      {
        "framework": "Google ADK",
        "title": "SequentialAgent 实现主路径—回退—收口三段式",
        "code": "from google.adk.agents import Agent, SequentialAgent\n\nprimary_handler = Agent(\n    name=\"primary_handler\", model=\"gemini-2.0-flash-exp\",\n    instruction=\"Your job is to get precise location information. Use the get_precise_location_info tool with the user's provided address.\",\n    tools=[get_precise_location_info],\n)\nfallback_handler = Agent(\n    name=\"fallback_handler\", model=\"gemini-2.0-flash-exp\",\n    instruction=\"\"\"Check if the primary location lookup failed by looking at state[\"primary_location_failed\"].\n- If it is True, extract the city from the user's original query and use the get_general_area_info tool.\n- If it is False, do nothing.\"\"\",\n    tools=[get_general_area_info],\n)\nresponse_agent = Agent(\n    name=\"response_agent\", model=\"gemini-2.0-flash-exp\",\n    instruction=\"\"\"Review the location information stored in state[\"location_result\"]. Present this information clearly and concisely to the user. If state[\"location_result\"] does not exist or is empty, apologize that you could not retrieve the location.\"\"\",\n    tools=[],\n)\nrobust_location_agent = SequentialAgent(\n    name=\"robust_location_agent\",\n    sub_agents=[primary_handler, fallback_handler, response_agent],\n)",
        "note": "原书第 197–198 页的完整示例：get_precise_location_info 与 get_general_area_info 是示意工具，文中未给出实现，需自行接入真实位置服务。状态键 primary_location_failed 与 location_result 承担失败信号和结果的跨代理传递；SequentialAgent 保证执行顺序，不提供并行或条件跳转。"
      }
    ],
    "pitfalls": [
      "把重试当成万能解：原书指出重试主要适合瞬时错误，交易机器人若反复提交同一笔「资金不足」或「市场关闭」的交易，只会放大问题。",
      "不做主动监控就难以及时发现异常：原书建议让其他代理或专门监控系统参与，否则畸形输出、超时与无意义回答可能一路传到用户面前。",
      "失败信号依赖状态键正确落地：示例中 fallback_handler 靠 state[\"primary_location_failed\"] 判断，若该标志因绕过 append_event 而未被记录，回退路径将被静默跳过。",
      "缺少优雅降级与升级路径时，代理要么硬撑要么整体崩溃；原书强调在无法完全恢复时至少保留部分功能，严重情况必须交给人工或更高层系统。",
      "恢复不等于忽略成因：原书强调要彻底调查错误原因并做自我纠正或重规划，否则同一错误会在下一轮再次触发。"
    ],
    "deepQuiz": [
      {
        "q": "原书强调交易机器人遇到「insufficient funds」时不要反复重试同一笔交易。这一警告对应的是哪一对策略的边界？",
        "options": [
          "logging 与 notification 的边界",
          "retries 适用于瞬时错误，而确定性业务拒绝应转向通知、调整策略或升级",
          "state rollback 与 graceful degradation 的边界",
          "404 与 500 错误码的分类边界"
        ],
        "answer": 1,
        "explain": "原书第 196 页在交易机器人用例中写到，遇到资金不足或市场关闭错误要记录日志、不要反复尝试同一无效交易，并可能通知用户或调整策略；而第 195 页说明重试是针对 transient errors 的策略。因此确定性拒绝不属于重试的适用范围。"
      },
      {
        "q": "在 ADK 的三段式示例中，response_agent 的 tools=[] 且只读 state[\"location_result\"]。这个设计最关键的作用是什么？",
        "options": [
          "让它能在主代理失败时自动接管 API 调用",
          "把它约束为纯粹的结果呈现者，避免在收口阶段再次触发外部调用或重复失败",
          "让它能够修改 primary_location_failed 标志",
          "让它绕过 SequentialAgent 的顺序约束提前执行"
        ],
        "answer": 1,
        "explain": "原书第 198 页说明 response_agent 只审查存于 state 的位置信息并清楚呈现，不存在或为空则道歉，原注写明 tools=[] 表示它只在最终状态上推理。这使收口阶段不产生新的外部调用，把风险集中在前两个明确分工的处理代理上。"
      },
      {
        "q": "按原书的 Error Handling 清单，某服务持续返回格式错乱的回答且重试无效。接下来最合理的组合是哪一项？",
        "options": [
          "继续以相同参数无限重试，直到输出格式正确",
          "立刻升级人工，放弃所有自动手段",
          "记录详细日志并通知操作员，同时启用回退方法或优雅降级保留部分功能",
          "把错误码从 500 改成 404 再重试"
        ],
        "answer": 2,
        "explain": "原书第 195 页的处理策略是：日志记录错误细节、重试适用于瞬时错误、fallbacks 用替代方法维持功能、无法完全恢复时 graceful degradation、必要时 notification。持续畸形输出且重试无效时，应组合日志、通知与降级，而不是无限重试或直接放弃。"
      }
    ],
    "project": {
      "title": "多源位置服务的分层容错代理",
      "brief": "为一个门店查询代理实现主路径—回退—收口三级容错：主服务失败自动切到通用区域服务，仍失败则给可解释的降级回答并写入人工队列。要求所有失败信号经状态传递、可审计、可演练。",
      "steps": [
        "实现 get_precise_location_info 与 get_general_area_info 两个工具，注入可控故障开关，可分别模拟超时、404、500 与畸形返回。",
        "按原书结构搭 ADK 的 primary_handler、fallback_handler、response_agent，用 SequentialAgent 串联，失败标志与结果分别写入 user: 与无前缀状态键。",
        "在 primary_handler 外层加入检测规则：校验工具输出格式、设置超时、识别错误码，并把 primary_location_failed 经由 append_event 写入状态。",
        "为 fallback_handler 增加第二层回退：通用区域服务也失败时，返回最近一次缓存的结果并标记 degraded=true，同时把任务写入人工升级队列。",
        "写一个故障注入测试矩阵，逐一触发超时、404、500、畸形输出与双服务同时失败，断言每次都有日志、状态标志与合适的最终回答。"
      ],
      "acceptance": [
        "五种故障场景中，代理均不抛未捕获异常，且日志包含错误类型、时间戳与原始工具输出。",
        "状态标志始终通过 append_event 写入；直接修改 session.state 的实现在代码审查中被判为不合格。",
        "双服务同时失败时，回答明确标注降级来源并生成一条人工升级记录；连续运行 10 次结果一致。"
      ]
    }
  },
  "13": {
    "sections": [
      {
        "heading": "引言：协同而非替代（Introduction）",
        "body": "原书把 Human-in-the-Loop（HITL）定义为一个关键策略：有意识地把人类认知的独特优势——判断力、创造力、细腻理解——与 AI 的计算能力和效率交织在一起。当 AI 越来越深入关键决策流程，这不只是可选项，而常常是必需。核心原则是确保 AI 在伦理边界内运行、遵守安全协议，并以最优效果达成目标；在复杂、含糊或高风险领域，AI 出错或误读的后果重大，完全自主可能并不明智。HITL 的基本立场是协同而非替代：AI 是增强人类能力的工具，既可以是自动化例行任务，也可以是提供数据驱动洞见来支撑人的决定。原书列举三种常见实现：人做验证者或审查者检查输出；人实时指导、反馈或纠正；更复杂时人与 AI 作为伙伴通过对话或共享界面共同解题，同时始终保持人类控制。"
      },
      {
        "heading": "模式概览：六个关键方面（HITL Pattern Overview）",
        "body": "原书把 HITL 拆成六个方面。Human Oversight 是通过日志审查或实时仪表盘监控代理表现与输出，确保遵守准则、防止不良结果。Intervention and Correction 指代理遇到错误或模糊场景时请求人工介入，操作员纠正错误、补齐数据或给出指引，这些也会反哺后续改进。Human Feedback for Learning 指收集反馈精炼模型，典型是强化学习中的人类反馈（RLHF），人的偏好直接影响学习轨迹。Decision Augmentation 是 AI 提供分析与建议、人做最终决定，用洞见增强人的判断而非全权代理。Human-Agent Collaboration 是各展所长：例行数据处理交给代理，创造性解题或复杂谈判留给人。Escalation Policies 规定何时、如何升级，防止代理越界出错。"
      },
      {
        "heading": "注意事项（Caveats）",
        "body": "原书直陈 HITL 的代价。首先是缺乏可扩展性：人工监督带来高准确率，但操作员不可能管理数以百万计的任务，形成准确率与规模的根本权衡，实践中常需混合方案，用自动化换规模、HITL 保准确率。其次高度依赖操作员专业水平：AI 能生成代码，但只有熟练开发者才能识别细微错误并给出正确修复指引；用于生成训练数据时，标注者可能需专门培训才能给出高质量纠正。最后是隐私问题：敏感信息暴露给人工前往往必须严格匿名化，又增加一层流程复杂度。原书结论是 HITL 能用于完全自主不可行或不被允许的敏感领域，并借反馈回路持续改进，但代价必须计入设计。"
      },
      {
        "heading": "实际应用与用例（Practical Applications & Use Cases）",
        "body": "原书覆盖八个场景。内容审核：AI 快速过滤仇恨言论、垃圾信息，模糊或边界案例交给人工审核员做最终裁决。自动驾驶：多数驾驶自主完成，极端天气、异常路况等 AI 缺乏把握的情况交回人类司机。金融欺诈检测：AI 按模式标记可疑交易，高风险或模糊告警交分析师进一步调查、联系客户并做最终判定。法律文档审阅：AI 快速扫描分类成千上万份文档找出条款或证据，法律专业人士再核对准确性、语境与法律含义。复杂客服：例行询问由机器人处理，问题过于复杂、情绪强烈或需要同理心时无缝转人工。数据标注：人类为图像、文本、音频打标签、提供 ground truth，并随模型演进而持续。生成式 AI 润色：编辑按品牌规范与目标受众打磨文案。自主网络：依据 KPI 分析告警，高风险告警与网络变更批准交人工分析师。"
      },
      {
        "heading": "Human-on-the-loop 变体",
        "body": "原书介绍了 HITL 的一个变体 Human-on-the-loop：人类专家制定总体策略，AI 负责即时行动以确保合规。它给出两个具体例子。其一是自动金融交易系统：人类金融专家设定投资战略与规则，例如「保持 70% 科技股与 30% 债券的组合，对任何单一公司的投资不超过 5%，并在任何股票跌破买入价 10% 时自动卖出」；AI 随后实时监控市场，一旦条件满足就立即执行交易，用人类较慢的战略性决策驱动高频即时动作。其二是现代呼叫中心：人类经理设定高层规则，如「任何提到『服务中断』的来电应立即转给技术支持专家」，或「若客户语气显示高度不满，系统应主动提出转接人工坐席」；AI 处理最初交互、实时理解需求并自动执行路由或升级，无需逐例人工干预。"
      },
      {
        "heading": "ADK 实战代码：技术支持代理与升级（Hands-On Code Example）",
        "body": "原书用 ADK 演示代理识别需人工审查的场景并启动升级流程，并指出 LangChain 等框架也有类似能力。三个示意工具：troubleshoot_issue 返回排查步骤，create_ticket 返回 TICKET123，escalate_to_human 返回已转交专家的消息。technical_support_specialist 用 gemini-2.0-flash-exp，指令要求先查 state[\"customer_info\"][\"support_history\"] 并在回答中引用历史；技术问题先用 troubleshoot_issue 分析、再引导基础排查；超出基础排查的复杂问题用 escalate_to_human 转人工，语气专业而共情。personalization_callback 从 state 取 name（默认 valued customer）。"
      },
      {
        "heading": "At a Glance / Key Takeaways / Conclusion",
        "body": "原书指出问题：即使是先进 LLM，也难以处理需要细腻判断、伦理推理或深入理解模糊语境的任务；在高风险环境中完全自主会带来安全、财务或伦理后果，且系统缺乏人类的创造力与常识推理。HITL 让 AI 承担计算重活与数据处理，人类提供关键验证、反馈与干预，使 AI 行为与人类价值及安全协议对齐，并通过持续学习得到更强、更准确、更合乎伦理的结果。经验法则：在错误会带来重大安全、伦理或财务后果的领域（医疗、金融、自主系统），或涉及 LLM 无法可靠处理的模糊性与细微差别（内容审核、复杂客服升级），以及需要人工标注数据持续改进模型时使用。关键要点另指出两大缺点：本质上的不可扩展性造成准确率与规模的权衡，以及对高技能领域专家的依赖。"
      }
    ],
    "deepIdea": [
      "原书用高风险场景论证不能完全自主：大额贷款需信贷官评估「领导力品格」这类定性因素，量刑涉及道德推理，最终权威必须在人类法官手中。它把 HITL 拆成六方面——Human Oversight、Intervention and Correction、Human Feedback for Learning（RLHF）、Decision Augmentation、Human-Agent Collaboration、Escalation Policies。Human-on-the-loop 变体给出带数字的策略：70% 科技股 + 30% 债券、单一公司不超过 5%。",
      "机制落到 ADK 代码：三个示意工具 troubleshoot_issue、create_ticket（返回 TICKET123）、escalate_to_human；代理 technical_support_specialist 用 gemini-2.0-flash-exp，指令先查 state[\"customer_info\"][\"support_history\"] 并引用历史，再按「基础排查 → 复杂问题升级」分流。personalization_callback 接收 CallbackContext 与 LlmRequest。",
      "边界被写得毫不含糊。Caveats 指出 HITL 缺乏可扩展性：人工监督准确但操作员管不了百万级任务，必须走自动化换规模、HITL 保准确的混合路线；高度依赖专家水平，AI 生成的代码只有熟练开发者才能识别细微错误；用于生成训练数据时标注者需专门培训；敏感信息必须先严格匿名化才能给人工看。Key Takeaways 再次强调准确率与规模的权衡和对高技能专家的依赖，以及训练操作员与隐私匿名化这两项运营挑战。结论是：HITL 仍是负责任 AI 开发的基石，但「人在回路」不是免费的。"
    ],
    "useCases": [
      {
        "title": "内容审核",
        "detail": "AI 代理快速过滤大量在线内容中的仇恨言论与垃圾信息；模糊案例或边界内容升级给人工审核员做最终裁决，以保证细腻判断和复杂政策的遵循。"
      },
      {
        "title": "金融欺诈检测",
        "detail": "AI 按模式标记可疑交易，高风险或模糊告警交给人类分析师进一步调查、联系客户，并由人做是否欺诈的最终判定。"
      },
      {
        "title": "法律文档审阅",
        "detail": "AI 快速扫描分类成千上万份法律文档、找出相关条款或证据；法律专业人士再核对准确性、语境与法律含义，关键案件尤其需要人把关。"
      },
      {
        "title": "数据标注与注释",
        "detail": "人类为训练所需的图像、文本或音频数据准确打标签，提供 AI 学习的 ground truth；随着模型演进，这一过程持续进行。"
      },
      {
        "title": "自主网络运维",
        "detail": "AI 借 KPI 与已知模式分析告警、预测网络问题和流量异常；高风险告警的处理与网络变更批准则升级给人类分析师做最终决定。"
      }
    ],
    "tradeoffs": [
      {
        "aspect": "准确率 / 规模",
        "detail": "原书称这是 HITL 的根本权衡：人工监督带来高准确率，但操作员无法管理数百万任务；因此实践中通常采用混合方案，自动化负责规模，HITL 负责关键节点的准确率。"
      },
      {
        "aspect": "质量 / 专业门槛",
        "detail": "干预效果高度依赖操作员专业水平：AI 能写代码，但只有熟练开发者能识别细微错误并正确引导修复；用于生成训练数据时，标注者还需专门培训才能给出高质量纠正。"
      },
      {
        "aspect": "隐私 / 流程复杂度",
        "detail": "敏感信息在暴露给人工前通常必须严格匿名化，原书指出这增加了一层流程复杂度；高风险领域的安全收益要与额外的脱敏、访问控制成本一起计算。"
      }
    ],
    "codeExamples": [
      {
        "framework": "Google ADK",
        "title": "技术支持代理：升级工具与个性化回调",
        "code": "from google.adk.agents import Agent\nfrom google.adk.callbacks import CallbackContext\nfrom google.adk.models.llm import LlmRequest\nfrom google.genai import types\nfrom typing import Optional\ndef troubleshoot_issue(issue: str) -> dict:\n    return {\"status\": \"success\", \"report\": f\"Troubleshooting steps for {issue}.\"}\ndef create_ticket(issue_type: str, details: str) -> dict:\n    return {\"status\": \"success\", \"ticket_id\": \"TICKET123\"}\ndef escalate_to_human(issue_type: str) -> dict:\n    return {\"status\": \"success\", \"message\": f\"Escalated {issue_type} to a human specialist.\"}\ntechnical_support_agent = Agent(\n    name=\"technical_support_specialist\", model=\"gemini-2.0-flash-exp\",\n    instruction=\"\"\"You are a technical support specialist for our electronics company.\nFIRST, check if the user has a support history in state[\"customer_info\"][\"support_history\"]. If they do, reference this history in your responses.\nFor technical issues: 1. Use the troubleshoot_issue tool to analyze the problem. 2. Guide the user through basic troubleshooting.\nFor complex issues beyond basic troubleshooting: 1. Use escalate_to_human to transfer to a human specialist. Maintain a professional but empathetic tone.\"\"\",\n    tools=[troubleshoot_issue, create_ticket, escalate_to_human],\n)\ndef personalization_callback(callback_context: CallbackContext, llm_request: LlmRequest) -> Optional[LlmRequest]:\n    customer_info = callback_context.state.get(\"customer_info\")\n    if customer_info:\n        customer_name = customer_info.get(\"name\", \"valued customer\")\n        customer_tier = customer_info.get(\"tier\", \"standard\")\n        personalization_note = (f\"\\nIMPORTANT PERSONALIZATION:\\n\"\n                                f\"Customer Name: {customer_name}\\nCustomer Tier: {customer_tier}\\n\")\n        if llm_request.contents:\n            system_content = types.Content(role=\"system\", parts=[types.Part(text=personalization_note)])\n            llm_request.contents.insert(0, system_content)\n    return None",
        "note": "原书第 206–207 页的三工具支持代理与个性化回调：三个工具在原书中都是占位实现，真实系统需把 escalate_to_human 接到人工队列；personalization_callback 返回 None 表示继续处理被修改的 LlmRequest。示例用 gemini-2.0-flash-exp，依赖 google-adk 与 google-genai。原书也提到 LangChain 提供类似交互能力。"
      }
    ],
    "pitfalls": [
      "把 HITL 当成无成本的正确性保证：原书强调其本质上的不可扩展性，人工监督准确率高但无法覆盖百万级任务，必须设计自动化与人工的混合比例。",
      "低估操作员专业门槛：AI 生成代码后，只有熟练开发者才能识别细微错误；让缺乏训练的人纠正 AI，产出的训练数据质量会很差。",
      "忽略隐私：敏感信息在给人工操作员看之前必须严格匿名化，否则引入合规风险；原书把这一点列为额外流程复杂度。",
      "升级策略缺失会让代理在超出能力范围的场景里硬撑：原书强调必须预先规定何时、如何升级，防止在代理能力之外产生错误。",
      "把升级工具做成仅有返回值的占位函数：示例中 escalate_to_human 只是示意，真实系统必须接入人工队列，否则人并未真正进入回路。"
    ],
    "deepQuiz": [
      {
        "q": "原书在 Human-on-the-loop 的交易系统例子中，人类设定的策略包含哪三条具体规则？",
        "options": [
          "70% 科技股 + 30% 债券；单一公司不超过 5%；跌破买入价 10% 自动卖出",
          "50% 科技股 + 50% 债券；单一公司不超过 10%；跌破买入价 5% 自动卖出",
          "只允许现货交易；单日亏损上限 3%；收盘前平仓",
          "由 AI 自行决定仓位，人类只在月末复核"
        ],
        "answer": 0,
        "explain": "原书第 205 页给出的原话是：保持 70% 科技股与 30% 债券的组合、对任何单一公司的投资不超过 5%、任何股票跌破买入价 10% 时自动卖出。人类制定较慢的战略策略，AI 实时监控并即时执行，这正是 Human-on-the-loop 的核心。"
      },
      {
        "q": "personalization_callback 在把客户信息注入提示时，为什么返回 None？",
        "options": [
          "表示拒绝本次 LLM 请求",
          "表示请求已被取消，需要重试",
          "表示继续处理被修改的 LlmRequest，而不是替换或中止流程",
          "表示把状态写回 session.state"
        ],
        "answer": 2,
        "explain": "原书第 207 页代码注释写明 # Return None to continue with the modified request：回调把 system 角色消息插入 llm_request.contents 开头后返回 None，让 ADK 继续用修改后的请求调用模型；返回内容才会替换请求。"
      },
      {
        "q": "某团队声称「引入人工审核后系统既快又准」。依据原书的 Caveats，这一说法最可能被质疑在哪里？",
        "options": [
          "人工审核不会影响速度",
          "人工监督虽提高准确率，但操作员无法管理百万级任务，形成准确率与规模的权衡",
          "人工审核只能用于法律领域",
          "原书认为人工审核完全等同于自动化吞吐"
        ],
        "answer": 1,
        "explain": "原书第 204 页 Caveats 的首条就是 lack of scalability：人工监督提供高准确性，但操作员无法管理数以百万计的任务，存在根本性的 accuracy 与 volume 权衡，通常需要自动化与 HITL 混合。因此「既快又准」忽视了规模瓶颈。"
      }
    ],
    "project": {
      "title": "高风险信贷审批的人机协同网关",
      "brief": "构建一个贷款初审代理：AI 完成材料抽取与规则校验，凡命中高风险或模糊条件的申请自动挂起并转信贷官，人工裁决与理由回流为后续规则与模型反馈。所有动作留痕，可抽样审计。",
      "steps": [
        "定义升级策略：单一敞口超过上限、收入证明矛盾、申请人评分处于边界区间等条件命中即挂起，写成机器可执行的规则清单。",
        "用 ADK 实现代理：工具包括 extract_documents、check_rules、escalate_to_human；指令要求先读 state 中的历史申请记录，再决定自动通过、拒绝或升级。",
        "仿照原书 personalization_callback，从 state 取申请人分层与历史，构造 system 消息注入 LlmRequest，让裁决理由引用这些信息。",
        "建立人工队列页面：展示挂起原因、抽取字段与证据片段，信贷官填写裁决与理由；裁决结果写回状态并作为反馈样本入库。",
        "做抽样审计脚本：随机抽取已自动通过与已升级的申请各 20 件，核对升级规则是否命中、证据是否完整、人工理由是否回流。"
      ],
      "acceptance": [
        "所有命中升级规则的申请均未自动通过，且人工队列中出现对应记录与挂起原因。",
        "人工裁决与理由能在同一 user_id 的下一次申请中被代理引用，state 注入的 system 消息可在日志中检出。",
        "审计样本中证据片段齐全率 100%；敏感字段在展示给人工前已完成匿名化，脱敏规则有单元测试覆盖。"
      ]
    }
  },
  "14": {
    "sections": [
      {
        "heading": "模式概览：检索—增强—生成（Knowledge Retrieval (RAG) Pattern Overview）",
        "body": "原书指出 LLM 虽擅长生成类人文本，知识却被训练数据限定，无法访问实时信息、公司内部数据或高度专业化的细节。RAG 让模型在生成回答前先访问外部知识库：用户的问题不会直接送给 LLM，系统先在文档、数据库或网页组成的庞大资料库中做语义搜索——不是简单关键词匹配，而是理解用户意图与词语背后的意义——抽出最相关的片段（chunks），再把这些片段「增强」到原始提示里，最后把更丰富的查询交给 LLM。原书归纳的收益有三：获取最新信息以突破静态训练数据的限制；用可核查的数据锚定回答，降低幻觉风险；利用内部文档与 wiki 的专有知识。还有一个关键优势是引用（citations）——明确指出信息来源，从而提升可信度与可验证性。对代理而言，这意味着回答最新公司政策或下单前查库存这类任务时能基于实时、可核查的数据行动。"
      },
      {
        "heading": "核心概念：Embeddings、文本相似度与语义距离",
        "body": "原书用一组具体坐标解释 Embeddings：它是文本（词、短语或整篇文档）的数值表示，形式为向量；意义相近的文本在向量空间里更靠近。在简化的二维图中，cat 可表示为 (2, 3)，kitten 紧邻在 (2.1, 3.1)，而 car 远在 (8, 1)；真实嵌入处于数百甚至数千维空间。文本相似度既可以是表面的词汇重叠（词汇相似度），也可以是更深的含义层面；「What is the capital of France?」（意为：法国的首都是哪里？）与「Which city is the capital of France?」（意为：哪座城市是法国的首都？）措辞不同却问同一件事，好的相似度模型会给高分。语义相似度更聚焦含义与语境，语义距离是它的倒数：相似度越高距离越小。原书举例，「a furry feline companion」与「a domestic cat」除冠词外没有共同词，但理解语义的模型仍能识别二者同义。"
      },
      {
        "heading": "文档分块与检索技术（Chunking / Retrieval）",
        "body": "Chunking 是把大文档切成更小、更易管理的片段的过程，切法要保住上下文与含义。原书举例：不要把 50 页用户手册当成一整块文本，而应按章节、段落甚至句子切分，「Troubleshooting」一节与「Installation Guide」各自成块；用户问具体故障时，系统只取回最相关的排障块，使检索更快、给 LLM 的信息更聚焦。切块之后需要检索技术找出与查询最相关的片段。主要方法是向量搜索，用嵌入与语义距离找概念相近的块；较老但仍有效的是 BM25，它基于词频排序关键词，不理解语义；混合搜索把 BM25 的关键词精确度与语义搜索的语境理解结合，兼顾字面匹配与概念相关，得到更稳健的检索结果。"
      },
      {
        "heading": "向量数据库（Vector databases）",
        "body": "向量数据库专为高效存储与查询嵌入而设计。传统关键词检索找不到不含查询精确词的文档，例如不会理解「furry feline companion」就是 cat；向量库把文本存为数值向量，按概念含义而非词汇重叠找结果。查询也转成向量后，数据库用高度优化的算法（如 HNSW，Hierarchical Navigable Small World）在数百万向量中快速找出语义最近的那些。原书列出实现形态：托管服务 Pinecone 与 Weaviate；开源方案 Chroma DB、Milvus、Qdrant；传统数据库也可扩展，如 Redis、Elasticsearch 与带 pgvector 扩展的 Postgres；底层机制常由 Meta AI 的 FAISS 或 Google Research 的 ScaNN 提供。原书概括：其他技术在搜词，向量数据库在搜意义。"
      },
      {
        "heading": "RAG 的挑战（RAG's Challenges）",
        "body": "原书把挑战分成几层。首先是信息碎片化：回答问题所需的信息可能不在单个块里，而散落在文档多处甚至多个文档中，检索器可能收集不全，导致答案不完整或不准确。其次，系统效果高度依赖分块与检索质量；若取回无关块，会引入噪声并迷惑 LLM。再次，如何综合潜在矛盾的来源仍是显著障碍。工程上，RAG 要求整个知识库预先处理并存入向量或图数据库，这是相当可观的工程投入；知识还需要定期核对更新，对公司 wiki 这类持续演化的来源尤其关键。最后，整个流程会带来明显的性能代价：增加延迟、运营成本以及最终提示中的 token 数。原书总结说，尽管存在碎片化与矛盾信息的难题，RAG 仍让答案既贴合语境又锚定可核查事实。"
      },
      {
        "heading": "GraphRAG",
        "body": "GraphRAG 是 RAG 的高级形态：它不用简单向量库，而用知识图谱做检索，通过遍历数据实体（节点）之间的显式关系（边）来回答复杂查询。原书指出的关键优势是能综合分散在多份文档中的信息——这正是传统 RAG 常见的失败点；理解了实体之间的连接后，答案会更贴合语境、更细致。用例包括复杂金融分析（把公司与市场事件关联起来）以及科学研究（发现基因与疾病之间的关系）。主要缺点同样明确：构建与维护高质量知识图谱需要显著的复杂度、成本与专业经验；相比简单向量搜索，它不够灵活且可能带来更高延迟。系统效果完全取决于底层图谱的质量与完备度。原书的结论是：当深度互联的洞见比标准 RAG 的速度与简洁更重要时，GraphRAG 才更合适。"
      },
      {
        "heading": "Agentic RAG 的四类场景",
        "body": "Agentic RAG 在检索之上加了一层推理与决策：一个专门的代理充当知识把关者与精炼者，主动审视初始检索结果的质量、相关性与完备性。原书给出四个场景。一是反思与来源校验：问「公司远程办公政策」，标准 RAG 可能同时取回 2020 年博客与 2025 年正式政策，代理分析元数据、认出后者更新更权威，把旧文丢弃后再送上下文。二是消解知识冲突：问「Project Alpha 的第一季度预算」，取回提案的 €50,000 与最终财报的 €65,000，代理识别矛盾、以财报为准。三是多步推理综合：问「我们的功能与定价相比 Competitor X 如何」，代理拆成四个子查询分别检索，再合成结构化对比上下文。四是发现知识缺口并用外部工具：内部库每周更新，查不到「昨天新品发布后市场的即时反应」，代理调用实时搜索 API 补齐。"
      },
      {
        "heading": "Agentic RAG 的挑战与实际应用",
        "body": "原书提醒，代理层自身也带来问题。首要缺点是复杂度与成本显著上升：设计、实现和维护代理的决策逻辑与工具集成需要大量工程投入，也增加算力开销；反思、工具调用与多步推理的循环比标准直接检索更慢，推高延迟。更隐蔽的是代理本身可能成为新的错误源：有缺陷的推理会让它陷入无用的循环、误解任务，或错误丢弃相关信息，反而降低最终答案质量。原书总结它是把被动数据管线变成主动解题框架，代价必须在复杂度、延迟与成本上仔细权衡。实际应用则覆盖企业搜索与问答（HR 政策、技术手册、产品规格）、客服与帮助台（产品手册、FAQ、工单）、个性化内容推荐（按语义相关性而非关键词匹配）以及新闻与时事摘要（接实时新闻流取回近期文章）。"
      },
      {
        "heading": "实战代码与要点回顾（Hands-On Code / At a Glance）",
        "body": "原书给出三段代码。ADK 的 google_search 工具让 research_assistant（gemini-2.0-flash-exp）把搜索结果作为 grounding；VertexAiRagMemoryService 用 SIMILARITY_TOP_K = 5 与 VECTOR_DISTANCE_THRESHOLD = 0.7 配置持久语义检索；第三段是 LangChain + LangGraph 完整管线：TextLoader 加载 state_of_the_union.txt，CharacterTextSplitter(chunk_size=500, chunk_overlap=50) 分块，Weaviate 配合 OpenAIEmbeddings 存向量；RAGGraphState 含 question、documents、generation。"
      }
    ],
    "deepIdea": [
      "原书用可核对的数字搭建论证。Embeddings 给二维坐标：cat 在 (2, 3)、kitten 在 (2.1, 3.1)、car 在 (8, 1)，真实向量数百到数千维；「What is the capital of France?」（意为：法国的首都是哪里？）与「Which city is the capital of France?」（意为：哪座城市是法国的首都？）措辞不同仍高度相似，「a furry feline companion」与「a domestic cat」则跨越零词汇重叠。分块例子是 50 页手册按 Troubleshooting 与 Installation Guide 切开。检索侧点名 BM25、混合搜索。",
      "机制是离线到在线的流水线：预处理、切块、转嵌入、写入向量库；查询转成向量后用语义距离（或 BM25 与语义混合）在 HNSW 索引里找最近块，拼进提示送 LLM，并用引用标明来源。代码落到三处：ADK 的 google_search 作内置检索；VertexAiRagMemoryService 用 SIMILARITY_TOP_K = 5 与 VECTOR_DISTANCE_THRESHOLD = 0.7；LangChain + LangGraph 用 TextLoader、CharacterTextSplitter(500/50)、Weaviate.from_documents。",
      "边界条件原书列得相当完整。RAG 的答案质量高度依赖分块与检索：跨块信息收集不全会得到不完整答案，无关块会引入噪声，矛盾来源难以综合；知识库需预处理入专门数据库并定期核对，带来延迟、成本与 token 增长。GraphRAG 的代价是构建维护知识图谱的复杂度、成本与专业门槛，且不够灵活、延迟更高，效果完全依赖图谱质量。Agentic RAG 虽然能校验来源、消解冲突、分解问题与调用工具，但代理层本身会成为新错误源：无用循环、任务误解、错误丢弃相关信息，同时叠加复杂度、延迟与成本。结论是：RAG 把 LLM 从闭卷健谈者变成开卷推理工具，但「开卷」的质量取决于检索与验证的质量。"
    ],
    "useCases": [
      {
        "title": "企业搜索与问答",
        "detail": "组织可搭建内部聊天机器人，用 HR 政策、技术手册与产品规格等内部文档回答员工提问；RAG 系统从这些文档中抽取相关章节，再交给 LLM 生成答案。"
      },
      {
        "title": "客服与帮助台",
        "detail": "基于产品手册、FAQ 与支持工单提供精确一致的回答，降低常规问题对人工介入的需求；输入是客户问题，输出是带依据的答复。"
      },
      {
        "title": "个性化内容推荐",
        "detail": "不做基础关键词匹配，而是检索与用户偏好或既往交互语义相关的文章与商品，从而给出更贴合的推荐结果。"
      },
      {
        "title": "新闻与时事摘要",
        "detail": "把 LLM 接入实时新闻流；针对当前事件检索近期文章，让模型生成及时、基于最新材料的摘要。"
      }
    ],
    "tradeoffs": [
      {
        "aspect": "延迟 / 吞吐",
        "detail": "原书指出整个流程会明显影响性能：增加延迟、运营成本与最终提示的 token 数；HNSW 等索引让百万向量检索变快，但 Agentic RAG 的反思、工具调用与多步推理循环比标准直接检索更慢。"
      },
      {
        "aspect": "准确性 / 噪声",
        "detail": "检索质量决定答案质量：取回无关块会引入噪声并迷惑 LLM；信息散落多个块或多个文档时可能收集不全；来源相互矛盾时综合困难，这些都是原书点名的失效路径。"
      },
      {
        "aspect": "成本 / 复杂度",
        "detail": "知识库必须整体预处理并存入向量或图数据库，对持续演化的 wiki 还需定期核对；GraphRAG 另需构建维护高质量知识图谱的专业投入，Agentic RAG 又增加代理决策逻辑与工具集成的工程与算力成本。"
      },
      {
        "aspect": "简单 vs 深度",
        "detail": "标准向量 RAG 快而简洁，适合大多数查询；GraphRAG 在需要跨文档、跨实体深度互联洞见时更优，代价是灵活性与延迟。原书明确说，只有当深度互联洞见比速度与简洁更重要时才选 GraphRAG。"
      }
    ],
    "codeExamples": [
      {
        "framework": "Google ADK",
        "title": "用内置 google_search 工具做检索 grounding",
        "code": "from google.adk.tools import google_search\nfrom google.adk.agents import Agent\n\nsearch_agent = Agent(\n    name=\"research_assistant\",\n    model=\"gemini-2.0-flash-exp\",\n    instruction=\"You help users research topics. When asked, use the Google Search tool\",\n    tools=[google_search]\n)",
        "note": "原书第 219 页的第一段示例：把 ADK 内置 google_search 作为检索机制，让代理的回答锚定在搜索结果上。原书称 RAG 涉及访问外部信息，Google Search 工具就是 augment LLM 知识的内置检索例子；依赖 google-adk 与相应模型访问权限。"
      },
      {
        "framework": "Google ADK + Vertex AI",
        "title": "VertexAiRagMemoryService 配置检索参数",
        "code": "from google.adk.memory import VertexAiRagMemoryService\n\nRAG_CORPUS_RESOURCE_NAME = \"projects/your-gcp-project-id/locations/us-central1/ragCorpora/your-corpus-id\"\nSIMILARITY_TOP_K = 5\nVECTOR_DISTANCE_THRESHOLD = 0.7\n\nmemory_service = VertexAiRagMemoryService(\n    rag_corpus=RAG_CORPUS_RESOURCE_NAME,\n    similarity_top_k=SIMILARITY_TOP_K,\n    vector_distance_threshold=VECTOR_DISTANCE_THRESHOLD\n)",
        "note": "原书第 219–220 页的第二段示例：连接 Google Cloud Vertex AI RAG Corpus。SIMILARITY_TOP_K 决定返回多少个最相似的文档块，VECTOR_DISTANCE_THRESHOLD 设定允许的最大语义距离，超过者可能被过滤；需要 GCP 鉴权与已建好的 Corpus。"
      },
      {
        "framework": "LangChain + LangGraph + Weaviate",
        "title": "完整 RAG 管线：分块、向量库、两节点图",
        "code": "from langchain_community.document_loaders import TextLoader; from langchain_core.prompts import ChatPromptTemplate; from langchain_core.output_parsers import StrOutputParser\nfrom langchain_community.embeddings import OpenAIEmbeddings; from langchain_community.vectorstores import Weaviate\nfrom langchain_openai import ChatOpenAI; from langchain.text_splitter import CharacterTextSplitter\nfrom langgraph.graph import StateGraph, END; import weaviate\nfrom weaviate.embedded import EmbeddedOptions\nsplitter = CharacterTextSplitter(chunk_size=500, chunk_overlap=50)\nchunks = splitter.split_documents(TextLoader('./state_of_the_union.txt').load())\nvectorstore = Weaviate.from_documents(client=weaviate.Client(embedded_options=EmbeddedOptions()), documents=chunks, embedding=OpenAIEmbeddings(), by_text=False)\nretriever = vectorstore.as_retriever()\nllm = ChatOpenAI(model_name=\"gpt-3.5-turbo\", temperature=0)\ndef retrieve_documents_node(state):\n    q = state[\"question\"]\n    return {\"documents\": retriever.invoke(q), \"question\": q, \"generation\": \"\"}\ndef generate_response_node(state):\n    template = \"\"\"You are an assistant for question-answering tasks. Use the following pieces of retrieved context to answer the question. If you don't know the answer, just say that you don't know. Use three sentences maximum and keep the answer concise. Question: {question} Context: {context} Answer: \"\"\"\n    context = \"\\n\\n\".join([d.page_content for d in state[\"documents\"]])\n    chain = ChatPromptTemplate.from_template(template) | llm | StrOutputParser()\n    return {**state, \"generation\": chain.invoke({\"context\": context, \"question\": state[\"question\"]})}\nworkflow = StateGraph(dict)\nworkflow.add_node(\"retrieve\", retrieve_documents_node)\nworkflow.add_node(\"generate\", generate_response_node)\nworkflow.set_entry_point(\"retrieve\")\nworkflow.add_edge(\"retrieve\", \"generate\")\nworkflow.add_edge(\"generate\", END)\napp = workflow.compile()\nfor s in app.stream({\"question\": \"What did the president say about Justice Breyer\"}):\n    print(s)",
        "note": "原书第 220–223 页的第三段完整示例，代码经压缩合并了 import 行与状态类型声明，但保留了全部关键 API 与调用结构：TextLoader → CharacterTextSplitter(500/50) → Weaviate.from_documents（OpenAIEmbeddings，by_text=False）→ retriever → StateGraph 的 retrieve/generate 两节点 → app.stream。原书还演示第二个查询「What did the president say about the economy?」。依赖 langchain、langchain_community、langgraph、weaviate、OpenAI API Key；原书用 requests 下载 state_of_the_union.txt，此处省略下载样板。"
      }
    ],
    "pitfalls": [
      "把整篇 50 页文档当作一个块送入 LLM：原书强调按章节、段落或句子切块，让检索更快、上下文更聚焦；切块质量直接决定后续检索与答案质量。",
      "检索到无关块会引入噪声并迷惑 LLM；原书把「分块与检索质量」列为系统有效性的前提，不能只看召回数量而不看相关性。",
      "信息散落在多个块或多个文档时，普通检索器可能收集不全而给出不完整答案；原书指出这正是 GraphRAG 试图解决的常见失败点。",
      "忽略来源之间的矛盾：原书说有效综合潜在矛盾的来源仍是显著障碍，这也是 Agentic RAG 要用代理优先采用更可靠来源的原因。",
      "以为加上代理层就万无一失：原书警告代理本身会成为新错误源——无用循环、任务误解、错误丢弃相关信息，同时抬高复杂度、延迟与成本。"
    ],
    "deepQuiz": [
      {
        "q": "原书用「a furry feline companion」与「a domestic cat」举例，主要是为了说明什么？",
        "options": [
          "词汇相似度足够高，因为两者都含冠词 a",
          "语义相似度可跨过几乎零词汇重叠：含义相同则嵌入距离很近",
          "BM25 能准确识别这种同义关系",
          "HNSW 会把这两个短语分到不同分片"
        ],
        "answer": 1,
        "explain": "原书第 212–213 页指出这两个短语除冠词外没有共同词，但理解语义的模型仍能认出它们指向同一事物；语义距离与语义相似度成反比，语义搜索正是靠最小语义距离找文档。这也说明 BM25 这类纯关键词方法的局限。"
      },
      {
        "q": "在 Agentic RAG 的 Project Alpha 预算案例中，代理做对了哪一步？",
        "options": [
          "把 €50,000 与 €65,000 取平均以折中",
          "识别提案与最终财报的矛盾，并优先采用更可靠的财报数字 €65,000",
          "丢弃财报，因为提案更早提交",
          "要求用户重新提问以澄清"
        ],
        "answer": 1,
        "explain": "原书第 217 页写到：金融分析师问 Project Alpha 的第一季度预算，系统取回提案的 €50,000 与最终财报的 €65,000；Agentic RAG 识别矛盾、把财报作为更可靠来源，并把核实后的数字交给 LLM，从而保证答案基于最准确的数据。"
      },
      {
        "q": "LangChain 示例中 CharacterTextSplitter(chunk_size=500, chunk_overlap=50) 与 prompt 中的「Use three sentences maximum」分别对应原书的哪两个设计关注点？",
        "options": [
          "前者是分块策略以保住上下文，后者是约束生成简洁可控",
          "前者控制向量维度，后者控制检索阈值",
          "前者决定 HNSW 层数，后者决定 BM25 词频",
          "两者都只是注释，不影响结果"
        ],
        "answer": 0,
        "explain": "原书强调分块要保住上下文与含义，示例用 chunk_size=500、chunk_overlap=50 切分 state_of_the_union.txt；生成模板则明确写「Use three sentences maximum and keep the answer concise」，是对生成长度与简洁性的约束，与检索参数无关。"
      }
    ],
    "project": {
      "title": "带来源仲裁的企业政策问答代理",
      "brief": "构建一个内部政策问答系统：向量检索负责召回，仲裁代理负责识别新旧版本与数值冲突、必要时调用实时工具补齐，回答必须附来源与日期，并用可度量的指标验证冲突处理是否有效。",
      "steps": [
        "用 TextLoader 收集 HR 与技术政策文档，以 CharacterTextSplitter(chunk_size=500, chunk_overlap=50) 分块，存入 Weaviate（OpenAIEmbeddings，by_text=False），保留每个块的标题、生效日期与 URL 元数据。",
        "实现标准 RAG 基线：retrieve → generate 两节点 StateGraph，prompt 要求最多三句话且不知道就说不知道，记录基线在冲突问题上的表现。",
        "加入仲裁代理：检索后按元数据比较生效日期，丢弃过期版本；对同一字段出现不同数值的情况，按来源权威级别排序并输出冲突处理理由。",
        "实现知识缺口检测：当检索结果的语义距离超过 VECTOR_DISTANCE_THRESHOLD = 0.7 或相似度Top-K=5内无相关块时，改调实时搜索工具，把新资料标注为 external 后再送 LLM。",
        "构造 20 道测试题，其中 8 道刻意包含新旧版本或相互矛盾的数值，统计仲裁前后答案正确率、引用来源可核查率与平均延迟。"
      ],
      "acceptance": [
        "8 道冲突题中，仲裁后至少 7 道选中了权威且最新的来源，并在回答中给出来源 URL 与生效日期。",
        "知识缺口场景下系统确实调用了实时搜索工具，且回答明确区分 internal 与 external 来源；未发生无效循环。",
        "对比基线，仲裁版的冲突题正确率提升且平均延迟不超过基线的 2 倍，指标来自同一份 20 题测试集。"
      ]
    }
  }
});
