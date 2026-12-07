// A trilha usa uma melodia modal em ré. Os efeitos têm envelopes e timbres próprios.
let context, musicGain, timer;
let musicEnabled=true, beat=0;
const melody=[62,69,65,64,62,0,60,57,62,65,67,69,72,69,65,0];
function note(frequency,endFrequency,seconds,type,volume,destination) {
  if (!context || context.state!=='running') return;
  const osc=context.createOscillator(), gain=context.createGain(), now=context.currentTime;
  osc.type=type;
  osc.frequency.setValueAtTime(frequency,now);
  osc.frequency.exponentialRampToValueAtTime(endFrequency,now+seconds);
  gain.gain.setValueAtTime(.0001,now);
  gain.gain.exponentialRampToValueAtTime(volume,now+.014);
  gain.gain.exponentialRampToValueAtTime(.0001,now+seconds);
  // O ganho de cada nota controla seu ataque e decaimento. O destino encaminha a nota à trilha ou
  // diretamente à saída de efeitos.
  osc.connect(gain).connect(destination);
  osc.onended=()=>{osc.disconnect();gain.disconnect();};
  osc.start(now); osc.stop(now+seconds+.02);
}
function musicBeat(){
  const pitch=melody[beat%melody.length];
  const freq=440*2**((pitch-69)/12);
  if(pitch) note(freq,freq,.85,'triangle',.095,musicGain);
  if(beat%4===0) note(beat%8===0?73.4:87.3,73.4,1.8,'sine',.10,musicGain);
  beat++;
}
export function startAudio(){
  if(!context) {
    context=new AudioContext(); musicGain=context.createGain(); musicGain.connect(context.destination);
    musicGain.gain.value=.65;
    timer=setInterval(musicBeat,470);
  }
  context.resume().then(musicBeat).catch(()=>{});
}
export function toggleMusic(){
  musicEnabled=!musicEnabled;
  if(musicGain) musicGain.gain.setTargetAtTime(musicEnabled?.65:0,context.currentTime,.06);
  return musicEnabled;
}
// Cada evento escolhe duas frequências, uma duração e uma forma de onda. Q controla só a trilha.
const cues={
  bolt:[400,64,.12,'triangle'], hurt:[125,44,.26,'sawtooth'], pickup:[660,1320,.36,'sine'],
  enemyHit:[205,82,.14,'square'], ghost:[440,240,.47,'sine'], slime:[175,55,.29,'triangle'],
  death:[265,30,.67,'sawtooth'], door:[100,51,.48,'triangle'], place:[520,1040,.55,'triangle'],
  seal:[380,42,1.1,'sawtooth']
};
export function sound(name){
  if(context) note(...cues[name],.13,context.destination);
}
export function endMusic(){clearInterval(timer); if(musicGain) musicGain.gain.setTargetAtTime(0,context.currentTime,.4);}
