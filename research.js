(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const sim=window.SleepStudy;
  const topics=[{
    id:'energy',page:1,owner:'体验 Lab',short:'无线节能与体验',map:'cluster',
    title:'需求估错了，还能让小区休眠吗？',
    route:['找出共用邻区','检查需求波动','比较净节电','换区域验证']
  }, ...window.ResearchExtensions];
  const byId=new Map(topics.map(t=>[t.id,t]));
  const titles=['超大规模无线网络能效与体验均衡鲁棒调控技术','面向海量网络问题处理的大模型多任务强化学习技术',
    '基于领域知识库和工程师反馈的事实性增强技术','复杂场景下语音机器人无效声拒识技术','高性能低时延视频质量检测技术'];
  const pdf='https://aero.nuaa.edu.cn/_upload/article/files/6b/82/2c3f74d840349f5494e1a75e23a8/caa1e328-d543-48b4-a542-a06dda97a850.pdf';
  const storageKey='wireless-learning-lab:research:v1';
  const plans={none:'都不休眠',A:'只休眠 A',B:'只休眠 B',AB:'同时休眠'};
  const priorities={light:'优先预测需求较小的',A:'优先 A',B:'优先 B'};
  const energyRule='每休眠一个小区，一小时少用 2.40 kWh。C 每多承接 1 单位业务，多用 0.02 kWh。净节电是两者之差。任一时段超载，整套方案不计节电成绩。';
  const rule='先从 C 的余量中扣掉预留。剩下的空间够放 A 和 B 就都休眠，只够放一个就按优先顺序挑能放下的，两个都放不下就保持全开。';
  const steps=[
    {
      name:'算余量',type:'units',skill:'共用邻区的容量',
      title:'两份业务要交给同一个邻区',
      context:'夜里 01:00，运营商想让 A 和 B 休眠一小时。两处业务都只能交给 C。假设覆盖合格，C 已经服务好自己的用户，还能接 50 单位。',
      analogy:'两台机器一起停机，订单都要转给同一台备用机。两份排程不能重复占用同一段空闲产能。',
      question:'按预测同时休眠，C 还剩多少单位？',hint:'写下你的算式，再说明为什么。',label:'剩余容量'
    },
    {
      name:'看波动',type:'units',skill:'需求上界与预留',
      title:'预测偏低时，原方案还成立吗？',
      context:'还是同一小时。A 的需求可能在 20 到 32 之间，B 在 25 到 28 之间，两者可能同时到达上界。C 的余量仍是 50。',
      analogy:'类似排程的加工时间不确定。平均工时能排进去，不代表两道工序同时延长后还能按时交付。',
      question:'要在所有给定需求下同时休眠，C 在原有 50 单位之外最少还需增加多少？',hint:'写出你选择哪个情景来检验。',label:'需新增容量'
    },
    {
      name:'选方案',type:'plan',skill:'先核对可行性，再比最差净节电',
      title:'如果不能扩容，该让谁休眠？',
      context:'C 只能再接 50 单位。A 的需求为 20–32，B 为 25–28，可能同时到达上界。休眠决定必须提前做出，不能等实际需求出现后再改。',
      analogy:'类似选停机方案。先排除任何会导致延期的方案，再从可行方案中，挑最差情况下仍能省最多电的一个。',
      question:'先保证所有给定需求下都不超载，再让最差情景的净节电最大。你选哪一套？',hint:'说明你先排除了什么，再比较了什么。'
    },
    {
      name:'设计规则',type:'policy',set:0,skill:'预留量与净节电的权衡',
      title:'设计一条能连续用五次的规则',
      context:'五个独立的一小时窗口，先看预测，后看回放。任务是让五次都不超载，再尽量多省电。不同小时之间不计切换和唤醒成本。',
      analogy:'像给每天的排产表留出应急产能。留少了容易延期，留多了又可能白白保持设备运行。',
      question:'你愿意留多少余量？只能休眠一个时，先选谁？',hint:'预测一次可能失败的时段，写下理由。'
    },
    {
      name:'换场景',type:'policy',set:1,skill:'冻结规则后再检验迁移',
      title:'把夜间规则搬到体育场',
      context:'换到赛事前后五个小时。第一次先原样运行上一轮的规则。看过结果以后才能改参数，再跑的结果属于调参复盘，需要新的比赛日复验。',
      analogy:'同一套排程规则从常规订单迁到集中插单的车间，要先保留一次原样测试，才能判断旧经验在哪儿失效。',
      question:'换到比赛日，原来的预留还够吗？',hint:'先预判一个风险，再看迁移结果。'
    }
  ];
  const topicSteps=t=>t.id==='energy'?steps:t.variants.map((v,i)=>({...v,type:'choice',name:i?'换条件复测':'做一次判断',analogy:t.analogy}));
  const route=(id,n)=>'#research/'+id+'/'+n;
  const flow=items=>'<div class="rs-flow">'+items.map(t=>'<span>'+t+'</span>').join('<i>→</i>')+'</div>';
  const external=(href,label)=>'<a href="'+href+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
  function table(rows,caption=''){
    const row=(cells,tag)=>'<tr>'+cells.map(c=>'<'+tag+'>'+c+'</'+tag+'>').join('')+'</tr>';
    return '<div class="rs-table"><table>'+(caption?'<caption>'+caption+'</caption>':'')+
      '<thead>'+row(rows[0],'th')+'</thead><tbody>'+rows.slice(1).map(line=>row(line,'td')).join('')+'</tbody></table></div>';
  }
  let topic=topics[0], index=0, item=steps[0], high=false;
  const drafts=new Map();
  const inputId=()=>topic.id+'/'+index;
  const values=/^(?:[0-9]|1[0-9]|20)\|(A|B|light)$/;
  function validRecord(r){
    if(!r||!Number.isFinite(r.time)||!byId.has(r.id)||!Number.isInteger(r.index))return false;
    const q=topicSteps(byId.get(r.id))[r.index];
    if(!q||typeof r.value!=='string')return false;
    if(q.type==='policy')return values.test(r.value)&&(q.set===0||(typeof r.base==='string'&&values.test(r.base)&&typeof r.first==='boolean'));
    if(q.type==='units')return /^\d{1,3}$/.test(r.value);
    if(q.type==='plan')return Object.hasOwn(plans,r.value);
    return ['0','1'].includes(r.value);
  }
  function records(){
    try{
      const rows=JSON.parse(localStorage.getItem(storageKey)||'[]');
      return Array.isArray(rows)?rows.filter(validRecord).slice(-150):[];
    }catch{return [];}
  }
  function save(r){
    try{
      localStorage.setItem(storageKey,JSON.stringify([...records(),r].slice(-150)));
      return '已记入本机学习记录。';
    }catch{return '浏览器未能保存此次记录。';}
  }
  function draft(){
    if(!drafts.has(inputId())){
      const rows=records().reverse().filter(r=>r.id==='energy');
      const previous=drafts.get('energy/3')?.result?.value||rows.find(r=>r.index===3)?.value;
      const original=rows.find(r=>r.index===4&&r.first);
      const base=original?.value||previous||'5|light';
      const first=!rows.some(r=>r.index===4);
      drafts.set(inputId(),{reason:'',value:item.type==='policy'?(item.set?base:'0|light'):'',base,previous:!!previous,first});
    }
    return drafts.get(inputId());
  }
  const paramName=s=>'预留 '+s.split('|')[0]+' · '+priorities[s.split('|')[1]];
  function evaluate(which,value){
    const [reserve,pref]=value.split('|');return sim.evaluate(which,Number(reserve),pref);
  }
  function resultOf(row){
    const q=topicSteps(byId.get(row.id))[row.index], v=row.value;
    if(q.type==='choice')return {ok:+v===q.key,pick:q.options[+v],detail:q.feedback};
    if(q.type==='units'){
      const need=row.index===0?sim.check('AB',20,25,50).spare:-sim.check('AB',32,28,50).spare;
      return {ok:+v===need,pick:q.label+' '+v+' 单位',detail:row.index===0?
        'A、B 共转来 20 ＋ 25 ＝ 45。C 的 50 单位余量只能算一次，剩下 5 单位。这一步只检查了预测值。':
        '最紧张时两处共需 32 ＋ 28 ＝ 60，超过现有余量 10。相对预测多了 15，其中 5 已被原有余量吸收。'};
    }
    if(q.type==='plan'){
      const all=Object.keys(plans).map(p=>sim.check(p,32,28,50));
      const best=all.filter(p=>p.ok).sort((a,b)=>b.gain-a.gain)[0];
      const yours=all.find(p=>p.plan===v);
      return {ok:best.plan===v,pick:plans[v],all,detail:
        (!yours.ok?'两处同时休眠会超出 10 单位。':'')+
        'C 的额外用电随承接量增加，所以要比需求上界。只休眠 A 最差省 1.76 kWh，只休眠 B 最差省 1.84 kWh。按预测值比较时，顺序正好相反。'};
    }
    const run=evaluate(q.set,v);
    const firstBad=run.rows.find(w=>!w.ok);
    return {ok:!run.violations,pick:paramName(v),run,detail:firstBad?
      '第一次超载在 '+firstBad.label+'。'+plans[firstBad.plan]+' 时实际转入 '+firstBad.load+'，C 只有 '+firstBad.c+'，差 '+(-firstBad.spare)+'。先尝试只改一项，再看变化。':
      '这五个窗口都能接下，合计净节电 '+run.gain.toFixed(2)+' kWh。试着只改 1 单位预留，或只改优先顺序，看看能否保持可行并省下更多电。'};
  }
  function drawScene(){
    const d=draft(), i=index;
    const plan=i<2?'AB':d.value;
    const a=high?32:20,b=high?28:25;
    const state=k=>!plan?'待选择':plan.includes(k)?'拟休眠':'保留';
    const card=(k,v)=>'<div class="rs-cell rs-'+k+'"><b>小区 '+k+' · '+state(k)+'</b><span>需求 <strong>'+v+'</strong></span></div>';
    const arrows=['A','B'].map((k,j)=>{
      const path=j?'M470 97 Q464 178 342 219':'M130 97 Q136 178 258 219';
      const on=!plan||plan.includes(k);
      return '<g class="'+(on?'rs-on':'rs-off')+'"><path d="'+path+'"/><path d="'+path+'" marker-end="url(#rsArrow)"/></g>';
    }).join('');
    $('rsDiagram').innerHTML='<svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true"><defs>'+
      '<marker id="rsArrow" refX="8" refY="5" viewBox="0 0 10 10" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5 0 10Z" fill="#80fff0" stroke="none"/></marker></defs>'+
      arrows+'</svg>'+card('A',a)+card('B',b)+'<div class="rs-cell rs-C"><b>共享邻区 C</b><span>可接 <strong>50</strong></span></div>';
    document.querySelectorAll('#rsWork [data-high]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.high===Number(high))));
  }
  function showWork(){
    const side=topic.id!=='energy', q=item;
    let content='<div class="rs-kicker"><span>01　缝合 · 联系已有经验</span><small>教学模拟</small></div><h2>'+(side?q.skill:q.title)+'</h2>';
    if(side){
      content+='<p>'+topic.background+'</p>'+flow(topic.route)+'<p>'+q.situation+'</p>'+table(q.evidence,'本轮证据');
    }else if(index<3){
      content+='<p>'+q.context+'</p><div class="rs-scene-caption"><b>01:00　业务迁移方向</b>'+
        (index===0?'':'<div class="switch"><button data-high="0">按预测</button><button data-high="1">需求上界</button></div>')+
        '</div><div id="rsDiagram" role="group" aria-label="A 和 B 休眠时，只能转给 C"></div>';
      if(index===2)content+='<p class="rs-assume">'+energyRule+'</p>';
    }else{
      content+='<p>'+q.context+'</p>'+flow(['读取预测','选择休眠组合','回放需求','检查余量'])+
        table([['起始','A 预测','B 预测','C 余量'],...sim.windows[q.set].map(w=>[w.label,w.a,w.b,w.c])],'决策前可见的数据 · 每行一小时')+
        '<p class="rs-assume">'+rule+'</p><details class="rs-note"><summary>计分口径与模型边界</summary><p>'+energyRule+
        '这里只检查统一资源单位的容量，默认覆盖合格，A、B 开启时各自能服务自己的用户。不同小时相互独立。</p></details>';
    }
    content+='<div class="rs-analogy"><b>和调度怎么联系？</b><p>'+q.analogy+'</p></div>';
    const ref=window.ATLAS_DATA.find(c=>c.id===topic.map);
    content+='<div class="rs-return"><a href="#city/'+ref.id+'">地图对照 · '+ref.short+' ↗</a>'+
       (side?'<a href="#research/energy/1">回到节能主线 →</a>':'<a href="#city/cluster/demo">先试三小区演示 ↗</a>')+'</div>';
    $('rsWork').innerHTML=content;
    if($('rsDiagram')){
      for(const btn of $('rsWork').querySelectorAll('[data-high]'))btn.onclick=()=>{high=btn.dataset.high==='1';drawScene();};
      drawScene();
    }
  }

  const gainText=run=>run.gain===null?'不计分':run.gain.toFixed(2)+' kWh';
  const planText=p=>({none:'都开',A:'A',B:'B',AB:'A+B'}[p]);
  function policyEditor(d){
    const frozen=item.set&&d.first;
    const [n,p]=d.value.split('|');
    return (item.set?'<p class="rs-frozen">'+(frozen?
      (d.previous?'已锁定第 4 步的规则。':'还没有第 4 步记录，先用示例规则。')+'初次回放后可以调整。':
      '已看过体育场数据。下面属于调参复盘。')+'</p>':'')+
      '<div class="rs-editor"><label for="rsReserve">预留容量 <output id="rsValue" for="rsReserve">'+n+'</output> 单位</label>'+
      '<input type="range" min="0" max="20" step="1" id="rsReserve" value="'+n+'" '+(frozen?'disabled':'')+'>'+
      '<label for="rsPriority">单独休眠的优先顺序</label><select id="rsPriority" '+(frozen?'disabled':'')+'>'+
      Object.entries(priorities).map(([k,title])=>'<option value="'+k+'" '+(k===p?'selected':'')+'>'+title+'</option>').join('')+
      '</select></div><div id="rsPreview" aria-label="按预测拟定的休眠方案"></div>';
  }
  function policyPreview(){
    const d=draft();
    d.value=$('rsReserve').value+'|'+$('rsPriority').value;
    $('rsValue').textContent=$('rsReserve').value;
    const run=evaluate(item.set,d.value);
    $('rsPreview').innerHTML='<b>拟休眠的小区</b><div>'+run.rows.map(r=>'<span>'+r.label+'<strong>'+planText(r.plan)+'</strong></span>').join('')+'</div>';
  }
  function showTask(){
    const q=item, d=draft();
    if(d.result){feedback();return;}
    let fields='';
    if(q.type==='units'){
      fields='<label for="rsNumber">'+q.label+'（单位）</label><input id="rsNumber" type="number" inputmode="numeric" min="0" max="999" required step="1" placeholder="填入你的计算结果">';
    }else if(q.type==='policy')fields=policyEditor(d);
    else{
      const options=q.type==='plan'?Object.entries(plans):Object.entries(q.options);
      fields='<fieldset><legend>选择你的方案</legend>'+options.map(([k,s])=>'<label><input name="rsOption" type="radio" value="'+k+'" required '+(d.value===k?'checked':'')+'>'+s+'</label>').join('')+'</fieldset>';
    }
    $('rsTask').innerHTML='<div class="rs-kicker"><span>02　输出 · 独立尝试</span><small>'+ (index+1)+' / '+topicSteps(topic).length+'</small></div>'+
      '<h2>'+q.question+'</h2><form id="rsForm">'+fields+
      '<label for="rsReason">用一句话写下你的依据</label><textarea id="rsReason" rows="3" maxlength="200" required placeholder="'+(q.hint||'哪一条数据决定了你的判断？')+'"></textarea>'+
      '<button class="primary block" type="submit">'+(q.type==='policy'?'运行规则，查看反馈':'提交判断，查看反馈')+' →</button></form>'+
      '<p class="rs-fine">网页核对结果。文字依据只留在当前页面，你可以在核对后发回对话讨论。</p>';
    const reason=$('rsReason');
    reason.value=d.reason;
    reason.oninput=()=>{d.reason=reason.value;reason.setCustomValidity('');};
    if($('rsNumber')){
      $('rsNumber').value=d.value;
      $('rsNumber').oninput=e=>d.value=e.target.value;
    }
    for(const input of $('rsForm').querySelectorAll('[name=rsOption]'))input.onchange=()=>{
      d.value=input.value;if(q.type==='plan')drawScene();
    };
    if(q.type==='policy'){
      $('rsPriority').onchange=$('rsReserve').oninput=policyPreview;
      policyPreview();
    }
    $('rsForm').onsubmit=e=>{
      e.preventDefault();
      if(!reason.value.trim()){reason.setCustomValidity('请先写一句自己的判断依据。');reason.reportValidity();return;}
      d.reason=reason.value.trim();
      if(q.type==='units')d.value=String($('rsNumber').valueAsNumber);
      if(q.type==='policy')policyPreview();
      const row={id:topic.id,index,value:d.value,time:Date.now()};
      if(q.set===1)Object.assign(row,{base:d.base,first:d.first});
      if(!validRecord(row))return;
      d.result=row;d.note=save(row);
      // A new development rule may replace a preview, never a completed transfer.
      if(q.set===0&&!drafts.get('energy/4')?.result)drafts.delete('energy/4');
      feedback();progress();focusTask();
    };
  }
  function focusTask(){
    const target=$('rsTask');
    target.focus({preventScroll:true});
    if(target.getBoundingClientRect().top<0||matchMedia('(max-width: 840px)').matches)target.scrollIntoView({block:'start'});
  }
  function breakdown(r,x){
    if(item.type==='units'){
      const amount=index===0?45:60;
      return '<div class="rs-meter"><b>转入 '+amount+' / 可接 50</b><div><i></i><em></em><span>50</span></div></div>';
    }
    if(item.type==='plan')return table([['休眠选择','最多转入','最差净节电'],...x.all.map(p=>[plans[p.plan],p.load,p.ok?gainText(p):'超出 '+(-p.spare)])]);
    if(item.type==='choice')return flow(['核对条件',item.skill,x.ok?'本轮通过':'复查证据']);
    const run=x.run;
    const summary=(label,u)=>[label,u.violations+' / 5',u.shortage,gainText(u)];
    const prior=records().reverse().find(a=>a.id===r.id&&a.index===r.index&&a.time!==r.time);
    const rows=[['对照','超载次数','总缺口','净节电'],summary('全部开启',{violations:0,shortage:0,gain:0}),summary('零预留¹',evaluate(item.set,'0|light'))];
    if(item.set===1)rows.push(summary('首次迁入规则',evaluate(1,r.base)));
    if(prior&&prior.value!==r.value)rows.push(summary('上次尝试',evaluate(item.set,prior.value)));
    rows.push(summary('本次',run));
    return table(rows,'同一批模拟窗口的对照')+
      '<p class="rs-fine">¹ 零预留时，单独休眠优先预测需求较小的，平局选 A。缺口单位为业务量。</p>'+
      (item.set===1?'<p class="rs-fine">首次迁入 · '+paramName(r.base)+'。对照表各行均用体育场数据回放。</p>':'')+
      '<details class="rs-note"><summary>核查每小时的回放数据</summary>'+
      table([['时刻','休眠','实际 A/B','转入 / 可接'],...run.rows.map(w=>[w.label,planText(w.plan),w.realA+' / '+w.realB,w.load+' / '+w.c+(w.ok?'':' ×')])])+'</details>';
  }
  function feedback(){
    const d=draft(), r=d.result, x=resultOf(r), policy=item.type==='policy';
    const last=index===topicSteps(topic).length-1;
    const tag=policy?(x.ok?'五次均可承接':'有 '+x.run.violations+' 次超载'):(x.ok?'判断正确':'需要再核对');
    let next=last?(policy?'<a class="primary block" href="#research/tasks/1">迁移到模型训练 →</a>':
      '<a class="primary block" href="#research/energy/1">回到节能主线 →</a>'):
      '<a id="rsNext" class="primary block" href="'+route(topic.id,index+2)+'">下一步 · '+topicSteps(topic)[index+1].name+' →</a>';
    $('rsTask').innerHTML='<div class="rs-kicker"><span>03　反馈 · 验证你的方案</span><small>'+(index+1)+' / '+topicSteps(topic).length+'</small></div>'+
      '<h2 class="'+(x.ok?'rs-good':'rs-bad')+'">'+tag+'</h2><p><strong>你的方案　'+x.pick+'</strong></p><p class="answerQuote" id="rsMyWords"></p>'+
      breakdown(r,x)+'<p class="rs-explain" role="status">'+x.detail+'</p>'+
      (policy?'<p class="rs-fine">'+(r.first?'首次跨场景回放。':item.set?'已看过数据，属于调参复盘。':'开发组试验。')+'样本内可行不代表全局最优或现网安全。</p>':'')+
      '<div class="rs-actions"><button class="light" id="rsRetry">'+(policy?'调整规则再跑':'再试一次')+'</button><button class="textbtn" id="rsDiscuss">发回对话点评 ↗</button></div>'+
      next+'<p class="rs-fine">'+d.note+' <a href="#history">学习记录 →</a></p>'+
      (policy?'<div class="rs-files"><button id="rsDownload" class="textbtn">下载实验记录</button><a href="sleep_experiment.py" download>下载 Python 练习 ↧</a></div>':'');
    $('rsMyWords').textContent=d.reason;
    if(item.type==='units'){
      $('rsTask').querySelector('.rs-meter i').style.width=(index?50:45)/60*100+'%';
      $('rsTask').querySelector('.rs-meter em').style.width=(index?10:0)/60*100+'%';
    }
    $('rsRetry').onclick=()=>{
      if(item.set===1)d.first=false;
      delete d.result;
      if(!policy){d.value='';d.reason='';}else d.reason='';
      if($('rsDiagram'))drawScene();
      showTask();focusTask();
    };
    $('rsDiscuss').onclick=()=>$('research').dispatchEvent(new Event('research-review'));
    if($('rsDownload'))$('rsDownload').onclick=()=>download(r,x,d.reason);
  }
  function download(r,x,reason){
    const variant=r.index===3?'普通夜间开发组':(r.first?'体育场首次迁移':'体育场调参复盘');
    const lines=['无线休眠实验 · '+variant,new Date(r.time).toLocaleString('zh-CN'),'',
      '这是独立的一小时教学样本。覆盖合格，C 始终开启。',rule,energyRule,'',
      '本轮设置　'+x.pick,'我的预判　'+reason,'',
      '时刻 | A/B 预测 | C 余量 | 休眠 | A/B 回放 | 转入 | 超载缺口 | 净节电'];
    for(const w of x.run.rows)lines.push([w.label,w.a+'/'+w.b,w.c,plans[w.plan],w.realA+'/'+w.realB,w.load,Math.max(0,-w.spare),gainText(w)].join(' | '));
    lines.push('',x.detail,'','在相同数据下比较其他尝试');
    for(const u of records().filter(a=>a.id===r.id&&a.index===r.index)){
      const other=resultOf(u);
      lines.push(other.pick+'　超载 '+other.run.violations+' 次　总缺口 '+other.run.shortage+'　净节电 '+gainText(other.run));
    }
    lines.push('','我的复盘','1. 哪一行数据最出乎意料？','2. 只改变一个条件，会发生什么？','3. 哪个新时段还没有用于调参？','',
      '本次模拟无法验证真实覆盖、干扰、唤醒时延、切换开销或运营商收益。');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\n')],{type:'text/plain;charset=utf-8'}));
    a.download='休眠实验-'+variant+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  }

  function progress(){
    const list=records().reverse().filter(r=>r.id===topic.id);
    $('rsSteps').innerHTML=topicSteps(topic).map((s,i)=>{
      const rec=list.find(r=>r.index===i);
      const pass=rec&&resultOf(rec).ok;
      return '<a href="'+route(topic.id,i+1)+'" '+(i===index?'aria-current="step"':'')+' class="'+(pass?'rs-done':'')+'"><i>'+(pass?'✓':i+1)+'</i>'+s.name+'</a>';
    }).join('');
  }
  function sources(){
    const t=topic, head='<div><h3>材料第 '+t.page+' 页 · '+t.owner+'</h3><p>'+titles[t.page-1]+'。</p>'+
      external(pdf+'#page='+t.page,'查看南航公开材料原页')+
      '<p>原文提出的是研究目标。网页的数字、任务和评分规则都是教学设计，不能据此推断项目已上线或达到目标。</p></div>';
    const main='<div><h3>从三小区走向大网</h3><p>原题同时调节关断状态、功率和互操作参数，要求守住覆盖、速率等约束。万级小区小时级求解、同等体验损伤下实验室累计节能增益提升 5% 以上，都是材料中的技术诉求。</p>'+
      '<p>先用四种开关组合做穷举对照。下一步让多个小区共享同一邻区，按共享关系分组，再查组间有没有重复使用容量。最后把固定预留改为按时段预测的余量，在新时段复测。</p></div>'+
      '<div><h3>每次只带一个问题去读</h3><p>'+external('https://www.huawei.com/cn/sustainability/the-latest/stories/building-energy-efficient-5g-networks','湖南移动与华为的工程实践')+'　怎样找到可以接手业务的覆盖区域？</p>'+
      '<p>'+external('https://dspace.networks.imdea.org/bitstream/handle/20.500.12761/883/Processing_ANN_Traffic_Predictions_RAN_Energy_Efficiency_2020_EN.pdf?sequence=1#page=8','Vallero 等 · 流量回放')+'　为什么同样大小的预测误差，在休眠门限附近后果更大？文中的策略通过仿真评估。</p>'+
      '<p>'+external('https://arxiv.org/abs/1706.07094','Letham 等 · 原题参考论文')+'　当每次试验都很贵且指标有噪声，怎样选择下一组参数？这与保证所有情景可行是两个问题。</p></div>';
    const side='<div><h3>可以尝试的方案</h3><p>'+t.method+'</p><h3>如何验收</h3><p>'+t.goal+'</p></div>'+
      '<div><h3>迁移回无线节能</h3><p>'+t.connection+'</p><p>关联地图仅提供业务情境，不表示原项目使用了这里的方法。</p></div>';
    $('rsSources').innerHTML=head+(topic.id==='energy'?main:side);
  }
  function visit(id,step){
    topic=byId.get(id)||topics[0];
    const series=topicSteps(topic);
    index=/^[1-5]$/.test(step||'')&&series[+step-1]?+step-1:0;
    item=series[index];high=false;
    $('rsMore').open=false;
    $('rsOwner').textContent=(topic.id==='energy'?'主线':'迁移练习')+' · 材料第 '+topic.page+' 页 · '+topic.owner;
    $('rsHeading').textContent=topic.title;
    document.title=topic.short+' · '+item.name+' · 无线优化实验室';
    $('rsPicker').value=topic.id;
    progress();showWork();showTask();sources();
  }
  for(const t of topics)$('rsPicker').add(new Option('0'+t.page+'　'+t.short,t.id));
  $('rsPicker').onchange=()=>{location.hash=route($('rsPicker').value,1);};
  function connection(mapId){
    const t=['cluster','sector','sleep','power','forecast'].includes(mapId)?topics[0]:topics.find(v=>v.map===mapId);
    if(t)return {label:t.short,href:route(t.id,1)};
    return null;
  }
  function describe(r){
    const t=byId.get(r.id), q=topicSteps(t)[r.index], res=resultOf(r);
    const status=q.type==='policy'?(res.ok?'容量通过 · '+gainText(res.run):'超载 '+res.run.violations+' 次 · 总缺口 '+res.run.shortage):(res.ok?'判断正确':'需要补练');
    return {日期:new Date(r.time).toLocaleString('zh-CN'),课题:t.short,题目:q.question,判断:res.pick,核对:status,知识点:q.skill,阶段:q.set===1?(r.first?'首次迁移':'复盘'):'练习'};
  }
  function showHistory(){
    const list=records().reverse(), box=$('researchHistory');
    box.replaceChildren();
    if(!list.length)return 0;
    const latest=new Map();
    for(const r of list)if(!latest.has(r.id+r.index))latest.set(r.id+r.index,r);
    let html='<div class="panel summary-atlas"><h3>课题练习 · '+latest.size+' 个小问题，'+list.length+' 次尝试</h3>'+
      '<p>按每题最近一次结果标记待复测项。这里只核对数值、选择和模拟容量，解释与迁移能力需另行讨论。</p>';
    for(const row of latest.values()){
      const info=describe(row);
      html+='<a class="weak-link" href="'+route(row.id,row.index+1)+'">'+info.知识点+' · '+(resultOf(row).ok?'已通过':'待复测')+' →</a>';
    }
    html+='<details><summary>查看逐次实验与反馈</summary>';
    for(const r of list){
      const x=describe(r);
      html+='<div class="ref"><strong>'+x.课题+' · '+x.阶段+' · '+x.知识点+'</strong><p>'+x.判断+' · '+x.核对+'</p><p>'+resultOf(r).detail+'</p><p>'+x.日期+'</p></div>';
    }
    box.innerHTML=html+'</details></div>';return list.length;
  }
  function message(question,review){
    const d=draft(),r=d.result;
    const where='【无线节能练习】研究课题 '+topic.page+' · '+topic.short+' · '+item.name+'。';
    let scene=item.situation||item.context;
    if(item.type==='choice')scene+=' '+item.evidence.map(row=>row.join('/')).join('，')+'。';
    if(item.type==='units'&&index===0)scene+=' 预测 A 为 20，B 为 25。';
    if(topic.id==='energy'&&(index===1||index===2))scene+=' A、B 休眠后都只能转给 C。';
    if(item.type==='plan')scene+=' 每区休眠省2.40，C每单位增耗0.02。';
    if(item.type==='policy')scene=(item.set?'体育场':'夜间')+'五个独立小时，按预测与预留安排，按模拟实际回放。';
    let body='我想问「'+question+'」。请别提前揭晓答案。';
    if(review&&r){
      const x=resultOf(r);
      body='我的方案「'+x.pick+'」，依据「'+d.reason+'」。'+
        (x.run?'回放超载 '+x.run.violations+' 次，总缺口 '+x.run.shortage+'，净节电 '+gainText(x.run)+'。':'')+
        '请核查我的依据，指出需要复测的一点，并只给一道迁移题。';
    }
    return [where,scene+' '+item.question,body,'用调度类比和小图解释。'].join('\n');
  }
  window.Research={visit,connection,history:showHistory,exportRows:()=>records().map(describe),message,clear(){
    localStorage.removeItem(storageKey);drafts.clear();
  }};
})();
