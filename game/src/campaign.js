// Comet Courier — campaign routes, gate chains, rivals, scoring, achievements.
CC.makeGateChain=function makeGateChain(state,fromIsl,toIsl,count,rnd){
  var gates=[];
  for(var i=0;i<count;i++){
    var t=(i+1)/(count+1);
    var x=CC.lerp(fromIsl.x,toIsl.x,t)+(rnd()-0.5)*900;
    var z=CC.lerp(fromIsl.z,toIsl.z,t)+(rnd()-0.5)*900;
    // Gates climb as the route goes on: early ones are cheap, late ones demand a fat bank.
    var alt=520+t*1050+rnd()*220;
    var cost=Math.round(18+t*52+rnd()*10);
    gates.push({x:x,z:z,alt:alt,r:150,cost:cost,done:false,idx:i});
  }
  return gates;
};
CC.setupRoute=function setupRoute(state,world,routeIdx){
  var route=CC.ROUTES[routeIdx%CC.ROUTES.length];
  var from=world.islands[routeIdx%36], to=world.islands[(routeIdx*7+11)%36];
  var rnd=CC.mulberry(9000+routeIdx*37);
  state.route=route;state.fromIsl=from;state.toIsl=to;
  state.gates=CC.makeGateChain(state,from,to,route.gates,rnd);
  state.gatesDone=0;state.gatesTotal=state.gates.length;
  state.nextGate=state.gates[0];
  state.phase='gates';
  state.weather=CC.weatherForRoute(routeIdx);
  state.objective='Deliver star-seed: '+route.from+' → '+route.to;
  state.objectiveSub=route.name+' · dive to bank, climb through '+route.gates+' comet gates · par '+route.par+'s';
  // Rival courier flies the same chain a little ahead, for spice and a pace ghost.
  state.rivals=[
    {name:'Rival · Vesper Vane',color:'#c77dff',x:from.x+300,z:from.z+500,alt:780,ph:1.3,speed:120,gate:0},
    {name:'Rival · Captain Cormorant',color:'#ff9e6d',x:from.x-700,z:from.z+900,alt:640,ph:4.1,speed:104,gate:0}
  ];
  return route;
};
CC.updateRivals=function updateRivals(state,dt){
  if(!state.rivals)return;
  state.rivals.forEach(function(r){
    var target=state.gates[Math.min(r.gate,state.gates.length-1)]||state.toIsl;
    if(!target)return;
    var tx=target.x,tz=target.z,ta=target.alt||500;
    var dx=tx-r.x,dz=tz-r.z,dist=Math.hypot(dx,dz);
    if(dist<180){r.gate=Math.min(r.gate+1,state.gates.length);return;}
    r.x+=dx/dist*r.speed*dt;r.z+=dz/dist*r.speed*dt;
    r.alt+=CC.clamp(ta-r.alt,-40*dt,40*dt);
  });
};
CC.checkGatePass=function checkGatePass(state){
  var g=state.nextGate;if(!g||state.phase!=='gates')return null;
  var dist=Math.hypot(state.x-g.x,state.z-g.z);
  var altErr=Math.abs(state.alt-g.alt);
  if(dist<g.r&&altErr<g.r*0.95){
    if(state.bank>=g.cost){
      state.bank-=g.cost;g.done=true;state.gatesDone++;
      var pts=250+g.cost*6+(state.bank>50?120:0);
      state.score+=pts;
      state.nextGate=state.gates[state.gatesDone]||null;
      if(!state.nextGate){
        state.phase='land';
        state.objective='All gates lit — land at '+state.toIsl.name;
        state.objectiveSub='Gear down (G), slow under 95 kt, sink gently onto the runway lights';
      }
      return {ok:true,pts:pts,cost:g.cost};
    }
    return {ok:false,need:g.cost-Math.floor(state.bank)};
  }
  return null;
};
CC.unlock=function unlockAchievement(state,name){
  var a=CC.ACHIEVEMENTS.find(function(x){return x.name===name;});
  if(a&&!a.done){a.done=true;state.unlocked.push(a);return a;}
  return null;
};
CC.gradeLanding=function gradeLanding(sinkRate,speedKt,centerErr){
  var score=100-Math.abs(sinkRate)*1.6-Math.max(0,speedKt-80)*0.8-centerErr*0.12;
  if(score>=92)return {grade:'FEATHER',label:'Feather landing — the seed pods did not even rattle',bonus:600};
  if(score>=78)return {grade:'GREASED',label:'Greased it on — harbourmaster applauds',bonus:420};
  if(score>=58)return {grade:'FIRM',label:'Firm arrival, cargo intact',bonus:240};
  if(score>=35)return {grade:'BOUNCED',label:'Bounced twice, still a delivery',bonus:110};
  return {grade:'CRUNCH',label:'Crunch. The lighthouse keeper winces',bonus:30};
};
CC.routeReward=function routeReward(state,elapsed){
  var base=state.route?state.route.reward:150;
  var timeBonus=state.route?Math.max(0,Math.round((state.route.par-elapsed)*4)):0;
  return {base:base,timeBonus:timeBonus,total:base+timeBonus};
};
