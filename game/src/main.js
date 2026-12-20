// Comet Courier — game state, flight model (dive-to-bank), input, scenes, menus.
// Core mechanic: DIVING banks comet speed into the BANK meter; CLIMBING spends it,
// and a comet gate only opens when your bank covers its cost. Fly the archipelago,
// deliver star-seed, and light every skyport lighthouse from golden hour to aurora.
(function(){
'use strict';
var canvas=document.getElementById('game'), ctx=canvas.getContext('2d');
var W=1280,H=720;
function fitCanvas(){
  var s=Math.min(window.innerWidth/W,window.innerHeight/H);
  canvas.style.width=Math.floor(W*s)+'px';canvas.style.height=Math.floor(H*s)+'px';
}
window.addEventListener('resize',fitCanvas);fitCanvas();

var params=new URLSearchParams(window.location.search);
var shot=params.get('shot');
if(shot){var hintEl=document.getElementById('hint');if(hintEl)hintEl.style.display='none';}
var world=CC.buildWorld(parseInt(params.get('seed')||'20261220',10));

var state={
  screen:'start', mode:'campaign', modeLabel:'CAMPAIGN', planeIdx:0, routeIdx:0,
  x:0,z:-2600,alt:820,heading:0.35,pitch:0,bankAngle:0,speedKt:128,throttle:0.62,
  bank:38,fuel:100,cargo:6,cargoMax:6,hull:100,score:0,gear:false,flying:true,
  tod:0.40,time:0,dist:0,elapsed:0,weather:CC.WEATHER[0],gates:[],gatesDone:0,gatesTotal:0,
  nextGate:null,phase:'gates',objective:'',objectiveSub:'',message:'',messageUntil:0,
  warning:'',unlocked:[],rivals:[],particles:[],landResult:null,delivered:0,
  altFt:0,windDrift:0,turbPitch:0,turbBank:0,deniedCooldown:0,bankFullTold:false
};
CC.state=state; CC.world=world;

function syncDerived(){state.altFt=Math.max(0,Math.round(state.alt*3.281));}
function say(msg,secs){state.message=msg;state.messageUntil=state.time+(secs||2.6);}

function resetFlight(keepScore){
  var ac=CC.AIRCRAFT[state.planeIdx];
  state.cargoMax=ac.cargo;state.cargo=ac.cargo;
  state.fuel=100;state.hull=100;state.bank=34;state.gear=false;
  state.speedKt=126;state.throttle=0.62;state.pitch=0;state.bankAngle=0;
  state.elapsed=0;state.landResult=null;state.bankFullTold=false;
  if(!keepScore){state.score=0;state.delivered=0;}
  CC.setupRoute(state,world,state.routeIdx);
  var from=state.fromIsl;
  // Start airborne off the departure port, already pointed at gate one.
  var g=state.gates[0];
  state.x=from.x;state.z=from.z-900;state.alt=760;
  state.heading=Math.atan2(g.x-state.x,g.z-state.z);
  state.modeLabel=state.mode==='campaign'?'CAMPAIGN '+(state.routeIdx+1)+'/24':
    (state.mode==='run'?'COMET RUN':'FREE FLIGHT');
  if(state.mode==='free'){
    state.objective='Free flight over the Comet Archipelago';
    state.objectiveSub='36 skyports · 60 landmarks — dive, bank, and thread gates for fun';
  }
  if(state.mode==='run'){
    state.objective='Comet Run: beat Vesper Vane through every gate';
    state.objectiveSub='Clock is running — bank deep, spend bold, land hot';
  }
  syncDerived();
}

var keys={};
window.addEventListener('keydown',function(e){
  keys[e.key.toLowerCase()]=true;CC.Audio.ensure();
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].indexOf(e.key.toLowerCase())>=0)e.preventDefault();
  var k=e.key.toLowerCase();
  if(state.screen==='start'){
    if(k==='enter'||k===' ')startGame();
    if(k==='1')state.mode='campaign';if(k==='2')state.mode='run';if(k==='3')state.mode='free';
    if(k==='['||k==='arrowleft')state.planeIdx=(state.planeIdx+13)%14;
    if(k===']'||k==='arrowright')state.planeIdx=(state.planeIdx+1)%14;
  }else if(state.screen==='fly'){
    if(k==='g'){state.gear=!state.gear;say(state.gear?'Gear down':'Gear up',1.4);}
    if(k==='c'){CC.cycleWeather(state);say('Weather: '+state.weather.name,2);}
    if(k==='t'){state.tod=(state.tod+0.14)%1;say('Time slides on…',1.6);}
    if(k==='r'){resetFlight(true);say('Back on the route',1.8);}
    if(k==='escape'){state.screen='start';}
  }else if(state.screen==='end'){
    if(k==='enter'||k===' '){state.routeIdx=(state.routeIdx+1)%24;state.screen='fly';resetFlight(true);}
    if(k==='escape')state.screen='start';
  }
});
window.addEventListener('keyup',function(e){keys[e.key.toLowerCase()]=false;});
var mouse={x:W/2,y:H/2,down:false,active:false};
function canvasPos(e){
  var r=canvas.getBoundingClientRect();
  return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
}
canvas.addEventListener('mousemove',function(e){var p=canvasPos(e);mouse.x=p.x;mouse.y=p.y;mouse.active=true;});
canvas.addEventListener('mousedown',function(e){
  CC.Audio.ensure();var p=canvasPos(e);mouse.down=true;
  for(var i=0;i<buttons.length;i++){var b=buttons[i];
    if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){b.fn();return;}}
});
window.addEventListener('mouseup',function(){mouse.down=false;});
var buttons=[];
function button(x,y,w,h,label,fn,hot){
  buttons.push({x:x,y:y,w:w,h:h,fn:fn});
  ctx.fillStyle=hot?'rgba(255,180,60,0.92)':'rgba(16,34,66,0.88)';
  ctx.beginPath();ctx.roundRect(x,y,w,h,12);ctx.fill();
  ctx.strokeStyle=hot?'#fff3b0':'rgba(150,210,255,0.65)';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle=hot?'#2b1600':'#eaf6ff';ctx.font='800 17px system-ui,sans-serif';ctx.textAlign='center';
  ctx.fillText(label,x+w/2,y+h/2+6);
}
function startGame(){state.screen='fly';resetFlight(false);say('Dive to bank speed — then climb the gates!',3.4);}

function updateFlight(dt){
  var ac=CC.AIRCRAFT[state.planeIdx];
  state.elapsed+=dt;
  // --- controls: pitch, bank, throttle (keyboard + mouse steer) ---
  var pitchIn=0,bankIn=0;
  if(keys['w']||keys['arrowup'])pitchIn+=1;
  if(keys['s']||keys['arrowdown'])pitchIn-=1;
  if(keys['a']||keys['arrowleft'])bankIn-=1;
  if(keys['d']||keys['arrowright'])bankIn+=1;
  if(mouse.active&&state.screen==='fly'&&!shot){
    var mx=(mouse.x-W/2)/(W/2),my=(mouse.y-H*0.46)/(H/2);
    if(Math.abs(mx)>0.16)bankIn+=CC.clamp(mx,-1,1);
    if(Math.abs(my)>0.20)pitchIn+=CC.clamp(-my,-1,1);
  }
  state.pitch=CC.clamp(state.pitch+pitchIn*dt*0.85,-0.52,0.46);
  if(!pitchIn)state.pitch*=Math.pow(0.35,dt); // gentle return to level
  var targetBank=CC.clamp(bankIn,-1,1)*0.72;
  state.bankAngle+=(targetBank-state.bankAngle)*Math.min(1,dt*4.2);
  if(keys['shift'])state.throttle=CC.clamp(state.throttle+dt*0.55,0,1);
  if(keys['control'])state.throttle=CC.clamp(state.throttle-dt*0.55,0,1);
  CC.applyWeather(state,dt);
  // --- THE BANK: diving fills it, climbing spends it ---
  var diveRate=Math.max(0,-state.pitch)*46*ac.bank*(0.55+state.speedKt/220);
  var climbCost=Math.max(0,state.pitch)*30/ac.bank;
  state.bank=CC.clamp(state.bank+(diveRate-climbCost)*dt,0,100);
  if(state.bank>=99&&!state.bankFullTold){
    state.bankFullTold=true;say('★ BANK FULL — spend it climbing! ★',2.4);CC.Audio.bankFull();
    CC.unlock(state,'Full Comet');
  }
  if(state.bank<70)state.bankFullTold=false;
  // --- speed: throttle, gravity through pitch, drag, gear ---
  var accel=(state.throttle-0.52)*17*ac.speed - state.pitch*34
    - Math.max(0,state.speedKt-150)*0.055 - (state.gear?3.2:0);
  state.speedKt=CC.clamp(state.speedKt+accel*dt,38,238*ac.speed);
  if(state.speedKt<58){state.pitch=CC.clamp(state.pitch-dt*0.5,-0.52,0.46);
    state.warning='STALL — nose down, bank speed';}
  else if(state.fuel<18)state.warning='LOW FUEL — land at any lit skyport';
  else if(state.phase==='land'&&state.speedKt>112)state.warning='TOO FAST TO LAND — throttle back';
  else state.warning='';
  // --- move through the world ---
  var ms=state.speedKt*0.514;
  state.heading+=state.bankAngle*dt*0.62*ac.turn*(105/Math.max(60,state.speedKt));
  state.x+=Math.sin(state.heading)*ms*dt + state.windDrift*dt;
  state.z+=Math.cos(state.heading)*ms*dt;
  state.alt+=Math.sin(state.pitch+(state.turbPitch||0))*ms*dt*1.55;
  state.dist+=ms*dt;
  state.fuel=Math.max(0,state.fuel-dt*(0.16+state.throttle*0.30));
  if(state.fuel<=0)state.throttle=Math.max(0,state.throttle-dt*0.2);
  state.tod=(state.tod+dt*0.0016)%1; // golden hour drifts to aurora night
  CC.updateRivals(state,dt);
  // --- gates ---
  state.deniedCooldown-=dt;
  var res=CC.checkGatePass(state);
  if(res&&res.ok){
    say('☄ GATE LIT +'+res.pts+'  (spent '+res.cost+' bank)',2.8);
    CC.Audio.gateChime();burst(state.x,state.alt,state.z,'#ffe66d');
    if(state.gatesDone===1)CC.unlock(state,'Gatekeeper');
    if(state.gatesDone>=6)CC.unlock(state,'Six Gates Clean');
  }else if(res&&!res.ok&&state.deniedCooldown<=0){
    state.deniedCooldown=2.2;
    say('Gate dark — dive and bank '+res.need+' more!',2.6);CC.Audio.denied();
  }
  // --- terrain / water / landing ---
  var ground=0,nearPort=null;
  world.islands.forEach(function(isl){
    var d=Math.hypot(state.x-isl.x,state.z-isl.z);
    if(d<isl.r){
      var hHere=isl.h*(1-d/isl.r)*0.92;
      if(hHere>ground)ground=hHere;
      if(isl.port>=0&&d<isl.r*0.95)nearPort=isl;
    }
  });
  if(state.alt<=Math.max(ground,4)+6){
    var sink=-Math.sin(state.pitch)*ms;
    if(nearPort&&state.gear&&state.speedKt<118&&sink<26){
      landAt(nearPort,sink);
    }else if(nearPort&&!state.gear&&state.speedKt<118){
      state.alt=ground+26;state.pitch=0.10;say('Gear up! Press G, then settle onto the lights',2.6);
    }else{
      state.hull-=34;state.alt=ground+150;state.pitch=0.16;state.speedKt=Math.max(84,state.speedKt*0.7);
      say(ground>20?'You clipped the island! Hull '+Math.round(state.hull)+'%':'Splash! You porpoised off the sea',3);
      CC.Audio.thud();
      if(state.hull<=0){state.screen='end';state.landResult={grade:'DOWN',label:'The harbour launch tows you in, seed pods soggy but safe',bonus:0};}
    }
  }
  state.alt=CC.clamp(state.alt,2,2600);
  // particles
  state.particles=state.particles.filter(function(p){p.life-=dt;p.x+=p.vx*dt;p.alt+=p.vy*dt;p.z+=p.vz*dt;return p.life>0;});
  CC.Audio.engine(state.throttle,state.speedKt);
  syncDerived();
}
function burst(x,alt,z,color){
  for(var i=0;i<42;i++){
    var a=Math.random()*Math.PI*2,v=26+Math.random()*70;
    state.particles.push({x:x,alt:alt,z:z,vx:Math.cos(a)*v,vy:(Math.random()-0.3)*60,vz:Math.sin(a)*v,life:0.9+Math.random()*0.7,color:color});
  }
}
function landAt(port,sink){
  var centerErr=Math.hypot(state.x-port.x,state.z-port.z)/Math.max(1,port.r)*100;
  var grade=CC.gradeLanding(sink,state.speedKt,centerErr);
  state.landResult=grade;
  var reward=CC.routeReward(state,state.elapsed);
  var deliveredHere=state.phase==='land'&&port===state.toIsl;
  if(deliveredHere){
    port.lit=true;state.delivered++;state.score+=grade.bonus+reward.total;
    CC.unlock(state,'Lighthouse Lighter');CC.unlock(state,'Seed Sower');
    if(grade.grade==='FEATHER')CC.unlock(state,'Feather Landing');
    if(state.tod>0.62)CC.unlock(state,'Aurora Witness');
    CC.Audio.fanfare();burst(state.x,state.alt+60,state.z,'#8affd1');
  }else{
    state.score+=Math.round(grade.bonus*0.4);state.fuel=100;
    say('Touchdown at '+port.name+' — refuelled',3);
  }
  state.screen='end';state.endPort=port;state.endReward=reward;state.endDelivered=deliveredHere;
}

function drawRunwayApproach(){
  if(state.phase!=='land'||!state.toIsl)return;
  var p=CC.project(state,state.toIsl.x,state.toIsl.z,26,W,H);
  if(!p||p.fwd>5200)return;
  var wNear=CC.clamp(680000/p.fwd,300,560), wFar=wNear*0.13;
  var yFar=p.y, yNear=H-92;
  // Asphalt trapezoid with edge lights, threshold bars and centreline.
  ctx.fillStyle='#2e3440';ctx.beginPath();
  ctx.moveTo(p.x-wFar,yFar);ctx.lineTo(p.x+wFar,yFar);
  ctx.lineTo(p.x+wNear,yNear);ctx.lineTo(p.x-wNear,yNear);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.85)';ctx.lineWidth=3;ctx.stroke();
  for(var i=0;i<8;i++){
    var t=i/8,y=CC.lerp(yFar,yNear,Math.pow(t,1.5)),w=CC.lerp(wFar,wNear,Math.pow(t,1.5));
    ctx.fillStyle='#ffd166';
    ctx.beginPath();ctx.arc(p.x-w,y,2.4+t*3.4,0,7);ctx.fill();
    ctx.beginPath();ctx.arc(p.x+w,y,2.4+t*3.4,0,7);ctx.fill();
    if(i<7){var t2=(i+0.45)/8,y2=CC.lerp(yFar,yNear,Math.pow(t2,1.5));
      ctx.fillStyle='rgba(255,255,255,0.92)';
      ctx.fillRect(p.x-3-t2*7,y2,6+t2*14,3+t2*15);}
  }
  for(var b=-3;b<=3;b++){
    ctx.fillStyle='#ffffff';
    ctx.fillRect(p.x+b*wFar*0.24-3,yFar+4,6,Math.max(5,wFar*0.22));
  }
  // PAPI lights: two white, two red = on glidepath.
  for(var q=0;q<4;q++){
    ctx.fillStyle=q<2?'#ffffff':'#ff3355';
    ctx.beginPath();ctx.arc(p.x-wFar-26-q*17,yFar+8,5.5,0,7);ctx.fill();
  }
  ctx.font='900 17px system-ui,sans-serif';ctx.textAlign='center';
  ctx.fillStyle='rgba(8,16,36,0.6)';
  var lab='▼ '+state.toIsl.name+' runway · '+Math.max(0,Math.round(p.fwd))+' m ▼';
  var tw=ctx.measureText(lab).width;ctx.fillRect(p.x-tw/2-10,yFar-44,tw+20,28);
  ctx.fillStyle='#ffe66d';ctx.fillText(lab,p.x,yFar-24);
}
function drawTargetArrow(){
  var g=state.nextGate;if(!g||state.screen!=='fly')return;
  var p=CC.project(state,g.x,g.z,g.alt,W,H);
  var off=!p||p.x<60||p.x>W-60||p.y<80||p.y>H-160;
  if(!off)return;
  var dx=g.x-state.x,dz=g.z-state.z;
  var bearing=Math.atan2(dx,dz)-state.heading;
  var ax=W/2+Math.sin(bearing)*330, ay=H*0.40-Math.cos(bearing)*120;
  ctx.save();ctx.translate(ax,ay);ctx.rotate(bearing);
  ctx.fillStyle='#ffe66d';ctx.beginPath();
  ctx.moveTo(0,-26);ctx.lineTo(15,12);ctx.lineTo(0,4);ctx.lineTo(-15,12);ctx.closePath();ctx.fill();
  ctx.restore();
  ctx.font='800 14px system-ui,sans-serif';ctx.textAlign='center';ctx.fillStyle='#ffe66d';
  ctx.fillText('GATE '+Math.round(Math.hypot(dx,dz))+' m',ax,ay+34);
}
function renderScene(){
  var skyInfo=CC.drawSky(ctx,state,W,H);
  CC.drawSea(ctx,state,W,H,skyInfo.horizon,skyInfo.sky);
  var sorted=world.islands.map(function(isl){
    return {isl:isl,d:Math.hypot(isl.x-state.x,isl.z-state.z)};
  }).sort(function(a,b){return b.d-a.d;});
  sorted.forEach(function(it){CC.drawIsland(ctx,state,it.isl,W,H,skyInfo.sky.night);});
  drawRunwayApproach();
  var gates=state.gates.slice().sort(function(a,b){
    return Math.hypot(b.x-state.x,b.z-state.z)-Math.hypot(a.x-state.x,a.z-state.z);});
  gates.forEach(function(g){if(!g.done)CC.drawGate(ctx,state,g,W,H,g===state.nextGate);});
  state.rivals.forEach(function(r){CC.drawRival(ctx,state,r,W,H);});
  CC.drawCloudsBirds(ctx,state,world,W,H,skyInfo.sky.night);
  state.particles.forEach(function(p){
    var pr=CC.project(state,p.x,p.z,p.alt,W,H);if(!pr)return;
    ctx.fillStyle=p.color;ctx.globalAlpha=CC.clamp(p.life,0,1);
    ctx.beginPath();ctx.arc(pr.x,pr.y,Math.max(1.6,7*pr.scale),0,7);ctx.fill();ctx.globalAlpha=1;
  });
  CC.drawHeroPlane(ctx,state,W,H);
  CC.drawWeatherFx(ctx,state,W,H);
  drawTargetArrow();
}
function wrapText(text,x,y,maxW,lh){
  var words=text.split(' '),line='',yy=y;
  words.forEach(function(wd){
    if(ctx.measureText(line+wd).width>maxW){ctx.fillText(line,x,yy);line=wd+' ';yy+=lh;}
    else line+=wd+' ';
  });
  ctx.fillText(line,x,yy);return yy;
}
function drawStartScreen(){
  renderScene();
  CC.drawCompassTape(ctx,state,W);CC.drawWeatherChip(ctx,state,W);
  CC.drawMinimap(ctx,state,world,W,H);CC.drawBankMeter(ctx,state,W,H);
  buttons=[];
  var x=54,y=120,w=560,h=520;
  CC.panel(ctx,x,y,w,h,22);
  ctx.textAlign='left';
  ctx.fillStyle='#ffe66d';ctx.font='900 52px system-ui,sans-serif';
  ctx.fillText('☄ COMET COURIER',x+30,y+64);
  ctx.fillStyle='#ffffff';ctx.font='800 21px system-ui,sans-serif';
  wrapText('Dive to bank speed. Spend it climbing through the comet gates.',x+30,y+100,w-56,27);
  ctx.fillStyle='#cfe6ff';ctx.font='600 16.5px system-ui,sans-serif';
  wrapText('You carry star-seed between 36 skyports of a golden-hour archipelago. Every delivery lights that island\u2019s lighthouse — fly on into aurora night and light them all.',x+30,y+162,w-56,23);
  ctx.fillStyle='#8affd1';ctx.font='800 13.5px system-ui,sans-serif';
  ctx.fillText(CC.volumeLine(),x+30,y+238);
  // Mode buttons
  CC.MODES.forEach(function(m,i){
    button(x+30+i*172,y+262,160,54,m.name,function(){state.mode=m.id;},state.mode===m.id);
    ctx.fillStyle='#a9c6e8';ctx.font='600 11px system-ui,sans-serif';ctx.textAlign='center';
    ctx.fillText(['24 routes · light ports','time-trial · beat rival','36 ports · no clock'][i],x+30+i*172+80,y+334);
  });
  // Aircraft picker
  var ac=CC.AIRCRAFT[state.planeIdx];
  ctx.textAlign='left';ctx.fillStyle='#ffffff';ctx.font='800 18px system-ui,sans-serif';
  ctx.fillText('Aircraft '+(state.planeIdx+1)+'/14 — '+ac.name,x+30,y+376);
  ctx.fillStyle='#a9c6e8';ctx.font='600 14.5px system-ui,sans-serif';
  ctx.fillText(ac.kind+' · bank ×'+ac.bank.toFixed(2)+' · cargo '+ac.cargo+' seed pods',x+30,y+400);
  button(x+30,y+414,64,42,'◀',function(){state.planeIdx=(state.planeIdx+13)%14;},false);
  button(x+104,y+414,64,42,'▶',function(){state.planeIdx=(state.planeIdx+1)%14;},false);
  // Livery swatches of all 14 aircraft
  CC.AIRCRAFT.forEach(function(a,i){
    ctx.fillStyle=a.accent;ctx.beginPath();
    ctx.roundRect(x+196+i*24,y+420,19,30,5);ctx.fill();
    if(i===state.planeIdx){ctx.strokeStyle='#ffffff';ctx.lineWidth=2.4;ctx.stroke();}
  });
  button(x+30,y+466,300,48,'✈  TAKE OFF  (Enter)',startGame,true);
  ctx.fillStyle='#a9c6e8';ctx.font='600 12.5px system-ui,sans-serif';ctx.textAlign='left';
  ctx.fillText('Route 1 → '+CC.ROUTES[0].to,x+346,y+496);
}
function drawEndScreen(){
  renderScene();
  CC.drawCompassTape(ctx,state,W);CC.drawWeatherChip(ctx,state,W);CC.drawBankMeter(ctx,state,W,H);
  buttons=[];
  var w=620,h=452,x=W/2-w/2,y=104;
  CC.panel(ctx,x,y,w,h,22);
  ctx.textAlign='center';
  var lit=world.islands.filter(function(i){return i.lit;}).length;
  ctx.fillStyle='#ffe66d';ctx.font='900 40px system-ui,sans-serif';
  ctx.fillText(state.endDelivered?'✦ LIGHTHOUSE LIT ✦':'TOUCHDOWN',W/2,y+58);
  ctx.fillStyle='#ffffff';ctx.font='800 21px system-ui,sans-serif';
  ctx.fillText((state.endPort?state.endPort.name:'')+' · '+(state.landResult?state.landResult.grade:''),W/2,y+94);
  ctx.fillStyle='#cfe6ff';ctx.font='600 16.5px system-ui,sans-serif';ctx.textAlign='center';
  wrapText(state.landResult?state.landResult.label:'',W/2,y+128,w-150,23);
  if(state.unlocked.length){
    ctx.fillStyle='#8affd1';ctx.font='800 15px system-ui,sans-serif';
    ctx.fillText('🏆 '+state.unlocked.slice(-3).map(function(a){return a.name;}).join(' · '),W/2,y+182);
  }
  ctx.textAlign='left';ctx.font='700 17px system-ui,sans-serif';ctx.fillStyle='#eaf6ff';
  var rows=[
    ['Gates lit',state.gatesDone+' / '+state.gatesTotal],
    ['Route reward',state.endDelivered?('+'+state.endReward.total+' pts (par bonus '+state.endReward.timeBonus+')'):'—'],
    ['Landing bonus','+'+(state.landResult?state.landResult.bonus:0)+' pts'],
    ['Score',String(state.score)],
    ['Skyports lit',lit+' / 36'],
    ['Deliveries',String(state.delivered)]
  ];
  rows.forEach(function(r,i){
    ctx.fillStyle='#a9c6e8';ctx.fillText(r[0],x+70,y+216+i*30);
    ctx.fillStyle='#ffffff';ctx.textAlign='right';ctx.fillText(r[1],x+w-70,y+216+i*30);ctx.textAlign='left';
  });
  button(W/2-230,y+h-66,270,48,'NEXT ROUTE ▶ (Enter)',function(){
    state.routeIdx=(state.routeIdx+1)%24;state.screen='fly';resetFlight(true);},true);
  button(W/2+60,y+h-66,170,48,'MENU (Esc)',function(){state.screen='start';},false);
}

// ---- deterministic screenshot scenes (?shot=start|play|land|end) ----
function placeAhead(isl,fwd,right,r,h,lit){
  var sh=Math.sin(state.heading),ch=Math.cos(state.heading);
  isl.x=state.x+sh*fwd+ch*right; isl.z=state.z+ch*fwd-sh*right;
  if(r)isl.r=r; if(h)isl.h=h; if(lit!==undefined)isl.lit=lit;
}
function setupShot(kind){
  state.screen='fly';state.time=14.25;state.routeIdx=4;state.planeIdx=0;
  resetFlight(false);
  state.x=0;state.z=0;state.heading=0.42;state.pitch=0.07;state.bankAngle=0.34;
  // Seeded sparkle burst around the hero gate so the cover moment feels alive.
  var sparkRnd=CC.mulberry(2026);
  for(var sp=0;sp<36;sp++){
    var sa=sparkRnd()*Math.PI*2,sr=60+sparkRnd()*170;
    state.particles.push({x:Math.sin(0.42)*1180+Math.cos(sa)*sr,alt:1240+Math.sin(sa)*sr*0.7,
      z:Math.cos(0.42)*1180+Math.sin(sa)*sr*0.4,vx:0,vy:6,vz:0,life:0.75+sparkRnd()*0.25,
      color:sp%3?'#ffe66d':'#8affd1'});
  }
  state.alt=1120;state.speedKt=172;state.throttle=0.78;state.bank=79;state.fuel=86;
  state.score=1840;state.gatesDone=3;state.message='';state.warning='';
  state.tod=0.86;state.weather=CC.WEATHER[1]; // Aurora Veil
  var sh=Math.sin(state.heading),ch=Math.cos(state.heading);
  function ahead(f,r){return {x:sh*f+ch*r,z:ch*f-sh*r};}
  var g1=ahead(1180,60),g2=ahead(2500,-260),g3=ahead(3900,420);
  state.gates=[
    {x:g1.x,z:g1.z,alt:1240,r:158,cost:55,done:false,idx:0},
    {x:g2.x,z:g2.z,alt:1420,r:158,cost:68,done:false,idx:1},
    {x:g3.x,z:g3.z,alt:1580,r:158,cost:80,done:false,idx:2}
  ];
  state.gatesTotal=6;state.nextGate=state.gates[0];state.phase='gates';
  state.objective='Deliver star-seed: Emberfall Port → Aurora Rest';
  state.objectiveSub='Aurora Wedding Rings · bank 79 ≥ gate 55 · par 111s';
  state.modeLabel='CAMPAIGN 5/24';
  // Hero islands: lit port ahead-left, big peak ahead-right, islets between.
  placeAhead(world.islands[2],2700,-1150,760,520,true);
  placeAhead(world.islands[5],3400,1350,900,640,true);
  placeAhead(world.islands[40],1900,1500,420,300,false);
  placeAhead(world.islands[44],2300,-1900,520,380,false);
  placeAhead(world.islands[9],5200,-300,1100,700,true);
  state.toIsl=world.islands[2];
  state.rivals=[{name:'Rival · Vesper Vane',color:'#c77dff',
    x:ahead(1500,760).x,z:ahead(1500,760).z,alt:1210,ph:1.3,speed:120,gate:0}];
  if(kind==='start'){
    state.screen='start';state.tod=0.38;state.weather=CC.WEATHER[0];
    state.planeIdx=0;state.bank=64;state.speedKt=138;state.alt=1050;state.pitch=0.02;
    state.bankAngle=0.16;state.gatesDone=0;state.score=0;
    state.objective='Deliver star-seed: Emberfall Port → Copperfin Port';
    state.objectiveSub='Seed Run 1 · dive to bank, climb through 3 comet gates';
    state.modeLabel='CAMPAIGN 1/24';
  }
  if(kind==='land'){
    state.tod=0.52;state.weather=CC.WEATHER[2];state.planeIdx=3;
    state.alt=270;state.speedKt=84;state.throttle=0.34;state.pitch=-0.07;
    state.bankAngle=0.05;state.bank=34;state.gear=true;state.phase='land';
    state.gates=[];state.nextGate=null;state.gatesDone=5;state.gatesTotal=5;state.score=2960;
    placeAhead(world.islands[2],2150,0,860,250,false);
    state.toIsl=world.islands[2];state.toIsl.name='Aurora Rest';
    state.objective='All gates lit — land at Aurora Rest';
    state.objectiveSub='Gear down · 84 kt · sink gently onto the runway lights';
    state.rivals=[];
  }
  if(kind==='end'){
    state.screen='end';state.tod=0.88;state.weather=CC.WEATHER[1];
    state.planeIdx=4;state.bank=63;state.speedKt=141;state.alt=980;state.pitch=0.08;
    state.gatesDone=6;state.gatesTotal=6;state.score=4120;state.delivered=5;
    state.endPort=world.islands[2];state.endPort.name='Aurora Rest';state.endDelivered=true;
    state.landResult={grade:'FEATHER',label:'Feather landing — the seed pods did not even rattle, and the lighthouse keeper lit the lamp with your star-seed.',bonus:600};
    state.endReward={base:295,timeBonus:148,total:443};
    state.unlocked=[CC.ACHIEVEMENTS[5],CC.ACHIEVEMENTS[23],CC.ACHIEVEMENTS[0]];
    state.gates=[];state.nextGate=null;state.rivals=[];
    state.objective='Delivered: Aurora Rest lighthouse lit ✦';
    state.objectiveSub='Next: Storm Relief to Gilded Shoal · 7 gates · par 129s';
    for(var i=0;i<12;i++)world.islands[i].lit=true;
  }
  syncDerived();
}

var last=performance.now();
function frame(now){
  var dt=Math.min(0.05,(now-last)/1000);last=now;
  if(shot){
    // Frozen deterministic scene for screenshots.
    if(state.screen==='start')drawStartScreen();
    else if(state.screen==='end')drawEndScreen();
    else{buttons=[];renderScene();CC.drawHUD(ctx,state,world,W,H);}
  }else{
    state.time+=dt;
    if(state.screen==='fly')updateFlight(dt);
    else if(state.screen==='start'){
      // Attract mode: slow orbit over the golden archipelago behind the menu.
      state.heading+=dt*0.018;state.tod=0.40+Math.sin(state.time*0.02)*0.05;
      state.bankAngle=Math.sin(state.time*0.4)*0.18;state.pitch=Math.sin(state.time*0.3)*0.03;
      drawStartScreen();
    }else drawEndScreen();
    if(state.screen==='fly'){buttons=[];renderScene();CC.drawHUD(ctx,state,world,W,H);}
  }
  requestAnimationFrame(frame);
}
resetFlight(false);
if(shot)setupShot(shot);
syncDerived();
requestAnimationFrame(frame);
})();
