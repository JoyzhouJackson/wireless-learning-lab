(() => {
  'use strict';

  // 教学假设。全城共 1,000 人，每个区域用一个独立小区表示。
  // 每名正在使用业务的人需要 1 单位容量，不同小区的余量不能直接互借。
  // 人数、需求、容量、功率均为虚构值，未使用运营商数据。
  const cells = [
    ['home',   '住宅区', 200],
    ['metro',  '地铁',   100],
    ['office', '写字楼', 400],
    ['arena',  '体育场', 200],
    ['mall',   '商圈',   100],
    ['port',   '港区',   100]
  ];
  // 从零点起的分钟数、各区在场人数、各区活跃人数，顺序同上。
  // 夜里多数人已回家但正在睡觉。比赛日傍晚观众集中入场，散场后转往地铁。
  const day = [
    [   0, [800, 20, 30, 10, 70, 70], [115,  8, 12,  3, 30,25]],
    [ 120, [886,  4, 15,  5, 30, 60], [ 28,  1,  3,  1,  7,15]],
    [ 300, [870, 10, 14,  6, 30, 70], [ 32,  3,  5,  2,  7,20]],
    [ 390, [730, 90, 35, 10, 50, 85], [125, 45, 15,  4, 22,36]],
    [ 480, [275,270,270, 20, 65,100], [100,155,168,  7, 36,55]],
    [ 600, [125, 55,575, 25,110,110], [ 50, 28,480, 12, 68,73]],
    [ 750, [155, 65,400, 36,234,110], [ 60, 43,240, 17,148,66]],
    [ 900, [140, 48,540, 42,125,105], [ 55, 26,362, 25, 80,77]],
    [1020, [180,140,350, 90,140,100], [ 75, 90,211, 65, 91,65]],
    [1080, [232,190,125,207,151, 95], [123,129, 85,173,107,60]],
    [1140, [265, 55, 60,390,145, 85], [145, 31, 40,350,108,47]],
    [1230, [332, 38, 48,360,137, 85], [199, 19, 30,211, 93,42]],
    [1290, [440,210, 40, 85,145, 80], [233,142, 22, 55, 96,37]],
    [1350, [670, 75, 35, 18,127, 75], [259, 38, 18,  9, 74,29]]
  ];
  day.push([1440, day[0][1], day[0][2]]);

  // 按小数余量从大到小分配取整后剩下的人数，确保每一帧总人数相同。
  function distribute(counts) {
    const rounded = counts.map(Math.floor);
    const left = 1000 - rounded.reduce((sum, n) => sum + n, 0);
    const order = counts.map((n, i) => ({i, remainder:n - rounded[i]}));
    order.sort((a, b) => b.remainder - a.remainder);
    for (let i = 0; i < left; i++) rounded[order[i].i]++;
    return rounded;
  }

  // 每个小区空闲时仍消耗 0.50 kW，承接每单位业务额外消耗 0.01 kW。
  // 质量仅用需求满足率近似，不能直接换算成卡顿率或时延。
  const power = (count, served) => (50 * count + served) / 100;
  const quality = (served, demand) => demand ? 100 * served / demand : 100;
  function at(minutes) {
    if (!Number.isFinite(minutes)) throw new TypeError('时间须为有限的分钟数');
    const minute = minutes >= 0 && minutes < 1440 ? minutes : ((minutes % 1440) + 1440) % 1440;
    const next = day.findIndex(row => row[0] > minute);
    const [t0, people0, active0] = day[next - 1];
    const [t1, people1, active1] = day[next];
    const t = (minute - t0) / (t1 - t0);
    const w = t * t * (3 - 2 * t);
    const mix = (a, b) => a + (b - a) * w;
    const counts = distribute(people0.map((n, i) => mix(n, people1[i])));
    const zones = cells.map(([id, name, capacity], i) => {
      const people = counts[i];
      const demand = Math.min(people, Math.round(mix(active0[i], active1[i])));
      const served = Math.min(demand, capacity);
      return {id, name, people, demand, capacity, load:100 * demand / capacity, served,
              power:power(1, served), quality:quality(served, demand)};
    });
    const sum = key => zones.reduce((total, z) => total + z[key], 0);
    const demand = sum('demand'), served = sum('served');
    const hot = zones.reduce((a, b) => a.load >= b.load ? a : b).id;
    // 全城按实际承接的总量计算，不能把六个局部满足率简单平均。
    return {zones, people:sum('people'), demand, served, power:power(zones.length, served),
            quality:quality(served, demand), hot};
  }

  window.DayModel = Object.freeze({at});
})();
