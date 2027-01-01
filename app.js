{
const $=i=>document.getElementById(i),pad=n=>String(n).padStart(6,'0'),fn=n=>{const s=pad(n);return 'N°\u00a0'+s.slice(0,3)+'\u00a0'+s.slice(3)};
// une majuscule au début de chaque mot, le reste en minuscules
const net=s=>s.trim().replace(/\s+/g,' ').normalize('NFC').toLocaleLowerCase('fr').replace(/(^|[\s\-'’.])(\p{L})/gu,(_,a,b)=>a+b.toLocaleUpperCase('fr')),cle=s=>net(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
// ---------- affiche ----------
// repères de chaque format, en pixels sur 1080 de large
// c : carte (x, y, échelle, angle)
const F={'45':{h:1350,c:[276,484,528/860,0]},'916':{h:1920,c:[150,716,780/860,0]}};
// fenêtre de la photo dans la carte (860 x 542) et place de la tête
const B={x:498,y:0,w:362,h:542,hx:690,ht:62,hw:225};
// pays : la zone donne le montant ; le Sénégal garde l'affiche d'origine
const INT={'45':{f:[112,864,146],n:[286,62],a:[966,118]},'916':{f:[112,1268,188],n:[328,78],a:[1424,138]}};
const AM={br:'150 reais',ar:'50.000 pesos',ca:'$40'},norme=()=>{const o=$('pays').selectedOptions[0],z=o.parentNode.label||'';return{c:o.value,n:o.textContent,int:o.value!='sn',m:/^Eur/.test(z)?'28 €':/^Am/.test(z)?AM[o.value]||'$34':'17.000 F'}},// autre montant : '' = contribution normale, null = somme mal écrite
libre=()=>{if(!$('mo2').checked)return'';const t=$('somme').value.trim(),d=$('mon').value;if(!/^(\d{1,12}|\d{1,3}([ .,\u202f\u00a0]\d{3}){1,3})$/.test(t)||!+t.replace(/\D/g,''))return null;const n=(+t.replace(/\D/g,'')).toString().replace(/\B(?=(\d{3})+$)/g,'.');return d=='$'?'$'+n:n+' '+d},
pays=()=>{const p=norme(),l=libre();return{...p,norme:p.m,lib:$('mo2').checked,m:l===null?'…':l||p.m}},nomP=c=>[...$('pays').options].find(o=>o.value==c)?.textContent||'';
let fmt='45',ph=null,edition=null,dernier=null,membres=[],db=null,occupe=false,blobs={},dernierNum=0;
const img=s=>new Promise((o,n)=>{const i=new Image();i.onload=()=>o(i);i.onerror=()=>n(new Error(s));i.src=s});
const calques={},charge=(k,p)=>calques[k+p.c]??=Promise.all([img(`fond${k}${p.int?'i':''}.jpg?v=13`),img('cachet.png?v=5'),document.fonts.load('800 46px Nom','Aé€'),p.int?img(`drapeaux/${p.c}.png`):0]).catch(e=>{delete calques[k+p.c];throw e});
const nouv=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
// texte avec l'espacement serré de l'affiche, sans dépendre de ctx.letterSpacing
const large=(g,s,z,e)=>{g.font=`800 ${z}px Nom`;return g.measureText(s).width+e*z*s.length};
function texte(g,s,x,y,z,max,e,c){const w=large(g,s,z,e);if(w>max)z*=max/w;g.font=`800 ${z}px Nom`;g.fillStyle=c;[...s].forEach((l,i,a)=>g.fillText(l,x+g.measureText(a.slice(0,i+1).join('')).width-g.measureText(l).width+e*z*i,y))}
// place la tête dans la fenêtre de la carte, puis applique les réglages de la personne
function place(f){const z=+$('zoom').value,p=ph,e=f.c[2],dx=p.dx/e,dy=p.dy/e;let s;
 if(p.net&&p.t){s=Math.max(B.hw/p.t.w,(B.y+B.h-B.ht)/(p.h-p.t.y));if(p.t.droite)s=Math.max(s,(B.x+B.w-B.hx)/(p.w-p.t.x));s*=z;return{s,x:B.hx-p.t.x*s+dx,y:B.ht-p.t.y*s+dy+(z-1)*B.hw*.35}}
 s=Math.max(B.w/p.w,B.h/p.h)*z;return{s,x:B.x+(B.w-p.w*s)/2+dx,y:B.y+(B.h-p.h*s)/2+dy}}
async function dessine(cv,k,num){const f=F[k],py=pays(),[fo,ca,,dr]=await charge(k,py),S=cv.width/1080,g=cv.getContext('2d');g.imageSmoothingQuality='high';
 g.setTransform(1,0,0,1,0,0);g.drawImage(fo,0,0,cv.width,cv.height);
 const a=net($('prenom').value)||'Prénom',b=net($('nom').value)||'Nom',n=num?fn(num):'N° 000 000',W='#fff';
 const carte=()=>{g.setTransform(S,0,0,S,0,0);g.translate(f.c[0],f.c[1]);g.scale(f.c[2],f.c[2]);g.rotate(f.c[3]*Math.PI/180)};
 // la photo, dans la fenêtre blanche de la carte
 carte();g.save();g.beginPath();g.roundRect(0,0,860,542,38);g.clip();g.beginPath();g.moveTo(566,0);g.bezierCurveTo(474,170,474,372,566,542);g.lineTo(860,542);g.lineTo(860,0);g.closePath();g.clip();
 if(ph){const q=place(f);g.drawImage(ph.c,q.x,q.y,ph.w*q.s,ph.h*q.s)}
 else{g.fillStyle='#b9ccbf';g.beginPath();g.ellipse(B.hx,210,82,104,0,0,7);g.fill();g.beginPath();g.ellipse(B.hx,545,190,200,0,Math.PI,0);g.fill()}
 g.restore();g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=3;g.save();g.beginPath();g.rect(566,0,294,542);g.clip();g.beginPath();g.roundRect(2,2,856,538,36);g.stroke();g.restore();
 const z=Math.min(58,...[a,b].map(t=>100*420/large(g,t,100,-.03)));texte(g,a,44,206+z*.864,z,420,-.03,W);texte(g,b,44,206+z*1.07+z*.864,z,420,-.03,W);texte(g,n,44,430+54*.864,54,390,-.03,W);
 // le cachet, à cheval sur le bord de la photo, sous le visage
 g.translate(540,444);g.rotate(-14*Math.PI/180);g.drawImage(ca,-92,-92,184,184);
 const blanc=(x,y,w,h)=>{g.setTransform(S,0,0,S,0,0);const d=g.createLinearGradient(0,y,0,y+11);d.addColorStop(0,'rgba(255,255,255,0)');d.addColorStop(1,'#fff');g.fillStyle=d;g.fillRect(x,y,w,h)};
 // autre montant, au Sénégal : la somme prend toute la place des lignes 12 mois et carte
 if(py.lib&&!py.int){const[y0,h,z1,y1,z2,y2]=k=='916'?[1262,304,64,1338,200,1534]:[862,226,50,920,150,1066];blanc(100,y0,880,h);const c=(t,z,y,e,col)=>{const w=large(g,t,z,e),q=Math.min(1,850/w);texte(g,t,540-w*q/2,y-(1-q)*z*.3,z*q,900,e,col)};c('Joxe naa',z1,y1,-.03,'#053D20');c(py.m,z2,y2,-.05,'#C4232B')}
 // le drapeau, le pays et le montant
 if(py.int){const q=INT[k],[x,y,w]=q.f,h=w*.75;if(py.lib){const[y0,hh,y1,z1]=k=='916'?[1434,126,1519,56]:[982,94,1047,46];blanc(100,y0,420,hh);texte(g,'Joxe naa',112,y1,z1,300,-.03,'#4b6656')}g.setTransform(S,0,0,S,0,0);g.save();g.shadowColor='rgba(0,40,18,.24)';g.shadowBlur=26*S;g.shadowOffsetY=12*S;g.fillStyle='#fff';g.beginPath();g.roundRect(x,y,w,h,16);g.fill();g.restore();
  g.save();g.beginPath();g.roundRect(x,y,w,h,16);g.clip();g.drawImage(dr,x,y,w,h);g.restore();g.strokeStyle='rgba(5,61,32,.2)';g.lineWidth=2;g.beginPath();g.roundRect(x-1,y-1,w+2,h+2,17);g.stroke();
  texte(g,py.n,q.n[0],y+h/2+q.n[1]*.35,q.n[1],968-q.n[0],-.03,'#053D20');const zm=Math.min(q.a[1],q.a[1]*(py.lib?(k=='916'?590:640):k=='916'?470:550)/large(g,py.m,q.a[1],-.05));texte(g,py.m,968-large(g,py.m,zm,-.05),q.a[0]+q.a[1]*.96-(q.a[1]-zm)*.45,zm,700,-.05,'#C4232B')}
 g.setTransform(1,0,0,1,0,0)}
let dem=0,tour=Promise.resolve();
const apercu=()=>{if(dem)return;dem=1;requestAnimationFrame(()=>{dem=0;tour=tour.then(()=>{const c=$('cv');c.height=864*F[fmt].h/1080;return dessine(c,fmt,edition?.numero||(dernier==null?0:dernier+1))}).catch(e=>console.error(e))})};
// ---------- détourage dans le navigateur ----------
let moteur;
async function octets(u,maj){const r=await fetch(u);if(!r.ok)throw Error(u);const d=r.body.getReader(),a=[];let n=0;for(;;){const{done,value}=await d.read();if(done)break;a.push(value);n+=value.length;maj(n)}const o=new Uint8Array(n);n=0;for(const x of a)o.set(x,n),n+=x.length;return o}
const prepare=maj=>moteur??=(async()=>{if(!self.ort)throw Error('ort');const v=[0,0],m=i=>n=>{v[i]=n;maj(Math.min(99,Math.round((v[0]+v[1])/179656))+' %')};const[w,o]=await Promise.all([octets('moteur.wasm',m(0)),octets('detourage.onnx',m(1))]);
 ort.env.wasm.numThreads=1;ort.env.wasm.wasmBinary=w.buffer;ort.env.wasm.wasmPaths={mjs:new URL('ort-wasm-simd-threaded.js',location.href).href};return ort.InferenceSession.create(o,{executionProviders:['wasm']})})().catch(e=>{moteur=null;throw e});
async function detoure(src,maj){const s=await prepare(maj);maj('');await new Promise(r=>setTimeout(r,60));
 const w=src.width,h=src.height,k=512/Math.min(w,h),W=Math.min(1024,Math.round(w*k/32)*32),H=Math.min(1024,Math.round(h*k/32)*32),c=nouv(W,H),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0,W,H);
 const d=g.getImageData(0,0,W,H).data,n=W*H,t=new Float32Array(3*n);for(let i=0;i<n;i++)for(let j=0;j<3;j++)t[j*n+i]=d[i*4+j]/127.5-1;
 const r=await s.run({[s.inputNames[0]]:new ort.Tensor('float32',t,[1,3,H,W])}),a=r[s.outputNames[0]].data;
 garde(a,W,H);const m=g.createImageData(W,H);for(let i=0;i<n;i++)m.data[i*4+3]=Math.max(0,Math.min(1,(a[i]-.04)/.92))*255;g.putImageData(m,0,0);
 const o=nouv(w,h),q=o.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,w,h);q.globalCompositeOperation='source-in';q.drawImage(src,0,0);return{c:o,t:tete(a,W,H,w/W)}}
// ne garde que la plus grande silhouette
function garde(a,W,H){const l=new Int32Array(W*H),p=[];let id=0,best=0,bn=0;for(let i=0;i<a.length;i++)if(a[i]>.5&&!l[i]){id++;let n=0;p.push(i);l[i]=id;while(p.length){const j=p.pop(),x=j%W;n++;for(const v of[x?j-1:-1,x<W-1?j+1:-1,j-W,j+W])if(v>=0&&v<a.length&&a[v]>.5&&!l[v]){l[v]=id;p.push(v)}}if(n>bn)bn=n,best=id}
 const ok=new Uint8Array(W*H);for(let i=0;i<a.length;i++)if(l[i]===best&&best){const x=i%W,y=i/W|0;for(let v=Math.max(0,y-6);v<=Math.min(H-1,y+6);v+=3)for(let u=Math.max(0,x-6);u<=Math.min(W-1,x+6);u++)ok[v*W+u]=1;}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!ok[i]&&!(ok[Math.min(H-1,y+1)*W+x]||ok[Math.max(0,y-1)*W+x]))a[i]=0}}
// repère la tête : première hauteur, depuis le haut, égale à sa largeur
function tete(a,W,H,k){let top=-1,mx=0,xs=0,ns=0,droite=false,nb=0;for(let y=0;y<H;y++){let x0=-1,x1=-1;for(let x=0;x<W;x++)if(a[y*W+x]>.5){if(x0<0)x0=x;x1=x;nb++}if(x0<0)continue;if(top<0)top=y;if(x1>W-4)droite=true;if(!ns){mx=Math.max(mx,x1-x0);if(y-top>=.95*mx&&mx>W*.06){let s=0,n=0;for(let v=top+((y-top)*.4|0);v<=y;v++)for(let x=0;x<W;x++)if(a[v*W+x]>.5)s+=x,n++;xs=s/n;ns=1}}}
 return ns&&nb>W*H*.03?{x:xs*k,y:top*k,w:mx*k,droite}:null}
async function choisit(file){if(!file)return;const pm=$('pm');pm.className='n';pm.textContent='Lecture de la photo…';const u=URL.createObjectURL(file);let i;
 try{i=await img(u)}catch{pm.className='err';pm.textContent="Cette photo ne s'ouvre pas ici. Envoyez-la en JPG ou en PNG.";return}finally{setTimeout(()=>URL.revokeObjectURL(u),5000)}
 const r=Math.min(1,1700/Math.max(i.naturalWidth,i.naturalHeight)),c=nouv(Math.round(i.naturalWidth*r),Math.round(i.naturalHeight*r));c.getContext('2d').drawImage(i,0,0,c.width,c.height);
 const moi=ph={src:c,c,w:c.width,h:c.height,net:false,dx:0,dy:0};$('zoom').value=1;$('zb').textContent='Changer';apercu();etat();
 const g=c.getContext('2d');let tr=false;for(const[x,y]of[[2,2],[c.width-3,2]])if(g.getImageData(x,y,1,1).data[3]<20)tr=true;
 try{let d;if(tr){const W=Math.round(c.width/2),H=Math.round(c.height/2),b=nouv(W,H),q=b.getContext('2d');q.drawImage(c,0,0,W,H);const z=q.getImageData(0,0,W,H).data;d={c,t:tete(Float32Array.from({length:W*H},(_,i)=>z[i*4+3]/255),W,H,2)}}
  else d=await detoure(c,s=>{if(ph===moi)pm.textContent=s?'Préparation du détourage : '+s+' (la première fois seulement)':'Détourage de la photo…'});
  if(ph!==moi)return;if(!d.t)throw Error('vide');moi.detour=d.c;moi.c=d.c;moi.t=d.t;moi.net=true;pm.textContent='Photo détourée. Vérifiez les bords dans l’aperçu.';$('det').hidden=tr;$('det').textContent='Garder le fond de la photo'}
 catch(e){console.error(e);if(ph!==moi)return;$('det').hidden=true;pm.textContent="Le détourage n'a pas marché : la photo garde son fond. Une photo de face sur un fond simple marche mieux."}
 apercu();etat()}
// charge l'outil de détourage dès le premier geste, pour gagner du temps
addEventListener('pointerdown',()=>{const p=$('pm'),l=t=>{if(!ph){p.className='n';p.textContent=t}};prepare(s=>l('Préparation du détourage : '+s+' (la première fois seulement)')).then(()=>l('Détourage prêt.')).catch(e=>{console.error(e);l('')})},{once:true});
$('photo').onchange=e=>{choisit(e.target.files[0]);e.target.value=''};
for(const t of['dragover','dragleave','drop'])$('zone').addEventListener(t,e=>{e.preventDefault();$('zone').classList.toggle('on',t=='dragover');if(t=='drop')choisit(e.dataTransfer.files[0])});
$('det').onclick=()=>{ph.net=!ph.net;ph.c=ph.net?ph.detour:ph.src;ph.dx=ph.dy=0;$('zoom').value=1;$('det').textContent=ph.net?'Garder le fond de la photo':'Enlever le fond de la photo';apercu()};
$('zoom').oninput=apercu;$('fmt').onclick=()=>{fmt=fmt=='45'?'916':'45';$('fmt').textContent=fmt=='45'?'Voir en 9:16':'Voir en 4:5';apercu()};
{let p=null;const c=$('cv');c.onpointerdown=e=>{if(!ph)return;p=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(!p||!ph)return;const k=1080/c.clientWidth;ph.dx+=(e.clientX-p[0])*k;ph.dy+=(e.clientY-p[1])*k;p=[e.clientX,e.clientY];apercu()};c.onpointerup=c.onpointercancel=()=>p=null}
// ---------- formulaire ----------
const IND={sn:221,bj:229,bf:226,cm:237,cv:238,cf:236,cg:242,ci:225,ga:241,gm:220,gh:233,gn:224,gw:245,gq:240,lr:231,ly:218,ml:223,ma:212,mr:222,ne:227,ng:234,cd:243,sl:232,za:27,dz:213,ao:244,eg:20,et:251,ke:254,mz:258,rw:250,td:235,tg:228,tn:216,de:49,at:43,be:32,dk:45,es:34,fi:358,fr:33,gr:30,ie:353,it:39,lu:352,no:47,nl:31,pl:48,pt:351,cz:420,ro:40,gb:44,se:46,ch:41,ar:54,br:55,ca:1,us:1};
// numéro complet avec l'indicatif du pays ; '' si vide, null s'il n'est pas bon
const telNet=()=>telX($('tel').value,$('pays').value);
function telX(t,p){t=t.trim();if(!t)return'';const plus=/^(\+|00)/.test(t);t=t.replace(/\D/g,'');if(plus)t=t.replace(/^00/,'');else{const i=String(IND[p]);if(!(t.startsWith(i)&&t.length>=i.length+8)){if(!['it','ci','cg','bj'].includes(p))t=t.replace(/^0/,'');t=i+t}}
 if(t.length<9||t.length>15||(t.startsWith('221')&&t.length!=12))return null;return'+'+t}
const foncNet=()=>{const t=$('fonc').value.trim().replace(/\s+/g,' ');return t.charAt(0).toLocaleUpperCase('fr')+t.slice(1)};
const telMot=()=>{const t=telNet(),m=$('telm');m.className=t===null?'err':'n';m.textContent=t===null?'Vérifiez ce numéro de téléphone.':t?`Sera enregistré : ${t}. Il n'apparaît pas sur le visuel.`:edition?.atel?"Un téléphone est déjà enregistré. Laissez vide pour le garder.":"Gardé dans la liste. Il n'apparaît pas sur le visuel."};
function etat(){const a=net($('prenom').value),b=net($('nom').value),q=cle(a+' '+b);const d=a&&b&&membres.find(m=>m.numero!==edition?.numero&&cle(m.prenom+' '+m.nom)===q);$('dbl').hidden=!d;if(d)$('dbl').textContent=`${d.prenom} ${d.nom} a déjà le ${fn(d.numero)}. Si c'est la même personne, utilisez « Refaire » dans la liste.`;
 $('go').disabled=occupe||!db||dernier==null||!ph||!a||!b||!$('ok1').checked||!$('ok2').checked||telNet()===null||libre()===null;$('sans').hidden=!edition;$('sans').disabled=occupe||!db||!a||!b||telNet()===null||libre()===null;$('go').textContent=occupe?'Création en cours…':edition?'Refaire le visuel '+fn(edition.numero):'Créer le visuel';$('suivN').textContent=dernier==null?'…':fn(dernier+1).slice(3);$('edit').hidden=!edition;if(edition)$('editN').textContent=fn(edition.numero)}
const message=()=>{const p=pays();$('ind').textContent=`(+${IND[p.c]})`;telMot();$('lib').hidden=!p.lib;$('mo1t').textContent='Carte + 12 mois : '+p.norme;{const l=libre(),x=$('somM');x.className=l===null&&$('somme').value?'err':'n';x.textContent=l===null?$('somme').value?'Écrivez seulement des chiffres, sans centimes.':'Écrivez la somme donnée par la personne.':`Sera écrit sur le visuel : ${l}`}
 $('ok1t').textContent=p.lib||p.int&&p.m!='17.000 F'?`J'ai vérifié le paiement : ${p.m} reçus.`:"J'ai vérifié le paiement : 12.000 F + 5.000 F = 17.000 F CFA reçus.";
 $('txt').value="Je suis membre de Touba Ca Kanam pour 2027."+(p.lib&&libre()?' J\'ai donné '+p.m+'.':'')+"\nÀ votre tour : "+(p.norme=='17.000 F'?'12.000 F de contribution annuelle et 5.000 F pour la carte de membre.':p.norme+' pour la contribution annuelle et la carte de membre.')+'\nInfos : '+(p.int?'+221 ':'')+'78 544 33 33\nwww.toubacakanam.org';$('wa').href='https://wa.me/?text='+encodeURIComponent($('txt').value)};
const monD=()=>{const m=norme().m;$('mon').value=['€','$','reais','pesos'].find(x=>m.includes(x))||'F'},regle=l=>{$('mo2').checked=!!l;$('mo1').checked=!l;$('somme').value='';monD();if(l){$('somme').value=l.replace(/[^\d.]/g,'');$('mon').value=l[0]=='$'?'$':l.split(' ')[1]}};
for(const i of['mo1','mo2','somme','mon'])$(i).addEventListener('input',()=>{$('ok1').checked=false;message();etat();apercu()});
$('mo2').addEventListener('change',()=>$('somme').focus());
$('pays').onchange=()=>{monD();$('ok1').checked=false;message();etat();apercu()};
for(const i of['prenom','nom','ok1','ok2'])$(i).addEventListener('input',()=>{etat();apercu()});
$('tel').oninput=()=>{telMot();etat()};
$('sans').onclick=async()=>{const m=$('msg'),a=net($('prenom').value),b=net($('nom').value),n=edition.numero;occupe=true;etat();m.textContent='';try{await api('corriger',{numero:n,prenom:a,nom:b,pays:pays().c,tel:telNet(),fonction:foncNet(),libre:libre()});occupe=false;vide();$('msg').textContent=`C'est enregistré pour ${a} ${b}, ${fn(n)}.`;charger()}catch{occupe=false;m.className='err';m.textContent="L'enregistrement n'est pas passé. Réessayez.";etat()}};
for(const i of['prenom','nom'])$(i).addEventListener('change',()=>{$(i).value=net($(i).value)});
function vide(){edition=null;ph=null;for(const i of['prenom','nom','tel','fonc'])$(i).value='';regle('');$('ok1').checked=$('ok2').checked=false;message();$('zoom').value=1;$('pm').textContent='';$('zb').textContent='Choisir';$('det').hidden=true;$('msg').className='';$('msg').textContent='';apercu();etat()}
$('annul').onclick=vide;$('neuf').onclick=()=>{$('res').hidden=true;vide();scrollTo({top:0})};
// ---------- numéro automatique : donné par le serveur, jamais deux fois ----------
const garde0=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}};
let jeton=garde0('tck_jeton'),qui=garde0('tck_qui')||'',monTel=garde0('tck_tel')||'',attente=null;
async function api(action,d={}){let r,o;try{r=await fetch(self.REGISTRE,{method:'POST',headers:{'content-type':'text/plain;charset=utf-8'},body:JSON.stringify({action,jeton,par:qui,...d})});o=await r.json()}catch{throw{code:'reseau'}}
 if(o.erreur=='session'){jeton=null;garde0('tck_jeton',null);porte('fe')}if(o.erreur)throw{code:o.erreur};return o}
async function numero(prenom,nom){attente??=crypto.randomUUID();const{numero:n}=await api('creer',{prenom,nom,op:attente,pays:pays().c,tel:telNet(),fonction:foncNet(),libre:libre()});attente=null;return n}
const enBlob=async(k,n)=>{const c=nouv(2160,F[k].h*2);await dessine(c,k,n);return new Promise((o,x)=>c.toBlob(b=>b?o(b):x(Error('image')),'image/jpeg',.93))};
$('f').onsubmit=async e=>{e.preventDefault();if($('go').disabled)return;occupe=true;etat();const m=$('msg'),a=net($('prenom').value),b=net($('nom').value);m.className='';m.textContent='';for(const x of['prenom','nom','pays','tel','fonc','mo1','mo2','somme','mon'])$(x).disabled=true;
 try{let n;if(edition){n=edition.numero;if(edition.prenom!==a||edition.nom!==b||edition.pays!==pays().c||(telNet()&&telNet()!==edition.tel)||foncNet()!==edition.fonction||libre()!==edition.libre){await api('corriger',{numero:n,prenom:a,nom:b,pays:pays().c,tel:telNet(),fonction:foncNet(),libre:libre()});edition={numero:n,prenom:a,nom:b,pays:pays().c,tel:telNet(),fonction:foncNet(),libre:libre(),atel:edition.atel||!!telNet()};charger()}}else{n=await numero(a,b);dernier=Math.max(dernier,n);edition={numero:n,prenom:a,nom:b,pays:pays().c,tel:telNet(),atel:!!telNet(),fonction:foncNet(),libre:libre()};charger()}
  for(const k of['45','916']){blobs[k]=await enBlob(k,n);const i=$('i'+k);if(i.src)URL.revokeObjectURL(i.src);i.src=URL.createObjectURL(blobs[k])}
  message();dernierNum=n;blobs.nom=cle(a+' '+b).replace(/[^a-z0-9]+/g,'_');$('resT').textContent=`${a} ${b}, ${fn(n)}`;$('res').hidden=false;$('res').scrollIntoView({behavior:'smooth'});$('res').focus({preventScroll:true})}
 catch(x){console.error(x);m.className='err';m.textContent=({occupe:"Un collaborateur crée un visuel en ce moment. Réessayez dans quelques secondes.",session:"Votre accès a expiré. Entrez de nouveau le code."})[x?.code]||"L'enregistrement n'est pas passé. Vérifiez la connexion et réessayez : le numéro ne sera pas compté deux fois."}
 finally{occupe=false;for(const x of['prenom','nom','pays','tel','fonc','mo1','mo2','somme','mon'])$(x).disabled=false;etat();apercu()}};
const nomF=k=>`TCK_Membre2027_${pad(dernierNum)}_${blobs.nom}_${k=='45'?'4x5':'9x16'}.jpg`;
function telecharge(b,n){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function sauve(k,ok){telecharge(blobs[k],nomF(k));$('dm').textContent=ok}
for(const k of['45','916']){$('d'+k).onclick=()=>sauve(k,'Image enregistrée.');
 // partage direct du téléphone s'il est permis ici, sinon enregistrement puis envoi
 $('p'+k).onclick=async()=>{const f=new File([blobs[k]],nomF(k),{type:'image/jpeg'});try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f],text:$('txt').value});$('dm').textContent='Image partagée.';return}}catch(e){if(e.name=='AbortError'){$('dm').textContent='Partage annulé.';return}}
  await sauve(k,"Image prête. Ouvrez WhatsApp ou Facebook ci-dessous et ajoutez-la.")}}
message();
const lien=()=>$('wa').href='https://wa.me/?text='+encodeURIComponent($('txt').value);lien();$('txt').oninput=lien;
$('cop').onclick=async()=>{try{await navigator.clipboard.writeText($('txt').value);$('cm').textContent='Message copié.'}catch{$('txt').focus();$('txt').select();$('cm').textContent='Le message est sélectionné : copiez-le.'}};
// ---------- registre ----------
async function liste(){const q=cle($('cherche').value),chi=q.replace(/\D/g,''),r=membres.filter(m=>!q||cle(m.prenom+' '+m.nom+' '+(m.fonction||'')).includes(q)||(chi&&(pad(m.numero).includes(chi)||(m.tel||'').includes(chi)))),v=r.slice(0,60);
 $('regT').textContent=membres.length>1?`${membres.length} membres enregistrés`:membres.length?'1 membre enregistré':'Membres enregistrés';$('regM').textContent=!membres.length?'Aucun membre pour le moment. Le premier visuel créé apparaîtra ici.':!r.length?'Aucun résultat.':r.length>60?`Les 60 plus récents sur ${r.length}. Cherchez un nom pour trouver les autres.`:'';
 $('ul').replaceChildren(...v.map(m=>{const l=document.createElement('li'),b=document.createElement('b'),s=document.createElement('span'),p=document.createElement('small'),x=document.createElement('button');b.textContent=fn(m.numero);s.textContent=m.prenom+' '+m.nom;const d=new Date(m.date),par=m.par;p.textContent=(m.fonction?m.fonction+', ':'')+(m.libre?'a donné '+m.libre+', ':'')+(m.pays&&m.pays!='sn'?nomP(m.pays)+', ':'')+(isNaN(d)?'':d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}))+(par?', par '+par:'')+(m.cpar?', corrigé par '+m.cpar:'')+(m.tel?', '+m.tel:m.atel?', téléphone enregistré':'');s.append(p);x.className='s';x.type='button';x.textContent='Refaire';x.onclick=()=>{vide();$('pays').value=m.pays||'sn';edition={numero:m.numero,prenom:m.prenom,nom:m.nom,pays:m.pays||'sn',tel:m.tel||'',atel:m.atel,fonction:m.fonction||'',libre:m.libre||''};regle(m.libre||'');$('tel').value=m.tel||'';$('fonc').value=m.fonction||'';message();$('prenom').value=m.prenom;$('nom').value=m.nom;$('res').hidden=true;$('pm').textContent="Remettez la photo, ou enregistrez sans refaire l'image.";etat();apercu();scrollTo({top:0,behavior:'smooth'})};l.append(b,s,x);return l}))}
$('cherche').oninput=liste;
// la liste complète, à ouvrir dans Excel
$('csv').onclick=async()=>{const q=t=>'"'+String(t??'').replace(/"/g,'""').replace(/^([=+\-@])/,"'$1")+'"',l=[...membres].sort((a,b)=>a.numero-b.numero).map(m=>[pad(m.numero),m.prenom,m.nom,nomP(m.pays||'sn'),m.tel?m.tel.slice(1):m.atel?'enregistré':'',m.fonction||'',m.montant||17000,new Date(m.date).toLocaleDateString('fr-FR'),m.par,m.cpar].map(q).join(';'));
 const d=new Blob(['\ufeffNuméro;Prénom;Nom;Pays;Téléphone;Fonction;Montant;Date;Fait par;Corrigé par\r\n'+l.join('\r\n')],{type:'text/csv'});telecharge(d,'TCK_Membres_2027.csv');$('csvM').textContent='Liste téléchargée.'};
$('fa').onsubmit=async e=>{e.preventDefault();const n=Math.floor(+$('dep').value),a=$('am');if(!(n>dernier&&n<1e6)){a.className='err';a.textContent=`Entrez un numéro à partir de ${dernier+1}.`;return}
 try{await api('avancer',{numero:n});dernier=n-1;a.className='n';a.textContent=`C'est réglé : le prochain membre aura le ${fn(n)}.`;etat();apercu()}catch{a.className='err';a.textContent="Le réglage n'est pas passé. Réessayez dans quelques secondes."}};
// ---------- accès ----------
function porte(f){$('app').hidden=$('suiv').hidden=true;$('porte').hidden=false;$('pa').hidden=!!f;for(const x of['fe','fi','fn'])$(x).hidden=x!=f;$('qui').value=$('qui2').value=$('qui3').value=qui;$('mt').value=$('mt2').value=$('mt3').value=monTel;db=null}
// prénom et nom : au moins deux mots
const nomOk=t=>net(t).split(' ').filter(x=>x.length>1).length>1,NOM='Écrivez votre prénom et votre nom.',verifie=(a,b)=>!nomOk($(a).value)?NOM:!telX($(b).value,'sn')?'Écrivez votre numéro de téléphone.':'',retient=b=>{monTel=telX($(b).value,'sn');garde0('tck_tel',monTel)};let entree=null;
async function charger(){try{const o=await api('liste');membres=o.membres.sort((a,b)=>b.numero-a.numero);dernier=o.dernier;db=1;$('eqL').replaceChildren(...(o.equipe||[]).sort((a,b)=>b.visuels-a.visuels).map(x=>{const l=document.createElement('li'),b=document.createElement('b'),s=document.createElement('span'),p=document.createElement('small');b.textContent=x.visuels+(x.visuels>1?' visuels':' visuel');s.textContent=x.nom;p.textContent=(x.tel?x.tel+', ':'')+(x.acces?x.acces+', ':'')+'dernière activité : '+x.derniere.replace(/^(\d+)-(\d+)-(\d+) /,'$3/$2/$1 à ');s.append(p);l.append(b,s);return l}));$('csv').hidden=!membres.length;$('regM').className='n';liste();etat();apercu()}catch(x){if(x.code!='session'){$('regM').className='err';$('regM').textContent='Le registre ne répond pas. Vérifiez la connexion.'}}}
async function entre(o,nom){if(o.jeton){jeton=o.jeton;garde0('tck_jeton',jeton)}if(nom!=null){qui=net(nom);garde0('tck_qui',qui)}entree=o;if(!nomOk(qui)||!monTel)return porte('fn');$('moiN').textContent=qui;api('present',{tel:monTel}).then(charger).catch(()=>{});$('porte').hidden=true;$('app').hidden=$('suiv').hidden=false;$('adm').hidden=$('eqp').hidden=o.role!='chef';etat();apercu();await charger()}
$('fn').onsubmit=e=>{e.preventDefault();const x=verifie('qui3','mt3');$('nm').textContent=x;if(x)return;retient('mt3');entre(entree,$('qui3').value)};
$('autre').onclick=()=>{qui=monTel='';porte('fn')};
$('fe').onsubmit=async e=>{e.preventDefault();const m=$('em');m.textContent='';const x=verifie('qui','mt');if(x){m.textContent=x;return}retient('mt');try{await entre(await api('entrer',{code:$('code').value}),$('qui').value);$('code').value=''}catch(x){m.textContent=x.code=='refus'?"Ce code n'est pas bon.":x.code=='pause'?'Trop d’essais. Attendez dix minutes.':'La connexion ne passe pas. Réessayez.'}};
$('fi').onsubmit=async e=>{e.preventDefault();const a=$('c1').value,b=$('c2').value,m=$('im');m.textContent='';const x=verifie('qui2','mt2');if(x){m.textContent=x;return}retient('mt2');if(a.length<8||b.length<8){m.textContent='Chaque code doit avoir au moins 8 caractères.';return}if(a===b){m.textContent='Les deux codes doivent être différents.';return}
 try{await entre(await api('installer',{chef:a,equipe:b}),$('qui2').value);$('c1').value=$('c2').value=''}catch(x){if(x.code=='deja')porte('fe');else m.textContent="L'enregistrement n'est pas passé. Réessayez."}};
$('vc').onchange=()=>{for(const x of['c1','c2'])$(x).type=$('vc').checked?'text':'password'};
$('sortir').onclick=()=>{jeton=null;garde0('tck_jeton',null);vide();membres=[];dernier=null;porte('fe')};
setInterval(()=>{if(db&&!document.hidden&&!occupe)charger()},60000);
(async()=>{apercu();try{const o=await api('etat');o.role?entre(o):porte(o.pret?'fe':'fi')}catch(x){$('pa').className='err';$('pa').textContent=x.code=='serveur'?'Le registre a un problème sur le serveur. Prévenez la personne qui gère le site.':'La page ne répond pas. Vérifiez la connexion, puis rechargez.'}})();
}
