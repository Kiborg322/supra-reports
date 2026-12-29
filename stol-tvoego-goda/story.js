'use strict';
const byId=id=>document.getElementById(id);
const stage=byId('stage'),art=byId('art'),story=byId('story'),pin=byId('pin'),signin=byId('signin'),code=byId('code'),profile=byId('mode');
const scenes={regular:['visits','travel','khinkali','taste','house','bonus','postcard'],single:['visits','khinkali','taste','postcard'],empty:['visits','jubilee','general','postcard']};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let step=-1,shown=false,touch,ready=false,cardFile=null,cardToken=0,toastTimer,prevSize;
function scene(){return step<0?'cover':scenes[profile.value][step]}
function toast(text){const el=byId('status');clearTimeout(toastTimer);el.innerText=text;el.hidden=!text;if(text)toastTimer=setTimeout(()=>el.hidden=true,3200)}
const need={cover:['s53','logo'],visits:['f166'],travel:['f28'],khinkali:['s62'],taste:['s96'],house:['f146'],bonus:['s26'],general:['s26'],jubilee:['f134'],postcard:['s96','f146','logo','s26','s53']};
const jobs={};
async function asset(key){
 if(media[key])return;
 if(!jobs[key])jobs[key]=(async()=>{
  let img=new Image();img.src=key+(key==='logo'?'.svg':'.webp');
  try{await img.decode();media[key]=img}catch(e){delete jobs[key];throw e}
 })();
 return jobs[key]
}
let request=0;
function prep(names){return Promise.all(names.map(asset))}
async function change(target,reveal=false){
 const page=target<0?'cover':scenes[profile.value][target];if(!page)return;
 const token=++request,isCode=!code.hidden;let timer=setTimeout(()=>{if(token===request)toast('Накрываем на стол…')},220);
 try{await prep(need[page]);if(token!==request)return;
  toast('');let dir=target>=step?1:-1;step=target;shown=reveal;
  if(isCode){pin.blur();code.hidden=true;pin.value=''}
  render(dir);
  const after=scenes[profile.value][step+1];if(after)prep(need[after]).catch(()=>{});
 }catch(e){if(token===request)toast('Не удалось загрузить фото. Попробуйте ещё раз.');console.warn(e)}
 finally{clearTimeout(timer)}
}
function render(dir=0){
 if(!ready)return;
 const cur=scene(),last=cur==='postcard',list=scenes[profile.value],H=last?640:stage.clientHeight*360/stage.clientWidth;
 const frame=createFrame(H);
 const text=paint(frame,cur,profile.value,H,shown);
 stage.classList.toggle('last',last);art.classList.toggle('postcard',last);
 byId('caption').textContent=text;
 signin.hidden=step>=0||!code.hidden;story.hidden=step<0;
 story.className=last?'final':'';
 story.style.color=cur==='taste'?deep:paper;
 byId('meter').innerHTML=list.map((_,i)=>'<i class="'+(i<=step?'done':'')+'"></i>').join('');
 byId('position').textContent=(step+1)+' / '+list.length;
 byId('next').textContent=step===list.length-2?'К открытке':'Дальше';
 byId('reveal').hidden=cur!=='taste'||profile.value!=='regular'||shown;
 byId('end').hidden=!last;
 let old=art.lastElementChild;
 if(dir&&!reduced.matches&&old&&!last&&old.dataset.scene!=='postcard'){
  for(let el of [...art.children])if(el!==old)el.remove();
  old.animate([{transform:'none'},{transform:'translateX('+dir*-35+'%) rotate('+dir*-7+'deg)',opacity:0}],{duration:420,fill:'forwards'}).finished.then(()=>old.remove());
  frame.node.animate([{transform:'translateX('+dir*100+'%)'},{transform:'none'}],{duration:440,easing:'cubic-bezier(.15,.7,.2,1)'});
 }else art.replaceChildren();
 frame.node.dataset.scene=cur;art.append(frame.node);
 if(!reduced.matches&&dir){
  frame.ctx[1].canvas.animate([{transform:'translateY(14%) rotate('+dir*13+'deg) scale(.83)'},{transform:'none'}],{duration:710,easing:'cubic-bezier(.18,.84,.21,1.08)'});
  frame.ctx[2].canvas.animate([{opacity:0},{opacity:1}],{duration:350,easing:'ease-in',fill:'backwards'});
 }
 const token=++cardToken;cardFile=null;
 if(last){
  byId('share').hidden=true;
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
  let ctx=canvas.getContext('2d');frame.ctx.forEach(c=>ctx.drawImage(c.canvas,0,0));
  canvas.toBlob(b=>{if(token!==cardToken||!b)return;cardFile=new File([b],'supra-2026.png',{type:'image/png'});byId('share').hidden=!navigator.canShare?.({files:[cardFile]})},'image/png');
 }
}
function home(){request++;code.hidden=true;pin.value='';byId('error').textContent='';change(-1)}
function next(){if(step>=0)change(step+1)}
function back(){if(step<=0)home();else change(step-1)}
byId('start').onclick=()=>{code.hidden=false;signin.hidden=true;byId('cancel').focus({preventScroll:true})};
byId('check').onsubmit=e=>{e.preventDefault();if(pin.value==='2026'){change(0)}else{byId('error').textContent='Неверный код. Попробуйте 2026.';pin.select()}};
pin.oninput=()=>{pin.value=pin.value.replace(/\D/g,'');byId('error').textContent=''};
byId('demo').onclick=()=>{pin.value='2026';byId('error').textContent='';byId('check').requestSubmit()};
byId('cancel').onclick=byId('restart').onclick=home;
byId('skip').onclick=()=>change(scenes[profile.value].length-1);
byId('again').onclick=()=>change(0);
byId('next').onclick=next;byId('prev').onclick=back;
byId('reveal').onclick=()=>{shown=true;render();if(!reduced.matches)art.lastElementChild.children[1].animate([{transform:'scaleX(0) rotate(-12deg)'},{transform:'none'}],{duration:380,easing:'ease-out'})};
story.addEventListener('pointerdown',e=>{touch=e.target.closest('button')?null:[e.clientX,e.clientY]});
story.addEventListener('pointercancel',()=>touch=null);
story.addEventListener('pointerup',e=>{
 if(!touch||e.target.closest('button'))return;
 const [x,y]=touch;touch=null;let dx=e.clientX-x;
 if(Math.abs(e.clientY-y)>48)return;
 if(Math.abs(dx)>35)return dx<0?next():back();
 if(Math.abs(dx)>12)return;
 const box=stage.getBoundingClientRect(),rx=(x-box.x)/box.width,ry=(y-box.y)/box.height;
 if(!byId('reveal').hidden&&rx>.24&&rx<.76&&ry>.28&&ry<.66)return byId('reveal').click();
 if(rx<.32)back();else next();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')home();
 if(step<0)return;
 if(e.key==='ArrowRight')next();else if(e.key==='ArrowLeft')back()
});
byId('save').onclick=()=>{
 if(!cardFile)return toast('Готовим открытку… Нажмите ещё раз через секунду.');
 let a=document.createElement('a');a.href=URL.createObjectURL(cardFile);a.download=cardFile.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
};
byId('share').onclick=async()=>{if(!cardFile)return;try{await navigator.share({files:[cardFile]})}catch(e){if(e.name!=='AbortError')toast('Сохраните открытку и отправьте как фото.')}};
new ResizeObserver(()=>{let size=stage.clientWidth+'x'+stage.clientHeight;if(prevSize!==size&&code.hidden){prevSize=size;render()}}).observe(stage);
async function init(){
 try{
  await Promise.all([prep(need.cover),...['Appetite','Noah','Slim'].map(f=>document.fonts.load('24px '+f))]);
  ready=true;render(1);byId('loading').hidden=true;
  prep(['f166','s26','s62','s96','f28','f146']).catch(()=>{})
 }catch(e){byId('loading').innerHTML='<p>Связь за столом прервалась</p><button class="primary" onclick="location.reload()">Попробовать ещё раз</button>';console.warn(e)}
}
init();
