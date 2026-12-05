const Module_NetDmxPacket = (() => {
  const base = new URL('assets/dmx_on_lan/packet-room/', document.baseURI);
  const labels = ['青', '橙', '緑', '紫', '黄'];
  const palette = ['#56a8ff','#ffad4d','#58d580','#bc92ff','#ffdf56'];
  let instance;
  function getHTML() {
    return `<section id="dmx-packet-observation" class="dmx-packet-room" hidden aria-label="パケット化の観察">
      <div class="dmx-packet-tools">
        <div class="dmx-packet-universes" role="group" aria-label="観察するUniverse">${labels.map((color,i)=>`<button type="button" data-packet-universe="${i}" style="--packet-color:${palette[i]}" aria-pressed="${i===0}" aria-label="Universe ${i+1}（${color}）">U${i+1}</button>`).join('')}</div>
        <button type="button" class="dmx-packet-observe" data-packet-observe>機器の中をのぞいてみよう</button>
      </div>
      <canvas width="1280" height="720" role="img" aria-label="汽車の客車から同じDMX値をカプセルに詰め、LANに送り出す様子。"></canvas>
      <p class="dmx-packet-note">3chだけを抜き出した例です。機器の実際の内部構造ではなく、運び方のたとえです。</p>
      <p class="dmx-packet-status" role="status"></p>
    </section>`;
  }
  function create(root) {
    const W=1280,H=720, c=root.querySelector('canvas'),x=c.getContext('2d');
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
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const limit=8.8, initial=1.17;
    let u=0, start=0, frame=0, visible=false, loaded=false;
    const clamp=v=>Math.min(1,Math.max(0,v)), ease=v=>{v=clamp(v);return v*v*(3-2*v)}, lerp=(a,b,t)=>a+(b-a)*t;
    const jp='"Noto Sans CJK JP","Hiragino Sans",system-ui,sans-serif';
const mono='"DejaVu Sans Mono",Menlo,monospace';
function box(l,t,w,h,r,fill,stroke,sw=1){
 x.beginPath();x.roundRect(l,t,w,h,r);
 if(fill){x.fillStyle=fill;x.fill()}
 if(stroke){x.strokeStyle=stroke;x.lineWidth=sw;x.stroke()}
}
function txt(s,l,t,sz,col='#eef8fe',weight=750,align='left',font=jp){
 x.fillStyle=col;x.font=(weight>=700?'bold ':'')+sz+'px '+font;x.textAlign=align;x.textBaseline='middle';x.fillText(s,l,t);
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
 if(!zones.length){x.drawImage(source,0,0,W,H);x.restore();return;}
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
 if(chestMark.complete&&chestMark.naturalWidth){
  const bent=lean>=.5;
  x.save();x.translate(bent?681:682,bent?361:347);
  x.rotate(bent?.012:-.076);x.globalAlpha=bent?.91:.97;
  const w=bent?48:51,h=w*chestMark.naturalHeight/chestMark.naturalWidth;
  x.drawImage(chestMark,-w/2,-h/2,w,h);x.restore();
 }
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
 txt('AKARIの発送室',35,35,32,'#f3fbff',850);
 box(1077,12,165,48,12,col,null);
 txt('UNIVERSE '+(u+1),1159,34,18,'#111d28',900,'center',mono);
 x.save();x.translate(0,70);picture(t);
 const active=t<1.18?0:t<4?1:t<5.5?2:3;
 const captions=['DMXの汽車が、受け取り口に到着。','客車から受け取った値を、変えずに梱包。','どのUniverseか分かる札を付ける。','汽車はここまで。カプセルだけがLANへ。'];
 box(34,32,484,46,10,'#0e2436bb','#7fadb877');
 txt(captions[active],49,55,21,'#ecfbff');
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
  const ax=260-i*95+dx, tx=px+(i-1)*67*parcelScale;
  const opacity=ease(f/.075)*(1-rise*.7);
  token(lerp(ax,tx,f),lerp(419,py,f)-Math.sin(Math.PI*f)*68,i+1,values[i],col,opacity,lerp(.72,.81*parcelScale,f));
 }
 txt('DMX列車',194,508,16,'#d4e4ee',800,'center');
 txt(t<4.0?'梱包台':'透明カプセル',625,508,16,'#d4e4ee',800,'center');
 txt('LANへ',1056,508,16,'#d4e4ee',800,'center');
 x.restore();
 line(34,597,1246,597,col,2);
 txt('各チャンネルの値はそのまま。',640,641,31,'#eff8ff',850,'center');
 txt('LANで送れるよう、パケットにまとめます。',640,680,27,'#cfe6f3',750,'center');
 return {before:[...values],after:packed?[...values]:null,universe:u+1};
}

    function pause(){if(frame) cancelAnimationFrame(frame);frame=0;}
    function tick(now){
      if(!visible){pause();return;}
      const t=Math.min(limit,(now-start)/1000);
      draw(t);frame=t<limit?requestAnimationFrame(tick):0;
      if(!frame){
        observe.textContent='もう一度見る';
        status.textContent=`Universe ${u+1}の値は梱包の前後で同じです。`;
      }
    }
    function play(){
      if(!loaded||!visible)return;
      pause();
      if(reduced.matches){
        draw(4.88);
        status.textContent=`Universe ${u+1}の値は梱包の前後で同じです。`;
        return;
      }
      status.textContent='';start=performance.now();
      frame=requestAnimationFrame(tick);
    }
    choices.forEach((button,i)=>button.addEventListener('click',()=>{
      u=i;
      choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      status.textContent='Universe '+(u+1)+'を選びました。';
      if(!loaded||!visible)return;
      if(frame)play();else draw(initial);
    }));
    observe.addEventListener('click',play);
    observe.disabled=true;
    const ready=Promise.all(artPromises).then(()=>{
      loaded=true;observe.disabled=false;
      if(visible)draw(initial);
    }).catch(()=>{
      status.classList.add('is-visible');
      status.textContent='アニメーションの素材を読み込めませんでした。ページを再読み込みしてください。';
    });
    return {
      setVisible(value){
        if(visible===value)return;
        visible=value;
        if(!visible)pause();
        else if(loaded)draw(initial);
      }
    };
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
