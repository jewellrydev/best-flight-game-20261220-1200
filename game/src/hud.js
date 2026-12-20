// Comet Courier — cockpit instruments: compass tape, tapes, bank meter, minimap, panels.
CC.panel=function panel(ctx,x,y,w,h,r){
  r=r||14;ctx.beginPath();
  ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
  ctx.fillStyle='rgba(8,16,36,0.72)';ctx.fill();
  ctx.strokeStyle='rgba(150,210,255,0.45)';ctx.lineWidth=1.6;ctx.stroke();
};
CC.drawCompassTape=function drawCompassTape(ctx,state,W){
  var w=460,x=W/2-w/2,y=14;
  CC.panel(ctx,x,y,w,46,12);
  var deg=((state.heading*180/Math.PI)%360+360)%360;
  ctx.save();ctx.beginPath();ctx.rect(x+6,y+4,w-12,38);ctx.clip();
  ctx.textAlign='center';
  for(var d=-60;d<=60;d+=5){
    var hd=((Math.round(deg/5)*5+d)%360+360)%360;
    var px=W/2+(hd-deg+540)%360-180; px=W/2+(((hd-deg+540)%360)-180)*3.6;
    var major=hd%30===0;
    ctx.strokeStyle=major?'#ffe66d':'rgba(200,225,255,0.7)';ctx.lineWidth=major?2.4:1.2;
    ctx.beginPath();ctx.moveTo(px,y+8);ctx.lineTo(px,y+(major?20:15));ctx.stroke();
    if(major){
      var lab={0:'N',30:'03',60:'06',90:'E',120:'12',150:'15',180:'S',210:'21',240:'24',270:'W',300:'30',330:'33'}[hd];
      ctx.fillStyle=hd%90===0?'#ffe66d':'#eaf6ff';
      ctx.font='800 16px system-ui,sans-serif';ctx.fillText(lab,px,y+39);
    }
  }
  ctx.restore();
  ctx.fillStyle='#ff7b6b';ctx.beginPath();
  ctx.moveTo(W/2-8,y+2);ctx.lineTo(W/2+8,y+2);ctx.lineTo(W/2,y+13);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffffff';ctx.font='800 15px system-ui,sans-serif';ctx.textAlign='center';
  // heading readout sits in the objective panel; tape stays clean
};
CC.drawTape=function drawTape(ctx,x,y,w,h,value,unit,label,step,color){
  CC.panel(ctx,x,y,w,h,12);
  ctx.save();ctx.beginPath();ctx.rect(x+4,y+26,w-8,h-56);ctx.clip();
  ctx.textAlign='left';
  var base=Math.round(value/step)*step;
  for(var i=-4;i<=4;i++){
    var v=base+i*step, py=y+h/2-(v-value)/step*34;
    ctx.strokeStyle='rgba(200,225,255,0.75)';ctx.lineWidth=1.6;
    ctx.beginPath();ctx.moveTo(x+w-26,py);ctx.lineTo(x+w-8,py);ctx.stroke();
    ctx.fillStyle='#dbeafe';ctx.font='700 14px system-ui,sans-serif';
    ctx.fillText(String(Math.max(0,Math.round(v))),x+10,py+5);
  }
  ctx.restore();
  ctx.fillStyle=color;ctx.beginPath();
  ctx.moveTo(x+w-2,y+h/2-13);ctx.lineTo(x+w+12,y+h/2);ctx.lineTo(x+w-2,y+h/2+13);ctx.closePath();ctx.fill();
  ctx.fillStyle='rgba(8,16,36,0.9)';ctx.fillRect(x+8,y+h/2-17,w-40,34);
  ctx.strokeStyle=color;ctx.lineWidth=2;ctx.strokeRect(x+8,y+h/2-17,w-40,34);
  ctx.fillStyle='#ffffff';ctx.font='800 24px system-ui,sans-serif';ctx.textAlign='center';
  ctx.fillText(String(Math.round(value)),x+(w-32)/2+4,y+h/2+8);
  ctx.fillStyle=color;ctx.font='800 13px system-ui,sans-serif';
  ctx.fillText(label+' · '+unit,x+w/2,y+20);
};
CC.drawBankMeter=function drawBankMeter(ctx,state,W,H){
  // THE signature instrument: banked dive-speed, spent climbing through gates.
  var w=520,x=W/2-w/2,y=H-104;
  CC.panel(ctx,x,y,w,88,16);
  ctx.textAlign='center';
  ctx.fillStyle='#ffe66d';ctx.font='900 19px system-ui,sans-serif';
  ctx.fillText('★ BANKED COMET SPEED ★',W/2,y+26);
  var bx=x+26,bw=w-52,by=y+38,bh=24;
  ctx.fillStyle='rgba(255,255,255,0.14)';ctx.fillRect(bx,by,bw,bh);
  var frac=CC.clamp(state.bank/100,0,1);
  var g=ctx.createLinearGradient(bx,0,bx+bw,0);
  g.addColorStop(0,'#4361ee');g.addColorStop(0.55,'#00c2a8');g.addColorStop(0.85,'#ffe66d');g.addColorStop(1,'#ff8500');
  ctx.fillStyle=g;ctx.fillRect(bx,by,bw*frac,bh);
  // Segment ticks + next-gate cost marker.
  ctx.strokeStyle='rgba(8,16,36,0.65)';ctx.lineWidth=2;
  for(var i=1;i<10;i++){ctx.beginPath();ctx.moveTo(bx+bw*i/10,by);ctx.lineTo(bx+bw*i/10,by+bh);ctx.stroke();}
  if(state.nextGate){
    var mx=bx+bw*CC.clamp(state.nextGate.cost/100,0,1);
    ctx.fillStyle=state.bank>=state.nextGate.cost?'#2bff88':'#ff7b6b';
    ctx.beginPath();ctx.moveTo(mx-8,by-4);ctx.lineTo(mx+8,by-4);ctx.lineTo(mx,by+7);ctx.closePath();ctx.fill();
    ctx.font='800 12px system-ui,sans-serif';ctx.textAlign='left';
    ctx.fillText('gate '+state.nextGate.cost,mx+11,by+bh-6);ctx.textAlign='center';
  }
  ctx.strokeStyle='rgba(255,255,255,0.8)';ctx.lineWidth=2;ctx.strokeRect(bx,by,bw,bh);
  ctx.fillStyle='#ffffff';ctx.font='900 22px system-ui,sans-serif';
  ctx.fillText(Math.floor(state.bank)+' / 100',W/2,by+bh+20);
  // Dive/climb state arrow at the meter's right end.
  var diving=state.pitch<-0.06, climbing=state.pitch>0.06;
  ctx.font='900 17px system-ui,sans-serif';
  ctx.fillStyle=diving?'#2bff88':(climbing?'#ffb703':'#a9c6e8');
  ctx.textAlign='right';
  ctx.fillText(diving?'▼ BANKING':(climbing?'▲ SPENDING':'— LEVEL'),x+w-18,y+26);
  ctx.textAlign='left';ctx.fillStyle='#a9c6e8';ctx.font='800 14px system-ui,sans-serif';
  ctx.fillText(state.modeLabel||'',x+18,y+26);
};
CC.drawMinimap=function drawMinimap(ctx,state,world,W,H){
  var r=86,cx=W-r-22,cy=r+84;
  ctx.beginPath();ctx.arc(cx,cy,r,0,7);
  ctx.fillStyle='rgba(6,24,48,0.78)';ctx.fill();
  ctx.strokeStyle='rgba(150,210,255,0.6)';ctx.lineWidth=2;ctx.stroke();
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r-3,0,7);ctx.clip();
  var scale=r/5200;
  world.islands.forEach(function(isl){
    var dx=(isl.x-state.x)*scale,dz=(isl.z-state.z)*scale;
    // rotate so heading points up
    var sh=Math.sin(state.heading),ch=Math.cos(state.heading);
    var fwd=dx*sh+dz*ch,right=dx*ch-dz*sh;
    var px=cx+right,py=cy-fwd;
    if(Math.hypot(px-cx,py-cy)>r+14)return;
    ctx.fillStyle=isl.port>=0?(isl.lit?'#ffd166':'#7fb069'):'#4a7c59';
    ctx.beginPath();ctx.arc(px,py,CC.clamp(isl.r*scale,2.2,7.5),0,7);ctx.fill();
    if(isl.port>=0&&isl.lit){ctx.fillStyle='#fff3b0';ctx.beginPath();ctx.arc(px,py,2.4,0,7);ctx.fill();}
  });
  if(state.nextGate){
    var gx=(state.nextGate.x-state.x)*scale,gz=(state.nextGate.z-state.z)*scale;
    var sh2=Math.sin(state.heading),ch2=Math.cos(state.heading);
    var gf=gx*sh2+gz*ch2,gr=gx*ch2-gz*sh2;
    var gpx=cx+CC.clamp(gr,-r+12,r-12),gpy=cy-CC.clamp(gf,-r+12,r-12);
    ctx.strokeStyle='#ffe66d';ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(gpx,gpy,8+Math.sin(state.time*5)*2,0,7);ctx.stroke();
    ctx.fillStyle='#ffe66d';ctx.font='900 12px system-ui,sans-serif';ctx.textAlign='center';
    ctx.fillText('GATE',gpx,gpy-14);
  }
  ctx.restore();
  // Own ship arrow + N marker.
  ctx.fillStyle='#ffffff';ctx.beginPath();
  ctx.moveTo(cx,cy-13);ctx.lineTo(cx+8,cy+10);ctx.lineTo(cx,cy+4);ctx.lineTo(cx-8,cy+10);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffe66d';ctx.font='900 14px system-ui,sans-serif';ctx.textAlign='center';
  ctx.fillText('N',cx,cy-r+17);
  ctx.fillStyle='#a9c6e8';ctx.font='700 11px system-ui,sans-serif';
  ctx.fillText('ARCHIPELAGO',cx,cy+r+16);
};
CC.drawObjective=function drawObjective(ctx,state,W){
  var x=18,y=14,w=392,h=118;
  CC.panel(ctx,x,y,w,h,14);
  ctx.textAlign='left';
  ctx.fillStyle='#ffe66d';ctx.font='900 19px system-ui,sans-serif';
  ctx.fillText('☄ COMET COURIER',x+16,y+28);
  ctx.fillStyle='#ffffff';ctx.font='700 15.5px system-ui,sans-serif';
  ctx.fillText(state.objective||'',x+16,y+53);
  ctx.fillStyle='#a9c6e8';ctx.font='600 12.5px system-ui,sans-serif';
  ctx.fillText(state.objectiveSub||'',x+16,y+74);
  ctx.fillStyle='#ffffff';ctx.font='800 15px system-ui,sans-serif';
  var deg=String(Math.round(((state.heading*180/Math.PI)%360+360)%360)).padStart(3,'0');
  ctx.fillText('HDG '+deg+'°   SCORE '+state.score+'   GATES '+state.gatesDone+'/'+state.gatesTotal,x+16,y+99);
};
CC.drawGauges=function drawGauges(ctx,state,W,H){
  // Bottom-left cluster: fuel, star-seed cargo, hull, throttle.
  var x=18,y=H-196,w=212,h=180;
  CC.panel(ctx,x,y,w,h,14);
  ctx.textAlign='left';ctx.font='800 13px system-ui,sans-serif';
  function bar(label,frac,color,yy,val){
    ctx.fillStyle='#a9c6e8';ctx.fillText(label,x+14,yy);
    ctx.fillStyle='rgba(255,255,255,0.14)';ctx.fillRect(x+14,yy+6,w-28,13);
    ctx.fillStyle=color;ctx.fillRect(x+14,yy+6,(w-28)*CC.clamp(frac,0,1),13);
    ctx.strokeStyle='rgba(255,255,255,0.55)';ctx.lineWidth=1.2;ctx.strokeRect(x+14,yy+6,w-28,13);
    ctx.fillStyle='#ffffff';ctx.textAlign='right';ctx.fillText(val,x+w-14,yy);ctx.textAlign='left';
  }
  bar('FUEL',state.fuel/100,state.fuel<22?'#ff7b6b':'#4cc9f0',y+26,Math.round(state.fuel)+'%');
  bar('STAR-SEED CARGO',state.cargo/state.cargoMax,'#ffe66d',y+66,state.cargo+'/'+state.cargoMax);
  bar('HULL',state.hull/100,state.hull<35?'#ff7b6b':'#2bff88',y+106,Math.round(state.hull)+'%');
  bar('THROTTLE',state.throttle,'#ff8500',y+146,Math.round(state.throttle*100)+'%');
};
CC.drawAttitude=function drawAttitude(ctx,state,W,H){
  var cx=W-112,cy=H-118,r=62;
  ctx.beginPath();ctx.arc(cx,cy,r,0,7);
  ctx.fillStyle='rgba(8,16,36,0.78)';ctx.fill();
  ctx.strokeStyle='rgba(150,210,255,0.6)';ctx.lineWidth=2;ctx.stroke();
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r-4,0,7);ctx.clip();
  ctx.translate(cx,cy);ctx.rotate(-(state.bankAngle||0));
  var off=state.pitch*r*1.5;
  ctx.fillStyle='#3a7ca5';ctx.fillRect(-r,-r+off,2*r,r-off);
  ctx.fillStyle='#8a5a3b';ctx.fillRect(-r,off,2*r,r);
  ctx.strokeStyle='#ffffff';ctx.lineWidth=2.4;
  ctx.beginPath();ctx.moveTo(-r,off);ctx.lineTo(r,off);ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,0.7)';ctx.lineWidth=1.4;
  [-0.5,-0.25,0.25,0.5].forEach(function(t){
    ctx.beginPath();ctx.moveTo(-r*0.34,off+t*r);ctx.lineTo(r*0.34,off+t*r);ctx.stroke();});
  ctx.restore();
  // Fixed aircraft symbol.
  ctx.strokeStyle='#ffe66d';ctx.lineWidth=4;ctx.beginPath();
  ctx.moveTo(cx-34,cy);ctx.lineTo(cx-10,cy);ctx.lineTo(cx,cy+8);ctx.lineTo(cx+10,cy);ctx.lineTo(cx+34,cy);ctx.stroke();
  ctx.fillStyle='#ffe66d';ctx.beginPath();ctx.arc(cx,cy,3.6,0,7);ctx.fill();
  ctx.fillStyle='#a9c6e8';ctx.font='700 11px system-ui,sans-serif';ctx.textAlign='center';
  ctx.fillText('ATTITUDE',cx,cy+r+15);
};
CC.drawWeatherChip=function drawWeatherChip(ctx,state,W){
  var label='☁ '+state.weather.name+' · wind '+(state.weather.wind>=0?'+':'')+state.weather.wind+' kt';
  ctx.font='800 14px system-ui,sans-serif';
  var tw=ctx.measureText(label).width;
  CC.panel(ctx,W-tw-52,14,tw+34,36,11);
  ctx.fillStyle='#eaf6ff';ctx.textAlign='center';
  ctx.fillText(label,W-tw/2-35,37);
};
CC.drawHUD=function drawHUD(ctx,state,world,W,H){
  CC.drawCompassTape(ctx,state,W);
  CC.drawObjective(ctx,state,W);
  CC.drawWeatherChip(ctx,state,W);
  CC.drawTape(ctx,18,150,118,300,state.speedKt,'kt','SPEED',20,'#4cc9f0');
  CC.drawTape(ctx,W-136,286,118,300,state.altFt,'ft','ALTITUDE',200,'#ffe66d');
  CC.drawMinimap(ctx,state,world,W,H);
  CC.drawGauges(ctx,state,W,H);
  CC.drawAttitude(ctx,state,W,H);
  CC.drawBankMeter(ctx,state,W,H);
  if(state.message&&state.time<state.messageUntil){
    ctx.font='900 30px system-ui,sans-serif';ctx.textAlign='center';
    var tw=ctx.measureText(state.message).width;
    CC.panel(ctx,W/2-tw/2-24,H*0.20-40,tw+48,58,16);
    ctx.fillStyle='#ffe66d';ctx.fillText(state.message,W/2,H*0.20);
  }
  if(state.warning){
    ctx.font='900 20px system-ui,sans-serif';ctx.textAlign='center';
    ctx.fillStyle=(Math.floor(state.time*3)%2)?'#ff7b6b':'#ffd6cf';
    ctx.fillText('⚠ '+state.warning+' ⚠',W/2,86);
  }
};
