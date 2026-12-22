let peer=null, host=false, tamu=false, conns=[], timer=null, nama='';
const info=t=>$('info').textContent=t;
function tulis(n,teks){
  const d=document.createElement('div'); d.textContent=n+': '+teks;
  $('chat').append(d); $('chat').scrollTop=$('chat').scrollHeight;
}
const sebar=m=>conns.forEach(c=>c.open&&c.send(m));
const state=()=>({t:'state',judul:cur&&cur.judul,time:a.currentTime,paused:a.paused});

function mulai(buat){
  nama=$('nama').value.trim()||(buat?'Host':'Tamu');
  const kode=buat?Math.random().toString(36).slice(2,8):$('kode').value.trim().toLowerCase();
  if(!kode) return info('Isi kode room dulu.');
  if(!window.Peer) return info('Room butuh internet. Sambungkan lalu buka ulang.');
  keluar(); host=buat; tamu=!buat;
  info('Menyambungkan...');
  peer=buat?new Peer('haris-'+kode):new Peer();
  peer.on('error',()=>info('Gagal tersambung. Cek kode room dan internet.'));
  peer.on('open',()=>{
    if(buat){ info('Kode room: '+kode+' (bagikan ke teman)'); timer=setInterval(()=>sebar(state()),3000); }
    else pasang(peer.connect('haris-'+kode),kode);
  });
  if(buat) peer.on('connection',c=>pasang(c,kode));
}
function pasang(c,kode){
  c.on('open',()=>{
    conns.push(c);
    if(host) c.send(state()); else info('Masuk room '+kode);
  });
  c.on('data',m=>{
    if(m.t==='chat'){
      tulis(String(m.n).slice(0,20),String(m.x).slice(0,300));
      if(host) conns.forEach(o=>o!==c&&o.open&&o.send(m));
    } else if(m.t==='state'&&tamu) ikut(m);
  });
  c.on('close',()=>{ conns=conns.filter(o=>o!==c); if(tamu) info('Room ditutup host.'); });
}
function ikut(m){
  if(!m.judul) return;
  const s=songs.find(x=>x.judul===m.judul);
  if(!s){ a.pause(); return info('Lagu "'+m.judul+'" belum ada. Muat ulang halaman.'); }
  if(s!==cur) putar(s);
  if(Math.abs(a.currentTime-m.time)>1.5) a.currentTime=m.time;
  if(m.paused) a.pause();
  else if(a.paused) a.play().catch(()=>info('Tekan Putar supaya suara keluar.'));
}
function keluar(){
  clearInterval(timer); if(peer) peer.destroy();
  peer=null; conns=[]; host=tamu=false;
}
const lanjut=a.onended;
a.onended=()=>{ if(!tamu) lanjut(); };
['play','pause','seeked'].forEach(e=>a.addEventListener(e,()=>host&&sebar(state())));
$('buat').onclick=()=>mulai(true);
$('gabung').onclick=()=>mulai(false);
$('keluar').onclick=()=>{ keluar(); info('Sudah keluar room.'); };
function kirim(){
  const x=$('pesan').value.trim(); if(!x) return;
  if(!conns.length) return info('Belum ada teman di room.');
  sebar({t:'chat',n:nama,x}); tulis(nama,x); $('pesan').value='';
}
$('kirim').onclick=kirim;
$('pesan').onkeydown=e=>{ if(e.key==='Enter') kirim(); };
