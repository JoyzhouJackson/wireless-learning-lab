(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const subjects = [
    ["谁能接手业务？","覆盖与可选小区","资源分配与负载","视频和通话的体验"],
    ["什么时候可以休眠？","用 Python 模拟业务转移","比较常开与阈值规则","唤醒延迟与频繁启停"],
    ["高峰何时到来？","把历史变成特征","昨日同期与树模型","按时间回测误判"],
    ["深度学习有帮助吗？","PyTorch 训练循环","用 GRU 学习时间依赖","Transformer 对照实验"],
    ["哪些小区可以一起休眠？","邻区图与资源冲突","整数规划与滚动优化","小规模 Q-learning 对照"],
    ["怎样交付节能方案？","分区与边界复核","看净节电和回退条件","自动化报告与智能体"]
  ];
  const templates = [
    {a:45,d:20,b:40,c:40,change:"居民楼的需求从 40 升到 45。其他条件保持不变。",title:"余量合计 80，能接下 65 吗？"},
    {a:45,d:20,b:47,c:33,change:"居民楼仍需 45，公园仍需 20。现在 B 的余量是 47，C 是 33。",title:"总余量没变，决策会变吗？"},
    {a:32,d:36,b:38,c:30,change:"居民楼需要 32，公园需要 36。B 的余量是 38，C 是 30。公园业务可以拆分。",title:"公园需求增至 36，A 能休眠吗？"},
    {a:36,d:22,b:34,c:46,change:"居民楼需要 36，公园需要 22。B 的余量是 34，C 是 46。",title:"C 很空，A 就能休眠吗？"},
    {a:36,d:33,b:39,c:28,change:"居民楼需要 36，公园需要 33。B 的余量是 39，C 是 28。",title:"B 有富余，能接住全部业务吗？"}
  ];
  const example = {a:40,d:20,b:40,c:40};
  const choices = {yes:"可以休眠",no:"暂不休眠",unsure:"还不确定"};
  const phases = ["缝合 · 联系已有经验","输出 · 独立判断","反馈 · 核对约束"];
  const topics = ["覆盖限制","总容量","可行分配"];
  let phase = 0, idx = 0, plant = false, usedHint = false, reviewed = false;
  let result = null, dialogMode = "ask", lastRecord = "";
  const storageKey = "wireless-learning-lab:checks:v1";
  const make = (tag, content) => { const el = document.createElement(tag); el.textContent = content; return el; };
  function getRecords(){
    try {
      const list = JSON.parse(localStorage.getItem(storageKey) || "[]");
      if(!Array.isArray(list)) return [];
      return list.filter(i=>i && Number.isInteger(i.caseId) && i.caseId>0 && i.caseId<templates.length &&
        Object.hasOwn(choices,i.decision) && topics.includes(i.topic) && Number.isFinite(i.time) && typeof i.hinted==="boolean" && typeof i.correct==="boolean").slice(-150);
    } catch { $("storageNotice").textContent="浏览器无法读取记录，仍可继续练习。";return []; }
  }
  function saveRecord(){
    if(!idx || reviewed) return;
    const row = {time:Date.now(),caseId:idx,decision:result.decision,correct:result.correct,hinted:usedHint,topic:result.topic};
    try {
      localStorage.setItem(storageKey,JSON.stringify([...getRecords(),row].slice(-150)));
      lastRecord="本次判断已保存在此浏览器。";
    } catch { lastRecord="当前浏览器无法保存记录。"; }
  }
  function drawRecords(){
    const rows = getRecords().reverse();
    $("historyRows").replaceChildren();
    const count=window.CityAtlas.history()+window.DayGuide.history()+window.Research.history();
    $("download").disabled=$("erase").disabled=!rows.length&&!count;
    if(!rows.length){$("historyRows").append(make("p","暂无课程复测记录。完成试学后，可选择「换题复测」。"));return;}
    for(const r of rows){
      const div = make("div","");
      const status=!r.correct?"需要补练":r.hinted?"有提示，待独立复测":"独立判断正确";
      div.append(make("strong","复测 "+r.caseId+" · "+r.topic+"　"+status),make("p",templates[r.caseId].change),make("p",new Date(r.time).toLocaleString("zh-CN")+" · "+choices[r.decision]+(r.hinted?" · 使用了提示":"")));
      $("historyRows").append(div);
    }
  }
  $("download").onclick=()=>{
    const data=getRecords().map(r=>({日期:new Date(r.time).toLocaleString("zh-CN"),题目:templates[r.caseId].change,判断:choices[r.decision],核对:r.correct?"正确":"需要补练",知识点:r.topic,使用提示:r.hinted}));
    data.push(...window.DayGuide.exportRows(),...window.CityAtlas.exportRows(),...window.Research.exportRows());
    data.sort((a,b)=>Date.parse(a.日期)-Date.parse(b.日期));
    const a=make("a","");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json;charset=utf-8"}));
    a.download="无线优化-复测记录.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
  };
  $("erase").onclick=()=>{if(confirm("清空本浏览器中的导览、课程、地图和课题记录？此操作无法撤销。")){localStorage.removeItem(storageKey);window.CityAtlas.clear();window.DayGuide.clear();window.Research.clear();lastRecord="";drawRecords();draw();}};
  for(const [n,[title,...steps]] of subjects.entries()){
    const article=make("article","");article.className="panel";
    const heading=make("div","阶段 0"+(n+1));heading.className="eyebrow";
    const list=make("ol","");
    steps.forEach((label,k)=>{
      const num=n*3+k+1,li=make("li","");li.append(make("b",String(num).padStart(2,"0")));
      if(num===1){const a=make("a",label+"　进入 →");a.href="#lesson";li.append(a);}
      else li.append(label);
      list.append(li);
    });
    article.append(heading,make("h3",title),list);$("topics").append(article);
  }
  function route(){
    const [hash,slug,action]=location.hash.slice(1).split("/");
    const names={guide:"城市导览",lesson:"当前课程",roadmap:"学习路线",history:"学习记录",city:"工程地图",research:"研究课题"};
    const active=Object.hasOwn(names,hash)?hash:"guide";
    for(const id of Object.keys(names))$(id).hidden=id!==active;
    document.body.classList.toggle("showcity",active==="city");
    document.body.classList.toggle("showguide",active==="guide");
    document.title=names[active]+" · 无线优化实验室";
    if($("contact").open)$("contact").close();
    if($("atlasDialog").open)$("atlasDialog").close();
    if($("assumptions").open)$("assumptions").close();
    if(active==="guide")window.DayGuide.visit(slug,action);
    else window.DayGuide.stop();
    if(active==="city")window.CityAtlas.visit(slug,action);
    if(active==="research")window.Research.visit(slug,action);
    document.querySelectorAll("nav a").forEach(a=>a.hash==="#"+active?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
    if(active==="history")drawRecords();
    window.scrollTo(0,0);
  }
  function drawDiagram(){
    const q=phase===0?example:templates[idx];
    $("scene").hidden=plant;$("plant").hidden=!plant;
    $("net").setAttribute("aria-pressed",String(!plant));$("factory").setAttribute("aria-pressed",String(plant));
    $("diagramTitle").textContent=plant?"A 停机后的可选机器":"A 休眠后的可选小区";
    $("caption").textContent=plant?"箭头指向能加工这类工件的机器。每件工件占用一个工时。":"箭头指向可以接手业务的小区。每单位业务消耗相同的资源。";
    $("firstName").textContent=plant?"甲类工件":"居民楼需求";
    $("secondName").textContent=plant?"乙类工件":"公园需求";
    $("example1").textContent=plant?"甲类 → B":"居民楼 → B";
    $("example2").textContent=plant?"乙类 → C":"公园 → C";
    for(const [id,key] of [["firstNum","a"],["secondNum","d"],["roomB","b"],["roomC","c"]]){
      $(id).textContent=q[key];$(id).classList.toggle("changed",q[key]!==example[key]);
    }
  }
  function draw(){
    drawDiagram();
    document.querySelectorAll("#steps li").forEach((li,i)=>{
      li.classList.toggle("done",i<phase);
      if(i===phase)li.setAttribute("aria-current","step");else li.removeAttribute("aria-current");
    });
    ["connect","answer","feedback"].forEach((id,i)=>$(id).hidden=phase!==i);
    $("phase").textContent=phases[phase];$("mode").textContent=phase&&idx?"复测 "+idx:"试学";
    $("problem").textContent=templates[idx].title;$("change").textContent=templates[idx].change+" 小区 A 需要把所有业务转走才能休眠。";
    $("start").textContent=idx?"返回复测题 →":"做一道变式题 →";
    $("footnote").textContent=!phase || !idx?"试学不计入正式记录":phase===1?(reviewed?"重做只作练习，不重复记录。":"核对后仅在本机记录判断结果。"):lastRecord;
    $("nextQuestion").textContent=idx===templates.length-1?"返回例题 →":"换题复测 →";
    $("hintBtn").textContent=$("hint").hidden?"给我一点提示":"收起提示";
  }
  function step(n){
    phase=n;draw();
    if(window.matchMedia("(max-width:795px)").matches){
      (phase===1?document.querySelector(".figure-head"):document.querySelector(".task")).scrollIntoView({block:"start"});
    } else window.scrollTo(0,0);
  }
  $("factory").onclick=()=>{plant=true;drawDiagram();};
  $("net").onclick=()=>{plant=false;drawDiagram();};
  $("start").onclick=()=>{plant=false;step(1);};
  $("back").onclick=()=>step(0);
  $("hintBtn").onclick=()=>{
    usedHint=true;
    $("hint").hidden=!$("hint").hidden;
    $("hint").textContent="先只看居民楼的箭头。把这部分安排好后，两座小区合起来还剩多少容量？";
    draw();
  };
  $("reason").oninput=()=>{$("length").textContent=$("reason").value.length+" / 300";$("error").textContent="";};
  $("answer").onsubmit=e=>{
    e.preventDefault();
    const decision=new FormData(e.currentTarget).get("decision"), reason=$("reason").value.trim();
    if(!decision || !reason){$("error").textContent=!decision?"先选一个判断，没把握可以选「还不确定」。":"请用一句话写下理由或困惑。";if(decision)$("reason").focus();return;}
    const {a,d,b,c}=templates[idx],gap=Math.max(0,a-b),short=Math.max(0,a+d-b-c);
    const possible=!gap&&!short,correct=decision===(possible?"yes":"no"),toB=Math.max(0,d-c);
    result={decision,reason,correct,topic:gap?topics[0]:short?topics[1]:topics[2]};
    $("verdict").textContent=(correct?"判断正确":decision==="unsure"?"一起核对":"再看一眼约束")+" · "+(possible?"可以休眠":"暂不休眠");
    $("diagnosis").textContent=gap?"居民楼只能交给 B。即使公园的业务全给 C，B 也还缺 "+gap+" 单位。":short?"B 可以接下居民楼。但公园业务分给两边后，仍有 "+short+" 单位无处安排。":"先把居民楼的 "+a+" 分给 B。再把公园的 "+toB+" 分给 B，另外 "+(d-toB)+" 分给 C。两边均未超过可用容量。";
    $("barTitle").textContent=gap?"B 能承接的数量 / 居民楼需求":short?"合计余量 / 总需求":"B 的分配量 / 可用容量";
    const numerator=gap?b:short?b+c:a+toB, denominator=gap?a:short?a+d:b;
    $("barValue").textContent=numerator+" / "+denominator;
    $("mathBar").className="meter "+(possible?"pass":"over");
    $("mathBar").replaceChildren();
    const graph=document.createElementNS("http://www.w3.org/2000/svg","svg");
    graph.setAttribute("width","100%");graph.setAttribute("height","14");graph.setAttribute("aria-hidden","true");
    for(const [x,width,color] of [[0,100,possible?"#e0e8f3":"#ec8559"],[0,numerator*100/denominator,possible?"#148673":"#285ed9"]]){
      const r=document.createElementNS(graph.namespaceURI,"rect");
      for(const [attr,v] of Object.entries({x,width:width+"%",height:14,fill:color}))r.setAttribute(attr,v);
      graph.append(r);
    }
    $("mathBar").append(graph);
    $("mathText").textContent=gap?"C 即使有空余，也无法覆盖居民楼。":short?"所有可用资源都分完，仍有需求未满足。":"C 接下 "+(d-toB)+"，可用容量 "+c+"。这只证明本模型中的分配可行。";
    $("quote").textContent="你的理由　"+reason;
    saveRecord();reviewed=true;step(2);
  };
  $("redo").onclick=()=>step(1);
  $("nextQuestion").onclick=()=>{
    idx=(idx+1)%templates.length;plant=false;usedHint=false;reviewed=false;result=null;lastRecord="";
    $("answer").reset();$("reason").oninput();$("hint").hidden=true;step(idx?1:0);
  };
  function plain(text){return text.normalize("NFC").replace(/\r\n?/g,"\n").replace(/[^\S\n]/gu," ").trim();}
  function message(){
    if(!$("research").hidden)return plain(window.Research.message(plain($("question").value),dialogMode==="research"));
    if(!$("guide").hidden)return plain(window.DayGuide.message(plain($("question").value),dialogMode==="guide"));
    if(!$("city").hidden)return plain(window.CityAtlas.message(plain($("question").value),dialogMode==="atlas"));
    const q=phase===0?example:templates[idx], label=phase&&idx?"复测 "+idx:"试学";
    const intro="【无线节能练习】第 01 课 · "+label+"。A 拟休眠，居民楼 "+q.a+" 只能分给 B，公园 "+q.d+" 可分给 B 或 C，B 和 C 余量分别为 "+q.b+" 和 "+q.c+"，每单位消耗相同。";
    const out=dialogMode==="ask"?"我的问题是「"+plain($("question").value)+"」。":"我的判断是「"+choices[result.decision]+"」，理由是「"+plain(result.reason)+"」。"+(usedHint?"我用过提示。":"");
    const ending="请用生产调度类比和一张小图回应这一步。"+(dialogMode==="ask"?"只回答这个问题，别提前揭晓练习答案。":label==="试学"?"试学不计入正式记录。":"请根据作答证据在本地记录反馈，先不教下一知识点。");
    return [intro,out,ending].join("\n");
  }
  function preview(){$("payload").textContent=message();$("sendNote").textContent="";}
  function open(mode){
    if(!$("guide").hidden)window.DayGuide.pause();
    dialogMode=mode;
    $("contactTitle").textContent=mode==="ask"?"向老师提问":"把判断发回原对话";
    $("questionArea").hidden=mode!=="ask";$("preview").open=mode!=="ask";
    preview();$("contact").showModal();if(mode==="ask")$("question").focus();
  }
  $("question").oninput=preview;
  $("askOpen").onclick=()=>open("ask");$("discuss").onclick=()=>open("review");
  $("city").addEventListener("atlas-review",()=>open("atlas"));
  $("guide").addEventListener("guide-review",()=>open("guide"));
  $("research").addEventListener("research-review",()=>open("research"));
  $("dismiss").onclick=()=>$("contact").close();
  function ready(){
    if(dialogMode==="ask"&&!plain($("question").value)){$("sendNote").textContent="请先输入问题。";$("question").focus();return false;}
    return true;
  }
  $("copy").onclick=async()=>{
    if(!ready())return;
    try{await navigator.clipboard.writeText(message());$("sendNote").textContent="已复制，请到学习对话中粘贴并发送。";}
    catch{$("preview").open=true;const r=document.createRange();r.selectNodeContents($("payload"));const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);$("sendNote").textContent="请手动复制选中的内容。";}
  };
  $("launch").onclick=()=>{
    if(!ready())return;
    const msg=message();
    const encoded=btoa(String.fromCharCode(...new TextEncoder().encode(msg))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
    if(encoded.length>1940 || /[\p{Cf}\p{M}\p{Co}\u2800]/u.test(msg)){
      $("sendNote").textContent="文字过长或含特殊格式。请缩短内容，或用「复制内容」手动发送。";return;
    }
    $("sendNote").textContent="请在本机窗口核对。若未弹窗，可复制内容手动发送。网页无法确认送达。";
    window.location.href="wavelab-review://submit/v1/"+encoded;
  };
  window.addEventListener("hashchange",route);
  draw();route();
})();
