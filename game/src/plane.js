// Comet Courier — the hero aircraft, drawn large in chase view, plus rival couriers.
CC.drawHeroPlane=function drawHeroPlane(ctx,state,W,H){
  var ac=CC.AIRCRAFT[state.planeIdx];
  var cx=W/2, cy=H*0.725 - state.pitch*36;
  var bank=state.bankAngle||0;
  ctx.save();ctx.translate(cx,cy);ctx.rotate(bank*0.55);
  var S=Math.min(W,H)/720*1.06;ctx.scale(S*1.12,S*0.74);
  // Comet contrails streaming from both wingtips.
  for(var side=-1;side<=1;side+=2){
    for(var i=0;i<26;i++){
      var t=i/26, x=side*(238+t*70+Math.sin(state.time*3+i)*4), y=26+t*120;
      ctx.fillStyle='rgba('+(side<0?'120,230,255':'255,214,120')+','+(0.55*(1-t))+')';
      ctx.beginPath();ctx.arc(x,y,13*(1-t)+2,0,7);ctx.fill();
    }
  }
  // Main wing: swept, tapered, livery stripes + ailerons.
  function wing(side){
    var g=ctx.createLinearGradient(0,-10,0,64);
    g.addColorStop(0,ac.body);g.addColorStop(0.55,ac.accent);g.addColorStop(1,ac.trim);
    ctx.fillStyle=g;ctx.beginPath();
    ctx.moveTo(side*26,-6);ctx.lineTo(side*252,30);ctx.lineTo(side*262,52);
    ctx.lineTo(side*120,58);ctx.lineTo(side*30,44);ctx.closePath();ctx.fill();
    ctx.strokeStyle='rgba(10,16,30,0.45)';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle=ac.trim;ctx.beginPath();
    ctx.moveTo(side*196,20);ctx.lineTo(side*252,30);ctx.lineTo(side*262,52);ctx.lineTo(side*206,50);ctx.closePath();ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.85)';ctx.font='800 17px system-ui,sans-serif';ctx.textAlign='center';
    ctx.save();ctx.translate(side*150,40);ctx.rotate(side*0.06);ctx.fillText('COMET POST',0,0);ctx.restore();
    // Navigation light: red port, green starboard, with glow.
    var lc=side<0?'#ff3355':'#2bff88';
    var lg=ctx.createRadialGradient(side*258,44,1,side*258,44,26);
    lg.addColorStop(0,lc);lg.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=lg;ctx.beginPath();ctx.arc(side*258,44,26,0,7);ctx.fill();
    ctx.fillStyle='#ffffff';ctx.beginPath();ctx.arc(side*258,44,4.5,0,7);ctx.fill();
  }
  wing(-1);wing(1);
  // Tailplane + tall fin with comet emblem.
  ctx.fillStyle=ac.accent;ctx.beginPath();
  ctx.moveTo(-96,96);ctx.lineTo(0,78);ctx.lineTo(96,96);ctx.lineTo(84,112);ctx.lineTo(-84,112);ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(10,16,30,0.4)';ctx.lineWidth=2;ctx.stroke();
  var fg=ctx.createLinearGradient(0,-96,0,86);
  fg.addColorStop(0,ac.accent);fg.addColorStop(1,ac.trim);
  ctx.fillStyle=fg;ctx.beginPath();
  ctx.moveTo(-7,84);ctx.lineTo(-4,-72);ctx.quadraticCurveTo(0,-96,16,-88);
  ctx.lineTo(30,60);ctx.quadraticCurveTo(14,86,-7,84);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffe66d';ctx.beginPath();ctx.arc(9,-52,10,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,230,140,0.9)';ctx.lineWidth=4;ctx.beginPath();
  ctx.moveTo(4,-46);ctx.quadraticCurveTo(-8,-26,-16,-4);ctx.stroke();
  ctx.fillStyle='#ffffff';ctx.font='800 13px system-ui,sans-serif';ctx.textAlign='center';
  ctx.fillText('CC-07',10,-14);
  // Fuselage: tapered body with gradient shading and cheatline.
  var bg=ctx.createLinearGradient(-46,0,46,0);
  bg.addColorStop(0,ac.trim);bg.addColorStop(0.28,ac.body);bg.addColorStop(0.52,'#ffffff');
  bg.addColorStop(0.78,ac.body);bg.addColorStop(1,ac.trim);
  ctx.fillStyle=bg;ctx.beginPath();
  ctx.moveTo(0,-140);
  ctx.bezierCurveTo(34,-124,52,-76,50,-8);
  ctx.bezierCurveTo(48,58,28,104,0,118);
  ctx.bezierCurveTo(-28,104,-48,58,-50,-8);
  ctx.bezierCurveTo(-52,-76,-34,-124,0,-140);
  ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(10,16,30,0.5)';ctx.lineWidth=2.5;ctx.stroke();
  ctx.fillStyle=ac.accent;ctx.beginPath();
  ctx.moveTo(-42,6);ctx.quadraticCurveTo(0,26,42,6);ctx.lineTo(40,30);
  ctx.quadraticCurveTo(0,50,-40,30);ctx.closePath();ctx.fill();
  // Glossy canopy with pilot silhouette and sky reflection.
  var cg=ctx.createLinearGradient(-24,-128,24,-52);
  cg.addColorStop(0,'#bde0fe');cg.addColorStop(0.45,'#4361ee');cg.addColorStop(1,'#14213d');
  ctx.fillStyle=cg;ctx.beginPath();
  ctx.moveTo(0,-136);ctx.bezierCurveTo(22,-126,27,-88,18,-58);
  ctx.quadraticCurveTo(0,-46,-18,-58);ctx.bezierCurveTo(-27,-88,-22,-126,0,-136);
  ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.75)';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='rgba(20,26,48,0.85)';
  ctx.beginPath();ctx.arc(0,-92,11,0,7);ctx.fill();
  ctx.beginPath();ctx.ellipse(0,-68,15,13,0,0,7);ctx.fill();
  ctx.fillStyle='#ffd166';ctx.fillRect(-11,-104,22,6); // pilot scarf band
  ctx.fillStyle='rgba(255,255,255,0.55)';ctx.beginPath();
  ctx.ellipse(-10,-112,6,20,-0.35,0,7);ctx.fill();
  // Cabin windows glowing warm.
  for(var wi=0;wi<4;wi++)for(var ws=-1;ws<=1;ws+=2){
    ctx.fillStyle='#ffe9a8';ctx.beginPath();
    ctx.ellipse(ws*30,-34+wi*17,5.5,7,0,0,7);ctx.fill();
    ctx.strokeStyle='rgba(10,16,30,0.5)';ctx.lineWidth=1.4;ctx.stroke();
  }
  // Engines: nacelles, spinning prop discs (or jet glow for the Starforge).
  var jet=state.planeIdx===13;
  [-118,118].forEach(function(ex){
    ctx.fillStyle=ac.trim;ctx.beginPath();ctx.ellipse(ex,34,21,40,0,0,7);ctx.fill();
    ctx.fillStyle=ac.accent;ctx.beginPath();ctx.ellipse(ex,8,17,20,0,0,7);ctx.fill();
    if(jet){
      var jg=ctx.createRadialGradient(ex,66,2,ex,66,34);
      jg.addColorStop(0,'rgba(160,255,240,0.95)');jg.addColorStop(0.4,'rgba(0,200,255,0.55)');jg.addColorStop(1,'rgba(0,200,255,0)');
      ctx.fillStyle=jg;ctx.beginPath();ctx.ellipse(ex,74,15,34,0,0,7);ctx.fill();
    }else{
      ctx.fillStyle='rgba(230,238,248,0.30)';ctx.beginPath();ctx.ellipse(ex,-2,44,13,0,0,7);ctx.fill();
      ctx.strokeStyle='rgba(240,246,255,0.65)';ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(ex,-2,44,13,0,0,7);ctx.stroke();
      for(var b=0;b<3;b++){
        var a=state.time*34+b*Math.PI*2/3;
        ctx.strokeStyle='rgba(30,34,48,0.75)';ctx.lineWidth=5;ctx.beginPath();
        ctx.moveTo(ex,-2);ctx.lineTo(ex+Math.cos(a)*42,-2+Math.sin(a)*12);ctx.stroke();
      }
      ctx.fillStyle='#f8f9fa';ctx.beginPath();ctx.arc(ex,-2,6,0,7);ctx.fill();
    }
  });
  // Star-seed cargo pod under the belly, glowing through portholes.
  var pg=ctx.createLinearGradient(-30,84,30,132);
  pg.addColorStop(0,ac.trim);pg.addColorStop(1,'#10182e');
  ctx.fillStyle=pg;ctx.beginPath();ctx.ellipse(0,106,31,25,0,0,7);ctx.fill();
  ctx.strokeStyle='rgba(255,230,140,0.8)';ctx.lineWidth=2;ctx.stroke();
  for(var si=-1;si<=1;si++){
    var sg=ctx.createRadialGradient(si*15,104,1,si*15,104,12);
    sg.addColorStop(0,'#fff7cc');sg.addColorStop(1,'rgba(255,200,80,0)');
    ctx.fillStyle=sg;ctx.beginPath();ctx.arc(si*15,104,12,0,7);ctx.fill();
    ctx.fillStyle='#ffe66d';ctx.beginPath();ctx.arc(si*15,104,4.6,0,7);ctx.fill();
  }
  ctx.fillStyle='#ffe9a8';ctx.font='800 11px system-ui,sans-serif';ctx.textAlign='center';
  ctx.fillText('STAR-SEED',0,126);
  // Landing gear when low / on approach.
  if(state.gear){
    ctx.strokeStyle='#22223b';ctx.lineWidth=6;
    [-70,70].forEach(function(gx){ctx.beginPath();ctx.moveTo(gx,52);ctx.lineTo(gx,96);ctx.stroke();
      ctx.fillStyle='#14141f';ctx.beginPath();ctx.ellipse(gx,104,11,15,0,0,7);ctx.fill();
      ctx.fillStyle='#ced4da';ctx.beginPath();ctx.arc(gx,104,5,0,7);ctx.fill();});
    ctx.beginPath();ctx.moveTo(0,96);ctx.lineTo(0,128);ctx.stroke();
    ctx.fillStyle='#14141f';ctx.beginPath();ctx.ellipse(0,134,9,12,0,0,7);ctx.fill();
  }
  ctx.restore();
};
CC.drawRival=function drawRival(ctx,state,rival,W,H){
  var p=CC.project(state,rival.x,rival.z,rival.alt,W,H);
  if(!p||p.fwd>9000)return;
  var s=CC.clamp(150*p.scale,4,120);
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.sin(state.time*0.9+rival.ph)*0.22);
  ctx.fillStyle=rival.color;
  ctx.beginPath();ctx.ellipse(0,0,s*0.16,s*0.52,0,0,7);ctx.fill();       // fuselage
  ctx.beginPath();ctx.moveTo(-s, s*0.08);ctx.lineTo(0,-s*0.10);ctx.lineTo(s,s*0.08);
  ctx.lineTo(s*0.86,s*0.26);ctx.lineTo(-s*0.86,s*0.26);ctx.closePath();ctx.fill(); // wing
  ctx.beginPath();ctx.moveTo(-s*0.36,s*0.44);ctx.lineTo(0,s*0.34);ctx.lineTo(s*0.36,s*0.44);
  ctx.lineTo(s*0.3,s*0.56);ctx.lineTo(-s*0.3,s*0.56);ctx.closePath();ctx.fill();   // tail
  ctx.fillStyle='#bde0fe';ctx.beginPath();ctx.ellipse(0,-s*0.22,s*0.10,s*0.20,0,0,7);ctx.fill();
  ctx.fillStyle='#ff3355';ctx.beginPath();ctx.arc(-s,s*0.14,Math.max(1.6,s*0.035),0,7);ctx.fill();
  ctx.fillStyle='#2bff88';ctx.beginPath();ctx.arc(s,s*0.14,Math.max(1.6,s*0.035),0,7);ctx.fill();
  ctx.restore();
  if(s>26){
    ctx.font='700 13px system-ui,sans-serif';ctx.textAlign='center';
    ctx.fillStyle='rgba(8,16,36,0.55)';
    var tw=ctx.measureText(rival.name).width;
    ctx.fillRect(p.x-tw/2-7,p.y-s*0.85-20,tw+14,20);
    ctx.fillStyle='#ffd6ff';ctx.fillText(rival.name,p.x,p.y-s*0.85-6);
  }
};
