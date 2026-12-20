// Comet Courier — seeded archipelago, projection, sky/sea/island rendering.
CC.mulberry = function mulberry(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
CC.clamp=function clamp(v,a,b){return v<a?a:(v>b?b:v);};
CC.lerp=function lerp(a,b,t){return a+(b-a)*t;};
CC.mixColor=function mixColor(c1,c2,t){
  function p(c){return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];}
  var a=p(c1),b=p(c2);return 'rgb('+a.map(function(v,i){return Math.round(CC.lerp(v,b[i],t));}).join(',')+')';
};
CC.buildWorld = function buildWorld(seed){
  var rnd=CC.mulberry(seed||20261220), islands=[], i;
  // 36 named skyport islands on a loose spiral so routes feel like an archipelago.
  for(i=0;i<36;i++){
    var ang=i*2.39996, rad=1400+Math.sqrt(i)*1500+rnd()*700;
    islands.push({x:Math.cos(ang)*rad,z:Math.sin(ang)*rad,r:520+rnd()*520,h:180+rnd()*420,
      port:i,name:CC.SKYPORTS[i],lit:i<5,seed:rnd()*1000,hue:rnd()});
  }
  // 54 unnamed islets / landmark rocks fill the sea between ports.
  for(i=0;i<54;i++){
    var a2=rnd()*Math.PI*2,r2=600+rnd()*9800;
    islands.push({x:Math.cos(a2)*r2,z:Math.sin(a2)*r2,r:240+rnd()*560,h:90+rnd()*520,
      port:-1,name:CC.LANDMARKS[i%60],lit:false,seed:rnd()*1000,hue:rnd()});
  }
  var clouds=[];for(i=0;i<90;i++)clouds.push({x:(rnd()-0.5)*22000,z:(rnd()-0.5)*22000,alt:900+rnd()*1500,s:180+rnd()*420,seed:rnd()*10});
  var birds=[];for(i=0;i<26;i++)birds.push({x:(rnd()-0.5)*9000,z:(rnd()-0.5)*9000,alt:420+rnd()*700,ph:rnd()*9,sp:18+rnd()*22});
  return {islands:islands,clouds:clouds,birds:birds};
};
// Sky palettes across the day: [tod, zenith, horizon, seaTop, seaDeep, sunGlow]
CC.SKY_STOPS=[
  [0.00,'#7ec8e3','#fde9c8','#3d8fa8','#14506e',0.7],
  [0.30,'#4a7fb5','#ffb26b','#2e7d9b','#123f63',1.0],
  [0.48,'#3b3f7a','#ff7e5f','#27567e','#0d2c4d',1.0],
  [0.62,'#1b2350','#c65d7b','#1d4470','#081f3a',0.55],
  [0.80,'#070d2b','#274b73','#123a5e','#04182e',0.15],
  [1.00,'#070d2b','#274b73','#123a5e','#04182e',0.15]
];
CC.skyAt=function skyAt(tod){
  var s=CC.SKY_STOPS,i=0;while(i<s.length-2&&tod>s[i+1][0])i++;
  var a=s[i],b=s[i+1],t=CC.clamp((tod-a[0])/Math.max(0.001,b[0]-a[0]),0,1);
  return {zenith:CC.mixColor(a[1],b[1],t),horizon:CC.mixColor(a[2],b[2],t),
    seaTop:CC.mixColor(a[3],b[3],t),seaDeep:CC.mixColor(a[4],b[4],t),glow:CC.lerp(a[5],b[5],t),
    night:CC.clamp((tod-0.58)/0.22,0,1)};
};
CC.project=function project(state,x,z,alt,W,H){
  var dx=x-state.x,dz=z-state.z,sh=Math.sin(state.heading),ch=Math.cos(state.heading);
  var fwd=dx*sh+dz*ch, right=dx*ch-dz*sh;
  if(fwd<40)return null;
  var focal=H*1.05, horizon=H*0.52+state.pitch*H*0.55;
  return {x:W/2+right/fwd*focal, y:horizon-(alt-state.alt)/fwd*focal, fwd:fwd, scale:focal/fwd, horizon:horizon};
};
CC.drawSky=function drawSky(ctx,state,W,H){
  var sky=CC.skyAt(state.tod),horizon=H*0.52+state.pitch*H*0.55;
  var g=ctx.createLinearGradient(0,0,0,horizon+80);
  g.addColorStop(0,sky.zenith);g.addColorStop(0.72,sky.horizon);g.addColorStop(1,'#ffe9c4');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,horizon+90);
  // Stars fade in with night.
  if(sky.night>0.03){
    var rnd=CC.mulberry(77);ctx.fillStyle='#ffffff';
    for(var i=0;i<190;i++){var sx=rnd()*W,sy=rnd()*horizon*0.92,r=rnd()*1.7+0.4;
      ctx.globalAlpha=sky.night*(0.35+rnd()*0.65);ctx.beginPath();ctx.arc(sx,sy,r,0,7);ctx.fill();}
    ctx.globalAlpha=1;
  }
  // Aurora ribbons: layered sine curtains, strongest at night.
  if(sky.night>0.08){
    for(var band=0;band<3;band++){
      ctx.beginPath();
      for(var x=0;x<=W;x+=16){
        var y=H*0.10+band*34+Math.sin(x*0.006+state.time*0.25+band*1.7)*26+Math.sin(x*0.017-band)*10;
        if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      for(var x2=W;x2>=0;x2-=16){
        var y2=H*0.10+band*34+Math.sin(x2*0.006+state.time*0.25+band*1.7)*26+Math.sin(x2*0.017-band)*10+74+band*22;
        ctx.lineTo(x2,y2);
      }
      ctx.closePath();
      var ag=ctx.createLinearGradient(0,H*0.04,0,H*0.42);
      var cols=[['rgba(64,255,170,','rgba(64,180,255,'],['rgba(120,255,190,','rgba(150,90,255,'],['rgba(64,220,255,','rgba(255,110,200,']][band];
      ag.addColorStop(0,cols[0]+(0.52*sky.night)+')');ag.addColorStop(1,cols[1]+'0)');
      ctx.fillStyle=ag;ctx.fill();
    }
  }
  // Sun (golden hour) / moon, placed by heading so turning moves it.
  var sunA=((0.6-state.heading)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI;
  var sunX=W/2+sunA*W*0.42, sunY=horizon-H*0.16*(1-state.tod*0.55);
  if(sky.glow>0.05&&Math.abs(sunA)<1.5){
    var rg=ctx.createRadialGradient(sunX,sunY,4,sunX,sunY,240);
    rg.addColorStop(0,'rgba(255,236,190,'+(0.95*sky.glow)+')');
    rg.addColorStop(0.18,'rgba(255,170,90,'+(0.55*sky.glow)+')');
    rg.addColorStop(1,'rgba(255,140,80,0)');
    ctx.fillStyle=rg;ctx.fillRect(sunX-260,sunY-260,520,520);
    ctx.fillStyle='#fff3d6';ctx.beginPath();ctx.arc(sunX,sunY,30,0,7);ctx.fill();
  }
  if(sky.night>0.25){
    var mx=W*0.82,my=H*0.13;
    ctx.fillStyle='rgba(240,246,255,'+(0.35+0.65*sky.night)+')';
    ctx.beginPath();ctx.arc(mx,my,24,0,7);ctx.fill();
    ctx.fillStyle=sky.zenith;ctx.beginPath();ctx.arc(mx+15,my-7,19,0,7);ctx.fill();
  }
  return {sky:sky,horizon:horizon};
};
CC.drawSea=function drawSea(ctx,state,W,H,horizon,sky){
  var g=ctx.createLinearGradient(0,horizon,0,H);
  g.addColorStop(0,sky.horizon);g.addColorStop(0.12,sky.seaTop);g.addColorStop(1,sky.seaDeep);
  ctx.fillStyle=g;ctx.fillRect(0,horizon,W,H-horizon);
  // Perspective wave bands rushing under the aircraft.
  ctx.lineWidth=2;
  for(var i=0;i<26;i++){
    var t=((i/26)+(state.dist*0.00035)%(1/26)*26)%1;
    var y=horizon+Math.pow(t,2.1)*(H-horizon);
    ctx.strokeStyle='rgba(255,255,255,'+(0.05+t*0.20)+')';
    ctx.beginPath();
    for(var x=0;x<=W;x+=64){
      var yy=y+Math.sin(x*0.02+i*2.1+state.time*1.4)*2.2*t;
      if(x===0)ctx.moveTo(x,yy);else ctx.lineTo(x,yy);
    }
    ctx.stroke();
  }
  // Sun glitter path on the water.
  var sunA=((0.6-state.heading)%(Math.PI*2)+Math.PI*3)%(Math.PI*2)-Math.PI;
  var gx=W/2+sunA*W*0.42;
  if(sky.glow>0.1&&Math.abs(sunA)<1.4){
    var rnd=CC.mulberry(9);
    for(var j=0;j<130;j++){
      var ty=rnd(),yy2=horizon+Math.pow(ty,1.6)*(H-horizon);
      var spread=30+ty*260,xx=gx+(rnd()-0.5)*spread*2;
      ctx.fillStyle='rgba(255,205,130,'+(sky.glow*(0.16+rnd()*0.5)*(1-ty*0.5))+')';
      ctx.fillRect(xx,yy2,8+ty*38*(0.4+rnd()),2.4);
    }
  }
};
CC.drawIsland=function drawIsland(ctx,state,isl,W,H,night){
  var p=CC.project(state,isl.x,isl.z,0,W,H);if(!p||p.fwd>15000)return;
  var rw=isl.r*p.scale;if(rw<3)return;
  var peak=CC.project(state,isl.x,isl.z,isl.h,W,H);
  var baseY=p.y, peakY=peak?peak.y:baseY-rw*0.4;
  var rnd=CC.mulberry(Math.floor(isl.seed*97)+11);
  // Sandy shore + green body.
  ctx.fillStyle='#e8cf9a';ctx.beginPath();ctx.ellipse(p.x,baseY,rw,rw*0.20,0,0,7);ctx.fill();
  var gg=ctx.createLinearGradient(0,peakY,0,baseY);
  gg.addColorStop(0,isl.hue>0.5?'#7fb069':'#588157');gg.addColorStop(1,'#2d4a32');
  ctx.fillStyle=gg;ctx.beginPath();
  ctx.moveTo(p.x-rw*0.92,baseY);
  ctx.quadraticCurveTo(p.x-rw*0.45,peakY+ (baseY-peakY)*0.25,p.x-rw*0.10,peakY);
  ctx.quadraticCurveTo(p.x+rw*0.28,peakY+(baseY-peakY)*0.35,p.x+rw*0.92,baseY);
  ctx.closePath();ctx.fill();
  // Rocky shoulder + snow cap on tall islands.
  ctx.fillStyle='rgba(90,80,90,0.55)';ctx.beginPath();
  ctx.moveTo(p.x-rw*0.30,baseY-(baseY-peakY)*0.42);ctx.lineTo(p.x-rw*0.10,peakY);
  ctx.lineTo(p.x+rw*0.16,baseY-(baseY-peakY)*0.40);ctx.closePath();ctx.fill();
  if(isl.h>430){ctx.fillStyle='rgba(255,255,255,0.92)';ctx.beginPath();
    ctx.moveTo(p.x-rw*0.17,peakY+(baseY-peakY)*0.16);ctx.lineTo(p.x-rw*0.10,peakY);
    ctx.lineTo(p.x+rw*0.01,peakY+(baseY-peakY)*0.15);ctx.closePath();ctx.fill();}
  if(rw>46){
    // Pine forest speckle.
    for(var i=0;i<Math.min(90,rw*0.5);i++){
      var fx=p.x+(rnd()-0.5)*rw*1.5, fy=baseY-rnd()*(baseY-peakY)*0.72, fs=2+rnd()*rw*0.035;
      ctx.fillStyle=rnd()>0.5?'#1e4634':'#2f6b45';
      ctx.beginPath();ctx.moveTo(fx,fy-fs*2);ctx.lineTo(fx-fs,fy);ctx.lineTo(fx+fs,fy);ctx.closePath();ctx.fill();
    }
    // Town: little houses with lit windows at dusk/night.
    var houses=isl.port>=0?16:6;
    for(var k=0;k<houses;k++){
      var hx=p.x+(rnd()-0.5)*rw*1.25, hy=baseY-rnd()*(baseY-peakY)*0.30, hw=Math.max(3,rw*0.045*(0.6+rnd()));
      ctx.fillStyle=['#f4e3c1','#e8b4a0','#cfe0e8','#f2d492'][k%4];
      ctx.fillRect(hx-hw/2,hy-hw*0.7,hw,hw*0.7);
      ctx.fillStyle='#8c4a32';ctx.beginPath();
      ctx.moveTo(hx-hw*0.62,hy-hw*0.7);ctx.lineTo(hx,hy-hw*1.15);ctx.lineTo(hx+hw*0.62,hy-hw*0.7);ctx.closePath();ctx.fill();
      if(night>0.15){ctx.fillStyle='rgba(255,205,110,'+(0.55+0.45*night)+')';
        ctx.fillRect(hx-hw*0.28,hy-hw*0.52,hw*0.2,hw*0.24);ctx.fillRect(hx+hw*0.1,hy-hw*0.52,hw*0.2,hw*0.24);}
    }
  }
  if(isl.port>=0&&rw>30){
    // Runway strip along the shore with threshold lights.
    var rx=p.x-rw*0.55,ry=baseY-rw*0.015,rw2=rw*1.1,rh=Math.max(3,rw*0.045);
    ctx.fillStyle='#3a3f4a';ctx.beginPath();
    ctx.moveTo(rx,ry);ctx.lineTo(rx+rw2,ry-rh*0.4);ctx.lineTo(rx+rw2,ry+rh*0.7);ctx.lineTo(rx,ry+rh);ctx.closePath();ctx.fill();
    ctx.fillStyle='#f8f9fa';
    for(var d=0;d<9;d++)ctx.fillRect(rx+rw2*(0.06+d*0.105),ry+rh*0.28,rw2*0.045,Math.max(1.4,rh*0.16));
    for(var L=0;L<10;L++){ctx.fillStyle=isl.lit?'#ffd166':'#8ecae6';
      ctx.beginPath();ctx.arc(rx+rw2*L/9,ry-rh*0.15,Math.max(1.6,rw*0.008),0,7);ctx.fill();}
    // Lighthouse: striped tower + rotating beam when lit.
    var lx=p.x+rw*0.62,ly=baseY-(baseY-peakY)*0.34,lh=rw*0.34,lw=Math.max(4,rw*0.05);
    for(var s2=0;s2<5;s2++){ctx.fillStyle=s2%2?'#e63946':'#f8f9fa';
      ctx.fillRect(lx-lw/2+lw*0.06*s2,ly-lh+lh*s2/5,lw*(1-0.12*s2),lh/5);}
    ctx.fillStyle='#22223b';ctx.fillRect(lx-lw*0.62,ly-lh-lw*0.5,lw*1.24,lw*0.5);
    var lampY=ly-lh-lw*0.25;
    ctx.fillStyle=isl.lit?'#ffe66d':'#adb5bd';ctx.beginPath();ctx.arc(lx,lampY,lw*0.34,0,7);ctx.fill();
    if(isl.lit){
      var ba=state.time*0.7+isl.seed;
      var bg=ctx.createRadialGradient(lx,lampY,2,lx,lampY,rw*0.9);
      bg.addColorStop(0,'rgba(255,230,150,'+(0.35+0.4*night)+')');bg.addColorStop(1,'rgba(255,230,150,0)');
      ctx.fillStyle=bg;ctx.beginPath();ctx.arc(lx,lampY,rw*0.9,0,7);ctx.fill();
      ctx.fillStyle='rgba(255,236,170,'+(0.16+0.22*night)+')';ctx.beginPath();
      ctx.moveTo(lx,lampY);
      ctx.lineTo(lx+Math.cos(ba)*rw*1.5,lampY+Math.sin(ba)*rw*0.34-rw*0.07);
      ctx.lineTo(lx+Math.cos(ba)*rw*1.5,lampY+Math.sin(ba)*rw*0.34+rw*0.07);
      ctx.closePath();ctx.fill();
    }
    if(rw>120){
      ctx.font='700 '+Math.max(12,Math.min(22,rw*0.07))+'px system-ui,sans-serif';
      ctx.textAlign='center';
      ctx.fillStyle='rgba(10,18,38,0.55)';
      var tw=ctx.measureText(isl.name).width;
      ctx.fillRect(p.x-tw/2-10,peakY-34,tw+20,26);
      ctx.fillStyle=isl.lit?'#ffe66d':'#eaf6ff';ctx.fillText((isl.lit?'✦ ':'')+isl.name,p.x,peakY-15);
    }
  }
};
CC.drawCloudsBirds=function drawCloudsBirds(ctx,state,world,W,H,night){
  var items=[];
  world.clouds.forEach(function(c){var p=CC.project(state,c.x,c.z,c.alt,W,H);if(p&&p.fwd<13000)items.push({p:p,c:c});});
  items.sort(function(a,b){return b.p.fwd-a.p.fwd;});
  items.forEach(function(it){
    var s=it.c.s*it.p.scale;if(s<6)return;
    var rnd=CC.mulberry(Math.floor(it.c.seed*131));
    for(var i=0;i<7;i++){
      var cx=it.p.x+(rnd()-0.5)*s*1.7,cy=it.p.y+(rnd()-0.5)*s*0.34,cr=s*(0.32+rnd()*0.4);
      var g=ctx.createRadialGradient(cx,cy-cr*0.3,2,cx,cy,cr);
      var warm=night<0.5;
      g.addColorStop(0,warm?'rgba(255,240,225,0.72)':'rgba(190,205,235,0.52)');
      g.addColorStop(0.7,warm?'rgba(255,190,160,0.32)':'rgba(120,140,190,0.22)');
      g.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,cr,0,7);ctx.fill();
    }
  });
  // Birds: little flapping chevrons commuting between islands.
  ctx.strokeStyle=night>0.6?'rgba(220,230,255,0.8)':'rgba(30,40,60,0.85)';ctx.lineWidth=2;
  world.birds.forEach(function(b){
    var bx=b.x+Math.sin(state.time*0.05+b.ph)*600, bz=b.z+state.time*b.sp%3000;
    var p=CC.project(state,bx,bz,b.alt,W,H);if(!p||p.fwd>6000)return;
    var s=Math.max(3,26*p.scale),fl=Math.sin(state.time*9+b.ph)*s*0.55;
    ctx.beginPath();ctx.moveTo(p.x-s,p.y-fl);ctx.quadraticCurveTo(p.x-s*0.3,p.y+s*0.25,p.x,p.y);
    ctx.quadraticCurveTo(p.x+s*0.3,p.y+s*0.25,p.x+s,p.y-fl);ctx.stroke();
  });
};
CC.drawGate=function drawGate(ctx,state,gate,W,H,isNext){
  var p=CC.project(state,gate.x,gate.z,gate.alt,W,H);if(!p)return;
  var r=gate.r*p.scale;if(r<4)return;
  var afford=state.bank>=gate.cost;
  var col=isNext?(afford?'#ffe66d':'#ff7b6b'):'rgba(140,220,255,0.85)';
  // Halo + double ring + rotating comet dashes.
  var halo=ctx.createRadialGradient(p.x,p.y,r*0.55,p.x,p.y,r*1.45);
  halo.addColorStop(0,'rgba(255,230,140,0)');halo.addColorStop(0.78,isNext?'rgba(255,210,90,0.30)':'rgba(110,200,255,0.16)');
  halo.addColorStop(1,'rgba(255,210,90,0)');
  ctx.fillStyle=halo;ctx.beginPath();ctx.arc(p.x,p.y,r*1.45,0,7);ctx.fill();
  ctx.lineWidth=Math.max(3,r*0.075);ctx.strokeStyle=col;
  ctx.beginPath();ctx.arc(p.x,p.y,r,0,7);ctx.stroke();
  ctx.lineWidth=Math.max(1.5,r*0.028);ctx.strokeStyle='rgba(255,255,255,0.9)';
  ctx.beginPath();ctx.arc(p.x,p.y,r*0.88,0,7);ctx.stroke();
  for(var i=0;i<10;i++){
    var a=state.time*1.6+i*Math.PI/5;
    ctx.fillStyle=i%2?'#ffffff':col;
    ctx.beginPath();ctx.arc(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,Math.max(2,r*0.045),0,7);ctx.fill();
  }
  // Comet head sweeping the ring with a sparkle tail.
  var ca=state.time*2.3;
  for(var t=0;t<14;t++){
    var aa=ca-t*0.055;
    ctx.fillStyle='rgba(255,240,190,'+(0.9-t*0.06)+')';
    ctx.beginPath();ctx.arc(p.x+Math.cos(aa)*r,p.y+Math.sin(aa)*r,Math.max(1.5,r*0.06*(1-t/16)),0,7);ctx.fill();
  }
  if(r>34){
    ctx.textAlign='center';
    ctx.font='800 '+Math.max(13,Math.min(26,r*0.30))+'px system-ui,sans-serif';
    ctx.fillStyle='rgba(8,16,36,0.62)';
    var label=(isNext?'COMET GATE · BANK '+gate.cost:'gate · '+gate.cost);
    var tw=ctx.measureText(label).width;
    ctx.fillRect(p.x-tw/2-9,p.y-r-40,tw+18,28);
    ctx.fillStyle=afford?'#ffe66d':'#ffb3a7';ctx.fillText(label,p.x,p.y-r-19);
    if(isNext&&!afford){
      ctx.font='700 15px system-ui,sans-serif';ctx.fillStyle='#ffd6cf';
      ctx.fillText('▼ DIVE TO BANK '+(gate.cost-Math.floor(state.bank))+' MORE ▼',p.x,p.y+r+26);
    }
  }
};
