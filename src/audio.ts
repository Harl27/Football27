export class GameAudio {
 private context:AudioContext|null=null;
 private master:GainNode|null=null;
 private enabled=true;

 unlock(){
  if(this.enabled&&!this.context){
   try{
    const AudioConstructor=window.AudioContext||(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
    if(!AudioConstructor)return;
    this.context=new AudioConstructor();
    this.master=this.context.createGain();
    this.master.gain.value=.28;
    this.master.connect(this.context.destination);
   }catch{return;}
  }
  if(this.context?.state==='suspended')void this.context.resume();
 }
 setEnabled(enabled:boolean){
  this.enabled=enabled;
  if(this.master&&this.context)this.master.gain.setTargetAtTime(enabled ? 0.28 : 0,this.context.currentTime,.04);
  if(enabled)this.unlock();
 }
 private tone(frequency:number,duration:number,wave:OscillatorType='sine',volume=.12,delay=0){
  if(!this.enabled||!this.context||!this.master)return;
  const start=this.context.currentTime+delay;
  const oscillator=this.context.createOscillator();
  const gain=this.context.createGain();
  oscillator.type=wave;oscillator.frequency.setValueAtTime(frequency,start);
  gain.gain.setValueAtTime(.0001,start);
  gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),start+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  oscillator.connect(gain);gain.connect(this.master);
  oscillator.start(start);oscillator.stop(start+duration+.02);
 }
 kick(power=.65){this.tone(82+Math.max(0,Math.min(1,power))*65,.11,'triangle',.2);this.tone(190,.045,'square',.035,.008);}
 pass(){this.tone(245,.075,'triangle',.075);this.tone(360,.04,'sine',.025,.025);}
 tackle(){this.tone(58,.13,'triangle',.16);this.tone(105,.065,'square',.04,.02);}
 goal(){[523,659,784,1047].forEach((frequency,index)=>this.tone(frequency,.62,'sine',.09,index*.105));}
 whistle(){this.tone(2050,.18,'square',.055);this.tone(2050,.18,'square',.055,.25);}
 dispose(){if(this.context){void this.context.close();this.context=null;this.master=null;}}
}
