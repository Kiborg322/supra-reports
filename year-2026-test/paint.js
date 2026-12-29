const blue='#172e73', deep='#102357', paper='#fff6df', sun='#ffda69', red='#d93227', lime='#d2de69';
const media={}, A='Appetite',S='Slim',N='Noah';
const masks={
 platter:['s53',300,308,470,'M203 208Q235 197 275 196L281 193L275 184Q284 175 298 176L300 162L262 168L263 133Q286 124 304 125L301 176Q327 177 324 185L319 198L366 204L366 172Q388 173 410 168L411 214C523 254 562 347 512 409C448 498 273 515 156 464C37 412 28 276 163 226L199 211L201 198L159 200L162 161Q183 161 207 166Z'],
 bread:['s96',284,335,463,'M53 219Q57 208 106 207C142 205 156 237 236 214Q369 181 418 237Q450 267 456 337Q459 398 488 415Q536 442 505 453Q467 475 408 468L289 466C149 459 67 411 86 301Q92 259 59 231Z'],
 boat:['s26',171,448,296,'M28 433Q29 407 64 392L66 379L88 374L95 381L93 399Q123 399 144 391L139 364L165 355L173 366L169 382Q211 383 233 411Q275 378 306 373Q324 382 315 401Q294 419 242 441C258 539 141 553 84 536Q17 516 28 433Z'],
 kh:['s62',241,353,136,'M217 295L224 284L236 288L243 286L252 288L264 298L264 322C268 337 299 349 307 371C320 402 287 424 243 424Q166 420 175 384C181 357 215 354 220 315Z'],
 cheese:['s26',151,169,257,'M27 169C36 99 128 79 207 100Q277 119 280 169Q272 242 158 245Q33 238 27 169Z'],
 courier:['f28',277,211,400,'M85 400L81 368L67 357L53 300L57 286L54 252L76 214L99 214L119 227L130 276L174 204L213 213Q229 180 250 204L277 182L274 159L303 151L277 141L281 135L269 132L275 122L266 116L271 106L264 98L271 85L269 76L275 73L275 62L285 55L282 49L294 48L299 40L309 37L314 29L322 34L328 23L339 31L347 26L355 33L366 32L368 41L379 42L381 51L390 53L388 60L396 68L392 83L400 94L396 102L401 107L397 114L399 128L389 135L382 130L372 138L375 144L411 141L449 146L452 162L449 197Q482 231 459 286L455 324L449 332L444 382L426 380L426 400Z']
};
function createFrame(height=640){
 let node=document.createElement('div');node.className='frame';
 const ctx=[0,1,2].map(()=>{
 let el=document.createElement('canvas');el.width=1080;el.height=Math.round(height*3);el.setAttribute('aria-hidden',true);node.append(el);let c=el.getContext('2d');c.scale(3,3);return c});
 return {node,ctx}
}
function paint(frame,scene,mode,H,show=false,dish='Хачапури по-аджарски'){
 let [c,front,ink]=frame.ctx, descriptions=[];
 const one=mode==='single',empty=mode==='empty',W=360,m=H/640,r=Math.min(m,1.12);
 function at(x,y,a,s,fn){c.save();c.translate(x,y);c.rotate(a*Math.PI/180);c.scale(s,s);fn();c.restore()}
 function shape(d,color,line=0){let p=typeof d=='string'?new Path2D(d):d;c.fillStyle=c.strokeStyle=color;if(line){c.lineCap='round';c.lineJoin='round';c.lineWidth=line;c.stroke(p)}else c.fill(p)}
 function dot(x,y,R,col){c.beginPath();c.arc(x,y,R,0,Math.PI*2);c.fillStyle=col;c.fill()}
 function rect(y,h,color){c.fillStyle=color;c.fillRect(0,y,360,h)}
 function line(t,x,y,size,color=paper,font=A,max=320,a=0){
  descriptions.push(t);at(x,y,a,1,()=>{c.fillStyle=color;c.font=size+'px '+font;c.textAlign='center';let metrics=c.measureText(t),width=metrics.width;c.scale(Math.min(1,max/width),1);c.fillText(t,0,(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2)})
 }
 function para(t,y,col=paper,size=18,width=308){
  c.font=size+'px '+N;let rows=[''];for(let word of t.split(' ')){let l=rows.length-1,trial=(rows[l]+' '+word).trim();if(c.measureText(trial).width>width&&rows[l])rows.push(word);else rows[l]=trial}
  rows.forEach((v,i)=>line(v,180,y+(i-(rows.length-1)/2)*size*1.23,size,col,N,width))
 }
 function plate(name,x,y,width,angle=0,edge=false){
  let [file,cx,cy,w,d]=masks[name];at(x,y,angle,width/w,()=>{c.translate(-cx,-cy);let p=new Path2D(d);if(edge)shape(p,paper,7*w/width);c.clip(p);c.drawImage(media[file],0,0,600,name==='courier'?400:600)})
 }
 function photo(name,x,y,w,h,pan=.5,v=.5,tilt=0){
  let im=media[name],z=Math.max(w/im.width,h/im.height);
  at(x,y,tilt,1,()=>{c.beginPath();c.rect(-w/2,-h/2,w,h);c.clip();c.drawImage(im,-w/2+(w-im.width*z)*pan,-h/2+(h-im.height*z)*v,im.width*z,im.height*z)})
 }
 function rip(y,k,col){
  c.beginPath();c.moveTo(-2,H+5);for(let i=-2;i<364;i+=2)c.lineTo(i,y+(i-180)*k+Math.sin(i*37)*1.1+Math.cos(i*.32)*1.4+Math.cos(i*.08)*2.1);c.lineTo(365,H+5);c.fillStyle=col;c.fill()
 }
 function blaze(x,y,radius,col,n=24,short=.76){
  let p=new Path2D();for(let i=0;i<2*n;i++){let a=i*Math.PI/n,t=radius*(i%2?short:1);p.lineTo(x+Math.cos(a)*t,y+Math.sin(a)*t)}p.closePath();shape(p,col)
 }
 function sprig(x,y,k,a,col=paper){
  at(x,y,a,k,()=>{shape('M0 0 Q-10 -52 10 -110',col,2.4)
   for(let i=0;i<5;i++){for(let side of [-1,1])at(-3+i*i*.49,-10-i*17+side*2,side*(49-i*4),1-i*.07,()=>{shape('M0 0 Q-11 -12 1 -29 Q10 -9 0 0',col)})}
   shape('M9 -106Q2 -123 16 -131Q21 -116 9 -106',col)
  })
 }
 function fruit(x,y,k,a,col=red,inside=paper){
  at(x,y,a,k,()=>{shape('M-6 -23L-14 -36L-3 -32L0 -43L5 -32L14 -37L7 -23C44 -19 40 30 1 32C-38 30 -43 -19 -6 -23Z',col);
   shape('M-21 -10Q-31 16 -3 24M-2 -18Q13 -16 21 3',inside,1.6);for(let i=0;i<3;i++)for(let j=0;j<3;j++)dot(-9+i*9,-7+j*9+(i%2)*4,2.4,inside)})
 }
 function spark(x,y,z,color=sun){at(x,y,12,z/20,()=>shape('M0 -21 Q1 -2 14 0 Q1 2 0 21 Q-2 2 -14 0 Q-1 -2 0 -21',color))}
 function rays(x,y,s,a,col=sun){at(x,y,a,s,()=>shape('M2 -1L-20 -9 M8 -10L-5 -29 M3 9L-19 15',col,3))}
 function loop(x,y,w,h,a,col=sun){at(x,y,a,1,()=>{c.scale(w/180,h/66);shape('M50 -29C-69 -52 -149 18 -52 32S130 3 81 -18Q40 -37 -11 -29',col,2.8)})}
 function grain(){
  let g=media.noise;
  if(!g){g=document.createElement('canvas');g.width=g.height=300;let t=g.getContext('2d'),d=t.createImageData(300,300),seed=47;
    for(let i=0;i<d.data.length;i+=4){seed=(seed*16807)%2147483647;let n=seed%256;d.data[i]=d.data[i+1]=d.data[i+2]=n;d.data[i+3]=12+((i%24===0||Math.floor(i/1200)%6===1)?13:0)}t.putImageData(d,0,0);media.noise=g}
  c.save();c.setTransform(1,0,0,1,0,0);c.fillStyle=c.createPattern(g,'repeat');c.fillRect(0,0,1080,H*3);c.restore()
 }
 function logo(x,y,w){c.drawImage(media.logo,x-w/2,y-w*32/95,w,w*64/95)}
 function folk(y,col=paper){
  for(let i=0;i<=18;i++){let x=i*20;at(x,y,0,1,()=>{shape('M-10 0L0 -9L10 0L0 9Z',col,1.4);shape('M-4 0L0 -4L4 0L0 4Z',col);dot(10,7,1.6,col);dot(10,-7,1.6,col)})}
 }
 rect(0,H,blue);
 switch(scene){
 case 'postcard':{
  rect(0,H,red);
  photo('f146',180,302,398,323,.72,.50,-6);
  at(180,108,-6,1,()=>{c.fillStyle=blue;c.fillRect(-220,-160,440,121);c.fillRect(-220,-40,440,124);c.translate(-180,0);folk(73)});
  rip(389,-.13,paper);rip(398,-.13,blue);
  line(empty?'ЗА СУПРУ!':one?'ЗА ВСТРЕЧУ!':'МОЙ СТОЛ',179,56,48,paper,A,313,-6);
  line('2026',174,125,86,sun,A,285,-6);
  rays(48,142,.85,0);rays(296,117,.85,176);
  blaze(280,335,127,red,23,.82);sprig(327,368,1.12,-6);
  plate('bread',222,303,282,-24,true);
  plate(empty?'boat':one?'boat':'platter',101,363,224,11,true);
  sprig(30,365,1.14,-4,lime);fruit(307,395,1.4,22,red,paper);spark(263,454,16);spark(34,290,18);
  if(empty){line('10 лет по любви',180,484,35,sun,A,317,-5);line('Владивосток, за вас!',180,534,31,paper,S,298,-3)}
  else if(one){line('Хинкали и хачапури',180,487,30,paper,A,320,-4);line('На Набережной',180,536,34,sun,S,300,-5)}
  else{line('18 встреч • 84 хинкали',180,487,27,paper,A,324,-4);line('Мой вкус — по-аджарски!',180,534,29,sun,S,317,-5)}
  logo(180,594,90);line('ВЛАДИВОСТОК',74,598,12,paper,N,108);line('ДЕМО',286,598,12,paper,N);break}
 case 'cover':{
  const p=.574*H-5;
  blaze(180,p,144*r,red,27,.81);
  sprig(36,p+48,1.18,-10);sprig(318,p+48,1.29,11);
  fruit(24,p-54,.88,-19);fruit(345,p-74,1.05,22);sprig(39,p+96,.66,-32,lime);sprig(322,p+99,.64,28,lime);
  spark(40,H*.227,15);spark(321,H*.213,18);spark(297,H*.246,8);
  c=front;plate('platter',180,p+7,309*r,-6);
  c=ink;logo(180,42*m,77*r);
  line('ВЛАДИВОСТОК',78,H*.066,12,paper,N,100);line('2 0 2 6',280,H*.066,16,paper,N);
  line('СТОЛ',178,H*.169,76*r,paper,A,282,-4);
  line('твоего',181,H*.246,41*r,sun,S,182,-7);
  rays(84,H*.264,.7,0);rays(272,H*.235,.7,170);
  line('ГОДА',179,H*.328,75*r,paper,A,272,-4);
  break}
 case 'visits':
  photo('f166',180,.314*H,376*r,.64*H,.5,.28);
  rect(0,H*.103,'#101735bc');
  rip(H*.575,-.1,paper);rip(H*.587,-.1,blue);
  sprig(353,H*.8,.97,-7,sun);fruit(344,.75*H,.8,11);sprig(3,H*.81,.82,8);
  c=front;at(180,H*.528,-6,1,()=>shape('M-127 -23 L132 -26 L124 3 L129 20 L-133 24 L-125 6Z',sun));line('Гамарджоба!',180,H*.528,37,blue,S,230,-6);
  c=ink;
  if(empty||one){
   line(one?'С первой':'За общий',180,H*.646,48*r);
   line(one?'встречей!':'стол!',180,H*.721,48*r);
   para(one?'В 2026 году по Вашей карте был один заказ. Вспомним, что в нём было?':'На карте пока нет заказов. Покажем, каким был этот год в нашей Супре.',H*.831,paper,17,278)
  }else{
   line('18 раз',174,H*.683,78*r,paper,A,280,-4);rays(45,.655*H,.65,-10);
   para('мы накрывали для Вас стол. Как хорошо, что Вы приходили!',H*.823,paper,18,284)
  }break;
 case 'travel':
  rect(0,H,red);blaze(178,.61*H,224*r,'#ee5136',24,.66);
  c=front;plate('courier',175,H*.62,387*r,-6,true);
  c=ink;rip(H*.737,.09,paper);rip(H*.749,.09,deep);
  line('А ещё мы',130,H*.167,39*r,paper,A,210,-6);
  line('к Вам!',205,H*.257,65*r,sun,A,248,-6);rays(323,H*.192,1,147,paper);
  line('6 доставок',93,.367*H,30*r,paper,S,138,-12);loop(93,.37*H,149,58,-12);
  para('А 3 заказа Вы забрали с собой. Домашний стол тоже любит Супру!',.828*H,paper,18,306);break;
 case 'khinkali':
  rect(0,H,blue);folk(.128*H);sprig(16,H*.35,.87,18,lime);sprig(337,H*.36,.91,-11,lime);
  line(one?'4':'84',180,H*.30,178*r,sun,A,286,-6);
  c=front;
  plate('kh',12,H*.487,115,-23);if(!one)plate('kh',339,H*.447,106,27);
  plate('kh',286,H*.578,133,18);plate('kh',69,H*.593,127,-15);plate('kh',174,H*.527,148,6);
  c=ink;spark(47,H*.406,17);spark(292,.675*H,15);
  line('хинкали',180,H*.747,47*r,paper,A,282,-4);
  para(one?'с телятиной в заказе на Набережной. Берите за хвостик!':'в заказах по Вашей карте. Кому достался последний?',.833*H,paper,17,292);break;
 case 'taste':{
  rect(0,H,paper);blaze(180,H*.436,165*r,sun,28,.77);
  line(one?'К хинкали':'Вкус года',180,H*.18,47*r,blue,A,304,-5);
  line(one?'ещё и лодочка!':show?'Вот он!':'Угадаете блюдо?',180,H*.26,32*r,red,S,220,-6);
  c=front;
  if(show||one){plate('bread',180,H*.469,323*r,-24);rays(49,.404*H,.92,-6,red);sprig(320,.58*H,.64,23,blue)}
  else{dot(180,.47*H,121*r,blue);dot(180,.47*H,108*r,paper);dot(180,.47*H,105*r,blue);for(let i=0;i<24;i++)at(180,.47*H,i*15,r,()=>shape('M0 -86L6 -95L0 -104L-6 -95Z',paper,1.2));line('?',180,.47*H,122*r,paper,A,128,-8)}
  c=ink;
  if(show||one){
    let parts=dish.split(' '),len=dish.length;let best=1;for(let i=2;i<parts.length;i++)if(Math.abs(parts.slice(0,i).join(' ').length-len/2)<Math.abs(parts.slice(0,best).join(' ').length-len/2))best=i;
    line(parts.slice(0,best).join(' '),180,.68*H,35*r,blue,A,324);
    line(parts.slice(best).join(' '),180,.743*H,35*r,blue,A,324);
    para(one?'Желток смешать с сыром, бортик отломить. Дальше Вы знаете!':'В 12 заказах! Ещё в девяти — хинкали с телятиной.',.837*H,blue,17,306)
  }break}
 case 'house':
  photo('f146',180,H*.5,360,H,.64);rect(0,H*.11,'#081335aa');
  rip(H*.59,-.15,paper);rip(H*.601,-.15,red);sprig(338,.805*H,1.11,4,sun);
  c=ink;
  at(136,H*.61,-8,1,()=>shape('M-109 -24L106 -23L99 21L-111 24Z',sun));
  line('Ваш уголок',136,H*.61,32,deep,S,190,-8);
  line('На Набережной',168,H*.718,39*r,paper,A,304,-3);
  para('11 встреч из 18 — в том самом доме, с которого всё началось.',.83*H,paper,17,303);break;
 case 'bonus':
  rect(0,H,deep);line('От души!',180,.19*H,52*r,sun,A,305,-6);
  c=front;blaze(180,.461*H,157*r,red,21,.86);plate('cheese',180,.46*H,318*r,-12);
  c=ink;fruit(45,.601*H,1.04,-18);sprig(37,.58*H,.77,-7);sprig(298,.432*H,.84,36);spark(302,.617*H,22);
  line('1 240',181,.675*H,78*r,paper,A,280,-5);
  line('бонусов',200,.75*H,40*r,sun,S,182,-7);
  para('Вы списали в этом году, когда расплачивались за заказы.',.846*H,paper,17,313);break;
 case 'general':
  photo('s26',180,.368*H,360,.74*H,.37);
  rect(0,H*.11,'#081335aa');rip(.567*H,.12,paper);rip(.578*H,.12,blue);
  c=front;line('«Хинкали',180,.637*H,42*r,paper,A,286,-4);line('под ёлкой»',180,.714*H,46*r,sun,A,320,-4);
  c=ink;para('На новогоднем столе — сванские хинкали, фиджин и голень ягнёнка.',.825*H,paper,17,310);break;
 case 'jubilee':
  photo('f134',180,H*.305,360,H*.61,.14);rect(0,H*.106,'#081335af');rip(H*.50,-.13,paper);rip(H*.512,-.13,red);
  c=front;line('10 лет',170,H*.591,83*r,paper,A,293,-6);
  c=ink;line('по любви',210,H*.695,51*r,sun,S,240,-9);
  para('В декабре начали отмечать юбилей Супры. А в январе — день рождения дома на Набережной!',H*.818,paper,17,306);break;
 }
 grain();return descriptions.join('. ')
}
