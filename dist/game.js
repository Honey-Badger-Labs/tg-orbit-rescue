const $=q=>document.querySelector(q),dlg=$('main'),colors=['#82dc94','#ff9d88','#a3b5ff']
let sound=false,audio
function tone(f,t=0){if(sound)phrase([f])}
function sign(x){return x>0?'+'+x:String(x)}
function arcade(){location.href='https://honey-badger-labs.github.io/tg-arcade/'}
function cabinet(title,body){
 dlg.innerHTML='<div class=row><h1>'+title+'</h1>'+audioSwitch()+'</div>'+body
 window.scrollTo(0,0)
}
function audioSwitch(){
 return '<button data-sound aria-pressed="'+sound+'" onclick="changeAudio()">'+(sound?'Sound on':'Sound off')+'</button>'
}
function changeAudio(){
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)()
  sound=!sound
  if(sound){audio.resume();phrase([330,494,660])}else {audio.close();audio=null}
  document.querySelectorAll('[data-sound]').forEach(b=>{b.textContent=sound?'Sound on':'Sound off';b.setAttribute('aria-pressed',sound)})
 }catch{sound=false;document.querySelectorAll('[data-sound]').forEach(b=>b.textContent='Audio unavailable')}
}
function phrase(notes,pace=.14,type='sine'){
 if(!sound)return
 notes.forEach((hz,i)=>{
  let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*pace
  o.type=type;o.frequency.value=hz;o.connect(g);g.connect(audio.destination)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.054,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.72)
  o.start(t);o.stop(t+.74)
 })
}
function high(key,value,lower=false){
 try{let old=+localStorage[key]||0;if(value&&(!old||(lower?value<old:value>old)))localStorage[key]=value;return +localStorage[key]||0}catch{return value}
}
function orbitRun(){
 cabinet('Orbit Rescue','<div id=readout></div><canvas width=720 height=720 aria-label="Rescue ship on two orbital lanes"></canvas><button id=jump class=gold>Launch</button><button id=hold hidden>Pause</button><p id=guide>Tap to switch rings. Meet each gold pod before it passes. Three misses end the flight.</p>')
 const canvas=dlg.querySelector('canvas'),g=canvas.getContext('2d'),btn=$('#jump'),msg=$('#readout'),hold=$('#hold')
 let lane=0,theta=-Math.PI/2,target=theta+2.8,ring=1,last=0,playing=false,done=false,miss=0,hit=0,streak=0,score=0
 const stars=Array.from({length:105},()=>[Math.random()*720,Math.random()*720,Math.random()*2+1])
 const pos=(a,r)=>[360+Math.cos(a)*r,360+Math.sin(a)*r]
 function disk(x,y,r,col){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill()}
 function paint(){
  g.fillStyle='#050d1b';g.fillRect(0,0,720,720)
  stars.forEach(v=>disk(...v,'#aacfff88'))
  for(let r of [211,302]){g.beginPath();g.arc(360,360,r,0,Math.PI*2);g.strokeStyle='#315873';g.lineWidth=4;g.stroke()}
  let grad=g.createRadialGradient(290,275,0,350,340,145)
  grad.addColorStop(0,'#40cbc4');grad.addColorStop(.55,'#196891');grad.addColorStop(1,'#071123')
  disk(360,360,134,grad)
  g.fillStyle='white';g.textAlign='center';g.font='bold 68px monospace';g.fillText(score,360,375);g.font='26px monospace';g.fillText('×'+Math.min(5,streak+1),360,421)
  let [x,y]=pos(target,ring?302:211)
  disk(x,y,34,'#ffd27230');disk(x,y,20,'#ffcd76');disk(x,y,9,'#6b411c')
  for(let i=16;i>0;i--)disk(...pos(theta-i*.022,lane?302:211),16-i,'#68ffdd88')
  g.save();g.translate(...pos(theta,lane?302:211));g.rotate(theta);g.fillStyle='#aaffed';g.beginPath();g.moveTo(0,31);g.lineTo(-22,-20);g.lineTo(0,-11);g.lineTo(22,-20);g.fill();g.restore()
  msg.textContent=hit+' / 20 pods · '+(3-miss)+' lives'
 }
 function frame(t){
  if(!canvas.isConnected||!dlg.isConnected||!playing)return
  if(document.hidden){pauseRun();return}
  if(last)theta+=Math.min(.06,(t-last)/1000)*(1.55+hit*.105)
  last=t
  if(theta>=target){
   if(lane===ring){hit++;score+=10*Math.min(5,++streak);tone(450+streak*20)}
   else{miss++;streak=0;tone(140)}
   if(hit===20||miss===3){
    done=true;playing=false;hold.hidden=true;paint()
    msg.textContent=(hit===20?'All safe! ':'Flight over · ')+hit+' pods'
    $('#guide').textContent='Score '+score+' · Best '+high('tgRescue',score)
    btn.textContent='Fly again';return
   }
   target+=2.25+Math.random()*.95;ring=Math.random()<.5?0:1
  }
  paint();requestAnimationFrame(frame)
 }
 function pauseRun(){playing=false;hold.hidden=true;btn.textContent='Resume'}
 hold.onclick=pauseRun
 canvas.onclick=btn.onclick=()=>{
  if(done)return orbitRun()
  if(playing){lane=1-lane;paint();return}
  playing=true;last=0;hold.hidden=false;btn.textContent='Switch ring';requestAnimationFrame(frame)
 }
 paint();btn.focus({preventScroll:true})
}

const oldBest=Number(location.hash.slice(1))
if(Number.isSafeInteger(oldBest)&&oldBest>0){high('tgRescue',oldBest,false);history.replaceState(null,'',location.pathname)}
orbitRun()
