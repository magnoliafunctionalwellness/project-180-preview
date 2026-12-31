/* Project 180 milestone calculator.
   Runs in a closed shadow root: page scripts, pixels, and replay tools see only the
   outer element, never the weight field, slider, or results. Nothing is stored or sent. */
{
const CSS=`
:host{display:block;color:#f5f1e8;font:17px/1.5 "DM Sans",system-ui,sans-serif}
*{box-sizing:border-box;min-width:0}
.box{border-top:1px solid #c0963f;padding-top:clamp(28px,4vw,48px);display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);column-gap:clamp(24px,6vw,96px);grid-template-areas:"h f" "i f" "s f" "r f" "b f" "y y" "n n"}
h3{grid-area:h;font:400 clamp(27px,3vw,40px)/1.15 "Playfair Display",Georgia,serif;margin:0 0 22px;text-wrap:balance;font-variant-numeric:lining-nums}
.in{grid-area:i;display:flex;gap:32px;align-items:flex-end;flex-wrap:wrap}
label{display:block;font-weight:600;margin-bottom:8px}
input[type=text]{width:150px;height:60px;background:#0a0b0a;border:1px solid #b9b3a5;border-radius:4px;color:#f5f1e8;font:500 28px "DM Sans",sans-serif;padding:0 14px;font-variant-numeric:lining-nums}
input[aria-invalid=true]{border-color:#ff9d80}
.goal p{margin:0;line-height:1.35}.goal b{font:400 30px/1.15 "Playfair Display",Georgia,serif;color:#d8b365;font-variant-numeric:lining-nums}
.goal p+p{margin-top:4px}
.err{flex-basis:100%;margin:-18px 0 0;color:#ffb39d;font-size:16px}.err:empty{display:none}
.sl{grid-area:s;margin-top:28px}.sl label{display:flex;justify-content:space-between;margin:0}
output{font-variant-numeric:tabular-nums lining-nums;color:#d8b365}
input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:48px;margin:0;background:none;cursor:pointer;touch-action:pan-y}
input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,#c0963f var(--p,0%),#4a473e var(--p,0%))}
input[type=range]::-moz-range-track{height:6px;border-radius:3px;background:#4a473e}
input[type=range]::-moz-range-progress{height:6px;border-radius:3px;background:#c0963f}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:32px;height:32px;margin-top:-13px;border-radius:50%;background:#f5f1e8;border:5px solid #c0963f}
input[type=range]::-moz-range-thumb{width:32px;height:32px;box-sizing:border-box;border-radius:50%;background:#f5f1e8;border:5px solid #c0963f}
.ends{display:flex;justify-content:space-between;font-size:15px;color:#b9b3a5;margin-top:-6px;position:relative}.mk{position:absolute;left:calc(16px + .25*(100% - 32px));transform:translateX(-50%);white-space:nowrap;color:#d8b365}.mk::before{content:"";position:absolute;left:50%;top:-14px;width:2px;height:12px;background:#d8b365}
.rd{grid-area:r;display:grid;grid-template-columns:1fr 1fr;border-block:1px solid rgba(245,241,232,.17);margin:20px 0 0}
.rd div{padding:14px 0}.rd div+div{padding-left:20px;border-left:1px solid rgba(245,241,232,.17)}
.rd dt{color:#b9b3a5;font-size:16px}.rd dd{margin:2px 0 0;font-size:26px;font-weight:600;line-height:1.2;font-variant-numeric:tabular-nums lining-nums}
.bt{grid-area:b;display:flex;gap:12px;margin-top:20px;flex-wrap:wrap}
button{min-height:48px;padding:10px 20px;border-radius:4px;font:600 16px "DM Sans",sans-serif;cursor:pointer;background:none;color:#f5f1e8;border:1px solid #b9b3a5}
button:first-child{border-color:#c0963f;color:#d8b365}button:hover{background:#1f201b}
button:disabled,input:disabled{opacity:.45;cursor:not-allowed}
:focus-visible{outline:3px solid #d8b365;outline-offset:3px}
.fig{grid-area:f;display:flex;justify-content:center;align-items:center}.fig svg{height:min(520px,60vh);min-height:420px;width:auto}
.yo{grid-area:y;margin-top:28px;border-left:2px solid #c0963f;padding-left:20px;max-width:64ch}.yo:empty{display:none}.yo p{margin:0}.yo p+p{margin-top:6px}.yo .big{font:400 clamp(23px,2.3vw,30px)/1.25 "Playfair Display",Georgia,serif;color:#d8b365;font-variant-numeric:lining-nums}.yo a{color:inherit;text-underline-offset:4px}
.nt{grid-area:n;font-size:15px;color:#d6d0c2;margin:22px 0 0}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(max-width:899px){
.box{grid-template-columns:minmax(0,1fr) 108px;column-gap:16px;grid-template-areas:"h h" "i f" "s s" "r r" "b b" "y y" "n n"}
h3{margin-bottom:18px}.in{gap:14px;flex-direction:column;align-items:flex-start;flex-wrap:nowrap}.err{margin:0;flex-basis:auto}
.fig svg{height:216px;min-height:0}.sl{margin-top:18px}.bt button{flex:1 1 auto}}
`;
const HTML=`<div class="box" role="group" aria-labelledby="t">
<h3 id="t">What would your goal look like?</h3>
<div class="in"><div><label for="w">Starting weight (lb)</label><input id="w" type="text" inputmode="decimal" autocomplete="off" maxlength="6" value="200" aria-describedby="e"></div>
<div class="goal"><p><b id="g"></b> to your first 5%</p><p><b id="m"></b> first milestone</p></div><p class="err" id="e" role="alert"></p></div>
<div class="fig"><svg viewBox="18 6 164 414" role="img" aria-label="Neutral body outline. A gold figure narrows slightly at the torso and hips as the slider moves."><g id="edge" fill="none" stroke="#a29b8a" stroke-width="3.2" stroke-linejoin="round"></g><g id="mask" fill="#0a0b0a"></g><g id="body" fill="#c0963f"></g></svg></div>
<div class="sl"><label for="p">Explore your progress <output id="o" for="p"></output></label><input id="p" type="range" min="0" max="20" step="0.5" value="0"><div class="ends" aria-hidden="true"><span>0%</span><span class="mk">5% first milestone</span><span>20%</span></div></div>
<dl class="rd"><div><dt>Illustrated weight</dt><dd id="i"></dd></div><div><dt>Pounds lost</dt><dd id="l"></dd></div></dl>
<div class="bt"><button type="button" id="go">Show my first 5%</button><button type="button" id="re">Reset</button></div>
<div class="yo" id="y"></div>
<p class="nt">5% is the 180 Promise milestone. Larger percentages are illustrations, not predictions. You and your clinician will set a goal that’s safe for you. Individual results and body shapes vary. This tool doesn’t determine eligibility.</p>
<p class="sr" id="live" aria-live="polite"></p></div>`;

/* Half-widths from the centre line, top to bottom. Third value: how far that point moves in at 5%. */
const SIDE=[[10,50,0],[10,68,0],[24,78,0],[38,86,0],[42,106,0],[37,122,1],[34,142,3.4],[31.5,164,4.8],[33,184,5],[37,206,4.4],[38,226,3],[36,250,1],[31,280,0],[24,312,0],[23.5,336,0],[20,366,0],[14,392,0],[19,404,0],[21,411,0],[6,412,0],[4.5,396,0],[4.5,366,0],[4,336,0],[4.5,312,0],[4,280,0],[2.5,250,0],[0,236,0]];
const ARM=[[27,80],[39,84],[49,94],[54,110],[57,130],[60,156],[65,186],[69,208],[72,224],[69,238],[62,237],[60,222],[58,206],[53,184],[49,158],[45,134],[41,112]];
const smooth=(P,closed)=>{const n=P.length,at=i=>closed?P[(i+n)%n]:P[Math.max(0,Math.min(n-1,i))];let d='M'+P[0].map(v=>v.toFixed(2));
 for(let i=0;i<(closed?n:n-1);i++){const a=at(i-1),b=at(i),c=at(i+1),e=at(i+2);d+='C'+[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,c[0],c[1]].map(v=>v.toFixed(2))}return d+(closed?'Z':'')};
const torso=t=>{const h=SIDE.map(([x,y,k])=>[x-k*t,y]);return smooth([...h.map(([x,y])=>[100+x,y]),...h.slice(0,-1).reverse().map(([x,y])=>[100-x,y])],true)};
const limb=s=>smooth(ARM.map(([x,y])=>[100+s*x,y]),true);
const shape=t=>`<ellipse cx="100" cy="36" rx="18" ry="23"/><path d="${torso(t)}"/><path d="${limb(1)}"/><path d="${limb(-1)}"/>`;

const parse=s=>{s=s.trim();if(!/^(\d+\.?\d*|\.\d+)$/.test(s))return NaN;const v=+s;return v>0&&v<=1000?v:NaN};
const calc=(W,p)=>({lost:W*p/100,now:W*(1-p/100),goal:W*.95,need:W*.05});
const show=v=>(Math.round((v+1e-9)*10)/10).toLocaleString('en-US',{maximumFractionDigits:1})+' lb';

customElements.define('p180-milestone',class extends HTMLElement{
 connectedCallback(){
  if(this.ready)return;this.ready=true;
  const root=this.attachShadow({mode:'closed'});root.innerHTML=`<style>${CSS}</style>${HTML}`;
  const $=i=>root.getElementById(i),w=$('w'),p=$('p'),slow=matchMedia('(prefers-reduced-motion: reduce)');
  /* Typing is stopped at the window, before page-level listeners. The browser still types and slides normally.
     Load this file ahead of analytics so these listeners run first. */
  for(const e of['input','beforeinput','keydown','keyup','keypress','paste','copy','cut'])addEventListener(e,x=>{if(x.target===this){x.stopImmediatePropagation();if(e==='input')draw()}},true);
  for(const e of['click','pointerdown','pointerup','focusin','focusout'])root.addEventListener(e,x=>x.stopPropagation());
  $('edge').innerHTML=$('mask').innerHTML=shape(0);$('body').innerHTML=shape(0);
  const trunk=$('body').querySelector('path');let t=0,raf=0,was='';
  const move=()=>{const v=+p.value,to=v<=5?v/5:1+(v-5)*.075;cancelAnimationFrame(raf);
   const step=()=>{t=slow.matches||Math.abs(to-t)<.004?to:t+(to-t)*.2;trunk.setAttribute('d',torso(t));if(t!==to)raf=requestAnimationFrame(step)};step()};
  const draw=()=>{const W=parse(w.value),pc=+p.value,ok=!Number.isNaN(W),r=calc(W,pc);
   $('g').textContent=ok?show(r.need):'—';$('m').textContent=ok?show(r.goal):'—';
   const y=ok?`<p class="big">Your first milestone is ${show(r.goal)}.</p><p>If you haven’t reached ${show(r.goal)} by day 180 and <a href="#eligibility">meet the program requirements</a>, we’ll continue your care at no additional charge until you do.</p>`:'';if(y!==was)$('y').innerHTML=was=y;
   $('i').textContent=ok?show(r.now):'—';$('l').textContent=ok?show(r.lost):'—';
   $('o').textContent=pc.toFixed(1)+'%';p.style.setProperty('--p',`calc(16px + ${pc/20}*(100% - 32px))`);
   p.setAttribute('aria-valuetext',ok?`${pc.toFixed(1)} percent, ${show(r.now)}`:`${pc.toFixed(1)} percent`);
   for(const x of[p,$('go')])x.disabled=!ok;
   w.setAttribute('aria-invalid',!ok);const m=ok?'':'Enter a starting weight in pounds, from 1 to 1,000.';if($('e').textContent!==m)$('e').textContent=m;
   move();return ok&&r};
  const say=()=>{const r=draw();$('live').textContent=r?`At ${(+p.value).toFixed(1)} percent: illustrated weight ${show(r.now)}, ${show(r.lost)} lost. First 5% milestone ${show(r.goal)}.`:''};
  w.addEventListener('change',say);p.addEventListener('change',say);
  $('y').addEventListener('click',e=>{if(e.target.closest('a')&&window.p180go&&window.p180go('eligibility'))e.preventDefault()});
  const type=on=>()=>document.body.classList.toggle('typing',on);w.addEventListener('focus',type(true));w.addEventListener('blur',type(false));
  $('go').onclick=()=>{p.value=5;say()};$('re').onclick=()=>{w.value='200';p.value=0;say()};
  draw();
 }});
}
