(() => {
  'use strict';

  // 教学假设。每行是独立的一小时，默认 A、B 全开，C 始终开。
  // a、b 是需求预测。realA、realB 是模拟回放需求，决策时不可见。
  // c 是 C 在满足自身需求后的剩余容量。所有业务已换算到相同单位。
  const windows = Object.freeze([
    [
      {label:'01:00', a:20, b:25, c:50, realA:32, realB:28},
      {label:'02:00', a:16, b:18, c:43, realA:16, realB:22},
      {label:'03:00', a:24, b:15, c:47, realA:33, realB:23},
      {label:'04:00', a:11, b:24, c:50, realA:12, realB:29},
      {label:'05:00', a:18, b:14, c:48, realA:20, realB:17}
    ],
    [
      {label:'17:00', a:14, b:17, c:50, realA:15, realB:21},
      {label:'18:00', a:25, b:20, c:55, realA:30, realB:33},
      {label:'19:00', a:23, b:18, c:53, realA:29, realB:37},
      {label:'20:00', a:18, b:20, c:51, realA:20, realB:26},
      {label:'21:00', a:22, b:21, c:55, realA:28, realB:35}
    ]
  ].map(rows => Object.freeze(rows.map(Object.freeze))));

  const rounded = n => Number(n.toFixed(2));
  function check(plan, a, b, c) {
    if (!['none','A','B','AB'].includes(plan)) throw new RangeError('未知休眠方案');
    if (![a,b,c].every(n => Number.isFinite(n) && n >= 0)) {
      throw new RangeError('需求和容量须为非负数');
    }
    const offA = plan.includes('A'), offB = plan.includes('B');
    const load = (offA ? a : 0) + (offB ? b : 0);
    const spare = c - load, ok = spare >= 0;
    // 每个休眠小区节电 2.40 kWh，C 额外承接每单位增耗 0.02 kWh。
    // 若 C 过载，不能将未服务的业务计作节电收益。
    const gain = ok ? rounded((240 * (Number(offA) + Number(offB)) - 2 * load) / 100) : null;
    return {plan, load, spare, gain, ok};
  }

  function choose({a,b,c}, reserve, priority) {
    const limit = c - reserve;
    if (a + b <= limit) return 'AB';
    if (a <= limit && b <= limit) {
      return priority === 'light' ? (a <= b ? 'A' : 'B') : priority;
    }
    if (a <= limit) return 'A';
    if (b <= limit) return 'B';
    return 'none';
  }

  function evaluate(set, reserve, priority) {
    if (![0,1].includes(set) || !Number.isInteger(reserve) || reserve < 0 || reserve > 20 ||
        !['A','B','light'].includes(priority)) throw new RangeError('演练参数无效');
    const rows = windows[set].map(row => {
      const plan = choose(row, reserve, priority);
      return {...row, ...check(plan, row.realA, row.realB, row.c)};
    });
    const violations = rows.filter(r => !r.ok).length;
    const shortage = rows.reduce((s,r) => s + Math.max(0, -r.spare), 0);
    const gain = violations ? null : rounded(rows.reduce((s,r) => s + r.gain, 0));
    return {rows, violations, shortage, gain};
  }

  window.SleepStudy = Object.freeze({check, windows, evaluate});
})();
