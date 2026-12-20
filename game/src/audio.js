// Comet Courier — tiny WebAudio: engine hum, gate chime, delivery fanfare. Starts on first input.
CC.Audio={ctx:null,engineOsc:null,engineGain:null,
  ensure:function ensureAudio(){
    if(this.ctx||typeof window==='undefined'||!window.AudioContext)return;
    try{
      this.ctx=new window.AudioContext();
      this.engineOsc=this.ctx.createOscillator();this.engineOsc.type='sawtooth';
      var filt=this.ctx.createBiquadFilter();filt.type='lowpass';filt.frequency.value=420;
      this.engineGain=this.ctx.createGain();this.engineGain.gain.value=0.0;
      this.engineOsc.connect(filt);filt.connect(this.engineGain);this.engineGain.connect(this.ctx.destination);
      this.engineOsc.start();
    }catch(e){this.ctx=null;}
  },
  engine:function engineHum(throttle,speedKt){
    if(!this.ctx)return;
    var t=this.ctx.currentTime;
    this.engineOsc.frequency.setTargetAtTime(52+throttle*66+speedKt*0.14,t,0.08);
    this.engineGain.gain.setTargetAtTime(0.018+throttle*0.045,t,0.1);
  },
  tone:function tone(freq,delay,dur,type,vol){
    if(!this.ctx)return;
    var t0=this.ctx.currentTime+delay;
    var o=this.ctx.createOscillator(),g=this.ctx.createGain();
    o.type=type||'sine';o.frequency.value=freq;
    g.gain.setValueAtTime(0.0001,t0);
    g.gain.exponentialRampToValueAtTime(vol||0.12,t0+0.02);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    o.connect(g);g.connect(this.ctx.destination);o.start(t0);o.stop(t0+dur+0.05);
  },
  gateChime:function gateChime(){this.tone(880,0,0.35,'sine',0.14);this.tone(1318,0.09,0.45,'sine',0.12);this.tone(1760,0.18,0.6,'triangle',0.10);},
  bankFull:function bankFull(){this.tone(1174,0,0.3,'triangle',0.10);this.tone(1568,0.08,0.4,'triangle',0.10);},
  denied:function denied(){this.tone(196,0,0.28,'square',0.05);this.tone(165,0.14,0.34,'square',0.05);},
  fanfare:function deliveryFanfare(){
    var notes=[523,659,784,1046,784,1046,1318];
    for(var i=0;i<notes.length;i++)this.tone(notes[i],i*0.13,0.55,'triangle',0.13);
  },
  thud:function landingThud(){this.tone(72,0,0.4,'sine',0.22);this.tone(54,0.05,0.5,'sine',0.18);}
};
