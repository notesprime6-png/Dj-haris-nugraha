const $=id=>document.getElementById(id), a=$('a');
let songs=[], cur=null, acak=false, url=null, db=null;

const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const store=mode=>db.transaction('lagu',mode).objectStore('lagu');

async function init(){
  try{ const list=await (await fetch('lagu.json')).json();
    songs=list.map(s=>({judul:s.judul,src:s.file})); }catch(e){}
  try{ const o=indexedDB.open('haris',1);
    o.onupgradeneeded=()=>o.result.createObjectStore('lagu',{keyPath:'id',autoIncrement:true});
    db=await req(o);
    songs.push(...await req(store('readonly').getAll())); }catch(e){}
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
    if(s.id){ const x=document.createElement('button'); x.textContent='Hapus';
      let yakin=false;
      x.onclick=async()=>{
        if(!yakin){yakin=true;x.textContent='Yakin hapus?';return}
        await req(store('readwrite').delete(s.id));
        songs=songs.filter(t=>t!==s); render(); };
      li.append(x); }
    $('list').append(li);
  }
  $('kosong').textContent=hasil.length?'':songs.length?'Lagu tidak ditemukan.':'Belum ada lagu. Tekan "Tambah lagu" lalu pilih file MP3 dari HP kamu.';
}

function putar(s){
  cur=s;
  if(url) URL.revokeObjectURL(url);
  url=s.blob?URL.createObjectURL(s.blob):null;
  a.src=url||s.src;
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

$('file').onchange=async e=>{
  for(const f of e.target.files){
    const s={judul:f.name.replace(/\.[^.]+$/,''),blob:f};
    try{ s.id=await req(store('readwrite').add({...s})); }
    catch(err){ $('now').textContent='Penyimpanan penuh atau diblokir. Lagu hanya tersimpan sementara.'; }
    songs.push(s);
  }
  e.target.value=''; render();
};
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
