// Comet Courier — weather effects: rain, snow, fog, turbulence, wind drift.
CC.applyWeather=function applyWeather(state,dt){
  var w=state.weather;
  state.windDrift=w.wind*0.55;
  if(w.turb>0&&state.flying){
    state.turbPhase=(state.turbPhase||0)+dt*(2+w.turb*3);
    state.turbPitch=Math.sin(state.turbPhase*1.7)*0.012*w.turb;
    state.turbBank=Math.sin(state.turbPhase*2.3+1)*0.05*w.turb;
  }else{state.turbPitch=0;state.turbBank=0;}
  // Thermals in cinder weather gift a little bank when low over islands.
  if(w.name==='Cinder Thermal'&&state.alt<900)state.bank=CC.clamp(state.bank+dt*2.2,0,100);
};
CC.drawWeatherFx=function drawWeatherFx(ctx,state,W,H){
  var w=state.weather;
  if(w.rain>0){
    var snow=w.name.indexOf('Snow')>=0;
    var rnd=CC.mulberry(4242);
    ctx.lineWidth=snow?2.6:1.6;
    var n=Math.floor(240*w.rain);
    for(var i=0;i<n;i++){
      var rx=(rnd()*W+state.time*(snow?36:190)*(0.4+rnd()))%W;
      var ry=(rnd()*H+state.time*(snow?130:760)*(0.5+rnd()*0.7))%H;
      if(snow){
        ctx.fillStyle='rgba(255,255,255,0.85)';
        ctx.beginPath();ctx.arc(rx,ry,1.6+rnd()*2.2,0,7);ctx.fill();
      }else{
        ctx.strokeStyle='rgba(190,220,255,0.55)';
        ctx.beginPath();ctx.moveTo(rx,ry);ctx.lineTo(rx-7,ry+24);ctx.stroke();
      }
    }
  }
  if(w.fog>0){
    var g=ctx.createLinearGradient(0,H*0.3,0,H);
    g.addColorStop(0,'rgba(225,235,245,'+(0.10*w.fog)+')');
    g.addColorStop(0.55,'rgba(225,235,245,'+(0.42*w.fog)+')');
    g.addColorStop(1,'rgba(215,228,242,'+(0.22*w.fog)+')');
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // Drifting fog banks.
    for(var b=0;b<5;b++){
      var fx=((b*317+state.time*22)%(W+420))-210, fy=H*(0.44+b*0.09);
      var fg=ctx.createRadialGradient(fx,fy,10,fx,fy,300);
      fg.addColorStop(0,'rgba(240,246,252,'+(0.30*w.fog)+')');fg.addColorStop(1,'rgba(240,246,252,0)');
      ctx.fillStyle=fg;ctx.beginPath();ctx.ellipse(fx,fy,320,64,0,0,7);ctx.fill();
    }
  }
  // Speed streaks when the bank is fat and the dive is steep.
  if(state.speedKt>185){
    ctx.strokeStyle='rgba(255,255,255,0.35)';ctx.lineWidth=2;
    var rnd2=CC.mulberry(31);
    for(var s=0;s<36;s++){
      var a=rnd2()*Math.PI*2, r0=280+rnd2()*260;
      var x0=W/2+Math.cos(a)*r0, y0=H/2+Math.sin(a)*r0*0.62;
      ctx.beginPath();ctx.moveTo(x0,y0);
      ctx.lineTo(x0+Math.cos(a)*46,y0+Math.sin(a)*28);ctx.stroke();
    }
  }
};
CC.weatherForRoute=function weatherForRoute(routeIdx){
  return CC.WEATHER[(routeIdx*3+1)%CC.WEATHER.length];
};
CC.cycleWeather=function cycleWeather(state){
  var i=CC.WEATHER.indexOf(state.weather);
  state.weather=CC.WEATHER[(i+1)%CC.WEATHER.length];
  return state.weather;
};
