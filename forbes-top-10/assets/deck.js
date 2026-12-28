(()=>{
const B=document.body,F=[...document.querySelectorAll('.f')],pg=document.getElementById('pg'),ALL=new URLSearchParams(location.search).has('all');
if(ALL)B.classList.add('all');
const fit=()=>{const s=document.documentElement.style;if(ALL){s.setProperty('--k',1);return}
 const w=innerWidth,h=innerHeight,k=Math.min(w/1600,h/900);s.setProperty('--k',k);s.setProperty('--dx',(w-1600*k)/2+'px');s.setProperty('--dy',(h-900*k)/2+'px');s.setProperty('--by',h-900*k+'px')};
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,250));fit();
const gap=i=>i&&F[i].dataset.c!==F[i-1].dataset.c;
/* 인쇄·한 번에 보기용 페이징 */
F.forEach((f,n)=>{const d=document.createElement('div');d.className='pn';d.setAttribute('aria-hidden','true');
 d.innerHTML='<div class="sg">'+F.map((_,i)=>`<i class="${gap(i)?'gs ':''}${i<n?'ps':i===n?'cu':''}"></i>`).join('')+`</div><div class="ct"><span>${f.dataset.c}</span><b>${n+1} / ${F.length}</b></div>`;f.append(d)});
if(ALL)return;
/* 아래쪽 페이징 */
const sg=pg.querySelector('.sg'),lab=pg.querySelector('.ct span'),num=pg.querySelector('.ct b'),pv=pg.querySelector('.pv'),nx=pg.querySelector('.nx');
const seg=F.map((f,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`${i+1}쪽 ${f.dataset.t}`);b.title=`${i+1}. ${f.dataset.t}`;if(gap(i))b.className='gs';b.onclick=()=>show(i);sg.append(b);return b});
let cur=-1;
const show=i=>{i=Math.max(0,Math.min(F.length-1,i));if(cur>=0)F[cur].classList.remove('on');cur=i;F[i].classList.add('on');
 seg.forEach((b,n)=>{b.classList.toggle('ps',n<i);n===i?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
 lab.textContent=F[i].dataset.c;num.textContent=`${i+1} / ${F.length}`;pv.disabled=!i;nx.disabled=i===F.length-1;history.replaceState(null,'','#'+(i+1))};
const next=()=>cur<F.length-1&&show(cur+1),prev=()=>cur>0&&show(cur-1);
pv.onclick=prev;nx.onclick=next;
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const k=e.key,btn=e.target.closest&&e.target.closest('#pg button,a');
 if(btn&&(k==='Enter'||k===' '))return;
 if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(k)){e.preventDefault();next()}
 else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(k)){e.preventDefault();prev()}
 else if(k==='Home')show(0);else if(k==='End')show(F.length-1);
 else if(k==='f'||k==='F')document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen()});
/* 터치: 오른쪽을 누르거나 왼쪽으로 밀면 다음, 왼쪽 1/3을 누르거나 오른쪽으로 밀면 이전. 마우스: 누르면 다음 */
let d=null;
addEventListener('pointerdown',e=>{d=!e.isPrimary||e.button||e.target.closest('#pg button,a')?null:{x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId}});
addEventListener('pointercancel',()=>d=null);
addEventListener('pointerup',e=>{if(!d||e.pointerId!==d.id)return;const x=e.clientX-d.x,y=e.clientY-d.y,far=Math.hypot(x,y),t=e.timeStamp-d.t;d=null;
 if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.2)return x<0?next():prev();
 if(far>14||t>700)return;
 e.pointerType!=='mouse'&&e.clientX<innerWidth/3?prev():next()});
/* 빠르게 두 번 누르거나 두 손가락으로 벌려도 확대되지 않게 */
addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault();const b=e.target.closest&&e.target.closest('#pg button,a'),c=e.changedTouches[0];if(b&&c&&document.elementFromPoint(c.clientX,c.clientY)?.closest('#pg button,a')===b)b.click()},{passive:false});
addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
for(const n of['gesturestart','gesturechange','dblclick'])addEventListener(n,e=>e.preventDefault(),{passive:false});
addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});
const go=()=>show((parseInt(location.hash.slice(1))||1)-1);
addEventListener('hashchange',go);go();
})();
