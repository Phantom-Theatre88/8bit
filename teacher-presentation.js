/* Shared, text-only emphasis for static and changing teacher messages. */
(() => {
  const selector = '.teacher-speech,.teacher-bubble,.sim8-teacher-speech,.common-teacher-speech,.teacher .speech,.s16-teacher p,.di-teacher-copy p,.sd-teacher-copy,#floatTeacher';
  // Longest terms first so a concept is highlighted as one phrase.
  const terms = [
    'IGMP Snooping','キャリブレーション','基準位置','移動範囲','移動距離','遮断シール','固定センサー','電源',
    'START','END','READY','DMX値','DMX','Coarse','Fine','Master','8-bit','16-bit','チャンネル番号','Start','Stop','LSB','LOW','HIGH',
    'R・G・B','RGBW','RGB','White','Amber','LED構成','PAN','TILT','精度比較','ネットワーク','IPアドレス','重複','LAN用パケット','Node','Universe','全Node','負荷','冗長化','Star','Ring','別経路',
    '電圧','電流','電力','抵抗','実効値','最大値','周波数','100V','141V','テスター','N線','L1側','L2側','単相','三相','120°','中性線','接地','受変電設備','分電盤','幹線','ブレーカー','回路','照明','動力',
    '水抵抗器','強電制御','弱電制御','光源','光の広がり','Spot','Flood','View','Fader'
  ].sort((a,b)=>b.length-a.length);
  const pattern = new RegExp(terms.map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
  const seen = new WeakMap();
  function decorate(speech) {
    const text = speech.textContent;
    if (seen.get(speech) === speech.innerHTML) return;
    speech.querySelectorAll('strong.teacher-keyword').forEach(el=>el.replaceWith(document.createTextNode(el.textContent)));
    speech.normalize();
    const walker = document.createTreeWalker(speech, NodeFilter.SHOW_TEXT);
    const nodes = []; while(walker.nextNode()) nodes.push(walker.currentNode);
    const used = new Set();
    let count = speech.querySelectorAll('strong,b').length;
    for (const node of nodes) {
      if (node.parentElement.closest('strong,b,a,button,script,style')) continue;
      const fragment = document.createDocumentFragment(); let offset = 0;
      for (const match of node.data.matchAll(pattern)) {
        if (count >= 3 || used.has(match[0])) continue;
        // Avoid decorating English tokens inside unrelated words.
        if (/^[A-Za-z]/.test(match[0]) && /[A-Za-z]/.test(node.data[match.index-1]||'')) continue;
        if (/[A-Za-z]$/.test(match[0]) && /[A-Za-z]/.test(node.data[match.index+match[0].length]||'')) continue;
        fragment.append(node.data.slice(offset,match.index));
        const strong = document.createElement('strong'); strong.className='teacher-keyword'; strong.textContent=match[0]; fragment.append(strong);
        offset=match.index+match[0].length; used.add(match[0]); count++;
      }
      if(offset){fragment.append(node.data.slice(offset));node.replaceWith(fragment);}
    }
    // Only markup changes: speech wording and existing links are preserved.
    if (speech.textContent !== text) throw new Error('Teacher emphasis changed the text');
    seen.set(speech,speech.innerHTML);
  }
  const pending = new Set(); let scheduled = false;
  function queue(speech) {
    pending.add(speech);
    if(scheduled)return;
    scheduled=true;
    queueMicrotask(()=>{scheduled=false;for(const el of pending)if(el.isConnected)decorate(el);pending.clear();});
  }
  function scan(root){if(root.matches?.(selector))queue(root);root.querySelectorAll?.(selector).forEach(queue);}
  scan(document);
  new MutationObserver(records=>{
    for(const record of records){
      const el=record.target.nodeType===Node.ELEMENT_NODE?record.target:record.target.parentElement;
      const speech=el?.closest(selector);if(speech)queue(speech);
      record.addedNodes.forEach(node=>{if(node.nodeType===Node.ELEMENT_NODE)scan(node);});
    }
  }).observe(document.body,{subtree:true,childList:true,characterData:true});
})();
