export class AudioWorld{
  constructor(){this.ctx=null;this.master=null;this.enabled=true;}
  init(){if(this.ctx)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;this.ctx=new C();this.master=this.ctx.createGain();this.master.gain.value=.2;this.master.connect(this.ctx.destination);}
  tone(freq,duration,volume=.08,type='sine'){if(!this.ctx||!this.enabled)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,this.ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+duration);o.connect(g);g.connect(this.master);o.start();o.stop(this.ctx.currentTime+duration);}
  step(water,sprint){this.tone(water?125:sprint?85:105,.12,water?.045:.025,water?'triangle':'sine');}
  alert(){this.tone(440,.18,.07,'triangle');setTimeout(()=>this.tone(330,.22,.06,'triangle'),180);}
  complete(){this.tone(520,.3,.06);setTimeout(()=>this.tone(660,.4,.06),240);}
  wind(){if(!this.ctx)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type='sawtooth';o.frequency.value=48;g.gain.value=.008;o.connect(g);g.connect(this.master);o.start();}
}