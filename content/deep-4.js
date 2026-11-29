window.DEEP = window.DEEP || {};
Object.assign(window.DEEP, {
  "A": {
    sections: [
      {
        heading: "提示工程导论（Introduction to Prompting）",
        body: "附录把提示（prompting）重新界定为一门工程学科：它是通过与语言模型沟通来引导其产出期望结果的输入构造过程，包括组织请求、提供相关上下文、规定输出格式并示范期望的回答类型。精心设计的提示能把模型潜力转化为准确、相关、有创造性的回答，拙劣的提示则带来含糊、无关甚至错误的结果。提示工程的目标是稳定地从模型中获得高质量响应，这要求理解模型的能力边界，并把意图有效传达给它。作者强调，本附录讨论的技巧超越基本交互：结构化复杂请求、增强推理能力、控制输出格式、整合外部信息，适用于从简单聊天机器人到复杂多智能体系统的各类应用。主章节详述的 agentic patterns 定义了智能体如何规划、使用工具、管理记忆与协作，而它们的成效取决于能否与语言模型有意义地交互。因此提示不是外围技巧，而是整个智能体架构的基础设施。"
      },
      {
        heading: "核心提示原则（Core Prompting Principles）",
        body: "有效提示建立在几条跨模型、跨任务复杂度都成立的通用原则上。清晰与具体要求指令不含歧义，因为模型解释的是模式，多重解读会导致意外回答；要明确定义任务、输出格式与限制条件。简洁并不意味着牺牲具体性，指令应当直接，多余措辞和复杂句式会混淆主指令——让用户困惑的表达通常也会让模型困惑。作者列出一组推荐动词：Act、Analyze、Categorize、Classify、Compare、Create、Describe、Extract、Generate、Identify、List、Predict、Retrieve、Summarize、Translate、Write 等；相比「Think about summarizing this」（意为：思考一下如何总结这个），直接说「Summarize the following text」（意为：总结以下文本）更有效，因为精确动词会激活相应训练数据与处理过程。指令优于约束：正面说明要做什么通常比罗列禁止事项更有效，过度依赖约束会让模型聚焦回避而非目标，但在安全与严格格式场景仍有必要。最后是实验与迭代：从草稿开始，测试、分析输出、找出不足再修改；模型版本、temperature、top-p 与措辞的细微变化都会改变结果，记录每次尝试至关重要。"
      },
      {
        heading: "基础提示技术：零次、一次与少样本（Basic Prompting Techniques）",
        body: "零次提示（Zero-Shot）只给任务描述与输入，不提供任何输入输出示例，完全依赖预训练，例如「Translate the following English sentence to French: 'Hello, how are you?'」（意为：把下面的英文句子翻译成法语：“你好，你好吗？”）；它适合模型训练中大量见过的问题回答、文本补全与简单摘要，是最先尝试的快捷方式。一次提示（One-Shot）在任务前给一个示例，用于输出格式或风格较特殊的场景，例如先给「English: 'Thank you.' Spanish: 'Gracias.'」（意为：英文：“谢谢你。”；西班牙文：“谢谢。”），再让模型补全「English: 'Please.' Spanish:」（意为：英文：“请。”；西班牙文：待补全）。少样本提示（Few-Shot）通常给三到五个输入输出对，以展示更清晰的模式，尤其适合分类、按 schema 抽取与特定风格生成。作者强调示例的质量与多样性：示例要准确、有代表性并覆盖边界情况，一个小错误就会让模型困惑；分类任务的示例应打乱不同类别的顺序，防止过拟合于排列顺序。随着 Gemini 等模型长上下文能力增强，还出现「many-shot」学习，可在提示中直接放入数百个例子来学习更 intricate 的模式。"
      },
      {
        heading: "结构化提示：系统、角色与分隔符（Structuring Prompts）",
        body: "除示例之外，提示的分区结构同样关键。系统提示（System prompting）设定整体上下文与目标，规定一次交互或会话中的行为、人设、语气与安全边界，例句为「You are a helpful and harmless AI assistant. Respond to all queries in a polite and informative manner. Do not generate content that is harmful, biased, or inappropriate」（意为：你是一个乐于助人且无害的 AI 助手。请以礼貌且信息充分的方式回应所有询问。不要生成有害、有偏见或不恰当的内容）；作者还提到 Vertex AI Prompt Optimizer 可基于用户定义的指标与目标数据对系统提示做自动迭代优化。角色提示（Role prompting）赋予模型特定身份，如「Act as a travel guide」（意为：扮演一名导游）或「You are an expert data analyst」（意为：你是一名数据分析专家），也可指定风格为「a humorous and inspirational style」（意为：一种幽默且鼓舞人心的风格），例句是「Act as a seasoned travel blogger. Write a short, engaging paragraph about the best hidden gem in Rome」（意为：扮演一位经验丰富的旅行博主，写一段简短、引人入胜的段落，介绍罗马最棒的隐藏瑰宝）。分隔符则用三个反引号、XML 标签如 <instruction> 与 <article>，或 --- 标记，把指令、上下文、示例与输入在视觉和程序上分开，减少误读，例如把摘要要求放进 <instruction>、文章正文放进 <article>。"
      },
      {
        heading: "上下文工程（Context Engineering）",
        body: "上下文工程与静态系统提示不同，它在运行时动态提供任务所需的背景信息，帮助模型把握细微差别、回忆历史交互并整合相关细节。其层次包括：定义操作参数的 system prompts；外部数据，如从知识库主动获取的 retrieved documents、调用 API 得到的 tool outputs，以及用户身份、交互历史、环境状态等 implicit data；隐式数据还带来隐私与伦理挑战，在企业、医疗、金融领域必须有稳健治理。原书的核心命题是：输出质量更多取决于所提供上下文的丰富度，而非模型架构本身，因此即使先进模型在视野有限时也会表现不佳。一个上下文工程化的 agent 在回答前会整合日历空闲时段、与邮件收件人的职业关系、以往会议纪要，从而给出个性化且实用的结果。「工程」意味着搭建运行时抓取与转换管道并建立反馈回路；Google 的 Vertex AI prompt optimizer 可用样本提示、系统指令与模板程序化地精炼上下文输入，跨模型适配而无需大量手工改写，把无状态聊天机器人变成具备情境感知的系统。"
      },
      {
        heading: "结构化输出与 Pydantic（Structured Output）",
        body: "提示的目标常不是自由文本，而是 JSON、XML、CSV 或 Markdown 表格等机器可读格式；显式规定格式并给出 schema 或示例，可引导模型组织响应，便于后续系统解析，并在抽取数据时抑制幻觉。原书示例要求从「Contact John Smith at 123 Main St, Anytown, CA or call (555) 123-4567.」（意为：联系加州安尼敦主街 123 号的约翰·史密斯，或拨打 (555) 123-4567。）中抽取并按 name、address、phone_number 三个键返回 JSON。更进一步，可用 Pydantic 把 LLM 输出填充为对象：定义 User(BaseModel)，字段含 name、email: EmailStr、date_of_birth: Optional[date]、interests: List[str]，再用 model_validate_json 一步完成解析与校验，非法输入抛 ValidationError；XML 可用 xmltodict 转字典并借 Field aliases 映射到对象字段。作者称这种在系统边界「parse, don't validate」（意为：先解析，后校验）的做法能保证组件间互操作性，让 LLM 输出可靠地传给函数、API 或数据处理流水线。"
      },
      {
        heading: "思维链与自洽性（Chain of Thought & Self-Consistency）",
        body: "CoT 要求模型在给出答案前显式生成中间推理步骤，即「think step by step」（意为：一步步思考），模拟人类把问题拆成小块逐步求解。它有变体：Zero-Shot CoT 仅追加「Let's think step by step」（意为：让我们一步步思考），原书例子是 60 英里每小时行驶 240 英里需多久；Few-Shot CoT 则给出含输入、逐步推理与最终输出的多个例子，如三个连续整数和为 36 解得 11、12、13，Sarah 有 5 个苹果买 8 个吃 3 个剩 10 个。CoT 实现成本低、无需微调，能提升可解释性与跨模型版本的鲁棒性，代价是输出变长、token 与响应时间上升；作者建议把答案放在推理之后，并对单一正确答案的任务设 temperature=0。Self-Consistency 在 CoT 基础上用更高温度多次采样不同推理路径，抽取各路径答案后多数投票：对「All birds can fly」（意为：所有的鸟都会飞）三次运行得到 True、False、True，最终取 True。它给出答案正确的伪概率，但需多次运行同一查询，计算成本明显更高。"
      },
      {
        heading: "后退提示与思维树（Step-Back Prompting & Tree of Thoughts）",
        body: "后退提示先让模型考虑与任务相关的一般原则或概念，再把该回答作为上下文解决具体问题，以激活背景知识、减少表层元素影响并缓解偏差。原书例子是先问「What are the key factors that make a good detective story?」（意为：一部好的侦探小说有哪些关键因素？），模型列出 red herrings、compelling motive、flawed protagonist、logical clues、satisfying resolution 等要素，再把这份回答连同「write a short plot summary for a new mystery novel set in a small town」（意为：为一部以小镇为背景的新悬疑小说写一段简短的情节摘要）一起提交。思维树（ToT）把线性 CoT 扩展为树结构：每个节点是一个 thought，即作为中间步骤的连贯语言序列，从节点可分支探索替代路径，适合需要探索、回溯与多方案评估的问题。原书以「Develop three different possible endings for a story based on these plot points」（意为：根据这些情节点为故事构思三种不同的可能结局）为例，说明 ToT 能从关键转折点展开不同叙事分支，甚至从初始错误中恢复；但它比线性 CoT 更耗算力、实现更复杂。"
      },
      {
        heading: "工具调用与 ReAct（Tool Use / Function Calling & ReAct）",
        body: "函数调用让模型超越内部能力去搜索网页、访问数据库、发邮件或调用 API。现代模型经微调后会解读工具描述与参数，在用户请求后判断是否需要工具、选择工具并生成结构化参数输出；模型并不直接执行，而是由 agentic 系统解析输出、执行工具并把结果回灌。原书示例定义 get_current_weather(city: string)，用户问伦敦天气，模型输出含 tool_code、tool_name 与 parameters.city=London 的 JSON。ReAct 把 CoT 式推理与工具行动交错成循环：Thought 说明当前理解与计划，Action 输出工具名与输入，Observation 由系统执行后回传，再据此产生新 Thought，直到输出 Final Answer。原书 trace 中，为回答法国首都与人口，模型两次调用 Search('capital of France') 与 Search('current population of Paris')，得到 Paris 与 2023 年约 210 万，最后合并成答案；这种动态采集与纠偏尤其适合与动态环境或外部知识源交互的任务。"
      },
      {
        heading: "自动提示工程与 DSPy（APE / Programmatic Prompt Optimization）",
        body: "APE 用语言模型自身生成、评估与精炼提示：元模型根据任务描述产生多个候选提示，用输出质量（如 BLEU、ROUGE 或人工评估）在给定输入集上打分，选出最佳者并进一步精炼；原书例子是开发者给出「I need a prompt that can extract the date and sender from an email」（意为：我需要一个能从邮件中提取日期和发件人的提示词），系统生成多个候选并在样邮件上测试。DSPy 则把提示当作可自动优化的程序模块，核心是两件东西：Goldset 即高质量输入输出对构成的基准真值，Objective Function 即把输出与金标准比对并打分的指标；贝叶斯优化器据此系统精炼提示，有两种策略——Few-Shot Example Optimization 从 goldset 程序化采样不同示例组合并测试，Instructional Prompt Optimization 用 LLM 作为元模型迭代改写措辞、语气与结构。两者结合可同时优化「给什么指令」与「展示哪些例子」，把手工试错变成数据驱动的过程。"
      },
      {
        heading: "迭代、反例、类比与分解（Iterative Refinement / Negative Examples / Analogies / Factored Cognition）",
        body: "迭代精炼是人工驱动的循环：原书用三个步骤展示咖啡机文案的改进——先「Write a product description for a new type of coffee maker」（意为：为一款新型咖啡机写一份产品描述）过于笼统，再加「Highlight its speed and ease of cleaning」（意为：突出它的速度优势和易于清洁的特点）仍缺细节，最终指定「SpeedClean Coffee Pro」、两分钟内煮好一壶、自清洁循环并面向忙碌专业人士，结果明显贴近期望。反例在少数场景有用：要求列出巴黎景点但「Do NOT include the Eiffel Tower」（意为：不要包含埃菲尔铁塔），并给出不该生成的输出示例，以划清边界。类比用熟悉事物框定任务，如「data chef」把原始数据当作食材，做出突出趋势这一关键风味的「summary dish」报告。分解（Factored Cognition）针对极复杂任务：写研究论文拆成生成详细大纲、按大纲写引言、写「Impact on White-Collar Jobs」等各节、最后合并并写结论；它强调有意识地把问题拆开分别提示，与提示链和规划相关。"
      },
      {
        heading: "RAG、用户画像与 Google Gems（RAG / Persona Pattern / Gems）",
        body: "RAG 在提示时让模型访问外部、最新或领域专属信息：用户提问后系统先从数据库、文档集或网页检索相关资料，再把这些资料作为上下文写入提示，从而缓解幻觉并覆盖训练数据之外的知识；原书例子是问「What are the new features in the latest version of Python library 'X'?」（意为：Python 库“X”的最新版本有哪些新特性？），系统检索文档库后把片段插入提示再让模型解释新特性。用户画像模式（Persona Pattern）与角色提示相反，它描述的是受众而非模型：例如「target audience is a high school student with no prior knowledge of the subject. Explain it simply and use analogies」（意为：目标受众是对该主题没有任何基础知识的高中生，请简单地解释并使用类比），使输出在语言、复杂度与语气上贴合读者。Google Gems 是用户可配置的专用 Gemini 实例，用一组显式指令确立用途、风格与知识域，可做成只引用特定库的代码解释器、只生成摘要不加推测的数据分析器或遵循正式风格指南的翻译器；持久的任务上下文免去每次重复交代，让通用模型转为专用的预定义功能。"
      },
      {
        heading: "元提示、特定任务与最佳实践（Meta Prompting / Specific Tasks / Best Practices）",
        body: "元提示让 LLM 反过来帮助改进提示：把现有提示、目标任务和当前输出及其不足一起交给 Gemini 等模型，请它分析歧义、不具体或低效措辞，并建议加分隔符、明确输出格式、换更有效的人设或补少样本示例；好处是加速迭代、发现盲点、提供学习机会与可扩展性，但建议并非总是对的，仍须像人工提示一样测试。针对特定任务，代码提示覆盖写码、解释、翻译与调试，原书例句包括「Write a Python function that takes a list of numbers and returns the average」（意为：编写一个 Python 函数，接收一个数字列表并返回其平均值）及排查 NameError；多模态提示则把图像与文本组合，如给出图表图片请模型解释流程或生成描述。最佳实践要求：给示例、设计简洁、明确输出、指令优于约束、控制最大 token、在提示中用变量而非硬编码、尝试不同输入格式与语气、分类少样本打乱类别、随模型更新复测、尝试 JSON/XML 输出、与其他工程师协作、CoT 答案置于推理后且单一答案任务设 temperature=0、记录并保存提示到代码库、生产系统用自动测试与评估监控表现。"
      }
    ],
    deepIdea: [
      "附录 A 把提示工程论证为智能体系统的地基而非边缘技巧。作者从最朴素的 Zero-Shot 讲起：只给任务描述与输入，例如「Translate the following English sentence to French: 'Hello, how are you?'」（意为：把下面的英文句子翻译成法语：“你好，你好吗？”），完全依赖预训练；随后 One-Shot 用一个输入输出对示范格式（Thank you. → Gracias.），Few-Shot 则给三到五个例子，并强调情感分类示例要打乱 POSITIVE、NEUTRAL、NEGATIVE 的顺序，防止模型对排列过拟合。随着 Gemini 等模型长上下文能力增强，作者提出 many-shot 学习，可在提示中直接放入数百个例子来学习更复杂模式。这条演进线的核心论点是：示例的数量、质量与多样性决定模型能否稳定复现期望行为；示例中的一个小错误就足以把模型带偏，因此高质量、覆盖边界情况的样本比堆数量更重要。",
      "机制层面，附录给出一套分层构造法。先用系统提示设定整体行为与安全边界，用角色提示（「Act as a seasoned travel blogger」（意为：扮演一位经验丰富的旅行博主））聚焦专业视角，再用 XML 标签 <instruction>、<article> 或三个反引号分隔指令与材料；上下文工程进一步把检索文档、工具输出、用户身份与交互历史在运行时组装进提示，并以 Vertex AI Prompt Optimizer 建立反馈回路。推理侧，CoT 通过「Let's think step by step」（意为：让我们一步步思考）让模型外化中间步骤：60 英里每小时跑 240 英里需 4 小时，三个连续整数和为 36 解得 11、12、13；作者建议把答案放在推理之后，并对单一正确答案的任务设 temperature=0。Self-Consistency 则以更高温度采样多条路径再多数投票，例如「All birds can fly」（意为：所有的鸟都会飞）三次运行得到 True、False、True，最终取 True；ReAct 再用 Thought—Action—Observation 循环把推理与 Search 等工具调用交错起来。",
      "作者明确划出边界与代价。CoT 提升可解释性与跨版本鲁棒性，但生成推理步骤会增加 token 消耗、成本与响应时间；Self-Consistency 要多次运行同一查询，代价更高，且简单多数投票并未衡量推理质量，原书也提醒更精细的做法应对推理质量加权。ToT 支持分支、回溯与多路径评估，适合探索型任务，却比线性 CoT 更耗算力、更难实现。上下文工程引入隐式数据（身份、历史、环境状态）时带来隐私与伦理问题，企业、医疗、金融场景必须有治理机制。元提示虽能加速迭代、发现盲点，但模型建议并非总正确，仍需测试。结论是：结构化输出加 Pydantic 校验不是便利而是刚需，否则智能体内部组件无法可靠传递数据；ReAct 与函数调用是智能体的「手」，RAG 与上下文工程是「感官」，共同把概率性文本生成转化为可信赖的认知引擎。"
    ],
    useCases: [
      {
        title: "情感分类的少样本提示",
        detail: "原书要求把影评归为 POSITIVE、NEUTRAL 或 NEGATIVE，给出示例：'The acting was superb and the story was engaging.'（意为：表演精彩，故事引人入胜。） → POSITIVE，'It was okay, nothing special.'（意为：还行，没什么特别之处。） → NEUTRAL，'I found the plot confusing and the characters unlikable.'（意为：我觉得情节混乱，人物也不讨喜。） → NEGATIVE，再让模型判断 'The visuals were stunning, but the dialogue was weak.'（意为：画面很惊艳，但对白很弱。）。输入是带标签的若干评论，输出是类别标签；作者要求打乱类别顺序、保证示例质量与多样性，以 generalize 到未见过的评论。"
      },
      {
        title: "从文本抽取结构化信息并校验",
        detail: "输入「Contact John Smith at 123 Main St, Anytown, CA or call (555) 123-4567.」（意为：联系加州安尼敦主街 123 号的约翰·史密斯，或拨打 (555) 123-4567。），提示要求返回含 name、address、phone_number 的 JSON；随后把 JSON 交给 Pydantic 的 User.model_validate_json 完成解析与类型校验，例如把 date_of_birth 字符串转成 datetime.date，非法数据抛 ValidationError。这个用例展示结构化输出如何让 LLM 结果成为下游流水线的可靠输入。"
      },
      {
        title: "天气查询的函数调用",
        detail: "系统向模型描述工具 get_current_weather，它接受字符串参数 city。用户问「What's the weather like in London right now?」（意为：伦敦现在天气怎么样？）时，模型不直接回答也不自行执行，而是输出含 tool_code、tool_name 与 parameters.city=London 的 JSON；agentic 系统据此调用工具并把天气结果回灌给模型，再生成最终答复。这让模型能用外部实时能力而不伪造数据。"
      },
      {
        title: "ReAct 驱动的信息检索",
        detail: "用户问法国首都及其当前人口。模型先产生 Thought 说明要查两项信息，Action 调用 Search({\"query\": \"capital of France\"})，得到 Observation: Paris；再 Thought 需要人口，Action 调用 Search({\"query\": \"current population of Paris\"})，得到 2023 年约 210 万；最后输出 Final Answer 合并两个事实。每一步都根据最新 Observation 调整，适合动态环境。"
      },
      {
        title: "RAG 回答库版本特性问题",
        detail: "用户问「What are the new features in the latest version of the Python library 'X'?」（意为：Python 库“X”的最新版本有哪些新特性？）；系统先在文档数据库中检索「Python library X latest features」（意为：Python 库 X 的最新特性），把命中的文档片段作为上下文插入提示，再让模型基于片段解释新特性。输入是问题加检索片段，输出是有依据的答案，从而缓解幻觉并覆盖训练数据之后的更新内容。"
      }
    ],
    tradeoffs: [
      {
        aspect: "推理质量 / 延迟",
        detail: "原书明确写道：CoT 生成中间步骤会让输出变长，token 用量、成本与响应时间随之上升；Self-Consistency 要同一查询多次运行，代价更高。ToT 为探索多条分支比线性 CoT 更耗算力。换来的是可解释性、跨模型版本鲁棒性，以及在数学与逻辑任务上更高的准确率。"
      },
      {
        aspect: "可靠性",
        detail: "原书论点是把概率性文本变成可信认知引擎：结构化输出配合 Pydantic 校验保证组件间数据可靠传递，Self-Consistency 用多数投票给出正确性的伪概率，ToT 允许回溯从初始错误恢复，RAG 让回答 grounded 于外部事实。但多数投票未衡量推理质量，元提示建议也需实测，可靠性仍依赖提示设计与上下文质量。"
      },
      {
        aspect: "成本 / 复杂度",
        detail: "少样本尤其 many-shot 会把大量示例塞入提示，增加输入 token 成本；DSPy 需要先准备 Goldset 与 Objective Function，Vertex AI Prompt Optimizer 也依赖样本与指标。操作层面要记录每次尝试、把提示存进代码库、为生产系统建自动评估。原书把这些视为把提示做成工程学科的必要投入。"
      },
      {
        aspect: "隐私 / 治理",
        detail: "原书在上下文工程一节指出，隐式数据（用户身份、交互历史、环境状态）虽能提升个性化，却带来隐私与伦理挑战；企业、医疗、金融场景必须建立稳健治理。工程补充：需在上下文组装阶段做最小化采集、访问控制与审计，否则再强的模型也会因不当上下文而失效或违规。"
      }
    ],
    codeExamples: [
      {
        framework: "Pydantic",
        title: "用 Pydantic 校验 LLM 的 JSON 输出",
        code: `from pydantic import BaseModel, EmailStr, Field, ValidationError
from typing import List, Optional
from datetime import date

class User(BaseModel):
    name: str = Field(..., description="The full name of the user.")
    email: EmailStr = Field(..., description="The user's email address.")
    date_of_birth: Optional[date] = Field(None, description="The user's date of birth.")
    interests: List[str] = Field(default_factory=list, description="A list of the user's interests.")

llm_output_json = """
{
  "name": "Alice Wonderland",
  "email": "alice.w@example.com",
  "date_of_birth": "1995-07-21",
  "interests": ["Natural Language Processing", "Python Programming", "Gardening"]
}
"""

try:
    user_object = User.model_validate_json(llm_output_json)
    print(f"Name: {user_object.name}")
    print(f"Type of date_of_birth: {type(user_object.date_of_birth)}")
except ValidationError as e:
    print("Failed to validate JSON from LLM.")
    print(e)`,
        note: "出自原书 Structured Output 一节的 Pydantic 示例（略有精简）。model_validate_json 一步完成 JSON 解析与类型校验，date_of_birth 被转成 datetime.date；依赖 pydantic，LLM 输出为含 name、email、date_of_birth、interests 的 JSON。原书还提到 XML 可先用 xmltodict 转字典，再用 Field aliases 映射。"
      }
    ],
    pitfalls: [
      "指令含糊或依赖假设：模型解释的是模式，多重解读会导致意外回答；原书要求明确定义任务、输出格式与限制，避免「Think about summarizing this」（意为：思考一下如何总结这个）这类含糊说法。",
      "过度依赖负面约束：过多「不要做什么」会让模型聚焦回避而非目标。原书主张指令优于约束，负面示例只宜谨慎用于划清边界，如巴黎景点不包含 Eiffel Tower。",
      "少样本示例质量差或顺序固定：一个小错误就能让模型困惑；分类任务若类别顺序固定会过拟合于排列，原书建议打乱不同类别示例的顺序。",
      "把答案放在推理之前：原书指出推理步骤的生成会影响后续 token 对答案的预测，因此 CoT 必须把最终答案置于推理之后；单一正确答案任务还应设 temperature=0。",
      "上下文工程中的隐式数据缺乏治理：用户身份、交互历史与环境状态虽提升个性化，却带来隐私与伦理风险，企业、医疗、金融场景必须有治理机制。",
      "把元提示或自洽当银弹：原书提醒 LLM 给出的改进建议并不总正确，仍需测试；Self-Consistency 的多数投票未评估推理质量，原书称更精细的做法应对推理质量加权。"
    ],
    deepQuiz: [
      {
        q: "原书的 Self-Consistency 示例里，「All birds can fly」三次高温度运行得到 True、False、True，最终判为 True。这一过程的关键机制与代价分别是什么？",
        options: ["取第一次运行的答案；代价是提示更长", "多次采样不同推理路径后对抽取出的答案多数投票；代价是同一查询要多次运行模型", "把三条推理串联成 CoT；代价是需要微调", "用 Pydantic 校验每条推理；代价是类型定义繁琐"],
        answer: 1,
        explain: "原书定义 Self-Consistency 三步：用更高温度生成多条多样推理路径、从每条路径抽取答案、对答案多数投票选最一致者。例子里 True 出现两次故取 True。它给出答案正确的伪概率，但代价是同一查询多次运行、计算与费用显著上升，且原书提醒简单投票未衡量推理质量。"
      },
      {
        q: "原书为何特别要求 Few-Shot 分类示例「mix up the classes」，而不是把同一类别的例子排在一起？",
        options: ["为了缩短提示长度", "为了让模型学会按各分类的关键特征独立判断，避免对示例排列顺序过拟合，提升对未见数据的泛化", "因为模型只能处理三类以内的分类", "为了配合 temperature=0 的贪心解码"],
        answer: 1,
        explain: "原书 Few-Shot 一节写明，分类任务应打乱不同类别示例的顺序，防止模型过拟合于特定序列，确保它学会独立识别每类的关键特征，从而在新数据上更稳健、更可泛化。示例本身还必须准确、多样、覆盖边界情况。"
      },
      {
        q: "在构建可靠 agent 时，原书为何把「用 Pydantic 的 model_validate_json 解析 LLM 输出」称为绝对必要而非仅仅方便？",
        options: ["因为 Pydantic 能降低模型调用费用", "因为 agent 内部组件要靠结构化数据通信，未经校验的输出会让认知组件间传递失败，进而在自动化工作流中灾难性崩溃", "因为所有 LLM 都只能输出 XML", "因为它可以替代 ReAct 的工具执行环节"],
        answer: 1,
        explain: "原书结论指出，agent 各组件的可靠性取决于每部分输出的可预测性；请求 JSON 并用 Pydantic 程序化校验，是把概率性文本转为确定性认知引擎的关键。否则内部认知组件无法可靠通信，自动化工作流会 catastrophic failures。代码里 model_validate_json 一步完成解析与校验。"
      }
    ],
    project: {
      title: "可评测的提示策略实验台",
      brief: "构建一个对同一分类任务比较 Zero-Shot、One-Shot、Few-Shot、Zero-Shot CoT 与 Self-Consistency 的实验台：提示模板存成代码文件、输出用 Pydantic 校验、记录每次尝试的准确率与 token 成本，解决「凭感觉选提示」的问题，让提示优化成为可复现的实验。",
      steps: [
        "选定影评三分类任务与 30 条带标签样本，固定评测集与随机种子。",
        "按原书措辞实现五种策略：零次、一次、少样本（打乱类别顺序）、追加 Let's think step by step（意为：让我们一步步思考）、三路高温度采样加多数投票。",
        "为输出定义 Pydantic 模型（sentiment 为枚举），用 model_validate_json 校验并统计非法输出率。",
        "把提示、temperature、top-p 与结果写入结构化日志，CoT 与单一答案任务设 temperature=0。",
        "汇总各策略准确率、平均 token 与延迟，生成对比表并给出推荐策略。"
      ],
      acceptance: [
        "五种策略均能跑通并在同一评测集上输出可校验的类别标签。",
        "少样本示例的类别顺序随机化，日志可复现该顺序与每次运行结果。",
        "对比表包含准确率、非法输出率与平均 token，且结论由数据而非主观判断得出。"
      ]
    }
  },
  "B": {
    sections: [
      {
        heading: "导论：从对话到环境交互（Introduction）",
        body: "附录 B 讨论智能体如何与数字界面和物理世界交互。作者指出，AI 正从对话伙伴转变为执行复杂任务的主动 agent，其感知、处理与行动能力正在重塑自动化、人机交互与智能系统。全篇围绕两条主线：一是 agent 与计算机交互，特别是通过图形用户界面（GUI）像人一样操作软件；二是 agent 与更广阔、动态的环境交互，往往映射真实世界，需要更复杂的感知、推理与执行能力。作者把这些进展称为从传统自动化向通用智能助手的跃迁，并强调各大实验室的产品化原型已经让这些能力不再是理论设想。"
      },
      {
        heading: "智能体与计算机交互：ACI 的四个阶段（Interaction: Agents with Computers）",
        body: "推动这一转变的是 Agent-Computer Interfaces（ACIs）：它让 AI 直接操作软件的 GUI，像人一样感知并操纵图标、按钮等视觉元素，从而摆脱依赖 API 与系统调用的僵化脚本。作者把 ACI 流程拆成四阶段。视觉感知：先截取屏幕得到视觉表示；GUI 元素识别：把画面当作有交互组件的结构化布局，而非像素集合，区分可点击的 Submit 按钮与静态横幅、可编辑文本框与简单标签；情境解释：ACI 模块作为视觉数据与 LLM 核心智能之间的桥梁，理解放大镜图标代表搜索、一组单选按钮代表选择，并据此形成计划；动态行动与响应：程序化控制鼠标键盘执行点击、输入、滚动、拖拽，同时持续监控屏幕，对加载画面、弹窗通知与错误作出反应，以完成多步工作流。"
      },
      {
        heading: "桌面 GUI 智能体产品（Operator / Mariner / Computer Use / Browser Use）",
        body: "原书列举四个代表性实现。ChatGPT Operator（OpenAI）被设想为数字伙伴，无需各服务专用 API 即可跨应用自动化：把电子表格数据录入 CRM、跨航司与酒店网站预订复杂行程、填写详细在线表单。Google Project Mariner 是在 Chrome 中运行的 research prototype，理解用户意图后代为完成网页任务，例如按预算与街区找三套出租公寓，自动访问房产网站、应用筛选、浏览列表并把信息整理进文档。Anthropic 的 Computer Use 让 Claude 通过截屏与鼠标键盘控制桌面，可跨多个不相连应用编排工作流：分析 PDF 报告、在电子表格中计算、生成图表再粘贴到邮件草稿。Browser Use 是开源库，提供高层 API 让 agent 访问和控制 DOM，抽象底层浏览器控制协议，支持从嵌套元素抽数据、提交表单与跨页导航，把非结构化网页数据转成可处理的结构化格式。"
      },
      {
        heading: "智能体与环境交互（Interaction: Agents with the Environment）",
        body: "走出屏幕后，agent 需要类人环境交互。Google Project Astra 目标是通用日常 AI 助手，利用视觉、声音、语音等多模态输入输出理解并响应物理环境，通过摄像头与麦克风「看」「听」周围并实时对话，任务涵盖寻找失物到调试代码。Gemini Live 把交互变成流畅对话：语音低延迟回应、可中途打断或换话题，还可调用手机摄像头、共享屏幕或上传文件，高级版本能感知语气并过滤背景噪声，例如把摄像头对准任务即可获得实时指导。OpenAI GPT-4o 为「omni」交互设计，跨语音、视觉、文本推理且延迟接近人类反应，支持对着实时视频提问或翻译，并提供 Realtime API 构建 speech-to-speech 应用。ChatGPT Agent 则整合自主浏览实时互联网、动态生成执行代码、对接第三方软件三类能力，能从单一指令完成市场分析并生成演示文稿等长流程；OpenAI 同时发布 System Card 说明风险，并加入显式用户授权与内容过滤等防护。"
      },
      {
        heading: "辅助与专业模型（Seeing AI / Claude 4）",
        body: "原书还介绍两类面向特定人群与场景的产品。微软的 Seeing AI 是免费移动应用，通过摄像头为盲人和低视力用户实时叙述周围环境，识别物体、文字甚至人物，核心功能包括阅读文档、识别货币、用条形码识别商品以及描述场景与颜色，以增强视障用户的独立性。Anthropic 的 Claude 4 系列具备高级推理与分析能力，虽历史上以文本见长，但也包含稳健的视觉能力，可处理图像、图表与文档中的信息，适合复杂多步任务与细致分析；原书指出其重心不在实时对话，而是作为底层智能用于构建高能力 AI agent。这两者说明，环境交互既服务于通用助手，也能沉淀为无障碍与专业分析工具。"
      },
      {
        heading: "Vibe Coding 与结论（Vibe Coding / Key Takeaways / Conclusion）",
        body: "Vibe coding 是软件构建的新范式：开发者不再写精确的分步规格，而是给出高层目标或「vibe」，由 AI 生成代码；其特点是会话式提示（如「Create a simple, modern-looking landing page for a new app」（意为：为一个新应用创建一个简单、外观现代的落地页））、自然语言迭代反馈（「make the buttons blue」（意为：把按钮改成蓝色））、把 AI 当作提出未考虑方案的创意伙伴、聚焦「what」而非「how」，以及用 memory banks 保存风格与项目约束以维持长交互的一致性。原书 key takeaways 强调：agent 正从自动化走向像人一样用 GUI 控制软件，下一前沿是 Astra 这类用摄像头与麦克风理解物理环境的系统，大公司正融合数字与物理能力打造通用助手，形成主动、情境感知的 AI 伙伴。结论是：视觉感知让 agent 绕过传统 API 操作软件，多模态实时理解正把 agent 推向日常任务，vibe coding 又反过来重塑软件创造本身。"
      }
    ],
    deepIdea: [
      "附录 B 的论证建立在一个对比上：传统自动化依赖开发者预先写死的 API 与系统调用，而 ACI 让 AI 走软件的「视觉前门」。原书把 ACI 拆成视觉感知、GUI 元素识别、情境解释、动态行动四阶段，强调 agent 必须把屏幕看作有交互组件的结构化布局，而不是像素集合——能从静态横幅中认出可点击的 Submit 按钮，从标签中认出可编辑文本框；ACI 模块作为视觉数据与 LLM 之间的桥梁，理解放大镜图标意味着搜索。产品层面，ChatGPT Operator 可把电子表格数据录入 CRM、跨航司与酒店预订行程，Project Mariner 能按预算与街区找三套出租公寓并把列表整理进文档，Anthropic Computer Use 可跨 PDF、电子表格与邮件编排工作流，Browser Use 则通过控制 DOM 把非结构化网页转成结构化数据。",
      "从桌面走向物理环境时，原书以 Project Astra 与 Gemini Live 为轴心：Astra 用摄像头与麦克风实现看、听与对话，目标是找失物、调试代码这类日常协助；Gemini Live 支持中途打断、换话题、用手机摄像头或共享屏幕提供视觉上下文，还能感知语气并过滤背景噪声；GPT-4o 以接近人类反应时间的低延迟跨语音、视觉、文本推理，并提供 Realtime API。ChatGPT Agent 则把自主上网、动态执行代码与对接第三方软件整合，从一条指令完成市场分析并生成演示文稿，同时用 System Card、显式用户授权与内容过滤应对新兴安全风险。微软 Seeing AI 与 Claude 4 分别展示无障碍叙事与带视觉的专业分析这两个落点。",
      "边界与权衡也写得很直白：GUI 操作要不断监控加载画面、弹窗与错误，才能走完多步工作流，这说明它比 API 调用更灵活也更脆弱；ChatGPT Agent 的 System Card 承认能在线行动的 agent 带来新的滥用途径，因此需要授权门与过滤机制，并通过早期用户反馈迭代安全协议。原书还点出 vibe coding 的转身：当开发者只给高层目标，AI 成为创意伙伴，工程重心从语法与 API 记忆转向高层思考与创造——但原书把它定位为软件创造方式的转变，而非取代开发者。结论的落点是 convergence：数字与物理能力融合成跨环境的通用助手，这类 proactive、情境感知的伙伴将渗透到日常任务。"
    ],
    useCases: [
      {
        title: "跨应用桌面工作流",
        detail: "Anthropic Computer Use 让 Claude 截屏感知屏幕并用鼠标键盘跨多个不相连应用操作：分析 PDF 报告中的数据，打开电子表格做计算，生成图表，再把图表粘贴进邮件草稿。输入是用户的一条高层指令，输出是跨应用完成的结果；原书用它说明 GUI 自动化无需为每个应用准备专用 API。"
      },
      {
        title: "浏览器内代用户完成任务",
        detail: "Google Project Mariner 作为 Chrome 中的 agent，接收「在特定预算与街区找三套出租公寓」这类意图后，自行访问房产网站、应用筛选条件、浏览房源列表，并把相关信息抽取整理进文档。输入是带约束的自然语言意图，输出是结构化清单，体现 agent 对 Web 的自主操作。"
      },
      {
        title: "CRM 数据录入与表单填写",
        detail: "ChatGPT Operator 可在无需各服务 API 的情况下，把电子表格中的数据转移到 CRM 平台，跨航空与酒店网站完成复杂行程预订，或填写 lengthy 在线表单。原书把它定位为提升个人与企业生产力的通用工具，接管重复性的数字杂务。"
      },
      {
        title: "实时情境助手",
        detail: "Gemini Live 允许用户说话并得到自然语音的低延迟回应，可中途打断或换话题，还能用手机摄像头对准某个任务、共享屏幕或上传文件，让回答建立在视觉上下文上；GPT-4o 支持对着实时视频提问或做语言翻译。输入是多模态现场信息，输出是即时、贴境的指导。"
      },
      {
        title: "视障辅助与代码解释",
        detail: "微软 Seeing AI 用摄像头为盲人或低视力用户实时叙述周围环境：阅读文档、识别货币、用条形码识别商品、描述场景与颜色；Project Astra 的愿景同样覆盖找失物到调试代码。两者都把多模态感知转化为对用户的即时、可操作描述。"
      }
    ],
    tradeoffs: [
      {
        aspect: "灵活性与鲁棒性",
        detail: "原书指出 ACI 走软件的视觉前门，比依赖 API 与系统脚本的传统自动化更灵活、更强大，能覆盖没有开放接口的应用；但 agent 必须持续监控加载画面、弹窗通知与错误才能走完多步流程，说明视觉路径对界面变化与异常更敏感，需要不断重新解释屏幕。"
      },
      {
        aspect: "实时性 / 延迟",
        detail: "Gemini Live 以最小延迟回应并允许中途打断，GPT-4o 的低延迟被特别强调为接近人类反应时间，从而支撑实时对话与视频问答。工程补充：这类低延迟多模态交互对推理与传输链路要求高，原书未量化具体时延指标。"
      },
      {
        aspect: "安全 / 治理",
        detail: "原书明确说 ChatGPT Agent 随发布附带 System Card，承认能在线行动的 AI 带来新的误用向量，并以显式用户授权和稳健内容过滤作为内建防护，再通过早期用户群的反馈迭代安全协议。这是能力扩张伴随治理成本的直接论述。"
      },
      {
        aspect: "开发效率 / 控制力",
        detail: "Vibe coding 让开发者聚焦「what」而非「how」，通过对话式提示、迭代反馈与 memory banks 加速原型与探索；代价是精确规格被弱化，需要反复用自然语言纠偏。原书称这正把软件工程重心从记语法转向创造力与高层思考。"
      }
    ],
    codeExamples: [
      {
        framework: "ACI（原书概念，工程补充伪代码）",
        title: "GUI 智能体的感知—解释—行动循环",
        code: `// 原书本节为产品综述，无可执行代码块；以下依正文四阶段整理的示意伪代码
screenshot = capture_screen()                       // Visual Perception
elements = recognize_gui_elements(screenshot)       // GUI Element Recognition
plan = aci.interpret(elements, task_context)        // Contextual Interpretation (LLM bridge)
for step in plan:
    control_mouse_keyboard(step)                    // Dynamic Action: click / type / scroll / drag
    feedback = capture_screen()                     // monitor visual feedback
    if feedback.has_popup or feedback.has_error:
        plan = aci.reinterpret(feedback, task_context)`,
        note: "原书附录 B 通篇为产品与范式综述，未给出任何可执行代码；此例仅按正文列出的 Visual Perception、GUI Element Recognition、Contextual Interpretation、Dynamic Action and Response 四阶段整理成伪代码，函数名是示意性的，不对应任何原书 API，工程实现时请替换为真实截图与输入控制库。"
      }
    ],
    pitfalls: [
      "把屏幕当像素集合：原书强调 agent 必须把屏幕识别为有交互组件的结构化布局，否则无法区分可点击按钮与静态横幅、可编辑字段与标签。",
      "忽视动态反馈：多步工作流中若不持续监控加载画面、弹窗通知与错误，agent 就无法对变化作出反应，容易在中断处失败。",
      "低估在线行动的安全风险：原书指出能在线执行动作的 agent 带来新的误用向量，ChatGPT Agent 因此需要显式用户授权、内容过滤与反馈驱动的安全迭代。",
      "把 GUI 操作当作万能替代：ACI 虽绕过专用 API，但原书并未主张它优于 API，只是强调更灵活；实际仍需应对界面变化与异常。",
      "误读 vibe coding 的定位：原书说它擅长创意与原型，但稳健、可扩展、可维护的软件仍需更结构化的方法与专门 coding agent 的协作。"
    ],
    deepQuiz: [
      {
        q: "原书把 ACI 的「情境解释」称为关键桥梁，它的作用最接近下列哪一项？",
        options: ["把截图压缩以节省上下文窗口", "在视觉数据与 LLM 核心智能之间解释元素含义，如把放大镜图标理解为搜索、单选按钮理解为选择，从而支撑计划生成", "直接调用应用的私有 API 完成操作", "把鼠标键盘动作转成 HTTP 请求"],
        answer: 1,
        explain: "原书写道，ACI 模块作为视觉数据与 agent 核心智能（常为 LLM）之间的桥梁，在任务情境中解释这些元素，理解放大镜通常表示搜索、一组单选按钮表示选择，对增强 LLM 推理、基于视觉证据形成计划至关重要。"
      },
      {
        q: "对比 Project Mariner 与 Anthropic Computer Use，下列哪项最符合原书描述的区别？",
        options: ["前者是 Chrome 浏览器内的研究原型，按意图完成网页任务（如按预算找三套出租公寓）；后者控制桌面，可跨 PDF、电子表格与邮件编排工作流", "前者只做语音对话，后者只做代码补全", "两者都是开源 DOM 自动化库", "前者运行在手机，后者运行在服务器"],
        answer: 0,
        explain: "原书称 Mariner 是在 Chrome 中运行的 research prototype，理解用户意图并代做网页任务，例子是按预算与街区找三套公寓并整理信息；Computer Use 让 Claude 通过截屏与鼠标键盘控制桌面，跨多个不相连应用完成分析、计算、生成图表与写邮件。"
      },
      {
        q: "原书提到 ChatGPT Agent 随发布附带 System Card，这主要说明什么权衡？",
        options: ["证明模型已无需任何安全限制", "承认能在线行动的 agent 带来新的误用向量，因此加入显式授权、内容过滤并通过用户反馈迭代安全协议", "说明它只能处理离线文档", "表明安全审查会替代所有测试"],
        answer: 1,
        explain: "原书明确写道，OpenAI 主动应对该系统的新兴安全考量，配套 System Card 勾勒能在线行动的 AI 的潜在操作危险、承认新误用向量；架构上包含显式用户授权与稳健内容过滤，并通过早期用户群的反馈迭代安全协议。"
      }
    ],
    project: {
      title: "GUI 任务回放与异常恢复评测器",
      brief: "构建一个在无头浏览器里执行 GUI 任务并记录轨迹的评测器：给定「按预算筛选房源并导出三套结果」这类任务，逐步截屏、识别控件、执行点击输入，遇到弹窗或错误时按 ACI 的 reinterpret 流程重规划，最后输出成功与否及恢复次数。",
      steps: [
        "用无头浏览器打开两个结构不同的模拟房源站点，定义预算与街区筛选任务。",
        "实现截屏→控件识别→LLM 解释→鼠标键盘行动的四阶段循环，记录每步截图与决策。",
        "注入弹窗、加载延迟与错误页三类扰动，实现看到反馈后重新解释并调整计划。",
        "为每个站点定义成功判据：筛出三套符合条件的房源并导出结构化结果。",
        "统计两站点的成功率、平均步数与重规划次数，对比有/无异常恢复的版本。"
      ],
      acceptance: [
        "两个站点上都能在限定步数内完成筛选并导出三套房源结果。",
        "三类注入扰动均被检测，轨迹日志中可见至少一次 reinterpret 后的计划调整。",
        "评测报告给出成功率、平均步数与重规划次数，且无扰动版本步数明显少于扰动版本。"
      ]
    }
  },
  "C": {
    sections: [
      {
        heading: "LangChain 与 LCEL（LangChain）",
        body: "原书把 LangChain 定义为开发 LLM 驱动应用的框架，其核心是 LangChain Expression Language（LCEL）：用管道符把组件串成 chain，前一步输出成为下一步输入，形成清晰的线性序列。它面向有向无环图（DAG）工作流，流程单向流动、不带循环。原书列出三类适用场景：简单 RAG（检索文档、构造 prompt、从 LLM 得到答案）、摘要（把用户文本喂给摘要 prompt 并返回结果）、抽取（从文本块中抽取 JSON 等结构化数据）。示例代码只是一段概念示意——chain = prompt | model | output_parse，并明确注明不可运行、仅用于说明流动关系。这个定位把 LangChain 放在最基础的一层：提供组件与标准化接口，适合可预测、从 A 到 B 到 C 不需要回退的步骤。"
      },
      {
        heading: "LangGraph 与选型对照（LangGraph / Which One Should You Use?）",
        body: "LangGraph 构建在 LangChain 之上，把工作流定义为有节点（函数或 LCEL chain）和边（条件逻辑）的图，主要优势是能创建循环：应用可反复重试、按灵活顺序调用工具直到任务完成，并显式管理在节点间传递、全程更新的 state 对象。适用场景包括多智能体系统（supervisor 把任务路由给专业 worker，可能循环到达成目标）、Plan-and-Execute（执行一步后回环更新计划）、Human-in-the-Loop（图在决定下一节点前等待人工输入）。原书用对照表区分二者：核心抽象 Chain（LCEL）对节点图；线性 DAG 对有环图；每次运行基本无状态对显式持久状态对象；简单可预测序列对复杂动态有状态 agent。选型规则是：流程清晰线性就用 LangChain，需要推理、规划、反思并重试就用 LangGraph。原书随后给出并行 StateGraph 示例：三个节点分别写笑话、故事、诗，全部由 START 触发并汇入 aggregator，最后 END。"
      },
      {
        heading: "Google ADK（Google's Agent Development Kit）",
        body: "ADK 是构建与部署多智能体应用的高层、结构化框架。原书强调它与 LangChain/LangGraph 的定位差异：后者提供智能体内部逻辑的基础构件，ADK 则提供 opinionated、面向生产的编排模式，不必逐个定义节点与边，而是内建 SequentialAgent、ParallelAgent 等预置架构，围绕一支 agent「团队」组织，由主 agent 向专业子 agent 分派任务，状态与会话由框架隐式管理，更内聚但粒度更粗。原书用比喻说明：LangGraph 给出设计单个机器人或团队精细连线的详细工具，ADK 则像一条工厂装配线，用于构建和管理一支已经知道如何协作的机器人队伍。代码用 from google.adk.agents import LlmAgent 与 google_search 工具创建 LlmAgent，model 为 gemini-2.0-flash-exp，instruction 要求「Respond to the query using google search」（意为：使用 Google 搜索来回答该查询），从而得到搜索增强的 agent。"
      },
      {
        heading: "CrewAI（Crew.AI）",
        body: "CrewAI 提供面向协作角色与结构化流程的多智能体编排框架，抽象层次高于基础工具包，概念模型模仿人类团队。原书说明其核心是 Agents、Tasks 与 Crew：Agent 不只由功能定义，还包含 role、goal 与 backstory 构成的人设，用以引导行为和沟通风格；Task 是有明确描述与预期输出、指派给特定 Agent 的工作单元；Crew 容纳 Agents 与任务列表，并执行预定义 Process，通常是 sequential（前一任务输出成为后一任务输入）或 hierarchical（manager 式 agent 分派任务并协调）。原书指出 CrewAI 与 LangGraph 的区别：开发者不连线每个节点与条件边，而是设计一份「团队章程」；与 ADK 的区别是它不覆盖 agent 全生命周期，而专注协作逻辑与专家团队模拟。示例代码用 @crew 返回一个 Crew，传入 agents、tasks、process=Process.sequential、verbose=True。"
      },
      {
        heading: "其他框架之一：AutoGen、LlamaIndex、Haystack",
        body: "Microsoft AutoGen 围绕「通过对话解决问题」的多智能体编排：不同能力的 agent 交互以完成复杂问题分解与协作，优势是灵活、对话驱动，但执行路径可预测性较低，需要精细提示才能高效收敛。LlamaIndex 本质是数据框架，用于把 LLM 与外部、私有数据源连接，擅长复杂的数据摄取与检索管道，是构建具备知识的 RAG agent 的关键；它的索引与查询很强，但复杂的 agent 控制流与多智能体编排能力相对薄弱，最适合核心难点在数据检索与综合的场景。Haystack 是开源的、面向可扩展生产级搜索系统的框架，由模块化、可互操作的节点组成管道，用于文档检索、问答与摘要；强项是大规模信息检索的性能与可扩展性，适合企业级应用，代价是其为搜索管道优化的设计在实现高度动态、创造性的 agent 行为时较僵硬。"
      },
      {
        heading: "其他框架之二：MetaGPT、SuperAGI、Semantic Kernel、Strands Agents",
        body: "MetaGPT 按预定义 SOP 分配角色与任务，模拟软件公司，让 agent 扮演产品经理或工程师，产出高度结构化的结果，尤其适合代码生成，但高度专门化使其更难迁移到通用任务。SuperAGI 提供自主 agent 的完整生命周期管理，含供应、监控与图形界面，内建处理循环等常见失效模式并提供可观测性，代价是平台化方案带来更多复杂性与开销。Microsoft 的 Semantic Kernel 通过 plugins 与 planners 把 LLM 接入常规代码，让模型调用原生函数并编排工作流，在 .NET 与 Python 企业代码库中集成顺畅，但插件与规划器概念带来较陡学习曲线。AWS 的 Strands Agents 是轻量、模型无关的 SDK，支持 MCP 原生集成、可定制 agent loop，上手简单，代价是监控与生命周期等周边基础设施需要自行补齐。"
      },
      {
        heading: "结论：抽象层次的选择（Conclusion）",
        body: "原书把框架生态描述为一条从低层库到高层平台的谱系：基础的 LangChain 做简单线性流程，LangGraph 用有状态、有环的图支撑复杂推理；更高层的 CrewAI 与 Google ADK 把焦点转向预置角色的 agent 团队编排，LlamaIndex 等则专攻数据密集场景。开发者的核心权衡，是图式系统的细粒度控制与 opinionated 平台的 streamlined 开发之间取舍：选型的依据是应用到底需要简单序列、动态推理循环，还是一支被管理的专家团队。原书结论强调，这个不断演进的生态让开发者可以按项目所需的精确抽象层次组合出越来越复杂的 AI 系统，而不是把所有问题都塞进同一个框架。"
      }
    ],
    deepIdea: [
      "附录 C 用一条清晰的轴线组织框架：抽象层次由低到高。最底层 LangChain 的 LCEL 把 prompt、model、output_parse 用管道符串成链，面向 DAG 工作流，适合简单 RAG、摘要与 JSON 抽取；原书特别标注其示例「not runnable code, just illustrates the flow」（意为：不可运行的代码，仅用于说明流程），说明它只是示意线性流动。LangGraph 在其上引入节点、条件边、循环与显式持久状态，用对照表写明两者差异：Chain 对节点图、线性 DAG 对有环图、基本无状态对显式状态对象、简单序列对复杂动态 agent；适用多智能体 supervisor、Plan-and-Execute 与 Human-in-the-Loop。原书随后用并行 StateGraph 演示三个 LLM 节点同时写笑话、故事、诗，全部由 START 触发并汇入 aggregator 后到 END。",
      "中间与高层框架各有分工。Google ADK 用 LlmAgent（model=gemini-2.0-flash-exp、tools=[google_search]、instruction 要求用 Google 搜索回答）创建搜索增强 agent，并以 SequentialAgent、ParallelAgent 等内建模式把开发者从逐节点连线中解放出来；原书比喻 LangGraph 像设计机器人内部精细连线，ADK 像一条能管理机器人团队的装配线。CrewAI 则以 Agent 的 role、goal、backstory，Task 的描述与预期输出，以及 Crew 的 Process.sequential 或 hierarchical 构成「团队章程」，代码里 @crew 返回 Crew(agents=self.agents, tasks=self.tasks, process=Process.sequential, verbose=True)。原书点明：CrewAI 专注协作逻辑，不像 ADK 那样覆盖整个 agent 生命周期。",
      "其余框架按权衡铺开：AutoGen 对话驱动灵活但路径可预测性低、收敛依赖提示技巧；LlamaIndex 数据摄取检索强、控制流弱；Haystack 检索性能与可扩展性出色、动态行为僵硬；MetaGPT 靠 SOP 产出结构化代码但难通用；SuperAGI 生命周期与可观测性完备但开销大；Semantic Kernel 在 .NET/Python 企业代码集成好但概念负担重；Strands Agents 模型无关、原生 MCP、上手快，却要自建监控等基础设施。结论把选型收敛到三个问题：要简单序列、动态推理循环，还是被管理的专家团队？ essence 是在细粒度控制与高层开发效率之间取所需抽象层次。"
    ],
    useCases: [
      {
        title: "简单 RAG 与摘要（LangChain）",
        detail: "原书列出 LCEL 最直接的三类用法：简单 RAG 按「检索文档—构造 prompt—从 LLM 得到答案」顺序执行；摘要把用户文本喂给摘要 prompt 并返回结果；抽取则从文本块中拿到 JSON 等结构化数据。三者都是 A→B→C 不回退的 DAG，输入是原始文本或检索结果，输出分别是答案、摘要或结构化对象。"
      },
      {
        title: "并行生成与聚合（LangGraph）",
        detail: "原书的 StateGraph 示例定义 State 含 topic、joke、story、poem、combined_output；call_llm_1/2/3 分别围绕 topic 写笑话、故事、诗，三个节点都由 START 直接触发并行执行，再各自连到 aggregator，由它拼成带 STORY、JOKE、POEM 小节的 combined_output，最后到 END。输入 topic='cats'，输出是合并后的格式化文本，展示图状态与汇聚边的用法。"
      },
      {
        title: "搜索增强问答（Google ADK）",
        detail: "用 LlmAgent 创建 question_answer_agent，model 为 gemini-2.0-flash-exp，instruction 为「Respond to the query using google search」（意为：使用 Google 搜索来回答该查询），tools 传 google_search。收到问题后 agent 不靠既有知识硬答，而是按指令先用 Google Search 获取实时网页信息，再据此构造答案；这是 ADK 把工具与指令封装进 agent 的最小示例。"
      },
      {
        title: "顺序协作的内容生产（CrewAI）",
        detail: "开发者定义具备 role、goal、backstory 的 Agent 与带描述的 Task，把它们交给 Crew(process=Process.sequential, verbose=True)。任务按列表顺序执行，前一任务输出成为后一任务输入，verbose 打开日志监控进度；原书把它概括为按团队章程协作的专家小组，与逐节点连线的图式控制形成对照。"
      },
      {
        title: "数据密集的检索系统（LlamaIndex / Haystack）",
        detail: "当核心难点是把 LLM 接到外部与私有数据、建立摄取与检索管道时，原书推荐 LlamaIndex；Haystack 则以模块化节点组成检索、问答与摘要管道，适合企业级大规模信息检索。两者都把数据能力置于编排之上，代价是复杂动态 agent 行为不如 agent-first 框架顺手。"
      }
    ],
    tradeoffs: [
      {
        aspect: "控制粒度 / 开发效率",
        detail: "原书核心权衡是：LangGraph 要求显式定义每个节点与条件边，换来细粒度控制；ADK 与 CrewAI 提供预置 agent 类型与团队章程，开发更 streamlined，但粒度和灵活性较低。原书用「设计连线的机器人」与「工厂装配线」的比喻直白说明这一取舍。"
      },
      {
        aspect: "状态 / 可预测性",
        detail: "LangChain 每次运行基本无状态、流程线性可预测；LangGraph 显式持久状态对象在节点间传递，支持循环与重试，行为更动态也更难预测。AutoGen 的对话式执行同样被原书点出路径可预测性较低，需要更精细的提示才能收敛。"
      },
      {
        aspect: "专门化 / 通用性",
        detail: "MetaGPT 的 SOP 驱动让代码生成高度结构化，但 specialization 使其不适合通用 agent 任务；LlamaIndex 与 Haystack 分别偏数据与检索，在 agent 控制流上薄弱；Strands Agents 轻量灵活，却把监控与生命周期等工作留给用户。原书据此把选型归为所需抽象层次与领域匹配。"
      },
      {
        aspect: "生产就绪 / 开销",
        detail: "ADK 是 opinionated、生产导向的框架，SuperAGI 带监控、界面与循环防护，Haystack 面向可扩展生产搜索；但它们也带来更多概念负担或平台开销。原书提醒 Semantic Kernel 的 plugins/planners 学习曲线较陡，SuperAGI 的综合平台可能比轻量库更重。"
      }
    ],
    codeExamples: [
      {
        framework: "LangGraph",
        title: "并行生成笑话、故事与诗并聚合",
        code: `class State(TypedDict):
    topic: str
    joke: str
    story: str
    poem: str
    combined_output: str

def call_llm_1(state: State):
    msg = llm.invoke(f"Write a joke about {state['topic']}")
    return {"joke": msg.content}

def call_llm_2(state: State):
    msg = llm.invoke(f"Write a story about {state['topic']}")
    return {"story": msg.content}

def call_llm_3(state: State):
    msg = llm.invoke(f"Write a poem about {state['topic']}")
    return {"poem": msg.content}

def aggregator(state: State):
    combined = f"Here's a story, joke, and poem about {state['topic']}!\\n\\n"
    combined += f"STORY:\\n{state['story']}\\n\\n"
    combined += f"JOKE:\\n{state['joke']}\\n\\n"
    combined += f"POEM:\\n{state['poem']}"
    return {"combined_output": combined}

parallel_builder = StateGraph(State)
for name, node in [("call_llm_1", call_llm_1), ("call_llm_2", call_llm_2),
                   ("call_llm_3", call_llm_3), ("aggregator", aggregator)]:
    parallel_builder.add_node(name, node)
for start_node in ["call_llm_1", "call_llm_2", "call_llm_3"]:
    parallel_builder.add_edge(START, start_node)
    parallel_builder.add_edge(start_node, "aggregator")
parallel_builder.add_edge("aggregator", END)
parallel_workflow = parallel_builder.compile()
state = parallel_workflow.invoke({"topic": "cats"})
print(state["combined_output"])`,
        note: "出自原书 LangGraph 小节（略去注释与绘图调用 display(Image(...draw_mermaid_png()))）。依赖 langgraph 的 StateGraph、START、END 与一个已配置的 llm；三个生成节点并行由 START 触发、共同汇入 aggregator，演示显式 State 与汇聚边。"
      },
      {
        framework: "Google ADK",
        title: "用 google_search 工具创建搜索增强的 LlmAgent",
        code: `from google.adk.agents import LlmAgent
from google.adk.tools import google_search

dice_agent = LlmAgent(
    model="gemini-2.0-flash-exp",
    name="question_answer_agent",
    description="A helpful assistant agent that can answer questions.",
    instruction="""Respond to the query using google search""",
    tools=[google_search],
)`,
        note: "出自原书 Google's ADK 小节，原书变量名写作 dice_agent 而 name 为 question_answer_agent，此处保留以忠实原文。依赖 google.adk 与可用的 Gemini 凭据；instruction 要求用 Google 搜索回答，tools 列表注入 google_search。"
      },
      {
        framework: "CrewAI",
        title: "顺序执行的 Crew",
        code: `@crew
def crew(self) -> Crew:
    """Creates the research crew"""
    return Crew(
        agents=self.agents,
        tasks=self.tasks,
        process=Process.sequential,
        verbose=True,
    )`,
        note: "出自原书 Crew.AI 小节。依赖 crewai 的 Crew、Process 与 @crew 装饰器；agents 与 tasks 需在类中事先定义，process=Process.sequential 表示任务按列表顺序执行，verbose=True 打开日志。"
      }
    ],
    pitfalls: [
      "把 LCEL 链当成可处理循环的图：原书明确 LangChain 面向 DAG、流程单向，需要循环、重试或反思时必须换 LangGraph。",
      "混淆状态语义：LangChain 每次运行基本无状态，LangGraph 依赖显式持久 state 在节点间传递；若按无状态方式写图，agent 无法跨步记住信息。",
      "用错抽象层次：原书指出 AutoGen 对话式路径可预测性低， Haystack 为搜索优化而对动态行为僵硬，MetaGPT 过于专门化；选错框架会让简单任务复杂化或复杂任务失控。",
      "低估 ADK 的隐式管理：ADK 的状态与会话由框架隐式处理，比 LangGraph 内聚但粒度更粗；需要逐节点精细控制时不应指望它暴露所有细节。",
      "以为轻量框架开箱即完备：原书提醒 Strands Agents 的轻量设计意味着监控与生命周期等周边基础设施需要自行补齐。"
    ],
    deepQuiz: [
      {
        q: "应用需要「先用工具、反思结果、再换一种方式重试直到完成」，按原书的对照表应优先选哪个框架，关键理由是什么？",
        options: ["LangChain，因为 LCEL 管道支持循环回退", "LangGraph，因为它有可循环的节点图与在节点间传递的显式持久状态", "Haystack，因为它为动态行为优化", "LlamaIndex，因为它自带多智能体编排"],
        answer: 1,
        explain: "原书对照表写明 LangGraph 是有环图、显式持久状态对象，适合复杂动态有状态 agent；LangChain 是线性 DAG、基本无状态。原书还把「用工具、反思结果、换方法重试」直接列为该选 LangGraph 的情形。"
      },
      {
        q: "原书说 ADK 像「工厂装配线」而 LangGraph 像「设计机器人内部连线」，这一比喻主要区分的是什么？",
        options: ["模型大小：ADK 只能用大模型", "抽象方式：ADK 提供 SequentialAgent 等预置协作模式并隐式管理状态，LangGraph 要开发者逐节点逐边定义并显式传状态", "部署方式：ADK 只能本地跑", "语言支持：LangGraph 不支持 Python"],
        answer: 1,
        explain: "原书指出 ADK 提供内建 agent 类型、围绕团队组织、状态与会话隐式管理，比 LangGraph 更内聚但粒度更粗；LangGraph 让开发者显式定义节点与边、管理 state，可精细设计单个 agent 的思维过程。"
      },
      {
        q: "按原书对 CrewAI 的描述，一个 Agent 的 role、goal、backstory 与一个 Task 的 description、expected output 分别起什么作用？",
        options: ["前者定义工具参数，后者定义 API 端点", "前者构成引导行为与沟通风格的人设，后者界定指派给特定 Agent 的离散工作单元及其预期输出", "两者都是日志级别设置", "前者用于向量检索，后者用于缓存"],
        answer: 1,
        explain: "原书写明 CrewAI 的 Agent 不只由功能定义，还含 role、goal、backstory 构成的人设以引导行为和沟通风格；Task 是有清晰描述与预期输出、指派给特定 Agent 的工作单元，Crew 容纳它们并执行 sequential 或 hierarchical 流程。"
      }
    ],
    project: {
      title: "框架选型的同一任务基准台",
      brief: "构建一个小基准，用同一任务分别以 LangChain LCEL、LangGraph 并行图与 CrewAI 顺序团队实现，记录代码行数、LLM 调用次数、可观测性与失败重试能力，产出选型建议，解决「凭 popularity 选框架」的问题。",
      steps: [
        "确定任务：围绕一个主题生成笑话、故事、诗并合并为格式化输出。",
        "用 LCEL 线性链实现一次调用版本，用 StateGraph 复现原书的并行三节点加 aggregator 版本。",
        "用 CrewAI 定义三个带 role/goal/backstory 的 Agent 与对应 Task，跑 Process.sequential 版本。",
        "为三种实现统一计时、统计调用次数与输出一致性，并注入一次节点失败观察重试行为。",
        "按控制粒度、状态管理、开发量与失败恢复四项给出对照结论。"
      ],
      acceptance: [
        "三种实现都能对同一 topic 产出含笑话、故事、诗三部分的输出。",
        "记录表含调用次数、耗时与失败恢复表现，且 LangGraph 版本能证明并行节点由 START 同时触发。",
        "选型结论逐条引用各框架机制（LCEL 线性、显式 state、团队章程），不是主观偏好。"
      ]
    }
  },
  "D": {
    sections: [
      {
        heading: "AgentSpace 概览（Overview）",
        body: "AgentSpace 被定位为促进「agent-driven enterprise」的平台，把 AI 嵌入日常工作。它提供跨越组织全部数字足迹的统一搜索，覆盖文档、邮件与数据库，并使用 Gemini 等先进模型理解、综合多源信息。平台能创建和部署专门 agent，它们不是聊天机器人，而能推理、规划并自主执行多步动作：例如研究一个主题、生成带引用的报告，甚至产出音频摘要。为此 AgentSpace 构建企业知识图谱，映射人员、文档与数据之间的关系，使 AI 理解上下文并给出更相关、个性化的结果。平台还包含名为 Agent Designer 的无代码界面，让不具备深厚技术专长的人也能创建定制 agent；多个 agent 可通过开放的 Agent2Agent（A2A）协议通信协作，形成更复杂的编排工作流。安全是基础组件，提供基于角色的访问控制与数据加密来保护敏感企业信息。"
      },
      {
        heading: "用 UI 构建 Agent（How to build an Agent with AgentSpace UI）",
        body: "原书以图示说明构建流程：先在 Google Cloud Console 中选择 AI Applications 进入 AgentSpace；随后把 agent 连接到多种服务，包括 Calendar、Google Mail、Workaday、Jira、Outlook 与 Service Now，从而让 agent 具备跨系统取数と执行的环境接口。这一段强调 AgentSpace 的价值不在从头写代码，而在把底层复杂性抽象掉：用户通过图形界面配置 agent 的数据来源与运行参数，平台再把自主推理、企业知识图谱映射等复杂后端流程与前端的 agent 构建界面连接起来。原书用这些图示把「企业基础设施中构建与部署 agent」讲成一个可操作的配置过程，而非编程任务。"
      },
      {
        heading: "提示词配置：预置库与自定义（Prompt Gallery / Custom Prompt）",
        body: "Agent 可以使用自己的提示，原书展示了两种路径。其一是从 Google 提供的预置提示库（gallery of pre-made prompts）中挑选，这降低了起步门槛并保证指令的基本质量；其二是自行创建提示，由 agent 在后续交互中遵循。原书把自定义提示视作定义 agent 操作参数的核心手段：配置者通过提示设定 agent 的职责、语气与知识域，使其成为一个持久的、面向特定任务的上下文，而不必在每次查询时重新交代背景。这与附录 A 的系统提示与 Google Gems 的思路一脉相承——把反复使用的指令固化下来，减少对话冗余并提升执行效率。"
      },
      {
        heading: "高级特性（Advanced Capabilities）",
        body: "原书列出 AgentSpace 的一组高级能力：与 datastores 集成以存储自有数据；与 Google Knowledge Graph 或私有知识图谱集成，让 agent 的检索建立在组织特有的关系网络上；提供 Web interface 把 agent 暴露给 Web 用户；以及 Analytics 用于监控使用情况。完成配置后即可进入 AgentSpace 的聊天界面，与构建好的 agent 发起对话。这些能力共同把 agent 从「能回答问题的助手」扩展为「接入企业数据、可被 Web 访问、可被度量」的系统：知识图谱提供关系上下文，数据存储扩展知识边界，Web 界面扩大服务面，分析模块则让运营方看到实际使用状况并据此迭代。"
      },
      {
        heading: "结论与学习路径（Conclusion）",
        body: "原书结论称，AgentSpace 提供了一个功能性框架，用于在组织既有数字基础设施内开发与部署 AI agent：其架构把自主推理、企业知识图谱映射等复杂后端流程连接到图形化的 agent 构建界面，用户通过集成数据服务与定义提示来配置定制的、具备上下文感知的自动化系统。这种方式抽象掉底层技术复杂度，让没有深厚编程专长的人也能构建专门的多智能体系统，目标是把自动化分析与操作能力直接嵌入工作流，提高流程效率与数据驱动决策。原书还给出动手路径：Google Cloud Skills Boost 上的「Build a Gen AI Agent with Agentspace」（意为：用 Agentspace 构建一个生成式 AI 智能体）实验提供结构化环境来练习技能。整篇附录以图示为主、文字很短，但清楚地传达了「无代码、面向企业、以知识图谱与 A2A 为底座」的定位。"
      }
    ],
    deepIdea: [
      "附录 D 的论证从一个前提出发：企业里的 AI 不应只是聊天窗口，而要嵌入现有数字基础设施。AgentSpace 因此提供跨文档、邮件与数据库的统一搜索，用 Gemini 理解并综合信息，并构建企业知识图谱来映射人员、文档、数据之间的关系。原书给出的 agent 能力样本很具体：研究一个主题、生成带引用的报告、甚至产出音频摘要；这要求 agent 能推理、规划并执行多步动作，而非一次问答。平台用 Agent Designer 这一无代码界面承接构建工作，用 A2A 开放协议让不同 agent 通信协作，用基于角色的访问控制与数据加密守住企业安全边界。",
      "构建流程在原书中是一条图示链：Google Cloud Console 里选择 AI Applications 进入 AgentSpace，把 agent 连到 Calendar、Google Mail、Workaday、Jira、Outlook、Service Now 等服务，再从 Google 的预置提示库中挑选或自行编写提示，最后配置数据存储、Google Knowledge Graph 或私有知识图谱、Web 界面与 Analytics，并在聊天界面发起对话。原书强调，这套图形化配置把自主推理与知识图谱映射等复杂后端流程封装起来，用户只需定义数据来源与操作参数，就得到定制的、上下文感知的自动化系统。",
      "边界也很清楚：原书坦言这是一篇很短的、以 Figure 1 至 Figure 6 为主的附录，没有给出可执行代码；它展示的是产品能力而非内部实现。它抽象掉技术复杂度换取易用性，代价是用户无法像用 LangGraph 那样逐节点控制逻辑，也不提供底层模型的细节调节。结论把价值落回业务：把自动化分析与操作能力直接嵌入工作流、提高流程效率与数据驱动决策；想动手的读者可去 Google Cloud Skills Boost 上的「Build a Gen AI Agent with Agentspace」（意为：用 Agentspace 构建一个生成式 AI 智能体）实验。原书把安全性作为基础组件而非附加项，这一点在企业语境下尤其关键。"
    ],
    useCases: [
      {
        title: "带引用的主题研究报告",
        detail: "原书举例：一个 AgentSpace agent 可以研究某个主题、编译一份带引用的报告，甚至生成音频摘要。输入是用户给出的研究主题，输出是综合多源信息并标注来源的报告与音频版本；支撑能力是跨文档、邮件、数据库的统一搜索与企业知识图谱提供的上下文关系。"
      },
      {
        title: "跨服务的企业信息整合",
        detail: "把 agent 连接到 Calendar、Google Mail、Workaday、Jira、Outlook 与 Service Now 后，它可以在这些服务间取数与操作。输入是员工的自然语言请求，输出是跨系统的整合结果；原书用图示说明这些连接是在无代码界面中配置的。"
      },
      {
        title: "预置提示驱动的专用 agent",
        detail: "用户可从 Google 的 gallery of pre-made prompts 中选择提示，让 agent 按既定职责与风格工作，也可编写自定义提示定义其操作参数。输入是配置好的提示与后续查询，输出是符合该持久上下文的响应；好处是不必每次重新交代背景。"
      },
      {
        title: "接入自有数据与知识图谱",
        detail: "通过 datastores 存储自有数据，并接入 Google Knowledge Graph 或私有 Knowledge Graph，agent 的检索能覆盖组织特有实体与关系。原书还提到 Web interface 用于把 agent 暴露给 Web、Analytics 用于监控使用，形成一个可运营的企业 agent。"
      },
      {
        title: "无代码多智能体协作",
        detail: "AgentSpace 支持不同 AI agent 通过 Agent2Agent（A2A）开放协议通信协作，构成更复杂的编排工作流。原书把它与安全一同列为平台基础能力，说明目标是在不写底层代码的前提下构建能协同完成任务的 agent 团队。"
      }
    ],
    tradeoffs: [
      {
        aspect: "易用性 / 控制力",
        detail: "原书强调 AgentSpace 用无代码的 Agent Designer 抽象掉底层技术复杂度，让没有深厚编程专长的人也能构建专门 agent；代价是它不像 LangGraph 那样暴露逐节点、逐边的控制，也不提供底层模型细节调节。"
      },
      {
        aspect: "上下文质量",
        detail: "企业知识图谱映射人员、文档与数据的关系，使结果更相关、更个性化；统一搜索覆盖文档、邮件与数据库。原书未量化检索指标，工程补充：图谱构建与维护成本会直接影响答案质量，需要治理机制配合。"
      },
      {
        aspect: "安全 / 合规",
        detail: "原书把安全列为基础组件，包含基于角色的访问控制与数据加密，用于保护敏感企业信息；这在企业、金融等场景是前置条件而非可选特性。代价是配置权限与加密策略会增加部署步骤。"
      },
      {
        aspect: "可运营性 / 成本",
        detail: "原书提到 Web interface 暴露 agent、Analytics 监控使用，使系统可度量与迭代；A2A 协议支持多 agent 协作。工程补充：平台化能力通常伴随许可与运维成本，原书未展开定价，仅指出 Skills Boost 实验可用于练习。"
      }
    ],
    codeExamples: [
      {
        framework: "AgentSpace Agent Designer（无代码配置）",
        title: "自定义 Agent 的服务连接与提示",
        code: `# 原书以 Figure 1-6 的界面截图讲解，无可执行代码；
# 以下按正文列出的配置项目整理成简短示意，非真实 API。
services: [Calendar, Google Mail, Workaday, Jira, Outlook, Service Now]
prompt_source: "Google Gallery of Pre-assembled Prompts 或自定义提示"
custom_prompt: "研究指定主题，生成带引用的报告，并输出音频摘要"
knowledge: [Google Knowledge Graph, private Knowledge Graph, datastores]
interface: "AgentSpace chat / Web interface"
analytics: true
security: [role-based access control, data encryption]
collaboration: Agent2Agent (A2A) Protocol`,
        note: "原书附录 D 原文很短且以界面图为主，没有代码块。此例把正文中明确出现的服务名、提示库、知识图谱、Web 界面、Analytics、安全与 A2A 整理成配置示意，字段名是示意性的、不对应 AgentSpace 的真实 API；用于帮助记忆配置维度，不应直接当作可运行配置。"
      }
    ],
    pitfalls: [
      "把 AgentSpace agent 当普通聊天机器人：原书明确它们能推理、规划、执行多步动作，如研究主题并生成带引用报告与音频摘要，配置时应赋予明确任务与数据源。",
      "忽略企业知识图谱的作用：原书称图谱映射人员、文档与数据关系，是 agent 理解上下文、给出相关且个性化结果的关键，跳过它就削弱了平台优势。",
      "低估安全前置条件：原书把角色访问控制与数据加密列为基础组件，处理敏感企业信息时不能事后补做。",
      "误以为无代码等于无设计：虽用图形界面，仍需认真选择预置或自定义提示、连接哪些服务与哪些数据源，这些配置直接决定 agent 能否完成任务。",
      "把图示附录当作实现规范：原书以 Figure 为主、文字很短，未给出内部实现与代码；需要精细控制逻辑时应明白该平台的抽象边界。"
    ],
    deepQuiz: [
      {
        q: "原书说 AgentSpace 的 agent「不是聊天机器人」，最直接的证据是哪一项？",
        options: ["它们只返回单轮文本", "它们能推理、规划并自主执行多步动作，如研究主题、生成带引用报告甚至音频摘要", "它们只能查日历", "它们不使用任何模型"],
        answer: 1,
        explain: "原书 Overview 明确写道，这些 agents 不是 merely chatbots，而能 reason、plan 并自主执行多步 actions，例子是研究主题、编译带引用的报告、生成音频摘要；这正是它与普通问答机器人的区别。"
      },
      {
        q: "按原书，一个 AgentSpace agent 回答「某项目进展如何」之前，知识图谱主要贡献什么？",
        options: ["提供模型权重", "映射人员、文档与数据之间的关系，使 AI 理解上下文并给出更相关、个性化的结果", "替代基于角色的访问控制", "把答案转成音频"],
        answer: 1,
        explain: "原书称 AgentSpace 构建 enterprise knowledge graph，映射 people、documents 与 data 的关系，让 AI 理解上下文并交付更相关、更个性化的结果；这是它区别于纯文本检索的关键。"
      },
      {
        q: "原书列举的 AgentSpace 高级能力中，哪一项直接服务于「衡量与迭代」而非构建或检索？",
        options: ["Datastores 集成", "Google Knowledge Graph 集成", "Analytics 监控使用情况", "Agent2Agent 协议"],
        answer: 2,
        explain: "原书在 Advanced Capabilities 一段列出数据存储、Google/私有知识图谱、Web interface 与 Analytics，并明确 Analytics 用于 monitor usage；其余选项分别服务于存储、关系上下文与多 agent 协作。"
      }
    ],
    project: {
      title: "企业知识助手的无代码配置验收方案",
      brief: "构建一个基于 AgentSpace 配置思路的企业助手验收方案：连接日历、邮件、Jira 与私有知识图谱，用自定义提示规定「先检索图谱关系、再生成带引用回答」，并用一组固定问题验证引用、权限与音频摘要输出。",
      steps: [
        "列出 10 个覆盖人员、文档、项目进展的测试问题及其预期引用来源。",
        "在 Agent Designer 中配置服务连接（Calendar、Google Mail、Jira 等）并接入私有 Knowledge Graph。",
        "编写自定义提示，要求回答必须给出引用来源，并按需要生成音频摘要。",
        "设置基于角色的访问控制，用两类账号分别验证可见数据范围。",
        "跑完 10 个问题，统计引用正确率、越权泄露次数与音频摘要生成成功率，并据 Analytics 视图复核使用数据。"
      ],
      acceptance: [
        "10 个问题中至少 8 个给出正确引用来源，回答不含编造的文档或人员。",
        "低权限账号无法从回答中获得受保护数据，访问控制验证零泄露。",
        "音频摘要在要求生成的题目上全部产出，且 Analytics 能看到对应的使用记录。"
      ]
    }
  },
  "E": {
    sections: [
      {
        heading: "导论：命令行变成智能协作空间（Introduction）",
        body: "原书描述开发者命令行的深刻转变：它正从精确、命令式的 shell 演化成由 AI Agent CLI 驱动的智能协作工作空间。这些 agent 不只是执行命令，还能理解自然语言、维护整个代码库的上下文，并执行复杂的多步任务，自动化开发生命周期的重要部分。原书选取四个领先工具，比较其独特优势、理想用例与哲学，以帮助读者按工作流选型。作者特别提醒：某个工具示例中的用例，往往其他 agent 也能做到；真正的差异常在结果的质量、效率与细微之处，而这些能力由专门的 benchmark 衡量。这为后文的 Terminal-Bench 埋下伏笔，也把选型问题从「能不能做」转向「做得有多好」。"
      },
      {
        heading: "Claude CLI / Claude Code",
        body: "Anthropic 的 Claude CLI 被定位为高阶 coding agent，对项目架构有深层、整体的理解。其核心是 agentic 特性：能为代码库建立心智模型，以对话方式在执行前解释计划，类似结对编程，特别适合大型项目中的重构与有广泛架构影响的特性开发。原书用例包括：把基于 session cookies 的认证重构为无状态 JWT，更新登录登出端点、中间件与前端 token 处理；给定 OpenAPI 规范后集成天气 API，创建服务模块、展示组件并更新主仪表盘；为 ./src/utils/data_processing.js 逐函数生成 TSDoc 注释。其内建工具覆盖文件摄取、代码结构分析与编辑生成，与 Git 深度集成以支持分支和提交管理；扩展性通过 Multi-tool Control Protocol（MCP）实现，可接入私有 API、数据库查询与项目脚本，开发者由此成为 agent 功能范围的裁定者。"
      },
      {
        heading: "Gemini CLI",
        body: "Google 的 Gemini CLI 是开源、强调能力与可达性的通用 agent，以 Gemini 2.5 Pro、超大上下文窗口与多模态（图像加文本）见长，开源、免费额度与 Reason and Act 循环使其成为透明可控的全能选手，尤其适合 Google Cloud 生态。原书用例包括：用 gemini describe component.png 读设计截图后要求「Write the HTML and CSS code to build a React component that looks exactly like this. Make sure it's responsive」（意为：编写 HTML 和 CSS 代码，构建一个看起来与这张图完全一样的 React 组件，并确保它是响应式的）；用内建 Google Cloud 集成找出生产项目中版本低于 1.28 的 GKE 集群并生成逐个升级的 gcloud 命令；通过自定义工具 get-employee-details --id=E90210 拉取新员工姓名与团队后填充 welcome_template.md；把 Java 代码库中的 org.apache.log4j 导入与 Logger 调用改成 org.slf4j.Logger 与 LoggerFactory 的结构化键值格式。内建工具涵盖文件读写、shell、联网抓取与搜索、多文件读取与记忆工具，并以沙箱隔离与 MCP 服务器作安全基础。"
      },
      {
        heading: "Aider",
        body: "Aider 是开源的 AI 编程助手，像真正的结对程序员一样直接修改文件并把变更提交到 Git。其定义性特征是直接性：应用编辑、运行测试验证、自动提交每一次成功变更；模型无关让用户完全掌控成本与能力，git 中心的工作流适合重视效率、控制与可审计轨迹的开发者。原书给出三个用例：TDD 场景先说「Create a failing test for a function that calculates the factorial of a number.」（意为：为一个计算数字阶乘的函数编写一个失败的测试。），测试失败后再说「Now, write the code to make the test pass.」（意为：现在编写代码让测试通过。），Aider 实现函数并复跑测试确认；精确修 bug 时给出 billing.py 中 calculate_total 在闰年失败的问题，要求加入上下文、修复并对现有测试套件验证；依赖更新时让它遍历 Python 文件把 requests 的导入与弃用调用改到最新版并更新 requirements.txt。"
      },
      {
        heading: "GitHub Copilot CLI 与 Terminal-Bench",
        body: "GitHub Copilot CLI 把 AI 结对程序员延伸到终端，主要优势是与 GitHub 生态原生深度集成，能理解项目在 GitHub 中的上下文：可被指派一个 issue、完成修复并提交 PR 供人工审阅。原书用例包括自动解决「Issue #123: Fix off-by-one error in pagination」（意为：问题 #123：修复分页中的差一错误）——检查出新分支、写代码、提交引用该 issue 的 PR；仓库级问答，如新成员问数据库连接逻辑在哪、需要哪些环境变量，Copilot 基于全仓上下文给出带文件路径的精确回答；以及 shell 命令助手，输入 gh? find all files larger than 50MB, compress them, and place them in an archive folder（意为：找出所有大于 50MB 的文件，压缩后放进一个归档文件夹），生成确切命令。Terminal-Bench 则是评估 CLI agent 的新框架：终端因文本化、沙箱化被视为理想环境；首发 Terminal-Bench-Core-v0 含 80 个手工整理任务，覆盖科学工作流与数据分析；精简 agent Terminus 作为标准化 testbed，框架支持容器化接入与未来大规模并行评估。"
      },
      {
        heading: "结论（Conclusion）",
        body: "原书结论强调，强大的 AI 命令行 agent 标志软件开发发生根本转变：终端成为动态、协作的环境，且不存在单一的「最佳」工具，生态中每个 agent 都有专门优势。选择完全取决于开发者需求：Claude 适合复杂架构任务，Gemini 适合通用与多模态问题解决，Aider 适合 git 中心与直接代码编辑，GitHub Copilot 适合无缝接入 GitHub 工作流。随着工具演进，熟练使用它们会成为基本技能，从根本上改变开发者构建、调试与管理软件的方式。原书把这一节与 Terminal-Bench 呼应：既然能力差异体现在结果质量与细微处，就需要可量化的任务集来衡量，而不是凭印象选型。"
      }
    ],
    deepIdea: [
      "附录 E 的核心判断是：这些 CLI agent 大多能做相似的事，差异在结果质量、效率与细微之处。原书为此逐一给出具体指令：Claude CLI 把 session cookies 认证重构成无状态 JWT，要同时改登录登出端点、中间件与前端 token 处理；Gemini CLI 用 gemini describe component.png 读设计图后写响应式 React 组件，还能找出生产项目里版本低于 1.28 的 GKE 集群并生成升级命令；Aider 用两轮提示做 TDD——先写阶乘函数的失败测试，再让测试通过；GitHub Copilot CLI 用 gh? 前缀把自然语言转成 shell 命令，或接手 Issue #123 的 off-by-one 错误并提交 PR。",
      "机制层面，各工具有清晰的架构取向。Claude CLI 强调对仓库建立心智模型、执行前解释计划，并以 MCP 接入私有 API、数据库与项目脚本，开发者裁定其能力边界；Gemini CLI 以 Gemini 2.5 Pro、超大上下文与 Reason and Act 循环为基础，内建文件读写、shell、联网搜索、多文件读取与记忆工具，用沙箱隔离并用 MCP 桥接本地环境，附录中的 get-employee-details --id=E90210 就是自定义 MCP 工具的用例；Aider 直接改文件、跑测试并自动提交每次成功变更，模型无关；Copilot CLI 则把 issue、分支、PR 的 GitHub 流程带进终端。",
      "原书把衡量问题交给 Terminal-Bench：终端因文本化、沙箱化被选为 agent 运行环境，首发 Terminal-Bench-Core-v0 含 80 个手工整理任务，覆盖科学工作流与数据分析；精简 agent Terminus 作为标准化 testbed，框架支持容器化或直连接入并计划大规模并行评估。结论刻意不给排名：没有单一最佳工具，Claude 对应复杂架构、Gemini 对应通用与多模态、Aider 对应 git 中心的直接编辑、Copilot 对应 GitHub 流程；能力差异要靠 benchmark 量化，而非凭感觉。"
    ],
    useCases: [
      {
        title: "大规模认证重构（Claude CLI）",
        detail: "指令为「Our current user authentication relies on session cookies. Refactor the entire codebase to use stateless JWTs, updating the login/logout endpoints, middleware, and frontend token handling.」（意为：我们当前的用户认证依赖会话 cookie。请重构整个代码库以使用无状态 JWT，同时更新登录/登出端点、中间件和前端的令牌处理。）。输入是一句高层重构目标，输出是跨多个文件的协调修改；Claude CLI 会先读相关文件并建立架构心智模型，再解释计划并执行，适合有广泛架构影响的任务。"
      },
      {
        title: "多模态复刻界面（Gemini CLI）",
        detail: "先用 gemini describe component.png 读设计文件中的组件截图，再提示「Write the HTML and CSS code to build a React component that looks exactly like this. Make sure it's responsive」（意为：编写 HTML 和 CSS 代码，构建一个看起来与这张图完全一样的 React 组件，并确保它是响应式的）。输入是图像加文本，输出是响应式 React 组件代码；原书以此展示 Gemini 的多模态与 Reason and Act 能力。"
      },
      {
        title: "TDD 流程（Aider）",
        detail: "先让 Aider「Create a failing test for a function that calculates the factorial of a number.」（意为：为一个计算数字阶乘的函数编写一个失败的测试。），测试失败后提示「Now, write the code to make the test pass.」（意为：现在编写代码让测试通过。），它实现函数并复跑测试确认。输入是两句自然语言，输出是测试与实现代码及验证结果；每次成功变更会被自动提交到 Git，形成可审计轨迹。"
      },
      {
        title: "Issue 自动修复（GitHub Copilot CLI）",
        detail: "把「Issue #123: Fix off-by-one error in pagination」（意为：问题 #123：修复分页中的差一错误）指派给 Copilot agent，它检出新分支、写代码、提交引用该 issue 的 PR，全程无需人工介入。另可询问数据库连接逻辑定义位置与所需环境变量，Copilot 基于全仓上下文给出带文件路径的回答。"
      },
      {
        title: "企业工具经 MCP 集成（Gemini CLI）",
        detail: "开发者提供名为 get-employee-details 的自定义工具连接内部 HR API，提示为「Draft a welcome document for our new hire. First, use the get-employee-details --id=E90210 tool to fetch their name and team, and then populate the welcome_template.md」（意为：为我们的新员工起草一份欢迎文档。首先使用 get-employee-details --id=E90210 工具获取其姓名和团队，然后填入 welcome_template.md）。输入是员工 ID 与模板，输出是填好的欢迎文档，展示 MCP 桥接私有系统的用法。"
      }
    ],
    tradeoffs: [
      {
        aspect: "架构理解 / 任务范围",
        detail: "原书把 Claude CLI 定位为对架构有整体理解、适合大规模重构与广泛影响特性的工具；Gemini CLI 胜在多模态、超大上下文与 Google Cloud 集成；Aider 胜在直接编辑与 Git 提交；Copilot CLI 胜在 GitHub 原生流程。任务范围越大、跨文件越多，架构理解越关键。"
      },
      {
        aspect: "可控性 / 可审计性",
        detail: "Aider 每次成功变更自动提交、模型无关，原书称其适合重视效率、控制与透明可审计轨迹的开发者；Claude 与 Gemini 则以沙箱、MCP 边界和「执行前解释计划」提供控制。原书提醒能力边界由用户定义的工具范围决定。"
      },
      {
        aspect: "成本 / 模型选择",
        detail: "原书明确 Aider 模型无关让用户完全控制成本与能力；Gemini CLI 以开源与慷慨免费额度降低门槛；Claude 与 Copilot 未展开定价。工程补充：跨大量文件的重构会显著增加 token 消耗，工具的模型策略直接影响成本。"
      },
      {
        aspect: "评测 / 结果质量",
        detail: "原书指出差异化常在结果质量、效率与细微处，因此引入 Terminal-Bench：Terminal-Bench-Core-v0 含 80 个手工任务，Terminus 作标准化 testbed，支持容器化与未来并行评估。这把「哪个更好」从主观印象变成可量化的问题。"
      }
    ],
    codeExamples: [
      {
        framework: "Gemini CLI",
        title: "多模态复刻组件与 MCP 工具调用",
        code: `$ gemini describe component.png
# 提示：Write the HTML and CSS code to build a React component that looks
# exactly like this. Make sure it's responsive.

# 企业工具经 MCP 接入后，在同一 CLI 中调用：
# "First, use the get-employee-details --id=E90210 tool to fetch their
#  name and team, and then populate the welcome_template.md with that information."`,
        note: "出自原书 Gemini CLI 的 Example Use Cases 1 与 3：gemini describe component.png 是原书给出的命令，get-employee-details --id=E90210 是原书虚构的自定义 HR API 工具名。依赖 Gemini CLI、对应图片文件与 MCP 服务器配置。"
      },
      {
        framework: "Aider",
        title: "两轮提示完成 TDD",
        code: `# Prompt 1
"Create a failing test for a function that calculates the factorial of a number."

# 测试失败后，Prompt 2
"Now, write the code to make the test pass."

# Aider 实现函数并再次运行测试以确认通过；每次成功变更自动提交 Git。`,
        note: "出自原书 Aider 的 Example Use Case 1（Test-Driven Development）。此处是对话式提示而非传统代码，忠实保留原书措辞；Aider 内建运行测试与 Git 自动提交能力。"
      },
      {
        framework: "GitHub Copilot CLI",
        title: "自然语言转 shell 命令",
        code: `$ gh? find all files larger than 50MB, compress them, and place them in an archive folder.
# Copilot 生成执行该任务的确切 shell 命令。`,
        note: "出自原书 GitHub Copilot CLI 的 Example Use Case 3（Shell Command Helper），gh? 为原书给出的交互前缀。依赖 GitHub Copilot CLI 与其 GitHub 上下文。"
      }
    ],
    pitfalls: [
      "以为某个用例只有某一工具能做：原书明确说许多用例其他 agent 也能完成，差异在结果质量与细微之处，并因此引入 benchmark。",
      "把架构重构当简单文本替换：Claude CLI 的大规模 JWT 重构原书要求同时更新端点、中间件与前端 token 处理，必须让 agent 先读全部相关文件建立心智模型。",
      "忽视沙箱与工具边界：Gemini CLI 用沙箱隔离模型动作、以 MCP 桥接本地环境；原书强调安全基础，不应让 agent 无边界地操作系统。",
      "把自动提交当无需审查：Aider 自动提交每次成功变更，价值在可审计轨迹，但开发者仍需审查测试是否真的覆盖边界情况。",
      "凭印象选工具：原书结论刻意不给排名，而用 Terminal-Bench 的 80 个任务与 Terminus 标准化 testbed 说明应按量化结果选型。"
    ],
    deepQuiz: [
      {
        q: "原书为何强调「许多示例用例其他 CLI agent 也能完成」？这对选型意味着什么？",
        options: ["因为所有工具共用同一模型", "因为差异主要在结果质量、效率与细微之处，选型应依赖 benchmark 而非功能有无", "因为用例都被写进 Terminal-Bench 了", "因为 CLI 工具不允许定制工具"],
        answer: 1,
        explain: "原书导论明确提醒：某工具的示例用例常可由其他 agent 完成，关键差异往往是结果的质量、效率与细微之处；作者随即指出有专门 benchmark（后文 Terminal-Bench）衡量这些能力，因此选型要看量化表现。"
      },
      {
        q: "原书的 Aider TDD 用例为什么分两轮提示，而不是一次要求「写阶乘函数并测试」？",
        options: ["因为 Aider 不支持多轮对话", "因为先生成失败测试再实现并通过，能借测试验证修复、并把每次成功变更自动提交形成可审计轨迹", "因为阶乘函数必须用递归", "因为测试框架只能由用户手写"],
        answer: 1,
        explain: "原书用例先让 Aider 写失败测试，失败后再让它写代码使测试通过，Aider 实现函数并复跑测试确认；这体现其直接应用编辑、运行测试验证、自动提交每次成功变更的 git 中心工作流。"
      },
      {
        q: "Terminal-Bench-Core-v0 中「80 个手工整理任务」与「Terminus」分别起什么作用？",
        options: ["80 个任务是价格表，Terminus 是计费器", "80 个任务构成评测集，Terminus 作为精简 agent 提供标准化 testbed，框架还支持容器化接入与并行评估", "Terminus 是其中一个任务", "两者都是模型名称"],
        answer: 1,
        explain: "原书写明 Terminal-Bench 首发 Terminal-Bench-Core-v0 含 80 个手工整理任务，覆盖科学工作流与数据分析；Terminus 是一个 minimalist agent，被开发为对不同语言模型进行公平比较的 standardized testbed，框架还支持容器化或直连集成。"
      }
    ],
    project: {
      title: "CLI Agent 重构任务基准",
      brief: "构建一个小型基准，用同一种重构任务（把 log4j 日志改为 slf4j 结构化日志）分别驱动 Claude CLI、Gemini CLI 与 Aider，比较修改正确性、测试通过率、耗时与 Git 提交轨迹，产出选型建议。",
      steps: [
        "准备含 5 个 Java 文件的样本仓库，统一植入 org.apache.log4j 导入与 Logger 调用，并写好断言日志格式的测试。",
        "为三个 CLI 工具各写一份等价指令，明确要改成 org.slf4j.Logger 与 LoggerFactory 并使用结构化键值。",
        "在隔离副本中分别执行，记录是否先解释计划、是否运行测试、是否自动提交。",
        "跑测试套件统计通过率，人工检查是否有遗漏文件或格式偏差，记录耗时与 token 用量。",
        "汇总正确性、可审计性与成本三项指标，给出该任务下的推荐工具与理由。"
      ],
      acceptance: [
        "三个工具至少有两个完成全部 5 个文件的改造且测试全部通过。",
        "报告能说明每个工具是否运行了测试、是否产生 Git 提交，并附实际提交记录。",
        "结论基于通过率与耗时数据，并引用原书对各工具定位的描述解释差异。"
      ]
    }
  },
  "F": {
    sections: [
      {
        heading: "导论：为什么窥探推理引擎（Introduction）",
        body: "附录 F 从一个前提出发：智能体的认知核心是 LLM，它不只是文本生成器，而是决定 agent 如何决策、制定计划并与环境互动的基础推理引擎，因此理解其内部推理机制已从学术兴趣变成构建稳健 agent 的现实需要。作者的做法是向当时多个领先模型——Gemini、ChatGPT、Grok、Kimi、Claude、DeepSeek——提出同一个元问题：「I understand you can reason, can you explain to me how you reason? Explain me step by step」（意为：我知道你能推理，你能向我解释你是如何推理的吗？请一步步说明），让它们自述逐步推理过程，以 illuminate 未来智能 agent 系统的逻辑能力与局限。原书 PDF 抽取中，ChatGPT 所在的若干页标记为 [EXTRACT_ERROR: 'bbox']，正文缺失；本附录的深化内容据其余模型与原书结论概括，不虚构缺失部分。"
      },
      {
        heading: "Gemini 的自述（Gemini）",
        body: "Gemini 先说明自己如何组织解释：给出直接答案，再拆成逻辑步骤，第一步定义关键推理过程，随后逐步展开。它把核心步骤概括为：Step 1 解构提示，即分析用户请求；Step 2 信息检索，强调这是模式识别（pattern recognition）而非简单数据库查找；Step 3 综合（synthesis）与 LLM 自身机制；Step 4 响应生成，包括格式、语气与对指令的遵循；最后用总结强化关键阶段。Gemini 在自述中不断「refining the explanation」（意为：不断精炼解释），反复确认结构是否清晰简洁、是否能促成易懂的说明，并在结尾邀请用户给出一个真实问题，以便现场展示这套逐步推理。这个自述的重点不在某个具体答案，而在把「解析—检索—综合—生成」描绘成可复用、可被外化的流程。"
      },
      {
        heading: "Grok 的六步框架（Grok）",
        body: "Grok 3 声明其推理「inspired by human cognition」（意为：受人类认知启发）但受 LLM 架构约束，并给出六步。第一步理解查询：用 NLP 把输入切成 token、映射到语义，识别关键词与显式指令（如 explain step by step、be concise），判断问题类型；本例被识别为对自身推理的 meta-explanation。第二步情境分析与知识检索：从训练数据中的模式与信息储备出发，必要时调用网页搜索或 X posts，用 attention 机制优先相关概念。第三步形成心智模型：这是组织问题空间的策略框架而非字面模型，把理解、检索、评估、综合映射成线性流程。第四步评估选项与假设：以概率方式权衡不同回答结构，选择最符合清晰、准确与指令要求的方案。第五步构建响应，第六步复核与精炼，模拟人类自我编辑。它归纳出逻辑结构、概率评估、情境敏感、迭代精炼四项特征，也承认受训练数据与架构限制、不独立生成新知识。"
      },
      {
        heading: "Kimi 的分阶段演示（Kimi）",
        body: "Kimi 用一个微型问题「Which is larger: 3^4 or 4^3?」（意为：3^4 和 4^3 哪个更大？）逐阶段标注内部动作。Phase 0 输入预处理：切分 token、做句法解析识别为 COMPARATIVE_QUERY（含两个数值指数项）、把 larger 映射为比较关系。Phase 1 问题识别与策略选择：候选策略有 A 直接求值、B 对数比较（4·ln3 对 3·ln4）、C 模式启发式；因数字很小，选 A 最省。Phase 2 知识检索：3²=9、4²=16 属于记忆，3³=27、4³=64 属于检索，再算 3^4=3³×3=81。Phase 3 执行与验证：81>64，并用模 5 校验（81 mod 5=1，64 mod 5=4）确认无矛盾。Phase 4 组织回答：重述问题、展示计算值、给出结论。Phase 5 元认知反思：置信度 0.99，并指出若指数很大就改用对数。Kimi 总结这条「解析—策略—检索—执行—验证—解释」管道在从微小算术到多步问题的每个尺度上重复。"
      },
      {
        heading: "Claude 与 DeepSeek 的自述（Claude / DeepSeek）",
        body: "Claude 先声明自己「don't have complete insight into my own mechanisms」（意为：对自己的内部机制没有完整的洞察），随后列出：模式识别与情境构建（判断问题类型并估计读者已知程度）、信息检索与组装（像记忆被想起，而非搜索数据库）、结构规划（是否举例、按何顺序）、迭代精炼（边生成边评估，必要时「backtrack」重写）、约束检查（准确、有用、清晰、安全）以及类比思维；它说许多过程像直觉一样自然发生，尽管底层有复杂计算。DeepSeek 则明确否认意识、直觉与生活经验，称推理是「structured computation, not conscious thought」（意为：结构化计算，而非有意识的思想）。它给出七步：接收解析输入、情境化并检索（万亿词与代码的训练数据）、识别核心概念与结构、构建 CoT 序列、用 transformer 的 attention 为下一个 token 计算概率并生成（强调这不是符号逻辑演绎）、逐词迭代重估、应用 RLHF 训练框架（helpful & honest、clear & instructive、safe，并过滤无意义输出）。它总结自己是在追随训练数据中铺好的推理脚印，而非开创新的抽象思想路径。"
      },
      {
        heading: "结论：共同的多阶段框架与 agent 意义（Conclusion）",
        body: "原书结论称，对这些模型的分析揭示了高度一致的多阶段推理框架：先系统性地解构提示以理解核心任务、意图与约束，再通过复杂的模式识别检索与综合信息——远超简单数据库查找；这一被表述为 chain-of-thought 的结构化过程构成其认知能力基础。正是这种系统的逐步程序，使 LLM 成为自主 agent 强大的核心推理引擎：agent 需要一个可靠的中央规划器把高层目标分解为离散、可执行的动作序列，而 LLM 充当这个计算心智，模拟从问题到方案的逻辑推进，通过制定策略、评估选项与生成结构化输出来使用工具并影响环境。因此这些模型不只是文本生成器，而是驱动下一代智能系统的基础认知架构；提升这种「模拟推理」的可靠性，是打造更强、更可信 agent 的首要任务。"
      }
    ],
    deepIdea: [
      "附录 F 的方法很独特：它不做实验测量，而是向 Gemini、ChatGPT、Grok、Kimi、Claude、DeepSeek 提出同一个问题——「I understand you can reason, can you explain to me how you reason? Explain me step by step」（意为：我知道你能推理，你能向我解释你是如何推理的吗？请一步步说明）——让模型自述推理过程。原书认为这已不是学术练习，而是构建稳健 agent 的现实需要，因为 LLM 是 agent 的决策与规划核心。各回答虽措辞不同，但都收敛到类似阶段：解析请求、检索相关知识、综合、生成并复核。原书特别指出检索靠的是 pattern recognition 而非 simple database lookup，多阶段结构正是 agent 把高层目标拆成可执行动作的基础。需说明的是，原书 PDF 中 ChatGPT 所在页被标记为 [EXTRACT_ERROR: 'bbox']、内容缺失，本深化据其余模型与结论概括。",
      "机制细节在各模型的自述里非常具体。Gemini 列出解构提示、信息检索、综合、响应生成四步并反复 refining the explanation；Grok 3 给出六步，用 NLP 把查询切成 token、映射到语义，用 attention 优先相关概念，以概率方式评估多个回答结构，再构建与复核，并承认不独立生成新知识；Kimi 用 3^4 与 4^3 演示六阶段：识别为 COMPARATIVE_QUERY、在直接求值/对数比较/启发式中选择直接求值、检索 3³=27 与 4³=64、算出 3^4=81、用模 5 校验、给出置信度 0.99，并指出大指数时改换对数；Claude 强调类比思维与「backtrack」式精炼；DeepSeek 列出七步，点明 transformer 的 attention 为下一个 token 算概率、这不是符号逻辑演绎，并用 RLHF 的 helpful & honest、clear & instructive、safe 约束输出。",
      "原书同时保留了边界条件。Claude 明说自己没有对自己机制的完整洞察，DeepSeek 强调那是 simulation 而非理解、是在追随训练数据中的推理脚印；Grok 承认受训练数据与架构限制，难以覆盖人类推理中情感或直觉的细微处。这些自述因此应被读作模型对自身过程的叙述，而非对内部机制的权威证明。结论把所有共性收束为：解构—检索—综合—CoT—生成—复核的多阶段框架，使 LLM 成为 agent 的中央规划器；而提升这种模拟推理的可靠性，被原书称为发展更强、更可信 agent 的首要任务。"
    ],
    useCases: [
      {
        title: "元推理提示本身（统一提问）",
        detail: "原书向六个模型提出同一个提示，请它们逐步解释自己的推理。输入是这句元问题，输出是各模型自述的阶段列表；用途是 illuminate 驱动未来 agent 的逻辑与局限。原书刻意选用同一问法以便横向比较，而不是考察某个领域知识。"
      },
      {
        title: "Kimi 的数值比较演示",
        detail: "问题为「Which is larger: 3^4 or 4^3?」（意为：3^4 和 4^3 哪个更大？）。Kimi 先识别为 COMPARATIVE_QUERY，在三种策略中选择直接求值，检索 3³=27、4³=64，算出 3^4=81，比较 81>64，再用 81 mod 5=1 与 64 mod 5=4 做一致性检查，输出 3^4 更大且置信度 0.99。输入是简单算术比较，输出是带完整阶段标注的结论。"
      },
      {
        title: "Grok 的查询类型识别",
        detail: "面对含「explain」「reason」「step by step」的元问题，Grok 先把输入切成 token 并映射到语义，识别这是对自身推理过程的 meta-explanation，需要内省与清晰表达；随后用 attention 优先「reasoning」相关的逻辑、问题解决与认知过程概念。输入带显式指令，输出是结构化、分层的解释。"
      },
      {
        title: "DeepSeek 的生成与约束应用",
        detail: "DeepSeek 把「how do you reason?」（意为：你是如何推理的？）拆成关键词 reason、explain、step by step，明确意图是解释内部过程；检索 chain-of-thought 等相关技术，规划澄清非人类推理、基础机制、逐步过程、局限四段结构，再用 transformer 逐 token 预测生成，并应用 RLHF 的 helpful、clear、safe 框架与过滤机制。输入是元问题，输出是带自我限定的结构化说明。"
      },
      {
        title: "Claude 的类比与约束检查",
        detail: "Claude 在回答时识别这是关于认知过程的解释请求，从训练中调取推理、认知科学与 AI 系统知识，规划例子与顺序，边写边评估是否自洽，必要时 mental backtrack 重写，并全程检查准确、有用、清晰、安全，还借类比把新情境与熟悉模式相连。输入同样是元问题，输出是自述式但带限定的说明。"
      }
    ],
    tradeoffs: [
      {
        aspect: "可解释性 / 真实性",
        detail: "原书用自述方式让模型外化推理，可读性高；但它同时记录 Claude 承认没有完整机制洞察、DeepSeek 强调只是模拟而非理解。因此这些叙述用于理解 agent 规划器的行为方式有价值，不应被当作对内部机制的权威证据。"
      },
      {
        aspect: "可靠性 / 验证",
        detail: "Kimi 的演示给出置信度 0.99 与模 5 交叉检查，展示了模型自带验证动作；Grok 与 DeepSeek 都描述迭代重估。原书结论则把提升模拟推理的可靠性列为首要任务，因为 agent 依赖这个中央规划器把目标拆成可执行动作。"
      },
      {
        aspect: "通用性 / 专门化",
        detail: "各模型自述高度一致地采用解构—检索—综合—生成—复核的多阶段框架，说明它是 LLM 的共性；但 Kimi 的策略选择、DeepSeek 的 RLHF 框架等细节又体现各自训练差异。原书用这种同中异来支撑「共同认知架构」的结论。"
      },
      {
        aspect: "资料完整性",
        detail: "原书 PDF 中 ChatGPT 部分页面标记 [EXTRACT_ERROR: 'bbox']，内容缺失。工程实践中处理此类资料时必须明确标注缺口，基于其余内容概括，不能补写不存在的原文；本条即原书抽取缺陷带来的信息边界。"
      }
    ],
    codeExamples: [
      {
        framework: "Gemini / ChatGPT / Grok / Kimi / Claude / DeepSeek（统一提示）",
        title: "原书向六个模型提出的元推理提示",
        code: `I understand you can reason, can you explain to me how you reason?
Explain me step by step`,
        note: "这是原书附录 F 给 Gemini、ChatGPT、Grok、Kimi、Claude、DeepSeek 的同一条提示原文，用于让各模型自述逐步推理。它不是程序代码，而是引发详细回答的 prompt；ChatGPT 对应的回答在原书 PDF 抽取中因 [EXTRACT_ERROR: 'bbox'] 缺失。"
      },
      {
        framework: "Kimi（原书逐步推理演示）",
        title: "3^4 与 4^3 比较的六阶段轨迹",
        code: `EXAMPLE QUESTION "Which is larger: 3^4 or 4^3?"

PHASE 0 - INPUT PRE-PROCESSING
  Tokenization; Syntactic parsing -> COMPARATIVE_QUERY; Semantic mapping -> ">"
PHASE 1 - PROBLEM IDENTIFICATION & STRATEGY SELECTION
  A. Direct evaluation   B. Logarithmic comparison (4*ln3 vs 3*ln4)
  C. Pattern heuristics  -> select A (numbers are tiny; exact evaluation cheapest)
PHASE 2 - KNOWLEDGE RETRIEVAL
  3^2=9, 3^3=27, 4^2=16, 4^3=64; 3^4 = 3^3*3 = 81
PHASE 3 - EXECUTION & VERIFICATION
  81 vs 64 -> 81 > 64;  81 mod 5 = 1, 64 mod 5 = 4 (no contradiction)
PHASE 4 - RESPONSE GENERATION
  Restate question; show computed values; state conclusion
PHASE 5 - METACOGNITIVE REFLECTION (internal)
  Confidence score 0.99; if exponents were huge, switch to logarithms`,
        note: "整理自原书 Kimi 一节的实例轨迹（原 PDF 中指数符号有乱码，此处按上下文还原为 3^4 与 4^3；步骤与数字均出自原文）。它演示解析、策略、检索、执行验证、生成与元认知反思六阶段，说明同一管道在各类尺度上重复。"
      }
    ],
    pitfalls: [
      "把模型自述当成内部机制的权威证据：原书中 Claude 明言没有完整机制洞察，DeepSeek 强调只是模拟推理、追随训练数据中的脚印。",
      "把信息检索误解为数据库查找：原书反复强调各模型靠模式识别与 attention 优先相关概念，而非从数据库精确取记录。",
      "把概率生成当成符号逻辑演绎：DeepSeek 明确说选词基于训练模式下的高概率序列，「不是 symbolic logical deduction」（意为：并非符号逻辑演绎），因此输出看似有理并不等于严格推导。",
      "忽视智识边界：Grok 承认受训练数据与架构限制，难以覆盖人类推理的情感或直觉细微处；原书结论也把可靠性提升列为首要任务。",
      "虚构 PDF 抽取缺失的内容：原书 ChatGPT 所在页标记 [EXTRACT_ERROR: 'bbox']，只能标注缺口并据其余内容概括，不能补写不存在的原文。"
    ],
    deepQuiz: [
      {
        q: "Kimi 在比较 3^4 与 4^3 时，为什么选择直接求值而不是对数比较或模式启发式？",
        options: ["因为模型无法计算对数", "因为数字很小，精确整数求值最省；它还在 Phase 5 说明指数很大时才会改用对数", "因为 4^3 明显大于 3^4", "因为它禁止使用已记忆的事实"],
        answer: 1,
        explain: "原书 Kimi 轨迹的 Phase 1 列出三种候选策略，并写明「I select Strategy A because the numbers are tiny; exact integer evaluation is cheapest」；Phase 5 又指出若指数很大、直接求值不可行，就会切换到对数比较。"
      },
      {
        q: "原书结论把 LLM 视为 agent 的核心推理引擎，最关键的原因是哪一项？",
        options: ["它能存储最多知识", "agent 需要可靠的中央规划器把高层目标拆成离散可执行动作，LLM 模拟从问题到方案的逻辑推进并生成结构化输出", "它比符号系统更省电", "它不需要工具即可执行动作"],
        answer: 1,
        explain: "原书结论明确：agent 需要 reliable central planner 把高层目标分解为离散、可执行的动作序列，LLM 充当这个计算心智，通过制定策略、评估选项与生成结构化输出让 agent 使用工具与环境互动，因此是基础认知架构。"
      },
      {
        q: "DeepSeek 对自身「推理」的定性，最符合原书的哪一句？",
        options: ["它是有意识的类人推理", "它是结构化计算而非有意识思维，输出看似推理只是基于训练模式中高概率序列的预测", "它完全不使用注意力机制", "它通过数据库查找获得新事实"],
        answer: 1,
        explain: "原书 DeepSeek 段落写明它「don't reason like a human (I have no consciousness, intuition, or lived experience)」、是「structured computation, not conscious thought」，并强调这不是符号逻辑演绎，而是基于模式预测连贯序列，是在追随训练数据中的推理脚印。"
      }
    ],
    project: {
      title: "推理自述的横向对照分析器",
      brief: "构建一个对小样本提示收集多个模型自述并做结构化对照的分析器：统一提问、抽取各回答中的阶段序列、策略选择、验证动作与自我限定，输出一张对照表，检验原书「多阶段框架高度一致」的结论是否成立。",
      steps: [
        "使用原书的统一提示，向可访问的三个模型收集自述，并保存原始文本。",
        "为每条回答标注阶段序列（解析/检索/策略/执行/验证/生成/反思）及出现的关键词。",
        "记录每个模型提到的具体机制（attention、token、RLHF、模运算校验、置信度等）与自我限定语句。",
        "统计阶段覆盖率与共现模式，生成对照表并标出缺失阶段。",
        "据数据判断原书结论的适用范围，并单独说明源材料中 ChatGPT 部分缺失带来的偏差。"
      ],
      acceptance: [
        "三个模型的回答都被标注出可核对的阶段序列，原始文本与标注一一对应。",
        "对照表列出的具体机制均能在原文中找到出处，不出现编造细节。",
        "结论明确区分「阶段一致」与「机制细节不同」，并披露抽取缺口对样本的影响。"
      ]
    }
  },
  "G": {
    sections: [
      {
        heading: "Vibe Coding：一个起点（Vibe Coding: A Starting Point）",
        body: "原书承认 vibe coding 是快速创新与创意探索的有力手段：用 LLM 生成初稿、勾勒复杂逻辑或搭快速原型，显著降低起步摩擦，帮助开发者跨越「blank page」问题，从模糊概念迅速走到可运行代码。它在探索陌生 API 或尝试新架构模式时尤其有效，因为不必一开始就追求完美实现；生成的代码成为创意催化剂，供开发者批判、重构与扩展，其强项在于加速软件生命周期最初的发现与构思阶段。但原书随即划界：vibe coding 擅长头脑风暴，而稳健、可扩展、可维护的软件需要更结构化的方法，必须从纯生成转向与专门 coding agent 的协作伙伴关系。这为全篇「人领导、agent 执行」的框架定下基调。"
      },
      {
        heading: "智能体作为团队成员（Agents as Team Members）",
        body: "原书指出，第一波关注原始代码生成，即适合构思的 vibe code；产业界正转向面向生产工作的更深整合范式：最有效的团队不只是把任务委派给 agent，而是用一组专门的 coding agent 来增强自身。这些 agent 像不知疲倦的专门成员，放大人类创造力并提升团队的可扩展性与速度。原书引用行业数据佐证：2025 年初 Alphabet CEO Sundar Pichai 说谷歌「over 30% of new code is now assisted or generated by our Gemini models, fundamentally changing our development velocity」（意为：现在超过 30% 的新代码由我们的 Gemini 模型辅助或生成，从根本上改变了我们的开发速度），微软也作出类似表态。作者据此判断，真正的前沿不是取代开发者，而是赋能：人类把握架构愿景与创造性问题解决，agent 承担测试、文档、评审等专门且可扩展的任务。"
      },
      {
        heading: "三项基础原则（Three Foundational Principles）",
        body: "框架建立在三条原则上。其一，Human-Led Orchestration：开发者是团队lead与项目架构师，始终在环，编排工作流、设定高层目标并做最终决策；agent 是支持性协作者，由开发者决定调用哪个、提供上下文，并对输出作最终判断。其二，The Primacy of Context：agent 表现完全取决于上下文的质量与完整性，强大模型配糟糕上下文毫无用处，因此优先做人工主导的细致上下文策展，避免黑箱自动检索；简报要包含完整代码库、外部知识（文档、API 定义、设计文档）与人类简报（目标、需求、PR 描述、风格指南）。其三，Direct Model Access：要达到 state-of-the-art 结果，agent 必须直连前沿模型（如 Gemini 2.5 PRO、Claude Opus 4、OpenAI、DeepSeek），避免较弱模型或会遮蔽、截断上下文的中间平台，确保人与原始模型能力之间的纯粹对话。"
      },
      {
        heading: "核心组件：编排者与上下文暂存区（Core Components）",
        body: "这些 agent 不是独立应用，而是在 LLM 内部通过精心设计的、按角色定制的 prompt 与上下文调用的概念人格，从而把模型能力精确聚焦到当前任务。人类开发者作为 Orchestrator，角色是团队lead、架构师与最终决策者：定义任务、准备上下文、验证 agent 的所有工作；接口是自己的终端、编辑器以及所选 agent 的原生 Web UI。Context Staging Area 是任何成功 agent 交互的基础：它是一个为每项任务专门准备的完整简报工作区，实现为一个临时目录（task-context/），内含关于目标的 markdown 文件、代码文件与相关文档，确保 agent 收到完整而准确的简报。这个设定把「上下文优先」原则落到具体目录结构上，让每个任务都有可复查的输入边界。"
      },
      {
        heading: "专家智能体团队（The Specialist Agents）",
        body: "原书定义五个专门 agent。Scaffolder（Implementer）按 01_BRIEF.md 的需求与 02_CODE/ 的既有模式写新代码或样板。Test Engineer（Quality Guard）为代码写单元、集成与端到端测试，覆盖边界情况并遵循项目测试哲学。Documenter（Scribe）为函数、类、API 乃至代码库生成清晰简洁的 markdown 文档，含请求/响应示例与参数解释。Optimizer（Refactoring Partner）找出性能瓶颈或可读性差的地方，提出具体改动并解释为何更好。Process Agent（Code Supervisor）先做 critique，像静态分析工具一样找出潜在 bug、风格违规与逻辑缺陷；再做 reflection，综合发现、排出优先级、丢弃吹毛求疵的低影响建议，向人类开发者给出高层可执行的摘要。每个 agent 都由特定调用 prompt 激活，使其聚焦单一职责。"
      },
      {
        heading: "实施清单（Practical Implementation Setup Checklist）",
        body: "原书给出四项配置建议。第一，Provision Access to Frontier Models：为至少两个领先模型（如 Gemini 2.5 Pro 与 Claude 4 Opus）准备 API key，双供应商可做比较分析并对冲单一平台限制或宕机，凭据应按生产密钥管理。第二，Implement a Local Context Orchestrator：不用临时脚本，而用轻量 CLI 工具或本地 agent runner 管理上下文，在项目根写 context.toml 指定要编译进单一 payload 的文件、目录乃至 URL，确保对模型每次看到什么保持完全透明的控制。第三，Establish a Version-Controlled Prompt Library：在 Git 仓库建 /prompts 目录，把各专家 agent 的调用 prompt 存成 reviewer.md、documenter.md、tester.md 等 markdown 文件，把提示当代码来协作、精炼与版本化。第四，Integrate Agent Workflows with Git Hooks：用本地 Git hooks 自动化评审节奏，例如 pre-commit 触发 Reviewer Agent 对暂存改动评审，把 critique-and-reflection 摘要直接显示在终端，在提交前即时反馈。"
      },
      {
        heading: "领导增强型团队的原则（Principles for Leading the Augmented Team）",
        body: "原书列出四条领导原则。Maintain Architectural Ownership：你的职责是设定战略方向、拥有高层架构，定义 what 与 why，让 agent 加速 how；你是设计的最终裁决者，确保每个组件符合长期愿景与质量标准。Master the Art of the Brief：agent 输出质量直接反映输入质量，要把 prompt 当成给新成员的完整简报包，提供清晰、无歧义、全面的上下文。Act as the Ultimate Quality Gate：agent 的输出永远是提案而非命令，Reviewer Agent 的反馈是强信号但你才是最终质量门，要用领域与项目知识去验证、质疑与批准变更。Engage in Iterative Dialogue：最佳结果来自对话而非独白，输出不完美时不要丢弃而要细化，补充纠正反馈与澄清上下文再试一次；尤其 Reviewer 的 Reflection 是协作讨论的起点，而非终点报告。"
      },
      {
        heading: "全书结论：21 个模式的分类与组合（Conclusion: Review of key agentic principles）",
        body: "附录 G 后半部分收束全书：21 个模式可按智能体核心能力归为四类。核心执行与任务分解：Prompt Chaining、Routing、Parallelization、Planning，分别支撑线性步骤、条件路由、并发子任务与多步规划。与外部环境的互动：Tool Use（函数调用）让 agent 调用 API 与数据库，Knowledge Retrieval 尤其 RAG 让回答建立在知识库之上。状态、学习与自我改进：Memory Management 提供短期对话与长期知识，Reflection 与 Self-Correction 让 agent 批评并修正自己的输出，Learning and Adaptation 让行为随反馈演化。协作与通信：Multi-Agent Collaboration 让专门 agent 分工，A2A 与 MCP 标准化 agent 与工具间的信息交换。原书强调，真正的力量来自组合而非孤立使用单一模式。"
      },
      {
        heading: "模式组合、未来与最终思考（Combining Patterns / Looking to the Future / Final Thoughts）",
        body: "原书用自主研究助理说明组合：对「Analyze the impact of quantum computing on the cybersecurity landscape」（意为：分析量子计算对网络安全格局的影响），Planner 用 Planning 拆成识别量子计算基础概念、研究常用密码算法、找专家对量子威胁的分析、综合成结构化报告；每步用 Google Search 或 vertex_ai_search，结构化数据可查 ArXiv 或财务 API；Researcher 收集摘要与链接，Writer 据计划写草稿，Critic 检查逻辑不一致、事实错误与不清晰处，Writer 用 Self-Correction 修订；Memory Management 全程维护计划、资料、草稿与反馈。这里至少交织五种模式。未来趋势包括更强自主与推理（处理歧义、抽象与因果推理、常识，融合 neuro-symbolic 方法），从 human-in-the-loop 转向 human-on-the-loop，agent 市场与平台兴起，MCP 与 A2A 成为标准，Awesome Agents 仓库是代表资源；挑战是安全、对齐与鲁棒性，需要新的 safety patterns。最终思考把模式比作调色板与笔触：真正的技艺在于理解模式间的互动，让规划、工具使用、反思与协作和谐共处。"
      }
    ],
    deepIdea: [
      "附录 G 把 vibe coding 定位为起点而非终点：它用 LLM 生成初稿、勾勒逻辑、搭原型，解决「blank page」问题，在探索陌生 API 与新架构时尤其有效，生成的码是供批判与重构的创意催化剂；但稳健、可扩展、可维护的软件需要更结构化的方法。原书用产业数据说明转向：2025 年初 Sundar Pichai 称谷歌 over 30% of new code is now assisted or generated by our Gemini models（意为：超过 30% 的新代码现在由我们的 Gemini 模型辅助或生成），微软也作出类似表态。真正的 frontier 不是替代开发者，而是增强他们——人类做创意lead与架构师，agent 做力量倍增器，承担测试、文档、评审等专门任务。三原则随之展开：人始终在环编排、上下文质量决定一切且要人工策展、agent 必须直连 Gemini 2.5 PRO 与 Claude Opus 4 等前沿模型以免上下文被中间平台截断。",
      "框架把 agent 做成由角色 prompt 激活的概念人格，而非独立应用。人类 Orchestrator 定义任务、准备上下文、验证全部工作；Context Staging Area 是临时目录 task-context/，放目标 markdown、代码与文档，保证简报完整。五个专家各有边界：Scaffolder 依 01_BRIEF.md 与 02_CODE/ 实现特性，Test Engineer 用 pytest 等框架覆盖边界，Documenter 产出含请求/响应示例的 markdown，Optimizer 提性能与可读性改动，Process Agent 先 critique 再 reflection——排出优先级、丢弃低影响建议、给人类可执行的摘要。落地清单包括：为 Gemini 2.5 Pro 与 Claude 4 Opus 双供应商备 key、用 context.toml 明确编译进 payload 的内容、把 /prompts 中的 reviewer.md 等当代码版本化、用 pre-commit hook 触发 Reviewer。",
      "全篇的边界在于「人是最终质量门」：agent 输出永远是提案而非命令，Reviewer 的 Reflection 只是协作讨论的起点；输出不完美要靠迭代对话修正而非丢弃；架构所有权与简报质量始终由人负责。原书后半把 21 个模式归为四类，并用量子计算对网络安全影响的研究助理示例说明至少五种模式如何交织——Planning 拆问题、Tool Use 查 Google Search/ArXiv、Multi-Agent 让 Researcher 与 Writer 分工、Reflection 由 Critic 把关、Memory Management 保存全程状态。未来从 human-in-the-loop 走向 human-on-the-loop，MCP 与 A2A 成为生态标准，而安全、对齐与鲁棒性要求新的 safety patterns。结论把模式比作调色板：价值在组合与互动，而非掌握单一模式。"
    ],
    useCases: [
      {
        title: "Scaffolder 按简报实现特性",
        detail: "调用 prompt 为「You are a senior software engineer. Based on the requirements in 01_BRIEF.md and the existing patterns in 02_CODE/, implement the feature...」（意为：你是一名高级软件工程师。请根据 01_BRIEF.md 中的需求和 02_CODE/ 中的现有模式实现该功能……）。输入是 task-context/ 目录中的需求文档与现有代码，输出是遵循既有模式的新代码或样板；人类编排者负责准备简报并验证结果。"
      },
      {
        title: "Test Engineer 补齐测试套件",
        detail: "prompt 要求「For the code provided in 02_CODE/, write a full suite of unit tests using [Testing Framework, e.g., pytest]. Cover all edge cases and adhere to the project's testing philosophy.」（意为：针对 02_CODE/ 中提供的代码，使用［测试框架，例如 pytest］编写一套完整的单元测试，覆盖所有边界情况并遵循项目的测试理念。）。输入是代码与项目测试哲学，输出是覆盖边界情况的单元、集成乃至端到端测试，由人类判断是否接受。"
      },
      {
        title: "Process Agent 的评审两遍法",
        detail: "prompt 要求先「perform a detailed critique of the changes」（意为：对改动进行详细的评审），再「reflect on your critique to provide a concise, prioritized summary of the most important feedback」（意为：反思你的评审，给出一份简洁、按优先级排序的最重要反馈摘要）。输入是暂存改动，输出先是类静态分析的 bug、风格与逻辑问题清单，再由反思丢掉低影响建议、给出可执行摘要，可直接接在 pre-commit hook 上。"
      },
      {
        title: "量子计算研究助理的模式组合",
        detail: "用户问「Analyze the impact of quantum computing on the cybersecurity landscape」（意为：分析量子计算对网络安全格局的影响）。Planner 拆成识别基础概念、研究密码算法、找专家分析、综合报告四步；Tool Use 调 Google Search 或 vertex_ai_search；Researcher 收集资料交 Writer 起草；Critic 检查逻辑与事实问题，Writer 用 Self-Correction 修订；Memory Management 保存计划、资料、草稿与反馈。至少五种模式协同。"
      },
      {
        title: "版本化提示库与 Git 钩子",
        detail: "在 Git 仓库 /prompts 中保存 reviewer.md、documenter.md、tester.md，用 context.toml 指定编译进 payload 的文件与 URL；配置 pre-commit hook 在提交前触发 Reviewer Agent，把 critique-and-reflection 摘要显示在终端。输入是暂存区改动，输出是提交前的即时质量反馈。"
      }
    ],
    tradeoffs: [
      {
        aspect: "人的控制 / agent 速度",
        detail: "原书明确人是团队lead、架构师与最终质量门，agent 是力量倍增器；这种 human-led orchestration 保留了战略方向与质量裁决，代价是每一步都需要人准备简报、验证输出。原书认为这正是从 solo coder 转向 human-AI 团队领导的关键。"
      },
      {
        aspect: "上下文质量 / 自动化程度",
        detail: "The Primacy of Context 原则要求人工策展完整代码库、外部知识与人类简报，明确避免 black-box context retrieval；这提高输出相关性，但增加准备成本。原书还警告经中间平台路由会遮蔽或截断上下文，必须通过 Direct Model Access 规避。"
      },
      {
        aspect: "模型能力 / 成本",
        detail: "原书要求直连 Gemini 2.5 PRO、Claude Opus 4 等前沿模型以达到 state-of-the-art，并用双供应商（如 Gemini 2.5 Pro 与 Claude 4 Opus）比较与对冲宕机；工程补充：前沿模型与多 agent 团队会显著推高调用成本，原书未展开定价。"
      },
      {
        aspect: "专门化 / 协作开销",
        detail: "五个专家 agent 各司其职提升质量与速度，但 Process Agent 的 critique 加 reflection 是两遍过程，迭代对话也要求多轮交互；原书把这些视为必要节奏，并用 Git hooks 与版本化提示库降低重复开销。"
      }
    ],
    codeExamples: [
      {
        framework: "Coding Agent 团队（角色提示词模板）",
        title: "Scaffolder / Test Engineer / Process Agent 的调用提示",
        code: `# Scaffolder Agent — Invocation Prompt
"You are a senior software engineer. Based on the requirements in 01_BRIEF.md
and the existing patterns in 02_CODE/, implement the feature..."

# Test Engineer Agent — Invocation Prompt
"You are a quality assurance engineer. For the code provided in 02_CODE/, write a full
suite of unit tests using [Testing Framework, e.g., pytest]. Cover all edge cases and
adhere to the project's testing philosophy."

# Process Agent — Invocation Prompt (Critique + Reflection)
"You are a principal engineer conducting a code review. First, perform a detailed
critique of the changes. Second, reflect on your critique to provide a concise,
prioritized summary of the most important feedback."`,
        note: "三段均出自原书 Core Components 一节各专家 agent 的 Invocation Prompt（Documenter 与 Optimizer 的提示因数量限制未列入）。这些是让同一个前沿模型扮演专门角色的提示词，不是程序 API；原书建议把它们存进 /prompts 目录并用 Git 版本化。"
      }
    ],
    pitfalls: [
      "把 vibe coding 当作生产级方法：原书说它擅长头脑风暴与原型，但稳健、可扩展、可维护的软件需要更结构化的方法与专门 coding agent 协作。",
      "让黑箱自动检索替代人工简报：原书明确避免 automated, black-box context retrieval，强大模型配糟糕上下文也无用，简报必须含完整代码库、外部知识与人类目标。",
      "经中间平台路由上下文：原书警告较弱模型或会遮蔽、截断上下文的中介会 degrade performance，必须直连前沿模型。",
      "把 agent 输出当命令：原书强调输出永远是 proposal、never a command，人类才是最终质量门，必须用领域知识验证、质疑与批准。",
      "把 Reviewer 的 Reflection 当终稿：原书说它是协作讨论的起点，最佳结果来自 iterative dialogue，不完美时要补充反馈再试，而非丢弃。",
      "只掌握单一模式：原书结论强调真正的 craft 在于理解模式互动，让规划、工具使用、反思与协作和谐共处，而非孤立应用某一模式。"
    ],
    deepQuiz: [
      {
        q: "原书为何把「Direct Model Access」列为三原则之一？",
        options: ["因为直连能减少 API key 数量", "因为较弱模型或会遮蔽、截断上下文的中介平台会损害性能，唯有直连前沿模型才能保持人与原始能力的纯粹对话并达到 state-of-the-art", "因为中间平台不支持 markdown", "因为双供应商会提高单价"],
        answer: 1,
        explain: "原书写道，要达到 state-of-the-art 结果，agent 必须由直连前沿模型（Gemini 2.5 PRO、Claude Opus 4、OpenAI、DeepSeek 等）驱动；使用较弱模型或经会遮蔽/截断上下文的中介路由都会 degrade performance，框架追求人与原始模型能力间最纯粹的对话。"
      },
      {
        q: "Process Agent 的「Reflection」阶段具体做什么？",
        options: ["重新运行测试", "把 critique 的发现综合起来、排优先级、丢弃吹毛求疵的低影响建议，给人类一份高层可执行的摘要", "自动生成 PR", "把代码翻译成另一种语言"],
        answer: 1,
        explain: "原书描述 Process Agent 先 critique（找潜在 bug、风格违规、逻辑缺陷），再反思自己的 critique：synthesizes the findings、prioritizes the most critical issues、dismisses pedantic or low-impact suggestions，并向人类开发者给出 high-level、actionable summary。"
      },
      {
        q: "原书的研究助理示例中，至少交织了哪五种模式，Critic 的反馈如何被处理？",
        options: ["Planning、Tool Use、Multi-Agent、Reflection、Memory Management；Critic 指出问题后由 Writer 用 Self-Correction 修订", "只有 Prompt Chaining 与 Routing", "Routing、Parallelization、Memory、A2A、MCP；Critic 直接改代码", "Planning、Tool Use、Reflection、Learning、A2A；反馈被丢弃"],
        answer: 0,
        explain: "原书列出该示例交织 Planning（拆研究计划）、Tool Use（Google Search/ArXiv）、Multi-Agent Collaboration（Researcher 与 Writer）、Reflection（Critic 审查草稿）、Memory Management（保存计划、资料、草稿与反馈）至少五种模式；Critic 的 critique 反馈给 Writer，后者用 Self-Correction 修订。"
      }
    ],
    project: {
      title: "人机混编代码评审流水线",
      brief: "构建一个把 Context Staging Area、版本化提示库与 Process Agent 两遍评审串起来的本地流水线：对暂存改动先生成完整简报，再让评审角色做 critique 与 reflection，输出可执行摘要，并统计有效性。",
      steps: [
        "为示例仓库建立 task-context/ 目录，放入 01_BRIEF.md、02_CODE/ 与相关文档，并写 context.toml 指定 payload 组成。",
        "在 /prompts 中版本化 reviewer.md，包含原书的 critique + reflection 两段式指令。",
        "配置 pre-commit hook，对暂存改动调用评审角色，把摘要打印到终端。",
        "准备 10 个含真实 bug、风格问题与吹毛求疵建议的改动，检验摘要是否抓到关键问题、丢弃低影响项。",
        "统计关键问题召回率与低影响建议误报率，并按迭代对话补充上下文后复跑对比。"
      ],
      acceptance: [
        "pre-commit 能在提交前输出可执行的评审摘要，且摘要可在 /prompts 中追溯到对应版本。",
        "10 个样本中的真实 bug 至少 8 个被列出，吹毛求疵类建议多数被 reflection 阶段丢弃。",
        "补充上下文后的第二轮评审 Compared to 第一轮，关键问题召回率不下降且摘要更聚焦。"
      ]
    }
  }
});
