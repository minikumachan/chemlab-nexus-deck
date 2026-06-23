/* =========================================================================
   ChemLab Nexus — 発表デッキ（実験ノート版）制御スクリプト
   ナビ / 段階表示 / 台本連動ノート(N,S) / ページ番号 / 全画面。依存ゼロ。
   ========================================================================= */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 台本（スピーカーノート）= 台本.md と同一文。N または S で表示。 */
  const NOTES = {
    title:  {cue:'0:00 / つかみ', text:'こんにちは。私が作っている「ChemLab Nexus」を紹介します。一言でいうと——“何度でも失敗できる化学室”です。'},
    hook:   {cue:'0:15', text:'学校の化学実験って、危険で、高価で、しかも基本は一度きり。気になっても、「もう一回」がなかなかできません。'},
    why:    {cue:'0:35 / WHY・自分事', text:'きっかけは、私自身の悔しさです。楽しみにしていた実験が、先生の都合や、誰かのちょっとした不注意で中止になったことがありました。危ないから、と試せないことも多い。だから——誰も危なくない実験を、何度でもやりたい、と思ったんです。薬品のコスト・安全・時間、壁はいくつもあります。'},
    idea:   {cue:'1:05 / コンセプト', text:'そこで作ったのが、失敗できる化学室。PCの中で歩いて、掴んで、注いで反応させる。お題を解く「研究課題モード」と、自由に試す「自由研究モード」の2つ。ゴールは、教室の化学を何度でも試せる場所にすることです。'},
    feel:   {cue:'1:30 / 体験', text:'操作はシンプル。WASDで歩き、マウスで見回し、Eで掴んで、Rで注ぐ。やることは現実の実験とほぼ同じなので、すぐ“実験している”感覚になります。'},
    demo:   {cue:'1:50 / デモ（クライマックス）', text:'実際の映像をご覧ください。硫酸銅の青い液に水酸化ナトリウムを注ぐと——青い水酸化銅の沈殿が立ちのぼり、温度も上がります。【ここで実演映像を再生】'},
    data:   {cue:'2:40 / 本物のデータ', text:'今のは見た目だけではありません。物質データは化学データベース PubChem 由来。量はモル比、熱はΔHで計算し、温度は25.0℃から27.3℃へ実際に上がっています。データで動くシミュレーションです。'},
    tech:   {cue:'3:05 / 技術とロジック', text:'中身を少しだけ。描画と実行はUnityとURP、操作は新しいInput System、器具はBlenderで手続き的にモデリング、物質はPubChem。反応エンジンは、①反応できるか判定し、②モル比で進行度を計算し、③生成物を作り、④反応熱で温度を更新する——これを収束まで繰り返します。ガラスや液体は自作シェーダで、学校のPCでも動くよう軽くしています。'},
    persona:{cue:'3:35 / ターゲット', text:'届けたいのは、試したいのに試せない人。たとえば化学好きの高校生。実験は年に数回で、気になった反応を試せずモヤモヤしている。家でも安全に何度でも試したい——そんな人です。先生の事前検証や、独学で学ぶ人にも役立ちます。'},
    road:   {cue:'3:55 / 今後の計画', text:'計画は具体的です。歩く・掴む・注ぐ・反応9種の縦切りは完成済み。今が中間発表。次にコンテストへ向けて反応を20種以上に増やし演出を磨き、最終的には中和や沈殿などの単元に対応した教材化を目指します。'},
    value:  {cue:'4:25 / 価値', text:'価値は、失敗のコストをゼロにすること。何度でも試せて、危険な反応も安全に体験でき、事前検証で事故も防げる。失敗が無料になれば、学びはもっと自由になります。'},
    close:  {cue:'4:45 / クロージング', text:'何度でも失敗できるから、何度でも発見できる。ChemLab Nexus。ありがとうございました。'},
    qa:     {cue:'付録 / 質疑用', text:'（質疑用）既存の動画教材・実験アプリとの違い、技術構成、データ出典、安全性をここで即答します。'}
  };

  const slides = Array.from(document.querySelectorAll('.slide'));
  let idx = 0, frag = 0;
  const pageno = document.getElementById('pageno');
  const progress = document.getElementById('progress');
  const notesEl = document.getElementById('notes');
  const notesBody = notesEl.querySelector('.nbody');
  const notesCue = notesEl.querySelector('.nhead');

  const fragsOf = s => Array.from(s.querySelectorAll('.frag'));

  function render(showAll){
    slides.forEach((s,i)=>s.classList.toggle('current', i===idx));
    const f = fragsOf(slides[idx]);
    if (showAll) frag = f.length;
    f.forEach((el,i)=> el.classList.toggle('show', i<frag));
    const total = slides.length;
    pageno.innerHTML = 'p.<b>'+String(idx+1).padStart(2,'0')+'</b> / '+total;
    progress.style.width = (idx/(total-1)*100)+'%';
    const n = NOTES[slides[idx].id.replace(/^s-/,'')] || {cue:'',text:''};
    notesCue.textContent = '台本 — '+n.cue;
    notesBody.innerHTML = n.text.replace(/【(.+?)】/g,'<span class="cue">【$1】</span>');
    location.hash = slides[idx].id;
  }

  function next(){ const f=fragsOf(slides[idx]); if(frag<f.length){frag++;render(false);return;} if(idx<slides.length-1){idx++;frag=0;render(false);} }
  function prev(){ if(frag>0){frag--;render(false);return;} if(idx>0){idx--;render(true);} }
  function go(i){ idx=Math.max(0,Math.min(slides.length-1,i)); frag=0; render(false); }

  document.addEventListener('keydown', e=>{
    if(e.key==='ArrowRight'||e.key==='PageDown'||e.key===' '){e.preventDefault();next();}
    else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();prev();}
    else if(e.key==='Home'){go(0);} else if(e.key==='End'){go(slides.length-1);}
    else if(e.key==='n'||e.key==='N'||e.key==='s'||e.key==='S'){notesEl.classList.toggle('show');}
    else if(e.key==='f'||e.key==='F'){toggleFs();}
    else if(e.key==='?'){document.getElementById('help').classList.toggle('show');}
    else if(e.key==='Escape'){document.getElementById('help').classList.remove('show');notesEl.classList.remove('show');}
  });

  document.getElementById('deck').addEventListener('click', e=>{
    if(e.target.closest('.video-wrap,a,button')) return;
    (e.clientX > window.innerWidth*0.5) ? next() : prev();
  });
  let tx=0;
  document.addEventListener('touchstart',e=>tx=e.changedTouches[0].clientX,{passive:true});
  document.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-tx; if(Math.abs(dx)>50){dx<0?next():prev();}},{passive:true});

  function toggleFs(){
    const d=document, el=d.documentElement, fs=d.fullscreenElement||d.webkitFullscreenElement;
    if(!fs){(el.requestFullscreen||el.webkitRequestFullscreen||function(){}).call(el);}
    else{(d.exitFullscreen||d.webkitExitFullscreen||function(){}).call(d);}
  }

  const showAll = new URLSearchParams(location.search).has('all');
  const start = location.hash && slides.findIndex(s=>'#'+s.id===location.hash);
  if (start && start>0) idx=start;
  render(showAll);
})();
