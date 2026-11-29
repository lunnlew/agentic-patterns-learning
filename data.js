/* Agentic Design Patterns · 学习平台内容数据
 * 所有讲解、测验与示例代码均为原创编写，仅依据原书章节主题组织，不含原书正文。
 * 书籍版权归 Antonio Gulli 所有；原始资料请以 GitHub 仓库为准。
 */
window.DATA = [

  {
    id: 1, num: '01', kind: 'chapter', part: 1, title: '提示链', en: 'Prompt Chaining',
    level: '入门', minutes: 25, tags: ['分解', '顺序', '中间结果'],
    summary: '把一个复杂任务拆成有序的子步骤，每一步的输出成为下一步的输入，用可检查的中间结果换取稳定性。',
    idea: [
      '单次提示要模型同时理解、规划、生成和校验，任何一处偏差都会污染最终结果。提示链把这条「一口气做完」的路径切成若干明确的阶段，每个阶段只负责一件事。',
      '链的价值不在「多问几次」，而在中间产物可检查、可替换、可复用。你可以在第 2 步后插入格式校验，或把第 3 步换成确定性代码，而不必重写整条提示。'
    ],
    objectives: ['识别适合拆链的任务特征', '设计可验证的中间产物', '控制错误在链上的传播'],
    concepts: [
      { term: '任务分解', desc: '按依赖关系把目标切成顺序执行的子任务，每一步的输入来自上一步的输出。' },
      { term: '中间表示', desc: '用结构化格式（如 JSON schema）承载阶段结果，让校验与替换变得可能。' },
      { term: '错误传播', desc: '前一步的偏差会沿链放大，因此要在关键节点设置校验与重试上限。' }
    ],
    diagram: 'chain', steps: ['用户输入', '提取要点', '分类意图', '生成回答', '最终输出'],
    stepDesc: ['原始请求进入链条。', '第一步只做信息抽取，输出结构化字段。', '第二步判断意图，为后续生成选择策略。', '第三步基于前两步结果生成草稿。', '经过校验后交付给用户。'],
    codeTitle: '提示链最小骨架',
    code: `steps = [extract_entities, classify_intent, draft_reply]
state = user_input

for step in steps:
    state = llm(step.instruction, input=state)
    if not validate(step.schema, state):
        state = retry(step, max_attempts=2)

return state`,
    pitfalls: ['链越长越脆弱，每多一步都要有明确的止损点。', '中间结果用自由文本传递容易丢失结构，优先使用 schema。'],
    quiz: [
      { q: '提示链最适合下面哪类任务？', options: ['需要多阶段转换且中间结果可检查的任务', '一次回答就能完成的事实查询', '纯数值计算', '彼此完全独立、可同时执行的任务'], answer: 0, explain: '拆链的意义在于阶段之间有依赖、且中间产物值得单独检查；独立任务应使用并行化。' },
      { q: '关于中间产物，哪种做法更稳妥？', options: ['用自由文本传递，保留所有细节', '用结构化 schema 并逐步校验', '把中间结果全部丢弃再重新生成'], answer: 1, explain: '结构化中间表示能被程序校验、定位错误并局部重试，是提示链可控的关键。' },
      { q: '链条中某一步失败时，合理的策略是？', options: ['立刻放弃整个任务', '从头重跑所有步骤直到成功', '只重试该步并设置次数上限'], answer: 2, explain: '局部重试成本更低；设置上限可以避免无限循环，必要时再回退到人工处理。' }
    ],
    notebook: 'Chapter_01_Prompt_Chaining_(Code_Example).ipynb'
  },

  {
    id: 2, num: '02', kind: 'chapter', part: 1, title: '路由', en: 'Routing',
    level: '入门', minutes: 22, tags: ['分类', '分派', '回退'],
    summary: '先判断输入属于哪一类，再把它分派给最合适的处理路径，避免用一条万能提示应对所有请求。',
    idea: [
      '路由把「分类」与「执行」解耦。分类器可以很小、很便宜，只输出一个标签；真正的重活交给专用提示、工具或智能体。这样既节省成本，也让每条路径能被独立评估。',
      '可靠路由的前提是标签集合封闭且语义互斥，并且为低置信度的情况准备澄清或人工回退。没有回退的路由会把分类错误直接变成错误答案。'
    ],
    objectives: ['设计互斥且封闭的标签集合', '把分类与执行解耦', '为不确定输入设置回退路径'],
    concepts: [
      { term: '意图分类', desc: '用一个轻量模型判断输入属于哪个预定义类别，只输出标签而不生成答案。' },
      { term: '封闭标签集', desc: '候选类别在提示中列全，避免模型发明新标签导致下游无法处理。' },
      { term: '回退路径', desc: '当置信度不足或命中「其他」类时，转为澄清提问或人工处理。' }
    ],
    diagram: 'route', steps: ['输入', '分类器', '代码路径', '问答路径', '人工回退'],
    stepDesc: ['请求进入路由器。', '轻量模型输出一个标签与置信度。', '技术类请求交给代码智能体。', '事实类请求走检索问答流程。', '高风险或不确定请求转人工。'],
    codeTitle: '带置信度的路由器',
    code: `labels = ["code", "faq", "risky"]
label, conf = router(input, labels=labels)

if conf < 0.6:
    return ask_clarification(input)
if label == "code":
    return code_agent(input)
if label == "faq":
    return retrieve_and_answer(input)
return human_review(input)`,
    pitfalls: ['标签边界模糊会让分类器在两类之间反复横跳。', '忘记设置回退，导致误分类直接变成错误输出。'],
    quiz: [
      { q: '路由模式的核心收益是什么？', options: ['让一个模型回答得更快', '把分类与执行解耦，让每条路径独立优化', '完全消除分类错误'], answer: 1, explain: '路由的价值在于分派与专用化，分类错误只能被降低，不能被完全消除。' },
      { q: '为什么强调「封闭标签集」？', options: ['为了让标签数量更多', '因为模型可能发明新标签，下游无法处理', '因为开放标签更省 token'], answer: 1, explain: '下游只能处理预定义路径，因此必须在提示中列全类别并约束输出。' },
      { q: '分类器置信度很低时应该怎么做？', options: ['随便选一个标签继续执行', '直接返回空答案', '转入澄清或人工回退路径'], answer: 2, explain: '不确定时优先澄清或转人工，比带着错误标签继续执行更安全。' }
    ],
    notebook: 'Chapter_02_Routing_(Google_ADK).ipynb'
  },

  {
    id: 3, num: '03', kind: 'chapter', part: 1, title: '并行化', en: 'Parallelization',
    level: '入门', minutes: 20, tags: ['并发', '扇出', '归并'],
    summary: '把彼此独立的子任务同时发出，等全部返回后再合并，用并发换取更低的延迟和更丰富的视角。',
    idea: [
      '只要子任务之间没有数据依赖，就可以同时启动：同时检索多个知识库、对同一份文本做多种视角的评审、让不同角色独立打分。串行 Waiting 的时间被压缩成一次最长等待。',
      '并行化要求每个分支有清晰的输入与输出契约。真正的难点往往在合并阶段——不同分支给出冲突结论时，必须有预先约定的仲裁规则，而不是让模型自由发挥。'
    ],
    objectives: ['判断任务是否具备独立性', '设计扇出与汇聚结构', '制定结果冲突的仲裁规则'],
    concepts: [
      { term: '扇出 / 汇聚', desc: '把一个输入分发到多个并行分支，再把所有分支结果汇合成单一输出。' },
      { term: '独立性', desc: '分支之间不共享需要等待的中间状态，这是能否并行的判断标准。' },
      { term: '结果归并', desc: '用投票、加权或专人评审等方式消解分支间的冲突。' }
    ],
    diagram: 'parallel', steps: ['输入', '扇出调度', '分支 A', '分支 B', '汇聚输出'],
    stepDesc: ['任务进入调度器。', '调度器同时启动多个独立分支。', '分支 A 负责检索材料。', '分支 B 负责独立评审。', '按预设规则合并两路结果。'],
    codeTitle: '扇出 / 汇聚示例',
    code: `results = parallel([
    llm(summarize, doc),
    llm(extract_risks, doc),
    retrieve(vector_db, doc)
])

final = merge(results, strategy="vote")
return final`,
    pitfalls: ['把存在依赖的步骤强行并行，结果互相缺失。', '合并阶段没有仲裁规则，冲突结论被随意拼接。'],
    quiz: [
      { q: '判断能否并行的关键标准是什么？', options: ['步骤数量是否超过三个', '分支之间是否存在数据依赖', '模型是否支持长上下文'], answer: 1, explain: '没有依赖才可以同时执行；有依赖的步骤必须串行或使用提示链。' },
      { q: '并行分支给出冲突结论时应该？', options: ['直接拼接所有结论', '按预设的投票或仲裁规则合并', '丢弃所有分支重新生成'], answer: 1, explain: '预先约定合并策略，才能稳定复现结果。' },
      { q: '并行化主要改善的是什么？', options: ['准确性与延迟（在独立任务上）', '模型参数量', '数据存储成本'], answer: 0, explain: '并发缩短总等待时间，多视角也能提升覆盖率与稳健性。' }
    ],
    notebook: 'Chapter_03_Parallelization_(Google_ADK).ipynb'
  },

  {
    id: 4, num: '04', kind: 'chapter', part: 1, title: '反思', en: 'Reflection',
    level: '入门', minutes: 24, tags: ['评审', '迭代', '自我修正'],
    summary: '让智能体对自己的输出做一轮或多轮评审，根据反馈修改，而不是一次成型。',
    idea: [
      '反思引入「生成者—评审者」两个角色。评审者依据明确标准检查事实一致性、约束满足和风格问题，生成问题清单；生成者据此改写。两个角色可以用同一模型的不同提示，也可以用不同模型以避免自我盲区。',
      '反思必须配一个停止条件：问题清单为空、达到最大轮次，或改进幅度低于阈值。否则输出会在两个版本之间来回震荡，既浪费成本又不一定更好。'
    ],
    objectives: ['拆出生成与评审两个角色', '写可操作的评审标准', '设置可靠的停止条件'],
    concepts: [
      { term: '生成者 / 评审者', desc: '把产出与检查分开，评审者只看输出与评分标准，不重复生成过程。' },
      { term: '评分标准', desc: '用可判定的条目替代「写得更好一点」这类模糊要求。' },
      { term: '停止条件', desc: '轮次上限或无新问题即停止，避免无意义的反复改写。' }
    ],
    diagram: 'loop', steps: ['生成草稿', '按标准评审', '问题清单', '修订', '通过输出'],
    stepDesc: ['先产出一个完整草稿。', '评审者对照评分标准逐条检查。', '输出结构化的问题清单。', '生成者针对问题逐项修改。', '无新问题或达到轮次上限时交付。'],
    codeTitle: '反思循环',
    code: `draft = generate(task)

for round in range(max_rounds):
    feedback = critique(draft, rubric)
    if not feedback.issues:
        break
    draft = revise(draft, feedback.issues)

return draft`,
    pitfalls: ['评审标准太笼统，反馈退化成「可以更流畅」。', '缺少停止条件，输出在两版之间来回震荡。'],
    quiz: [
      { q: '反思模式中最关键的设计是？', options: ['把模型换成更大的版本', '明确且可操作的评审标准与停止条件', '无限次重复生成'], answer: 1, explain: '没有可判定的标准，评审就无法落地；没有停止条件，循环就没有终点。' },
      { q: '评审者发现草稿没有问题时应？', options: ['继续再评审十轮', '立即结束循环并输出', '换一个模型重写'], answer: 1, explain: '问题清单为空就是自然的停止信号，继续循环只会增加成本。' },
      { q: '生成者与评审者分离的主要目的是？', options: ['减少 token 消耗', '避免自我确认偏差，引入独立视角', '让代码更短'], answer: 1, explain: '独立角色能更客观地发现问题，用不同模型时效果通常更明显。' }
    ],
    notebook: 'Chapter_04_Reflection_(Iterative_Loop).ipynb'
  },

  {
    id: 5, num: '05', kind: 'chapter', part: 1, title: '工具使用', en: 'Tool Use',
    level: '进阶', minutes: 28, tags: ['函数调用', 'API', '外部能力'],
    summary: '让模型调用外部函数、API 或数据库，把「知道」扩展成「做到」。',
    idea: [
      '工具使用把模型限制在推理与编排，把确定性工作交给外部系统。模型只需要看到工具名称、用途说明和参数 schema，就能在合适时机发出调用请求；执行结果再回填到上下文中继续推理。',
      '工具描述本身就是提示工程：说明什么时候用、参数什么意思、失败如何表达。参数校验与权限边界不能交给模型自觉，必须在执行层强制实施。'
    ],
    objectives: ['编写清晰的工具描述与参数 schema', '实现调用—回填的循环', '在执行层做校验与权限控制'],
    concepts: [
      { term: '工具描述', desc: '告诉模型工具的用途、触发条件和参数含义，直接影响调用准确率。' },
      { term: '参数校验', desc: '在执行前用 schema 检查参数，拒绝越权或格式错误的调用。' },
      { term: '结果回填', desc: '把工具返回值作为新消息加入上下文，让模型继续下一步推理。' }
    ],
    diagram: 'tool', steps: ['任务', '模型推理', '工具调用', '执行结果', '继续生成'],
    stepDesc: ['用户提出需要外部数据的任务。', '模型判断需要工具并生成调用请求。', '执行层校验参数后调用真实函数。', '结构化结果回填到对话上下文。', '模型基于结果生成最终回答。'],
    codeTitle: '工具调用循环',
    code: `tools = [search_web, run_sql, send_email]
messages = [user_task]

while True:
    reply = llm(messages, tools=tools)
    if not reply.tool_call:
        return reply.text
    result = execute_safely(reply.tool_call)
    messages += [reply.tool_call, result]`,
    pitfalls: ['工具描述含糊，模型在相似工具之间误选。', '信任模型返回的参数，跳过执行层校验与权限检查。'],
    quiz: [
      { q: '工具描述在模式中的角色是？', options: ['装饰性文本', '决定模型何时、如何调用工具的关键提示', '只用于日志记录'], answer: 1, explain: '模型依据描述与 schema 选择工具，描述质量直接决定调用准确率。' },
      { q: '参数校验应该放在哪里？', options: ['完全交给模型自觉', '提示词里写一句「请正确填参数」', '执行层用 schema 与权限规则强制检查'], answer: 2, explain: '模型输出不可完全信任，校验与权限必须在执行层落地。' },
      { q: '工具返回结果后应该？', options: ['丢弃结果直接回答', '把结果回填上下文，继续推理循环', '立即结束会话'], answer: 1, explain: '工具结果需要进入上下文，模型才能据此生成或发起下一次调用。' }
    ],
    notebook: 'Chapter_05_Tool_Use_(LangChain).ipynb'
  },

  {
    id: 6, num: '06', kind: 'chapter', part: 1, title: '规划', en: 'Planning',
    level: '进阶', minutes: 30, tags: ['子目标', '依赖图', '重规划'],
    summary: '面对多步目标，先生成计划再逐步执行，并根据执行结果动态调整。',
    idea: [
      '规划把「做什么」和「怎么做」分开。规划器产出有序的子目标与依赖关系，执行器逐个完成，监视器检查偏差。这样每一步都有明确意图，也便于在失败时定位是哪一阶段出了问题。',
      '真实环境中的计划很少一次成型。执行结果会带来新信息，阻塞时需要重规划：保留已完成部分，只重排剩余任务，而不是把整个目标从头推倒。'
    ],
    objectives: ['生成带依赖关系的子目标', '区分规划、执行与监视职责', '实现局部重规划'],
    concepts: [
      { term: '子目标分解', desc: '把最终目标拆成可独立验证的小目标，并记录先后依赖。' },
      { term: '依赖图', desc: '用有向关系表达任务顺序，帮助识别可并行与必须串行的部分。' },
      { term: '动态重规划', desc: '执行受阻时保留已完成成果，只重排剩余任务。' }
    ],
    diagram: 'plan', steps: ['目标', '规划器', '任务队列', '执行与监视', '结果'],
    stepDesc: ['用户给出高层目标与约束。', '规划器生成子目标及依赖顺序。', '任务按依赖进入执行队列。', '执行器逐项完成，监视器检查偏离。', '全部完成后汇总结果。'],
    codeTitle: '带重规划的循环',
    code: `plan = planner(goal, constraints)

for task in plan.remaining():
    outcome = execute(task)
    if outcome.blocked:
        plan = replan(goal, done=plan.completed)
        continue
    plan.mark_done(task, outcome)

return plan.result()`,
    pitfalls: ['计划粒度过粗，单个任务仍然无法执行。', '死守初始计划，忽略环境已经变化的事实。'],
    quiz: [
      { q: '规划与提示链的主要区别是？', options: ['规划完全没有顺序', '规划显式维护目标、依赖并能重排，提示链是固定顺序', '两者完全相同'], answer: 1, explain: '提示链是预设顺序，规划则包含目标状态与动态调整能力。' },
      { q: '某个任务被阻塞时，合理做法是？', options: ['重跑全部任务', '保留已完成部分，只对剩余任务重规划', '忽略阻塞继续下一项'], answer: 1, explain: '局部重规划既保留成果，也避免了不必要的重复开销。' },
      { q: '依赖图有什么用？', options: ['记录任务顺序，识别可并行部分', '替代所有提示', '减少模型调用次数'], answer: 0, explain: '依赖图明确哪些任务可以并发、哪些必须等待，是调度的依据。' }
    ],
    notebook: 'Chapter_06_Planning_(Code_Example).ipynb'
  },

  {
    id: 7, num: '07', kind: 'chapter', part: 1, title: '多智能体', en: 'Multi-Agent',
    level: '进阶', minutes: 32, tags: ['角色', '协作', '共享状态'],
    summary: '让多个具有不同角色与工具的智能体协作，通过分工完成单个智能体难以覆盖的任务。',
    idea: [
      '多智能体的收益来自「角色隔离」：研究员只检索，写作者只组织语言，评审者只挑错。每个角色的上下文更短、提示更聚焦，也更容易单独替换和评测。',
      '代价是通信开销与冲突消解。需要一个共享事实源（如任务板）记录当前进展和结论，否则各智能体会基于不同假设行动，协作退化为互相重复。'
    ],
    objectives: ['按职责而非人数划分角色', '设计共享状态与通信协议', '处理角色间的结论冲突'],
    concepts: [
      { term: '角色隔离', desc: '每个智能体有明确的职责边界与工具集，避免重复劳动。' },
      { term: '共享任务板', desc: '集中记录目标、进展与结论，作为唯一事实来源。' },
      { term: '协商与冲突', desc: '当角色结论不一致时，通过规则或仲裁角色收敛。' }
    ],
    diagram: 'multi', steps: ['共同目标', '研究员', '写作者', '评审者', '共享任务板'],
    stepDesc: ['团队接收同一个目标。', '研究员负责检索与证据收集。', '写作者基于证据组织输出。', '评审者检查质量并反馈。', '所有结论写入共享任务板。'],
    codeTitle: '角色协作循环',
    code: `board = SharedBoard(goal)
team = [Researcher(), Writer(), Reviewer()]

while not board.done:
    for agent in team:
        message = agent.step(board)
        board.post(role=agent.role, content=message)

return board.final_output()`,
    pitfalls: ['角色职责重叠，多个智能体做同一件事。', '没有共享事实源，各自持有不同版本的上下文。'],
    quiz: [
      { q: '划分多智能体角色的正确依据是？', options: ['角色越多越好', '按职责与工具集划分，边界清晰', '按模型参数量划分'], answer: 1, explain: '职责隔离才能减少重复并让每个角色可被独立优化。' },
      { q: '共享任务板的主要作用是？', options: ['存储模型权重', '作为唯一事实来源，同步进展与结论', '替代提示词'], answer: 1, explain: '共享状态让不同角色基于同一份事实工作。' },
      { q: '多智能体的典型代价是？', options: ['代码行数一定更少', '通信开销与冲突消解成本', '完全不需要评估'], answer: 1, explain: '协作带来额外消息往返和结论冲突，需要显式治理。' }
    ],
    notebook: 'Chapter_07_Multi_Agent_(ADK_Gemini_Coordinator).ipynb'
  },

  {
    id: 8, num: '08', kind: 'chapter', part: 2, title: '记忆管理', en: 'Memory Management',
    level: '进阶', minutes: 26, tags: ['短期记忆', '长期记忆', '状态'],
    summary: '为智能体设计短期上下文与长期存储的边界，让重要的状态跨会话保留，让噪声留在当下。',
    idea: [
      '模型上下文窗口有限且昂贵，不能把所有历史都塞进去。记忆管理把信息分成工作记忆（当前任务的上下文）与长期记忆（可检索的事实、偏好与经验），并定义二者之间的读写规则。',
      '写入要有筛选：只保存可复用且经过确认的内容；读取要按相关性与时效排序。记忆一旦被污染，错误会长期影响后续会话，因此要保留来源与更新时间以便审计。'
    ],
    objectives: ['区分工作记忆与长期记忆', '设计写入筛选与读取排序规则', '为记忆保留来源与时效信息'],
    concepts: [
      { term: '工作记忆', desc: '当前对话与任务所需的即时上下文，随会话结束而消失。' },
      { term: '长期记忆', desc: '持久化到外部存储的事实与偏好，通过检索按需加载。' },
      { term: '记忆写入策略', desc: '决定什么值得保存、何时更新、何时过期，防止噪声积累。' }
    ],
    diagram: 'memory', steps: ['当前任务', '工作记忆', '写入筛选', '长期记忆', '按需检索'],
    stepDesc: ['任务在上下文中启动。', '工作记忆保存当前步骤与临时结果。', '筛选器判断哪些信息值得长期保存。', '确认后的事实写入长期存储。', '后续任务按相关性检索回来。'],
    codeTitle: '记忆读写循环',
    code: `context = load_recent_turns(session)
facts = memory.search(query=task, top_k=5)

context += [f"[记忆] {f.text}" for f in facts]
answer = llm(task, context=context)

for candidate in extract_facts(answer):
    if candidate.confirmed:
        memory.upsert(candidate, source=session.id)`,
    pitfalls: ['把整段对话原样存入长期记忆，噪声迅速淹没有用信息。', '不记录来源和时间，无法判断记忆是否过期。'],
    quiz: [
      { q: '工作记忆与长期记忆的主要区别是？', options: ['前者更长', '前者随会话结束，后者持久化并可检索', '两者完全相同'], answer: 1, explain: '工作记忆服务于当前任务；长期记忆跨会话保存并按需检索。' },
      { q: '写入长期记忆前最应该做什么？', options: ['全部原样保存', '筛选、确认并标注来源', '只保存模型的最终答案'], answer: 1, explain: '筛选与来源标注能防止噪声与错误被长期固化。' },
      { q: '读取记忆时应该依据什么？', options: ['随机取几条', '相关性与时效性排序', '只取最早写入的'], answer: 1, explain: '相关性决定有用程度，时效性避免使用过期事实。' }
    ],
    notebook: 'Chapter_08_Memory_(LangChain_LangGraph).ipynb'
  },

  {
    id: 9, num: '09', kind: 'chapter', part: 2, title: '学习与适应', en: 'Learning and Adaptation',
    level: '进阶', minutes: 27, tags: ['反馈', '适应', '策略更新'],
    summary: '让智能体根据反馈与历史结果更新自己的策略，而不是每次都从零开始。',
    idea: [
      '学习与适应把反馈闭环接进系统：执行结果被评估，评估结果转化为可复用的经验（成功的提示模板、失败的模式、偏好的表达方式），再影响下一次决策。',
      '这里的「学习」通常不是修改模型权重，而是更新外部策略：few-shot 示例、规则集、检索索引或提示模板。明确学习载体，才能评估它是否真的带来了改进。'
    ],
    objectives: ['把执行结果转成可复用经验', '设计不修改权重的学习载体', '用对照评估验证改进有效'],
    concepts: [
      { term: '反馈闭环', desc: '执行 → 评估 → 经验更新 → 再次执行，形成持续改进回路。' },
      { term: '策略载体', desc: '经验存于示例库、规则或索引中，而非模型权重。' },
      { term: '退化防护', desc: '保留基线版本，防止错误经验让表现逐轮变差。' }
    ],
    diagram: 'loop', steps: ['执行任务', '评估结果', '提炼经验', '更新策略', '再次执行'],
    stepDesc: ['按当前策略完成任务。', '对结果打分并记录失败模式。', '把成功与失败提炼成可复用条目。', '更新示例库或规则集。', '用新策略重新执行并对比。'],
    codeTitle: '经验更新循环',
    code: `policy = load_policy()

for task in stream:
    result = execute(task, policy)
    score = evaluate(task, result)
    lesson = distill(task, result, score)
    policy = policy.update(lesson)
    if score < baseline - threshold:
        policy = policy.rollback()`,
    pitfalls: ['把单次偶然成功当成通用经验，污染策略库。', '没有基线对照，无法判断「学习」是否真的有效。'],
    quiz: [
      { q: '这里的「学习」通常指什么？', options: ['重新训练基础模型', '更新示例、规则或索引等外部策略', '增加参数量'], answer: 1, explain: '工程上更常见的是更新外部策略载体，成本低且可回滚。' },
      { q: '为什么需要保留基线版本？', options: ['为了节省存储', '防止错误经验导致表现退化并可回滚', '为了增加代码复杂度'], answer: 1, explain: '反馈闭环可能放大错误，基线提供对照与安全回退点。' },
      { q: '反馈闭环中「提炼经验」的作用是？', options: ['把原始日志转成可复用条目', '删除所有历史', '只保留最终答案'], answer: 0, explain: '经验必须结构化、可检索，才能真正影响下一次决策。' }
    ],
    notebook: 'Chapter_09_Adaptation_(OpenEvolve).ipynb'
  },

  {
    id: 10, num: '10', kind: 'chapter', part: 2, title: '模型上下文协议', en: 'Model Context Protocol (MCP)',
    level: '进阶', minutes: 29, tags: ['标准化', '接口', '工具生态'],
    summary: '用统一的协议把模型连接到外部工具与数据源，让集成从「一对一适配」变成「即插即用」。',
    idea: [
      '没有标准协议时，每个应用都要为每个工具写一遍适配层，成本随两者数量相乘增长。MCP 把关系变成相加：工具方实现一次服务端，应用方实现一次客户端，双方通过统一消息格式通信。',
      '协议本身只解决「怎么连」，不解决「该不该连」。权限边界、数据脱敏与调用审批仍需应用层定义，否则标准化会把风险也一起标准化。'
    ],
    objectives: ['理解主机 / 客户端 / 服务端的职责', '区分协议标准化与权限治理', '评估工具接入的复用价值'],
    concepts: [
      { term: '主机 / 客户端', desc: '应用侧发起请求并维护会话，把模型需求转成标准调用。' },
      { term: '服务端', desc: '工具或数据源侧暴露能力清单，按协议返回结果。' },
      { term: '能力协商', desc: '连接时先交换支持的工具与资源列表，再决定可用操作。' }
    ],
    diagram: 'mcp', steps: ['模型主机', '客户端', '标准协议', '服务端', '工具与数据'],
    stepDesc: ['应用主机产生工具需求。', '客户端把需求封装成标准消息。', '协议层统一传输与能力协商。', '服务端解析请求并调用真实能力。', '结构化结果沿原路返回。'],
    codeTitle: '标准接入的抽象形态',
    code: `client = MCPClient(server_endpoint)
capabilities = client.list_tools()

selected = llm.select_tool(task, capabilities)
result = client.call(
    name=selected.name,
    args=validate(selected.args, selected.schema)
)
return result.content`,
    pitfalls: ['认为标准化协议等于安全，忽略权限与脱敏。', '把所有工具都暴露给模型，选择空间过大导致误调用。'],
    quiz: [
      { q: 'MCP 主要解决什么问题？', options: ['模型推理速度', '工具与数据源接入的标准化', '模型训练成本'], answer: 1, explain: '协议统一集成方式，把乘法级的适配工作降到加法级。' },
      { q: '协议标准化之后，还需要应用层负责什么？', options: ['什么都不用做', '权限边界、脱敏与调用审批', '重新训练模型'], answer: 1, explain: '协议解决连接格式，安全治理仍由应用定义。' },
      { q: '能力协商的目的是？', options: ['让双方知道可用的工具与资源', '加速模型生成', '减少网络请求数量'], answer: 0, explain: '先交换能力清单，模型才知道有哪些工具可以选择。' }
    ],
    notebook: 'Chapter_10_MCP_(ADK_FastMCP_Server).ipynb'
  },

  {
    id: 11, num: '11', kind: 'chapter', part: 2, title: '目标设定与监控', en: 'Goal Setting and Monitoring',
    level: '进阶', minutes: 25, tags: ['目标', '指标', '偏差检测'],
    summary: '把模糊意图转成可衡量的目标，并在执行中持续检查偏差，让智能体知道什么时候该调整方向。',
    idea: [
      '「帮我写好一点」无法监控，「在 800 字内覆盖三点并引用来源」可以。目标设定把意图转成可观测指标与约束；监控则在每轮执行后对照这些指标，判断是否达标或偏离。',
      '监控不是额外写一段总结，而是把检查结果反馈进控制流：达标则结束，偏差则触发调整，长期无进展则升级给人工。'
    ],
    objectives: ['把意图改写为可衡量目标', '定义监控指标与触发阈值', '让监控结果驱动控制流'],
    concepts: [
      { term: '可衡量目标', desc: '包含明确输出形式、约束条件与验收标准的目标描述。' },
      { term: '偏差检测', desc: '定期对照指标判断当前进展是否偏离目标。' },
      { term: '升级机制', desc: '连续无进展时转交人工或改变策略。' }
    ],
    diagram: 'goal', steps: ['模糊意图', '目标定义', '执行', '指标监控', '达标或调整'],
    stepDesc: ['用户给出高层意图。', '系统改写成带验收标准的目标。', '智能体按目标执行任务。', '监控器对照指标评分。', '达标则结束，否则调整或升级。'],
    codeTitle: '目标监控循环',
    code: `goal = specify(intent, acceptance=["<=800字", "引用>=2处来源"])

while True:
    output = execute_step(goal)
    metrics = monitor(output, goal)
    if metrics.passed:
        return output
    if metrics.stalled_rounds >= 3:
        return escalate(goal, metrics)
    goal = adjust(goal, metrics)`,
    pitfalls: ['目标写成口号，没有可验证的验收条件。', '监控只生成报告，却不改变后续行为。'],
    quiz: [
      { q: '下面哪个目标最便于监控？', options: ['「写得更好」', '「800 字内覆盖三点并引用两处来源」', '「尽力而为」'], answer: 1, explain: '可衡量、可验证的条件才能被自动检查。' },
      { q: '监控发现连续三轮无进展时应该？', options: ['无限继续同一策略', '升级给人工或切换策略', '直接返回空结果'], answer: 1, explain: '停滞需要外部介入或策略改变，而不是重复无效动作。' },
      { q: '监控结果应该如何影响系统？', options: ['只写入日志', '反馈进控制流，决定结束、调整或升级', '删除目标'], answer: 1, explain: '监控必须闭合回路才有实际价值。' }
    ],
    notebook: 'Chapter_11_Goal_Setting_(Iteration).ipynb'
  },

  {
    id: 12, num: '12', kind: 'chapter', part: 3, title: '异常处理与恢复', en: 'Exception Handling and Recovery',
    level: '生产', minutes: 26, tags: ['容错', '重试', '回退'],
    summary: '为工具失败、超时和格式错误预先设计恢复路径，让系统在异常中仍能交付可用结果。',
    idea: [
      '生产环境里的失败是常态：API 限流、网络超时、模型返回非法 JSON、工具结果与预期不符。异常处理模式要求为每类失败预设策略——重试、降级、切换备用工具或转人工，而不是把异常直接抛给用户。',
      '恢复策略要有边界：重试需指数退避与次数上限，降级要说明能力损失，人工接手要带上下文摘要。没有边界的「自动恢复」会把小故障放大成风暴。'
    ],
    objectives: ['枚举常见失败类型', '为每类失败匹配恢复策略', '设置重试上限与降级说明'],
    concepts: [
      { term: '失败分类', desc: '区分瞬时错误、输入错误、能力缺失与不可恢复故障。' },
      { term: '指数退避', desc: '重试间隔逐步拉长，避免对故障服务持续施压。' },
      { term: '优雅降级', desc: '在能力受限时返回部分有用结果，并明确说明限制。' }
    ],
    diagram: 'recover', steps: ['执行', '异常检测', '分类', '重试或降级', '恢复结果'],
    stepDesc: ['正常执行任务。', '检测到超时、格式错误等异常。', '按错误类型选择恢复策略。', '有限重试或切换到备用路径。', '交付结果并说明降级情况。'],
    codeTitle: '带退避的恢复包装',
    code: `def resilient_call(fn, *, max_retries=3):
    for attempt in range(max_retries):
        try:
            return validate(fn())
        except TransientError:
            sleep(backoff(attempt))
        except SchemaError:
            return repair_or_fallback()
    return degrade(explanation="工具暂时不可用")`,
    pitfalls: ['所有错误都用同一种重试策略。', '降级后不告知用户，导致部分结果被误认为完整结果。'],
    quiz: [
      { q: '重试策略中「指数退避」的作用是？', options: ['让重试更快', '逐步拉长间隔，避免压垮故障服务', '增加成功概率但不影响服务'], answer: 1, explain: '退避给服务恢复时间，是生产系统常见的保护手段。' },
      { q: '优雅降级时应该？', options: ['静默返回空值', '返回部分结果并说明限制', '假装成功'], answer: 1, explain: '透明说明能力损失，才能让用户正确使用结果。' },
      { q: '下面哪项属于「不可恢复故障」？', options: ['短暂网络超时', '限流 429', '所需工具从未接入系统'], answer: 2, explain: '能力缺失无法通过重试解决，需要改用其他工具或转人工。' }
    ],
    notebook: 'Chapter_12_Exception_Handling_(Fallback).ipynb'
  },

  {
    id: 13, num: '13', kind: 'chapter', part: 3, title: '人在回路', en: 'Human-in-the-Loop',
    level: '生产', minutes: 24, tags: ['审批', '人工介入', '风险'],
    summary: '在高风险或高不确定的节点引入人工确认，让自动化速度与人类判断各司其职。',
    idea: [
      '并非所有决策都适合自动完成。删除数据、发送对外消息、大额操作或法律相关判断，应该在执行前暂停并请求确认。人在回路模式定义了「何时暂停、展示什么、如何继续」。',
      '好的暂停点既要足够早（错误尚未造成损失），又要足够晚（已有足够信息供人判断）。请求中应包含关键上下文、建议动作和风险提示，避免让人盲签。'
    ],
    objectives: ['识别需要人工确认的节点', '设计清晰的审批请求内容', '定义审批后的恢复与拒绝路径'],
    concepts: [
      { term: '审批门', desc: '执行前强制等待人工确认的控制点。' },
      { term: '上下文摘要', desc: '给审批人的关键信息，帮助其在短时间内做出判断。' },
      { term: '拒绝处理', desc: '人工否决后如何回退、改写或终止任务。' }
    ],
    diagram: 'hitl', steps: ['智能体提案', '风险评估', '暂停等待', '人工审批', '执行或回退'],
    stepDesc: ['智能体生成待执行动作。', '风险评估判断是否越过阈值。', '越阈值时暂停并生成审批请求。', '人工查看摘要并批准或否决。', '批准后执行，否决则回退或改写。'],
    codeTitle: '审批门示例',
    code: `proposal = agent.propose(task)

if risk_score(proposal) >= THRESHOLD:
    decision = request_approval(
        summary=proposal.summary,
        risks=proposal.risks
    )
    if not decision.approved:
        return revise_or_abort(proposal, decision.note)

return execute(proposal)`,
    pitfalls: ['审批请求缺少上下文，让人只能盲目点「同意」。', '所有操作都要求审批，人工成为瓶颈。'],
    quiz: [
      { q: '选择审批节点的核心依据是？', options: ['操作是否足够快', '错误后果与不确定性是否超过阈值', '代码行数多少'], answer: 1, explain: '风险与不确定性决定是否需要人类判断。' },
      { q: '审批请求应包含什么？', options: ['只有「是否继续」四个字', '关键上下文、建议动作与风险提示', '完整模型权重'], answer: 1, explain: '信息充分，审批才有意义。' },
      { q: '人工否决后系统应？', options: ['照原计划执行', '回退、改写或终止任务', '反复弹出同一请求'], answer: 1, explain: '否决需要闭合的处理路径，而不是被忽略。' }
    ],
    notebook: 'Chapter_13_Human_in_the_Loop_(Customer_Support).ipynb'
  },

  {
    id: 14, num: '14', kind: 'chapter', part: 3, title: '知识检索（RAG）', en: 'Knowledge Retrieval (RAG)',
    level: '生产', minutes: 30, tags: ['检索', '证据', '引用'],
    summary: '先从外部知识库找出相关证据，再把证据交给模型生成答案，让回答有据可查。',
    idea: [
      '模型参数里的知识有截止时间，也无法覆盖私有资料。RAG 把知识外置：文档被切块、索引，提问时先检索相关片段，再把片段与问题一起交给模型，要求基于证据作答并标注来源。',
      '检索质量决定答案上限。切块策略、嵌入模型、重排序与引用校验都属于系统设计的一部分；如果检索没找到证据，正确做法是说明不知道，而不是让模型凭印象补全。'
    ],
    objectives: ['设计文档切块与索引策略', '把检索证据注入生成上下文', '实现来源引用与「不知道」策略'],
    concepts: [
      { term: '切块与索引', desc: '把长文档切成语义完整的片段并建立向量索引。' },
      { term: '重排序', desc: '对初筛结果按与问题的相关性再次排序，提升证据质量。' },
      { term: '引用校验', desc: '检查答案中的主张是否能在检索片段中找到依据。' }
    ],
    diagram: 'rag', steps: ['用户问题', '检索', '证据片段', '增强生成', '带引用答案'],
    stepDesc: ['用户提出问题。', '把问题转成查询并检索知识库。', '选出最相关的证据片段。', '把证据与问题一起交给模型生成。', '输出带来源标注的答案。'],
    codeTitle: '检索增强生成流程',
    code: `chunks = index.search(query=question, top_k=8)
evidence = rerank(question, chunks)[:3]

if not relevant(evidence, question):
    return "未在资料中找到依据"

answer = llm(question, context=evidence, cite=True)
return verify_citations(answer, evidence)`,
    pitfalls: ['检索不到证据仍让模型自由发挥，产生幻觉。', '切块太大或太小，导致语义被割裂或噪声过多。'],
    quiz: [
      { q: 'RAG 中检索质量与答案质量的关系是？', options: ['完全无关', '检索质量决定答案上限', '模型越大检索越不重要'], answer: 1, explain: '生成只能基于拿到的证据，检索失败无法靠生成弥补。' },
      { q: '检索结果不相关时应该？', options: ['让模型凭常识补全', '说明未找到依据', '随便引用一段'], answer: 1, explain: '诚实表达不知道，是 RAG 系统可信的前提。' },
      { q: '重排序的主要作用是？', options: ['减少文档数量', '提升证据与问题的相关性排序', '替代向量索引'], answer: 1, explain: '重排序在初筛基础上进一步挑出真正有用的片段。' }
    ],
    notebook: 'Chapter_14_Knowledge_Retrieval_(RAG_LangChain).ipynb'
  },

  {
    id: 15, num: '15', kind: 'chapter', part: 4, title: '智能体间通信', en: 'Inter-Agent Communication (A2A)',
    level: '企业', minutes: 28, tags: ['协议', '协作', '互操作'],
    summary: '用统一的消息与任务格式让不同来源、不同框架的智能体互相发现、委派任务并返回结果。',
    idea: [
      '当智能体来自不同团队或不同框架时，内部方法调用无法直接互通。A2A 把交互抽象为标准化的「能力声明 + 任务消息 + 状态回传」，让智能体像服务一样被发现与调用。',
      '与多智能体模式相比，A2A 的关注点在边界：身份、认证、任务生命周期与结果格式。跨组织协作时，这些治理问题比提示措辞更决定系统能否可靠运行。'
    ],
    objectives: ['理解能力声明与任务生命周期', '区分内部协作与跨边界通信', '设计可追踪的消息格式'],
    concepts: [
      { term: '能力声明', desc: '智能体对外公布自己能做什么、需要什么输入与权限。' },
      { term: '任务生命周期', desc: '任务从创建、执行到完成或取消的状态流转。' },
      { term: '互操作', desc: '不同实现之间依靠协议而非私有接口协同。' }
    ],
    diagram: 'a2a', steps: ['智能体 A', '能力发现', '任务委派', '智能体 B', '结果回传'],
    stepDesc: ['发起方明确需要的能力。', '通过目录发现合适的远程智能体。', '按标准格式提交任务消息。', '接收方执行并更新状态。', '结构化结果回传发起方。'],
    codeTitle: '跨边界任务委派',
    code: `peer = directory.find(capability="sql_analysis")
task = Task(
    goal="分析上季度流失原因",
    input=evidence,
    callback=agent_a.endpoint
)

handle = peer.submit(task, auth=token)
return handle.await_result(timeout=120)`,
    pitfalls: ['只统一消息格式，忽略认证与权限边界。', '任务状态不持久化，超时后无法恢复上下文。'],
    quiz: [
      { q: 'A2A 与单应用内多智能体的主要区别在于？', options: ['前者更关注跨边界的协议与治理', '前者不使用消息', '后者不能使用工具'], answer: 0, explain: '跨边界场景需要身份、认证和统一任务格式。' },
      { q: '能力声明的作用是？', options: ['让其他智能体发现自己并知道如何请求', '提高模型推理速度', '替代认证'], answer: 0, explain: '能力声明是服务发现与任务路由的基础。' },
      { q: '任务状态持久化的意义是？', options: ['便于超时恢复与审计', '增加代码量', '减少网络延迟'], answer: 0, explain: '跨系统协作必然面对中断，状态可恢复才能可靠。' }
    ],
    notebook: 'Chapter_15_Inter_Agent_(A2A).ipynb'
  },

  {
    id: 16, num: '16', kind: 'chapter', part: 4, title: '资源感知优化', en: 'Resource-Aware Optimization',
    level: '企业', minutes: 27, tags: ['成本', '延迟', '预算'],
    summary: '在质量、延迟和成本之间做有意识的取舍，把有限的计算预算用在最关键的环节。',
    idea: [
      '不是每个环节都需要最强的模型。分类可以用小模型，初稿用便宜模型，只有关键评审才调用高价模型。资源感知优化要求先测量各环节的消耗与贡献，再决定在哪里花钱。',
      '预算应当是运行时约束，而非事后统计：设置 token、时间与调用次数的上限，超限后自动切换到轻量策略或返回部分结果，避免一条失控的循环耗尽资源。'
    ],
    objectives: ['测量各环节的消耗与质量贡献', '按任务价值分配模型与工具', '设置运行时预算与降级规则'],
    concepts: [
      { term: '模型分级', desc: '按任务难度选择不同成本与能力的模型。' },
      { term: '预算约束', desc: '在运行时限制 token、时间与调用次数。' },
      { term: '缓存与复用', desc: '缓存重复查询结果，减少不必要的调用。' }
    ],
    diagram: 'resource', steps: ['任务入口', '预算评估', '模型分级', '执行', '成本核算'],
    stepDesc: ['任务进入系统。', '评估可用预算与优先级。', '按难度分配合适模型。', '在预算内执行任务。', '核算消耗并更新策略。'],
    codeTitle: '预算感知调度',
    code: `budget = Budget(tokens=8000, calls=12, seconds=30)

model = "small" if task.complexity < 0.4 else "large"
if budget.remaining.tokens < 1000:
    model = "small"
    task = task.simplify()

result = llm(task, model=model, budget=budget)
budget.consume(result.usage)`,
    pitfalls: ['只在月底统计成本，运行时没有约束。', '所有步骤都用最强模型，简单任务成本失控。'],
    quiz: [
      { q: '资源感知优化的第一步应该是？', options: ['直接换最便宜的模型', '测量各环节的消耗与质量贡献', '禁用所有日志'], answer: 1, explain: '没有测量就无法判断哪里值得花钱、哪里该省。' },
      { q: '运行时预算的主要作用是？', options: ['写报告好看', '防止失控循环消耗资源并触发降级', '替代评估'], answer: 1, explain: '预算是保护机制，超限后应有明确的降级路径。' },
      { q: '模型分级策略的核心思想是？', options: ['只用大模型', '按任务难度匹配模型能力', '随机选择模型'], answer: 1, explain: '把昂贵资源留给真正需要的环节。' }
    ],
    notebook: 'Chapter_16_Resource_Optimization_(Code_Snippets).ipynb'
  },

  {
    id: 17, num: '17', kind: 'chapter', part: 4, title: '推理技术', en: 'Reasoning Techniques',
    level: '企业', minutes: 32, tags: ['思维链', '分解', '验证'],
    summary: '通过显式中间推理、问题分解与自我验证，提高复杂任务上的决策质量。',
    idea: [
      '面对多步数学、因果判断或规划问题，直接给答案容易跳步。显式推理让模型把中间判断写出来，导出可检查的依据；分解则把大问题切成可解的小问题，降低单步难度。',
      '推理越长不等于越对。有效的做法是让推理可被验证：每一步都有依据，关键结论能回溯到输入或工具结果，并用独立检查确认最终答案。'
    ],
    objectives: ['使用显式中间步骤降低跳步', '把复杂问题分解为可解子问题', '为推理结论加入验证环节'],
    concepts: [
      { term: '显式推理', desc: '要求模型写出中间判断，使过程可检查、可回溯。' },
      { term: '问题分解', desc: '把复杂问题拆成若干独立可解的小问题。' },
      { term: '自我验证', desc: '用独立提示或工具复核结论，减少推理错误。' }
    ],
    diagram: 'reason', steps: ['问题', '分解', '逐步推理', '验证', '结论'],
    stepDesc: ['接收复杂问题。', '拆成若干可解子问题。', '逐子问题写出推理过程。', '用独立检查验证关键结论。', '汇总并给出最终答案。'],
    codeTitle: '推理与验证分离',
    code: `subquestions = decompose(problem)

solutions = [reason(q) for q in subquestions]
for solution in solutions:
    check = verify(solution, evidence=retrieve(solution))
    if not check.ok:
        solution = reason(solution.critique)

return synthesize(solutions)`,
    pitfalls: ['把「更长的推理」等同于「更好的答案」。', '推理过程没有可验证依据，错误被长文本掩盖。'],
    quiz: [
      { q: '显式推理的主要价值是？', options: ['让回答更长', '让中间判断可检查、减少跳步', '降低token消耗'], answer: 1, explain: '可检查的中间步骤是质量提升的来源。' },
      { q: '验证环节应该做什么？', options: ['重复同一段推理', '用独立依据复核关键结论', '删除所有中间步骤'], answer: 1, explain: '独立视角才能发现原推理中的错误。' },
      { q: '问题分解适用于什么情况？', options: ['所有问题都必须分解', '复杂且可拆成相对独立子问题的任务', '只有简单问题'], answer: 1, explain: '分解有收益也有开销，适合真正复杂的任务。' }
    ],
    notebook: 'Chapter_17_Reasoning_(CoT_Prompt).ipynb'
  },

  {
    id: 18, num: '18', kind: 'chapter', part: 4, title: '护栏与安全模式', en: 'Guardrails / Safety Patterns',
    level: '企业', minutes: 28, tags: ['安全', '校验', '风险控制'],
    summary: '在输入和输出两端设置检查点，让系统在模型犯错或遭受攻击时仍能守住边界。',
    idea: [
      '护栏是围绕模型行为的确定性约束：输入侧检测提示注入与敏感信息，输出侧检查格式、事实依据与违规内容，动作侧限制可执行操作的范围。模型本身不可靠，护栏提供外部保障。',
      '好的护栏要平衡拦截率与误报率。过严会让正常请求被拒，过松则形同虚设。应记录被拦截的案例，定期复盘规则，并用红队测试验证边界。'
    ],
    objectives: ['识别输入、输出与动作三类护栏', '平衡拦截率与误报率', '用测试集持续验证规则'],
    concepts: [
      { term: '输入护栏', desc: '在进入模型前检测注入、越权请求与敏感数据。' },
      { term: '输出护栏', desc: '对生成内容做格式、安全与依据检查。' },
      { term: '动作护栏', desc: '限制工具调用的参数范围与副作用。' }
    ],
    diagram: 'guard', steps: ['输入', '输入检查', '模型生成', '输出检查', '安全交付'],
    stepDesc: ['用户请求进入系统。', '输入检查拦截注入与敏感内容。', '模型在受控上下文中生成。', '输出检查验证格式与依据。', '通过后交付，否则改写或拒绝。'],
    codeTitle: '双层护栏',
    code: `clean_input = input_guardrail(user_text)
if clean_input.blocked:
    return safe_refusal(clean_input.reason)

draft = model(clean_input.text)
checked = output_guardrail(draft, require_citations=True)
if checked.violations:
    return revise_or_refuse(checked.violations)

return checked.text`,
    pitfalls: ['只在输出端检查，忽略提示注入从输入端进入。', '规则从不更新，误报率逐渐升高。'],
    quiz: [
      { q: '提示注入属于哪一侧的护栏问题？', options: ['输出侧', '输入侧', '日志侧'], answer: 1, explain: '注入通过输入内容影响模型，需在进入模型前检测。' },
      { q: '护栏设计的主要矛盾是？', options: ['速度与存储', '拦截率与误报率', '模型大小与参数量'], answer: 1, explain: '过严误伤正常请求，过松失效，需要持续调优。' },
      { q: '动作护栏的作用是？', options: ['限制工具调用的范围与副作用', '美化输出格式', '替代输出检查'], answer: 0, explain: '即使文本安全，执行动作本身也必须受控。' }
    ],
    notebook: 'Chapter_18_Guardrails_(Practical_Examples).ipynb'
  },

  {
    id: 19, num: '19', kind: 'chapter', part: 4, title: '评估与监控', en: 'Evaluation and Monitoring',
    level: '企业', minutes: 30, tags: ['指标', '回归测试', '可观测性'],
    summary: '用可重复的测试集和在线指标衡量智能体表现，让改进可以被验证、退化可以被发现。',
    idea: [
      '凭感觉判断「这次提示改好了」不可靠。评估模式要求建立固定测试集、明确评分标准与基线版本，任何改动都跑同样的用例，比较质量、成本与延迟的变化。',
      '线上还需要监控：真实请求的分布、失败率、工具调用成功率与用户反馈。离线测试发现已知问题，在线监控发现未知问题，两者缺一不可。'
    ],
    objectives: ['建立可重复的评测集与基线', '同时评估质量、成本与延迟', '设计线上监控与告警'],
    concepts: [
      { term: '回归测试集', desc: '固定输入与期望标准，用于比较每次改动的影响。' },
      { term: '多维指标', desc: '质量、延迟、成本与安全性一起看，避免单点优化。' },
      { term: '可观测性', desc: '记录关键决策与工具调用，便于事后定位问题。' }
    ],
    diagram: 'eval', steps: ['评测集', '运行智能体', '打分', '对比基线', '发布决策'],
    stepDesc: ['准备固定测试用例。', '用同一版本配置运行系统。', '按评分标准自动或人工打分。', '与基线版本对比差异。', '达标才允许发布。'],
    codeTitle: '回归评测循环',
    code: `cases = load_eval_set()
baseline = load_baseline_scores()

scores = [evaluate(agent.run(c.input), c.rubric) for c in cases]
delta = compare(scores, baseline)

if delta.quality < -0.02 or delta.cost > 0.1:
    block_release(delta)
return report(delta)`,
    pitfalls: ['只评估答案「看起来对不对」，忽略成本与延迟。', '测试集随提示一起改，失去比较意义。'],
    quiz: [
      { q: '为什么评估需要固定测试集？', options: ['为了减少计算量', '让不同版本在相同条件下可比', '为了替代监控'], answer: 1, explain: '输入变化会让结果失去可比性，固定集是回归评估的基础。' },
      { q: '评估时应同时关注哪些维度？', options: ['只看准确率', '质量、成本、延迟与安全', '只看速度'], answer: 1, explain: '单点优化可能把成本或延迟推高到不可接受。' },
      { q: '线上监控主要弥补什么？', options: ['离线测试无法覆盖的真实分布与未知问题', '代码风格问题', '模型参数问题'], answer: 0, explain: '真实流量会暴露测试集没有预想到的情况。' }
    ],
    notebook: 'Chapter_19_Evaluation_(LLM_as_Judge).ipynb'
  },

  {
    id: 20, num: '20', kind: 'chapter', part: 4, title: '优先级排序', en: 'Prioritization',
    level: '企业', minutes: 24, tags: ['队列', '调度', '紧迫度'],
    summary: '当任务与资源都不无限时，用明确的规则决定先做什么，让高价值工作不被长队列淹没。',
    idea: [
      '智能体面对多个待办时，先进先出并不总是合理。优先级排序把价值、紧迫度、依赖与风险合成为可计算的分数，决定下一个处理对象，并在新任务插入时重新排序。',
      '排序规则必须可解释：为什么这个任务先做、哪个任务被推迟。否则用户无法信任调度结果，也无法在紧急情况下手动干预。'
    ],
    objectives: ['设计可解释的优先级评分', '处理依赖与抢占关系', '支持人工覆盖与紧急插队'],
    concepts: [
      { term: '优先级评分', desc: '综合价值、紧迫度、风险与依赖得到可比较的分数。' },
      { term: '抢占', desc: '高优先级任务到达时暂停当前工作并切换。' },
      { term: '饥饿防护', desc: '避免低优先级任务永远得不到执行。' }
    ],
    diagram: 'priority', steps: ['任务流入', '评分', '优先队列', '执行', '动态调整'],
    stepDesc: ['新任务进入系统。', '按规则计算优先级分数。', '按分数插入队列合适位置。', '取出最高优先级任务执行。', '环境变化时重新评分与调整。'],
    codeTitle: '优先级评分函数',
    code: `def score(task):
    return (task.value * 0.4
            + task.urgency * 0.3
            + task.risk * 0.2
            - task.age_penalty * 0.1)

queue.push(task, key=score(task))
if task.is_critical:
    queue.preempt(current=task)`

,
    pitfalls: ['低优先级任务长期饥饿，无人发现。', '评分规则不可解释，用户无法干预调度。'],
    quiz: [
      { q: '优先级评分应该具备什么性质？', options: ['越复杂越好', '可解释、可比较、可调整', '完全随机'], answer: 1, explain: '可解释性让人工干预与规则调优成为可能。' },
      { q: '「饥饿防护」解决什么问题？', options: ['任务执行太快', '低优先级任务永远排不上', '评分太高'], answer: 1, explain: '随等待时间提升权重，避免长期被高优先级挤占。' },
      { q: '抢占机制适用于？', options: ['任何新任务', '确实紧急且高价值的任务', '只有低优先级任务'], answer: 1, explain: '滥用抢占会破坏正在执行的任务，必须有严格条件。' }
    ],
    notebook: 'Chapter_20_Prioritization_(SuperSimplePM).ipynb'
  },

  {
    id: 21, num: '21', kind: 'chapter', part: 4, title: '探索与发现', en: 'Exploration and Discovery',
    level: '企业', minutes: 29, tags: ['自主', '试错', '发现'],
    summary: '让智能体在不确定空间中主动尝试、评估结果并保留发现，而不是只按既定路线执行。',
    idea: [
      '当目标明确但路径未知时，需要探索：生成候选方案、小额试验、记录结果，再把有效路径固化为可复用的策略。探索与利用的平衡决定系统能否发现新方法而不浪费太多资源。',
      '探索必须设边界：预算上限、禁止动作清单与可回滚环境。没有边界的自主试错在生产系统中代价极高，实验应在隔离环境中进行。'
    ],
    objectives: ['设计安全的探索边界', '平衡尝试新路径与利用已知方案', '把发现转成可复用策略'],
    concepts: [
      { term: '探索 / 利用', desc: '在尝试新方案与使用已知最佳方案之间分配资源。' },
      { term: '实验隔离', desc: '在沙箱或受限环境中试错，避免影响生产。' },
      { term: '发现固化', desc: '把成功路径沉淀为规则或示例供后续复用。' }
    ],
    diagram: 'explore', steps: ['目标', '生成候选', '安全试验', '评估结果', '固化发现'],
    stepDesc: ['明确要达成的目标。', '生成多个候选路径。', '在隔离环境中低成本试验。', '按结果筛选有效路径。', '把成功经验写入策略库。'],
    codeTitle: '受控探索循环',
    code: `candidates = propose_paths(goal, n=5)

for path in candidates:
    if not sandbox.allows(path):
        continue
    outcome = sandbox.try(path, budget=small_budget)
    if outcome.success:
        policy.remember(path, score=outcome.score)

return policy.best_for(goal)`,
    pitfalls: ['在生产环境直接试错，代价不可控。', '只探索不固化，每次都从零开始。'],
    quiz: [
      { q: '探索 / 利用平衡指的是？', options: ['只用已知方案', '在尝试新方案与使用已知方案之间分配资源', '随机选择'], answer: 1, explain: '过度探索浪费资源，过度利用会错过更优路径。' },
      { q: '探索应该在什么环境中进行？', options: ['直接生产环境', '隔离沙箱或受限环境', '用户真实账户'], answer: 1, explain: '试错必须有边界和可回滚能力。' },
      { q: '发现固化有什么意义？', options: ['让成功路径可复用，避免重复试错', '增加代码行数', '减少日志'], answer: 0, explain: '把经验沉淀为策略，是探索产生长期价值的方式。' }
    ],
    notebook: 'Chapter_21_Exploration_Discovery_(Agent_Laboratory).ipynb'
  },

  {
    id: 'A', num: 'A', kind: 'appendix', part: 5, title: '高级提示技术', en: 'Advanced Prompting Techniques',
    level: '进阶', minutes: 26, tags: ['few-shot', '角色', '提示结构'],
    summary: '用示例、角色设定与结构化输出约束，把提示从「一句话请求」升级为可控的接口。',
    idea: [
      '提示的质量往往决定系统的上限。少样本示例用具体输入输出示范任务边界，角色设定约束语气与视角，结构化输出要求则让结果能被程序直接消费。',
      '高级技巧不等于堆砌 lengthy 模板。有效的提示应该包含任务、上下文、示例、约束和输出格式，并经过真实用例验证——每一句都应该有明确作用。'
    ],
    objectives: ['用少样本示例界定任务边界', '设计结构化输出格式', '通过用例验证提示改动'],
    concepts: [
      { term: '少样本示例', desc: '用 2–5 个代表性输入输出对，让模型理解格式与边界。' },
      { term: '角色设定', desc: '明确视角、语气与专业范围，减少风格漂移。' },
      { term: '输出契约', desc: '用 schema 或模板约束结果结构，便于下游校验。' }
    ],
    diagram: 'chain', steps: ['任务说明', '上下文', '示例', '约束', '输出格式'],
    stepDesc: ['先说清要完成什么。', '提供必要背景与可用材料。', '用示例展示期望的输入输出。', '写明禁止事项与边界。', '规定可解析的输出结构。'],
    codeTitle: '提示结构模板',
    code: `prompt = f"""
任务：{task}
背景：{context}
示例：
  Q: {example_q} -> A: {example_a}
约束：{constraints}
输出：仅返回符合 schema 的 JSON。
"""`,
    pitfalls: ['示例与规则互相矛盾，模型优先模仿示例。', '提示堆得很长却缺少验证，改动效果无法判断。'],
    quiz: [
      { q: '少样本示例最适合解决什么问题？', options: ['提高模型参数量', '界定任务格式与边界', '替代所有约束'], answer: 1, explain: '示例用具体输入输出传达抽象规则，尤其适合格式类任务。' },
      { q: '输出契约的主要价值是？', options: ['让回答更长', '让结果可被程序解析与校验', '减少示例数量'], answer: 1, explain: '结构化输出是提示与工程系统衔接的关键。' },
      { q: '提示改动应该如何验证？', options: ['凭感觉判断', '用固定用例跑回归对比', '只改不看'], answer: 1, explain: '提示工程也需要可重复的评估。' }
    ],
    notebook: 'Appendix_A_Advanced_Prompting_Techniques.ipynb'
  },

  {
    id: 'B', num: 'B', kind: 'appendix', part: 5, title: '从 GUI 到真实世界环境', en: 'AI Agentic: From GUI to Real World Environment',
    level: '探索', minutes: 24, tags: ['GUI', '环境交互', ' grounding'],
    summary: '让智能体从处理文本走向操作界面与环境，理解观察、动作与反馈之间的闭环。',
    idea: [
      '当智能体需要操作浏览器、桌面软件或机器人时，输入输出不再只是文本。它要观察屏幕或状态，选择动作（点击、输入、移动），再根据环境反馈决定下一步。',
      'GUI 交互的难点在 grounding：把语言意图映射到具体控件与坐标。可访问性树、结构化控件标识通常比纯像素截图更可靠，也更容易在界面变化后保持稳定。'
    ],
    objectives: ['理解观察—动作—反馈循环', '选择可靠的环境表示', '为界面变化设计恢复机制'],
    concepts: [
      { term: 'Grounding', desc: '把抽象意图绑定到真实控件或环境对象的过程。' },
      { term: '可访问性树', desc: '比像素更稳定的界面结构表示，适合定位控件。' },
      { term: '状态反馈', desc: '动作执行后的环境变化，是下一步决策的依据。' }
    ],
    diagram: 'loop', steps: ['观察环境', '形成意图', '选择动作', '执行', '读取反馈'],
    stepDesc: ['读取当前界面或环境状态。', '根据目标形成下一步意图。', '把意图绑定到具体控件。', '执行点击或输入等动作。', '读取反馈并重新开始循环。'],
    codeTitle: 'GUI 交互循环',
    code: `state = environment.observe()
while not state.goal_reached:
    intent = agent.decide(state, goal)
    action = ground(intent, state.accessibility_tree)
    environment.act(action)
    state = environment.observe()
    if state.unchanged_for(3):
        agent.replan()`,
    pitfalls: ['只依赖截图坐标，界面一变就失效。', '动作后不检查状态，重复点击造成副作用。'],
    quiz: [
      { q: 'Grounding 指的是什么？', options: ['把语言意图绑定到具体控件或对象', '提高分辨率', '压缩图像'], answer: 0, explain: '这是从语言到环境动作的关键映射。' },
      { q: '为什么可访问性树比纯截图更稳定？', options: ['因为它有语义结构标识', '因为它分辨率更高', '因为它不需要权限'], answer: 0, explain: '语义标识在布局变化时比坐标更稳健。' },
      { q: '执行动作后必须做什么？', options: ['立即结束', '观察反馈再决定下一步', '重复同一动作十次'], answer: 1, explain: '闭环反馈是环境交互可靠性的基础。' }
    ],
    notebook: 'Appendix_B_AI_Agentic_From_GUI_to_Real_world_environment.ipynb'
  },

  {
    id: 'C', num: 'C', kind: 'appendix', part: 5, title: '智能体框架速览', en: 'Quick Overview of Agentic Frameworks',
    level: '入门', minutes: 22, tags: ['框架', '工具链', '选型'],
    summary: '横向理解主流智能体框架的定位与取舍，选择之前先明确自己真正需要的能力。',
    idea: [
      '框架提供的是脚手架：消息抽象、工具注册、状态管理与编排方式。不同框架在「显式控制」与「自动编排」之间取舍不同，没有绝对更好的选择。',
      '选型应基于需求而非热度：是否需要多智能体、是否需要长期状态、是否需要与现有语言生态集成、团队能否接受其抽象层级。先用最小实现验证，再决定是否引入框架。'
    ],
    objectives: ['识别框架提供的核心能力', '按需求而非热度做选型', '先用最小实现验证必要性'],
    concepts: [
      { term: '编排抽象', desc: '框架提供的顺序、分支、并行与循环执行方式。' },
      { term: '状态管理', desc: '对话、记忆与任务状态的持久化机制。' },
      { term: '生态集成', desc: '与模型供应商、工具协议和部署环境的衔接。' }
    ],
    diagram: 'hub', steps: ['需求', '框架能力', '生态', '团队约束', '选型'],
    stepDesc: ['明确要解决的问题。', '列出所需框架能力。', '检查生态与协议兼容性。', '评估团队学习成本。', '做出可回退的选型。'],
    codeTitle: '选型评估清单',
    code: `requirements = {
    "multi_agent": True,
    "long_term_state": True,
    "mcp_support": True,
    "team_familiarity": "python"
}

candidates = [f for f in frameworks if f.covers(requirements)]
return rank(candidates, by="control + simplicity")`,
    pitfalls: ['因为流行而选框架，实际只用了一个小功能。', '忽略抽象层级带来的调试困难。'],
    quiz: [
      { q: '框架选型的第一步应该是？', options: ['看哪个最热门', '明确自己的真实需求', '直接引入所有框架'], answer: 1, explain: '需求决定所需能力，能力再决定框架。' },
      { q: '框架的核心能力通常不包括？', options: ['编排抽象', '状态管理', '替你设计业务逻辑'], answer: 2, explain: '业务语义仍需开发者定义。' },
      { q: '降低选型风险的做法是？', options: ['先用最小实现验证必要性', '永远不换框架', '同时用五个框架'], answer: 0, explain: '先验证再投入，避免被抽象反噬。' }
    ],
    notebook: 'Appendix_C_Quick_overview_of_Agentic_Frameworks.ipynb'
  },

  {
    id: 'D', num: 'D', kind: 'appendix', part: 5, title: '用 AgentSpace 构建智能体', en: 'Building an Agent with AgentSpace',
    level: '实践', minutes: 25, tags: ['平台', '构建', '工作流'],
    summary: '以一个具体平台为例，走通从能力定义、工具连接到发布评测的智能体构建流程。',
    idea: [
      '平台化构建的价值是把通用能力（会话、工具、权限、日志）标准化，让开发者聚焦业务语义。流程通常从定义角色与目标开始，再连接工具与知识源，最后配置护栏与评测。',
      '平台不会替你做决策。工具边界、提示措辞、失败策略仍然需要设计；平台只是让这些设计能被复用、被监控、被回滚。'
    ],
    objectives: ['走通定义—连接—评测的构建流程', '区分平台能力与业务设计', '为发布配置护栏与监控'],
    concepts: [
      { term: '能力定义', desc: '说明智能体的角色、目标、可调用工具与边界。' },
      { term: '连接配置', desc: '把外部数据源与工具接入平台并设定权限。' },
      { term: '发布评测', desc: '上线前用测试集验证，并持续监控线上表现。' }
    ],
    diagram: 'chain', steps: ['定义角色', '连接工具', '配置知识', '设置护栏', '评测发布'],
    stepDesc: ['先写清智能体负责什么。', '接入所需工具并限制权限。', '连接知识源与记忆存储。', '配置输入输出检查点。', '通过评测后发布上线。'],
    codeTitle: '构建流程抽象',
    code: `agent = AgentSpace.create(
    role="support_assistant",
    goal="answer from known docs only",
    tools=["search_docs", "create_ticket"],
    guardrails=["pii_filter", "cite_required"]
)
agent.evaluate(test_set)
agent.publish(channel="web")`,
    pitfalls: ['接入过多工具，模型选择困难且权限过大。', '跳过评测直接发布，问题只能靠用户反馈发现。'],
    quiz: [
      { q: '平台化构建的主要收益是？', options: ['替你写业务逻辑', '标准化通用能力，聚焦业务语义', '消除所有错误'], answer: 1, explain: '平台提供脚手架，业务设计仍由开发者负责。' },
      { q: '工具接入时应该？', options: ['全部接入并开放权限', '按任务需要接入并限制权限', '只接一个工具'], answer: 1, explain: '最小权限与清晰边界更安全也更易调试。' },
      { q: '发布前必须做什么？', options: ['直接上线', '用测试集评测并配置监控', '删除日志'], answer: 1, explain: '评测与监控是可控上线的底线。' }
    ],
    notebook: 'Appendix_D_Building_an_Agent_with_AgentSpace.ipynb'
  },

  {
    id: 'E', num: 'E', kind: 'appendix', part: 5, title: 'CLI 上的 AI 智能体', en: 'AI Agents on the CLI',
    level: '实践', minutes: 23, tags: ['命令行', '开发者工具', '自动化'],
    summary: '把智能体放进命令行工作流，用文本接口实现快速试验、脚本编排与可组合自动化。',
    idea: [
      '命令行是智能体最自然的试验场：输入输出都是文本，容易记录、回放和管道组合。开发者可以在几秒内验证一个提示或工具调用，而不必搭建界面。',
      'CLI 智能体的风险在于权限：它往往运行在用户目录与凭据环境中。必须明确允许执行的命令、需要确认的动作，并把审计日志留在本地可查。'
    ],
    objectives: ['用 CLI 快速验证智能体逻辑', '设计命令白名单与确认机制', '保留可回放的日志'],
    concepts: [
      { term: '文本接口', desc: '输入输出均为文本，便于管道组合与回放。' },
      { term: '命令白名单', desc: '只允许执行预先批准的命令，降低破坏性风险。' },
      { term: '可回放日志', desc: '记录提示、工具调用与结果，便于复现问题。' }
    ],
    diagram: 'tool', steps: ['终端输入', '智能体解析', '命令白名单', '执行', '文本输出'],
    stepDesc: ['用户在终端给出任务。', '智能体解析意图并规划命令。', '白名单检查过滤危险操作。', '执行命令并捕获输出。', '以文本形式返回结果与日志。'],
    codeTitle: 'CLI 智能体骨架',
    code: `task = sys.argv[1]
plan = agent.plan(task)

for cmd in plan:
    if not whitelist.allows(cmd):
        ask_confirmation(cmd)
    output = shell.run(cmd, capture=True)
    log.record(task, cmd, output)

print(agent.summarize(log))`,
    pitfalls: ['直接执行模型生成的任意命令。', '不记录日志，出了问题无法复现。'],
    quiz: [
      { q: 'CLI 作为试验场的优势是？', options: ['天然图形界面', '文本接口易记录、回放与组合', '无需任何权限管理'], answer: 1, explain: '文本化让验证与自动化变得非常轻量。' },
      { q: '命令白名单的作用是？', options: ['加快执行速度', '限制可执行命令，降低破坏性风险', '替代日志'], answer: 1, explain: 'CLI 权限高，必须限制动作范围。' },
      { q: '为什么要保留可回放日志？', options: ['为了复现与审计', '为了增加输出长度', '为了隐藏错误'], answer: 0, explain: '日志是定位问题和审计行为的关键。' }
    ],
    notebook: 'Appendix_E_AI_Agents_on_the_CLI.ipynb'
  },

  {
    id: 'F', num: 'F', kind: 'appendix', part: 5, title: '推理引擎内部机制', en: 'Under the Hood: Reasoning Engines',
    level: '深入', minutes: 30, tags: ['采样', '上下文', '解码'],
    summary: '理解上下文窗口、采样与解码策略如何影响生成结果，才能更准确地解释智能体行为。',
    idea: [
      '模型的输出不是确定的数据库查询，而是基于上下文的概率采样。温度、top-p 与重复惩罚会改变分布形状：低温更稳定，高温更多样，过高则失去连贯性。',
      '上下文窗口是有限的注意力预算，并非越长越好。重要信息的位置、噪声比例与指令冲突都会影响模型实际「看到」什么，这是许多提示失效的底层原因。'
    ],
    objectives: ['理解采样参数对输出的影响', '认识上下文窗口的限制', '把生成不确定性纳入系统设计'],
    concepts: [
      { term: '采样参数', desc: '温度、top-p 等控制输出分布的随机性。' },
      { term: '上下文预算', desc: '窗口容量有限，信息密度与位置影响效果。' },
      { term: '不确定性', desc: '同一提示可能产生不同结果，需要校验与重试。' }
    ],
    diagram: 'reason', steps: ['上下文', '概率分布', '采样策略', '生成 token', '输出'],
    stepDesc: ['提示被编码为上下文。', '模型计算下一个 token 的分布。', '采样参数调整分布形状。', '逐个生成 token。', '形成最终文本输出。'],
    codeTitle: '采样参数示例',
    code: `answer = model.generate(
    prompt,
    temperature=0.2,   # 稳定、可复现
    top_p=0.9,
    max_tokens=800,
    stop=["\\n\\n"]
)`,
    pitfalls: ['高温度用于要求严格格式的任务，结果不可复现。', '把长上下文等同于高理解能力，忽略噪声。'],
    quiz: [
      { q: '降低温度通常会带来什么效果？', options: ['输出更随机', '输出更稳定、更可复现', '上下文变长'], answer: 1, explain: '低温压缩分布，倾向于高概率 token。' },
      { q: '上下文窗口有限意味着？', options: ['信息越多越好', '需要控制噪声与信息密度', '模型一定忽略开头'], answer: 1, explain: '有限预算下，无关内容会稀释关键信息。' },
      { q: '为什么智能体系统需要校验输出？', options: ['因为生成具有概率性', '因为网络更快', '因为代码更短'], answer: 0, explain: '同一提示可能给出不同结果，校验是必要保障。' }
    ],
    notebook: 'Appendix_F_Under_the_Hood_Reasoning_Engines.ipynb'
  },

  {
    id: 'G', num: 'G', kind: 'appendix', part: 5, title: '编码智能体', en: 'Coding Agents',
    level: '实践', minutes: 28, tags: ['代码', '测试', '工作流'],
    summary: '让智能体在真实代码库中阅读、修改与验证代码，把「生成代码」变成「交付可运行的改动」。',
    idea: [
      '编码智能体与普通代码补全不同：它需要理解仓库结构、定位相关符号、编辑多个文件并运行测试。语法正确只是起点，能否通过测试与代码审查才是完成标准。',
      '高效工作流是「小步修改 + 立即验证」：每次只改一处可解释的单元，跑相关测试，失败时基于错误信息迭代。上下文管理与可回滚的版本控制比提示措辞更关键。'
    ],
    objectives: ['在真实仓库中定位与修改代码', '用测试驱动小步验证', '设计可回滚的编辑流程'],
    concepts: [
      { term: '代码定位', desc: '通过符号、调用关系与测试失败信息找到真正需要改的位置。' },
      { term: '小步验证', desc: '每次改动后立即运行相关测试，快速 feedback。' },
      { term: '可回滚编辑', desc: '依赖版本控制，确保任何改动都能安全撤销。' }
    ],
    diagram: 'loop', steps: ['理解任务', '定位代码', '小步修改', '运行测试', '提交改动'],
    stepDesc: ['明确要修复或实现的行为。', '在仓库中定位相关符号与调用链。', '每次只做一处可解释的修改。', '运行测试并根据失败继续迭代。', '验证通过后形成可审查的改动。'],
    codeTitle: '编码智能体循环',
    code: `context = repo.map_symbols(task.scope)
patch = agent.propose_patch(context)

apply(patch)
result = run_tests(patch.affected_tests)
while result.failed:
    patch = agent.revise(patch, result.errors)
    apply(patch)
    result = run_tests(patch.affected_tests)

git.commit(patch.summary)`,
    pitfalls: ['一次改一大片文件，失败后无法定位原因。', '跳过测试直接提交，把验证责任丢给用户。'],
    quiz: [
      { q: '编码智能体的完成标准应该是？', options: ['生成了看起来正确的代码', '改动通过测试并可审查', '修改了尽可能多的文件'], answer: 1, explain: '可运行、可验证、可审查才是交付标准。' },
      { q: '「小步修改 + 立即验证」的主要好处是？', options: ['代码更长', '快速定位失败原因，降低回滚成本', '避免使用测试'], answer: 1, explain: '小变更让因果关系清晰，便于迭代。' },
      { q: '版本控制在编码智能体中为什么重要？', options: ['让改动可回滚、可审查', '提高模型速度', '替代测试'], answer: 0, explain: '自动编辑必须配套安全网。' }
    ],
    notebook: 'Appendix_G_Coding_agents.ipynb'
  }

];
