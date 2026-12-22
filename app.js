const $=id=>document.getElementById(id), a=$('a');
let songs=[], cur=null, acak=false;

async function init(){
  try{ const list=await (await fetch('lagu.json')).json();
    songs=list.map(s=>({judul:s.judul,src:s.file})); }catch(e){}
  render();
}

function render(){
  const q=$('cari').value.toLowerCase();
  $('list').innerHTML='';
  const hasil=songs.filter(s=>s.judul.toLowerCase().includes(q));
  for(const s of hasil){
    const li=document.createElement('li'), b=document.createElement('button');
    if(s===cur) li.className='aktif';
    b.className='judul'; b.textContent=s.judul; b.onclick=()=>putar(s);
    li.append(b);
    $('list').append(li);
  }
  $('kosong').textContent=hasil.length?'':songs.length?'Lagu tidak ditemukan.':'Belum ada lagu.';
}

function putar(s){
  cur=s;
  a.src=s.src;
  a.play().catch(()=>{});
  $('now').textContent=s.judul;
  if('mediaSession' in navigator) navigator.mediaSession.metadata=new MediaMetadata({
    title:s.judul,artist:'DJ Haris Nugraha',artwork:[{src:'icon-512.png',sizes:'512x512',type:'image/png'}]});
  render();
}
function geser(n){
  if(!songs.length) return;
  let i=songs.indexOf(cur);
  if(acak&&songs.length>1){ let j; do{j=Math.floor(Math.random()*songs.length)}while(j===i); i=j; }
  else i=i<0?0:(i+n+songs.length)%songs.length;
  putar(songs[i]);
}
const toggle=()=>!cur?geser(1):a.paused?a.play():a.pause();

$('cari').oninput=render;
$('play').onclick=toggle;
$('next').onclick=()=>geser(1);
$('prev').onclick=()=>geser(-1);
$('acak').onclick=e=>{acak=!acak;e.target.classList.toggle('on',acak)};
$('ulang').onclick=e=>{a.loop=!a.loop;e.target.classList.toggle('on',a.loop)};
a.onplay=()=>$('play').textContent='Jeda';
a.onpause=()=>$('play').textContent='Putar';
a.onended=()=>geser(1);
a.ontimeupdate=()=>$('seek').value=a.duration?a.currentTime/a.duration*100:0;
$('seek').oninput=e=>{if(a.duration)a.currentTime=e.target.value/100*a.duration};
if('mediaSession' in navigator){
  const m=navigator.mediaSession;
  m.setActionHandler('play',()=>a.play());
  m.setActionHandler('pause',()=>a.pause());
  m.setActionHandler('nexttrack',()=>geser(1));
  m.setActionHandler('previoustrack',()=>geser(-1));
}
let janji;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();janji=e;$('pasang').hidden=false});
$('pasang').onclick=()=>{janji.prompt();$('pasang').hidden=true};
if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
init();
