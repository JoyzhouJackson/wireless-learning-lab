(() => {
  'use strict';
  // All coordinates refer to the illustration. No timers or network requests here.
  const W=1536, H=1024, tau=2*Math.PI;
  const sites={home:[674,125],metro:[690,845],office:[720,465],
    arena:[1325,117],mall:[1190,420],port:[1320,816]};
  const fade=(x,start,end)=>{
    const t=Math.min(1,Math.max(0,(x-start)/(end-start)));
    return t*t*(3-2*t);
  };
  const pulse=(h,a,b,c,d)=>fade(h,a,b)*(1-fade(h,c,d));

  // The luminous arcs indicate approximate trip directions, not radio links
  // or a measured count of people. A negative weight reverses the direction.
  const trips=[
    ['home','metro',-110,495,h=>pulse(h,5.4,7.5,8,9.9)-pulse(h,16.4,18,22.3,23.9)],
    ['metro','office',1150,765,h=>pulse(h,6,8,9.6,10.8)-pulse(h,15.2,16.9,17.7,19)],
    ['office','mall',898,232,h=>pulse(h,10.2,11.9,12.5,12.7)-pulse(h,12.7,13,13.4,14.8)],
    ['office','arena',865,121,h=>pulse(h,15.8,17.8,18.2,19.2)],
    ['metro','arena',974,536,h=>pulse(h,17.3,18.4,19,20)-pulse(h,20.4,21,21.5,22.4)]
  ];
  function glow(g,x,y,r,color='#ffbb51'){
    const light=g.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,color+'ce');light.addColorStop(.28,color+'58');light.addColorStop(1,color+'00');
    g.fillStyle=light;g.fillRect(x-r,y-r,2*r,2*r);
  }
  // Cache the static night lights once. Facades follow the slant of the roofs.
  function nightLights(){
    const layer=document.createElement('canvas');
    layer.width=W;layer.height=H;
    const g=layer.getContext('2d');
    let seed=17;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    function windows(x,y,width,height,rise,spacing,warm){
      g.save();g.translate(x,y);g.transform(1,rise/width,0,1,0,0);
      for(let j=0;j<height;j+=spacing)for(let i=0;i<width;i+=8){
        if(random()>.4)continue;
        g.globalAlpha=.45+random()*.5;
        g.fillStyle=warm||random()<.4?'#ffdd8b':'#a2edff';
        g.fillRect(i,j,4.5,3.2);
      }
      g.restore();
    }
    for(const face of [
      [731,272,38,266,-5,9],[636,334,29,175,0,9],[789,369,40,135,-5,9],
      [562,459,46,108,-7,9],[519,408,25,116,1,8],[850,400,38,122,0,10],
      [244,469,62,40,-12,10],[410,731,115,44,-17,10],[922,718,33,48,-9,10],
      [648,63,80,45,-15,10,true],[760,42,63,40,-11,10,true],
      [777,124,58,32,-10,10,true],[576,100,85,26,34,10,true],
      [14,660,43,44,-10,12,true],[146,647,59,35,-13,12,true],
      [1044,382,86,36,31,13,true],[1248,393,104,35,-21,13,true]
    ]) windows(...face);
    for(const [x,y] of [[1189,409],[1118,420],[1275,417],[946,187],[474,749],
      [739,859],[417,150],[696,575],[781,590],[1275,787],[1437,784]]){
      glow(g,x,y,53);glow(g,x,y,23,'#ffdf8b');
    }
    const lights=(x,y,u,v,n)=>{
      for(let i=0;i<=n;i++){
        const a=x+(u-x)*i/n, b=y+(v-y)*i/n;
        glow(g,a,b,16);g.fillStyle='#fff1bb';g.fillRect(a-2,b-2,4,4);
      }
    };
    lights(1155,554,1510,683,16);lights(34,301,259,251,12);
    lights(416,568,661,690,11);lights(1010,922,1458,839,16);
    lights(841,228,1104,197,12);lights(1310,486,1394,455,6);
    for(const [x,y] of [[164,27],[231,318],[343,595],[1030,24],[1306,268],[746,246]]){
      glow(g,x,y,16,'#ff613e');g.fillStyle='#ffb594';g.fillRect(x-2,y-2,4,4);
    }
    return layer;
  }
  function lighting(g,h,lights){
    const dusk=pulse(h,16,18.2,18.6,20.5)+pulse(h,4.7,6,6.3,8.3);
    const night=1-pulse(h,4.9,7.3,17.6,20.6);
    if(dusk>0){
      const grad=g.createLinearGradient(0,0,W,H);
      grad.addColorStop(0,'#ffbb51');grad.addColorStop(.57,'#ff794b');grad.addColorStop(1,'#4e4196');
      g.globalAlpha=.26*dusk;g.fillStyle=grad;g.fillRect(0,0,W,H);
    }
    if(night>0){
      g.globalAlpha=.75*night;g.fillStyle='#021437';g.fillRect(0,0,W,H);
      g.globalAlpha=night;g.drawImage(lights,0,0);
    }
    if(h>16&&h<22.7){
      g.globalAlpha=pulse(h,16,18.7,21,22.7);
      g.save();g.translate(1354,80);g.rotate(-.067);g.scale(1,.36);
      glow(g,0,0,194,'#fff1ab');
      g.beginPath();g.arc(0,0,115,0,tau);g.lineWidth=6;g.strokeStyle='#fffbdf';g.stroke();
      g.restore();
    }
    g.globalAlpha=1;
  }
  function drawTrips(g,h,seconds){
    for(const [from,to,cx,cy,weight] of trips){
      const dir=weight(h), strength=Math.abs(dir);
      if(strength<.01)continue;
      const [x,y]=sites[dir>0?from:to], [u,v]=sites[dir>0?to:from];
      g.globalAlpha=strength;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,u,v);
      g.lineWidth=7+6*strength;g.strokeStyle='#082954a8';g.stroke();
      g.lineWidth=2+4*strength;g.strokeStyle='#57eaff';g.stroke();
      for(let i=0;i<4;i++){
        const t=(seconds*.23+i/4)%1, s=1-t;
        // Tapered white arrowheads follow the tangent to the route.
        g.save();g.translate(s*s*x+2*s*t*cx+t*t*u,s*s*y+2*s*t*cy+t*t*v);
        g.rotate(Math.atan2(s*(cy-y)+t*(v-cy),s*(cx-x)+t*(u-cx)));
        g.beginPath();g.moveTo(15,0);g.lineTo(-10,11);g.lineTo(-5,0);g.lineTo(-10,-11);g.closePath();
        g.strokeStyle='#0b5680';g.lineWidth=3;g.stroke();g.fillStyle='#fff';g.fill();
        g.restore();
      }
    }
    g.globalAlpha=1;
  }
  function hotspots(g,zones,seconds){
    for(const {id,load} of zones){
      if(load<=65||!sites[id])continue;
      const [x,y]=sites[id], cycle=(seconds/2)%1, intensity=fade(load,65,115);
      const color=load>100?'#df4236':load>80?'#eb931c':'#009b7f';
      const radius=120+50*intensity;
      g.save();g.translate(x,y);g.scale(1,.59);
      g.globalAlpha=fade(load,65,82);
      glow(g,0,0,radius*1.4,color);
      g.globalAlpha*=.86*(1-cycle);
      g.beginPath();g.arc(0,0,radius*(.72+.48*cycle),0,tau);
      g.lineWidth=8;g.strokeStyle=color;g.stroke();
      g.restore();
    }
  }
  function create(canvas){
    const g=canvas.getContext('2d');
    let lights;
    function paint(minutes,zones,network,seconds=0){
      if(!g||!canvas.width||!canvas.height)return;
      const h=minutes/60;
      if((h<7.3||h>17.6)&&!lights)lights=nightLights();
      g.save();g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
      g.clearRect(0,0,W,H);lighting(g,h,lights);
      if(!network){drawTrips(g,h,seconds);hotspots(g,zones,seconds);}
      g.restore();
    }
    return {paint};
  }
  window.CityMotion=Object.freeze({create});
})();
