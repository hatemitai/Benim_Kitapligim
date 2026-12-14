/* Buket Çalışkan Kitaplığım | GitHub Pages PWA | vanilla JS, no Supabase */
(() => {
  'use strict';
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));
  const STATUSES = ['Okunacak','Okunuyor','Okundu','Yarım bırakıldı','Ödünç Verildi'];
  const SESSION_KEY = 'bc_github_pat_session_v1';
  const state = { books:[], view:'all', filter:'', sort:'title', query:'', config:null, token:null, user:null, sha:null, detailId:null, editId:null, imageFile:null, imagePreviewURL:null, externalCover:'', pendingOCR:false, saving:false, lastRemoteError:false, loaded:false };
  let toastTimer, searchTimer;
  const configured = () => !!state.config && /^[a-zA-Z0-9-]+$/.test(state.config.owner) && /^[\w.-]+$/.test(state.config.repo) && /^[\w.-]+$/.test(state.config.branch) && /^[a-zA-Z0-9-]+$/.test(state.config.adminLogin) && !state.config.adminLogin.startsWith('GITHUB_');
  const isAdmin = () => Boolean(state.user && state.token && configured());
  const norm = input => String(input || '').toLocaleLowerCase('tr-TR').replace(/ı/g,'i').replace(/\u0307/g,'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
  const isbnNorm = input => String(input||'').replace(/[^\dXx]/g,'').toUpperCase();
  const safeCover = src => {
    if(typeof src !== 'string')return '';
    if(/^assets\/covers\/[a-zA-Z0-9_.-]+\.(webp|jpg|jpeg|png)$/.test(src))return './'+src;
    if(/^https:\/\/covers\.openlibrary\.org\/b\/(id|isbn)\/[-A-Za-z0-9.]+\.(jpg|png)(\?default=false)?$/.test(src))return src;
    return '';
  };
  const alertText = err => err?.message || 'Bilinmeyen hata oluştu.';
  const toast = msg => { const el=$('#toast'); el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3900); };
  const setSync = (msg,offline=false) => { const el=$('#syncState');el.textContent='';const dot=document.createElement('span');dot.className='online-dot'+(offline?' offline':'');el.append(dot,document.createTextNode(' '+msg)); };
  const el = (tag,cls,text) => { const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node; };
  const useDialog = (id,open=true) => { const dlg=$('#'+id);if(open){if(!dlg.open)dlg.showModal();}else if(dlg.open)dlg.close(); };
  const bookById = id => state.books.find(b=>b.id===id);
  const copyBooks = arr => arr.map(b=>({...b}));
  function validateData(data){
    if(!data || !Array.isArray(data.books))throw new Error('Kitap verisi beklenen biçimde değil.');
    if(data.books.length>15000)throw new Error('Kitap sayısı güvenlik sınırını aşıyor.');
    const seen=new Set();
    return data.books.filter(b => {
      if(!b || typeof b!=='object' || typeof b.id!=='string' || typeof b.title!=='string' || !b.title.trim() || seen.has(b.id))return false;
      seen.add(b.id);return true;
    }).map(b=>({id:b.id,title:b.title.slice(0,200),author:String(b.author||'').slice(0,160),isbn:String(b.isbn||'').slice(0,20),publisher:String(b.publisher||'').slice(0,120),year:String(b.year||'').slice(0,4),genre:String(b.genre||'').slice(0,80),status:STATUSES.includes(b.status)?b.status:'Okunacak',notes:String(b.notes||'').slice(0,10000),description:String(b.description||'').slice(0,15000),copies:Math.max(1,Math.min(99,Number(b.copies)||1)),favorite:!!b.favorite,cover:String(b.cover||''),addedAt:String(b.addedAt||''),verified:!!b.verified,oldTitle:String(b.oldTitle||'').slice(0,200),summarySource:/^https:\/\/[^\s"'<>]+$/.test(String(b.summarySource||''))?String(b.summarySource):'',summaryStatus:['source','editorial','review'].includes(b.summaryStatus)?b.summaryStatus:'editorial',summaryUpdatedAt:String(b.summaryUpdatedAt||'').slice(0,10)}));
  }
  async function init(){
    bindEvents();
    try { const configRes=await fetch('./config.json',{cache:'no-store'});if(configRes.ok)state.config=await configRes.json(); }catch(e){console.warn('Config unavailable',e);}
    try { const res=await fetch('./data/books.json',{cache:'no-store'});if(!res.ok)throw new Error('HTTP '+res.status);const data=await res.json();state.books=validateData(data);state.loaded=true;setSync(navigator.onLine?'Güncel':'Çevrimdışı',!navigator.onLine);}
    catch(e){state.loaded=true;setSync('Veri yüklenemedi',true);toast('Kitaplık verisi yüklenemedi. Bağlantınızı kontrol edin.');}
    render();
    const existing = sessionStorage.getItem(SESSION_KEY);
    if(existing){ try{ await githubLogin(existing,true); }catch(e){logout(false);console.warn('Previous session expired:',e.message);} }
    if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(e=>console.warn('Service worker:',e));
  }
  function bindEvents(){
    $$('[data-view]').forEach(btn=>btn.addEventListener('click',()=>setView(btn.dataset.view)));
    $('#heroExplore').addEventListener('click',()=>$('#libraryView').scrollIntoView({behavior:'smooth',block:'start'}));
    $('#librarySearch').addEventListener('input',e=>{state.query=e.target.value.trim();renderBooks();});
    $('#statusFilter').addEventListener('change',e=>{state.filter=e.target.value;renderBooks();});
    $('#sortSelect').addEventListener('change',e=>{state.sort=e.target.value;renderBooks();});
    $('#shopSearch').addEventListener('input',()=>renderShop());
    $('#topAdmin').addEventListener('click',openLogin);
    $('#sidebarAdmin').addEventListener('click',openLogin);
    $('#mobileAdmin').addEventListener('click',openLogin);
    $('#addBookBtn').addEventListener('click',()=>openEditor(null));
    $('#loginForm').addEventListener('submit',handleLogin);
    $('#logoutBtn').addEventListener('click',()=>{logout();useDialog('loginDialog',false);});
    $('#bookForm').addEventListener('submit',saveBook);
    $('#coverFile').addEventListener('change',e=>useImage(e.target.files[0]));
    $('#cameraFile').addEventListener('change',e=>useImage(e.target.files[0]));
    $('#ocrBtn').addEventListener('click',runOCR);
    $('#catalogSearchBtn').addEventListener('click',searchCatalog);
    $('#ocrText').addEventListener('input',()=>{});
    $('#fieldTitle').addEventListener('input',renderFormDupes);
    $('#fieldAuthor').addEventListener('input',renderFormDupes);
    $('#fieldISBN').addEventListener('input',renderFormDupes);
    $('#editBookBtn').addEventListener('click',()=>{const id=state.detailId;useDialog('detailDialog',false);openEditor(id);});
    $('#favoriteBtn').addEventListener('click',toggleDetailFavorite);
    $('#deleteBookBtn').addEventListener('click',deleteDetailBook);
    $$('[data-close]').forEach(btn=>btn.addEventListener('click',()=>useDialog(btn.dataset.close,false)));
    $$('.modal').forEach(dialog=>dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();}));
    document.addEventListener('paste',e=>{if(!$('#editorDialog').open)return;const file=Array.from(e.clipboardData?.files||[]).find(f=>f.type.startsWith('image/'));if(file){e.preventDefault();useImage(file);}});
    window.addEventListener('scroll',()=>{$('#scrollTop').classList.toggle('visible',scrollY>400);},{passive:true});
    $('#scrollTop').addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
    window.addEventListener('online',()=>{setSync('Çevrimiçi');if(!isAdmin())refreshPublic().catch(()=>{});});
    window.addEventListener('offline',()=>setSync('Çevrimdışı',true));
  }
  async function refreshPublic(){const res=await fetch('./data/books.json',{cache:'no-store'});if(res.ok){const data=await res.json();state.books=validateData(data);render();}}
  function setView(view){
    state.view=view;$$('[data-view]').forEach(btn=>btn.classList.toggle('active',btn.dataset.view===view));
    const shop=view==='shop';$('#shopView').hidden=!shop;$('#libraryView').hidden=shop;
    $('#libraryHeading').textContent='';$('#libraryHeading').append(document.createTextNode(view==='favorites'?'Favori Kitaplarım ':'Kitaplığım '),el('span','ornament','✦'));
    $('#librarySubheading').textContent=view==='favorites'?'Kalbimde ayrı bir yeri olan kitaplar.':'Tüm kitaplar tek bir yerde, her zaman elinizin altında.';
    if(shop)renderShop();else renderBooks();window.scrollTo({top:0,behavior:'smooth'});
  }
  function render(){
    $('#statTotal').textContent=String(state.books.reduce((n,b)=>n+(b.copies||1),0));
    $('#statRead').textContent=String(state.books.filter(b=>b.status==='Okundu').length);
    $('#statFavorite').textContent=String(state.books.filter(b=>b.favorite).length);
    $('#statAuthors').textContent=String(new Set(state.books.map(b=>norm(b.author)).filter(Boolean)).size);
    $('#navCount').textContent=String(state.books.length);
    $$('.admin-only').forEach(btn=>btn.hidden=!isAdmin());
    $('#accessText').textContent=isAdmin()?'Yönetici · Düzenleme açık':'Ziyaretçi görünümü · Salt okunur';
    $('#adminBadge').hidden=!isAdmin();
    $('#topAdmin').lastElementChild.textContent=isAdmin()?'Çıkış / Hesap':'Yönetici';
    $('#sidebarAdmin span').textContent=isAdmin()?'Yönetici / Çıkış':'Yönetici Girişi';
    renderBooks();renderShop();
  }
  function findMatches(query,isbn='',excludeId=''){
    const q=norm(query), i=isbnNorm(isbn);if(!q && i.length<10)return [];
    return state.books.filter(b=>{
      if(b.id===excludeId)return false;
      if(i.length>=10 && isbnNorm(b.isbn)===i)return true;
      const names=[norm(b.title),norm(b.oldTitle)].filter(Boolean);
      if(q && names.some(name=>name===q))return true;
      if(q.length>=4 && names.some(name=>name.includes(q)||(q.includes(name)&&name.length>=6)))return true;
      return false;
    });
  }
  function filterBooks(){
    let books=state.books.filter(b=>state.view!=='favorites'||b.favorite);
    if(state.filter)books=books.filter(b=>b.status===state.filter);
    if(state.query){const q=norm(state.query),isbn=isbnNorm(state.query);books=books.filter(b=>norm([b.title,b.oldTitle,b.author,b.genre,b.publisher].join(' ')).includes(q)||isbn.length>=4 && isbnNorm(b.isbn).includes(isbn));}
    const tr=(a,b)=>String(a||'').localeCompare(String(b||''),'tr',{sensitivity:'base'});
    if(state.sort==='author')books.sort((a,b)=>tr(a.author,b.author)||tr(a.title,b.title));
    else if(state.sort==='newest')books.sort((a,b)=>String(b.addedAt).localeCompare(String(a.addedAt))||tr(a.title,b.title));
    else books.sort((a,b)=>tr(a.title,b.title));
    return books;
  }
  function renderBooks(){
    const books=filterBooks(),grid=$('#bookGrid');grid.replaceChildren();
    $('#resultCount').textContent=`${books.length} kitap gösteriliyor · ${state.books.length} farklı eser`;
    $('#emptyState').hidden=books.length>0;
    const dup=$('#duplicateNotice');
    if(state.query.length>=3){const matches=findMatches(state.query);if(matches.length){dup.hidden=false;dup.replaceChildren(el('strong','',`✓ Bu kitap kitaplığında olabilir! ${matches.length} eşleşme: `));matches.slice(0,3).forEach(b=>{const bt=el('button','',b.title);bt.addEventListener('click',()=>openDetail(b.id));dup.append(bt);});}else{dup.hidden=true;}}
    else dup.hidden=true;
    const fragment=document.createDocumentFragment();
    books.forEach(b=>{
      const card=el('article','book-card');const cover=el('button','book-cover-surface');cover.type='button';cover.setAttribute('aria-label',b.title+' ayrıntılarını göster');
      const src=safeCover(b.cover);
      if(src){const img=el('img');img.src=src;img.alt=b.title+' kapağı';img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>{img.replaceWith(el('div','cover-placeholder',b.title));},{once:true});cover.append(img);}else cover.append(el('div','cover-placeholder',b.title));
      cover.addEventListener('click',()=>openDetail(b.id));card.append(cover);
      const body=el('div','card-body');const title=el('div','card-title',b.title);title.role='button';title.tabIndex=0;title.addEventListener('click',()=>openDetail(b.id));title.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openDetail(b.id);}});
      body.append(title,el('p','card-author',b.author||'Yazar bilgisi eklenmemiş'));
      const foot=el('div','card-footer');const chip=el('span','status-chip '+(b.status==='Okundu'?'read':b.status==='Okunuyor'?'reading':b.status==='Ödünç Verildi'?'lent':''),b.status);foot.append(chip);
      const right=el('div');right.style.display='flex';right.style.alignItems='center';if(b.copies>1)right.append(el('span','copies','×'+b.copies));
      const fav=el('button','fav-mini'+(b.favorite?' is-fav':''),b.favorite?'♥':'♡');fav.title=b.favorite?'Favori':'Favoriye ekle';fav.setAttribute('aria-label',fav.title);fav.type='button';
      fav.addEventListener('click',async()=>{if(!isAdmin()){toast('Favorileri yalnızca yönetici düzenleyebilir.');return;}try{fav.disabled=true;await updateBook(b.id,{favorite:!b.favorite});toast('Favoriler güncellendi.');}catch(e){toast(alertText(e));}finally{fav.disabled=false;}});
      right.append(fav);foot.append(right);body.append(foot);card.append(body);fragment.append(card);
    });grid.append(fragment);
  }
  function openDetail(id){
    const b=bookById(id);if(!b)return;state.detailId=id;
    $('#detailTitle').textContent=b.title;$('#detailAuthor').textContent=b.author||'Yazar belirtilmemiş';$('#detailGenre').textContent=b.genre?.toLocaleUpperCase('tr-TR')||'KİTAP ARŞİVİ';
    const image=$('#detailCover');image.hidden=!safeCover(b.cover);image.src=safeCover(b.cover)||'';$('#detailCoverFallback').hidden=!!safeCover(b.cover);image.onerror=()=>{image.hidden=true;$('#detailCoverFallback').hidden=false;};
    const tags=$('#detailTags');tags.replaceChildren();[b.status, b.copies>1?b.copies+' adet':'', b.favorite?'♥ Favorim':''].filter(Boolean).forEach(t=>tags.append(el('span','',t)));
    $('#detailDescription').textContent=b.description?.trim()||'Kitabın konusu henüz eklenmemiş. Yönetici katalogdan konuyu doldurabilir veya elle yazabilir.';
    const provenance=$('#detailSummarySource');provenance.replaceChildren();
    if(b.summaryStatus==='review'){
      provenance.append(el('span','summary-review','⚠ Konu / bibliyografya doğrulanamadı. Yönetici kontrolü gerekli.'));
    }else if(b.summarySource){
      // Never inject untrusted HTML. The source URL is checked on load.
      const link=el('a','summary-source-link','Konu kaynağını görüntüle ↗');
      link.href=b.summarySource;link.target='_blank';link.rel='noopener noreferrer';
      provenance.append(link);
    }else{
      provenance.append(el('span','summary-editorial','Editoryal konu özeti; kaynak bağlantısı belirtilmemiş.'));
    }
    $('#detailStatus').textContent=b.status||'Okunacak';
    $('#detailNotes').textContent=b.notes?.trim()||'Bu kitap için henüz kişisel not eklenmemiş.';
    const meta=[['ISBN',b.isbn],['Yayınevi',b.publisher],['Basım Yılı',b.year]].filter(pair=>pair[1]);$('#detailMeta').textContent=meta.map(([k,v])=>`${k}: ${v}`).join(' · ');
    $('#favoriteBtn').textContent=b.favorite?'♥ Favoriden Çıkar':'♡ Favoriye Ekle';
    $$('#detailDialog .admin-only').forEach(btn=>btn.hidden=!isAdmin());
    buildMerchants($('#detailMerchantLinks'),b.title);useDialog('detailDialog');
  }
  const MERCHANTS=[
    ['Kitapyurdu',q=>'https://www.kitapyurdu.com/index.php?route=product/search&filter_name='+encodeURIComponent(q)],
    ['D&R',q=>'https://www.dr.com.tr/search?q='+encodeURIComponent(q)],
    ['BKM Kitap',q=>'https://www.bkmkitap.com/arama?q='+encodeURIComponent(q)],
    ['Google Kitaplar',q=>'https://www.google.com/search?tbm=bks&q='+encodeURIComponent(q)]
  ];
  function buildMerchants(container,title){container.replaceChildren();if(!title.trim())return;MERCHANTS.forEach(([name,fn])=>{const a=el('a','',name+' ↗');a.href=fn(title);a.target='_blank';a.rel='noopener noreferrer';container.append(a);});}
  function renderShop(){
    const q=$('#shopSearch').value.trim(),matches=q.length>=3?findMatches(q):[],panel=$('#shopDuplicate');panel.replaceChildren();
    if(matches.length){panel.append(el('strong','',`⚠ Kitaplığınızda benzer ${matches.length} eser mevcut. Tekrar satın almayın:`));matches.slice(0,5).forEach(b=>{const bt=el('button','',b.title+' · '+b.author);bt.addEventListener('click',()=>openDetail(b.id));panel.append(document.createTextNode(' '),bt);});}
    else if(q.length>=3){panel.append(el('span','','Bu başlıkla eşleşen kayıt bulunamadı. Yazım farklılıklarını kontrol edin.'));}
    buildMerchants($('#shopLinks'),q);
  }
  async function api(path,options={}){
    const headers={'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
    if(state.token)headers.Authorization='Bearer '+state.token;
    if(options.body)headers['Content-Type']='application/json';
    const res=await fetch('https://api.github.com'+path,{...options,headers:{...headers,...options.headers},cache:'no-store'});
    if(res.status===204)return {};
    const data=await res.json().catch(()=>({}));
    if(!res.ok){let message=`GitHub ${res.status}: ${data.message||'İstek başarısız'}`;if(res.status===401)message='GitHub anahtarı geçersiz veya süresi dolmuş.';if(res.status===403)message='GitHub erişimi reddedildi; token izinlerini ve hız sınırını kontrol edin.';if(res.status===404)message='Depo bulunamadı veya bu anahtarın erişim izni yok.';if(res.status===409)message='Kitaplık başka bir oturumda değiştirildi; yeniden yükleyin.';throw new Error(message);}
    return data;
  }
  function repoPath(){const c=state.config;return '/repos/'+encodeURIComponent(c.owner)+'/'+encodeURIComponent(c.repo);}
  function base64ToUtf8(base64){const s=atob(base64.replace(/\s/g,''));const bytes=Uint8Array.from(s,c=>c.charCodeAt(0));return new TextDecoder('utf-8').decode(bytes);}
  function utf8ToBase64(str){const bytes=new TextEncoder().encode(str);let raw='';for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(raw);}
  async function githubGetBooks(){const data=await api(repoPath()+'/contents/data/books.json?ref='+encodeURIComponent(state.config.branch));if(!data.content||!data.sha)throw new Error('GitHub üzerinde data/books.json bulunamadı.');const books=validateData(JSON.parse(base64ToUtf8(data.content)));return {books,sha:data.sha};}
  async function githubLogin(token,auto=false){
    if(!configured())throw new Error('Önce config.json dosyasında GitHub kullanıcı adını, depoyu ve yönetici hesabını ayarlayın.');
    state.token=token;
    try{
      const user=await api('/user');if(user.login.toLocaleLowerCase('en')!==state.config.adminLogin.toLocaleLowerCase('en'))throw new Error('Bu GitHub hesabı yönetici olarak tanımlanmamış.');
      const repo=await api(repoPath());if(!repo.permissions?.push)throw new Error('Depoya yazma izni yok. GitHub token için Contents: Read and write yetkisi gerekli.');
      const remote=await githubGetBooks();state.books=remote.books;state.sha=remote.sha;state.user=user.login;sessionStorage.setItem(SESSION_KEY,token);render();setSync('GitHub bağlı');
      if(!auto){useDialog('loginDialog',false);toast('Yönetici girişi başarılı: '+user.login);}return true;
    }catch(e){state.token=null;state.user=null;state.sha=null;sessionStorage.removeItem(SESSION_KEY);throw e;}
  }
  async function handleLogin(e){e.preventDefault();const token=$('#githubToken').value.trim(),button=$('#loginSubmit');$('#loginError').textContent='';button.disabled=true;button.textContent='Doğrulanıyor...';try{await githubLogin(token);$('#githubToken').value='';}catch(e){$('#loginError').textContent=alertText(e);}finally{button.disabled=false;button.textContent='GitHub ile doğrula →';}}
  function logout(showToast=true){state.token=null;state.user=null;state.sha=null;sessionStorage.removeItem(SESSION_KEY);render();setSync(navigator.onLine?'Ziyaretçi':'Çevrimdışı',!navigator.onLine);if(showToast)toast('Yönetici oturumu kapatıldı.');refreshPublic().catch(()=>{});}
  function openLogin(){
    $('#loginError').textContent='';$('#loginSignedIn').hidden=!isAdmin();$('#loginForm').hidden=isAdmin();
    $('#signedInAs').textContent=isAdmin()?'● GitHub yönetici hesabı: '+state.user:'';
    if(!configured())$('#loginError').textContent='Kurulum gerekli: config.json içindeki owner, repo ve adminLogin alanlarını GitHub üzerinden düzenleyin.';
    useDialog('loginDialog');
  }
  async function githubWrite(path,content,sha,message){
    if(!isAdmin())throw new Error('Yönetici oturumu gerekli.');
    const body={message,content,branch:state.config.branch};if(sha)body.sha=sha;
    return api(repoPath()+'/contents/'+path,{method:'PUT',body:JSON.stringify(body)});
  }
  async function persistBooks(nextBooks,message){
    if(!isAdmin())throw new Error('Kaydetmek için yönetici girişi gerekli.');
    if(!navigator.onLine)throw new Error('GitHub kaydı için internet bağlantısı gerekli.');
    const latest=await githubGetBooks();
    if(latest.sha!==state.sha){state.books=latest.books;state.sha=latest.sha;render();throw new Error('GitHub üzerinde yeni değişiklik var. Kitaplık yenilendi; işlemi tekrar kontrol edin.');}
    const record={schemaVersion:1,updatedAt:new Date().toISOString(),books:nextBooks};
    const response=await githubWrite('data/books.json',utf8ToBase64(JSON.stringify(record,null,2)+'\n'),state.sha,message);
    state.sha=response.content?.sha||null;
    state.books=copyBooks(nextBooks);render();setSync('GitHub’a kaydedildi');
  }
  async function updateBook(id,patch){const book=bookById(id);if(!book)return;const next=state.books.map(b=>b.id===id?{...b,...patch}:b);await persistBooks(next,'Kitap güncellendi: '+book.title);if($('#detailDialog').open)openDetail(id);}
  async function toggleDetailFavorite(){const b=bookById(state.detailId);if(!b||!isAdmin())return;const button=$('#favoriteBtn');button.disabled=true;try{await updateBook(b.id,{favorite:!b.favorite});toast('Favoriler güncellendi.');}catch(e){toast(alertText(e));}finally{button.disabled=false;}}
  async function deleteDetailBook(){const b=bookById(state.detailId);if(!b||!isAdmin())return;if(!confirm('“'+b.title+'” kitabını kitaplıktan kalıcı olarak kaldırmak istiyor musunuz?'))return;
    const button=$('#deleteBookBtn');button.disabled=true;try{await persistBooks(state.books.filter(x=>x.id!==b.id),'Kitap silindi: '+b.title);useDialog('detailDialog',false);toast('Kitap kaldırıldı.');}catch(e){toast(alertText(e));}finally{button.disabled=false;}
  }
  function revokePreview(){if(state.imagePreviewURL){URL.revokeObjectURL(state.imagePreviewURL);state.imagePreviewURL=null;}}
  function openEditor(id){
    if(!isAdmin()){openLogin();return;}state.editId=id||null;state.imageFile=null;state.externalCover='';revokePreview();
    $('#bookForm').reset();$('#coverFile').value='';$('#cameraFile').value='';$('#ocrText').value='';$('#catalogResults').replaceChildren();$('#previewWrap').hidden=true;$('#formDuplicate').hidden=true;
    $('#editorTitle').textContent=id?'Kitap Düzenle':'Kitap Ekle';$('#saveBookBtn').textContent=id?'Değişiklikleri Kaydet ↗':'Kitaplığa Kaydet ↗';
    const b=id?bookById(id):null;
    const data={Title:b?.title||'',Author:b?.author||'',ISBN:b?.isbn||'',Publisher:b?.publisher||'',Year:b?.year||'',Genre:b?.genre||'',Status:b?.status||'Okunacak',Copies:b?.copies||1,Description:b?.description||'',Notes:b?.notes||'',Favorite:b?.favorite||false};
    for(const [key,val] of Object.entries(data)){const input=$('#field'+key);if(key==='Favorite')input.checked=val;else input.value=val;}
    if(b&&safeCover(b.cover)){const img=$('#coverPreview');img.src=safeCover(b.cover);$('#previewWrap').hidden=false;$('#fileName').textContent='Mevcut kapak';$('#ocrStatus').textContent='Yeni kapak seçebilirsiniz.';}
    useDialog('editorDialog');
  }
  async function useImage(file){
    if(!file)return;
    if(!['image/png','image/jpeg','image/webp'].includes(file.type)){toast('Lütfen PNG, JPG veya WebP görsel seçin.');return;}
    if(file.size>18*1024*1024){toast('En fazla 18 MB boyutunda görsel seçebilirsiniz.');return;}
    revokePreview();state.imageFile=file;state.externalCover='';state.imagePreviewURL=URL.createObjectURL(file);
    $('#coverPreview').src=state.imagePreviewURL;$('#previewWrap').hidden=false;$('#fileName').textContent=file.name||'Panodan gelen görsel';$('#ocrStatus').textContent='Görüntüden bilgiler tanınacak...';
    $('#catalogResults').replaceChildren();
    // Camera and screenshot selections start OCR without an extra button press.
    await runOCR();
  }
  async function loadOCRLibrary(){
    if(window.Tesseract?.createWorker)return;
    if(!navigator.onLine)throw new Error('OCR için internet bağlantısı gerekir.');
    await new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src='https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/6.0.1/tesseract.min.js';script.crossOrigin='anonymous';
      script.onload=resolve;script.onerror=()=>reject(new Error('OCR kütüphanesi indirilemedi. Görsel bilgilerini elle girebilirsiniz.'));document.head.append(script);
    });
    if(!window.Tesseract?.createWorker)throw new Error('OCR başlatılamadı.');
  }
  function guessKnownTitle(text){
    // Prefer exact titles that are already in this library before free-form OCR guesses.
    // This directly supports duplicate-purchase prevention even when author text dominates the cover.
    const whole=' '+norm(text)+' ';
    const items=state.books.filter(b => {
      const title=norm(b.title);
      if(title.length<5)return false;
      return whole.includes(' '+title+' ');
    });
    return items.sort((a,b)=>norm(b.title).length-norm(a.title).length)[0]||null;
  }
  function guessTitle(text){
    const raw=text.split(/\r?\n/).map(x=>x.trim().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}!?]+$/gu,'')).filter(x=>x.length>2 && x.length<85);
    const filter=/^(bestseller|roman|kitap|yazar|yayinlari|yayinevi|publishing|new york times|1 numara|ceviri|award|editor|cilt|baski)$/i;
    const plausible=raw.filter(l=>!filter.test(norm(l))&&!/^(?:20\d\d|19\d\d)$/.test(l));
    return plausible.slice(0,3).sort((a,b)=>scoreLine(b)-scoreLine(a))[0]||'';
  }
  function scoreLine(line){const words=line.split(/\s+/);return (words.length<=6?10:0)+Math.min(line.length,35)/5-(line.includes('www.')?25:0)-(line.match(/\d/g)||[]).length*2;}
  function tryISBN(text){const match=text.match(/(?:97[89][\s-]?)(?:[0-9][\s-]?){10}/);return match?isbnNorm(match[0]):'';}
  async function runOCR(){
    if(state.pendingOCR)return;
    const file=state.imageFile;
    if(!file){toast('Önce kitap kapağı görselini seçin.');return;}
    const btn=$('#ocrBtn'),status=$('#ocrStatus');state.pendingOCR=true;btn.disabled=true;btn.textContent='⌛ Görüntü işleniyor...';status.textContent='OCR için internet gerekir. Türkçe / İngilizce modeli yükleniyor...';
    let worker;
    try{
      await loadOCRLibrary();
      worker=await window.Tesseract.createWorker(['tur','eng'],1,{logger:m=>{if(m.status==='recognizing text')status.textContent='Metin okunuyor: %'+Math.round((m.progress||0)*100);}});
      const result=await worker.recognize(file);const text=result.data?.text?.trim()||'';
      $('#ocrText').value=text;const known=guessKnownTitle(text);const title=known?.title||guessTitle(text);if(title&&!$('#fieldTitle').value.trim())$('#fieldTitle').value=title;
      if(known?.author&&!$('#fieldAuthor').value.trim())$('#fieldAuthor').value=known.author;
      const isbn=tryISBN(text);if(isbn&&!$('#fieldISBN').value)$('#fieldISBN').value=isbn;
      status.textContent=text?'Metin tanındı. Başlık ve yazarı kontrol edin.':'Metin okunamadı; elle yazabilir veya daha net fotoğraf çekebilirsiniz.';
      renderFormDupes();
      // Automatically search the catalog for recognized title when available.
      if(title&&!known)await searchCatalog(true);
      if(known){status.textContent='Bu kitap kitaplığında zaten bulunuyor! Başlık ve bilgileri kontrol edin.';renderFormDupes();}
    }catch(e){status.textContent='OCR gerçekleştirilemedi. İnternet/kapak kalitesini kontrol edin; başlığı elle yazabilirsiniz.';toast(alertText(e));}
    finally{if(worker)try{await worker.terminate();}catch{}state.pendingOCR=false;btn.disabled=false;btn.textContent='⌕ Görüntüden Bilgileri Tanı';}
  }
  async function searchCatalog(quiet=false){
    if(!navigator.onLine){if(!quiet)toast('Kitap kataloğu araması için internet gerekli.');return;}
    const text=$('#ocrText').value.trim(),formTitle=$('#fieldTitle').value.trim();
    const title=formTitle||guessTitle(text);if(!title){if(!quiet)toast('Önce bir başlık ya da tanınan metin girin.');return;}
    const panel=$('#catalogResults');panel.replaceChildren(el('p','catalog-feedback','Open Library kataloğunda aranıyor...'));
    try{
      const params=new URLSearchParams({title,limit:'7',fields:'key,title,author_name,first_publish_year,isbn,publisher,cover_i'});
      let response=await fetch('https://openlibrary.org/search.json?'+params.toString());
      if(!response.ok)throw new Error('Katalog araması başarısız.');let data=await response.json();
      if(!data.docs?.length){const fallback=new URLSearchParams({q:title,limit:'7',fields:'key,title,author_name,first_publish_year,isbn,publisher,cover_i'});response=await fetch('https://openlibrary.org/search.json?'+fallback.toString());if(response.ok)data=await response.json();}
      panel.replaceChildren();
      if(!data.docs?.length){panel.append(el('p','catalog-feedback','Katalogda sonuç bulunamadı. Bilgileri elle doldurun.'));return;}
      panel.append(el('p','catalog-feedback','Uygun kitabı seçin; alanları otomatik dolduralım.'));
      data.docs.slice(0,7).forEach(doc=>{
        const bt=el('button','catalog-item');bt.type='button';if(doc.cover_i){const img=el('img');img.src=`https://covers.openlibrary.org/b/id/${doc.cover_i}-S.jpg`;img.alt='';img.loading='lazy';bt.append(img);}
        const info=el('span');info.append(el('strong','',doc.title||''),el('small','',`${doc.author_name?.[0]||'Yazar belirtilmemiş'} · ${doc.first_publish_year||'Yıl bilinmiyor'}`));bt.append(info);
        bt.addEventListener('click',()=>applyCatalogChoice(doc));panel.append(bt);
      });
    }catch(e){panel.replaceChildren(el('p','catalog-feedback','Katalog sorgulanamadı: '+alertText(e)));}
  }
  async function applyCatalogChoice(doc){
    if(doc.title)$('#fieldTitle').value=doc.title;
    if(doc.author_name?.[0])$('#fieldAuthor').value=doc.author_name[0];
    if(doc.isbn?.[0])$('#fieldISBN').value=doc.isbn.find(x=>x.length===13)||doc.isbn[0];
    if(doc.publisher?.[0])$('#fieldPublisher').value=doc.publisher[0];
    if(doc.first_publish_year)$('#fieldYear').value=String(doc.first_publish_year).slice(0,4);
    if(!state.imageFile && doc.cover_i){state.externalCover=`https://covers.openlibrary.org/b/id/${doc.cover_i}.jpg`;
      $('#coverPreview').src=state.externalCover;$('#previewWrap').hidden=false;$('#fileName').textContent='Open Library kapak görüntüsü';$('#ocrStatus').textContent='Haricî katalog kapağı kullanılacak.';}
    $('#catalogResults').replaceChildren(el('p','catalog-feedback','✓ Başlık, yazar ve mevcut katalog bilgileri aktarıldı. Kontrol ederek kaydedin.'));
    renderFormDupes();
    if(doc.key && /^\/works\/OL\d+W$/.test(doc.key) && !$('#fieldDescription').value.trim()){
      try{const res=await fetch('https://openlibrary.org'+doc.key+'.json');if(res.ok){const work=await res.json();const desc=typeof work.description==='string'?work.description:work.description?.value;if(desc)$('#fieldDescription').value=desc.slice(0,4500);}}catch(e){console.debug('Summary unavailable',e);}
    }
    toast('Katalog bilgileri aktarıldı. Doğruluğunu kontrol edin.');
  }
  function renderFormDupes(){
    const matches=findMatches($('#fieldTitle').value,$('#fieldISBN').value,state.editId||'');const box=$('#formDuplicate');box.hidden=!matches.length;
    if(matches.length)box.textContent='⚠ Kitaplığında bu başlığa veya ISBN’ye benzeyen kayıt var: '+matches.map(x=>x.title+(x.author?' — '+x.author:'')).join('; ')+'. Aynı kitabı yeniden eklemek yerine mevcut kaydın “Adet” alanını artırın.';
  }
  async function makeCompressedCover(file){
    // Safari/iOS fallback: createImageBitmap is not uniformly available on older devices.
    let img=null, objectURL='';
    if(typeof createImageBitmap==='function')img=await createImageBitmap(file).catch(()=>null);
    if(!img){
      objectURL=URL.createObjectURL(file);
      try{
        img=await new Promise((resolve,reject)=>{
          const item=new Image();item.onload=()=>resolve(item);item.onerror=()=>reject(new Error('Kapak görseli okunamadı.'));item.src=objectURL;
        });
      }finally{URL.revokeObjectURL(objectURL);}
    }
    if(!img?.width || !img?.height)throw new Error('Görsel dosyası okunamadı.');
    const width=Math.min(img.width,600),height=Math.max(1,Math.round(img.height*width/img.width));
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw new Error('Cihaz görsel düzenlemeyi desteklemiyor.');
    ctx.fillStyle='white';ctx.fillRect(0,0,width,height);ctx.drawImage(img,0,0,width,height);img.close?.();
    // Some Safari builds cannot encode WebP; support a small JPEG fallback.
    let ext='webp';let blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.78));
    if(!blob||blob.type!=='image/webp'){ext='jpg';blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.76));}
    if(!blob)throw new Error('Kapak küçültülemedi.');
    if(blob.size>850000)throw new Error('Kapak çok büyük; daha küçük bir fotoğraf seçin.');
    return {bytes:new Uint8Array(await blob.arrayBuffer()),ext};
  }
  const bytesBase64=bytes=>{let str='';for(let i=0;i<bytes.length;i+=8192)str+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(str);};
  async function saveBook(event){
    event.preventDefault();if(!isAdmin()||state.saving)return;
    const id=state.editId||('kitap-'+(crypto.randomUUID?.()||Date.now().toString(36)));
    const previous=bookById(id);
    const input={id,title:$('#fieldTitle').value.trim(),author:$('#fieldAuthor').value.trim(),isbn:isbnNorm($('#fieldISBN').value),publisher:$('#fieldPublisher').value.trim(),year:$('#fieldYear').value.trim(),genre:$('#fieldGenre').value.trim(),status:$('#fieldStatus').value,notes:$('#fieldNotes').value.trim(),description:$('#fieldDescription').value.trim(),copies:Number($('#fieldCopies').value),favorite:$('#fieldFavorite').checked,verified:true,cover:bookById(id)?.cover||state.externalCover||'',addedAt:previous?.addedAt||new Date().toISOString(),oldTitle:previous?.oldTitle||'',summarySource:previous && $('#fieldDescription').value.trim()===previous.description?previous.summarySource:'',summaryStatus:previous && $('#fieldDescription').value.trim()===previous.description?previous.summaryStatus:'editorial',summaryUpdatedAt:new Date().toISOString().slice(0,10)};
    if(!input.title){toast('Kitap adı zorunludur.');$('#fieldTitle').focus();return;}
    if(!Number.isInteger(input.copies)||input.copies<1||input.copies>99){toast('Adet 1 ile 99 arasında olmalıdır.');return;}
    const matches=findMatches(input.title,input.isbn,id);
    if(matches.length){$('#formDuplicate').hidden=false;renderFormDupes();toast('Bu kitap zaten mevcut olabilir!');return;}
    const button=$('#saveBookBtn');state.saving=true;button.disabled=true;button.textContent='Kaydediliyor...';
    try{
      // First verify that the edit base still matches GitHub, so stale data is not overwritten.
      const latest=await githubGetBooks();if(latest.sha!==state.sha){state.books=latest.books;state.sha=latest.sha;render();throw new Error('Kitaplık GitHub’da değişmiş. Kayıt yenilendi; kontrol edip tekrar deneyin.');}
      if(state.imageFile){button.textContent='Kapak yükleniyor...';const cover=await makeCompressedCover(state.imageFile);const coverPath='assets/covers/'+id+'-'+Date.now()+'.'+cover.ext;await githubWrite(coverPath,bytesBase64(cover.bytes),null,'Kapak eklendi: '+input.title);input.cover=coverPath;}
      const next=state.editId?state.books.map(b=>b.id===id?input:b):[...state.books,input];
      button.textContent='GitHub’a kaydediliyor...';await persistBooks(next,state.editId?'Kitap düzenlendi: '+input.title:'Yeni kitap eklendi: '+input.title);
      useDialog('editorDialog',false);revokePreview();toast('✓ Kitap GitHub kitaplığına kaydedildi. Yayın güncellemesi kısa bir süre alabilir.');
    }catch(e){toast(alertText(e));}
    finally{state.saving=false;button.disabled=false;button.textContent=state.editId?'Değişiklikleri Kaydet ↗':'Kitaplığa Kaydet ↗';}
  }
  // Expose pure helpers only to the bundled automated tests (no credentials).
  Object.defineProperty(window,'BuketTools',{value:Object.freeze({norm,isbnNorm,findMatches:(title,isbn='',excludeId='')=>findMatches(title,isbn,excludeId),safeCover,guessTitle,tryISBN}),configurable:false});
  init();
})();
