(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const model=window.DayModel;
  const point=([x,y])=>[x/1536*100+'%',y/1024*100+'%'];
  const place=(el,coords)=>{[el.style.left,el.style.top]=point(coords);};
  const loc={home:[674,125],metro:[690,845],office:[720,465],arena:[1325,117],mall:[1190,420],port:[1320,816]};
  const paths={home:'cluster',metro:'metro',office:'forecast',arena:'arena',mall:'indoor',port:'port'};
  const lessons=['业务背景','网络构成','城市运行'];
  const keys=['体验与节能的约束','基站、小区和传输路径','按地点与时段判断容量'];
  const packetSteps=[
    ['手机',[1225,439],'你在商场用手机上传视频。应用把视频拆成许多数据包，手机先申请无线资源。','像车间收到一张订单，先要找到能接单的工位。'],
    ['基站',[1010,137],'无线小区是手机接入网络的服务单元，有自己的覆盖范围和可用资源。一个基站可以服务多个小区，负责分配无线资源。站址是放置设备的地点。','像一个车间设有多个工位。停用一个工位，车间的其他工位仍可工作。'],
    ['承载网',[711,433],'数据从基站经承载网送往核心网。图上这段连线代表一条传输路径，实际可能跨越多台设备。','像车间之间的物流通道。即使工位有空，通道堵塞也会拖慢交付。'],
    ['核心网',[412,729],'核心网处理连接和会话。这里跟随的是用户数据，核心网里的用户面功能（UPF）把数据转发到目标数据网络。','像分拨中心根据目的地，把不同订单送往不同出口。'],
    ['应用服务',[230,367],'应用服务器收到视频数据，处理并返回结果。沿途任一段变慢，都可能影响上传。','像订单送达后还要验收。只看出发工位的速度，无法断定是否按时交付。']
  ];
  const sources=[
   ['广西电信与华为 · 梧州现网实践','https://carrier.huawei.com/cn/industry-perspective/adn/success-stories/03'],
   ['3GPP TS 23.501 · 图 4.2.3-2','https://www.etsi.org/deliver/etsi_TS/123500_123599/123501/18.12.00_60/ts_123501v181200p.pdf#page=45'],
   ['浙江移动与华为 · 杭州场馆压力测试','https://www.huawei.com/cn/news/2021/6/5g-best-network-hangzhou-massive-mimo-indoor']
  ];
  const exercises=[
    [
      ['省下了电，能直接推广吗？','试点电耗下降 8%，但忙时掉线率超过合同上限。运营商要求两项都达标。','先在全市推广，再处理掉线','按约定回退，查清原因后再试',1,'掉线率是必须满足的约束。先恢复服务，复核关断时段、承接容量和唤醒策略，再在相近的业务量下比较电耗。','体验达标？|没有达标|回退并复测'],
      ['两种方案，选哪一个？','甲节电 12%，但有一处失去覆盖。乙节电 7%，覆盖、速率与掉线指标均达标。验收要求原覆盖范围不缩小。','选乙，满足约束后再谈节电','选甲，优先比较节电率',0,'先从候选中排除有覆盖缺口的方案。更大的节电率无法补回必需的覆盖。','覆盖约束|排除甲|保留乙']
    ],
    [
      ['关一个小区意味着什么？','同一基站服务甲、乙两个小区。甲暂时休眠，乙仍在正常服务。','甲停了，整个站址都断电了','只知道甲休眠，基站仍在服务乙',1,'小区提供无线接入，基站可以服务多个小区。甲休眠后，还要分别核对覆盖、承接容量和设备实际用电。','一个基站|甲休眠|乙仍服务'],
      ['信号很好，视频还会慢吗？','手机到基站的无线连接正常，但基站到核心网的传输链路拥堵。','仍会慢，先查承载网','信号正常，整个上传路径必然畅通',0,'无线接入只是上传路径的一段。要对齐各段的时间和吞吐量，才能定位瓶颈。','无线正常|承载拥堵|上传仍慢']
    ],
    [
      ['早高峰的资源，够用吗？','切到 08:00。六区容量合计 1,100，需求合计 521。假设每个用户只能由本区服务。','总量足够，六区都能接下','地铁仍有 55 单位需求无法承接',1,'08:00 地铁有 270 人在场，155 人用网，但只能服务 100 人。别处的余量无法替代地铁的无线覆盖。','地铁需求 155|容量 100|缺口 55',480],
      ['散场后，热点还在原地吗？','依次看 19:00 和 21:30。若下一轮只能优先排查一个小区，21:30 应先看哪里？','地铁，客流随散场转移','体育场，沿用开赛时的判断',0,'19:00 体育场需求为容量的 175%。到了 21:30，体育场降到 50%，地铁升到 142%。要随时间重新检查局部容量。','开赛在场内|人群离场|地铁超载',1290]
    ]
  ].map(group=>group.map(([title,prompt,a,b,key,feedback,flow,time])=>({
    title,prompt,choices:[a,b],key,feedback,flow,time
  })));
  const recordKey='wireless-learning-lab:guide:v1';
  const blank=v=>({variant:v,phase:0,pick:null,reason:'',note:''});
  const trials=lessons.map(()=>blank(0));
  let layer=0, minutes=480, live=model.at(480), locked='', component=0;
  let active=false, running=false, frame=0, last=0, prev=0, seconds=0, fraction=0;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let freeze=reduced.matches;
  const canvas=$('trafficLayer');
  const motion=window.CityMotion.create(canvas);
  const nodes=new Map(), stations=[];
  const scene=$('dayScene');
  const small=matchMedia('(max-width: 920px)');
  const link=(label,href)=>'<a class="study-src" target="_blank" rel="noopener noreferrer" href="'+href+'">'+label+' ↗</a>';
  const dayText=t=>t<330||t>=1380?'深夜':t<420?'清晨':t<555?'早高峰':t<690?'上午':t<825?'午间':t<1020?'下午':t<1110?'晚高峰':t<1250?'比赛时段':'散场';
  const zpad=n=>String(n).padStart(2,'0');
  const clock=t=>zpad(Math.floor(t/60))+':'+zpad(t%60);
  const ratio=n=>+(n.toFixed(2))+'%';
  const selected=()=>live.zones.find(z=>z.id===(locked||live.hot));
  const status=z=>z.demand>z.capacity?'high':z.load>80?'busy':'low';
  const samples=Array.from({length:289},(_,i)=>model.at(5*i));
  // Five minutes is 1/12 hour. Integrate the mean of adjacent power readings.
  const energy=[0];
  for(let i=1;i<samples.length;i++){
    energy[i]=energy[i-1]+(samples[i-1].power+samples[i].power)/24;
  }
  let plotted=null;

  // Keep the trend scale unchanged when switching between districts.
  function plot(){
    if(plotted===locked)return;
    plotted=locked;
    const points=samples.map((sample,i)=>{
      const z=sample.zones.find(z=>z.id===(locked||sample.hot));
      return (i*2.5)+','+(58-z.load*.29).toFixed(2);
    });
    const curve='M'+points.join(' L');
    $('lineGraph').setAttribute('d',curve);
    $('areaGraph').setAttribute('d',curve+' L720,58 L0,58 Z');
    $('graphLabel').textContent=locked?selected().name+'需求 / 容量':'各时刻最忙区的需求 / 容量';
  }
  for(const [id,coords] of Object.entries(loc)){
    const el=document.createElement('button');
    el.type='button';el.className='day-zone';
    el.innerHTML='<b></b><strong></strong><small></small>';
    place(el,coords);nodes.set(id,el);
    el.onclick=()=>{pause();locked=locked===id?'':id;update();};
    $('zoneButtons').append(el);
  }
  packetSteps.forEach(([name,coords],i)=>{
    const b=document.createElement('button');b.className='net-stop';
    b.innerHTML='<b>'+(i+1)+'</b>'+name;
    b.onclick=()=>pickComponent(i);
    stations.push(b);place(b,coords);$('packetMap').append(b);
  });
  const networkLine=document.querySelector('#packetMap path.transmission');
  let lineLength=0;
  function paint(){
    if(!active||!canvas.width)return;
    motion.paint(minutes,live.zones,layer===1,seconds);
    if(layer===1){
      if(!lineLength)lineLength=networkLine.getTotalLength();
      const pt=networkLine.getPointAtLength(lineLength*((seconds%5)/5));
      $('packetDot').setAttribute('cx',pt.x);
      $('packetDot').setAttribute('cy',pt.y);
    }
  }
  function sizeCanvas(){
    if(!active)return;
    const w=Math.min(2048,Math.round(scene.clientWidth*Math.min(2,devicePixelRatio||1)));
    if(w>0&&canvas.width!==w){canvas.width=w;canvas.height=Math.round(w*2/3);}
    paint();
  }
  new ResizeObserver(sizeCanvas).observe(scene);
  function tick(now){
    frame=0;
    if(!active||document.hidden)return;
    const dt=last?Math.min(.15,(now-last)/1000):0;
    last=now;
    if(!freeze)seconds+=dt;
    if(running){
      fraction+=dt*30;
      if(fraction>=5){
        const advance=Math.floor(fraction/5)*5;
        fraction-=advance;
        minutes=Math.min(1440,minutes+advance);
        update();
        if(minutes===1440)pause();
      }
    }
    if(now-prev>=40){paint();prev=now;}
    schedule();
  }
  function schedule(){
    if(active&&!frame&&!document.hidden&&(running||!freeze))frame=requestAnimationFrame(tick);
  }
  function pause(){
    running=false;fraction=0;
    $('playDay').setAttribute('aria-pressed','false');
    $('playDay').setAttribute('aria-label','播放一天');
    $('playDay').title='从当前时刻播放到午夜';
    $('playDay').querySelector('path').setAttribute('d','M8 4l12 8-12 8z');
  }
  function stop(){active=false;pause();cancelAnimationFrame(frame);frame=0;last=0;}
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pause();cancelAnimationFrame(frame);frame=0;last=0;}
    else schedule();
  });
  function setMotion(off){
    freeze=off;
    $('toggleMotion').textContent=freeze?'开启动效':'暂停动效';
    $('toggleMotion').setAttribute('aria-pressed',String(freeze));
    if(freeze)pause();else schedule();
  }
  $('toggleMotion').onclick=()=>setMotion(!freeze);
  setMotion(reduced.matches);
  reduced.addEventListener('change',e=>setMotion(e.matches));
  $('playDay').onclick=()=>{
    if(running)return pause();
    if(minutes>=1440)minutes=0;
    update();running=true;
    $('playDay').setAttribute('aria-pressed','true');
    $('playDay').setAttribute('aria-label','暂停播放');$('playDay').title='暂停播放';
    $('playDay').querySelector('path').setAttribute('d','M6 4h4v16H6zM14 4h4v16h-4z');
    schedule();
  };
  function seek(t,follow=false){
    pause();minutes=t;if(follow)locked='';
    update();paint();
  }
  $('dayRange').oninput=e=>seek(+e.target.value);
  $('dayRange').onpointerdown=pause;
  for(const b of document.querySelectorAll('.day-shortcuts button'))b.onclick=()=>seek(+b.dataset.time,true);
  $('returnScene').onclick=()=>scene.scrollIntoView({block:'start'});
  function update(){
    live=samples[minutes/5];
    const z=selected(), hot=live.zones.find(a=>a.id===live.hot);
    const t=clock(minutes);
    $('mobileStats').textContent='全城满足率 '+live.quality.toFixed(1)+'%　功率 '+live.power.toFixed(2)+' kW';
    $('clockTime').textContent=t;$('clockPeriod').textContent=dayText(minutes);
    $('dayRange').value=minutes;
    $('dayRange').setAttribute('aria-valuetext',t+'，'+hot.name+'最忙，需求为容量的'+ratio(hot.load));
    $('timeCursor').setAttribute('x1',minutes/2);$('timeCursor').setAttribute('x2',minutes/2);
    for(const b of document.querySelectorAll('.day-shortcuts button'))b.setAttribute('aria-pressed',String(+b.dataset.time===minutes));
    if(layer!==1)for(const a of live.zones){
      const node=nodes.get(a.id);
      node.dataset.state=status(a);
      node.setAttribute('aria-pressed',String(a.id===locked));
      node.classList.toggle('focus-zone',a.id===z.id);
      node.children[0].textContent=a.name;
      node.children[1].textContent=ratio(a.load);
      node.children[2].textContent=a.people+' 人在场';
      node.title=a.name+' · 需求 '+a.demand+' / 容量 '+a.capacity+' · '+a.people+' 人在场';
    }
    plot();
    if($('nowZone')){
      $('nowZone').textContent=t+'  '+z.name+' · '+(locked?'已选定':'最忙区域');
      $('readout').textContent=z.people+' 人在场，'+z.demand+' 人用网，最多服务 '+z.capacity+' 人。';
      $('flowRate').textContent=z.demand>z.capacity?'缺 '+(z.demand-z.capacity)+' 单位':'余 '+(z.capacity-z.demand)+' 单位';
      $('flowRate').dataset.state=status(z);
      $('servedPart').style.width=z.served/Math.max(z.demand,z.capacity)*100+'%';
      $('lostPart').style.width=(z.demand-z.served)/Math.max(z.demand,z.capacity)*100+'%';
      $('dayQuality').textContent=live.quality.toFixed(1)+'%';
      $('dayPower').textContent=live.power.toFixed(2)+' kW';
      $('dayEnergy').textContent='从零点到 '+t+'，六区累计耗电约 '+energy[minutes/5].toFixed(2)+' kWh。';
      $('dayDemand').textContent=live.served+' / '+live.demand;
      $('followHot').hidden=!locked;
    }
    if($('toCase')){
      const id=!locked&&(minutes<345||minutes>1380)?'cluster':paths[z.id];
      const c=window.ATLAS_DATA.find(e=>e.id===id);
      $('toCase').href='#city/'+id;
      $('toCase').textContent='进入工程地图 · '+c.short+' →';
    }
  }

  function records(){
    try{
      const data=JSON.parse(localStorage.getItem(recordKey)||'[]');
      return Array.isArray(data)?data.filter(r=>r&&[0,1,2].includes(r.stage)&&[0,1].includes(r.v)&&[0,1].includes(r.pick)&&Number.isFinite(r.time)).slice(-150):[];
    }catch{return [];}
  }
  const correct=r=>exercises[r.stage][r.v].key===r.pick;
  function save(row){
    try{
      localStorage.setItem(recordKey,JSON.stringify([...records(),row].slice(-150)));
      return '本机已记下本次选择。';
    }catch{return '本次记录未能写入浏览器。';}
  }
  function exported(){
    return records().map(r=>{
      const q=exercises[r.stage][r.v];
      return {日期:new Date(r.time).toLocaleString('zh-CN'),题目:q.title+' '+q.prompt,判断:q.choices[r.pick],核对:correct(r)?'正确':'需要补练',知识点:keys[r.stage]};
    });
  }
  function drawHistory(){
    const list=records().reverse(), box=$('guideHistory');
    box.replaceChildren();
    if(!list.length)return 0;
    const latest=lessons.map((_,i)=>list.find(r=>r.stage===i));
    const count=latest.filter(r=>r&&correct(r)).length;
    let html='<div class="panel summary-atlas"><h3>城市导览 · 最近一次答对 '+count+' / 3 层</h3>';
    latest.forEach((r,i)=>{
      html+='<a class="weak-link" href="#guide/'+i+'">'+keys[i]+' · '+(!r?'未练习':correct(r)?'已答对':'需要补练')+' →</a>';
    });
    html+='<details><summary>查看导览记录（'+list.length+'）</summary>';
    for(const r of list){
      const q=exercises[r.stage][r.v];
      html+='<div class="ref"><strong>'+q.title+'</strong><p>'+q.choices[r.pick]+' · '+(correct(r)?'答对':'需要补练')+' · '+new Date(r.time).toLocaleString('zh-CN')+'</p></div>';
    }
    box.innerHTML=html+'</details></div>';
    return list.length;
  }
  function progress(){
    const list=records().reverse();
    [...$('stages').querySelectorAll('a')].slice(0,3).forEach((a,i)=>{
      const r=list.find(v=>v.stage===i);
      if(layer===i)a.setAttribute('aria-current','step');
      else a.removeAttribute('aria-current');
      a.classList.toggle('passed',!!r&&correct(r));
      a.querySelector('b').textContent=r&&correct(r)?'✓':i;
    });
    $('layerNumber').textContent='第 '+layer+' 层 · '+lessons[layer];
    [...$('dayPhases').querySelectorAll('span')].forEach((e,i)=>e.classList.toggle('here',i===trials[layer].phase));
  }
  const reading='<div class="reading"><div class="focus-line"><strong id="nowZone"></strong><b id="flowRate"></b></div>'+
    '<div class="demandBar"><i id="servedPart"></i><i id="lostPart"></i></div><p id="readout"></p>'+
    '<div class="totals"><div>全城承接 / 需求<strong id="dayDemand"></strong></div><div>满足率<strong id="dayQuality"></strong></div><div>全城功率<strong id="dayPower"></strong></div></div>'+
    '<p id="dayEnergy"></p>'+
    '<button type="button" class="textbtn" id="followHot" hidden>取消选定，跟随最忙区</button></div>';
  const intro=[
    '<h2>运营商为什么请华为来优化？</h2><p>乘客抱怨早高峰视频卡顿，运营商还想降低电费。假设你是华为无线优化工程师，怎样调整现有基站，才能兼顾这两件事？</p>'+
    '<div class="business-flow"><span>用户<b>反馈卡顿</b></span><i>→</i><span>运营商<b>提出目标</b></span><i>→</i><span>华为团队<b>调参验证</b></span></div>'+
    '<div class="compare-day"><b>从车间调度想起</b><p>就像先守住交期，再安排机器停机省电。网络优化也要先保证覆盖、速率和连接稳定，再考虑让哪些设备休眠。</p></div>'+
    '<p class="prompt-day">拖到 02:00，再回到 08:00。比较全城的需求和功率，看看哪个时段更适合尝试节能。</p>'+reading+
    '<details class="case-detail"><summary>真实项目怎样做？</summary><p>广西电信在梧州按方向识别忙闲。同一基站面向道路和山地的扇区比住宅方向关断更久。若关键指标恶化超过门限，系统可回退设置。</p>'+link(...sources[0])+'</details>',
    '<h2>一条视频怎样从手机传出去？</h2><p>从商场上传一条视频，沿图上的虚线走一遍。点任一编号，查看这一段的工作。</p>'+
    '<div id="netTrail">'+packetSteps.map(([n],i)=>'<button data-hop="'+i+'"><b>'+(i+1)+'</b>'+n+'</button>').join('')+'</div>'+
    '<div id="hopStory"><h3></h3><p></p><div class="compare-day"><b>和调度类比</b><p></p></div></div>'+
    '<div class="hop-actions"><button class="textbtn" id="lastHop">← 上一段</button><button class="light" id="nextHop">下一段 →</button></div>'+
    '<details class="case-detail"><summary>为什么线路上也有编号？</summary><p>第 3 段的承载网连接基站和核心网。这里画的是简化的 5G 独立组网上传路径，虚线代表数据流向，编号代表观察顺序。终端、设备和服务的位置是示意。</p>'+link(...sources[1])+'</details>',
    '<h2>同一座城，哪里先忙起来？</h2><p>先点 08:00，再点 19:00。蓝色箭头表示人流方向。图上的百分数等于需求除以容量。点选一个区域，追踪它一整天的变化。</p>'+
    reading+'<div class="compare-day"><b>从瓶颈工位想起</b><p>订单集中到同一个工位，别处空闲也未必能帮忙。这里每个区域只能服务本区用户，需求超过容量就有缺口。</p></div>'+
    '<details class="case-detail"><summary>工程现场怎样验证？</summary><p>浙江移动与华为曾在杭州奥体中心用 400 多部终端做压力测试，观察上行容量、干扰和容灾。图中赛程和负载曲线均为教学设定。</p>'+link(...sources[2])+'</details>'
  ];
  function pickComponent(i){
    component=i;
    stations.forEach((s,n)=>s.setAttribute('aria-pressed',String(i===n)));
    if(!$('hopStory'))return;
    const [name,,story,other]=packetSteps[i];
    const info=$('hopStory');
    info.querySelector('h3').textContent=(i+1)+' / 5　'+name;
    info.children[1].textContent=story;
    info.querySelector('.compare-day p').textContent=other;
    for(const b of $('netTrail').children)b.setAttribute('aria-pressed',String(+b.dataset.hop===i));
    $('lastHop').disabled=i===0;
    $('nextHop').textContent=i===4?'再走一遍 ↺':'下一段 →';
  }
  function showCoach(){
    const coach=$('dayCoach');
    if(small.matches||coach.getBoundingClientRect().top<0)coach.scrollIntoView({block:'start'});
    coach.focus({preventScroll:true});
  }
  function drawLesson(scroll=false){
    progress();
    const trial=trials[layer], q=exercises[layer][trial.variant], box=$('dayLesson');
    if(!trial.phase){
      box.innerHTML=intro[layer]+'<button class="primary block" id="guideStart">试一次判断 →</button>';
      if(layer===1){
        $('lastHop').onclick=()=>pickComponent(Math.max(0,component-1));
        $('nextHop').onclick=()=>pickComponent((component+1)%5);
        for(const b of $('netTrail').children)b.onclick=()=>pickComponent(+b.dataset.hop);
        pickComponent(component);
      }else $('followHot').onclick=()=>{locked='';update();};
      $('guideStart').onclick=()=>{
        pause();trial.phase=1;
        if(layer===2)seek(q.time,true);
        drawLesson(true);
      };
    }else if(trial.phase===1){
      box.innerHTML='<h2>'+q.title+'</h2><p>'+q.prompt+'</p>'+(layer===2?
        (trial.variant?'<div class="time-compare"><button class="light" data-minute="1140">19:00 开赛</button> → <button class="light" data-minute="1290">21:30 散场</button></div>':
        '<div class="reason-diagram"><span>地铁在场 270 人</span><i>→</i><span>用网 155 人</span><i>→</i><span>容量 100</span></div>'):'')+
        '<form id="guideForm"><fieldset><legend>你会怎样判断？</legend>'+
        [0,1].map(i=>'<label><input name="guideChoice" type="radio" value="'+i+'" required '+(trial.pick===i?'checked':'')+'>'+q.choices[i]+'</label>').join('')+
        '</fieldset><label for="guideReason">用一句话解释依据</label>'+
        '<textarea id="guideReason" rows="3" maxlength="220" required placeholder="我这样判断是因为……"></textarea>'+
        '<button class="primary block" type="submit">核对判断，查看反馈 →</button></form>'+
        '<button class="textbtn centered" id="reviewConcept">回看图解</button>';
      for(const b of box.querySelectorAll('[data-minute]'))b.onclick=()=>{seek(+b.dataset.minute,true);if(small.matches)scene.scrollIntoView({block:'start'});};
      const reason=$('guideReason');reason.value=trial.reason;
      reason.oninput=()=>{trial.reason=reason.value;reason.setCustomValidity('');};
      for(const c of document.getElementsByName('guideChoice'))c.onchange=()=>trial.pick=+c.value;
      $('reviewConcept').onclick=()=>{trial.phase=0;drawLesson(true);};
      $('guideForm').onsubmit=e=>{
        e.preventDefault();pause();
        if(!reason.value.trim()){reason.setCustomValidity('请写一句依据。');reason.reportValidity();return;}
        trial.pick=Number(new FormData(e.target).get('guideChoice'));
        trial.reason=reason.value.trim();
        trial.note=save({time:Date.now(),stage:layer,v:trial.variant,pick:trial.pick});
        trial.phase=2;drawLesson(true);
      };
    }else{
      const ok=q.key===trial.pick;
      const next=layer===2?'<a id="toCase" class="primary block" href="#city">进入工程地图 →</a>':
        '<a class="primary block" id="guideNext" href="#guide/'+(layer+1)+'">下一层 · '+lessons[layer+1]+' →</a>';
      box.innerHTML='<h2>'+(ok?'判断正确':'需要再核对一处')+'</h2>'+
        '<p>'+q.title+'</p><p class="choice-quote">你的判断　'+q.choices[trial.pick]+'</p><p id="ownWords" class="answerQuote"></p>'+
        '<div class="reason-diagram">'+q.flow.split('|').map(s=>'<span>'+s+'</span>').join('<i>→</i>')+'</div>'+
        '<p>'+q.feedback+'</p><p class="guide-note">'+trial.note+'这里只核对选项，文字理由可发回对话点评。</p>'+
        (layer===2?'<p class="prompt-day">拖动时间轴或点选区域，下方入口会推荐对应的工程问题。</p>':'')+next+
        '<div class="hop-actions"><button class="textbtn" id="otherGuide">换题复测</button><button class="textbtn" id="guideSend">发回对话，点评理由 ↗</button></div>'+
        '<button class="textbtn centered" id="reviewConcept">回看图解</button>';
      $('ownWords').textContent=trial.reason;
      $('reviewConcept').onclick=()=>{trial.phase=0;drawLesson(true);};
      $('otherGuide').onclick=()=>{
        const other=blank(1-trial.variant);other.phase=1;trials[layer]=other;
        if(layer===2)seek(exercises[2][other.variant].time,true);
        drawLesson(true);
      };
      $('guideSend').onclick=()=>$('guide').dispatchEvent(new Event('guide-review'));
    }
    update();
    if(scroll)showCoach();
  }
  function visit(slug,action){
    pause();active=true;
    const next=['0','1','2'].includes(slug)?+slug:0;
    if(next!==layer){locked='';component=0;}
    layer=next;
    if(/^(?:[01]\d|2[0-3])[0-5]\d$/.test(action||'')){
      minutes=5*Math.round((60*Number(action.slice(0,2))+Number(action.slice(2)))/5);locked='';
    }
    if(layer===1)locked='';
    $('packetMap').hidden=layer!==1;
    $('zoneButtons').hidden=layer===1;
    $('loadLegend').hidden=layer===1;
    document.title=lessons[layer]+' · 城市导览 · 无线优化实验室';
    drawLesson();pickComponent(component);sizeCanvas();schedule();
  }
  function message(question,review){
    const trial=trials[layer],q=exercises[layer][trial.variant],z=selected();
    const heading='【无线节能练习】城市导览 第 '+layer+' 层 '+lessons[layer]+'。';
    const situation=layer===1?'视频上传路径的「'+packetSteps[component][0]+'」。':
      '教学模拟 '+clock(minutes)+'，'+z.name+'有 '+z.people+' 人，需求 '+z.demand+'，容量 '+z.capacity+'。';
    const body=review&&trial.phase===2?q.prompt+' 我选「'+q.choices[trial.pick]+'」，理由是「'+trial.reason+'」。请点评推理并给一道变式题。':
      situation+(trial.phase===1?'练习条件为「'+q.prompt+'」。':'')+'我的问题是「'+question+'」。先不揭晓练习答案。';
    return heading+'\n'+body+'\n请结合生产调度，用一个小图讲清这一步。';
  }
  $('modelText').innerHTML='<p>虚构的比赛日。六个区域简化成六个独立小区，共 1,000 人。数字按设定的时刻平滑过渡，蓝色箭头示意主要人流方向，不追踪个人。</p>'+
    '<h3>图上的百分数怎么算？</h3><p>每位正在用网的人需要 1 单位。需求除以本区容量，超过 100% 说明有需求未被承接。80% 的分色线只用于教学。每区承接量取需求和容量中较小的值。</p>'+
    '<h3>怎样看体验和用电？</h3><p>全城满足率等于总承接量除以总需求，未模拟实际时延、切换和掉线。每个小区的功率假设为 0.50 kW 加上承接量乘以 0.01 kW。功率随时刻变化，累计耗电量还要考虑时间。</p>'+
    '<p>时间轴每格 5 分钟。每段平均功率乘以 1/12 小时，再从零点逐段相加得到累计用电量（kWh）。点区域固定曲线，再点一次恢复跟随。网络构成图只演示路径，时钟控制城市背景与曲线。</p>'+
    link('华为《Transform》· 区域流量变化','https://www-file.huawei.com/dam/asset/view/ee1aae22db1a434f957f01c9f4844fa7.pdf?la=en#page=9')+
    link('北京联通与华为 · 地铁忙时测量','https://www.huawei.com/cn/news/2024/12/unicom-300mhz-metro');
  $('modelOpen').onclick=()=>{pause();$('assumptions').showModal();};
  $('modelClose').onclick=()=>$('assumptions').close();
  window.DayGuide={visit,pause,stop,message,history:drawHistory,exportRows:exported,clear(){
    localStorage.removeItem(recordKey);lessons.forEach((_,i)=>trials[i]=blank(0));
  }};
})();
