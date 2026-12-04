// The controls and the drawing use the same positions, including on a tilted beam.
const museumBench = (() => {
  const width=640, height=268, ink='#433b39', brass='#d7ab63', wood='#9e6650';
  const jets=[{angle:-2,power:3},{angle:2,power:5}];
  const bulbs=['#e05759','#6ab58a','#689bdc'];
  const lightX=[160,320,480];
  const amber=['#9c572c','#edbd71','#ffdc91'];
  function line(g,points,color=ink,weight=2) {
    g.strokeStyle=color;g.lineWidth=weight;g.beginPath();g.moveTo(...points[0]);
    for(const point of points.slice(1)) g.lineTo(...point);
    g.stroke();
  }
  function box(g,x,y,w,h,r,fill,edge=ink,weight=2) {
    g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();
    if(edge){g.strokeStyle=edge;g.lineWidth=weight;g.stroke();}
  }
  function oval(g,x,y,rx,ry,fill,edge=null,weight=2) {
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=fill;g.fill();
    if(edge){g.strokeStyle=edge;g.lineWidth=weight;g.stroke();}
  }
  function word(g,value,x,y,size,color=ink) {
    g.fillStyle=color;g.font='600 '+size+'px Georgia, serif';g.textAlign='center';g.fillText(value,x,y);
  }
  function plate(g,x,y,w,h,body,inner) {
    box(g,x,y,w,h,13,body);box(g,x+9,y+8,w-18,h-16,8,inner,ink,1.5);
    for(const dx of [5,w-5]) for(const dy of [6,h-6]){
      oval(g,x+dx,y+dy,1.8,1.8,brass);line(g,[[x+dx-1,y+dy+1],[x+dx+1,y+dy-1]],'#664c3d',.8);
    }
  }
  function base(g) {
    const wall=g.createLinearGradient(0,0,0,220);
    wall.addColorStop(0,'#e0cba9');wall.addColorStop(.68,'#f3e5c7');wall.addColorStop(1,'#cab995');
    g.fillStyle=wall;g.fillRect(0,0,width,height);
    for(let x=-30;x<width;x+=94)line(g,[[x,0],[x,208]],'#b8a47f58',1);
    g.fillStyle='#be9876';g.fillRect(0,208,width,60);
    line(g,[[0,209],[640,209]],'#8f795c',2);
    for(let i=0;i<5;i++)line(g,[[0,218+i*13],[640,217+i*13]],'#e4bd8c',1);
    oval(g,320,246,236,10,'#75533738');
  }
  function ballAt(angle,power) {
    return {x:320+angle*power*11,y:209-power*26};
  }
  function jet(g,s,phase,motion) {
    const goal=jets[Math.min(1,s.done)],target=ballAt(goal.angle,goal.power);
    plate(g,63,12,514,217,'#78948a','#d2e4d8');
    for(let x=85;x<565;x+=22)line(g,[[x,25],[x,211]],'#9ebbb185',1);
    for(let y=39;y<210;y+=22)line(g,[[77,y],[562,y]],'#9ebbb185',1);
    if(s.done<2){
      g.setLineDash([5,4]);oval(g,target.x,target.y,21,21,'#fdedb644','#7c5035',2.5);g.setLineDash([]);
      line(g,[[target.x-28,target.y],[target.x-22,target.y]],'#7c5035',2);
      line(g,[[target.x+22,target.y],[target.x+28,target.y]],'#7c5035',2);
    }
    const lift=s.power*26, shift=s.angle*s.power*11;
    if(s.power){
      for(let i=-2;i<=2;i++){
        g.beginPath();g.moveTo(320+i*3,213);g.quadraticCurveTo(320+shift*.45+i*6,211-lift*.55,320+shift+i*10,203-lift);
        g.setLineDash([10,8]);g.lineDashOffset=motion?-phase*42:0;
        g.lineWidth=2;g.strokeStyle='#719e9c';g.stroke();
      }
      g.setLineDash([]);g.lineDashOffset=0;
    }
    box(g,253,230,134,19,6,'#345e58');box(g,277,218,87,17,5,'#86ada0');
    g.save();g.translate(320,223);g.rotate(s.angle*.17);
    box(g,-16,-17,32,21,4,'#487e72');box(g,-19,-20,38,7,2,brass);g.restore();
    for(let i=0;i<3;i++)line(g,[[268+i*7,235],[268+i*7,243]],'#aec2ab',2);
    const bob=motion && s.power?Math.sin(phase*4)*1.3:0;
    g.save();g.translate(s.ballX,s.ballY+bob);g.rotate(s.angle*.24);
    oval(g,0,0,12,12,'#d66e4f',ink,2);g.beginPath();g.arc(-5,-4,12,0,2.1);g.strokeStyle='#ffddb0';g.lineWidth=3;g.stroke();
    oval(g,-3,-5,2.5,2,'#ffe9c1');g.restore();
  }
  function lights(g,s) {
    plate(g,68,10,504,202,'#92755e','#263438');
    g.save();g.beginPath();g.roundRect(78,20,484,183,6);g.clip();
    const centers=[[279,93],[361,93],[320,144]],primaries=['#e4333a','#2bc453','#395ce1'];
    g.globalCompositeOperation='lighter';
    centers.forEach(([x,y],i)=>{
      if(s.mask & (1<<i)){
        const halo=g.createRadialGradient(x,y,58,x,y,72);halo.addColorStop(0,primaries[i]);halo.addColorStop(1,'transparent');
        oval(g,x,y,72,72,halo);
      }else{
        g.setLineDash([3,5]);oval(g,x,y,68,68,'transparent','#66716d',1);g.setLineDash([]);
      }
    });
    g.restore();
    lightX.forEach((x,i)=>{
      const on=!!(s.mask&(1<<i));
      oval(g,x,241,40,5,'#78553a44');
      box(g,x-26,233,52,10,3,'#696455');
      line(g,[[x-18,214],[x-18,230],[x+18,230],[x+18,214]],brass,5);
      g.save();g.translate(x,216);g.rotate((i-1)*.25);
      box(g,-22,-15,44,28,8,'#465957');box(g,-24,-17,48,9,3,on?bulbs[i]:'#827965');g.restore();
      oval(g,x+26,233,5,5,on?bulbs[i]:'#675b4e',ink,1.4);
    });
  }
  function tilt(s) {
    const target=s.done===0?6:9;
    return Math.max(-.23,Math.min(.23,(s.slots[0]+2*s.slots[1]-target)*.042));
  }
  function hook(slot,angle) {
    return {x:320+slot*48*Math.cos(angle),y:117+slot*48*Math.sin(angle)};
  }
  function mass(g,x,y,n,color) {
    const w=28+5*n;
    g.beginPath();g.arc(x,y+3,5,Math.PI,0);g.strokeStyle=ink;g.lineWidth=2.3;g.stroke();
    box(g,x-w/2,y+5,w,21+n*3,4,color);
    word(g,n+' kg',x,y+21,13,'#fff4cf');
  }
  function balance(g,s,drag) {
    box(g,79,18,482,176,10,'#e8ddbd','#a28f73',1.5);
    g.beginPath();g.arc(320,117,75,Math.PI*1.22,Math.PI*1.78);g.strokeStyle='#b8aa8a';g.lineWidth=4;g.stroke();
    for(let i=-3;i<=3;i++){
      const a=i*.14;line(g,[[320+Math.sin(a)*67,117-Math.cos(a)*67],[320+Math.sin(a)*76,117-Math.cos(a)*76]],i===0?'#456e58':'#8c7c63',i===0?3:1.5);
    }
    box(g,246,225,148,19,6,wood);box(g,274,213,92,14,4,brass);
    g.beginPath();g.moveTo(288,214);g.lineTo(316,113);g.quadraticCurveTo(320,107,324,113);g.lineTo(353,214);g.closePath();g.fillStyle='#739988';g.fill();g.strokeStyle=ink;g.lineWidth=2;g.stroke();
    g.save();g.translate(320,117);g.rotate(s.angle);
    line(g,[[0,2],[0,-64]],'#863d35',3);
    box(g,-217,-6,434,12,4,brass);g.restore();oval(g,320,117,8,8,'#f4cb7e',ink);
    for(const sign of [-1,1]) for(let i=1;i<=4;i++){
      const p=hook(i*sign,s.angle);
      oval(g,p.x,p.y,3.8,3.8,'#614939');word(g,i,p.x,p.y-13,15);
      const n=sign<0?(i===3?(s.done===0?2:3):0):s.slots.indexOf(i)+1;
      if(n && !(sign===1 && drag?.weight===n-1)){
        line(g,[[p.x,p.y+3],[p.x,p.y+20]],ink,2);
        mass(g,p.x,p.y+20,n,sign<0?'#6e7460':n===1?'#977047':'#46786d');
      }
    }
    for(let n=1;n<=2;n++)if(!s.slots[n-1] && drag?.weight!==n-1)mass(g,465+(n-1)*55,215,n,n===1?'#977047':'#46786d');
    if(drag?.weight!==undefined)mass(g,drag.x,drag.y-12,drag.weight+1,drag.weight?'#46786d':'#977047');
  }
  function mirror(g,s,faces) {
    box(g,175,229,290,15,5,wood);box(g,249,210,142,19,4,brass);
    plate(g,174,8,292,211,'#855f4a','#a7bab1');
    g.save();g.beginPath();g.roundRect(188,18,264,188,12);g.clip();
    const sky=g.createLinearGradient(190,18,452,200);sky.addColorStop(0,'#d5e0cc');sky.addColorStop(1,'#829e94');
    g.fillStyle=sky;g.fillRect(188,18,264,188);
    const seam=452-264*s.mix/4;
    for(const [i,left,right] of [[0,188,seam],[1,seam,452]]) {
      if(right<=left)continue;
      g.save();g.beginPath();g.rect(left,18,right-left,188);g.clip();
      if(faces.naturalWidth)g.drawImage(faces,i*320,0,320,320,205,1+(i?s.offset*9:0),230,230);
      g.restore();
    }
    if(s.mix>0&&s.mix<4)line(g,[[seam,20],[seam,205]],'#fbe5b778',1.6);
    if(!faces.naturalWidth)word(g,'Preparando el espejo…',320,116,17);
    line(g,[[198,55],[221,27]],'#fff9e385',3);line(g,[[203,65],[231,31]],'#fff9e35c',1.5);g.restore();
    for(let i=0;i<2;i++){
      const x=i?518:122,lit=(i?s.mix:4-s.mix)/4;
      line(g,[[x,232],[x,151],[x+(i?-12:12),133]],'#725b45',8);
      box(g,x-27,231,54,10,4,'#697c6a');
      g.save();g.translate(x+(i?-16:16),127);g.rotate(i?.95:-.95);
      box(g,-19,-9,38,24,7,'#517367');oval(g,0,13,23,11,'#edd19a',ink);
      oval(g,0,13,13,6,lit?amber[Math.round(lit*2)]:'#82776a');g.restore();
    }
  }
  return {width,height,jets,ballAt,tilt,hook,lightX,draw(g,index,s,faces,phase,motion,drag){
    g.save();g.lineCap='round';g.lineJoin='round';base(g);
    if(index===0)jet(g,s,phase,motion);
    else if(index===1)lights(g,s);
    else if(index===2)balance(g,s,drag);
    else mirror(g,s,faces);
    g.restore();
  }};
})();
