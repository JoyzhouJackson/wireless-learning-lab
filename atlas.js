(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const cases = window.ATLAS_DATA;
  const byId = new Map(cases.map(c=>[c.id,c]));
  const number = c => String(cases.indexOf(c)+1).padStart(2,'0');
  const node = (tag,text='',cls='') => {
    const el = document.createElement(tag);
    if(text!=='') el.textContent=text;
    if(cls) el.className=cls;
    return el;
  };
  function button(text,cls,action) {
    const el=node('button',text,cls);
    el.type='button';
    el.onclick=action;
    return el;
  }
  function link(text,url,cls='') {
    const el=node('a',text,cls);
    el.href=url;
    if(url.startsWith('https://')){
      el.target='_blank';
      el.rel='noopener noreferrer';
      el.append(' ↗');
    }
    return el;
  }
  const theme = {'全城':'#183758','节能':'#08745b','调度':'#2256bd','覆盖':'#6948a7','体验':'#b94712','运维':'#0a6982'};
  const pins = new Map(), filters = new Map();
  let current=cases[0], group='全城', mode='brief';
  const mobile=matchMedia('(max-width: 900px)');
  const slice=()=>group==='全城'?cases:cases.filter(c=>c.group===group);
  const color=(e,c)=>e.style.setProperty('--tone',theme[c]);
  $('caseCount').textContent=cases.length;
  for(const name of Object.keys(theme)) {
    const b=button(name,'filter',()=>{
      group=name;
      const list=slice();
      choose(list.includes(current)?current:list[0],false);
    });
    color(b,name);
    filters.set(name,b);
    $('filters').append(b);
  }
  for(const c of cases) {
    const pin=button('','pin',()=>choose(c));
    pin.append(node('b',number(c)),node('span',c.short));
    pin.title=number(c)+' · '+c.title;
    pin.setAttribute('aria-label',pin.title);
    color(pin,c.group);
    pin.style.left=c.x/1536*100+'%';
    pin.style.top=c.y/1024*100+'%';
    pins.set(c.id,pin);
    $('markers').append(pin);
  }
  function centerPoint(){
    if(!$('viewport').classList.contains('zoomed'))return;
    const pin=pins.get(current.id), view=$('viewport');
    view.scrollTo(pin.offsetLeft-view.clientWidth/2,pin.offsetTop-view.clientHeight/2);
  }
  $('zoomCity').onclick=()=>{
    const zoom=$('viewport').classList.toggle('zoomed');
    $('zoomCity').setAttribute('aria-pressed',String(zoom));
    $('zoomCity').textContent=zoom?'－ 全景':'＋ 放大';
    centerPoint();
  };
  function move(offset){
    const rows=slice();
    choose(rows[(rows.indexOf(current)+offset+rows.length)%rows.length]);
  }
  $('prevSpot').onclick=()=>move(-1);
  $('nextSpot').onclick=()=>move(1);
  $('backToMap').onclick=()=>{
    $('mapColumn').scrollIntoView({block:'start'});
    pins.get(current.id).focus({preventScroll:true});
  };
  function choose(c,jump=true,changeURL=true,tab='brief'){
    if(!$('simulation').hidden)showDemo(false);
    if(group!=='全城'&&group!==c.group)group='全城';
    current=c;
    const rows=slice();
    for(const [n,b] of filters)b.setAttribute('aria-pressed',String(n===group));
    for(const spot of cases){
      const pin=pins.get(spot.id);
      pin.hidden=!rows.includes(spot);
      pin.setAttribute('aria-pressed',String(c===spot));
    }
    if(changeURL && location.hash!=='#city/'+c.id)history.replaceState(null,'','#city/'+c.id);
    $('spotLabel').textContent=number(c)+'   '+c.short;
    $('spotPos').textContent=(rows.indexOf(c)+1)+' / '+rows.length;
    $('badge').textContent=number(c)+'   '+c.group;
    color($('badge'),c.group);
    $('level').textContent=c.level;
    $('place').textContent=c.place+'  ·  '+c.year;
    $('caseTitle').textContent=c.title;
    document.title=c.short+' · 无线网络工程地图';
    render(tab);
    centerPoint();
    if(jump){
      $('info').focus({preventScroll:true});
      if(mobile.matches||$('info').getBoundingClientRect().top<0)$('info').scrollIntoView({block:'start'});
    }
  }
  function visit(slug,action){
    group='全城';
    choose(byId.get(slug)||current,false,false);
    if(slug==='cluster'&&action==='demo')showDemo(true);
  }
  const asleep=new Set();
  function drawDemo(){
    const cap=Number($('capacity').value);
    const load=(asleep.has('A')?20:0)+(asleep.has('B')?25:0);
    for(const [site,demand] of [['A',20],['B',25]]){
      const resting=asleep.has(site), b=$('site'+site);
      b.setAttribute('aria-pressed',String(resting));
      b.textContent=site+(resting?' 休眠':' 运行');
      b.append(node('small',resting?'转出 '+demand:'自担 '+demand));
      $('arrow'+site).classList.toggle('carrying',resting);
      $('load'+site).style.width=(resting?demand/60*100:0)+'%';
    }
    $('boundC').style.left=cap/60*100+'%';
    $('capValue').textContent=cap;
    $('siteC').textContent='邻区 C';
    $('siteC').append(node('small',load+' / '+cap));
    $('siteC').classList.toggle('overload',load>cap);
    $('simOutcome').classList.toggle('overload',load>cap);
    $('simOutcome').textContent='需承接 '+load+' 单位，'+(load>cap?'超出 '+(load-cap)+' 单位。试试唤醒小区，或调整 C 的余量。':load===cap?'C 刚好满载，已没有剩余容量。':'C 还可承接 '+(cap-load)+' 单位。');
  }
  function showDemo(on){
    if(on&&$('viewport').classList.contains('zoomed'))$('zoomCity').click();
    for(const el of [$('markers'),$('filters').parentNode,$('spotLabel').parentNode])el.hidden=on;
    for(const el of [$('transfer'),$('simulation'),$('exitDemo').parentNode])el.hidden=!on;
    if(on){
      asleep.clear();
      $('capacity').value=35;drawDemo();
    }
  }
  for(const id of ['A','B'])$('site'+id).onclick=()=>{
    if(asleep.has(id))asleep.delete(id);else asleep.add(id);
    drawDemo();
  };
  $('capacity').oninput=drawDemo;
  $('exitDemo').onclick=()=>{
    choose(current,false);
    $('mapColumn').scrollIntoView({block:'start'});
  };
  const switchTab=tab=>{
    render(tab);
    if($('info').getBoundingClientRect().top<0)$('info').scrollIntoView({block:'start'});
  };
  for(const b of $('caseTabs').children)b.onclick=()=>switchTab(b.dataset.mode);
  function render(tab){
    mode=tab;
    for(const b of $('caseTabs').children)b.setAttribute('aria-pressed',String(b.dataset.mode===tab));
    const area=$('caseContent');
    area.replaceChildren();
    if(tab==='brief')brief(area,current);
    else if(tab==='proof')proof(area,current);
    else practice(area,current);
  }
  function section(label,content,cls='') {
    const div=node('div','','topic '+cls);
    div.append(node('h3',label));
    if(content)div.append(node('p',content));
    return div;
  }
  function brief(area,c){
    const path=section('技术路线');
    const steps=node('ol','','techflow');
    for(const s of c.steps)steps.append(node('li',s));
    path.append(steps);
    const outcome=section('效果',c.effect,'outcome');
    if(c.id==='root')bars(outcome,'六类根因平均分类准确率 ↑',[['SVM',61.13],['DK-Root',68.30]],100);
    if(c.id==='forecast'){
      bars(outcome,'整体预测误差 ↓',[['基准',34.11],['新模型',19.72]],40);
      bars(outcome,'企事业单位区域预测误差 ↓',[['基准',28.75],['新模型',34.23]],40);
    }
    outcome.append(node('p','怎么读这个结果　'+c.limit,'bound'));
    area.append(section('问题背景',c.background),section('目标',c.goal),section('方法',c.method),path,outcome);
    const foot=node('div','','case-actions');
    foot.append(button('查证据与论文','textbtn',()=>switchTab('proof')),button('做一道迁移题 →','primary',()=>switchTab('practice')));
    area.append(link('原始出处 · '+c.sources[0].name,c.sources[0].url,'main-source'),foot);
    if(['cluster','sector','sleep'].includes(c.id))area.append(link('进入第 01 课 · 用图解验证谁能接手业务 →','#lesson','lesson-link'));
    const study=window.Research?.connection(c.id);
    if(study)area.append(link('课题练习 · '+study.label+' →',study.href,'study-src'));
  }
  function bars(area,caption,values,max){
    const chart=node('div','','result-chart');
    chart.append(node('b',caption));
    for(const [name,num] of values){
      const row=node('div'),track=node('span'),bar=node('i');
      bar.style.width=num/max*100+'%';track.append(bar);
      row.append(node('span',name),track,node('span',num.toFixed(2)+'%'));chart.append(row);
    }
    area.append(chart);
  }
  function proof(area,c){
    const primary=section(c.direct?'研究原文与依据':'项目原文与依据',c.place);
    for(const s of c.sources)primary.append(link(s.name,s.url,'paper-link'));
    primary.append(node('p',c.limit,'bound'));
    area.append(primary);
    const list=section('关联论文 · '+c.papers.length,'除明确注明的直接证据外，不能据此认定项目采用了这些算法。部分出版页需要机构权限，可复制题名检索。');
    for(const p of c.papers){
      const row=node('div','','ref');
      row.append(link(p.title,p.url),node('p',p.year+'  ·  '+p.note));
      list.append(row);
    }
    area.append(list,button('检索全部论文 →','textbtn',()=>openIndex('papers')));
  }

  const storageKey='wireless-learning-lab:atlas:v1';
  const attempts=new Map();
  function records(){
    try{
      const r=JSON.parse(localStorage.getItem(storageKey)||'[]');
      return Array.isArray(r)?r.filter(a=>a&&byId.has(a.id)&&[0,1].includes(a.pick)&&Number.isFinite(a.time)).slice(-150):[];
    }catch{return [];}
  }
  function save(c,pick){
    try{
      const row={id:c.id,time:Date.now(),pick};
      localStorage.setItem(storageKey,JSON.stringify([...records(),row].slice(-150)));
      return '已在本机记下本次选择，文字理由未保存。';
    }catch{return '浏览器未能保存这次记录。';}
  }
  function practice(area,c){
    const trial=attempts.get(c.id)||{pick:null,reason:'',done:false};
    attempts.set(c.id,trial);
    const analogy=section('01　缝合 · 用调度经验理解',c.analogy);
    const path=node('div','','idea');
    path.append(node('span',c.short),node('span','→'),node('span',c.skill));
    analogy.append(path);
    const task=section('02　输出 · 换个条件试试',c.question);
    area.append(analogy,task);
    if(!trial.done){
      const form=node('form');
      const choices=node('fieldset');
      choices.append(node('legend','选一个判断，再写一句理由。'));
      c.choices.forEach((choice,i)=>{
        const label=node('label'), input=node('input');
        input.type='radio'; input.value=String(i);
        input.name='atlasChoice'; input.checked=trial.pick===i; input.required=true;
        input.onchange=()=>trial.pick=i;
        label.append(input,choice);choices.append(label);
      });
      const reason=node('textarea');
      reason.id='atlasReason';reason.maxLength=230;reason.rows=2;reason.required=true;
      reason.placeholder='我这样判断是因为……';reason.setAttribute('aria-label','写一句判断依据');
      reason.value=trial.reason;
      reason.oninput=()=>{trial.reason=reason.value; reason.setCustomValidity('');};
      const send=node('button','核对判断，查看反馈 →','primary block');
      send.type='submit';
      form.append(choices,reason,send);
      form.onsubmit=event=>{
        event.preventDefault();
        if(!reason.value.trim()){
          reason.setCustomValidity('请写一句你的依据。');reason.reportValidity();return;
        }
        trial.reason=reason.value.trim();trial.pick=Number(new FormData(form).get('atlasChoice'));
        trial.done=true;trial.saved=save(c,trial.pick);
        render('practice');
        $('atlasFeedback').focus({preventScroll:true});
        $('atlasFeedback').scrollIntoView({block:'nearest'});
      };
      task.append(form);
      return;
    }
    task.append(node('p','你的选择　'+c.choices[trial.pick],'choice-quote'),node('p',trial.reason,'answerQuote'));
    const ok=trial.pick===c.key;
    const feedback=section('03　反馈 · '+(ok?'判断正确':'再看一遍'+c.skill),c.answer,ok?'outcome':'retry');
    feedback.id='atlasFeedback';feedback.tabIndex=-1;
    feedback.append(node('p','这里只核对选项，理由可发回对话点评。'+trial.saved,'bound'));
    area.append(feedback,button('发回对话，点评理由','primary block',()=>$('city').dispatchEvent(new Event('atlas-review'))));
    const actions=node('div','','case-actions');
    actions.append(button('重新作答','textbtn',()=>{attempts.delete(c.id);switchTab('practice');}),link('查看薄弱点 →','#history'));
    area.append(actions);
  }
  function message(question,review){
    const c=current, trial=attempts.get(c.id);
    const heading='【无线节能练习】工程地图 '+number(c)+' · '+c.title+' '+c.place+'。';
    const body=review&&trial?.done
      ? '迁移题：'+c.question+'\n我选择「'+c.choices[trial.pick]+'」，理由是「'+trial.reason+'」。请点评推理，指出一个薄弱点和一道变式题。'
      : '我想问「'+question+'」。只解释这个问题，先不揭晓练习答案。';
    const context=!review&&!$('simulation').hidden?'教学模拟中 A 有 20，B 有 25，均只能转到 C，C 余量为 '+$('capacity').value+'。当前休眠的小区为 '+([...asleep].join('、')||'无')+'。':'';
    return [heading+context,body,'请用调度类比和一张小图回应这一步。'].join('\n');
  }
  function exportRows(){
    return records().map(r=>{
      const c=byId.get(r.id);
      return {日期:new Date(r.time).toLocaleString('zh-CN'),题目:c.question,判断:c.choices[r.pick],核对:r.pick===c.key?'正确':'需要补练',知识点:c.skill};
    });
  }
  function drawHistory(){
    const arr=records().reverse();
    const area=$('cityHistory');area.replaceChildren();
    if(!arr.length)return 0;
    const latest=new Map();
    for(const r of arr)if(!latest.has(r.id))latest.set(r.id,r);
    const weak=[...latest.values()].filter(r=>byId.get(r.id).key!==r.pick);
    const intro=node('div','','panel summary-atlas');
    intro.append(node('h3','地图练习 · '+latest.size+' 个问题，'+arr.length+' 次判断'));
    intro.append(node('p',weak.length?'最近一次仍需补练，点选下方问题回看。':'每个已练问题的最近一次判断均正确。'));
    for(const r of weak)intro.append(link(byId.get(r.id).skill+' →','#city/'+r.id,'weak-link'));
    const history=node('details');history.append(node('summary','查看每次判断'));
    for(const r of arr){
      const c=byId.get(r.id);
      const row=node('div','','ref');
      row.append(link(number(c)+' '+c.title,'#city/'+c.id),node('p',c.choices[r.pick]+' · '+(r.pick===c.key?'判断正确':'需要补练')+' · '+new Date(r.time).toLocaleString('zh-CN')));
      history.append(row);
    }
    intro.append(history);area.append(intro);
    return arr.length;
  }

  const papers=new Map();
  for(const c of cases)for(const p of c.papers){
    const id=p.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
    if(!papers.has(id))papers.set(id,{...p,owners:[]});
    papers.get(id).owners.push(c);
  }
  const library=window.ATLAS_SEARCH;
  const tabs={cases:'工程问题',papers:'关联论文',clues:'候选题录'};
  let view='cases';
  $('caseIndex').onclick=()=>openIndex('cases');
  $('paperIndex').onclick=()=>openIndex('papers');
  $('atlasClose').onclick=()=>$('atlasDialog').close();
  $('findAtlas').oninput=listResults;
  for(const b of $('libraryTabs').children)b.onclick=()=>openIndex(b.dataset.view);
  function openIndex(key){
    view=key;
    $('atlasDialogTitle').textContent='问题与论文索引';
    $('findAtlas').placeholder=key==='cases'?'搜索问题、技术、地点或证据类型':'搜索论文题名、年份或关键词';
    $('findAtlas').value='';
    for(const b of $('libraryTabs').children)b.setAttribute('aria-pressed',String(b.dataset.view===key));
    listResults();
    if(!$('atlasDialog').open)$('atlasDialog').showModal();
  }
  function locate(c,tab){
    $('atlasDialog').close();group='全城';choose(c,true,true,tab);
  }
  function listResults(){
    const tokens=$('findAtlas').value.trim().toLowerCase().split(/\s+/);
    const matches=(...bits)=>tokens.every(t=>bits.join(' ').toLowerCase().includes(t));
    const results=$('indexResults');
    results.replaceChildren();results.scrollTop=0;
    let n=0;
    if(view==='cases'){
      results.append(node('p','点选问题即可定位到地图。案例年份按项目披露或论文版本标注，多地案例并列展示。','intro-index'));
      for(const c of cases){
        if(!matches(c.title,c.method,c.level,c.place,c.year,c.short,c.group,c.skill,c.goal,c.background,c.effect,number(c)))continue;
        const row=button('','index-case',()=>locate(c,'brief'));
        const num=node('b',number(c));color(num,c.group);
        const head=node('div');
        head.append(node('strong',c.title),node('p',c.group+' · '+c.place+' · '+c.level));
        row.append(num,head);results.append(row);n++;
      }
    }else if(view==='papers'){
      results.append(node('p','收录与点位关联的直接研究和对照论文，含仿真。点题名打开原文或出版页，点编号回到对应案例。','intro-index'));
      for(const p of papers.values()){
        if(!matches(p.title,p.year,p.note,...p.owners.flatMap(c=>[c.place,c.short,c.group])))continue;
        const row=node('div','','ref');
        row.append(link(p.title,p.url),node('p',p.year+' · '+p.note));
        for(const c of p.owners)row.append(button(number(c)+' '+c.short+' →','locate',()=>locate(c,'proof')));
        results.append(row);n++;
      }
    }else{
      const summary=node('div','','intro-index');
      summary.append(node('p','17 组检索得到 8,138 条题录。按 DOI 或规范化标题去重后有 7,463 条，其中 3,258 条标题命中主题，318 条还含实测、部署、城市等线索。'));
      summary.append(node('p','以下只按标题筛选，可能含误匹配和仿真，未逐篇阅读全文或核实作者单位。地图另查了运营商、华为原文和论文，不以标题命中作为入图依据。'));
      const queries=node('details');queries.append(node('summary','查看数据库、检索词与返回数量'));
      for(const [db,q,count] of library.queries)queries.append(node('p',db+' · '+count+' 条 · '+q));
      summary.append(queries);results.append(summary);
      for(const [title,year,url,db] of library.items){
        if(!matches(title,year,db))continue;
        const row=node('div','','ref');
        row.append(link(title,url),node('p',(year||'年份未标')+' · '+db));results.append(row);n++;
      }
    }
    $('matches').textContent=n+' 条';
    if(!n)results.append(node('p','没有匹配的'+tabs[view]+'，请换个关键词。'));
  }
  window.CityAtlas={visit,message,history:drawHistory,exportRows,clear(){localStorage.removeItem(storageKey);attempts.clear();}};
})();
