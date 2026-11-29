window.DEEP = window.DEEP || {};
Object.assign(window.DEEP, {
  "1": {
    sections: [
      {
        heading: "模式概览（Pattern Overview）",
        body: "提示链又称 Pipeline 模式，主张把一次难以完成的复杂任务拆成一串更小、更明确的子问题，每个子问题由专门的 prompt 处理，上一步输出作为下一步输入。原书强调，这种「分而治之」带来模块化与可调试性：每一步都能单独设计、优化和检查，模型每次只需聚焦一个方面。上下文与结果沿链传递，形成依赖关系，使模型能在既有成果上逐步逼近答案。链上每一节点还可以调用外部系统、API 或数据库，把内部训练数据之外的知识引入过程。正因如此，提示链不只是拆题技巧，更是构建 AI agent 的基础：agent 借此自主规划、推理并在动态环境中决策，让工作流更接近人类的多步思考方式。原书把它视为后续 Reflection、Planning、Multi-Agent 等模式的地基。"
      },
      {
        heading: "单次提示的局限（Limitations of single prompts）",
        body: "原书列举了单一复杂 prompt 的五类失效：指令忽视（模型顾此失彼，漏掉部分约束）、上下文漂移（丢失开头设定）、错误传播（早期偏差被后续步骤放大）、需要更长上下文窗口却信息不足，以及认知负荷升高带来的幻觉。典型例子是让模型一次性完成「分析市场研究报告、总结发现、找出带数据点的趋势、起草邮件」：它可能总结得不错，却抽不出数据或写不好邮件。这些失效并非偶发，而是单条 prompt 同时承载多个约束与顺序推理的必然结果。原书据此指出，单体 prompt 难以有效管理多重约束，输出因此不可靠；把任务拆开后，每一步的目标与评价标准都变得清晰，问题才能被定位到具体环节。"
      },
      {
        heading: "顺序分解与结构化输出（Enhanced Reliability Through Sequential Decomposition & The Role of Structured Output）",
        body: "原书用同一份市场报告演示三步流水线：第一步 prompt 为「Summarize the key findings of the following market research report: [text]」（意为：总结以下市场研究报告的关键发现：[text]），第二步「Using the summary, identify the top three emerging trends and extract the specific data points that support each trend: [output from step 1]」（意为：根据上述摘要，识别最重要的三个新兴趋势，并提取支撑每个趋势的具体数据点：[第 1 步的输出]），第三步「Draft a concise email to the marketing team that outlines the following trends and their supporting data: [output from step 2]」（意为：起草一封发给市场团队的简明邮件，概述以下趋势及其支撑数据：[第 2 步的输出]）。每步更简单、歧义更少，认知负荷随之下降。原书还建议给每步分配角色，如 Market Analyst、Trade Analyst、Expert Documentation Writer，以降低偏差。可靠性高度依赖步骤间数据的完整性：若上一步输出含糊，下一步会因错误输入失败。因此要把趋势结果写成 JSON，例如 AI-Powered Personalization 对应「73% 的消费者更愿意与使用个人信息提升购物体验的品牌做生意」，Sustainable and Ethical Brands 对应「有 ESG 声明的产品五年增长 28%，无此声明的为 20%」。机器可读的格式让数据能被精确解析并无歧义地插入下一条 prompt。"
      },
      {
        heading: "实际应用与用例（Practical Applications & Use Cases）",
        body: "原书给出七类用例。信息处理工作流把「抽取文本—摘要—抽实体—检索知识库—生成报告」串成五步；复杂问答先拆分问题（如 1929 年股灾成因与政府政策回应），再分别检索、最后综合；数据抽取与转换对发票等 unstructured 来源反复提取、校验缺失字段；内容生成按「出 5 个点子—选一个—写大纲—逐节起草—通读润色」推进；带状态的对话 agent 每轮把历史与实体带入新 prompt；代码生成按理解需求、写草稿、找问题、改写、补测试分步；多模态推理则先读图与标签，再用表格解释。原书特别指出，研究类任务常是混合结构：并行抓取各来源，随后把汇总、综合、复核这些有依赖的步骤交给提示链。"
      },
      {
        heading: "动手代码示例（Hands-On Code Example）",
        body: "原书以 LangChain 的 LCEL 演示两步链，并说明可先用 LangGraph 处理有状态与循环的场景，但示例只做线性序列。安装命令为 pip install langchain langchain-community langchain-openai langgraph，langchain-openai 可替换成其他模型提供方。代码用 ChatPromptTemplate 定义抽取 prompt 与转换 prompt，用 StrOutputParser 把消息转成字符串，先构造 extraction_chain，再以 {'specifications': extraction_chain} 的形式把它的输出喂给 prompt_transform，组成 full_chain。输入是一台笔记本的描述：3.5 GHz 八核处理器、16GB 内存、1TB NVMe SSD，最终打印含 cpu、memory、storage 三个键的 JSON 字符串。原书借这个例子说明 LCEL 如何用管道符把多个步骤与模型优雅地串起来，并强调 API key 需写入 .env。"
      },
      {
        heading: "上下文工程与提示工程（Context Engineering and Prompt Engineering）",
        body: "原书把上下文工程定义为在模型生成 token 之前，系统性地设计、构建并交付完整信息环境，主张输出质量更多取决于上下文的丰富度而非模型架构本身。它比只优化单条提问措辞的提示工程更宽：包括定义操作参数的 system prompt（原书例句「You are a technical writer; your tone must be formal and precise.」（意为：你是一名技术写作者；语气必须正式而精确。））、检索到的文档、工具输出（如查询日历得到用户空闲时段），以及用户身份、交互历史、环境状态等隐式数据。一个上下文工程化的 agent 不会只回答问题，而会先整合日历空闲、与邮件收件人的关系、既往会议纪要，再产出个性化回答。「工程」意味着在运行时搭建稳健的抓取与转换管道，并建立反馈回路；原书举例 Google 的 Vertex AI prompt optimizer 可用样本输入与评估指标批量调优 system instruction，从而跨模型适配而无需大量手工改写。"
      },
      {
        heading: "一览：是什么、为什么、经验法则（At a Glance: What, Why, Rule of Thumb）",
        body: "原书「At a Glance」用三问收束。What：复杂任务塞进单条 prompt 会让模型不堪重负，认知负荷升高，出现漏指令、丢上下文与错误信息，性能显著下降。Why：提示链把大问题拆成一串相互连接的小任务，每步用聚焦的 prompt 完成特定操作，输出传给下一步形成逻辑工作流，模块化、分而治之让过程更易管理、更易调试，也便于在步骤间插入外部工具或结构化数据格式，是构建能规划、推理、执行复杂工作流的 agent 系统的基础。Rule of thumb：当任务对单条 prompt 太复杂、包含多个明显不同的处理阶段、步骤间需要与外部工具交互，或要构建需要多步推理并维护状态的 agent 时，就用这个模式。原书配图把链条画成 agent 依次接收提示、各自输出成为下一环输入。"
      },
      {
        heading: "关键要点（Key Takeaways）",
        body: "原书归纳四条：提示链把复杂任务拆成一串更小、更聚焦的步骤，因此也常叫 Pipeline 模式；链上每一步是一次 LLM 调用或处理逻辑，并以上一步输出为输入；它提升了与语言模型交互的可靠性和可管理性；LangChain/LangGraph 与 Google ADK 提供了定义、管理和执行多步序列的稳健工具。此外，原书在正文中反复强调两点：步骤间传递的数据应尽量结构化，否则后一步会因输入歧义而失败；每一步可赋予不同角色，让模型更专注于单一职责。这些要点共同说明，提示链的价值并非「多问几次」，而是把不确定性拆到可以被单独检查和替换的粒度。"
      },
      {
        heading: "结论（Conclusion）",
        body: "原书结论称，通过把复杂问题分解为更简单、可管理的子任务，提示链为引导 LLM 提供了稳健框架；这种分而治之让模型一次只专注一个操作，显著提升输出的可靠性与可控性。作为基础模式，它支撑起能多步推理、集成工具、管理状态的高级 AI agent。掌握提示链被视为构建稳健、具备上下文感知能力系统的关键，因为这类系统要执行的工作流远超单条 prompt 的能力范围。结束语还把它与上下文工程呼应：只有把 agent 所需的信息环境搭建完整，链条各步才真正可用；因此提示链既是控制流结构，也是承载上下文工程的骨架。"
      }
    ],
    deepIdea: [
      "原书论证的起点是「一条 prompt 干不完」：面对分析市场研究报告、总结发现、识别带数据点的趋势并起草邮件这类多面任务，单条 prompt 会同时触发指令忽视、上下文漂移、错误传播、上下文不足与幻觉。它给出的三步措辞极其具体——先「Summarize the key findings of the following market research report: [text]」（意为：总结以下市场研究报告的关键发现：[text]），再「Using the summary, identify the top three emerging trends and extract the specific data points that support each trend」（意为：根据上述摘要，识别最重要的三个新兴趋势，并提取支撑每个趋势的具体数据点），最后「Draft a concise email to the marketing team」（意为：起草一封发给市场团队的简明邮件）。每一步还可指定角色：Market Analyst、Trade Analyst、Expert Documentation Writer。分解后每步目标单一、歧义减少，认知负荷下降，整体可靠性随之提高。",
      "机制上，原书把链条当作计算流水线：每个函数做特定操作再把结果交给下一个。为保证交接不失真，它要求中间结果采用结构化格式，并给出一个 JSON：trend_name 为 AI-Powered Personalization 时，supporting_data 是「73% 的消费者更愿意与使用个人信息让购物体验更相关的品牌做生意」；trend_name 为 Sustainable and Ethical Brands 时，supporting_data 是「有 ESG 声明的产品过去五年销售增长 28%，没有的为 20%」。动手示例用 LCEL 搭两步链，输入「The new laptop model features a 3.5 GHz octa-core processor, 16GB of RAM, and a 1TB NVMe SSD」（意为：这款新笔记本配备 3.5 GHz 八核处理器、16GB 内存和 1TB NVMe 固态硬盘），先抽取规格再转成含 cpu、memory、storage 的 JSON，依赖 pip install langchain langchain-community langchain-openai langgraph。",
      "边界条件同样明确：链条可靠性取决于最弱的一环，任何含糊的中间输出都会让下一步因错误输入而失败；步骤越多，潜在故障点越多。原书还指出，纯提示工程不够，必须配套上下文工程——system prompt、检索文档、工具输出、隐式状态共同构成信息环境，并用 Vertex AI prompt optimizer 这样的调优系统建立反馈回路。OCR 场景最能说明组合拳：先由 LLM 抽取表单文字，再把「one thousand and fifty」规范化为 1050，精确算术则交给外部计算器工具，因为 LLM 不擅长精确计算。结论是单条查询难以稳定得到这种结果，必须由分解、结构化与外部工具共同兜底。"
    ],
    useCases: [
      {
        title: "信息处理工作流",
        detail: "原书给出五步链：Prompt 1 从 URL 或文档抽取文本；Prompt 2 对清洗后的文本做摘要；Prompt 3 从摘要或原文抽取姓名、日期、地点等实体；Prompt 4 用实体检索内部知识库；Prompt 5 把摘要、实体与检索结果合并成最终报告。每一步的输入都是上一步输出，常用于自动内容分析、AI 研究助手与复杂报告生成。"
      },
      {
        title: "复杂问答",
        detail: "面对「1929 年股市崩盘的主要原因是什么，政府政策如何回应？」这类问题，链先识别核心子问题（崩盘成因、政府回应），再分别检索两方面信息，最后把两路结果综合成对原问题的连贯回答。原书指出，当单个数据点不足以作答、必须走一串逻辑步骤或整合多样来源时，就需要这种多步推理与信息综合。"
      },
      {
        title: "数据抽取与转换",
        detail: "对发票、表单、邮件等 unstructured 来源迭代抽取：先抽 name、address、amount 等字段，再检查字段是否齐全、格式是否合规；若缺失或格式错误，构造新 prompt 专门找回这些信息并附上失败尝试的上下文，校验通过后再输出。原书以 PDF 表单 OCR 为例，说明抽取、规范化与外部计算器串联才能得到可靠结果。"
      },
      {
        title: "内容生成工作流",
        detail: "先基于用户兴趣生成 5 个主题想法，由用户或系统选一个；据此写详细大纲；再按大纲第一点、第二点逐节起草，每节把前一节作为上下文；最后通读全稿，按连贯性、语气与语法润色。原书称此流程广泛用于 creative narratives、技术文档与其他结构化文本内容的自动撰写。"
      },
      {
        title: "代码生成与细化",
        detail: "把功能实现拆成五步：理解用户需求并生成伪代码或提纲；按提纲写初稿；用静态分析工具或另一次 LLM 调用找出潜在错误与改进点；据问题重写；补文档或测试用例。原书强调，这种模块化既降低每一步的操作复杂度，也允许在模型调用之间插入确定性逻辑做中间处理与校验。"
      }
    ],
    tradeoffs: [
      {
        aspect: "可靠性",
        detail: "原书核心论据是分解降低认知负荷、提升控制力：单 prompt 的多约束容易被忽视，链式每步只做一件事，输出质量更稳。但它同时指出可靠性取决于步骤间数据完整性，前一步的错误会传播并放大，因此必须用 JSON/XML 等结构化格式交接，并在关键节点校验。"
      },
      {
        aspect: "延迟 / 吞吐",
        detail: "原书未直接量化延迟，但明确指出链条是顺序处理，每多一步就多一次模型调用与交接；研究类任务因此采用「独立抓取并行、依赖的综合与复核串行」的混合结构。工程补充：串行步数直接叠加模型响应时间，可用流式输出或缓存缓解。"
      },
      {
        aspect: "成本 / 复杂度",
        detail: "原书指出需要 LangChain、LangGraph、Google ADK 等框架管理控制流、状态与组件集成，复杂架构下这种管理本身就是成本；上下文工程还要求建运行时抓取管道与反馈回路。收益是每步可独立调试与替换，不必重写整条提示。"
      },
      {
        aspect: "可维护性",
        detail: "原书强调模块化与清晰性：每步可定制角色（如 Market Analyst、Trade Analyst），失败可定位到具体环节。但它也警告链越长越脆弱，任何一环输出含糊都会拖垮下游，因此维护重点在中间表示的质量而非单纯增加步数。"
      }
    ],
    codeExamples: [
      {
        framework: "LangChain（LCEL）",
        title: "两步提示链：抽取规格并转成 JSON",
        code: `from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

llm = ChatOpenAI(temperature=0)

prompt_extract = ChatPromptTemplate.from_template(
    "Extract the technical specifications from the following text:\\n\\n{text_input}"
)
prompt_transform = ChatPromptTemplate.from_template(
    "Transform the following specifications into a JSON object with 'cpu', 'memory', and 'storage' as keys:\\n\\n{specifications}"
)
extraction_chain = prompt_extract | llm | StrOutputParser()
full_chain = (
    {"specifications": extraction_chain}
    | prompt_transform | llm | StrOutputParser()
)
input_text = "The new laptop model features a 3.5 GHz octa-core processor, 16GB of RAM, and a 1TB NVMe SSD."
final_result = full_chain.invoke({"text_input": input_text})
print(final_result)`,
        note: "出自原书 Hands-On Code Example，演示用 LCEL 把「抽取」与「转 JSON」两步串成 full_chain；依赖 langchain、langchain-community、langchain-openai、langgraph 与 OPENAI_API_KEY（原书建议写入 .env）。langchain-openai 可换为其他模型提供方。"
      }
    ],
    pitfalls: [
      "指令忽视：单条复杂 prompt 中模型会漏掉部分约束，原书的市场报告例子里就可能总结尚可但抽不出数据点、邮件写得不对。",
      "上下文漂移与错误传播：模型可能丢失最初设定，早期步骤的偏差会沿链放大，因此要在关键节点校验中间输出。",
      "中间结果格式含糊：若上一步输出难以解析，下一步会因错误输入失败；原书强调必须用 JSON 或 XML 等结构化格式交接。",
      "上下文窗口与幻觉：任务需要更长上下文却信息不足时，认知负荷会抬高幻觉概率；单 prompt 无法靠堆砌指令解决。",
      "链越长越脆弱：原书以 Role of Structured Output 一节提醒，可靠性高度依赖每一步交接的数据完整性，不能只靠增加步数。"
    ],
    deepQuiz: [
      {
        q: "原书的市场报告例子里，让模型一次完成总结、识别趋势、抽数据点并起草邮件，最可能被归为哪一类失效？",
        options: ["仅仅是上下文窗口太短", "指令忽视等多重约束顾此失彼，且错误会沿步骤传播", "模型温度设置过高导致的随机性", "工具调用权限不足"],
        answer: 1,
        explain: "原书明确指出，多面任务塞进单条 prompt 会引发指令忽视、上下文漂移、错误传播、上下文不足与幻觉；它可能总结得好，却抽不出数据或写不好邮件。拆分后每步目标单一，才能把问题定位到具体环节。"
      },
      {
        q: "原书要求趋势识别步骤输出 JSON（如含 73% 与 28% 的 supporting_data），其直接作用是什么？",
        options: ["让邮件写得更客气", "让数据机器可读、可精确解析并无歧义地插入下一条 prompt", "减少模型调用次数", "替代外部计算器完成算术"],
        answer: 1,
        explain: "原书 The Role of Structured Output 一节说明，链条可靠性取决于步骤间数据完整性；JSON/XML 让数据被精确解析并插入下一步，避免自然语言解释带来的歧义，73% 与 28% 这类数字必须原样传递。"
      },
      {
        q: "在 PDF 表单 OCR 场景中，原书为何把「one thousand and fifty」规范化为 1050 后再交给外部计算器？",
        options: ["为了让 prompt 更短", "因为 LLM 不擅长精确计算，分解后由规范化与工具各司其职", "因为计算器只接受中文数字", "因为结构化输出会丢失数字"],
        answer: 1,
        explain: "原书称 LLM 执行精确数学计算是一大挑战，因此链上先做文本抽取与数据规范化，再把识别出的运算交给外部 calculator tool 并把精确结果接回。这是提示链与工具使用组合的典型例证。"
      }
    ],
    project: {
      title: "市场情报简报流水线",
      brief: "构建一个输入原始调研文本、输出可核验简报邮件的项目：用提示链把摘要、趋势抽取、结构化校验、邮件起草分开，趋势必须以 JSON 交接并附数据点，最后生成给市场团队的邮件。解决一次 prompt 既总结又抽数又写邮件时容易丢约束的问题。",
      steps: [
        "定义三步 prompt：Summarize key findings、Identify top three trends with supporting data、Draft email，逐步固定措辞。",
        "为趋势步骤规定 JSON schema（trend_name、supporting_data），并写解析器校验字段与数字格式。",
        "用 LangChain LCEL 串联 extraction_chain 与 full_chain，输入替换为自己的调研文本。",
        "在步骤间插入确定性校验：缺字段或格式错误时触发一次带失败上下文的重试，上限 2 次。",
        "对同一批 10 份文本分别跑单 prompt 基线与链式实现，比较数据点抽取完整率。"
      ],
      acceptance: [
        "三条 prompt 的顺序与输入输出依赖正确，full_chain.invoke 能输出含指定键的 JSON。",
        "10 份测试文本中，链式实现抽出的带数据点趋势数量不低于单 prompt 基线的 1.5 倍。",
        "人为注入一份缺字段的输入，校验层能捕获并重试，最终邮件不出现占位符或编造数字。"
      ]
    }
  },
  "2": {
    sections: [
      {
        heading: "模式概览（Routing Pattern Overview）",
        body: "原书指出，提示链适合确定性线性流程，但真实 agent 常要依据环境状态、用户输入或上一步结果在多个动作间裁决，这就需要 routing。它把条件逻辑引入 agent 的运行框架，让执行从固定路径变为动态评估后选择后续动作。原书的客服例子先分类意图：check order status 交给订单数据库工具链，product information 走商品目录搜索，technical support 进入排障指南或转人工，意图不清则转澄清子 agent 或提示链。核心是一个执行评估并引导流程的机制，它可放在任务起点、处理链中途或子程序中选工具的位置。与单纯线性执行相比，routing 让系统具备上下文感知与灵活响应能力。"
      },
      {
        heading: "路由决策的四种机制（LLM-based, Embedding-based, Rule-based, ML Model-Based Routing）",
        body: "原书列出四类实现。LLM-based routing 直接提示模型分析输入并输出标识符，例如「Analyze the following user query and output only the category: 'Order Status', 'Product Info', 'Technical Support', or 'Other'」（意为：分析以下用户查询，只输出类别：'Order Status'（订单状态）、'Product Info'（产品信息）、'Technical Support'（技术支持）或 'Other'（其他）），系统读取输出后决定流向。Embedding-based routing 把查询转成向量（参见第 14 章 RAG），与各条路线的 embedding 比相似度，适合按语义而非关键词路由。Rule-based routing 用 if-else、switch 等预设规则，基于关键词、模式或结构化数据，速度更快、更确定，但面对细微或新颖输入不够灵活。ML model-based routing 则用少量标注样本监督微调一个判别式分类器，决策逻辑编码在学到的权重里；LLM 只可能用于生成合成训练数据，不参与实时路由决策。"
      },
      {
        heading: "框架支持与插入位置（Frameworks and Junctures）",
        body: "原书说明 routing 可作用于三处：开头对主任务分类、链中途决定下一步、子程序里从给定工具集中选最合适的工具。LangChain、LangGraph 与 Google ADK 都提供定义条件逻辑的结构；LangGraph 基于状态的图架构尤其适合决策依赖系统累积状态的复杂场景，开发者把可能路径定义为节点间的转换函数或模型评估；ADK 则提供组织 agent 能力与交互模型的基础组件。原书强调，实现 routing 使系统摆脱确定性顺序处理，走向能响应多样输入与状态变化的自适应执行流，这也是构建响应式 agent 系统的关键控制机制。"
      },
      {
        heading: "实际应用与用例（Practical Applications & Use Cases）",
        body: "原书列举：虚拟助手或 AI tutor 先分析自然语言查询，决定调用检索工具、转人工，还是按学员表现选择课程下一模块；自动化数据管线按内容、元数据或格式把邮件、工单、API payload 分派给销售线索流程、JSON/CSV 转换函数或紧急升级路径；多工具系统中由 router 把任务交给搜索、摘要、分析中最合适的 agent；AI 编程助手先识别编程语言与意图（debug、explain、translate）再交给专用工具。原书总结，routing 提供的逻辑仲裁能力把 agent 从静态序列执行者变成能应变、能按情境定制响应的系统。"
      },
      {
        heading: "动手代码示例：LangChain（Hands-On Code Example (LangChain)）",
        body: "原书演示一个「coordinator」把请求按意图分派给模拟子 agent：先 pip install langchain langgraph google-cloud-aiplatform langchain-google-genai google-adk deprecated pydantic。用 ChatGoogleGenerativeAI(model=\"gemini-2.5-flash\", temperature=0) 初始化模型，coordinator_router_prompt 用 system 消息规定：订机票或酒店输出 'booker'，其他信息问题输出 'info'，不清则输出 'unclear'，且 ONLY output one word。三个 handler 函数分别返回模拟结果。RunnableBranch 依据 x['decision'].strip() 选择分支，默认落到 unclear；coordinator_agent 把 decision 与原始 request 一起传入分支并抽取 output。main 用「Book me a flight to London.」（意为：帮我订一张去伦敦的机票。）「What is the capital of Italy?」（意为：意大利的首都是哪里？）「Tell me about quantum physics.」（意为：给我讲讲量子物理。）三条请求演示分流。"
      },
      {
        heading: "动手代码示例：Google ADK（Hands-On Code Example (Google ADK)）",
        body: "原书第二份代码用 ADK 的声明式结构实现同一思路：booking_handler 与 info_handler 用 FunctionTool 包装成 booking_tool、info_tool，再装备给名为 Booker 与 Info 的 LlmAgent（model 为 gemini-2.0-flash）。父 agent Coordinator 的 instruction 要求它只分析请求并委派：订票委托 Booker，其他信息问题委托 Info；因为设置了 sub_agents，ADK 默认启用 LLM-driven delegation（Auto-Flow）。InMemoryRunner 配合 uuid 生成的 session_id 执行，遍历 runner.run 产生的 event 取最终响应。main 跑四条请求：巴黎酒店、世界最高峰、随机事实、下月东京航班。原书提醒 unclear_handler 虽作为兜底定义，但当前 coordinator 逻辑并未显式在委派失败时调用它。"
      },
      {
        heading: "一览：是什么、为什么、经验法则（At a Glance）",
        body: "What：agent 必须应对单一线性流程处理不了的输入与情境，缺少选择正确工具或子过程的机制时，系统会僵化、不自适应。Why：routing 把条件逻辑引入运行框架，先分析输入判断意图或性质，再动态把控制权交给最合适的专用工具、函数或子 agent；决策可由 LLM 提示、预定义规则或 embedding 相似度驱动，从而把静态路径变成灵活、上下文感知的工作流。Rule of thumb：当 agent 必须根据用户输入或当前状态在多个不同工作流、工具或子 agent 间选择时使用，尤其适合需要对进来的请求做分诊或分类的场景，例如客服机器人区分销售咨询、技术支持与账户管理问题。原书配图为「用 LLM 作 Router」的路由模式。"
      },
      {
        heading: "关键要点（Key Takeaways）",
        body: "原书归纳：routing 让 agent 基于条件对工作流下一步做动态决策；它使 agent 能处理多样输入并调整行为，超越线性执行；路由逻辑可用 LLM、规则系统或 embedding 相似度实现；LangGraph 与 Google ADK 提供结构化的定义与管理方式，但架构路径不同。正文还补充，LLM 路由的提示应约束输出为一个类别标识符，规则路由更快但灵活性差，基于 embedding 的语义路由按意义而非关键词决策，而监督微调的分类器把逻辑固化在权重里、推理时不生成文本。"
      },
      {
        heading: "结论（Conclusion）",
        body: "原书称 routing 是构建真正动态、响应式 agent 系统的关键一步：它让 agent 智能决定如何处理信息、回应用户并使用可用工具或子 agent，应用覆盖客服聊天机器人到复杂数据管线。LangChain 与 Google ADK 展示两种有效路径：LangGraph 的图结构以可视化、显式方式定义状态与转换，适合路由逻辑复杂、多步的工作流；ADK 侧重定义离散能力（Tools），依赖框架把请求路由到合适的工具处理器，对能力集合明确的 agent 更简单。掌握 routing 是构建能按情境导航不同场景、提供定制响应的稳健应用的核心。"
      }
    ],
    deepIdea: [
      "原书用客服 agent 说明为什么要路由：面对 check order status、product information、technical support 与意图不明四类请求，逐类交给订单数据库工具链、商品目录搜索、排障指南或人工升级、澄清子 agent，而不是默认走同一条预设回答路径。它进一步给出 LLM 路由的具体 prompt 措辞——「Analyze the following user query and output only the category: 'Order Status', 'Product Info', 'Technical Support', or 'Other'」（意为：分析以下用户查询，只输出类别：'Order Status'（订单状态）、'Product Info'（产品信息）、'Technical Support'（技术支持）或 'Other'（其他））——系统只读这个类别标签来决定流向。这种「先分类、再执行」的仲裁，是把静态执行者变成情境感知系统的关键。",
      "机制上，原书强调选择机制的多样性：embedding-based 路由把查询转成向量与各路线 embedding 比对，适合语义而非关键词匹配；rule-based 用 if-else/switch，更快更确定但难处理新颖输入；ML model-based 用少量标注语料监督微调判别式分类器，决策写在权重里，LLM 顶多离线生成合成数据，不参与实时决策。路由还能插在起点、链中途或子程序选工具处。LangGraph 因状态图而擅长依赖累积状态的决策，ADK 则用 Tools 与 sub_agents 承载委派。",
      "边界与权衡在结论中很明确：LangGraph 的显式状态与转换适合复杂多步路由，ADK 的工具式路由在离散动作集合明确时更简洁；规则路由虽快，但面对细微输入不够灵活，embedding 路由依赖路线向量的质量。原书的实现还暴露一个细节：LangChain 示例用 x['decision'].strip() 容忍模型输出首尾空白，ADK 示例虽定义 unclear_handler 兜底却没有在委派失败路径真正调用它。这些都说明路由不只是「选一条路」，还要处理分类输出清洗与兜底分支。"
    ],
    useCases: [
      {
        title: "虚拟助手与 AI 导师",
        detail: "在人机交互中，routing 先解释用户意图：一次自然语言分析决定是调用特定检索工具、升级到人工操作员，还是依据学员表现选择课程的下一模块。这使系统摆脱线性对话流，按上下文做出响应，而不是对所有输入套同一条回答路径。"
      },
      {
        title: "数据与文档处理管线",
        detail: "对进来的邮件、支持工单或 API payload，按内容、元数据或格式分类并分发：销售线索进入 ingestion 流程，JSON 与 CSV 各走对应的数据转换函数，紧急问题进入升级路径。routing 在这里充当分类与分发器，是自动化管线的前置控制层。"
      },
      {
        title: "多工具 / 多 agent 调度",
        detail: "在由搜索、摘要、分析等不同 agent 组成的研究系统里，router 按当前目标把任务交给最合适的 agent；AI 编程助手则先识别编程语言与用户意图（debug、explain、translate），再把代码片段交给正确的专用工具。"
      },
      {
        title: "客服工单分诊",
        detail: "原书在 Rule of Thumb 中点名：客服机器人需要区分销售咨询、技术支持与账户管理问题，再把请求送到对应工作流。对于意图不清的输入，还应像 Pattern Overview 那样转到澄清子 agent 或提示链，避免误分类直接变成错误答复。"
      }
    ],
    tradeoffs: [
      {
        aspect: "灵活性 vs 确定性",
        detail: "原书指出 LLM-based 路由能按语义灵活判断，rule-based 用 if-else/switch 更快更确定，但对细微或新颖输入不够灵活；ML model-based 把逻辑固化在微调权重里，推理时不生成文本。选择哪种机制本质是在适应性、延迟与可预测性之间取舍。"
      },
      {
        aspect: "延迟 / 成本",
        detail: "原书未给出量化数据，但 LLM 路由意味着分类调用先于业务执行，rule-based 则几乎无额外模型开销。工程补充：在高吞吐场景中可先用规则拦截明确意图，仅把模糊请求交给 LLM 分类器，以兼顾成本与覆盖率。"
      },
      {
        aspect: "可靠性",
        detail: "原书的 prompt 用「ONLY output one word」约束输出，代码又用 .strip() 清洗，说明分类结果本身可能带噪声；ADK 示例定义 unclear_handler 却未在委派失败时真正调用，提示兜底分支必须显式接上，否则误分类会直接变成错误结果。"
      },
      {
        aspect: "架构复杂度",
        detail: "原书结论称 LangGraph 的图结构可视化、显式，适合状态依赖的复杂路由；ADK 的工具式委派对能力集合明确的 agent 更简单。前者表达力强但需维护状态与转换，后者轻量但路由逻辑更多藏在框架与 instruction 里。"
      }
    ],
    codeExamples: [
      {
        framework: "LangChain / LangGraph",
        title: "coordinator 用 RunnableBranch 分派 booker / info / unclear",
        code: `from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough, RunnableBranch

llm = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0)
coordinator_router_prompt = ChatPromptTemplate.from_messages([
    ("system", """Analyze the user's request and determine which specialist handler should process it.
    - If the request is related to booking flights or hotels, output 'booker'.
    - For all other general information questions, output 'info'.
    - If the request is unclear, output 'unclear'.
    ONLY output one word: 'booker', 'info', or 'unclear'."""),
    ("user", "{request}")
])
coordinator_router_chain = coordinator_router_prompt | llm | StrOutputParser()
branches = {
    "booker": RunnablePassthrough.assign(output=lambda x: booking_handler(x['request']['request'])),
    "info": RunnablePassthrough.assign(output=lambda x: info_handler(x['request']['request'])),
    "unclear": RunnablePassthrough.assign(output=lambda x: unclear_handler(x['request']['request'])),
}
delegation_branch = RunnableBranch(
    (lambda x: x['decision'].strip() == 'booker', branches["booker"]),
    (lambda x: x['decision'].strip() == 'info', branches["info"]),
    branches["unclear"],
)
coordinator_agent = (
    {"decision": coordinator_router_chain, "request": RunnablePassthrough()}
    | delegation_branch | (lambda x: x['output'])
)`,
        note: "原书 Hands-On Code Example (LangChain) 的核心片段，handler 函数已省略；演示用 ChatGoogleGenerativeAI 分类后由 RunnableBranch 委派。依赖 langchain、langgraph、langchain-google-genai、google-adk 及 GOOGLE_API_KEY。"
      },
      {
        framework: "Google ADK",
        title: "Coordinator + Booker / Info 子 agent 的 Auto-Flow 委派",
        code: `from google.adk.agents import Agent
from google.adk.tools import FunctionTool

booking_tool = FunctionTool(booking_handler)
info_tool = FunctionTool(info_handler)
booking_agent = Agent(
    name="Booker", model="gemini-2.0-flash",
    description="Handles all flight and hotel booking requests by calling the booking tool.",
    tools=[booking_tool],
)
info_agent = Agent(
    name="Info", model="gemini-2.0-flash",
    description="Provides general information by calling the info tool.",
    tools=[info_tool],
)
coordinator = Agent(
    name="Coordinator", model="gemini-2.0-flash",
    instruction=(
        "You are the main coordinator. Your only task is to analyze incoming user requests "
        "and delegate them to the appropriate specialist agent. Do not try to answer directly.\\n"
        "- For booking flights or hotels, delegate to the 'Booker' agent.\\n"
        "- For all other general information questions, delegate to the 'Info' agent."
    ),
    description="A coordinator that routes user requests to the correct specialist agent.",
    sub_agents=[booking_agent, info_agent],
)`,
        note: "原书 Hands-On Code Example (Google ADK) 的核心片段；handler 函数与 InMemoryRunner 执行循环已省略。sub_agents 的存在启用 ADK 的 LLM-driven delegation（Auto-Flow），工具用 FunctionTool 包装函数。"
      }
    ],
    pitfalls: [
      "规则路由虽快，但原书指出它对细微或新颖输入不够灵活，关键词或 if-else 一旦覆盖不到就会误判。",
      "LLM 分类输出可能带空白或非预期词；原书代码特意写 x['decision'].strip()，并用 ONLY output one word 约束提示。",
      "兜底分支要真正接上：ADK 示例定义了 unclear_handler，但原书承认当前 coordinator 逻辑并未在委派失败时显式调用它。",
      "embedding 路由依赖查询与各路线 embedding 的相似度，路线语义相近时容易选错，原书把它定位为语义路由手段而非万能分类器。",
      "ML model-based 路由把逻辑固化在微调权重里，更新路由规则需要重新训练；原书强调它不使用推理时的生成模型做决策。"
    ],
    deepQuiz: [
      {
        q: "原书区分 ML model-based routing 与 LLM-based routing 的关键判据是什么？",
        options: ["前者更慢", "前者把决策写进监督微调后的权重，推理时不由生成模型执行 prompt", "前者必须使用 embedding", "前者只能处理订单类问题"],
        answer: 1,
        explain: "原书明确说，ML model-based 用判别式分类器在小规模标注语料上做监督微调，路由逻辑编码在学到的权重里；LLM 至多离线生成合成数据，不参与实时决策。这与每次推理都执行 prompt 的 LLM 路由本质不同。"
      },
      {
        q: "LangChain 示例为什么在 RunnableBranch 里写 x['decision'].strip() == 'booker'？",
        options: ["为了提高模型温度", "因为模型输出可能含首尾空白或格式噪声，需要先清洗再匹配", "因为 booker 分支需要原始字符串", "为了减少 API 调用次数"],
        answer: 1,
        explain: "原书代码注释特别标注了 Added .strip()：路由 prompt 虽要求 ONLY output one word，但模型输出仍可能带空白，直接比较会漏匹配。清洗后再比较是保障路由可靠的工程细节。"
      },
      {
        q: "原书认为 LangGraph 与 Google ADK 的路由实现最主要的架构差异是什么？",
        options: ["前者只能用 OpenAI 模型，后者只能用 Gemini", "前者用状态图显式定义状态与转换，后者侧重定义离散 Tools 并依赖框架委派", "前者不支持条件逻辑，后者支持", "两者完全相同"],
        answer: 1,
        explain: "结论指出，LangGraph 的图结构可视化、显式地定义状态与转换，适合复杂多步路由；ADK 侧重定义离散能力（Tools），依赖框架把请求路由到合适处理器，在动作集合明确时更简单。"
      }
    ],
    project: {
      title: "客服工单智能分诊台",
      brief: "实现一个请求入口：把用户消息分到订单查询、产品信息、技术支持与意图不明四类，分别交给订单库工具、目录检索、排障流程与澄清 agent。目标是避免一条万能 prompt 应付所有请求，并为低置信度分类保留澄清与人工通道。",
      steps: [
        "用原书的类别措辞写 system prompt，强制只输出 'Order Status' / 'Product Info' / 'Technical Support' / 'Other'。",
        "分别实现四类 handler：订单库查询、商品目录搜索、排障指南检索、澄清追问。",
        "用 LangChain RunnableBranch 或 ADK sub_agents + Auto-Flow 接上分类结果与 handler。",
        "对分类输出做 strip 与白名单校验，非法标签一律落到 Other/澄清分支。",
        "构造涵盖四类意图及模糊表达的测试集，统计分类准确率与误分到业务 handler 的比例。"
      ],
      acceptance: [
        "四类意图各 20 条测试样本中，分类准确率不低于 90%。",
        "故意输出带空格或非法类别标签时，路由不报错且进入澄清分支。",
        "四类 handler 均可被独立触发，日志能记录 decision 与实际执行的 handler 名称。"
      ]
    }
  },
  "3": {
    sections: [
      {
        heading: "模式概览（Parallelization Pattern Overview）",
        body: "原书指出，提示链处理顺序工作流、routing 处理路径选择，但许多任务包含可同时执行的子任务，并行化因此变得关键。它指同时执行多个 LLM 调用、工具使用甚至整个子 agent，而不是等一步完成再开始下一步。原书用研究 agent 对比：顺序做法是搜来源 A、摘要 A、搜来源 B、摘要 B、最后综合；并行做法是同时搜 A 与 B，两者完成后同时摘要，综合仍串行等待并行步骤结束。核心是识别不依赖其他部分输出的工作段并同时执行，尤其适合有延迟的外部服务，可并发发出多个请求。实现通常需要支持异步执行或多线程/多进程的框架。"
      },
      {
        heading: "框架支持与并发机制（Framework Support: LCEL, LangGraph, Google ADK）",
        body: "原书说明：LangChain 的 LCEL 把 runnable 组合进字典或列表结构，作为输入传给后续组件时，运行时会并发执行其中的 runnable；LangGraph 则从图拓扑上支持并行，让多个无顺序依赖的节点从同一状态转换触发，各自独立执行后在汇合点聚合；Google ADK 提供原生机制，支持多个 agent 并发运行，提升复杂多 agent 系统的效率与可扩展性。原书强调并行化对涉及多个独立查询、计算或外部服务交互的任务尤其重要，是优化 agent 性能的关键技术。"
      },
      {
        heading: "异步并发与真正并行的区别（Async Concurrency vs Parallelism）",
        body: "原书在代码讲解中特意澄清：asyncio 提供的是并发而非并行。它在单线程上用事件循环在任务空闲（例如等待网络请求）时切换，制造多个任务同时推进的效果，但代码仍由一个线程执行，受 Python GIL 约束。这一点对 agent 场景尤为重要：多数并行化收益来自等待外部 API 时把空档让给其他任务，而不是 CPU 层面的同时计算。因此原书把并行化的价值定位在降低总等待时间、提升响应速度，而不是突破单线程计算能力。"
      },
      {
        heading: "实际应用与用例（Practical Applications & Use Cases）",
        body: "原书列七类：研究公司时同时搜新闻、拉股票数据、查社交媒体提及、查公司数据库；分析客户反馈时对一批条目同时做情感分析、关键词抽取、分类与紧急问题识别；旅行规划 agent 同时查机票、酒店、本地活动与餐厅；写营销邮件时并行生成主题行、正文、配图与 CTA 文案；校验用户输入时同时检查邮箱格式、手机号、地址库与脏话；多模态处理时并行分析文本情感/关键词与图像物体/场景；A/B 测试中同时用不同 prompt 或模型生成三个标题以便择优。"
      },
      {
        heading: "动手代码示例：LangChain（Hands-On Code Example (LangChain)）",
        body: "原书用 RunnableParallel 把三条独立链打包：summarize_chain 用「Summarize the following topic concisely」（意为：简明扼要地总结以下主题），questions_chain 用「Generate three interesting questions about the following topic」（意为：针对以下主题生成三个有趣的问题），terms_chain 用「Identify 5-10 key terms ... separated by commas」（意为：从以下主题中识别 5–10 个关键词，用逗号分隔），模型为 gpt-4o-mini、temperature=0.7。map_chain 把三者与 RunnablePassthrough 的原 topic 一起放入字典；synthesis_prompt 接收 summary、questions、key_terms、topic 生成综合回答；full_parallel_chain = map_chain | synthesis_prompt | llm | StrOutputParser()，用 await ...ainvoke(topic) 异步执行。测试话题是「The history of space exploration」。原书强调这展示了多个 LLM 调用同时发生、最后一次调用汇总的核心思想。"
      },
      {
        heading: "动手代码示例：Google ADK（Hands-On Code Example (Google ADK)）",
        body: "原书第二个示例用 ADK 原语搭研究流水线：三个 LlmAgent 分别研究 renewable energy sources、electric vehicle technology、carbon capture methods，均用 gemini-2.0-flash 与 google_search，指令要求「1-2 sentences」「Output *only* the summary」，并把结果写入 output_key（renewable_energy_result 等）。ParallelAgent 名为 ParallelWebResearchAgent，并发运行三个研究者，全部写入 state 后结束。SynthesisAgent 按小标题整合，并强调「response MUST be grounded exclusively on the information provided」（意为：回复必须完全以所提供的信息为依据），不得加入外部知识。最后 SequentialAgent（ResearchAndSynthesisPipeline）先跑并行研究、再跑合并，并设为 root_agent。"
      },
      {
        heading: "一览：是什么、为什么、经验法则（At a Glance）",
        body: "What：纯顺序执行让每个任务等待前一个完成，总耗时是各任务时长之和，在调用外部 API 或查询多个数据库时成为明显瓶颈。Why：并行化让工作流中互不依赖的组件（工具调用、LLM 调用）同时执行，主过程发起多个子任务并等齐后再进入下一步，从而大幅缩短总执行时间。Rule of thumb：当工作流含多个可同时运行的独立操作时使用，例如从多个 API 取数、处理不同数据块，或生成多份内容供后续综合。原书配图为 Parallelization design pattern。"
      },
      {
        heading: "关键要点（Key Takeaways）",
        body: "原书归纳：并行化并发执行独立任务以提升效率；对等待外部资源（API 调用）的任务尤其有用；采用并发/并行架构会带来显著复杂性与成本，影响设计、调试与日志等环节；LangChain 与 Google ADK 都内置支持；LCEL 中 RunnableParallel 是关键构造；ADK 还可通过 LLM-Driven Delegation，由 Coordinator 识别独立子任务并交给专用 sub-agent 并发处理。结论补充：把并行与顺序（chaining）、条件（routing）控制流结合，才能构建高性能系统。"
      },
      {
        heading: "结论（Conclusion）",
        body: "原书称并行化是通过并发执行独立子任务来优化计算工作流的方法，能降低总体延迟，尤其适合多次模型推理或外部服务调用。框架机制不同：LangChain 用 RunnableParallel 显式定义并同时执行多条处理链；ADK 则通过多 agent 委派，由主协调模型把子任务分配给可并发运行的专用 agent。把并行处理与顺序链、条件路由整合，就能构造能高效管理多样复杂任务的高性能计算系统。"
      }
    ],
    deepIdea: [
      "原书用研究 agent 的对比把并行化的收益具体化：顺序路径是「搜来源 A→摘要 A→搜来源 B→摘要 B→综合」，共五步；并行路径是「同时搜 A 与 B→两者完成后同时摘要 A 与 B→综合」，只需三个阶段，其中综合仍必须等待前两步结束。它强调判断标准是「不依赖其他部分输出」，对有网络延迟的外部 API 或数据库尤其有效——并发发出请求可以把多段等待压缩成一次最长等待。ADK 示例进一步把这一思想扩展到三个子 agent：renewable energy、electric vehicle、carbon capture 各由专用研究者用 google_search 独立调研。",
      "机制上，LangChain 用 RunnableParallel 把 summarize_chain、questions_chain、terms_chain 与 RunnablePassthrough 的原 topic 放进字典并发执行，再交给 synthesis_prompt 汇总，模型为 gpt-4o-mini、temperature=0.7，测试话题「The history of space exploration」。ADK 则用 output_key 把三个研究者的摘要写入 state，由 ParallelWebResearchAgent 并发调度，SynthesisAgent 按小标题整合且必须 exclusively grounded on the provided summaries，最后 SequentialAgent 把「并行研究→合并」编排成流水线并设为 root_agent。",
      "原书特别提醒边界：asyncio 只是并发而非真正并行，仍受单线程与 GIL 约束，收益主要来自 I/O 等待；Key Takeaways 明确指出并发架构在设计、调试与日志方面带来显著复杂性与成本。合并阶段必须显式约束（ADK 的 grounded instruction），否则汇总 agent 会引入输入之外的知识；而只要步骤间存在依赖，就必须回到顺序链或图上的汇合点等待。"
    ],
    useCases: [
      {
        title: "信息收集与研究",
        detail: "agent 研究一家公司时，同时搜索新闻文章、拉取股票数据、检查社交媒体提及并查询公司数据库，一次性 Gather 更全面的视角。原书称这比顺序查找快得多，是并行化的经典用例。"
      },
      {
        title: "数据处理与分析",
        detail: "分析客户反馈时，对一批条目同时运行情感分析、关键词抽取、反馈分类与紧急问题识别，快速得到多面向结果。关键前提是这些分析互不依赖彼此输出。"
      },
      {
        title: "多 API / 工具交互",
        detail: "旅行规划 agent 同时查机票价格、酒店空房、本地活动与餐厅推荐，再把结果合成完整行程。延迟主要来自外部服务，因此并发请求的收益最直接。"
      },
      {
        title: "多部件内容生成",
        detail: "撰写营销邮件时，并行生成主题行、正文草稿、相关图片与 CTA 按钮文案，最后组装。原书还列出多模态场景：同时分析社媒帖的文本情感/关键词与图像物体/场景描述。"
      },
      {
        title: "校验与 A/B 生成",
        detail: "校验用户输入时并行检查邮箱格式、手机号、地址库与脏话；A/B 测试中同时用略不同的 prompt 或模型生成三个标题，便于快速比较择优。"
      }
    ],
    tradeoffs: [
      {
        aspect: "延迟 / 吞吐",
        detail: "原书核心主张是把总耗时从各任务时长之和压缩为最长分支加汇合时间，对调用外部 API 的 I/O 等待尤其有效；但综合步骤仍需串行等待所有并行分支完成，因此收益受最慢分支限制。"
      },
      {
        aspect: "可靠性",
        detail: "只有互不依赖的操作才能并行，有依赖的步骤必须留在顺序链或汇合点之后；ADK 示例用 grounded instruction 防止 SynthesisAgent 引入外部知识。原书未讨论分支失败重试策略，工程上需为每条分支单独设超时。"
      },
      {
        aspect: "成本 / 复杂度",
        detail: "原书在 Key Takeaways 明确：并发/并行架构在设计、调试与系统日志方面引入显著复杂性与成本；同时发出多个 LLM 调用也会成倍增加 token 消耗（属工程补充，原书未量化）。"
      },
      {
        aspect: "并发 vs 并行",
        detail: "原书特意澄清 asyncio 提供并发而非并行：事件循环在单线程上切换任务，受 GIL 约束。因此所谓加速主要来自重叠 I/O 等待，而非 CPU 同时计算，评估收益时要区分这两者。"
      }
    ],
    codeExamples: [
      {
        framework: "LangChain（LCEL）",
        title: "RunnableParallel 三路并发后汇总",
        code: `from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnableParallel, RunnablePassthrough

llm = ChatOpenAI(model="gpt-4o-mini", temperature=0.7)
make_chain = lambda system: (ChatPromptTemplate.from_messages([
    ("system", system), ("user", "{topic}")
]) | llm | StrOutputParser())
summarize_chain = make_chain("Summarize the following topic concisely:")
questions_chain = make_chain("Generate three interesting questions about the following topic:")
terms_chain = make_chain("Identify 5-10 key terms from the following topic, separated by commas:")
map_chain = RunnableParallel({
    "summary": summarize_chain, "questions": questions_chain,
    "key_terms": terms_chain, "topic": RunnablePassthrough(),
})
synthesis_prompt = ChatPromptTemplate.from_messages([
    ("system", """Based on the following information:
Summary: {summary}
Related Questions: {questions}
Key Terms: {key_terms}
Synthesize a comprehensive answer."""),
    ("user", "Original topic: {topic}")
])
full_parallel_chain = map_chain | synthesis_prompt | llm | StrOutputParser()
response = await full_parallel_chain.ainvoke("The history of space exploration")`,
        note: "出自原书 Hands-On Code Example (LangChain)。为控制篇幅把三条结构相同的链抽成 make_chain，保留原书的 system 措辞、RunnableParallel 键名与 ainvoke 调用；依赖 langchain、langchain-openai 与 OPENAI_API_KEY。"
      },
      {
        framework: "Google ADK",
        title: "ParallelAgent 并行研究 + SequentialAgent 合并",
        code: `from google.adk.agents import LlmAgent, ParallelAgent, SequentialAgent
from google.adk.tools import google_search
GEMINI_MODEL = "gemini-2.0-flash"

def researcher(name, focus, key):
    return LlmAgent(
        name=name, model=GEMINI_MODEL, tools=[google_search], output_key=key,
        instruction=f"""You are an AI Research Assistant. Research '{focus}' using Google Search.
Summarize key findings concisely (1-2 sentences). Output *only* the summary.""",
    )
r1 = researcher("RenewableEnergyResearcher", "renewable energy sources", "renewable_energy_result")
r2 = researcher("EVResearcher", "electric vehicle technology", "ev_technology_result")
r3 = researcher("CarbonCaptureResearcher", "carbon capture methods", "carbon_capture_result")
parallel_research_agent = ParallelAgent(
    name="ParallelWebResearchAgent", sub_agents=[r1, r2, r3],
)
merger_agent = LlmAgent(
    name="SynthesisAgent", model=GEMINI_MODEL,
    instruction="""Synthesize the provided summaries into a structured report.
Crucially: your entire response MUST be grounded exclusively on the information
provided in the Input Summaries. Do NOT add any external knowledge.
* Renewable Energy: {renewable_energy_result}
* Electric Vehicles: {ev_technology_result}
* Carbon Capture: {carbon_capture_result}""",
)
sequential_pipeline_agent = SequentialAgent(
    name="ResearchAndSynthesisPipeline",
    sub_agents=[parallel_research_agent, merger_agent],
)
root_agent = sequential_pipeline_agent`,
        note: "出自原书 Hands-On Code Example (Google ADK)。保留三个 output_key、ParallelAgent、grounded 约束与 root_agent；为控制篇幅把三个研究者抽成 researcher() 工厂。依赖 google-adk 与 google_search 工具。"
      }
    ],
    pitfalls: [
      "把存在依赖的步骤强行并行会让结果互相缺失；原书要求先识别无顺序依赖的节点，综合等依赖步骤必须在汇合点串行等待。",
      "原书提醒 asyncio 只是并发不是并行，受单线程与 GIL 限制，不能把它当作 CPU 并行方案。",
      "合并 agent 若不显式约束，会引入输入摘要之外的外部知识；ADK 示例用 MUST be grounded exclusively 来防止这一点。",
      "并发架构在设计、调试与系统日志上带来显著复杂性与成本，原书把它列为 Key Takeaways 之一。",
      "并行分支的失败与超时原书未展开；工程补充：需要为每条分支设独立超时与降级，避免最慢分支拖垮整体。"
    ],
    deepQuiz: [
      {
        q: "原书强调 asyncio 提供并发而非并行，其依据是什么？",
        options: ["asyncio 会启用多进程", "事件循环在单线程上切换任务，仍受 GIL 约束", "asyncio 只能用于数据库", "asyncio 会自动增加模型温度"],
        answer: 1,
        explain: "原书明确说 asyncio 通过事件循环在任务空闲时切换，制造同时推进的效果，但代码仍由一个线程执行并受 Python GIL 约束。因此收益来自重叠 I/O 等待，不是 CPU 层面的并行。"
      },
      {
        q: "ADK 示例中 SynthesisAgent 的 instruction 强调 exclusively grounded on the provided summaries，主要针对什么风险？",
        options: ["模型输出太短", "汇总 agent 引入摘要之外的外部知识或臆造内容", "并行研究者运行失败", "output_key 冲突"],
        answer: 1,
        explain: "原书给出的 merger instruction 用加粗强调：整个回复必须只基于 Input Summaries，不得加入外部知识、事实或细节。这是并行结果汇总阶段防止幻觉的关键约束。"
      },
      {
        q: "按原书的研究流水线，为什么综合步骤不能与三个研究者一起放进 ParallelAgent？",
        options: ["因为综合不需要 LLM", "因为综合依赖三个研究者的输出写入 state 后才能执行", "因为综合必须使用不同模型", "因为 ParallelAgent 只接受两个子 agent"],
        answer: 1,
        explain: "原书写明 ParallelAgent 在所有研究者完成并把结果存入 state 后才结束，随后 SequentialAgent 才执行 MergerAgent。综合依赖前面并行分支的结果，因此必须位于汇合点之后。"
      }
    ],
    project: {
      title: "可持续技术雷达并行研究流水线",
      brief: "用 ADK 搭一条流水线：三路研究者分别抓取可再生能源、电动车、碳捕集的最新进展，并行写入会话状态；合并 agent 仅依据三份摘要产出带小标题的结构化报告。用来把原本串行的「搜—摘—综合」压缩为两阶段，并验证汇总不越界。",
      steps: [
        "定义三个 LlmAgent，各配 google_search、1-2 句摘要指令与独立 output_key。",
        "用 ParallelAgent 编排三路研究者，确认其结束后 state 中三个键均有值。",
        "编写 SynthesisAgent 指令，强制 exclusively grounded on provided summaries，并规定输出小标题结构。",
        "用 SequentialAgent 把并行研究与合并串起来，设为 root_agent。",
        "记录串行基线与并行版端到端耗时，并抽查报告是否出现摘要中不存在的事实。"
      ],
      acceptance: [
        "三路研究确实并发执行，日志时间戳显示三段搜索时间区间重叠。",
        "并行版总耗时低于串行基线，且三份摘要均进入 state。",
        "抽查 10 份报告，合并结果中不出现三份摘要之外的具体事实或数字。"
      ]
    }
  },
  "4": {
    sections: [
      {
        heading: "模式概览（Reflection Pattern Overview）",
        body: "原书指出，链、路由与并行让 agent 更高效灵活，但初始输出或计划仍可能不准确、不完整或不最优，reflection 由此介入：让 agent 评估自己的工作、输出或内部状态，并用评估结果改进表现或细化回答。这是一类自我纠错与自我改进机制，与把输出直接交给下一步的链、选择路径的路由不同，它引入反馈回路。典型过程有四步：Execution 生成初始输出；Evaluation/Critique 用另一次 LLM 调用或规则检查事实准确性、连贯性、风格、完整性与指令遵循情况；Reflection/Refinement 据批评决定如何改进；Iteration 可选但常见，重复到结果满意或满足停止条件。"
      },
      {
        heading: "生成者—评审者模型（Producer-Critic / Generator-Critic Model）",
        body: "原书强调一种高效实现：把流程拆成 Producer 与 Critic 两个角色，也称 Generator-Critic 或 Producer-Reviewer。Producer 只负责初次执行，专注生成内容；Critic 唯一职责是评估 Producer 的输出，被赋予不同指令与人格，如「You are a senior software engineer」（意为：你是一名资深软件工程师）或「You are a meticulous fact-checker」（意为：你是一名一丝不苟的事实核查员），按事实准确性、代码质量、风格要求或完整性找缺陷并给结构化反馈。反馈再交回 Producer 生成修订版。原书认为这种职责分离之所以强大，是因为避免了 agent 审阅自己工作的认知偏差；两个独立人格（或两个不同 system prompt 的 LLM 调用）通常比单次自省更稳健、更无偏。"
      },
      {
        heading: "与目标、监控和记忆的协同（Goal Setting, Monitoring and Memory）",
        body: "原书指出 reflection 与目标设定、监控（第 11 章）的交集值得注意：目标是 agent 自我评价的最终基准，监控跟踪进展，reflection 则像纠偏引擎，用监控到的反馈分析偏差并调整策略，把被动执行者变成有目的、能自适应达成目标的系统。与记忆（第 8 章）结合时效果也显著增强：对话历史为评估阶段提供关键上下文，让 agent 不孤立地看输出，而是结合既往交互、用户反馈与演化中的目标来判断，并从过去的批评中学习、避免重犯。没有记忆时每次反思都是自足事件；有记忆时反思成为累积过程。"
      },
      {
        heading: "实际应用与用例（Practical Applications & Use Cases）",
        body: "原书列出六类：创意写作中写博客草稿、按流畅度/语气/清晰度批评再重写，直到达标；代码生成中写函数、跑测试或静态分析、找出错误与低效再修改；复杂问题解决中提议一步、评估它是否接近解或引入矛盾，必要时回退换一步；摘要时把初稿与原文关键点对照，补齐遗漏、提高准确性；规划中生成计划后模拟执行或按约束评估可行性再修订；对话 agent 在每轮后复查历史与上一条消息，确保连贯并准确回应用户最新输入。"
      },
      {
        heading: "动手代码示例：LangChain（Hands-On Code Example (LangChain)）",
        body: "原书用 LangChain 与 GPT-4o 演示迭代反思，任务要求写 calculate_factorial：接受整数 n、算 n!、含清晰 docstring、处理 0! = 1、负数抛 ValueError。用 ChatOpenAI(model=\"gpt-4o\", temperature=0.1)，max_iterations=3，message_history 以 HumanMessage(task_prompt) 起头。首轮生成初稿，后续轮追加「Please refine the code using the critiques provided.」（意为：请根据所提供的批评意见改进代码。）再调用。reflector_prompt 用 SystemMessage 塑造「senior software engineer and an expert in Python」人格，要求逐条列出 bugs、style issues、missing edge cases，若完美则只回复 'CODE_IS_PERFECT'；命中该短语即 break，否则把批评写回历史进入下一轮。"
      },
      {
        heading: "动手代码示例：Google ADK（Hands-On Code Example (ADK)）",
        body: "原书第二个示例用 ADK 的 Generator-Critic 结构：generator（LlmAgent，name=\"DraftWriter\"）指令为写一小段说明文字，输出存到 state 的 draft_text；reviewer（name=\"FactChecker\"）读取 draft_text，逐条核实事实，最终输出必须是含 status（\"ACCURATE\" 或 \"INACCURATE\"）与 reasoning 两个键的字典，存到 review_output。SequentialAgent 名为 WriteAndReview_Pipeline，保证先生成再评审。原书还提到可用 ADK 的 LoopAgent 实现更完整的迭代版本，并提醒完整迭代通常需要 LangGraph 那样的状态化工作流。"
      },
      {
        heading: "一览：是什么、为什么、经验法则（At a Glance）",
        body: "What：agent 的初始输出常不理想，有 inaccuracies、不完整或未满足复杂要求，基础工作流缺少自我识别与修正的机制；让 agent 评估自己工作，或更稳健地引入独立 critic，可避免低质量首答直接成为终答。Why：reflection 建立「producer 生成—critic 按标准评估—据此生成改进版」的反馈回路，generation、evaluation、refinement 的迭代逐步提高准确性、连贯性与可靠性。Rule of thumb：当输出质量、准确性与细节比速度和成本更重要时使用，尤其适合长文润色、写代码与调试、制定详细计划；需要高客观性或专业评估时用独立 critic agent。原书配图区分 self-reflection 与 producer-critic 两种结构。"
      },
      {
        heading: "关键要点（Key Takeaways）",
        body: "原书归纳：主要优势是迭代自我纠错与精炼，带来更高质量、准确性与对复杂指令的遵循；核心是执行、评估/批评、精炼的反馈回路；Producer-Critic 模型用独立 agent 或提示角色评估初稿，职责分离提升客观性并允许更专业的结构化反馈；代价是延迟与计算开销增加，并更易超出上下文窗口或被 API 限流。单次反思可用 LangChain LCEL 传递输出做批评与精炼，完整迭代常需 LangGraph 等状态化工作流；Google ADK 可用顺序工作流让一个 agent 批评另一个的输出。"
      },
      {
        heading: "结论（Conclusion）",
        body: "原书结论称 reflection 为 agent 工作流提供关键自我纠错机制：系统生成输出、按标准评估、再据评估产出改进结果，评估可由 agent 自身完成，或更有效地由独立 critic 完成，这是该模式的核心架构选择。完全自主的多步反思需要稳健的状态管理架构，但其核心原则在一个 generate-critique-refine 循环中就能有效演示。作为控制结构，reflection 可与其他基础模式组合，构建更稳健、功能更复杂的 agent 系统；原书还把 RL 自我纠正研究列为延伸阅读。"
      }
    ],
    deepIdea: [
      "原书论证的着眼点是「首答未必是终答」：即使有链、路由与并行，初始计划或输出仍可能不准确、不完整；reflection 因此引入反馈回路，而不是像链那样把输出直接交给下一步。过程被拆成 Execution、Evaluation/Critique、Reflection/Refinement、可选的 Iteration 四步，其中评估检查事实准确性、连贯性、风格、完整性与指令遵循。原书特别提出 Producer-Critic 模型：Producer 专注生成，Critic 以「senior software engineer」或「meticulous fact-checker」等人格按标准挑错，职责分离正是为了避免 agent 审阅自己工作时的认知偏差。",
      "LangChain 示例把抽象落到具体任务：写 calculate_factorial，要求接受 n、算 n!、写 docstring、0! 返回 1、负数抛 ValueError；用 gpt-4o、temperature=0.1，最多 3 轮。reflector_prompt 要求 Critic 逐条列 bugs、style issues、missing edge cases，完美时只回复 'CODE_IS_PERFECT'，命中即停止。ADK 示例改用 DraftWriter 与 FactChecker 两个 LlmAgent，前者把草稿写入 state['draft_text']，后者输出含 status（ACCURATE/INACCURATE）与 reasoning 的字典存入 review_output，由 SequentialAgent 保证顺序。",
      "原书明确边界：每次精炼都要新一次 LLM 调用，成本与延迟上升，对时间敏感场景不划算；对话历史随迭代扩张，更易超出上下文窗口或触发 API 限流。它把目标视为自评基准、监控视为进展跟踪、记忆视为让反思从孤立事件变成累积过程的关键。实现层面，单次反思可用 LCEL 表达，真正迭代要 LangGraph 的状态化循环或 ADK 的 LoopAgent；停止条件必须明确，否则输出会在版本间反复震荡。"
    ],
    useCases: [
      {
        title: "创意写作与内容生成",
        detail: "agent 写博客时先出草稿，再从流畅度、语气与清晰度三方面批评，据批评重写，循环到满足质量标准。原书称这能产出更 polished、更有效的内容，适用于创意叙事、技术文档等结构化文本。"
      },
      {
        title: "代码生成与调试",
        detail: "写 Python 函数后跑测试或静态分析，找出错误与低效，再据发现修改代码。原书的 factorial 例子把 docstring、0 的边界与负数异常写进任务要求，让 Critic 有明确检查项。"
      },
      {
        title: "复杂问题求解",
        detail: "在多步推理中评估中间步骤：提议一步后判断它是否更接近解答或引入矛盾，必要时回退选择不同步骤，提升 agent 在复杂问题空间中的导航能力。"
      },
      {
        title: "摘要与信息综合",
        detail: "先生成初稿摘要，再与原文关键点对照，补齐遗漏信息、修正不准确处。原书强调这让摘要更准确、更全面，而不是只凭一次生成。"
      },
      {
        title: "规划与对话",
        detail: "规划场景先生成计划，再模拟执行或按约束评估可行性并修订；客服聊天机器人则在每轮后复查历史与上一条消息，确保连贯并准确回应用户最新输入。"
      }
    ],
    tradeoffs: [
      {
        aspect: "质量 vs 延迟",
        detail: "原书直言：benefits 伴随延迟与计算开销上升，每次精炼循环可能要新一次 LLM 调用，因此对时间敏感应用不理想；Rule of thumb 也把「质量比速度和成本更重要」作为使用前提。"
      },
      {
        aspect: "可靠性",
        detail: "独立 Critic 以不同人格按明确标准挑错，能避免自我审阅的认知偏差，提升客观性与结构化反馈质量；但原书提醒仍须设置停止条件（如 CODE_IS_PERFECT 或最大轮数），否则会反复震荡。"
      },
      {
        aspect: "上下文窗口",
        detail: "原书指出反思是 memory-intensive：每轮都把初始输出、批评与后续精炼追加进对话历史，历史持续膨胀，更容易超出模型上下文窗口或被 API 限流，这是长链反思的实际瓶颈。"
      },
      {
        aspect: "实现复杂度",
        detail: "单次 evaluate-refine 可用 LangChain LCEL 或 ADK 顺序流实现，真迭代则需状态管理与条件转换（LangGraph、ADK LoopAgent 或自定义过程代码），架构成本明显更高。"
      }
    ],
    codeExamples: [
      {
        framework: "LangChain / OpenAI",
        title: "factorial 代码的迭代反思循环",
        code: `from langchain_openai import ChatOpenAI
from langchain_core.messages import SystemMessage, HumanMessage

llm = ChatOpenAI(model="gpt-4o", temperature=0.1)
task_prompt = """Create a Python function named 'calculate_factorial'.
Accept an integer n, calculate n!, include a clear docstring.
Handle 0! = 1; raise ValueError for negative numbers."""
max_iterations = 3
current_code = ""
message_history = [HumanMessage(content=task_prompt)]

for i in range(max_iterations):
    if i == 0:
        response = llm.invoke(message_history)
    else:
        message_history.append(HumanMessage(content="Please refine the code using the critiques provided."))
        response = llm.invoke(message_history)
    current_code = response.content
    message_history.append(response)
    reflector_prompt = [
        SystemMessage(content="""You are a senior software engineer and expert in Python.
Critically evaluate the code against the original requirements; look for bugs, style issues,
missing edge cases. If perfect, respond 'CODE_IS_PERFECT'; else list bulleted critiques."""),
        HumanMessage(content=f"Original Task:\\n{task_prompt}\\n\\nCode to Review:\\n{current_code}")
    ]
    critique = llm.invoke(reflector_prompt).content
    if "CODE_IS_PERFECT" in critique:
        break
    message_history.append(HumanMessage(content=f"Critique of the previous code:\\n{critique}"))
print(current_code)`,
        note: "出自原书 Hands-On Code Example (LangChain)，保留 factorial 五条要求、gpt-4o/temperature=0.1、max_iterations=3 与 'CODE_IS_PERFECT' 停止条件；依赖 langchain、langchain-openai 与 OPENAI_API_KEY。"
      },
      {
        framework: "Google ADK",
        title: "DraftWriter + FactChecker 顺序评审流水线",
        code: `from google.adk.agents import SequentialAgent, LlmAgent

generator = LlmAgent(
    name="DraftWriter",
    description="Generates initial draft content on a given subject.",
    instruction="Write a short, informative paragraph about the user's subject.",
    output_key="draft_text",
)
reviewer = LlmAgent(
    name="FactChecker",
    description="Reviews a given text for factual accuracy and provides a structured critique.",
    instruction="""
    You are a meticulous fact-checker.
    1. Read the text provided in the state key 'draft_text'.
    2. Carefully verify the factual accuracy of all claims.
    3. Your final output must be a dictionary containing two keys:
       - "status": A string, either "ACCURATE" or "INACCURATE".
       - "reasoning": A string explaining your status, citing specific issues.
    """,
    output_key="review_output",
)
review_pipeline = SequentialAgent(
    name="WriteAndReview_Pipeline", sub_agents=[generator, reviewer]
)`,
        note: "出自原书 Hands-On Code Example (ADK)，保留 draft_text / review_output 两个 state 键与 ACCURATE/INACCURATE 结构；依赖 google-adk。原书另提到可用 LoopAgent 做迭代版。"
      }
    ],
    pitfalls: [
      "自我审阅存在认知偏差；原书主张用独立 Critic 或不同 system prompt 的角色来避免，例如 senior software engineer 或 fact-checker。",
      "每轮精炼都要新一次 LLM 调用，成本与延迟上升，时间敏感场景不适合。",
      "历史随迭代膨胀，含初始输出、批评与精炼稿，容易超出上下文窗口或被 API 限流。",
      "缺少停止条件会让输出在版本间反复震荡；原书用 'CODE_IS_PERFECT' 与 max_iterations=3 双重约束。",
      "完整迭代需要状态管理与条件转换，单次 LCEL 反思不能替代；原书提示真迭代要靠 LangGraph 或 ADK LoopAgent。"
    ],
    deepQuiz: [
      {
        q: "原书的 LangChain 反思循环里，reflector_prompt 返回 'CODE_IS_PERFECT' 的作用是什么？",
        options: ["触发下一轮生成", "作为停止条件，避免无意义迭代", "把代码写入文件", "提高模型温度"],
        answer: 1,
        explain: "原书代码用 if \"CODE_IS_PERFECT\" in critique: break，配合 max_iterations=3 形成双重停止条件。Critic 被要求只有代码完美时才输出该短语，否则给项目符号清单，从而避免版本间来回震荡。"
      },
      {
        q: "ADK 示例中 FactChecker 的输出被规定为含 status 与 reasoning 的字典，这主要体现了什么设计意图？",
        options: ["让输出更易读", "结构化反馈便于下游程序判断 ACCURATE/INACCURATE 并据此修订", "减少模型调用次数", "替代 Producer 生成草稿"],
        answer: 1,
        explain: "原书写明 reviewer 的最终输出必须是含 status（ACCURATE 或 INACCURATE）与 reasoning 两个键的字典并存入 review_output。结构化批评让后续流程可程序化判断是否继续精炼，而不是依赖自由文本的解读。"
      },
      {
        q: "原书为什么说记忆会改变 reflection 的性质？",
        options: ["记忆会降低模型温度", "有记忆时反思从自足事件变成基于历史批评累积改进的过程", "记忆可以省略 Critic", "记忆能减少 token 消耗"],
        answer: 1,
        explain: "原书指出：没有记忆时每次反思是 self-contained event；有记忆时反思成为 cumulative process，每轮建立在前一轮之上，并结合过往交互、用户反馈与演化目标，从而更智能、更贴合上下文。"
      }
    ],
    project: {
      title: "代码自检与修复工作坊",
      brief: "做一个面向 Python 小函数的反思循环：Producer 生成实现，Critic 以资深工程师人格按任务清单挑错并返回结构化问题列表，Producer 据此最多修订三轮。目标是让首版代码未覆盖的边界条件与异常要求被逐轮补上。",
      steps: [
        "选定三个目标函数并写清可检查的任务要求（含边界与异常，如 0! 与负数）。",
        "实现 Producer 调用，首轮生成、后续轮追加 refine 指令并携带完整历史。",
        "实现 Critic 的 SystemMessage，要求项目符号批评或 CODE_IS_PERFECT，并输出问题类别。",
        "设置双重停止条件：命中完美短语或达到 3 轮上限即结束，保存每轮代码版本。",
        "用单元测试验证最终版本，统计首版与末版通过率差异。"
      ],
      acceptance: [
        "三个目标函数中，末版单元测试通过率高于首版，且所有明确写出的边界要求都被覆盖。",
        "Critic 的问题列表为结构化输出，日志能看到每轮批评与对应修订。",
        "循环严格在 3 轮内终止，不出现无限迭代或空批评导致的死循环。"
      ]
    }
  },
  "5": {
    sections: [
      {
        heading: "模式概览（Tool Use Pattern Overview）",
        body: "原书指出，前几章的模式都在编排模型间交互与 agent 内部信息流，但要真正与真实世界或外部系统交互，agent 必须具备使用 Tools 的能力。Tool Use 模式通常通过 Function Calling 实现，让 LLM 根据用户请求或任务状态决定何时、如何使用外部 API、数据库、服务，甚至执行代码。原书给出六步流程：Tool Definition 定义函数用途、名称、参数及类型与描述；LLM Decision 判断是否需调用；Function Call Generation 生成指定工具名与参数的结构化输出（常为 JSON）；Tool Execution 由编排层拦截并执行真实函数；Observation/Result 返回结果；LLM Processing 把工具输出当上下文形成最终回答或决定下一步。这一模式打破训练数据的边界，使 agent 能取实时信息、做内部不擅长的计算、访问用户私有数据或触发真实动作。"
      },
      {
        heading: "函数调用与工具调用的概念扩张（Function Calling vs Tool Calling）",
        body: "原书提醒，function calling 准确描述了调用预定义代码函数，但更宽的 tool calling 概念更有用：一个「工具」可以是传统函数，也可以是复杂 API endpoint、对数据库的请求，甚至是指向另一个专用 agent 的指令。这样主 agent 可以把复杂数据分析委托给专门的 analyst agent，或通过 API 查询外部知识库。原书认为以 tool calling 视角思考，更能体现 agent 作为数字资源与智能实体生态的编排者角色。LangChain、LangGraph 与 Google ADK 都提供支持，常利用 Gemini、OpenAI 等现代 LLM 的原生 function calling 能力；开发者定义工具，再配置 LLM Agent 感知并使用它们。"
      },
      {
        heading: "框架支持与内置工具（Frameworks and Built-in Tools）",
        body: "原书说明 LangChain 用 @tool 装饰器简化定义，并提供 create_tool_calling_agent 与 AgentExecutor 构建工具型 agent；Google ADK 自带一批可直接纳入 agent 能力的内置工具：Google Search 直连搜索引擎；built_in_code_execution 提供沙箱 Python 解释器，适合确定性逻辑与精确计算；Vertex AI Search 工具（VSearchAgent）按 datastore_id 检索企业私有数据；Vertex Extensions 则是结构化 API wrapper，提供企业级安全、隐私与性能保证，涵盖 Code Interpreter、Vertex AI Search 等预建扩展。原书特别点出关键差异：Vertex AI 会自动执行 extensions，而 function calls 需要用户或客户端手动执行。"
      },
      {
        heading: "实际应用与用例（Practical Applications & Use Cases）",
        body: "原书列出六类：天气 agent 调天气 API（问伦敦天气，LLM 识别需要工具、传 London、格式化回答）；电商 agent 查库存、订单状态、处理支付；金融 agent 用计算器、股市 API、表格工具，回答「AAPL 现价及以 150 美元买 100 股的潜在利润」时需先取价再算；个人助理用邮件 API 发信；编程助手用 code interpreter 运行代码并分析输出；智能家居 agent 用灯光控制 API 执行「关掉客厅灯」。原书称 Tool Use 把文本生成器变成能在数字或物理世界中感知、推理、行动的 agent。"
      },
      {
        heading: "动手代码示例：LangChain（Hands-On Code Example (LangChain)）",
        body: "原书说明 LangChain 实现工具使用分两阶段：先定义工具（通常封装 Python 函数或 runnable），再把工具绑定到语言模型，使模型在需要时生成结构化工具调用请求。示例定义 search_information 工具，对「weather in london」「capital of france」「population of earth」有预设回答，其他查询走默认回复；用 ChatGoogleGenerativeAI 并确认具备 tool-calling 能力，配 ChatPromptTemplate，用 create_tool_calling_agent 组合模型、工具与提示，再交给 AgentExecutor 管理执行与调用。run_agent_with_tool 异步函数发起查询，main 用 asyncio.gather 并发跑三条测试：法国首都、伦敦天气、关于狗的问题（触发默认回复）。需注意原书此代码块起始两页被标注 [EXTRACT_ERROR: 'bbox']，此处按上下文可见的 API 与行为描述概括，不补写缺失语句。"
      },
      {
        heading: "动手代码示例：CrewAI（Hands-On Code Example (CrewAI)）",
        body: "原书的 CrewAI 示例用 @tool(\"Stock Price Lookup Tool\") 定义 get_stock_price(ticker: str) -> float，内置 simulated_prices：AAPL 178.15、GOOGL 1750.30、MSFT 425.50；查不到时 raise ValueError 而不是返回字符串，因为 agent 能处理异常并决定下一步。financial_analyst_agent 的 role 为 Senior Financial Analyst，goal 是用工具分析股票数据并报告关键价格，allow_delegation=False。analyze_aapl_task 的 description 要求用工具查 AAPL 并说明查不到时如何报告，expected_output 举例「The simulated stock price for AAPL is $178.15.」（意为：AAPL 的模拟股价为 178.15 美元。）。Crew 装配 agent 与 task，main 先检查 OPENAI_API_KEY 再 kickoff()。原书强调返回干净数据（float）与标准错误更利于复用与错误处理。"
      },
      {
        heading: "动手代码示例：Google ADK 内置工具（Hands-on code (Google ADK)）",
        body: "原书给出多份 ADK 示例。基础搜索 agent 用 from google.adk.tools import google_search，root_agent 配置 gemini-2.0-flash-exp、指令与 tools=[google_search]，通过 InMemorySessionService 建会话，Runner 执行并取 final response，查询为「what's the latest ai news?」（意为：最新的 AI 新闻是什么？）。代码执行示例用 BuiltInCodeExecutor()，LlmAgent 名为 calculator_agent，指令要求收到数学表达式就写并执行 Python 代码、只返回纯文本数值；主函数跑「Calculate the value of (5 + 7) * 3」与「What is 10 factorial?」，事件里打印 executable_code.code 与 code_execution_result。企业搜索示例用 VSearchAgent，datastore_id 取环境变量 DATASTORE_ID，流式输出并打印 grounding_metadata.grounding_attributions 的数量。"
      },
      {
        heading: "一览：是什么、为什么、经验法则（At a Glance）",
        body: "What：LLM 知识静态且与外界断开，无法完成需要外部 API、数据库或服务的任务。Why：Tool Use 把可用函数以模型可理解的方式描述，模型据请求决定是否需要工具并生成结构化调用对象，编排层执行并把结果回灌给模型，从而让回答基于最新外部信息或动作结果。Rule of thumb：只要 agent 需要跳出内部知识就使用，包括实时数据（天气、股价）、私有信息（公司数据库）、精确计算、代码执行，以及触发邮件或设备控制等动作。原书配图为 Tool use design pattern。"
      },
      {
        heading: "关键要点与结论（Key Takeaways & Conclusion）",
        body: "原书要点：Tool Use 让 agent 与外部系统交互并访问动态信息；工具需带清晰描述与参数让模型理解；模型决定何时用工具并生成结构化调用；框架执行真实调用并把结果返回；LangChain 用 @tool、create_tool_calling_agent 与 AgentExecutor；ADK 有 Google Search、Code Execution、Vertex AI Search 等内置工具。结论称这是扩展 LLM 功能边界的关键架构原则，LangChain、Google ADK、CrewAI 都提供抽象与组件来完成工具规格暴露与调用解析，让 agent 能在外部数字环境中采取行动。"
      }
    ],
    deepIdea: [
      "原书论证从一个根本限制出发：LLM 是强大的文本生成器，但知识与外界断开、静态且止于训练数据，缺少行动或取实时信息的能力。Tool Use 以 Function Calling 搭桥，给出六步闭环：定义工具的名称、用途、参数类型与描述；模型据请求判断是否调用；生成含工具名与参数的 JSON；编排层拦截并执行；把结果作为 Observation 返回；模型据此形成最终回答或再调下一个工具。原书强调「tool calling」比「function calling」更贴切，因为工具还可以是 API endpoint、数据库请求，甚至指向另一个专用 agent 的指令，主 agent 因此成为数字资源生态的编排者。",
      "原书细节密集：CrewAI 示例的 get_stock_price 内含 AAPL 178.15、GOOGL 1750.30、MSFT 425.50，查不到就 raise ValueError，任务要求输出形如「The simulated stock price for AAPL is $178.15.」（意为：AAPL 的模拟股价为 178.15 美元。）；ADK 搜索 agent 用 gemini-2.0-flash-exp 配 google_search 回答「what's the latest ai news?」（意为：最新的 AI 新闻是什么？）；代码执行 agent 用 BuiltInCodeExecutor 计算「(5 + 7) * 3」与「10 factorial」，在事件里分别打印 executable_code.code 与 code_execution_result；企业搜索用 VSearchAgent 加 DATASTORE_ID，并从 grounding_metadata 打印来源归属数量。LangChain 示例的 search_information 对 weather in london、capital of france、population of earth 有预设回答，其余走默认回复。",
      "边界条件方面，原书点出 extension 与 function calling 的执行责任差异：Vertex AI 会自动执行 extensions，而 function calls 必须由用户或客户端手动执行。工具设计上它推荐返回干净数据（float）并抛出标准错误，而不是返回字符串，让 agent 能处理异常并决定下一步。原书此章LangChain代码块有两页被标记为 [EXTRACT_ERROR: 'bbox']，只能据其余文字概括；此外工具与运行环境需要凭据与沙箱（如内置代码执行的 sandbox Python interpreter），这些是原书明确提到的前提。"
    ],
    useCases: [
      {
        title: "外部信息检索",
        detail: "天气 agent 使用接受地点、返回当前天气的天气 API。用户问「What's the weather in London?」（意为：伦敦天气怎么样？），LLM 识别需要天气工具、以 London 调用、拿到数据后格式化成友好回答。这类用例专门获取训练数据中不存在的实时信息。"
      },
      {
        title: "数据库与 API 交互",
        detail: "电商 agent 调用 API 查库存、订单状态并处理支付。用户问「Is product X in stock?」（意为：产品 X 有库存吗？），LLM 调库存 API，工具返回库存数量，LLM 再告知用户。原书把它列为对结构化数据做查询、更新或其他操作的典型场景。"
      },
      {
        title: "计算与数据分析",
        detail: "金融 agent 配有计算器函数、股市数据 API 与表格工具。用户问「AAPL 现价以及以 150 美元买入 100 股的潜在利润」，LLM 先调股市 API 取价，再调计算器得到结果并组织回答，体现多工具串联。"
      },
      {
        title: "发送通信",
        detail: "个人助理 agent 配邮件发送 API。用户说「Send an email to John about the meeting tomorrow」（意为：给 John 发一封关于明天会议的邮件），LLM 从请求中抽出收件人、主题与正文，调用邮件工具完成发送，把文本生成转化为真实动作。"
      },
      {
        title: "执行代码与控制设备",
        detail: "编程助手用 code interpreter 运行用户给的 Python 片段并分析输出；智能家居 agent 用灯光控制 API 执行「Turn off the living room lights」（意为：关掉客厅的灯），把命令与目标设备传给工具。原书以此说明工具使用覆盖数字与物理世界。"
      }
    ],
    tradeoffs: [
      {
        aspect: "能力边界 vs 安全",
        detail: "原书强调工具让 agent 突破静态训练数据、执行精确计算与触发动作，但也要求凭据与受控环境：ADK 的内置代码执行明确提供 sandbox Python interpreter，企业搜索需要正确的 datastore_id 与服务账号权限。"
      },
      {
        aspect: "执行责任",
        detail: "原书明确区分：Vertex AI extensions 由平台自动执行，具备企业级安全与性能保证；function calls 只产出结构化请求，必须由用户或客户端手动执行实际函数。选型时要清楚谁来负责执行与错误处理。"
      },
      {
        aspect: "可靠性",
        detail: "工具定义要有清晰描述与参数类型，否则模型可能选错工具或填错参数；CrewAI 示例主张返回 float 并 raise ValueError 而非返回字符串错误，让 agent 能据此决定下一步动作。"
      },
      {
        aspect: "延迟 / 成本",
        detail: "原书未量化工具调用的开销，但六步闭环里模型可能在观察结果后再次决策，形成多轮往返。工程补充：应为工具设超时与重试上限，并把高频只读工具的结果缓存，避免重复调用外部服务。"
      }
    ],
    codeExamples: [
      {
        framework: "CrewAI",
        title: "带错误处理的股价查询工具",
        code: `import os, logging
from crewai import Agent, Task, Crew
from crewai.tools import tool

@tool("Stock Price Lookup Tool")
def get_stock_price(ticker: str) -> float:
    """Fetch the latest simulated stock price for a given ticker symbol.
    Raises ValueError if the ticker is not found."""
    logging.info(f"Tool Call: get_stock_price for ticker '{ticker}'")
    simulated_prices = {"AAPL": 178.15, "GOOGL": 1750.30, "MSFT": 425.50}
    price = simulated_prices.get(ticker.upper())
    if price is not None:
        return price
    raise ValueError(f"Simulated price for ticker '{ticker.upper()}' not found.")

financial_analyst_agent = Agent(
    role='Senior Financial Analyst',
    goal='Analyze stock data using provided tools and report key prices.',
    backstory="You are an experienced financial analyst who gives clear, direct answers.",
    verbose=True, tools=[get_stock_price], allow_delegation=False,
)
analyze_aapl_task = Task(
    description=("What is the current simulated stock price for Apple (ticker: AAPL)? "
                 "Use the 'Stock Price Lookup Tool'. If not found, report that clearly."),
    expected_output=("A single clear sentence, e.g. 'The simulated stock price for AAPL "
                     "is $178.15.' If the price cannot be found, state that clearly."),
    agent=financial_analyst_agent,
)
financial_crew = Crew(agents=[financial_analyst_agent], tasks=[analyze_aapl_task], verbose=True)
result = financial_crew.kickoff()`,
        note: "出自原书 Hands-On Code Example (CrewAI)，保留 @tool 名称、三个模拟价格、ValueError 异常策略、Senior Financial Analyst 角色与 expected_output 例句；依赖 crewai、langchain-openai 与 OPENAI_API_KEY。"
      },
      {
        framework: "Google ADK",
        title: "用内置 google_search 工具装备搜索 agent",
        code: `import asyncio, nest_asyncio
from google.adk.agents import Agent
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.adk.tools import google_search
from google.genai import types

APP_NAME, USER_ID, SESSION_ID = "Google Search_agent", "user1234", "1234"
root_agent = Agent(
    name="basic_search_agent",
    model="gemini-2.0-flash-exp",
    description="Agent to answer questions using Google Search.",
    instruction="I can answer your questions by searching the internet. Just ask me anything!",
    tools=[google_search],
)
async def call_agent(query):
    session_service = InMemorySessionService()
    await session_service.create_session(app_name=APP_NAME, user_id=USER_ID, session_id=SESSION_ID)
    runner = Runner(agent=root_agent, app_name=APP_NAME, session_service=session_service)
    content = types.Content(role='user', parts=[types.Part(text=query)])
    for event in runner.run(user_id=USER_ID, session_id=SESSION_ID, new_message=content):
        if event.is_final_response():
            print("Agent Response: ", event.content.parts[0].text)
nest_asyncio.apply()
asyncio.run(call_agent("what's the latest ai news?"))`,
        note: "出自原书 Hands-on code (Google ADK) 的 Google Search 示例，保留 APP_NAME/USER_ID/SESSION_ID、gemini-2.0-flash-exp、tools=[google_search] 与最终响应提取；依赖 google-adk 并经认证的 Google 账号/API。"
      },
      {
        framework: "Google ADK",
        title: "BuiltInCodeExecutor 计算表达式",
        code: `from google.adk.agents import LlmAgent
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.adk.code_executors import BuiltInCodeExecutor
from google.genai import types

code_agent = LlmAgent(
    name="calculator_agent",
    model="gemini-2.0-flash",
    code_executor=BuiltInCodeExecutor(),
    instruction="""You are a calculator agent. When given a mathematical expression,
write and execute Python code to calculate the result. Return only the final
numerical result as plain text, without markdown or code blocks.""",
    description="Executes Python code to perform calculations.",
)
async def call_agent_async(query):
    session_service = InMemorySessionService()
    await session_service.create_session(app_name="calculator", user_id="user1234",
                                         session_id="session_code_exec_async")
    runner = Runner(agent=code_agent, app_name="calculator", session_service=session_service)
    content = types.Content(role='user', parts=[types.Part(text=query)])
    async for event in runner.run_async(user_id="user1234",
                                        session_id="session_code_exec_async", new_message=content):
        if event.content and event.content.parts and event.is_final_response():
            for part in event.content.parts:
                if part.executable_code: print(part.executable_code.code)
                elif part.code_execution_result: print(part.code_execution_result.outcome, part.code_execution_result.output)
                elif part.text and not part.text.isspace(): print(part.text.strip())
await call_agent_async("Calculate the value of (5 + 7) * 3")
await call_agent_async("What is 10 factorial?")`,
        note: "出自原书 Google ADK「Code execution」示例，保留 BuiltInCodeExecutor、calculator_agent 指令、两类 part 的区分与两条测试查询；依赖 google-adk，代码在沙箱解释器中执行。"
      }
    ],
    pitfalls: [
      "工具描述不清会让模型选错工具或填错参数；原书要求 Tool Definition 写清用途、名称、参数类型与描述。",
      "函数返回字符串形式的错误会让下游难以处理；原书推荐返回干净数据并 raise ValueError，由 agent 决定下一步。",
      "extension 与 function call 的执行责任不同：前者 Vertex AI 自动执行，后者须客户端手动执行，误用会造成「以为已执行」的错觉。",
      "代码执行工具需要沙箱环境；原书的内置工具明确提供 sandbox Python interpreter，不要让模型直接执行未隔离的代码。",
      "API 凭据是前置条件：LangChain 示例检查 OPENAI_API_KEY 或 GOOGLE_API_KEY，VSearchAgent 需要 DATASTORE_ID 与服务账号权限。",
      "原书 LangChain 代码块的起始两页为 [EXTRACT_ERROR: 'bbox']，缺失内容不应凭空补写，只能依据其余文字概括。"
    ],
    deepQuiz: [
      {
        q: "按原书，Vertex AI extensions 与 function calling 最本质的区别是什么？",
        options: ["前者只能用 Gemini 模型", "前者由 Vertex AI 自动执行，后者需用户或客户端手动执行", "前者不需要描述参数", "后者不支持企业级安全"],
        answer: 1,
        explain: "原书明确写道：关键区别在于执行方式，Vertex AI 自动执行 extensions，而 function calls 需要用户或客户端手动执行。理解这一点才能判断工具调用是否真的落地。"
      },
      {
        q: "CrewAI 示例为什么让 get_stock_price 在查不到时 raise ValueError，而不是返回一句错误文本？",
        options: ["为了减少 token", "让工具返回干净数据类型并抛出标准错误，agent 能处理异常并决定下一步", "因为 @tool 只允许返回 float", "为了跳过日志"],
        answer: 1,
        explain: "原书注释写明：工具现在返回原始数据（float）或抛出标准 Python 错误，更可复用，并迫使 agent 正确处理结果。返回字符串错误会让 agent 难以区分成功数据与失败信息。"
      },
      {
        q: "在 ADK 代码执行示例中，为什么要分别检查 part.executable_code 与 part.code_execution_result？",
        options: ["因为它们对应生成的代码与其执行结果两类中间事件，最终答案还需从 text part 取", "为了增加 API 调用次数", "因为它们都包含最终答案", "因为事件流只返回代码"],
        answer: 0,
        explain: "原书代码在 run_async 的事件里先打印 agent 生成的 executable_code.code 与 code_execution_result（outcome、output），再从 text part 取最终数值答案；中间步骤与最终响应必须区分。"
      }
    ],
    project: {
      title: "个人财务助手工具集",
      brief: "构建一个能回答财务问题的 agent：用股价查询工具取数、用代码执行工具做精确计算、用邮件工具发摘要。解决 LLM 既不知道实时股价又不擅长算术的问题，并要求每个工具调用可追踪、失败可解释。",
      steps: [
        "用 CrewAI 或 ADK 定义三个工具：股价查询（内置几只模拟股票）、代码执行、邮件发送。",
        "规定股价工具返回 float、查不到抛 ValueError，并在任务描述中说明失败时的回答方式。",
        "设计一条查询链：先取价，再把「以 150 美元买 100 股」的利润计算交给代码执行工具。",
        "为每次工具调用记录工具名、参数、结果与耗时，错误路径单独记录异常类型。",
        "用 10 条涵盖成功、未知股票与算术的查询做端到端测试并核对答案。"
      ],
      acceptance: [
        "实时股价类问题的答案来自工具返回值，而非模型编造的数字。",
        "计算类问题的结果由代码执行工具产出，精度与直接运行 Python 一致。",
        "未知股票与无权限邮件请求均有明确失败说明，日志含工具名、参数与异常类型。"
      ]
    }
  },
  "6": {
    sections: [
      {
        heading: "模式概览（Planning Pattern Overview）",
        body: "原书开篇说，智能行为不止于对即时输入做反应，还需要预见：把复杂任务拆成可管理的小步，并策略化地达成目标。Planning 是 agent 或多 agent 系统形成动作序列、从初始状态走向目标状态的能力。原书把规划 agent 比作被委托复杂目标的专家：要求「organize a team offsite」时，用户给出 what（目标与约束），agent 要自己发现 how；它先理解初始状态（预算、参与人数、期望日期）与目标状态（成功预订的 offsite），再找出连接两者的最优动作序列。计划不是预先已知的，而是针对请求现场生成的。显著特征是适应性：初始计划只是起点，若场地不可用或餐饮商订满，agent 会登记新约束、重新评估选项并提出替代场地或日期。"
      },
      {
        heading: "灵活性与可预测性的权衡（Adaptability vs Predictability）",
        body: "原书强调动态规划是专门工具而非通用解法：当问题的解法已经清晰且可重复时，把 agent 约束到预定义固定工作流更有效，限制自主性可以降低不确定性与不可预测行为的风险，保证可靠一致的结果。因此用规划 agent 还是简单任务执行 agent，取决于一个问题：how 需要被发现，还是已经知道？这一段是本章最重要的边界条件，也把 Planning 与前面章节的 chaining（已知顺序直接串联）区分开来。"
      },
      {
        heading: "实际应用与用例（Practical Applications & Use Cases）",
        body: "原书列举：流程任务自动化中，新员工入职可分解为建系统账号、分配培训模块、与各部门协调等有向子任务序列，agent 按逻辑顺序调用工具并处理依赖；机器人与自主导航中，物理或虚拟实体要从初始状态走到目标状态，在避开障碍、遵守交通规则等约束下优化时间或能耗；结构化信息综合中，研究报告被拆成信息收集、数据摘要、内容结构与迭代精炼等阶段；客服多步问题中，agent 按诊断、实施解决方案、升级的系统化计划推进。原书总结，Planning 让 agent 从被动反应走向目标导向，为需要一连串相互依赖操作的问题提供逻辑框架。"
      },
      {
        heading: "动手代码示例：Crew AI（Hands-on code (Crew AI)）",
        body: "原书用 CrewAI 演示 Planner pattern：agent 先为复杂查询制定多步计划，再顺序执行。显式定义 llm = ChatOpenAI(model=\"gpt-4-turbo\")；planner_writer_agent 的 role 为 Article Planner and Writer，goal 是计划并写一篇简洁有吸引力的摘要，backstory 强调先做清晰可执行计划再写作，allow_delegation=False。任务主题是「The importance of Reinforcement Learning in AI」，description 要求先列项目符号计划再写约 200 词摘要；expected_output 明确规定两段：### Plan（要点列表）与 ### Summary（简洁结构化的摘要）。Crew 用 Process.sequential，kickoff() 执行并打印。原书称这体现显式提示或任务设计能引发规划行为。"
      },
      {
        heading: "Google DeepResearch",
        body: "原书介绍 Gemini DeepResearch 是面向自主信息检索与综合的 agent 系统：通过多步 agentic 流水线动态迭代地查询 Google Search，处理大量 web 来源，评估相关性与知识缺口，再做后续搜索。它不是单次问答，而是把用户 prompt 分解成多点研究计划（Fig.1）并先给用户审阅修改，批准后才进入迭代搜索—分析循环；系统动态构造与细化查询，主动识别知识缺口、交叉验证数据点、消解矛盾。关键架构特点是异步管理，可分析数百来源，对单点故障有韧性，用户可离开并在完成时收到通知；还可整合用户提供的文档。最终输出是结构化多页报告，含 audio overview、图表与原文链接，并显式返回完整来源列表作为 citation。"
      },
      {
        heading: "OpenAI Deep Research API",
        body: "原书称 OpenAI Deep Research API 用 agentic 模型自主推理、规划并综合真实世界信息：给高层查询后自动拆成子问题、用内置工具做 web search、交付带引用的结构化报告。写作时模型为 o3-deep-research-2025-06-26（高质量综合）与更快的 o4-mini-deep-research-2025-06-26（延迟敏感）。优势包括结构化带引用输出、Transparency（暴露推理、具体搜索查询与执行的代码）、Extensibility（支持 MCP 连接私有知识库）。调用 client.responses.create，指定 model、input（developer 角色的 system_message 与 user_query）、reasoning={\"summary\": \"auto\"}、tools=[{\"type\": \"web_search_preview\"}]。代码随后读取 response.output[-1].content[0].text 作为报告，遍历 annotations 取 cited_text/title/url/start_index 至 end_index，并从 output 中筛出 reasoning、web_search_call、code_interpreter_call 检查中间步骤。"
      },
      {
        heading: "一览：是什么、为什么、经验法则（At a Glance）",
        body: "What：复杂问题无法靠单一动作解决，缺少结构化方法时系统难以把高层目标拆成可执行的小任务，导致策略失效、结果不完整。Why：Planning 让 agent 先形成连贯计划，把高层目标分解为可行动的步骤或子目标，按逻辑顺序管理复杂工作流、编排工具、处理依赖；LLM 善于基于海量训练数据生成合理有效计划，把反应式 agent 变成能主动推进复杂目标的战略执行者。Rule of thumb：当请求太复杂、单动作或单工具无法处理时使用，适合多步流程自动化，如生成详细研究报告、新员工入职、竞争分析；凡需一连串相互依赖操作才能得出最终综合结果的任务都适用。"
      },
      {
        heading: "关键要点（Key Takeaways）",
        body: "原书要点：Planning 让 agent 把复杂目标拆成可执行顺序步骤；对多步任务、工作流自动化与复杂环境导航至关重要；LLM 可基于任务描述生成分步方案；显式提示或把任务设计成要求规划步骤，能鼓励框架中的这种行为；Google DeepResearch 是用 Google Search 作为工具的 agent，会反思、规划并执行。原书还强调 DeepResearch 把计划先呈现给用户审阅修改，以及最终报告带完整 citation 与交互特性。"
      },
      {
        heading: "结论（Conclusion）",
        body: "原书结论称 Planning 是把 agent 从简单反应者提升为战略、目标导向执行者的基础组件；现代 LLM 提供核心能力，自主把高层目标分解为连贯可执行步骤。这一模式从 CrewAI agent 制定并遵循写作计划的简单顺序执行，扩展到 Google DeepResearch 那种随信息收集自适应演化的迭代研究计划。规划最终是人类意图与自动执行之间的桥梁，通过结构化的问题解决方式，让 agent 管理复杂工作流并交付全面综合的结果。"
      }
    ],
    deepIdea: [
      "原书用「organize a team offsite」说明什么是真正的规划：用户只定义 what（目标与预算、人数、日期等约束），agent 必须自己发现 how——先理解初始状态与目标状态（成功预订的 offsite），再找出连接两者的动作序列，而且计划是响应请求现场生成的，不是预先写好的脚本。适应性是标志：首选场地不可用或餐饮商订满时，agent 不直接失败，而是登记新约束、重新评估选项、提出替代场地或日期。但原书立刻给出边界：动态规划是专门工具，若解法已知且可重复，固定工作流更可靠；判断标准只有一句——how 需要被发现的才用规划。",
      "机制层面，CrewAI 示例把规划写进任务结构：planner_writer_agent（gpt-4-turbo）的 Task 要求「Create a bullet-point plan for a summary on the topic: 'The importance of Reinforcement Learning in AI'」（意为：针对主题「强化学习在 AI 中的重要性」先制定一份要点式计划），再写约 200 词摘要，expected_output 明确分 ### Plan 与 ### Summary 两段，并用 Process.sequential 执行。Google DeepResearch 则把用户 prompt 分解成多点研究计划先交由用户审阅修改，批准后才开始迭代搜索，动态细化查询、识别知识缺口、交叉验证并消解矛盾，异步处理数百来源，最终产出带 citation、图表与 audio overview 的多页报告。",
      "OpenAI Deep Research API 提供可编程入口：o3-deep-research-2025-06-26 负责高质量综合，o4-mini-deep-research-2025-06-26 面向延迟敏感场景；client.responses.create 传 developer 角色的 system_message 与 user_query、reasoning={\"summary\": \"auto\"} 与 web_search_preview 工具。原书强调两项优势：Transparency——推理、实际搜索查询与执行代码全部暴露，便于调试；Extensibility——支持 MCP 接入私有知识库。在竞争分析与学术文献综述中，它自动化的搜索—筛选循环能处理更多来源，减少选择偏差，但用户审阅计划与核对 citation 仍是必要环节。"
    ],
    useCases: [
      {
        title: "流程任务自动化",
        detail: "新员工入职可分解为有向子任务序列：创建系统账号、分配培训模块、与不同部门协调。agent 生成计划并按逻辑顺序执行，调用所需工具、管理依赖，把高层流程目标转成可执行步骤。"
      },
      {
        title: "机器人与自主导航",
        detail: "物理机器人或虚拟实体要从初始状态走到目标状态，生成路径或动作序列，在时间或能耗上优化，同时遵守避开障碍、交通规则等环境约束。原书称规划在此是状态空间遍历的基础。"
      },
      {
        title: "结构化信息综合",
        detail: "生成研究报告时，agent 规划出信息收集、数据摘要、内容结构与迭代精炼等独立阶段，按计划推进；这让最终报告不是零散拼接，而是有层次的综合产物。"
      },
      {
        title: "客服多步问题",
        detail: "面对需要多步解决的问题，agent 制定并遵循系统化计划：先诊断，再实施方案，必要时升级。原书把它列为规划在 customer support 场景中的典型应用。"
      },
      {
        title: "竞争分析与学术综述",
        detail: "DeepResearch 可被指定系统收集市场趋势、竞品规格、网络舆情与营销策略，替代人工逐家跟踪；学术场景则识别与总结基础论文、追踪概念演化、描绘新兴研究前沿，加速最耗时的起步阶段。"
      }
    ],
    tradeoffs: [
      {
        aspect: "灵活性 vs 可预测性",
        detail: "原书专门用一节论述：动态规划适合 how 未知的场景，能绕开场地、餐饮等新约束；若解法已知且可重复，固定工作流通过限制自主性降低不确定性，保证一致结果。选择取决于 how 是否需要被发现。"
      },
      {
        aspect: "延迟 / 成本",
        detail: "原书指出 DeepResearch 是 long-running process，可分析数百来源，异步执行以便用户离开并在完成时通知。相对单次问答，这类规划式研究的时间与资源投入显著更大，换来更全面的覆盖。"
      },
      {
        aspect: "透明度",
        detail: "原书称 OpenAI Deep Research API 的 Transparency 是核心优势：暴露 agent 的推理、具体 web 搜索查询与运行过的代码，可详细调试并理解最终答案如何构造；相比之下 ChatGPT 中的过程更抽象。"
      },
      {
        aspect: "可控性与可扩展性",
        detail: "DeepResearch 先把多点研究计划呈现给用户审阅修改，再开始执行；API 侧通过 MCP 连接私有知识库，把公开 web 研究与内部数据混合。两者分别提高执行前的可控性与结果的信息广度。"
      }
    ],
    codeExamples: [
      {
        framework: "CrewAI",
        title: "先列计划再写摘要的 Planner 任务",
        code: `import os
from dotenv import load_dotenv
from crewai import Agent, Task, Crew, Process
from langchain_openai import ChatOpenAI

load_dotenv()
llm = ChatOpenAI(model="gpt-4-turbo")
planner_writer_agent = Agent(
    role='Article Planner and Writer',
    goal='Plan and then write a concise, engaging summary on a specified topic.',
    backstory=('You are an expert technical writer and content strategist. '
               'Your strength lies in creating a clear, actionable plan before writing.'),
    verbose=True, allow_delegation=False, llm=llm,
)
topic = "The importance of Reinforcement Learning in AI"
high_level_task = Task(
    description=(f"1. Create a bullet-point plan for a summary on the topic: '{topic}'.\\n"
                 f"2. Write the summary based on your plan, keeping it around 200 words."),
    expected_output=("A final report containing two distinct sections:\\n\\n"
                     "### Plan\\n- A bulleted list outlining the main points.\\n\\n"
                     "### Summary\\n- A concise and well-structured summary of the topic."),
    agent=planner_writer_agent,
)
crew = Crew(agents=[planner_writer_agent], tasks=[high_level_task], process=Process.sequential)
result = crew.kickoff()
print(result)`,
        note: "出自原书 Hands-on code (Crew AI)，保留 gpt-4-turbo、角色设定、200 词要求、### Plan / ### Summary 输出契约与 Process.sequential；依赖 crewai、langchain-openai 与 OPENAI_API_KEY。"
      },
      {
        framework: "OpenAI API",
        title: "Deep Research API：生成报告并抽取引用与中间步骤",
        code: `from openai import OpenAI

client = OpenAI(api_key="YOUR_OPENAI_API_KEY")
system_message = """You are a professional researcher preparing a structured, data-driven report.
Focus on data-rich insights, use reliable sources, and include inline citations."""
user_query = "Research the economic impact of semaglutide on global healthcare systems."
response = client.responses.create(
    model="o3-deep-research-2025-06-26",
    input=[
        {"role": "developer", "content": [{"type": "input_text", "text": system_message}]},
        {"role": "user", "content": [{"type": "input_text", "text": user_query}]},
    ],
    reasoning={"summary": "auto"},
    tools=[{"type": "web_search_preview"}],
)
final_report = response.output[-1].content[0].text
annotations = response.output[-1].content[0].annotations
for i, citation in enumerate(annotations):
    print(f"Citation {i+1}:", final_report[citation.start_index:citation.end_index],
          citation.title, citation.url)
reasoning_step = next(item for item in response.output if item.type == "reasoning")
search_step = next(item for item in response.output if item.type == "web_search_call")
print(search_step.action['query'], search_step.status)`,
        note: "出自原书 OpenAI Deep Research API 代码块，保留模型 ID、developer/user input、reasoning summary、web_search_preview、annotations 与中间步骤检查；依赖 openai 与有效 API key，还可加 code_interpreter 或 MCP 工具。"
      }
    ],
    pitfalls: [
      "动态规划不是通用解法：解法已知且可重复时，原书建议用固定工作流限制自主性，降低不可预测行为风险。",
      "计划必须先给用户审阅修改：DeepResearch 在批准后才启动搜索循环，跳过这一步会让错误目标一路执行下去。",
      "来源多不等于结论可靠：原书强调要识别知识缺口、交叉验证数据点并消解矛盾，最终报告须带 citation 供核对。",
      "中间步骤要显式检查：API 示例代码从 response.output 中筛 reasoning、web_search_call、code_interpreter_call，否则无法调试答案来源。",
      "异步长任务需容错：原书称 DeepResearch 可分析数百来源，设计上对单点故障有韧性并允许用户离开后接收通知。"
    ],
    deepQuiz: [
      {
        q: "原书用「organize a team offsite」说明判断该不该用 Planning 的关键问题是什么？",
        options: ["任务是否涉及外部 API", "how 是否需要被发现，还是已经知道", "预算是否充足", "是否使用 Gemini 模型"],
        answer: 1,
        explain: "原书明确写道：用规划 agent 还是简单任务执行 agent，取决于 how 需要被 discovers 还是已经知道。若解法已知且可重复，固定工作流更可靠；只有现场生成计划的任务才需要 Planning。"
      },
      {
        q: "OpenAI Deep Research API 示例中，annotations 的 start_index 与 end_index 用来做什么？",
        options: ["切出被引用文本片段以定位引用对应的原文", "控制模型温度", "指定搜索次数", "分页显示报告"],
        answer: 0,
        explain: "原书代码用 final_report[citation.start_index:citation.end_index] 取 cited_text，并打印 title、url 与字符位置。这让每条 inline citation 能对应到报告中的具体文本与来源。"
      },
      {
        q: "按原书，Google DeepResearch 的计划审阅步骤发生在哪个时点？",
        options: ["报告生成之后", "执行搜索循环之前", "每次搜索之后", "从不发生"],
        answer: 1,
        explain: "原书写明系统先把用户 prompt 分解成 multi-point research plan 并呈现给用户审阅与修改，allows collaborative shaping；计划被批准后才启动迭代搜索与分析循环。"
      }
    ],
    project: {
      title: "竞品分析深度研究助手",
      brief: "构建一个面向指定行业的竞品研究 agent：先产出可审阅的多点研究计划，经确认后迭代检索公开资料、识别知识缺口并交叉验证，最终输出带引用的结构化报告。目标是替代人工逐家跟踪竞品，把时间放在战略解读而非数据收集。",
      steps: [
        "输入行业与竞品名单，让 agent 输出项目编号的研究计划供用户确认或修改。",
        "批准后按计划逐项检索，记录每次查询词与来源，发现缺口时动态追加搜索。",
        "对关键数据点（价格、规格、舆情）要求至少两个来源交叉验证，冲突处标注差异。",
        "生成分章节报告，每段关键结论附 inline citation 与来源链接。",
        "安排一次用户审阅：对照计划逐项检查覆盖度，并抽查引用是否指向真实来源。"
      ],
      acceptance: [
        "研究计划在执行前可见且可编辑，确认后才开始检索。",
        "报告中每个关键数据点都有 citation，抽查 10 条引用均能定位到对应来源文本。",
        "计划列出的研究点全部有对应章节，遗漏项在报告中显式标注为缺口。"
      ]
    }
  },
  "7": {
    sections: [
      {
        heading: "模式概览（Multi-Agent Collaboration Pattern Overview）",
        body: "原书指出，单体 agent 架构对定义良好的问题有效，但面对复杂多领域任务常受限；Multi-Agent Collaboration 把系统组织成多个不同专用 agent 的协作整体。前提是任务分解：高层目标拆成离散子问题，各自交给具备对应工具、数据访问或推理能力的 agent，如研究 query 分给 Research Agent、Data Analysis Agent、Synthesis Agent。原书强调系统有效性不只来自分工，更依赖 agent 间通信机制：需要标准化通信协议与共享本体，让 agent 交换数据、委派子任务、协调动作，保证最终输出连贯。这种分布式架构带来模块化、可扩展性与鲁棒性——单个 agent 失败不一定导致整体失败；协作产生协同效应，集体表现超过任一成员。"
      },
      {
        heading: "协作形式（Collaboration Forms）",
        body: "原书列出六种协作形式：Sequential Handoffs（一个 agent 完成并把输出交给下一个，类似 Planning 但明确涉及不同 agent）；Parallel Processing（多个 agent 同时处理不同部分，结果后合并）；Debate and Consensus（不同视角与信息源的 agent 讨论评估选项，达成共识或更优决策）；Hierarchical Structures（manager agent 按工具访问或插件能力动态委派，各 agent 也可分管相关工具组）；Expert Teams（researcher、writer、editor 等领域专家协作产出复杂成果）；Critic-Reviewer（先产出计划、草稿或答案，再由另一组 agent 按政策、安全、合规、正确性、质量与组织目标审评，原作者或终审 agent 据反馈修订）。原书称后者对代码生成、研究写作、逻辑检查与伦理对齐尤其有效。"
      },
      {
        heading: "实际应用与用例（Practical Applications & Use Cases）",
        body: "原书列举：复杂研究中四个 agent 分别搜学术库、摘要发现、识别趋势、综合成报告，模仿人类研究团队；软件开发中由需求分析师、代码生成者、测试者与文档撰写者互相传递产物；创意内容生成中市场研究、文案、图像设计（用图像生成工具）与社媒排期 agent 协作；金融分析中分别抓股票数据、分析新闻情感、做技术分析并给投资建议；客服升级中一线 agent 处理初始查询，复杂问题按难度交给技术专家或账单专家；供应链优化中 agent 代表供应商、制造商、分销商节点协同优化库存、物流与排程；网络分析与修复中多 agent 协作定位故障并建议修复，还能与传统 ML 模型和工具集成。"
      },
      {
        heading: "相互关系与通信结构（Interrelationships and Communication Structures）",
        body: "原书给出从简单到复杂的谱系：Single Agent 独立运行，易实现但受个体范围限制；Network 中多 agent 去中心化点对点交互，抗单点失败，但通信开销大、大网络中难以保证决策连贯；Supervisor 由专门 agent 作为通信、任务分配与冲突解决中心，权限清晰但引入单点故障与瓶颈；Supervisor as a Tool 让 supervisor 更像提供资源、指导与分析支持，而不下达每步指令，避免僵硬的自上而下控制；Hierarchical 扩展到多层 supervisor，适合可分层分解的复杂问题；Custom 允许混合或全新结构，优化特定指标或融入领域知识，但需要深入理解多 agent 原理与通信协议。选择取决于任务复杂度、agent 数量、自主程度、鲁棒性需求与可接受开销。"
      },
      {
        heading: "动手代码示例：Crew AI（Hands-on code (Crew AI)）",
        body: "原书用 CrewAI 定义两个 agent 协作写 AI 趋势博客：researcher 的 role 为 Senior Research Analyst，goal 是找并总结最新 AI 趋势；writer 的 role 为 Technical Content Writer。research_task 要求「Research the top 3 emerging trends in Artificial Intelligence in 2024-2025. Focus on practical applications and potential impact」（意为：调研 2024–2025 年人工智能领域的前三大新兴趋势，重点关注实际应用与潜在影响）；writing_task 要求基于研究结果写 500 词博客，且 context=[research_task] 显式建立依赖。Crew 装配两 agent 两任务，process=Process.sequential，llm=ChatGoogleGenerativeAI(model=\"gemini-2.0-flash\")，verbose=2；main 先检查 GOOGLE_API_KEY 再 kickoff()。原书以此演示顺序交接式协作与任务依赖。"
      },
      {
        heading: "动手代码示例：Google ADK（Hands-on Code (Google ADK)）",
        body: "原书给多份 ADK 示例。层级结构示例：自定义 TaskExecutor 继承 BaseAgent，实现 _run_async_impl 产出「Task finished successfully」事件；greeter 为 LlmAgent，coordinator 的 instruction 要求问候委托 Greeter、执行任务委托 TaskExecutor，通过 sub_agents 建立父子关系并用 assert greeter.parent_agent == coordinator 验证。LoopAgent 示例定义 ConditionChecker 检查 session.state['status']，completed 时用 EventActions(escalate=True) 停止循环，StatusPoller 设 max_iterations=10。SequentialAgent 示例用 Step1_Fetch（output_key=\"data\"）与 Step2_Process（从 state['data'] 读）组成 MyPipeline。ParallelAgent 示例用 weather_fetcher/news_fetcher 并发写入 weather_data/news_data。Agent as a Tool 示例把 ImageGen 包装成 AgentTool，Artist agent 先发明 prompt 再调用图像生成子 agent，返回 mock_image_data_for_a_cat_wearing_a_hat。"
      },
      {
        heading: "一览：是什么、为什么、经验法则（At a Glance）",
        body: "What：复杂问题常超出单一 LLM agent 的能力，它缺少多样专用技能或工具访问，成为瓶颈，导致多领域目标处理低效、结果不完整。Why：Multi-Agent Collaboration 建立多个协作 agent 系统，把复杂问题拆成更小子问题，每个交给具备精确工具与能力的专用 agent；它们通过顺序交接、并行工作流或层级委派等通信协议与交互模型协作，产生单个 agent 无法实现的协同效果。Rule of thumb：当任务对单 agent 太复杂、可拆成需要专门技能或工具的子任务时使用，尤其适合多样专长、并行处理或多阶段结构化流程，如复杂研究分析、软件开发与创意内容生成。"
      },
      {
        heading: "关键要点与结论（Key Takeaways & Conclusion）",
        body: "原书要点：多 agent 协作指多个 agent 为共同目标一起工作；利用专门角色、分布式任务与 agent 间通信；协作形式包括顺序交接、并行处理、辩论或层级结构；适合需要多样专长或多个不同阶段的复杂问题。结论称本章探讨了编排多个专用 agent 的益处，强调各种协作模型在跨领域处理复杂多维问题中的关键作用；理解 agent 协作自然引向它们与外部环境的交互问题。原书配图为 Multi-Agent design pattern，延伸阅读给出多 agent 协作机制综述。"
      }
    ],
    deepIdea: [
      "原书论证从单体架构的瓶颈出发：定义良好的问题一个 agent 就够，但跨领域复杂任务需要把高层目标拆成离散子问题，分别交给拥有相应工具、数据访问或推理能力的 agent，例如 Research Agent、Data Analysis Agent、Synthesis Agent。它强调有效性不只来自分工，更取决于通信：需要标准化协议与共享本体，让 agent 交换数据、委派子任务、协调动作，最终输出才连贯。分布式结构带来模块化、可扩展性与鲁棒性，单个 agent 失败不必导致整体崩溃，群体表现还能产生超过任一成员的协同效应。",
      "CrewAI 示例把协作落到博客生产：researcher（Senior Research Analyst）执行「Research the top 3 emerging trends in Artificial Intelligence in 2024-2025」（意为：调研 2024–2025 年人工智能领域的前三大新兴趋势）任务，writer（Technical Content Writer）的 writing_task 要求写 500 词博客并通过 context=[research_task] 显式依赖研究成果，Crew 用 Process.sequential 与 gemini-2.0-flash 顺序编排。ADK 示例更丰富：TaskExecutor 继承 BaseAgent 自定义非 LLM 行为，coordinator 通过 sub_agents 建立父子关系并用 assert 验证；ConditionChecker 检查 state['status']，completed 时以 EventActions(escalate=True) 停止 StatusPoller 的 10 轮循环；ImageGen 被 AgentTool 包装后供 Artist 调用，返回 mock_image_data_for_a_cat_wearing_a_hat。",
      "边界条件集中在通信结构的选择上：Network 点对点抗单点失败，但通信开销大且大网络中决策难以连贯；Supervisor 权限清晰却引入单点故障与瓶颈；Supervisor as a Tool 让上位 agent 提供资源与分析支持而不逐条下令，避免僵硬控制；Hierarchical 用多层 supervisor 管理可分解的复杂问题；Custom 能混合各种结构，但要求设计者深入理解通信协议、协调机制与涌现行为。原书强调最优选择取决于任务复杂度、agent 数量、自主程度、鲁棒性需求与可接受的通信开销。"
    ],
    useCases: [
      {
        title: "复杂研究与鉴定",
        detail: "团队中一个 agent 专搜学术数据库，一个摘要发现，一个识别趋势，第四个综合成报告，模仿人类研究团队的分工。原书称这种结构特别适合需要多种专门知识、多个离散阶段或并行与交叉印证的挑战。"
      },
      {
        title: "软件开发",
        detail: "agent 分别扮演需求分析师、代码生成者、测试者与文档撰写者，彼此传递产物以构建并验证组件。每个角色只需关心自己那一环的输入输出，便于独立替换与扩展。"
      },
      {
        title: "创意内容生成",
        detail: "一次营销活动可由市场研究 agent、文案 agent、图像设计 agent（使用图像生成工具）与社媒排期 agent 协作完成；原书也列出 Critic-Reviewer 用于研究写作与伦理对齐的评审核节。"
      },
      {
        title: "金融分析与客服升级",
        detail: "金融场景中 agent 分别抓股票数据、分析新闻情感、做技术分析并生成投资建议；客服场景中一线 agent 处理初始查询，复杂问题按难度交给技术专家或账单专家，形成顺序 handoff。"
      },
      {
        title: "供应链与网络运维",
        detail: "供应链中 agent 代表供应商、制造商、分销商节点，协同优化库存、物流与排程以应对需求变化或中断；网络分析中多 agent 协作定位故障并建议修复，还能与传统 ML 模型和工具集成。"
      }
    ],
    tradeoffs: [
      {
        aspect: "模块化与鲁棒性",
        detail: "原书指出分布式架构让单个 agent 失败不必导致整体失败，并带来模块化、可扩展性与协同效应；但每种通信模型的鲁棒性不同，Network 抗单点失败，Supervisor 则把风险集中到中心节点。"
      },
      {
        aspect: "通信开销",
        detail: "原书明确说 Network 模型虽具韧性，但管理通信开销并确保大网络中决策连贯很困难；Custom 结构需要审慎设计通信协议与协调机制，开销随 agent 数量与自主程度上升。"
      },
      {
        aspect: "质量控制",
        detail: "Critic-Reviewer 形式让另一组 agent 按政策、安全、合规、正确性、质量与组织目标审评初稿，再由原作者或终审 agent 修订。原书称它提升鲁棒性与质量，降低幻觉或错误概率。"
      },
      {
        aspect: "成本 / 复杂度",
        detail: "原书未量化成本，但多 agent 意味着多次模型调用、角色定义与状态传递；工程补充：在任务可单体完成时引入多 agent 只会增加延迟与协调失败面，应按任务复杂度与所需专长决定是否使用。"
      }
    ],
    codeExamples: [
      {
        framework: "CrewAI",
        title: "研究员 + 写手的顺序博客协作",
        code: `import os
from dotenv import load_dotenv
from crewai import Agent, Task, Crew, Process
from langchain_google_genai import ChatGoogleGenerativeAI

load_dotenv()
assert os.getenv("GOOGLE_API_KEY"), "GOOGLE_API_KEY not found in .env"
llm = ChatGoogleGenerativeAI(model="gemini-2.0-flash")
researcher = Agent(
    role='Senior Research Analyst', goal='Find and summarize the latest trends in AI.',
    backstory="Experienced research analyst spotting key trends.", verbose=True, allow_delegation=False,
)
writer = Agent(
    role='Technical Content Writer', goal='Write a clear and engaging blog post based on research findings.',
    backstory="Translates complex technical topics into accessible content.", verbose=True, allow_delegation=False,
)
research_task = Task(
    description="Research the top 3 emerging trends in Artificial Intelligence in 2024-2025. Focus on practical applications and potential impact.",
    expected_output="A detailed summary of the top 3 AI trends, including key points and sources.",
    agent=researcher,
)
writing_task = Task(
    description=("Write a 500-word blog post based on the research findings. "
                 "Make it engaging and easy for a general audience to understand."),
    expected_output="A complete 500-word blog post about the latest AI trends.",
    agent=writer, context=[research_task],
)
crew = Crew(agents=[researcher, writer], tasks=[research_task, writing_task],
            process=Process.sequential, llm=llm, verbose=2)
print(crew.kickoff())`,
        note: "出自原书 Hands-on code (Crew AI)，保留两个角色、2024-2025 三大趋势任务、500 词博客、context=[research_task] 依赖、gemini-2.0-flash 与 Process.sequential；依赖 crewai、langchain-google-genai 与 GOOGLE_API_KEY。"
      },
      {
        framework: "Google ADK",
        title: "层级结构：coordinator 委派 Greeter 与自定义 TaskExecutor",
        code: `from google.adk.agents import LlmAgent, BaseAgent
from google.adk.agents.invocation_context import InvocationContext
from google.adk.events import Event
from typing import AsyncGenerator

class TaskExecutor(BaseAgent):
    """A specialized agent with custom, non-LLM behavior."""
    name: str = "TaskExecutor"
    description: str = "Executes a predefined task."
    async def _run_async_impl(
        self, context: InvocationContext) -> AsyncGenerator[Event, None]:
        yield Event(author=self.name, content="Task finished successfully.")

greeter = LlmAgent(
    name="Greeter", model="gemini-2.0-flash-exp",
    instruction="You are a friendly greeter.",
)
task_doer = TaskExecutor()
coordinator = LlmAgent(
    name="Coordinator", model="gemini-2.0-flash-exp",
    description="A coordinator that can greet users and execute tasks.",
    instruction=("When asked to greet, delegate to the Greeter. "
                 "When asked to perform a task, delegate to the TaskExecutor."),
    sub_agents=[greeter, task_doer],
)
assert greeter.parent_agent == coordinator
assert task_doer.parent_agent == coordinator
print("Agent hierarchy created successfully.")`,
        note: "出自原书 Hands-on Code (Google ADK) 的层级示例，保留 BaseAgent 子类、_run_async_impl、coordinator 的两个 sub_agents 与 parent_agent 断言；依赖 google-adk。"
      },
      {
        framework: "Google ADK",
        title: "Agent as a Tool：Artist 调用 ImageGen 子 agent",
        code: `from google.adk.agents import LlmAgent
from google.adk.tools import agent_tool

def generate_image(prompt: str) -> dict:
    """Generate an image; returns status and image_bytes."""
    print(f"TOOL: Generating image for prompt: '{prompt}'")
    return {"status": "success",
            "image_bytes": b"mock_image_data_for_a_cat_wearing_a_hat",
            "mime_type": "image/png"}

image_generator_agent = LlmAgent(
    name="ImageGen", model="gemini-2.0-flash",
    description="Generates an image based on a detailed text prompt.",
    instruction=("You are an image generation specialist. Use the 'generate_image' tool "
                 "with the user's entire request as the 'prompt' argument. "
                 "After the tool returns image bytes, you MUST output the image."),
    tools=[generate_image],
)
image_tool = agent_tool.AgentTool(
    agent=image_generator_agent,
    description="Use this tool to generate an image from a descriptive prompt.",
)
artist_agent = LlmAgent(
    name="Artist", model="gemini-2.0-flash",
    instruction=("You are a creative artist. First, invent a creative and descriptive "
                 "prompt for an image. Then use the 'ImageGen' tool to generate it."),
    tools=[image_tool],
)`,
        note: "出自原书 Agent as a Tool 示例，保留 generate_image 的 mock bytes、ImageGen、AgentTool 包装与 Artist 的两步指令；AgentTool 的 description 是父 agent 看到的关键信息。"
      }
    ],
    pitfalls: [
      "缺少标准化通信协议与共享本体时，agent 间交换的数据无法被一致理解，最终输出会失去连贯性。",
      "Supervisor 模型引入单点故障，下属过多或任务过复杂时会成为瓶颈；原书把它列为该结构的固有代价。",
      "Network 模型虽抗单点失败，但通信开销大，大型无结构网络中难以保证决策连贯。",
      "Custom 结构需要深入理解多 agent 原理并审慎考虑通信协议、协调机制与涌现行为，不宜随意拼装。",
      "AgentTool 的 description 是父 agent 唯一看到的说明，写不清会导致调用错误；子 agent 还需明确把结果输出。",
      "工程补充：并行分支必须用独立 output_key 存 state，否则状态键冲突会覆盖彼此结果。"
    ],
    deepQuiz: [
      {
        q: "原书为何说多 agent 系统的有效性不只来自分工？",
        options: ["因为模型越大越好", "因为依赖标准化通信协议与共享本体来交换数据、委派并协调，才能保证输出连贯", "因为 agent 数量越多越好", "因为不需要任务分解"],
        answer: 1,
        explain: "原书明确指出，系统 efficacy 关键取决于 inter-agent communication：需要 standardized communication protocol 与 shared ontology，让 agent 交换数据、委派子任务并协调动作，最终输出才 coherent。"
      },
      {
        q: "Supervisor as a Tool 与标准 Supervisor 模型的核心差别是什么？",
        options: ["前者没有 supervisor", "前者侧重提供资源、指导与分析支持，而不逐条下达指令", "前者只能用于两个 agent", "前者不允许子 agent 通信"],
        answer: 1,
        explain: "原书写明该模型中 supervisor 的角色更少是 direct command and control，更多是提供 tools、data 或 computational services，让其他 agent 更高效地工作，避免僵硬的自上而下控制。"
      },
      {
        q: "CrewAI 示例中 writing_task 设置 context=[research_task] 的作用是什么？",
        options: ["让 writer 与 researcher 并行", "显式建立写作对研究输出的依赖，把研究成果作为上下文传入", "减少 verbose 日志", "替换 llm 模型"],
        answer: 1,
        explain: "原书代码通过 context=[research_task] 把研究任务的结果接入写作任务，形成顺序 handoff；这正是 Sequential Handoffs 协作形式的实现，writing 依赖 research 的产物。"
      }
    ],
    project: {
      title: "AI 趋势博客编辑部",
      brief: "组建一个多 agent 编辑部：研究 agent 检索并总结三大 AI 趋势，写作 agent 据其产出写 500 词博客，评审 agent 按事实准确性与可读性给出结构化意见，由写作 agent 修订。目标是让不同专长的 agent 分工协作，产出比单一 agent 更可靠的稿件。",
      steps: [
        "定义三个角色：Senior Research Analyst、Technical Content Writer、FactChecker/Critic。",
        "用 CrewAI 建 research_task 与 writing_task，并以 context=[research_task] 建立依赖。",
        "加入 critic 任务，输出含 status 与 reasoning 的结构化评审，并回流给 writer 修订一轮。",
        "在 ADK 中用层级 coordinator 或 AgentTool 复刻同一流程，验证父子关系与状态传递。",
        "比较单 agent 基线与多 agent 版在事实准确率和结构完整度上的差异。"
      ],
      acceptance: [
        "写作任务确实消费研究任务的输出，日志可见 context 传入。",
        "评审输出为结构化字典，且至少触发一次修订。",
        "多 agent 版在抽查的事实准确率上不低于单 agent 基线，且报告结构完整。"
      ]
    }
  }
});
