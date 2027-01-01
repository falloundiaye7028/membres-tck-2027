{
const $=i=>document.getElementById(i),pt=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'.'),pad=n=>String(n).padStart(8,'0'),fn=n=>'N°\u00a0'+pad(n);
const maj=s=>s.toLocaleLowerCase('fr').replace(/(^|[\s\-'’.])(\p{L})/gu,(_,a,b)=>a+b.toLocaleUpperCase('fr'));
// le nom reste comme il est écrit ; s'il est tout en majuscules ou tout en minuscules, on met une majuscule à chaque mot
const nets=s=>s.trim().replace(/\s+/g,' ').normalize('NFC'),nom1=()=>{const s=nets($('nom').value);return s&&(s===s.toLocaleUpperCase('fr')||s===s.toLocaleLowerCase('fr'))?maj(s):s},nom2=()=>{const s=nets($('suite').value);return s.length>3&&s===s.toLocaleUpperCase('fr')?maj(s).replace(/^Mou /,'mou '):s};
const cle=s=>nets(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),net=s=>maj(nets(s));
// ---------- affiche ----------
// repères de chaque format, en pixels sur 1080 de large. p : photo, n : haut et hauteur de la zone du nom, r : bandeau, c : compteurs
const F={a:{h:1528,p:[596,716,432,546],n:[904,142],r:1066,c:[1292,38]},st:{h:1920,p:[586,896,442,670],n:[1106,176],r:1316,c:[1606,40]}},MON={F:'F CFA','€':'EUROS',$:'DOLLARS',reais:'REAIS',pesos:'PESOS','£':'LIVRES',CHF:'CHF'};
let fmt='a',ph=null,edition=null,etatN=null,aff=[],db=null,occupe=false,blobs={},chef=false,regler=false;
const img=s=>new Promise((o,n)=>{const i=new Image();i.onload=()=>o(i);i.onerror=()=>n(new Error(s));i.src=s});
const calques={},charge=k=>calques[k]??=Promise.all([img(`fond_${k}.jpg?v=3`),document.fonts.load('800 46px Nom','Aé€'),img('cachet_b.png?v=1'),img('cachet_v.png?v=1')]).catch(e=>{delete calques[k];throw e});
const nouv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const large=(g,s,z,e)=>{g.font=`800 ${z}px Nom`;return g.measureText(s).width+e*z*(s.length-1)};
function texte(g,s,x,y,z,e,c){g.font=`800 ${z}px Nom`;g.fillStyle=c;[...s].forEach((l,i,a)=>g.fillText(l,x+g.measureText(a.slice(0,i+1).join('')).width-g.measureText(l).width+e*z*i,y))}
// somme : null si elle est mal écrite ou trop petite
const chiffres=t=>/^(\d{1,12}|\d{1,3}([ .,\u202f\u00a0]\d{3}){1,3})$/.test(t.trim())?+t.replace(/\D/g,''):null;
const somme=()=>{const n=chiffres($('somme').value),d=$('mon').value;if(!n||(d=='F'&&n<7000))return null;return{n,d,t:d=='$'?'$'+pt(n):pt(n)+' '+d,gros:pt(n),nb:d=='F'?Math.floor(n/7000):chiffres($('nb').value)||0}};
const bon=()=>{const s=somme();return s&&s.nb>0?s:null};
function place(f){const[x,y,w,h]=f.p,s=Math.max(w/ph.w,h/ph.h)*$('zoom').value,W=ph.w*s,H=ph.h*s;return{x:x+(w-W)*ph.cx,y:y+(h-H)*ph.cy,w:W,h:H}}
async function dessine(cv,k,v){const f=F[k],[fo,,cb,cv2]=await charge(k),S=cv.width/1080,g=cv.getContext('2d');g.imageSmoothingQuality='high';
 g.setTransform(1,0,0,1,0,0);g.drawImage(fo,0,0,cv.width,cv.height);g.setTransform(S,0,0,S,0,0);
 const[x,y,w,h]=f.p;g.save();g.beginPath();g.roundRect(x,y,w,h,26);g.clip();
 if(ph){const q=place(f);g.drawImage(ph.c,q.x,q.y,q.w,q.h)}else{g.fillStyle='#b9ccbf';g.beginPath();g.ellipse(x+w/2,y+h*.38,66,84,0,0,7);g.fill();g.beginPath();g.ellipse(x+w/2,y+h,138,150,0,Math.PI,0);g.fill()}g.restore();
 // le cachet, à l'encre et sans fond, dans le coin bas de la photo : blanc sur une photo sombre, vert sur une photo claire
 {const R=100,cx=x+w-R-14,cy=y+h-R-14,t=nouv(24,24),q=t.getContext('2d',{willReadFrequently:true});q.drawImage(cv,(cx-R*.8)*S,(cy-R*.8)*S,R*1.6*S,R*1.6*S,0,0,24,24);const d=q.getImageData(0,0,24,24).data;let m=0;for(let i=0;i<d.length;i+=4)m+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;m/=576;
 g.save();g.translate(cx,cy);g.rotate(-12*Math.PI/180);g.globalAlpha=.94;g.drawImage(m>150?cv2:cb,-R*1.02,-R*1.02,R*2.04,R*2.04);g.restore()}
 // nom : deux lignes au plus ; un nom long est coupé au milieu
 let a=nom1()||'Nom de la personne',b=nom2(),L=[a];const M=500,e=-.045;if(b)L=[a,b];else if(large(g,a,62,e)>M){const m=a.split(' ');let best=null;for(let i=1;i<m.length;i++){const u=m.slice(0,i).join(' '),t=m.slice(i).join(' '),d=Math.max(large(g,u,62,e),large(g,t,62,e));if(!best||d<best[0])best=[d,u,t]}if(best)L=[best[1],best[2]]}
 const mz=f.n[1]/2*.98,zs=L.map(t=>Math.min(L.length>1?Math.min(mz,64):84,62*M/large(g,t,62,e)));if(!b&&L[1])zs[0]=zs[1]=Math.min(...zs);if(b)zs[1]=Math.min(zs[1],zs[0]*1.06,62);
 const ht=zs.reduce((t,z)=>t+z,0);let yy=f.n[0]+(f.n[1]-ht)/2;L.forEach((t,i)=>{texte(g,t,52,yy+zs[i]*.864,zs[i],e,'#053D20');yy+=zs[i]});
 // la somme, dans le bandeau incliné
 const so=somme(),gr=so?so.gros:'0',z=Math.min(150,100*506/large(g,gr,100,-.06));g.save();g.translate(304,f.r+63);g.rotate(-3*Math.PI/180);g.scale(.84,.84);const W=large(g,gr,z,-.06);texte(g,gr,-4-W/2,z*.364,z,-.06,'#fff');
 const tg=MON[$('mon').value],tz=36,tw=large(g,tg,tz,-.045)+36,tx=272-tw,ty=72,th=55.5;g.shadowColor='rgba(0,40,18,.3)';g.shadowBlur=18*S;g.shadowOffsetY=10*S;const d=g.createLinearGradient(tx,ty,tx+tw,ty+th);d.addColorStop(0,'#149150');d.addColorStop(1,'#06552b');g.fillStyle=d;g.beginPath();g.roundRect(tx,ty,tw,th,13.7);g.fill();g.shadowColor='transparent';texte(g,tg,tx+18,ty+8+tz*.864,tz,-.045,'#fff');g.restore();
 // compteurs
 [[v.numero==null?'…':pad(v.numero)],[so&&so.nb?pt(so.nb):'0'],[v.total==null?'…':pt(v.total)]].forEach(([t],i)=>{const zz=f.c[1],cx=40+1000/3*(i+.5);texte(g,t,cx-large(g,t,zz,-.045)/2,f.c[0]+zz*.864,zz,-.045,'#053D20')});g.setTransform(1,0,0,1,0,0)}
// numéro et total à écrire : ceux de l'affiche refaite, ou les prochains
const valeurs=()=>{const s=bon(),n=s?s.nb:0;return edition?{numero:edition.numero,total:edition.total+n-edition.nb}:etatN&&etatN.dernier!=null?{numero:etatN.dernier+1,total:etatN.total+n}:{}};
let dem=0,tour=Promise.resolve();
const apercu=()=>{if(dem)return;dem=1;requestAnimationFrame(()=>{dem=0;tour=tour.then(()=>{const c=$('cv');c.height=Math.round(864*F[fmt].h/1080);return dessine(c,fmt,valeurs())}).catch(e=>console.error(e))})};
// ---------- photo ----------
async function choisit(file){if(!file)return;const pm=$('pm');pm.className='n';pm.textContent='Lecture de la photo…';const u=URL.createObjectURL(file);let i;
 try{i=await img(u)}catch{pm.className='err';pm.textContent="Cette photo ne s'ouvre pas ici. Envoyez-la en JPG ou en PNG.";return}finally{setTimeout(()=>URL.revokeObjectURL(u),5000)}
 const r=Math.min(1,2400/Math.max(i.naturalWidth,i.naturalHeight)),c=nouv(Math.round(i.naturalWidth*r),Math.round(i.naturalHeight*r)),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);ph={c,w:c.width,h:c.height,cx:.5,cy:.12};$('zoom').value=1;$('zb').textContent='Changer';pm.textContent=Math.min(i.naturalWidth,i.naturalHeight)<500?"La photo est petite : elle peut être floue sur l'affiche.":'Photo prête. Vérifiez le cadrage dans l’aperçu.';apercu();etat()}
$('photo').onchange=e=>{choisit(e.target.files[0]);e.target.value=''};
for(const t of['dragover','dragleave','drop'])$('zone').addEventListener(t,e=>{e.preventDefault();$('zone').classList.toggle('on',t=='dragover');if(t=='drop')choisit(e.dataTransfer.files[0])});
$('zoom').oninput=apercu;$('fmt').onclick=()=>{fmt=fmt=='a'?'st':'a';$('fmt').textContent=fmt=='a'?'Voir en 9:16':"Voir l'affiche";apercu()};
{let p=null;const c=$('cv'),li=x=>Math.min(1,Math.max(0,x));c.onpointerdown=e=>{if(!ph)return;p=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!p||!ph)return;const k=1080/c.clientWidth,f=F[fmt],q=place(f),mx=f.p[2]-q.w,my=f.p[3]-q.h;if(mx<-1)ph.cx=li(ph.cx+(e.clientX-p[0])*k/mx);if(my<-1)ph.cy=li(ph.cy+(e.clientY-p[1])*k/my);p=[e.clientX,e.clientY];apercu()};c.onpointerup=c.onpointercancel=()=>p=null}
// ---------- formulaire ----------
function telX(t){t=t.trim();if(!t)return'';const plus=/^(\+|00)/.test(t);t=t.replace(/\D/g,'');if(plus)t=t.replace(/^00/,'');else if(!(t.startsWith('221')&&t.length>=11))t='221'+t.replace(/^0/,'');if(t.length<9||t.length>15||(t.startsWith('221')&&t.length!=12))return null;return'+'+t}
const telNet=()=>telX($('tel').value),TOUS=['nom','suite','somme','mon','nb','tel'];
const TELN="Gardé dans la liste. Il n'apparaît pas sur l'affiche. Hors du Sénégal, commencez par + et l'indicatif.",telMot=()=>{const t=telNet(),m=$('telm');m.className=t===null?'err':'n';m.textContent=t===null?'Vérifiez ce numéro de téléphone.':t?`Sera enregistré : ${t}. Il n'apparaît pas sur l'affiche.`:edition?.atel?'Un téléphone est déjà enregistré. Laissez vide pour le garder.':TELN};
const EUR=7000/655.957;
function message(){const s=somme(),m=$('somM'),d=$('mon').value,v=$('somme').value.trim();$('nbz').hidden=d=='F';m.className=v&&!s?'err':'n';
 m.textContent=!v?'Écrivez seulement des chiffres, sans centimes.':!s?d=='F'&&chiffres(v)?"L'affiche commence à 7.000 F.":'Écrivez seulement des chiffres, sans centimes.':d=='F'?`${pt(s.n)} F CFA, soit ${pt(s.nb)} fois 7.000 F.`+(s.n%7000?` Il reste ${pt(s.n%7000)} F.`:''):'';
 $('ok1t').textContent=s?`J'ai vérifié le paiement : ${s.d=='F'?pt(s.n)+' F CFA':s.t} reçus.`:"J'ai vérifié le paiement.";
 const n=[nom1(),nom2()].filter(Boolean).join(' ');$('txt').value='Liggéey bi bumu laal suuf.\n'+(n&&s?`Contribution de ${n} : ${s.d=='F'?pt(s.n)+' F CFA':s.t}.\n`:'')+"À votre tour : 7.000 F pour l'aménagement et l'assainissement de l'Université de Touba.\nInfos : +221 78 544 33 33\nwww.toubacakanam.org";lien()}
function etat(){const a=cle([nom1(),nom2()].join(' ')),d=a&&!edition&&aff.find(m=>cle(m.nom+' '+m.suite)===a),s=bon();$('dbl').hidden=!d;if(d)$('dbl').textContent=`${[d.nom,d.suite].filter(Boolean).join(' ')} a déjà l'affiche ${fn(d.numero)}, de ${d.somme}. Si c'est un nouveau versement, continuez. Sinon, utilisez « Refaire » dans la liste.`;
 const pret=db&&etatN?.dernier!=null,base=occupe||!pret||!nom1()||!s||telNet()===null;$('go').disabled=base||!ph||!$('ok1').checked||!$('ok2').checked;$('sans').hidden=!edition;$('sans').disabled=base||!$('ok1').checked;$('go').textContent=occupe?'Création en cours…':edition?"Refaire l'affiche":"Créer l'affiche";
 $('suivN').textContent=pret?pad(etatN.dernier+1):'…';$('edit').hidden=!edition;if(edition)$('editN').textContent=fn(edition.numero);
 const rg=db&&(!pret||regler);$('dep').hidden=!rg;if(rg){$('fd').hidden=!chef;$('depT').textContent=pret?'Régler le numéro et le total':'Avant de commencer';$('depP').textContent=chef?pret?'Corrigez les chiffres de départ. Le numéro ne peut pas revenir avant la dernière affiche de la liste.':'Écrivez les deux chiffres de votre dernière affiche. La page continue à partir de là.':"Le responsable doit d'abord écrire le dernier numéro d'affiche et le total de 7.000 encaissés."}}
for(const i of['somme','mon'])$(i).addEventListener('input',()=>{$('ok1').checked=false;if($('mon').value=='€'){const n=chiffres($('somme').value);$('nb').value=n?Math.max(1,Math.floor(n/EUR+1e-9)):''}else if(i=='mon')$('nb').value='';message();etat();apercu()});
for(const i of['nom','suite','nb','ok1','ok2'])$(i).addEventListener('input',()=>{message();etat();apercu()});$('tel').oninput=()=>{telMot();etat()};
const ERR={occupe:'Un collaborateur crée une affiche en ce moment. Réessayez dans quelques secondes.',session:'Votre accès a expiré. Entrez de nouveau le code.',depart:"Le responsable doit d'abord régler le numéro et le total.",montant:'Vérifiez la somme.'};
const champs=()=>{const s=bon();return{nom:nom1(),suite:nom2(),somme:s.t,nb:s.nb,tel:telNet()}},retenu=(o,r,a)=>({numero:r.numero,nb:r.nb,total:r.total,nom:o.nom,suite:o.suite,somme:o.somme,atel:a||!!o.tel});
$('sans').onclick=async()=>{const m=$('msg'),o=champs(),n=edition.numero;occupe=true;etat();m.textContent='';try{await api('uCorriger',{numero:n,...o});occupe=false;vide();$('msg').textContent=`C'est enregistré pour ${o.nom}, ${fn(n)}.`;charger()}catch(x){occupe=false;m.className='err';m.textContent=ERR[x?.code]||"L'enregistrement n'est pas passé. Réessayez.";etat()}};
function vide(){edition=null;ph=null;for(const i of['nom','suite','somme','nb','tel'])$(i).value='';$('mon').value='F';$('ok1').checked=$('ok2').checked=false;telMot();message();$('zoom').value=1;$('pm').textContent='';$('zb').textContent='Choisir';$('msg').className='';$('msg').textContent='';apercu();etat()}
$('annul').onclick=vide;$('neuf').onclick=()=>{$('res').hidden=true;vide();scrollTo({top:0})};
// ---------- liaison avec la feuille ----------
const garde0=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}};
let jeton=garde0('tck_jeton'),qui=garde0('tck_qui')||'',monTel=garde0('tck_tel')||'',attente=null;
async function api(action,d={}){let o;try{const r=await fetch(self.REGISTRE,{method:'POST',headers:{'content-type':'text/plain;charset=utf-8'},body:JSON.stringify({action,jeton,par:qui,...d})});o=await r.json()}catch{throw{code:'reseau'}}
 if(o.erreur=='session'){jeton=null;garde0('tck_jeton',null);porte('fe')}if(o.erreur)throw{code:o.erreur};return o}
const enBlob=async(k,v)=>{const c=nouv(2160,F[k].h*2);await dessine(c,k,v);return new Promise((o,x)=>c.toBlob(b=>b?o(b):x(Error('image')),'image/jpeg',.93))};
$('f').onsubmit=async e=>{e.preventDefault();if($('go').disabled)return;const o=champs(),m=$('msg');occupe=true;etat();m.className='';m.textContent='';for(const x of TOUS)$(x).disabled=true;
 try{let r;if(edition)r=await api('uCorriger',{numero:edition.numero,...o});else{attente??=crypto.randomUUID();r=await api('uCreer',{op:attente,...o});attente=null}
  edition=retenu(o,r,edition?.atel);charger();for(const k of['a','st']){blobs[k]=await enBlob(k,{numero:r.numero,total:r.total});const i=$('i'+k);if(i.src)URL.revokeObjectURL(i.src);i.src=URL.createObjectURL(blobs[k])}
  message();blobs.nom=pad(r.numero)+'_'+cle(o.nom).replace(/[^a-z0-9]+/g,'_').slice(0,40);$('resT').textContent=`${o.nom}, ${fn(r.numero)}`;$('res').hidden=false;$('res').scrollIntoView({behavior:'smooth'});$('res').focus({preventScroll:true})}
 catch(x){console.error(x);m.className='err';m.textContent=ERR[x?.code]||"L'enregistrement n'est pas passé. Vérifiez la connexion et réessayez : la contribution ne sera pas comptée deux fois."}
 finally{occupe=false;for(const x of TOUS)$(x).disabled=false;etat();apercu()}};
// ---------- partage ----------
const nomF=k=>`TCK_Universite_${blobs.nom}_${k=='a'?'affiche':'9x16'}.jpg`;
function telecharge(b,n){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
for(const k of['a','st']){$('d'+k).onclick=()=>{telecharge(blobs[k],nomF(k));$('dm').textContent='Image enregistrée.'};
 $(k=='a'?'pa_':'pst').onclick=async()=>{const f=new File([blobs[k]],nomF(k),{type:'image/jpeg'});try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f],text:$('txt').value});$('dm').textContent='Image partagée.';return}}catch(e){if(e.name=='AbortError'){$('dm').textContent='Partage annulé.';return}}
  telecharge(blobs[k],nomF(k));$('dm').textContent='Image prête. Ouvrez WhatsApp ou Facebook ci-dessous et ajoutez-la.'}}
function lien(){$('wa').href='https://wa.me/?text='+encodeURIComponent($('txt').value)}$('txt').oninput=lien;
$('cop').onclick=async()=>{try{await navigator.clipboard.writeText($('txt').value);$('cm').textContent='Message copié.'}catch{$('txt').focus();$('txt').select();$('cm').textContent='Le message est sélectionné : copiez-le.'}};
// ---------- liste ----------
const jour=t=>{const d=new Date(t);return isNaN(d)?'':d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})};
function refaire(m){vide();edition={...m};$('nom').value=m.nom;$('suite').value=m.suite;$('somme').value=m.somme.replace(/[^\d.]/g,'');$('mon').value=m.somme[0]=='$'?'$':m.somme.split(' ')[1]||'F';$('nb').value=m.nb;$('tel').value=m.tel||'';telMot();message();$('res').hidden=true;$('pm').textContent="Remettez la photo, ou enregistrez sans refaire l'image.";etat();apercu();scrollTo({top:0,behavior:'smooth'})}
function liste(){const q=cle($('cherche').value),chi=q.replace(/\D/g,''),r=aff.filter(m=>!q||cle(m.nom+' '+m.suite).includes(q)||(chi&&(pad(m.numero).includes(chi)||(m.tel||'').includes(chi)))),v=r.slice(0,60);
 $('regT').textContent=aff.length>1?`${aff.length} contributions enregistrées`:aff.length?'1 contribution enregistrée':'Contributions enregistrées';$('regM').className='n';$('regM').textContent=!aff.length?'Aucune affiche pour le moment. La première apparaîtra ici.':!r.length?'Aucun résultat.':r.length>60?`Les 60 plus récentes sur ${r.length}. Cherchez un nom pour trouver les autres.`:'';
 $('ul').replaceChildren(...v.map(m=>{const l=document.createElement('li'),b=document.createElement('b'),s=document.createElement('span'),p=document.createElement('small'),x=document.createElement('button');b.textContent=pad(m.numero);s.textContent=[m.nom,m.suite].filter(Boolean).join(' ');p.textContent=[m.somme,pt(m.nb)+' fois 7.000',jour(m.date),m.par&&'par '+m.par,m.cpar&&'corrigé par '+m.cpar,m.tel||(m.atel?'téléphone enregistré':'')].filter(Boolean).join(', ');s.append(p);x.className='s';x.type='button';x.textContent='Refaire';x.onclick=()=>refaire(m);l.append(b,s,x);return l}))}
$('cherche').oninput=liste;
$('csv').onclick=()=>{const q=t=>'"'+String(t??'').replace(/"/g,'""').replace(/^([=+\-@])/,"'$1")+'"',l=[...aff].sort((a,b)=>a.numero-b.numero).map(m=>[pad(m.numero),m.nom,m.suite,/ F$/.test(m.somme)?m.somme.replace(/\D/g,''):m.somme,m.nb,m.total,m.tel?m.tel.slice(1):m.atel?'enregistré':'',new Date(m.date).toLocaleDateString('fr-FR'),m.par,m.cpar].map(q).join(';'));
 telecharge(new Blob(['\ufeffN° affiche;Nom;Suite du nom;Somme;Nombre de 7.000;Total affiché;Téléphone;Date;Fait par;Corrigé par\r\n'+l.join('\r\n')],{type:'text/csv'}),'TCK_Universite_contributions.csv');$('csvM').textContent='Liste téléchargée.'};
$('regl').onclick=()=>{regler=!regler;if(regler){$('dn').value=pad(etatN.dernier);$('dt').value=pt(etatN.total)}$('ds').textContent='';etat();if(regler)$('dep').scrollIntoView({behavior:'smooth'})};
// le total peut être écrit en francs : au-dessus de deux millions, c'est une somme, et la page calcule le nombre de 7.000
const lit=t=>/\d/.test(t)&&/^[\d\s.]+$/.test(t)?+t.replace(/\D/g,''):null,en7=t=>t>2e6?Math.floor(t/7000):t;
$('dt').oninput=()=>{const t=lit($('dt').value),s=$('ds');s.className='n';s.textContent=t==null?'':t>2e6?`${pt(t)} F CFA = ${pt(en7(t))} fois 7.000 F. C'est ${pt(en7(t))} qui sera écrit sur les affiches.`:`${pt(t)} fois 7.000 F = ${pt(t*7000)} F CFA.`};
$('fd').onsubmit=async e=>{e.preventDefault();const s=$('ds'),n=lit($('dn').value),t0=lit($('dt').value),t=t0==null?null:en7(t0);s.className='err';if(n==null||t==null){s.textContent='Écrivez les deux chiffres.';return}
 try{const r=await api('uDepart',{numero:n,total:t});etatN=r;regler=false;s.textContent='';etat();apercu();$('msg').className='n';$('msg').textContent=`C'est réglé : la prochaine affiche aura le ${fn(r.dernier+1)}.`}catch(x){s.textContent=x.code=='numero'?'Ce numéro est plus petit que la dernière affiche de la liste.':x.code=='total'?'Ce total est plus petit que la liste déjà enregistrée.':"Le réglage n'est pas passé. Réessayez."}};
// ---------- accès : mêmes codes que la page des membres ----------
function porte(f){$('app').hidden=$('suiv').hidden=true;$('porte').hidden=false;$('pa').hidden=!!f;for(const x of['fe','fn'])$(x).hidden=x!=f;$('qui').value=$('qui3').value=qui;$('mt').value=$('mt3').value=monTel;db=null}
const nomOk=t=>net(t).split(' ').filter(x=>x.length>1).length>1,verifie=(a,b)=>!nomOk($(a).value)?'Écrivez votre prénom et votre nom.':!telX($(b).value)?'Écrivez votre numéro de téléphone.':'',retient=b=>{monTel=telX($(b).value);garde0('tck_tel',monTel)};let entree=null;
async function charger(){try{const o=await api('uListe');aff=o.affiches.sort((a,b)=>b.numero-a.numero);etatN={dernier:o.dernier,total:o.total};db=1;$('csv').hidden=!aff.length;$('regl').hidden=!chef||o.dernier==null;liste();etat();apercu()}catch(x){if(x.code!='session'){$('regM').className='err';$('regM').textContent='La liste ne répond pas. Vérifiez la connexion.'}}}
async function entre(o,nom){if(o.jeton){jeton=o.jeton;garde0('tck_jeton',jeton)}if(nom!=null){qui=net(nom);garde0('tck_qui',qui)}entree=o;chef=o.role=='chef';if(!nomOk(qui)||!monTel)return porte('fn');$('moiN').textContent=qui;api('present',{tel:monTel}).catch(()=>{});$('porte').hidden=true;$('app').hidden=$('suiv').hidden=false;etat();apercu();await charger()}
$('fn').onsubmit=e=>{e.preventDefault();const x=verifie('qui3','mt3');$('nm').textContent=x;if(x)return;retient('mt3');entre(entree,$('qui3').value)};
$('autre').onclick=()=>{qui=monTel='';porte('fn')};
$('fe').onsubmit=async e=>{e.preventDefault();const m=$('em');m.textContent='';const x=verifie('qui','mt');if(x){m.textContent=x;return}retient('mt');try{await entre(await api('entrer',{code:$('code').value}),$('qui').value);$('code').value=''}catch(x){m.textContent=x.code=='refus'?"Ce code n'est pas bon.":x.code=='pause'?'Trop d’essais. Attendez dix minutes.':'La connexion ne passe pas. Réessayez.'}};
$('sortir').onclick=()=>{jeton=null;garde0('tck_jeton',null);vide();aff=[];etatN=null;porte('fe')};
setInterval(()=>{if(db&&!document.hidden&&!occupe)charger()},60000);
telMot();message();
(async()=>{apercu();try{const o=await api('etat');o.role?entre(o):porte('fe')}catch(x){$('pa').className='err';$('pa').textContent='La page ne répond pas. Vérifiez la connexion, puis rechargez.'}})();
}
