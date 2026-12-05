const Module_NetDmxPacket = (() => {
  const base = new URL('assets/dmx_on_lan/packet-room/', document.baseURI);
  const labels = ['青', '橙', '緑', '紫', '黄'];
  const palette = ['#56a8ff','#ffad4d','#58d580','#bc92ff','#ffdf56'];
  let instance;
  function getHTML() {
    return `<section id="dmx-packet-observation" class="dmx-packet-room" hidden aria-labelledby="dmx-packet-heading">
      <h3 id="dmx-packet-heading">Universeを選んで、Nodeの中を見てみよう</h3>
      <div class="dmx-packet-tools">
        <div class="dmx-packet-universes" role="group" aria-label="観察するUniverse">${labels.map((color,i)=>`<button type="button" data-packet-universe="${i}" style="--packet-color:${palette[i]}" aria-pressed="false" aria-label="Universe ${i+1}（${color}）">U${i+1}</button>`).join('')}</div>
      </div>
      <div class="dmx-packet-yard">
        <canvas data-packet-yard role="img" aria-label="操車場の一部。手前の5本の中からUniverseを選ぶと、その列車が右からNode駅に入ります。客車の値は最初の3chを表示します。"></canvas>
        <button type="button" class="dmx-packet-station" data-packet-observe disabled aria-label="Nodeの中を見る" aria-haspopup="dialog" aria-controls="dmx-packet-dialog"><span aria-hidden="true">▶</span></button>
      </div>
      <p class="dmx-packet-note">列車を選んだら、Node駅を押して動画を見てみよう。</p>
      <p class="dmx-packet-status" role="status"></p>
      <dialog id="dmx-packet-dialog" class="dmx-packet-dialog" aria-labelledby="dmx-packet-dialog-title">
        <div class="dmx-packet-dialog-bar"><h3 id="dmx-packet-dialog-title">Nodeの中を見てみよう</h3><button type="button" data-packet-close>図に戻る ×</button></div>
        <canvas data-packet-film width="1280" height="720" role="img" aria-label="AKARIが汽車から受け取ったDMX値を変えずに梱包し、左のLANへ送り出す様子。"></canvas>
        <div class="dmx-packet-dialog-bar"><p class="dmx-packet-note">3chを抜き出した例。機器の内部構造ではなく、運び方のたとえです。</p><button type="button" data-packet-replay>もう一度見る</button></div>
      </dialog>
    </section>`;
  }
  function create(root) {
    const W=1280,H=720, film=root.querySelector('[data-packet-film]'),dock=root.querySelector('[data-packet-yard]'),yard=dock.parentElement;
    let x=film.getContext('2d'),mirrored=false;
    const artPromises=[];
    function loadArt(name){
      const im=new Image();
      const ready=new Promise((resolve,reject)=>{ im.onload=resolve; im.onerror=()=>reject(new Error(name)); });
      artPromises.push(ready);
      im.src=new URL(name+'.webp',base).href;
      return im;
    }
const shots=[
 ['#56a8ff',[128,64,255]],['#ffad4d',[90,180,45]],['#58d580',[255,0,128]],
 ['#bc92ff',[10,200,60]],['#ffdf56',[0,255,170]]
];
    const still=loadArt('still');
    const packing=loadArt('packing');
    const plate=loadArt('plate');
    const chestMark=loadArt('chestMark');
    const engine0=loadArt('engine0');
    const engine1=loadArt('engine1');
    const engine2=loadArt('engine2');
    const engine3=loadArt('engine3');
    const engine4=loadArt('engine4');
    const coach0=loadArt('coach0');
    const coach1=loadArt('coach1');
    const coach2=loadArt('coach2');
    const coach3=loadArt('coach3');
    const coach4=loadArt('coach4');
    const engineSprites=[engine0,engine1,engine2,engine3,engine4];
    const coachSprites=[coach0,coach1,coach2,coach3,coach4];

    const observe=root.querySelector('[data-packet-observe]');
    const choices=[...root.querySelectorAll('[data-packet-universe]')];
    const status=root.querySelector('[role="status"]');
    const dialog=root.querySelector('dialog');
    const close=root.querySelector('[data-packet-close]');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const limit=8.8;
    let u=0, start=0, frame=0, visible=false, loaded=false;
const clamp=v=>Math.min(1,Math.max(0,v)),ease=v=>{v=clamp(v);return v*v*(3-2*v)},lerp=(a,b,t)=>a+(b-a)*t;
const jp='"Noto Sans CJK JP","Hiragino Sans",system-ui,sans-serif';
const mono='"DejaVu Sans Mono",Menlo,monospace';
function box(l,t,w,h,r,fill,stroke,sw=1){
 x.beginPath();x.roundRect(l,t,w,h,r);
 if(fill){x.fillStyle=fill;x.fill()}
 if(stroke){x.strokeStyle=stroke;x.lineWidth=sw;x.stroke()}
}
function txt(s,l,t,sz,col='#eef8fe',weight=750,align='left',font=jp){
 x.fillStyle=col;x.font=(weight>=700?'bold ':'')+sz+'px '+font;x.textAlign=align;x.textBaseline='middle';if(mirrored){x.save();x.translate(l,t);x.scale(-1,1);x.fillText(s,0,0);x.restore();}else x.fillText(s,l,t);
}
function line(x1,y1,x2,y2,color,w=1){
 x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.strokeStyle=color;x.lineWidth=w;x.stroke()
}
function triangle(source,sx,sy,w,h,arr,lower=false){
 const [a,b,c,d]=arr;
 let points=lower?[b,d,c]:[a,b,c];
 const cx=(points[0][0]+points[1][0]+points[2][0])/3;
 const cy=(points[0][1]+points[1][1]+points[2][1])/3;
 points=points.map(p=>[cx+(p[0]-cx)*1.025,cy+(p[1]-cy)*1.025]);
 const A=(lower?d[0]-c[0]:b[0]-a[0])/w;
 const B=(lower?d[1]-c[1]:b[1]-a[1])/w;
 const C=(lower?d[0]-b[0]:c[0]-a[0])/h;
 const D=(lower?d[1]-b[1]:c[1]-a[1])/h;
 const ox=lower?d[0]-A*w-C*h:a[0],oy=lower?d[1]-B*w-D*h:a[1];
 x.save();x.beginPath();x.moveTo(...points[0]);x.lineTo(...points[1]);x.lineTo(...points[2]);x.closePath();x.clip();
 x.transform(A,B,C,D,ox,oy);
 x.drawImage(source,sx-1,sy-1,w+2,h+2,-1,-1,w+2,h+2);x.restore();
}
const beat=(t,on,off)=>ease((t-on)/.27)*(1-ease((t-off)/.33));
function drawCharacter(source,alpha,zones){
 if(!source.complete||!source.naturalWidth||alpha<=0)return;
 x.save();x.globalAlpha=alpha;
 const stride=29, left=380, top=2, right=990, bottom=527;
 if(!zones.length){x.drawImage(source,0,0);x.restore();return;}
 const point=(px,py)=>{
  let xx=px,yy=py;
  for(const [cx,cy,rx,ry,dx,dy,tilt] of zones){
   const u=(px-cx)/rx,v=(py-cy)/ry;
   const w=Math.max(0,1-u*u-v*v)**1.65;
   xx+=(dx-v*tilt)*w; yy+=(dy+u*tilt)*w;
  }
  return [xx,yy]
 };
 for(let j=top;j<bottom;j+=stride)for(let i=left;i<right;i+=stride){
  const w=Math.min(stride,right-i),h=Math.min(stride,bottom-j);
  const a=point(i,j),b=point(i+w,j),c=point(i,j+h),d=point(i+w,j+h);
  if(a[0]===i&&b[0]===i+w&&c[0]===i&&d[0]===i+w&&a[1]===j&&b[1]===j&&c[1]===j+h&&d[1]===j+h){
   x.drawImage(source,i,j,w,h,i,j,w,h);continue;
  }
  triangle(source,i,j,w,h,[a,b,c,d]);triangle(source,i,j,w,h,[a,b,c,d],true);
 }
 x.restore();
}
function picture(t){
 x.fillStyle='#123147';x.fillRect(0,0,W,H);
 if(plate.complete&&plate.naturalWidth)x.drawImage(plate,0,0,W,H);
 const lean=ease((t-.66)/.25)*(1-ease((t-5.92)/.24));
 if(lean<.5){
  const comeBack=beat(t,6.04,7.18);
  drawCharacter(still,1,comeBack>0?[[902,331,135,96,10*comeBack,-10*comeBack,6*comeBack]]:[]);
 }else{
  const attention=beat(t,1.00,4.75),pack=beat(t,1.3,3.90),tag=beat(t,4.10,4.85),push=beat(t,5.08,5.76);
  drawCharacter(packing,1,[
   [622,220,136,145,-5*attention,10*attention,-8*attention],
   [531,465,132,68,17*pack+38*push,-13*pack,7*pack],
   [745,464,144,68,-16*pack-20*tag+32*push,-9*pack-20*tag-3*push,-9*tag]
  ]);
 }
 // The original mark follows the left breast of the polo in each key pose.
 let g=x.createLinearGradient(0,0,0,530);
 g.addColorStop(0,'#061927bd');g.addColorStop(.25,'#09172600');
 g.addColorStop(.63,'#0a1b2c00');g.addColorStop(1,'#071522eb');
 x.fillStyle=g;x.fillRect(0,0,W,530);
 x.fillStyle='#0d1b29';x.fillRect(0,526,W,H-526);
}
function token(cx,cy,ch,value,col,alpha=1,scale=1){
 x.save();x.globalAlpha=alpha;x.translate(cx,cy);x.scale(scale,scale);
 box(-38,-28,76,56,12,'#12293b',col,1.8);
 txt('CH '+ch,0,-13,12,'#b8cbd9',750,'center',mono);txt(String(value),0,10,21,'#f2fbff',850,'center',mono);
 x.restore();
}
function capsule(cx,cy,col,seal,opacity=1){
 x.save();x.globalAlpha=opacity;x.translate(cx,cy);
 let g=x.createLinearGradient(0,-48,0,48);g.addColorStop(0,'#d7ffff47');g.addColorStop(.6,'#172c4299');g.addColorStop(1,'#204865aa');
 box(-120,-44,240,88,44,g,seal>0?col+'cc':'#bee7f6',2.7);
 x.globalAlpha*=.65;
 line(-82,-35,80,-35,'#e9ffff',1.3);
 if(seal>0){
  x.globalAlpha=opacity*seal;
  x.shadowBlur=15;x.shadowColor=col;
  box(-48,-61,96,29,9,col,null);
  x.shadowBlur=0;txt('U'+(u+1),0,-45,19,'#142130',900,'center',mono);
 }
 x.restore();
}
function trainArrival(t,col,values){
 const p=Math.max(0,Math.min(1,t/1.16));
 const dx=-490*(1-p)**2.05;
 x.save();x.beginPath();x.rect(0,304,458,190);x.clip();
 for(let k=1;k<=448;k+=17){
  line(k-3,476,k+4,483,'#665343',5);
  line(k-3,475,k+3,479,'#aa8b6c',1.2);
 }
 line(0,474,449,474,'#a4b7c8',1.7);
 x.save();x.shadowColor=col;x.shadowBlur=10;line(0,477,450,477,col,2.6);x.restore();
 box(449,447,6,33,2,'#354858','#b6cbdc',1);
 line(443,448,455,448,col,3);
 const engine=engineSprites[u], coach=coachSprites[u];
 // Animated steam remains behind the cab and chimney of the original illustration.
 for(let i=0;i<5;i++){
  const life=(t*1.14+i/5)%1;
  const cx=404+dx-life*65, cy=366-life*52+Math.sin(i*4+life*5)*2.8;
  const r=7+life*11;
  const a=(1-life)*(t<1.3?.88:Math.max(.25,.62-(t-1.3)*.1));
  const g=x.createRadialGradient(cx,cy,1,cx,cy,r);
  g.addColorStop(0,'rgba(247,248,255,'+a.toFixed(3)+')');
  g.addColorStop(.48,'rgba(219,232,250,'+(a*.8).toFixed(3)+')');
  g.addColorStop(1,'rgba(162,189,222,0)');
  x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fillStyle=g;x.fill();
 }
 x.translate(dx,0);
 for(let i=2;i>=0;i--){
  const cx=260-i*95;
  line(cx-51,448,cx+51,448,'#acb6c3',3);
  if(coach.complete&&coach.naturalWidth)x.drawImage(coach,cx-43,384,86,90);
  // Replace only the photographed numeral panel; data follows the selected Universe.
  const panel=x.createLinearGradient(0,398,0,438);
  panel.addColorStop(0,'#f1f9ff');panel.addColorStop(.45,'#e4f2fc');
  const tint=col.slice(1).match(/../g).map(v=>Math.round(.49*parseInt(v,16)+.51*244));
  panel.addColorStop(1,'rgb('+tint.join(',')+')');
  box(cx-29,398,58,43,4,panel,col,1.8);
  const take=ease((t-(1.18+i*.42))/1.47);
  x.save();x.globalAlpha=1-ease(take/.11);
  txt('CH '+(i+1),cx,406,8,'#203a53',800,'center',mono);
  txt(String(values[i]),cx,423,26,'#111c31',900,'center',mono);x.restore();
  x.save();x.globalAlpha=ease(take/.11)*.63;
  txt('CH '+(i+1),cx,419,11,'#203a53',800,'center',mono);x.restore();
 }
 if(engine.complete&&engine.naturalWidth)x.drawImage(engine,299,363,148,112);
 x.restore();
 return dx;
}

function draw(t,num=u){
 u=Math.max(0,Math.min(4,num));
 t=Math.min(limit,Math.max(0,t));
 const [col,values]=shots[u];
 const packed=t>=4.0, leaving=ease((t-5.51)/1.7),rise=ease((t-7.08)/1.0);
 x.fillStyle='#0d1b29';x.fillRect(0,0,W,H);
 txt('AKARIの発送室',36,35,32,'#f3fbff',850);
 box(1077,12,165,48,12,col,null);
 txt('UNIVERSE '+(u+1),1159,34,18,'#111d28',900,'center',mono);
 x.save();x.translate(W,70);x.scale(-1,1);mirrored=true;picture(t);
 mirrored=false;x.restore();
 // The uniform mark remains readable and on AKARI's left chest in both poses.
 if(chestMark.complete&&chestMark.naturalWidth){
  const working=t>=.785&&t<=6.04;
  x.save();x.translate(working?697:700,(working?362:348)+70);x.rotate(working?-.012:.076);x.globalAlpha=working?.91:.97;
  const w=working?47:50,h=w*chestMark.naturalHeight/chestMark.naturalWidth;
  x.drawImage(chestMark,-w/2,-h/2,w,h);x.restore();
 }
 const active=t<1.18?0:t<4?1:t<5.5?2:3;
 const captions=['DMXの汽車が、受け取り口に到着。','客車から受け取った値を、変えずに梱包。','どのUniverseか分かる札を付ける。','汽車はここまで。カプセルだけがLANへ。'];
 box(756,95,489,48,10,'#0e2436bb','#7fadb877');
 txt(captions[active],775,119,21,'#ecfbff');
 x.save();x.translate(W,70);x.scale(-1,1);mirrored=true;
 const dx=trainArrival(t,col,values), baseY=452;
 const px=lerp(625,1042,leaving)+rise*105, py=baseY-rise*187;
 const parcelScale=1-.55*leaving;
 x.save();x.globalAlpha=leaving*.58;
 line(757,baseY,1042,baseY,col,2);
 line(1042,baseY,px,py,col,2);
 x.restore();
 x.save();x.translate(px,py);x.scale(parcelScale,parcelScale);capsule(0,0,col,ease((t-4.23)/.52),1-rise*.7);x.restore();
 // A short highlight coincides with fingertip contact, before transport starts.
 const contact=beat(t,5.07,5.45);
 if(contact>0){
  x.save();x.globalAlpha=contact*.72;x.shadowBlur=11;x.shadowColor=col;
  line(537,baseY+22,570,baseY+22,col,2.6);x.restore();
 }
 for(let i=0;i<3;i++){
  const f=ease((t-(1.18+i*.42))/1.47);
  if(f<=0)continue;
  const ax=260-i*95+dx, tx=px-(i-1)*67*parcelScale;
  const opacity=ease(f/.075)*(1-rise*.7);
  token(lerp(ax,tx,f),lerp(419,py,f)-Math.sin(Math.PI*f)*68,i+1,values[i],col,opacity,lerp(.72,.81*parcelScale,f));
 }
 txt('DMX列車',194,508,16,'#d4e4ee',800,'center');
 txt(t<4.0?'梱包台':'透明カプセル',625,508,16,'#d4e4ee',800,'center');
 txt('LANへ',1056,508,16,'#d4e4ee',800,'center');
 mirrored=false;x.restore();
 line(34,597,1246,597,col,2);
 txt('各チャンネルの値はそのまま。',640,641,31,'#eff8ff',850,'center');
 txt('LANで送れるよう、パケットにまとめます。',640,680,27,'#cfe6f3',750,'center');
 return {before:[...values],after:packed?[...values]:null,universe:u+1};
}
let siding=-1, sidingFrame=0, sidingTime=1.17;
const SIDING_WIDTH=960, SIDING_COUNT=5, SIDING_STOP=196;
// These five operable lanes are a crop of a larger yard, not a limit on Universes.
function drawBeyondLanes(cap,height){
 const distance=x.createLinearGradient(0,0,0,cap);
 distance.addColorStop(0,'#314550');
 distance.addColorStop(1,'#15212b00');
 x.fillStyle=distance;x.fillRect(0,0,960,cap);
 for(let i=0;i<4;i++){
  const y=cap*[.12,.23,.39,.63][i];
  const depth=(i+1)/4;
  const left=157+(3-i)*43;
  x.save();x.globalAlpha=.38+depth*.3;
  line(left,y-6,966,y+1,'#222e34',5+depth*10);
  for(let j=left+6;j<966;j+=11+depth*9){
   const tilt=(j-left)*.008;
   line(j-2,y-8+tilt,j+1,y-1+tilt+depth*7,'#6c645a',1.2+depth*2);
  }
  for(const offset of [-4,2+depth*4]){
   line(left,y+offset-2,966,y+offset+5,'#89949b',1+depth*.65);
  }
  x.restore();
 }
 // The closest foreground line is deliberately clipped by the lower edge.
 const near=height-3;
 x.save();x.globalAlpha=.68;
 line(184,near+2,968,near+8,'#715d49',28);
 for(let j=187;j<972;j+=30)line(j,near-10,j+9,near+14,'#3a2e24',8);
 line(184,near-6,968,near-1,'#acb2af',2.5);
 line(184,near+10,968,near+15,'#aab3bc',2.5);
 x.restore();
}
function fillTracks(t=sidingTime){

 const prior=x;
 x=dock.getContext('2d');
 x.save();x.scale(dock.width/SIDING_WIDTH,dock.width/SIDING_WIDTH);
 const height=dock.height*SIDING_WIDTH/dock.width;
 const cap=92, foot=62, pitch=(height-cap-foot)/SIDING_COUNT;
 const g=x.createLinearGradient(0,0,914,height);
 g.addColorStop(0,'#1c2936');g.addColorStop(.40,'#141e28');g.addColorStop(1,'#0c1721');
 x.fillStyle=g;x.fillRect(0,0,SIDING_WIDTH,height);
 drawBeyondLanes(cap,height);
 // Only the five lanes in focus receive numbered tags or a selectable train.
 for(let n=0;n<SIDING_COUNT;n++){
  const gy=cap+(n+1)*pitch-13;
  const lit=n===siding, col=lit?shots[n][0]:'#697681';
  if(lit){
   const halo=x.createLinearGradient(0,gy-pitch+8,0,gy+14);
   halo.addColorStop(0,'#15232d00');halo.addColorStop(1,col+'28');
   x.fillStyle=halo;x.fillRect(159,gy-pitch+7,801,pitch+7);
  }
  const ballast=x.createLinearGradient(161,gy-18,161,gy+23);
  ballast.addColorStop(0,'#403e3b');ballast.addColorStop(.56,'#6a5848');ballast.addColorStop(1,'#292826');
  box(137,gy-17,823,43,4,ballast,null);
  for(let j=0;j<210;j++){
   const xx=143+(j*139.81+n*43)%817, yy=gy-15+((j*83.33+n*11)%39);
   box(xx,yy,2+(j%5),1+(j%3),1,['#b4a18855','#211f1b88','#897a65','#a0947a66'][j%4],null);
  }
  for(let j=146;j<960;j+=24){
   line(j+2,gy-9,j+8,gy+22,'#221d18',8);
   line(j,gy-12,j+6,gy+19,'#735f4e',6);
   line(j-1,gy-11,j+5,gy+19,'#ac94715e',1.4);
  }
  for(const y of [gy-3,gy+12]){
   line(143,y+2,960,y+2,'#1a1b20',5);line(143,y,960,y,lit?col:'#aeb9c2',2);
   line(146,y-1,960,y-1,'#f5e2bd70',1);
  }
  const tw=lit?66:60, tagY=gy-pitch*.69;
  box(924-tw,tagY-18,tw,36,5,lit?col:'#202d38',lit?col:'#465565',1);
  txt('U'+(n+1),924-tw/2,tagY,24,lit?'#101a25':'#c0ccd6',850,'center',mono);
 }
 // A cropped platform and station facade, lit in the same warm register as the illustration.
 const wall=x.createLinearGradient(0,0,170,0);
 wall.addColorStop(0,'#49413a');wall.addColorStop(.62,'#70604d');wall.addColorStop(1,'#443e3a');
 box(-29,49,178,height-66,3,wall,'#2d2a28',4);
 for(let yy=67,k=0;yy<height-22;yy+=13,k++){
  line(0,yy,149,yy,'#302a24aa',1.4);
  for(let j=(k%2)*19;j<155;j+=38)line(j,yy-12,j,yy,'#322a235f',1.4);
 }
 const platform=x.createLinearGradient(133,0,186,0);
 platform.addColorStop(0,'#6b6558');platform.addColorStop(.8,'#8b816b');platform.addColorStop(1,'#403a30');
 box(146,55,44,height-72,4,platform,'#302922',2);
 for(let yy=62;yy<height-20;yy+=28)line(149,yy,183,yy+2,'#48413488',1.5);
 line(181,58,181,height-20,'#d8b26a',2);
 for(const yy of [158,height*.57,height*.8]){
  if(yy>height-62)continue;
  box(29,yy,67,44,4,'#1b1920','#ae9070',2);
  const glow=x.createLinearGradient(0,yy,0,yy+43);
  glow.addColorStop(0,'#f6d899');glow.addColorStop(1,'#9f764f');
  box(34,yy+5,57,32,1,glow,null);
  line(62,yy+5,62,yy+38,'#514331',4);line(34,yy+22,91,yy+22,'#514331',3);
 }
 x.beginPath();x.moveTo(0,10);x.lineTo(121,10);x.lineTo(178,41);x.lineTo(0,41);x.closePath();
 const roof=x.createLinearGradient(0,10,0,42);roof.addColorStop(0,'#5a5553');roof.addColorStop(1,'#2d3035');
 x.fillStyle=roof;x.fill();
 for(let j=3;j<137;j+=17)line(j,11,j+28,40,'#151a205e',2);
 box(-15,39,200,12,2,'#504535','#a38b6c',1.6);
 box(-10,51,185,13,1,'#17161977',null);
 box(21,75,111,44,5,'#1b2530','#ecd1a2',2);
 txt('Node',76,97,29,'#fff0d3',900,'center',mono);
 if(siding>=0){
  const [col,vals]=shots[siding];
  const gy=cap+(siding+1)*pitch-13;
  const p=Math.max(0,Math.min(t/1.03,1)), motion=(SIDING_WIDTH-SIDING_STOP+22)*(1-p)**2.1;
  x.save();
  x.beginPath();x.rect(190,gy-pitch+5,SIDING_WIDTH-190,pitch+5);x.clip();
  x.translate(SIDING_STOP+motion,gy+6);
  drawSidingVehicles(col,vals,pitch);
  x.restore();
 }
 x.restore();
 x=prior;
}
function drawSidingVehicles(col,vals,pitch){
 const eng=engineSprites[siding],car=coachSprites[siding];
 const engineW=190, coachW=150, spacing=161, firstCoach=201;
 const engineH=Math.min(112,(pitch-30)*.90);
 const coachH=Math.min(86,engineH*.78);
 function leftFacing(sprite,a,w,h){
  if(!sprite.complete||!sprite.naturalWidth)return;
  x.save();x.translate(a+w,0);x.scale(-1,1);x.drawImage(sprite,0,-h,w,h);x.restore();
 }
 // The continuing unlabelled cars are clipped at the edge by the rail yard.
 for(let i=4;i>=0;i--){
  const a=firstCoach+i*spacing;
  if(a>SIDING_WIDTH-SIDING_STOP+1)continue;
  line(a-10,-11,a+coachW+8,-11,'#181d21',5);
  line(a-10,-13,a+coachW+8,-13,'#b5bfcc',2.4);
  leftFacing(car,a,coachW,coachH);
  const panelH=coachH*.56, bottom=-coachH*.26, top=bottom-panelH;
  const panel=x.createLinearGradient(0,top,0,bottom);
  panel.addColorStop(0,i<3?'#f3f9fc':'#b6c8d7');
  panel.addColorStop(1,i<3?'#b8cee1':'#798d9c');
  box(a+32,top,94,panelH,5,panel,col,1.8);
  if(i<3){
   txt('CH '+(i+1),a+79,top+panelH*.27,Math.max(9,panelH*.25),'#203a53',800,'center',mono);
   txt(String(vals[i]),a+79,top+panelH*.68,Math.max(17,panelH*.49),'#111c31',900,'center',mono);
  }else{
   txt('…',a+68,top+panelH*.48,Math.max(17,panelH*.55),'#2a4560',800,'center',mono);
  }
 }
 leftFacing(eng,0,engineW,engineH);
}

function drawDock(){fillTracks(sidingTime)}
function chooseSiding(i,animate){

 u=i;siding=i;sidingTime=1.17;
 choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 observe.disabled=!loaded;
 status.textContent='Universe '+(i+1)+'を選択しました。Node駅を押すと動画が始まります。';
 if(sidingFrame)cancelAnimationFrame(sidingFrame);
 sidingFrame=0;
 if(!animate||reduced.matches){drawDock();return;}
 const begin=performance.now();sidingTime=0;drawDock();
 function step(now){sidingTime=(now-begin)/1000;drawDock();sidingFrame=sidingTime<1.08?requestAnimationFrame(step):0;}
 sidingFrame=requestAnimationFrame(step);
}
function resizeSidings(){
 if(!visible)return;
 const d=yard.getBoundingClientRect(), ratio=Math.min(window.devicePixelRatio||1,2);
 if(d.width<2||d.height<2)return;
 const w=Math.ceil(d.width*ratio),h=Math.ceil(d.height*ratio);
 if(dock.width!==w||dock.height!==h){dock.width=w;dock.height=h;}
 drawDock();
}

    function pause(){if(frame) cancelAnimationFrame(frame);frame=0;}
    function tick(now){
      if(!visible||!dialog.open){pause();return;}
      const t=Math.min(limit,(now-start)/1000);
      draw(t);frame=t<limit?requestAnimationFrame(tick):0;
      if(!frame)status.textContent=`Universe ${u+1}の値は梱包の前後で同じです。`;
    }
    function play(){
      if(!loaded||!visible||!dialog.open)return;
      pause();
      if(reduced.matches){draw(4.88);return;}
      draw(0);start=performance.now();frame=requestAnimationFrame(tick);
    }
    choices.forEach((button,i)=>button.addEventListener('click',()=>chooseSiding(i,true)));
    observe.addEventListener('click',()=>{
      if(!visible||!loaded||siding<0||dialog.open)return;
      const source=observe.getBoundingClientRect();
      dialog.showModal();
      const bounds=dialog.getBoundingClientRect();
      dialog.style.setProperty('--packet-origin-x',(source.left+source.width/2-bounds.left)+'px');
      dialog.style.setProperty('--packet-origin-y',(source.top+source.height/2-bounds.top)+'px');
      if(!reduced.matches)dialog.animate([{opacity:.35,transform:'scale(.33)'},{opacity:1,transform:'scale(1)'}],{duration:240,easing:'ease-out'});
      close.focus();play();
    });
    root.querySelector('[data-packet-replay]').addEventListener('click',play);
    close.addEventListener('click',()=>dialog.close());
    dialog.addEventListener('close',()=>{pause();if(visible)observe.focus();});
    const watcher=new ResizeObserver(resizeSidings);watcher.observe(yard);
    Promise.all(artPromises).then(()=>{
      loaded=true;observe.disabled=siding<0;
      if(visible)resizeSidings();
    }).catch(()=>{
      status.classList.add('is-visible');
      status.textContent='アニメーションの素材を読み込めませんでした。ページを再読み込みしてください。';
    });
    return {setVisible(value){
      if(visible===value)return;
      visible=value;
      if(!visible){pause();if(sidingFrame)cancelAnimationFrame(sidingFrame);sidingFrame=0;sidingTime=1.17;if(dialog.open)dialog.close();}
      else {resizeSidings();requestAnimationFrame(resizeSidings);}
    }};
  }
  return {getHTML,setVisible(value){
    if(!instance&&value){
      const root=document.getElementById('dmx-packet-observation');
      if(!root)return;
      instance=create(root);
    }
    instance?.setVisible(value);
  }};
})();
