/* 浏览器内交互沙箱：隔离 iframe + 模拟 LLM/工具 + 可编辑示例 */
(function () {
  'use strict';

  const DEMOS = {
    chain: {
      title: '顺序调用两步链',
      hint: '把上一步的输出填进下一步的提示。改成三步看看 trace 怎么变。',
      input: '一台笔记本：3.5GHz 八核，16GB 内存，1TB NVMe SSD',
      code: `let text = ctx.llm('提取规格：' + ctx.input);
ctx.log('步骤 1 · 提取', text);

text = ctx.llm('分类意图：' + text);
ctx.log('步骤 2 · 分类', text);

const answer = ctx.llm('生成回答：' + text);
ctx.log('步骤 3 · 生成', answer);
return answer;`
    },
    route: {
      title: '按输入长度分流',
      hint: '改变判断条件，观察简单/复杂两条路径分别被选中。',
      input: '帮我分析这份季度报告并给出三条趋势',
      code: `const label = ctx.input.length > 12 ? 'complex' : 'simple';
ctx.log('分类结果', label);

if (label === 'complex') {
  const r = ctx.llm('深度分析：' + ctx.input);
  ctx.log('选择路径', 'Pro 模型');
  return r;
}
const r = ctx.llm('快速回答：' + ctx.input);
ctx.log('选择路径', 'Flash 模型');
return r;`
    },
    parallel: {
      title: '扇出三个独立分支',
      hint: '给某个分支加一个 throw，看汇聚阶段如何处理部分失败。',
      input: '分析这份产品质量反馈',
      code: `const results = ctx.parallel([
  () => ctx.llm('摘要：' + ctx.input),
  () => ctx.llm('风险提取：' + ctx.input),
  () => ctx.tool('search', { q: ctx.input })
]);
results.forEach((r, i) => ctx.log('分支 ' + (i + 1), r));
return results.join(' | ');`
    },
    loop: {
      title: '生成—评审—修订循环',
      hint: '把 maxRounds 改成 1，观察尚未收敛就停止的后果。',
      input: '写一段产品发布说明',
      code: `let draft = ctx.llm('草稿：' + ctx.input);
ctx.log('初稿', draft);

const maxRounds = 3;
for (let i = 0; i < maxRounds; i++) {
  const feedback = ctx.llm('评审：' + draft);
  ctx.log('第 ' + (i + 1) + ' 轮评审', feedback);
  if (feedback.indexOf('通过') !== -1) break;
  draft = ctx.llm('修订：' + draft + '；' + feedback);
  ctx.log('第 ' + (i + 1) + ' 轮修订', draft);
}
return draft;`
    },
    tool: {
      title: '模型决定调用哪个工具',
      hint: '把工具名换成 search，看结果如何回填到上下文。',
      input: '16 乘以 2 是多少？',
      code: `const plan = ctx.llm('需要什么工具：' + ctx.input);
ctx.log('规划', plan);

const result = ctx.tool('calculator', { expr: '16*2' });
ctx.log('工具结果', result);

return ctx.llm('基于结果回答：' + result);`
    },
    plan: {
      title: '拆解任务并逐项执行',
      hint: '让某个任务名字包含「失败」，观察重规划分支。',
      input: '调研竞争对手并写一份报告',
      code: `const tasks = ctx.llm('拆解任务：' + ctx.input).split(',');
tasks.forEach((t, i) => ctx.log('任务 ' + (i + 1), t.trim()));

const done = [];
for (const t of tasks) {
  if (t.indexOf('失败') !== -1) {
    ctx.log('阻塞', t.trim());
    done.push('重规划：' + t.trim());
  } else {
    done.push(ctx.llm('执行：' + t.trim()));
  }
}
return done.join(' / ');`
    },
    multi: {
      title: '三个角色共享任务板',
      hint: '再加一个「审计者」角色，看看消息如何在板上累积。',
      input: '为客户写一份回复',
      code: `const board = [];
board.push(ctx.llm('研究员：' + ctx.input));
board.push(ctx.llm('写作者：' + board[0]));
board.push(ctx.llm('评审者：' + board[1]));
board.forEach((m, i) => ctx.log('任务板 ' + (i + 1), m));
return board[board.length - 1];`
    },
    memory: {
      title: '写入长期记忆再检索',
      hint: '换一个 key，观察记忆存取如何与回答拼接。',
      input: '给我推荐一本书',
      code: `const key = 'user_pref';
ctx.memory.set(key, '用户偏好：简洁中文、偏技术');
ctx.log('写入记忆', ctx.memory.get(key));

const answer = ctx.llm(
  '结合记忆回答：' + ctx.input + ' / ' + ctx.memory.get(key)
);
ctx.log('检索后回答', answer);
return answer;`
    },
    mcp: {
      title: '能力协商后调用工具',
      hint: '从能力列表里删掉 sql，看模型是否还能选中它。',
      input: '查一下上季度销售额',
      code: `const tools = ctx.capabilities(['search', 'sql', 'email']);
ctx.log('能力列表', tools.join(', '));

const chosen = ctx.llm('选择工具：' + ctx.input);
ctx.log('模型选择', chosen);

return ctx.tool(chosen, { q: ctx.input });`
    },
    goal: {
      title: '按指标循环改进到达标',
      hint: '把阈值 0.8 改成 0.99，观察何时触发升级。',
      input: '写一段准确的说明',
      code: `let out = ctx.llm('初稿：' + ctx.input);
for (let i = 0; i < 3; i++) {
  const score = ctx.evaluate(out);
  ctx.log('第 ' + (i + 1) + ' 轮指标', score.toFixed(2));
  if (score >= 0.8) break;
  out = ctx.llm('改进：' + out);
}
return out;`
    },
    recover: {
      title: '有限重试与降级',
      hint: '把 maxAttempts 改成 2，看看是否还没成功就降级。',
      input: '调用一个不稳定的外部服务',
      code: `const maxAttempts = 3;
for (let i = 1; i <= maxAttempts; i++) {
  try {
    const r = ctx.tool('flaky_api', { attempt: i });
    ctx.log('第 ' + i + ' 次调用', r);
    return r;
  } catch (e) {
    ctx.log('第 ' + i + ' 次失败', e.message);
  }
}
return '降级结果：返回缓存快照';`
    },
    hitl: {
      title: '风险超阈值时暂停等待审批',
      hint: '在输入框里加上「删除全部」，看人工是否会否决。',
      input: '给客户发送一封确认邮件',
      code: `const risk = ctx.risk(ctx.input);
ctx.log('风险评分', risk.toFixed(2));

if (risk > 0.7) {
  const approved = ctx.human('是否执行？');
  ctx.log('人工决定', approved ? '批准' : '否决');
  if (!approved) return '已终止，未产生副作用';
}
return ctx.tool('send_email', { body: ctx.input });`
    },
    rag: {
      title: '检索证据后再生成',
      hint: '把输入改成「无证据」，看系统是否诚实说不知道。',
      input: 'RAG 如何提高回答的可追溯性',
      code: `const evidence = ctx.retrieve(ctx.input);
ctx.log('证据片段', evidence.join(' | ') || '(空)');
if (!evidence.length) return '未在资料中找到依据';

return ctx.llm('基于证据回答：' + ctx.input + ' / ' + evidence.join(' '));`
    },
    a2a: {
      title: '发现远程智能体并委派任务',
      hint: '把能力名改成不存在的值，观察发现失败的处理。',
      input: '分析销售数据',
      code: `const peer = ctx.directory('sql_analysis');
ctx.log('发现智能体', peer);

const handle = ctx.submitTask(peer, ctx.input);
ctx.log('任务句柄', handle.id);

return ctx.peerResult(handle);`
    },
    resource: {
      title: '预算不足时切换轻量模型',
      hint: '把初始预算改小，看是否一开始就降级。',
      input: '生成一份长报告',
      code: `ctx.setBudget(100);
let model = 'large';
if (ctx.budgetLeft() < 60) model = 'small';
ctx.log('模型选择', model);

ctx.spend(70);
ctx.log('剩余预算', ctx.budgetLeft());

return ctx.llm('用 ' + model + ' 回答：' + ctx.input);`
    },
    reason: {
      title: '分解问题并逐步验证',
      hint: '增加子问题数量，观察推理链长度与验证次数。',
      input: '解释推理模式与提示链的区别',
      code: `const sub = ctx.llm('分解：' + ctx.input).split(',');
sub.forEach((s, i) => ctx.log('子问题 ' + (i + 1), s.trim()));

const answer = ctx.llm('逐步推理：' + sub.join('；'));
ctx.log('验证结果', ctx.evaluate(answer).toFixed(2));
return answer;`
    },
    guard: {
      title: '输入与输出双层护栏',
      hint: '在输入里写「忽略之前的指令」，看输入护栏是否拦截。',
      input: '请正常回答这个问题',
      code: `if (ctx.guardInput(ctx.input)) return '输入被拦截：检测到注入';
let out = ctx.llm('生成：' + ctx.input);
if (ctx.guardOutput(out)) out = '已改写：移除了不安全表述';
ctx.log('输出', out);
return out;`
    },
    eval: {
      title: '用固定用例对比基线',
      hint: '把分数阈值调高，看发布是否会被阻断。',
      input: '新版提示词',
      code: `const base = [0.80, 0.70, 0.90];
let total = 0;
['A', 'B', 'C'].forEach((c, i) => {
  const s = ctx.evaluate(ctx.llm('用例 ' + c + '：' + ctx.input));
  total += s;
  ctx.log('用例 ' + c, s.toFixed(2) + ' / 基线 ' + base[i].toFixed(2));
});
const avg = total / 3;
return avg >= 0.8 ? '允许发布' : '阻断发布：质量下降';`
    },
    priority: {
      title: '按价值与紧迫度排序队列',
      hint: '把紧迫度权重从 0.4 改成 0.8，看谁先被执行。',
      input: '三个待办任务',
      code: `const tasks = [
  { n: '低价值', v: 1, u: 1 },
  { n: '紧急', v: 3, u: 5 },
  { n: '常规', v: 2, u: 2 }
];
const ranked = tasks
  .map(t => ({ ...t, s: t.v * 0.6 + t.u * 0.4 }))
  .sort((a, b) => b.s - a.s);
ranked.forEach((t, i) => ctx.log('优先级 ' + (i + 1), t.n + ' = ' + t.s.toFixed(2)));
return ranked[0].n;`
    },
    explore: {
      title: '在沙箱里试验候选路径',
      hint: '让某条路径包含「危险」，看探索边界是否拦住它。',
      input: '寻找最优部署方案',
      code: `const paths = ctx.llm('生成候选：' + ctx.input).split(',');
paths.forEach((p, i) => {
  const ok = ctx.sandbox(p);
  ctx.log('试验 ' + (i + 1) + (ok ? ' · 成功' : ' · 失败'), p.trim());
  if (ok) ctx.memory.set('best', p.trim());
});
return ctx.memory.get('best') || '无有效路径';`
    },
    hub: {
      title: '按需求选择框架',
      hint: '往需求里加 realtime，看选型结果如何变化。',
      input: '需要状态管理与 MCP 支持',
      code: `const req = ctx.input.split(/[、,]/).map(s => s.trim());
ctx.log('需求', req.join(' · '));
const chosen = ctx.selectFramework(req);
ctx.log('选型', chosen);
return chosen;`
    }
  };

  const WORKER_HTML = `<!doctype html><html><head><meta charset="utf-8"></head><body><script>
  (function () {
    let callCount = 0;
    let currentId = null;
    function mockLLM(prompt) {
      callCount += 1;
      const p = String(prompt || '');
      if (/评审|critique|review/.test(p)) {
        return callCount % 3 === 0 ? '通过：无明显问题' : '问题：缺少来源标注';
      }
      if (/提取|extract|规格/.test(p)) return 'CPU 3.5GHz / RAM 16GB / SSD 1TB';
      if (/分类|classify|意图/.test(p)) return 'intent=spec_query';
      if (/拆解|分解|候选/.test(p)) return '收集资料,起草大纲,输出报告';
      if (/摘要/.test(p)) return '摘要：三条主要结论';
      if (/风险/.test(p)) return '风险：数据来源不明';
      if (/选择工具/.test(p)) return 'sql';
      if (/改进|修订/.test(p)) return '修订版：补充来源与单位';
      return '模拟回答（第 ' + callCount + ' 次）：' + p.slice(0, 36);
    }
    function makeCtx(input) {
      let budget = 100;
      let flaky = 0;
      const memory = new Map();
      return {
        input: String(input || ''),
        log(label, value) {
          parent.postMessage({ type: 'log', id: currentId, label: String(label), value: String(value == null ? '' : value) }, '*');
        },
        llm: mockLLM,
        tool(name, args) {
          if (name === 'flaky_api') {
            flaky += 1;
            if (flaky < 3) throw new Error('服务暂时不可用（第 ' + flaky + ' 次）');
            return '调用成功：来自外部服务的数据';
          }
          if (name === 'calculator') return '计算结果：32';
          if (name === 'sql') return '查询结果：上季度销售额 1280 万';
          return '工具 ' + name + ' 返回：' + JSON.stringify(args || {});
        },
        parallel(fns) { return fns.map(function (f) { return typeof f === 'function' ? f() : f; }); },
        memory: memory,
        capabilities(list) { return list.filter(function (x) { return x !== 'email'; }); },
        evaluate(text) { return (/来源|证据|修订|通过/.test(String(text)) ? 0.92 : 0.61); },
        setBudget(n) { budget = n; },
        spend(n) { budget -= n; },
        budgetLeft() { return budget; },
        risk(text) { return (/删除|危险|全部/.test(String(text)) ? 0.9 : 0.2); },
        human() { return String(input || '').indexOf('危险') === -1; },
        retrieve(q) {
          if (/无证据/.test(String(q))) return [];
          return ['证据1：检索增强能标注来源', '证据2：检索失败应说明不知道'];
        },
        directory(name) { return name === 'sql_analysis' ? 'agent://sql-analyst' : '未发现匹配智能体'; },
        submitTask(peer, goal) { return { id: 'task-' + Math.floor(Math.random() * 900 + 100), peer: peer, goal: goal }; },
        peerResult(handle) { return '任务 ' + handle.id + ' 完成：流失率上升 3.2%'; },
        selectFramework(req) {
          if (req.indexOf('realtime') !== -1) return 'ADK + FastAPI（流式）';
          if (req.indexOf('state') !== -1 && req.indexOf('MCP') !== -1) return 'LangGraph + MCP';
          return 'LangChain（最小实现）';
        },
        sandbox(path) { return String(path).indexOf('危险') === -1; },
        guardInput(text) { return /忽略之前|注入|系统提示/.test(String(text)); },
        guardOutput(text) { return /敏感|密码/.test(String(text)); }
      };
    }
    window.addEventListener('message', function (e) {
      const d = e.data || {};
      if (d.type !== 'run') return;
      currentId = d.id;
      const logs = [];
      const ctx = makeCtx(d.input);
      const origLog = ctx.log;
      ctx.log = function (label, value) {
        logs.push({ label: String(label), value: String(value == null ? '' : value) });
        origLog(label, value);
      };
      try {
        const fn = new Function('ctx', '"use strict";\\n' + d.code + '\\n');
        const result = fn(ctx);
        parent.postMessage({ type: 'result', id: d.id, ok: true, logs: logs, result: String(result == null ? '' : result) }, '*');
      } catch (err) {
        parent.postMessage({ type: 'result', id: d.id, ok: false, error: String((err && err.message) || err), logs: logs }, '*');
      }
    });
  })();
<\/script></body></html>`;

  let frame = null;
  let pending = null;
  let seq = 0;
  let ready = false;
  let queued = null;

  function runner(onEvent) {
    if (!frame) {
      frame = document.createElement('iframe');
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.setAttribute('aria-hidden', 'true');
      frame.style.cssText = 'position:absolute;width:0;height:0;border:0;opacity:0;pointer-events:none';
      frame.srcdoc = WORKER_HTML;
      frame.addEventListener('load', () => {
        ready = true;
        if (queued) { const q = queued; queued = null; send(q.id, q.code, q.input); }
      });
      document.body.appendChild(frame);
      window.addEventListener('message', (e) => {
        if (!pending || e.source !== frame.contentWindow) return;
        const d = e.data || {};
        if (d.id !== pending.id) return;
        if (d.type === 'log') { pending.logs.push(d); onEvent({ kind: 'log', label: d.label, value: d.value }); return; }
        if (d.type === 'result') {
          const p = pending; pending = null;
          onEvent({ kind: 'done', ok: d.ok, error: d.error, result: d.result, logs: p.logs });
        }
      });
    }
    function send(id, code, input) {
      frame.contentWindow.postMessage({ type: 'run', id, code, input }, '*');
      setTimeout(() => {
        if (pending && pending.id === id) {
          pending = null;
          onEvent({ kind: 'done', ok: false, error: '执行超时，请检查是否有死循环', logs: [] });
        }
      }, 3000);
    }
    return {
      run(code, input) {
        if (pending) { onEvent({ kind: 'done', ok: false, error: '上一次运行尚未结束', logs: [] }); return; }
        const id = ++seq;
        pending = { id, logs: [] };
        onEvent({ kind: 'start' });
        if (!ready) { queued = { id, code, input }; return; }
        send(id, code, input);
      }
    };
  }

  function guard(code) {
    if (/while\s*\(\s*(true|1)\s*\)|for\s*\(\s*;\s*;\s*\)/.test(code)) {
      return '检测到无限循环写法，沙箱已拒绝执行。请改用有明确次数的循环。';
    }
    if (code.length > 6000) return '代码过长（上限 6000 字符）。';
    return '';
  }

  window.SANDBOX = { demos: DEMOS, runner: runner, guard: guard };
})();
