export default {
  async fetch(request) {
    const url = new URL(request.url);
    const channel = (url.searchParams.get("channel") || "").trim().replace(/^#/, "").toLowerCase();

    if (url.pathname === "/overlay") {
      if (!/^[a-z0-9_]{1,25}$/.test(channel)) {
        return new Response("Canal inválido.", { status: 400, headers: { "content-type": "text/plain; charset=utf-8" } });
      }
      const position = ["bottom-left", "bottom-right", "top-left", "top-right"].includes(url.searchParams.get("position")) ? url.searchParams.get("position") : "bottom-left";
      const size = Math.max(48, Math.min(160, Number(url.searchParams.get("size")) || 88));
      const duration = Math.max(5, Math.min(600, Number(url.searchParams.get("duration")) || 90));
      return new Response(overlayHtml(channel, position, size, duration), {
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
      });
    }

    return new Response(dashboardHtml(url.origin), {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  },
};

function dashboardHtml(origin) {
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lurk Dreams — Overlay Twitch</title>
<style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(circle at 80% 0,#37204c,#11101b 60%);color:#fff;font:16px system-ui,sans-serif}.wrap{max-width:1100px;margin:auto;padding:32px 20px}.brand{color:#ff8ccc;font-weight:900;letter-spacing:.12em;text-transform:uppercase}.hero{max-width:680px;margin:32px 0}.hero h1{font-size:clamp(2.5rem,7vw,4.8rem);line-height:1.05;margin:10px 0}.hero h1 span{color:#ff8ccc}.hero p{color:#bbb4c9;line-height:1.55}.grid{display:grid;grid-template-columns:minmax(280px,420px) 1fr;gap:20px}.card{background:#1c1a2a;border:1px solid #ffffff18;border-radius:18px;padding:22px}.card h2{margin:0 0 16px}label{display:block;font-weight:700;margin:14px 0 7px}input,select{width:100%;padding:12px;border:1px solid #ffffff25;border-radius:9px;background:#11101b;color:#fff;font:inherit}.row{display:grid;grid-template-columns:1fr 1fr;gap:12px}.preview{height:320px;overflow:hidden;border:1px dashed #ffffff40;border-radius:12px;background:#171521}.preview iframe{width:100%;height:100%;border:0}.urlbox{display:flex;gap:8px;margin-top:14px}.urlbox input{min-width:0;font-size:.85rem}button{border:0;border-radius:9px;padding:12px 14px;background:#ff8ccc;color:#271626;font-weight:800;cursor:pointer}.hint{color:#bbb4c9;font-size:.9rem}.steps{color:#bbb4c9}@media(max-width:760px){.grid{grid-template-columns:1fr}.hero h1{font-size:3rem}}
</style></head><body><main class="wrap"><div class="brand">✦ Lurk Dreams</div>
<header class="hero"><h1>Todo chat conta.<br><span>Todo boneco dorme.</span></h1><p>Quando alguém enviar qualquer mensagem no chat da Twitch, um bonequinho pixelado aparece no overlay por alguns segundos.</p></header>
<div class="grid"><section class="card"><h2>Configure o overlay</h2><label for="channel">Canal da Twitch</label><input id="channel" maxlength="25" placeholder="seucanal" autocomplete="off"><div class="row"><div><label for="position">Posição</label><select id="position"><option value="bottom-left">Embaixo à esquerda</option><option value="bottom-right">Embaixo à direita</option><option value="top-left">Em cima à esquerda</option><option value="top-right">Em cima à direita</option></select></div><div><label for="size">Tamanho</label><select id="size"><option value="68">Pequeno</option><option value="88" selected>Médio</option><option value="120">Grande</option></select></div></div><label for="duration">Tempo na tela (segundos)</label><input id="duration" type="number" min="5" max="600" value="90"><p class="hint">Até 20 bonecos ficam visíveis ao mesmo tempo.</p><div class="urlbox"><input id="overlayUrl" readonly placeholder="Digite seu canal para gerar o link"><button id="copy" type="button">Copiar</button></div><p class="hint" id="status" aria-live="polite"></p></section>
<section class="card"><h2>Prévia</h2><div class="preview"><iframe id="preview" title="Prévia do overlay"></iframe></div><ol class="steps"><li>Digite o canal e personalize o overlay.</li><li>Copie o link gerado.</li><li>No OBS, adicione uma fonte Navegador.</li><li>Cole o link e teste enviando uma mensagem no chat.</li></ol></section></div></main>
<script>
const origin=${JSON.stringify(origin)};
const channel=document.querySelector('#channel');
const position=document.querySelector('#position');
const size=document.querySelector('#size');
const duration=document.querySelector('#duration');
const output=document.querySelector('#overlayUrl');
const preview=document.querySelector('#preview');
const status=document.querySelector('#status');
function update(){
  const name=channel.value.trim().replace(/^#/,'').toLowerCase();
  if(!/^[a-z0-9_]{1,25}$/.test(name)){
    output.value=''; preview.src='about:blank';
    status.textContent=name?'Nome de canal inválido. Use letras, números ou _.':'Digite o canal da Twitch para gerar o link.';
    return;
  }
  const seconds=Math.max(5,Math.min(600,Number(duration.value)||90));
  duration.value=seconds;
  const link=new URL('/overlay',origin);
  link.searchParams.set('channel',name);
  link.searchParams.set('position',position.value);
  link.searchParams.set('size',size.value);
  link.searchParams.set('duration',seconds);
  output.value=link.href;
  preview.src=link.href;
  status.textContent='Link gerado! Copie para usar como Browser Source no OBS.';
}
[channel,position,size,duration].forEach(el=>el.addEventListener('input',update));
document.querySelector('#copy').addEventListener('click',async()=>{
  if(!output.value){status.textContent='Digite primeiro um nome de canal válido.';return;}
  try{await navigator.clipboard.writeText(output.value);status.textContent='Link copiado!';}
  catch(e){output.select();document.execCommand('copy');status.textContent='Link copiado!';}
});
update();
</script></body></html>`;
}

function overlayHtml(channel, position, size, duration) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0;overflow:hidden;background:transparent}.dock{position:fixed;display:flex;flex-wrap:wrap;gap:12px;padding:10px;max-width:90vw;align-items:flex-end}.bottom-left{left:0;bottom:0}.bottom-right{right:0;bottom:0;flex-direction:row-reverse}.top-left{left:0;top:0}.top-right{right:0;top:0;flex-direction:row-reverse}.sleeper{position:relative;width:${size}px;min-height:${size+38}px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;animation:appear .4s cubic-bezier(.2,1.4,.4,1) both,bob 2.4s ease-in-out .4s infinite}.sprite{width:${size}px;height:${size}px;image-rendering:pixelated;filter:drop-shadow(0 3px 4px #0008)}.name{max-width:${size+28}px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px;padding:3px 7px;border-radius:6px;background:#191627dd;color:#fff;font:700 12px system-ui;text-shadow:0 1px 2px #000}.z{position:absolute;color:#d9c7ff;font:bold 19px system-ui;right:5px;top:-2px;animation:float 1.8s ease-in-out infinite}.z.two{right:23px;top:8px;font-size:14px;animation-delay:.7s}@keyframes appear{from{opacity:0;transform:translateY(30px) scale(.7)}to{opacity:1;transform:none}}@keyframes bob{50%{transform:translateY(-4px)}}@keyframes float{0%{opacity:0;transform:translate(0,8px) scale(.7)}35%{opacity:1}100%{opacity:0;transform:translate(12px,-18px) scale(1.15)}}</style></head><body><div id="dock" class="dock ${position}"></div>
<script>
(()=>{const CHANNEL=${JSON.stringify(channel)},LIFETIME=${duration*1000},MAX=20,dock=document.getElementById('dock');let socket,retry=1000;
const colors=['#ed8fae','#84c9e8','#d3a1ff','#f4bd6d','#9be0bc','#ff9d79'];
function sprite(seed){const c=colors[seed%colors.length];return '<svg class="sprite" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect x="3" y="7" width="10" height="7" fill="'+c+'"/><rect x="4" y="3" width="8" height="6" rx="2" fill="#ffd7b8"/><rect x="3" y="2" width="10" height="3" fill="#563d62"/><rect x="2" y="4" width="2" height="4" fill="#563d62"/><rect x="12" y="4" width="2" height="4" fill="#563d62"/><rect x="5" y="6" width="2" height="1" fill="#513d50"/><rect x="9" y="6" width="2" height="1" fill="#513d50"/><rect x="5" y="11" width="6" height="1" fill="#fff0c9"/><rect x="2" y="10" width="3" height="2" fill="'+c+'"/><rect x="11" y="10" width="3" height="2" fill="'+c+'"/><rect x="5" y="14" width="2" height="1" fill="#523d63"/><rect x="9" y="14" width="2" height="1" fill="#523d63"/></svg>'}
function add(name){const el=document.createElement('div');el.className='sleeper';el.innerHTML='<span class="z">Z</span><span class="z two">z</span>'+sprite((name||'').split('').reduce((n,c)=>n+c.charCodeAt(0),0));const label=document.createElement('span');label.className='name';label.textContent=(name||'alguém')+' chegou';el.appendChild(label);dock.appendChild(el);while(dock.children.length>MAX)dock.firstElementChild.remove();setTimeout(()=>el.remove(),LIFETIME)}
function parse(line){let tags='',rest=line;if(rest.startsWith('@')){const i=rest.indexOf(' ');if(i<0)return;tags=rest.slice(1,i);rest=rest.slice(i+1)}const m=rest.match(/^:([^ ]+) +PRIVMSG +#[^ ]+ +:(.*)$/);if(!m)return;let name=m[1].split('!')[0];const d=tags.match(/(?:^|;)display-name=([^;]*)/);if(d&&d[1])name=d[1].replace(/\\s/g,' ');add(name)}
function connect(){try{socket=new WebSocket('wss://irc-ws.chat.twitch.tv:443')}catch(e){setTimeout(connect,retry);return}socket.onopen=()=>{retry=1000;const nick='justinfan'+Math.floor(Math.random()*90000+10000);socket.send('PASS SCHMOOPII');socket.send('NICK '+nick);socket.send('CAP REQ :twitch.tv/tags twitch.tv/commands');socket.send('JOIN #'+CHANNEL)};socket.onmessage=e=>{for(const line of String(e.data).split('\\r\\n')){if(line.startsWith('PING '))socket.send('PONG '+line.slice(5));else parse(line)}};socket.onclose=()=>{setTimeout(connect,Math.min(retry*=2,30000))};socket.onerror=()=>{try{socket.close()}catch(e){}}}connect();})();
</script></body></html>`;
}
