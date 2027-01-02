/* общие знания помощника — те же, что в приложении «АвтоЭлектрик PRO»; собирает tools/pomoshnik_obshij.py, руками не править */
window.PBOT_OB=function(H){
'use strict';
var EAP=false,openers=[],log=H.log;
function el(cls,txt){var d=document.createElement('div');d.className=cls;if(txt!=null)d.textContent=txt;return d;}
var addUser=H.user,addBot=H.bot,toBottom=H.down;
function neponZap(t){H.zap(t);}
function waBtn(t,title){H.wa(t,title,RSI&&RSI.itog(t,title));}
function marsh(t,title,id){H.marsh(t,title,id,RSI&&RSI.itog(t,title));}
function lesBtn(){} function linkBtn(){} function telBtn(){} function rxReply(){}
function safeMatch(){return null;} function findCode(){return null;} function findSpn(){return null;} function preMatch(){return null;} function rxMatch(){return null;} function match(){return null;}
/* последнее перед «не понял»: вольты без слов («12.3», «14,2 вольт»), рывки, срок свечей. Нормы — те же, что в приложении */
function dop(t){var n=norm(t),m,v,a;
  if(t.length<45&&(m=/(?:^|[^0-9.,:])(1[0-6])(?:\s?[.,]\s?(\d)\d?|\s+и\s+(\d)(?!\d))?\s*(в(?![а-яё])|вольт[а-я]*|v(?![a-z]))?(?![0-9:])/i.exec(t))&&(m[4]||/клемм|напряж|мультиметр|тестер/.test(n)||(m[2]!=null&&/^[^а-яa-z]*$/i.test(t)))){
    v=parseFloat(m[1]+'.'+(m[2]||m[3]||'0'));a=String(v).replace('.',',')+' В. Важно, когда мерили.\n\n• Мотор заглушён: '+(v>12.95?'многовато, обычно так сразу после поездки или зарядки. Подождите пару часов и померьте снова: норма 12,6–12,9 В.':v>=12.6?'аккумулятор заряжен, норма 12,6–12,9 В.':v>=12.2?'аккумулятор подсел, норма 12,6–12,9 В. Зарядите зарядным устройством.':'аккумулятор сильно разряжен, норма 12,6–12,9 В. Зарядите зарядным устройством и проверьте, не уходит ли ток на стоянке.')+
      '\n• Мотор работает: '+(v>15?'это перезаряд: аккумулятор кипит, лампы и блоки могут сгореть. Долго так не ездите, проверяйте регулятор генератора.':v>14.8?'выше нормы 13,5–14,8 В: проверяйте регулятор генератора.':v>=13.5?'зарядка в норме, должно быть 13,5–14,8 В.':v>=13?'маловато, норма 13,5–14,8 В. Включите фары и печку: падает дальше — осмотрите ремень генератора и клеммы.':'генератор не заряжает, норма 13,5–14,8 В. Осмотрите ремень, разъём генератора и клеммы.')+'\n\nНапишите, что с машиной и после чего началось.';return {a:a,t:'напряжение '+String(v).replace('.',',')+' В'};}
  if(/свеч/.test(n)&&!/накал/.test(n)&&/(когда|через сколько|как часто|срок|пробег|сколько (ходят|служат|километр))/.test(n))return {t:'срок замены свечей',a:'Обычные свечи меняют каждые 30–40 тыс. км, иридиевые и платиновые — 60–100 тыс., на газу примерно на четверть раньше. Точный срок для вашего мотора — в инструкции к машине.\n\nРаньше срока меняют, если мотор троит, дёргается на разгоне, а свечи мокрые или в нагаре.'};
  if(/(^|[^а-я])(под)?дерг|рывк/.test(n)&&!/руч|ремень|трос/.test(n))return {t:'машина дёргается',a:'Дёргается чаще всего из-за пропусков зажигания, реже насос не даёт давления топлива.\n\nЧто проверить самому:\n• Вспомните, давно ли меняли свечи и топливный фильтр.\n• Осмотрите гофру после воздушного фильтра: трещина даёт подсос воздуха.\n• Горит Check — считайте код сканером и напишите его сюда.\n• Дёргается только при переключениях — смотрят коробку.\n\nCheck мигает — сразу сбросьте газ: от пропусков плавится катализатор.'};
  return null;}
function NZ(t){var d=/[әғқңөұүһі]/i.test(t)||!/[а-я0-9]/i.test(t)?null:dop(t);if(d){addBot(d.a);log.lastChild.yz=1;marsh(t,d.t,'');return;}H.net(t);}
function bmwScan(){return {doubt:[],ok:[]};}
function codeReply(){} function udsCode(){return Promise.resolve(null);} function bmwReply(){}
(function(){var s=document.createElement('style');s.textContent='.pbot-ps{align-self:stretch;margin:2px 0 4px}.pbot-ps-q{font-size:13px;color:var(--tx2,var(--mut,#9aa3ad));margin:0 0 6px}';document.head.appendChild(s);})();
  function norm(s){return (s||'').toLowerCase().replace(/ё/g,'е').replace(/\s+/g,' ').trim()
    .replace(/топливн[а-я]* рейк([а-я]*)|рейк([а-я]*) топливн[а-я]*/g,function(m,a,b){a=a||b||'';return 'рамп'+(a==='и'?'ы':a);})
    .replace(/^(?=.*рамп)(?=.*(теч|протек|подтек|капа|сочит)).*$/,'$& течет топливо');}   /* «топливная рейка» = «рампа» (Олег 26.12.2026): с рулевой рейкой не путать */
  var ZN=[];
  function znMatch(t,last){var n=norm(t);for(var i=0;i<ZN.length;i++){if(!ZN[i].last===!last&&ZN[i].re.test(n))return ZN[i];}return null;}
  function znGo(z,t){if(YZ&&YZ.zhdi('R_z_'+z.id,function(){znGo(z,t);}))return;if(z.g&&AKV&&!z.partner){akLoad().then(function(){if(AK&&AK.n[z.g]&&AK.n[z.g].q!==z.a[0])znReply(z,t);else akGo(z.g,t,function(){znReply(z,t);});});}else znReply(z,t);}
  function znReply(z,t){if(RSI){if(RSI.vhod('R_z_'+z.id,t))return;z=RSI.fil(z,'R_z_'+z.id);}znOut(z,t);psRow(z.i,t);pohAlt('R_z_'+z.id,t);}   /* строка «после чего» сама встаёт над кнопкой WhatsApp */
  function znOut(z,t){for(var i=0;i<z.a.length;i++)addBot(z.a[i]);if(EAP){if(z.pro)addBot(z.pro);if(z.tel)telBtn(z.tel[0],z.tel[1]);if(z.l)linkBtn(z.l[0],z.l[1]);if(z.sl)linkBtn('📰 '+z.sl[0],z.sl[1]);}if(z.les){addBot('📚 Есть урок по этой теме:');linkBtn('«'+z.les[0]+'»',z.les[1]);}else lesBtn(z.u);if(z.o&&z.o.length){addBot(z.oh);akChips(z.o,t);}marsh(t,z.t,'R_z_'+z.id);}
  var AKV='e183fbae', AK=null, AKP=null, AKC={};
  function akLoad(){
    if(!AKV)return Promise.resolve(null);
    if(AKP)return AKP;
    AKP=fetch('/assets/znaniya/pravila.json?v='+AKV).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){
      var rs=[];for(var i=0;i<d.r.length;i++){try{rs.push({re:new RegExp(d.r[i][0],d.r[i][1]),id:d.r[i][2],p:d.r[i][3],k:d.r[i][4],tr:d.r[i][5]});}catch(e){}}
      var zs=d.z||[];for(var k=0;k<zs.length;k++){try{var ze=zs[k][1];ze.re=new RegExp(zs[k][0]);ZN.push(ze);}catch(e){}}
      var xs=[],dx=d.x||[];for(var q=0;q<dx.length;q++){try{xs.push({re:new RegExp(dx[q][0],dx[q][1]),id:dx[q][2],p:dx[q][3],tr:1});}catch(e){}}
      AK={r:rs,n:d.n||{},x:xs};psInit(d.ps);return AK;
    }).catch(function(){AKP=null;return null;});
    return AKP;
  }
  for(var ao=0;ao<openers.length;ao++)openers[ao].addEventListener('click',function(){akLoad().then(function(){pohLoad('');});});
  var POHV='e183fbae',PQ=null,PJ={},PALT=null,LASTID='',LANGS={},PQT='',PQN='';
  function pohJson(l){
    return PJ[l]=PJ[l]||fetch('/assets/znaniya/poh_'+l+'.json?v='+POHV).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){PBOT_POH.load(d,l);PBOT_POH.warm(l);return 1;}).catch(function(){PJ[l]=null;return 0;});
  }
  function pohLoad(t){
    if(!POHV)return Promise.resolve(0);
    if(!PQ)PQ=new Promise(function(ok){var s=document.createElement('script');s.src='/assets/znaniya/poh.js?v='+POHV;s.onload=function(){ok(1);};s.onerror=function(){PQ=null;ok(0);};document.head.appendChild(s);});
    var all=PQ.then(function(k){if(!k||!window.PBOT_POH)return 0;return pohJson('ru').then(function(x){var l=x&&PBOT_POH.lang(t);return l?pohJson(l):x;});});
    return Promise.race([all,new Promise(function(ok){setTimeout(function(){ok(0);},4000);})]);
  }
  function znById(id){for(var i=0;i<ZN.length;i++)if('R_z_'+ZN[i].id===id)return ZN[i];return null;}
  function akAny(id,t,fb){var z=/^R_z_/.test(id)&&znById(id);if(z)znGo(z,t);else akGo(id,t,fb);}
  function pohAlt(id,t){
    LASTID=id;var p=PALT,seen={},all=log.children,k=all.length;if(!p||p.id!==id)return;PALT=null;
    while(k--&&!/pbot-u/.test(all[k].className))[].forEach.call(all[k].querySelectorAll('.pbot-chip'),function(b){seen[b.textContent]=1;});   /* такая кнопка уже есть под ответом */
    var o=p.alt.map(function(x){return [PBOT_POH.name(x),x];}).filter(function(x){return x[0]&&!seen[x[0]];});if(!o.length)return;
    var r=el('pbot-ps'),b=el('pbot-chips'),d=log.lastChild;r.appendChild(el('pbot-ps-q','Не то? Может быть, это:'));r.appendChild(b);pohBtns(b,o,t);
    if(d&&d.className==='pbot-wa')log.insertBefore(r,d);else log.appendChild(r);toBottom();
  }
  function pohBtns(w,o,t){o.forEach(function(x){var b=document.createElement('button');b.type='button';b.className='pbot-chip';b.textContent=x[0];
    b.addEventListener('click',function(){addUser(x[0]);setTimeout(function(){akAny(x[1],t+' → '+x[0]);},220);});w.appendChild(b);});}
  function pohCtx(n){
    if(LASTID==='light1'&&AK&&AK.n.light_ok&&/^(да|нет|ну)?[\s,]*(все|всё|лампы|они|фары)?\s*(лампы|фары)?\s*(гор[ия]т|работа[ею]т|свет[ия]т)[\s.!]*$/.test(n))return 'light_ok';
    if(!/^(fan1|fan2|fan_which|R_overheat|R_z_u_heat_up|R_z_fan_deep|R_fan_(fuse|sensor|cold))$/.test(LASTID)||/печк|салон|обдув|бардачк|не\s*завод/.test(n)||!znById('R_z_fan_deep'))return '';
    return /^(?!.*(сгорел|не\s*(цел|работа[а-я]*\s*(реле|пр)|щелка)))(?=.*(пр[еи]д[ао]?хр[ао]н|реле))(?=.*(цел|рабоч|работа|исправ|норм|провер|помен|замен|в\s*порядк))/.test(n)||/вентилятор/.test(n)&&/(перв|1|мал|тих|низк)[а-я]*\s*скорост/.test(n)?'R_z_fan_deep':'';
  }
  function pohGo(t,id,own){   /* id — что нашли правила; '' — ничего */
    if(!window.PBOT_POH)return false;
    var p=PBOT_POH.find(t,id,own,!!LASTID&&t.trim().split(/\s+/).length<4);if(!p)return false;
    pohLang(t);
    if(p.go){PALT=p.alt&&p.alt.length?{id:p.go,alt:p.alt}:null;if(!psTry(t,p.go))akAny(p.go,t,function(){NZ(t);});return true;}
    var o=p.ids.map(function(x){return [PBOT_POH.name(x),x];}).filter(function(x){return x[0];});if(!o.length)return false;
    addBot('Похоже на что-то из этого? Выберите. Не то — опишите другими словами: что происходит и после чего началось.');
    var w=el('pbot-chips');pohBtns(w,o,t);log.appendChild(w);waBtn(t,null);if(!p.weak)neponZap(t);return true;
  }
  function pohDuo(t){
    if(!POHV||!PQT||!window.PBOT_POH||t.length>70)return false;
    var q=PQT+' '+t,z=znMatch(q),a=akMatch(q),y=akIntl(q),id=y?y.id:a&&a.tr&&(!z||a.k<z.k)?a.id:z?(z.g||'R_z_'+z.id):a?a.id:'',p=PBOT_POH.find(q,id,0,true);
    if(p&&p.go)id=p.go;if(!id||id===LASTID)return false;
    PQT=q;akAny(id,t);return true;
  }
  var NAB=0,YZV='e183fbae',YZ=null,YZP=null,YZE=/(^|[^a-z])(the|my|an?|is|are|was|its?|i|you|not?|won.?t|doesn.?t|don.?t|can.?t|isn.?t|keeps?|when|after|while|how|why|what|where|with|and|but|to|on|in|at|of|for|from|does|has|have|need|car|truck|battery|dead|lights?|starts?|stalls?|noise|smell|smoke|leak|broken|working|change|fix|rough|idle|limp|theft|protection|dying|drain|jump|heater|windows?|doors?|coolant|transmission|alternator|brakes?|overheat[a-z]*|misfir[a-z]*|shak[a-z]*|vibrat[a-z]*|steering|heavy|warranty|prices?|blows?|voltage|volts|hours|mechanic|assistance|inspection|gearbox|clutch|slip[a-z]*|warm|hot|cold|weak)(?![a-z])/;
  function yz(t){
    var n=norm(t),l=window.PBOT_POH&&PBOT_POH.lang(t)||(/[әғқңөұүһі]/.test(n)?'kk':!/[а-я]/.test(n)&&YZE.test(n)?'en':'');
    if(l==='en'&&!(/[a-z]{2,}[^a-z]+[a-z]{2,}/.test(n)&&YZE.test(n))&&!/^en/i.test(navigator.language||''))l='';
    if(YZ)return YZ.yaz(l,t,NAB);if(!l||!YZV)return Promise.resolve();
    if(!YZP)YZP=new Promise(function(ok){var s=document.createElement('script');s.src='/assets/znaniya/yaz.js?v='+YZV;s.onload=function(){try{YZ=PBOT_YAZ(log,YZV);}catch(e){}ok();};s.onerror=function(){YZP=null;ok();};document.head.appendChild(s);});
    return Promise.race([YZP.then(function(){return YZ&&YZ.yaz(l,t,NAB);}),new Promise(function(ok){setTimeout(ok,4000);})]);
  }
  function pohLang(){}   /* язык ответа выбирает yz() в начале respond() */
  function akIntl(t){   /* вопрос латиницей или по-казахски — свои правила */
    var n=norm(t),i;if(!AK||!AK.x||/[а-я]/.test(n)&&!(window.PBOT_POH&&PBOT_POH.lang(t)==='kk'))return null;
    for(i=0;i<AK.x.length;i++)if(AK.x[i].re.test(n))return AK.x[i];return null;
  }
  function akMatch(t){if(!AK)return null;var n=norm(t);for(var i=0;i<AK.r.length;i++){if(AK.r[i].re.test(n))return AK.r[i];}return null;}
  var AKF={};
  function akK(id){var x=0,i,f;for(i=0;i<id.length;i++)x=(x*31+id.charCodeAt(i))%9973;f=x%32;
    AKF[f]=AKF[f]||fetch('/assets/znaniya/k/'+f+'.json?v='+AKV).then(function(r){if(!r.ok)throw 0;return r.json();}).catch(function(e){AKF[f]=null;throw e;});
    return AKF[f].then(function(d){if(!d[id])throw 0;AKC[id]=d[id];return d[id];});}
  function akCard(id){
    if(AKC[id])return Promise.resolve(AKC[id]);
    return akK(id);
  }
  function fuelQ(norm){
    return [[/не\s*(знаю|уверен|замечал|обращал|смотрел|помню)|(^|\s)нет\s*стрелк|стрелки\s*нет|как\s*(это\s*)?(проверить|узнать|понять)|not\s*sure|don\s*t\s*know|no\s*(idea|gauge)|how\s*(do|can|to)|білмей|қалай/, 'R_z_fuel_check'],
      [/^(?!.*(не\s*(долго|пада)|недолго|кип|перегр|красн|overheat|boil|қайна|қызып\s*кет))(?=.*((^|\s)(долг[оаи]|дольше|плохо|медлен[а-я]*|слабо|еле|едва)(\s|$)|не\s*(про|на)?гре|холодн|чуть\s*тепл|полчаса|[3-6]0\s*мин|мин[а-я]*\s*[3-6]0|пада|опуска|^нет$|slow|long|forever|barely|cold|drop|never|half\s*an\s*hour|ұзақ|узак|баяу|әрең|нашар|суық|қызбай|түс|^жоқ$|^no$))/, 'R_z_fuel_cold'],
      [/^(?!.*(не\s*(завод|крут|едет|тян|работа)|глох|троит|дым|запах|start|stall|smok|smell|от\s*алмай|сөн|түтін|иіс))(?=.*(после|помен|замен|менял|ремонт|чинил|after|since|repla|repair|ауыстыр|жөнде|кейін))/, 'R_z_fuel_after'],
      [/^(?!.*(ненорм|не\s*норм|кип|перегр|красн|overheat|boil))(?=.*(норм|хорошо|быстро|обычно|в\s*порядке|не\s*долго|недолго|^да$|^(за\s*)?(5|7|8|10|15)\s*мин|fine|normal|quick|fast|^yes$|^ok$|дұрыс|жақсы|тез|^иә$))/, norm]];
  }
  var AKQ='';   /* вопрос о прогреве, на который ждём ответ */
  function akAns(t){var id=AKQ;AKQ='';if(!id||!AK||!AK.n[id]||PRICE.test(norm(t)))return '';
    var n=norm(t).replace(/[^a-zа-яәғқңөұүһі0-9]+/g,' ').trim(),o=AK.n[id].o,h,i,j;if(n.length>60)return '';
    h=fuelQ(o[1][1]);for(i=0;i<h.length;i++)if(h[i][0].test(n))for(j=0;j<o.length;j++)if(o[j][1]===h[i][1])return h[i][1];return '';}
  function akGo(id,t,fb){
    if(RSI){id=RSI.uzel(id);if(RSI.vhod(id,t))return;}
    if(YZ&&YZ.zhdi(id,function(){akGo(id,t,fb);}))return;
    AKQ=/^fuel_q/.test(id)?id:'';
    if(AK&&AK.n[id]){addBot(AK.n[id].q);akChips(AK.n[id].o,t);psRow(id,t);pohAlt(id,t);return;}
    akCard(id).then(function(c){akShow(c,t,id);}).catch(function(){if(fb)fb();else{NZ(t);}});
  }
  var SCH=/(^|[^a-z])elm\s*-?\s*(327)?(?![a-z])|(^|[^а-я])(елм|элм|эльм)(?![а-я]{2})|(^|[^а-я])(есть|имеется|купил[аи]?|взял[аи]?|заказал[аи]?|подключил[аи]?|свой|своим)\s[^.!?]{0,25}(сканер|адаптер[а-я]*\s*(obd|обд)|(obd|обд)[\s-]*(2|ii)?[\s-]*адаптер|диагностическ[а-я]*\s*(прибор|адаптер)|autel|launch|лаунч|автел)/,SCN=/(нет|без|не\s*имею)\s*(у\s*меня\s*)?(никакого\s*)?(сканер|адаптер|elm|елм|элм)/,HSC=0;
  function scNote(id,t){var n=norm(t);if(SCH.test(n)&&!SCN.test(n))HSC=1;if(HSC&&!/^R_(scan|check|obd|gas_smell|burn|lang_none)$/.test(id||''))addBot('🔎 Раз есть сканер — проверьте сами: прочитайте и запишите ошибки → сбросьте → проверьте ещё раз → сравните параметры двигателя с эталоном. Код вернулся после сброса — начинайте с него.');}
  function akShow(c,t,id){
    if(RSI)c=RSI.fil(c,id);
    addBot((c.t?c.t+'\n\n':'')+c.lead);
    if(c.warn)addBot('⚠️ '+c.warn);
    var st=(c.steps||[]).slice();
    if(c.truck)for(var i=0;i<c.truck.length;i++)st.push('Грузовик: '+c.truck[i].charAt(0).toLowerCase()+c.truck[i].slice(1));
    if(st.length)addBot((c.sh||'Что сделать')+':\n• '+st.join('\n• '));
    if(c.fuses)addBot('Какой предохранитель проверить:\n• '+c.fuses.join('\n• ')+'\nТочное место — на схеме внутри крышки блока. Ставьте только такой же номинал.');
    scNote(id,t);
    if(c.tip)for(var j=0;j<c.tip.length;j++)addBot('💡 Совет автоэлектрика: '+c.tip[j]);
    if(EAP&&id==='R_buy')linkBtn('📱 Проверка по шагам в приложении','https://help.avtoelektrik-pro.kz/#sprosi=%D0%BF%D1%80%D0%BE%D0%B2%D0%B5%D1%80%D0%BA%D0%B0%20%D0%BC%D0%B0%D1%88%D0%B8%D0%BD%D1%8B%20%D0%BF%D0%B5%D1%80%D0%B5%D0%B4%20%D0%BF%D0%BE%D0%BA%D1%83%D0%BF%D0%BA%D0%BE%D0%B9');
    if(EAP){if(c.pro)addBot(c.pro);if(c.l)linkBtn(c.l[0],c.l[1]);}
    if(c.les){addBot('📚 Есть урок по этой теме:');linkBtn('«'+c.les[0]+'»',c.les[1]);}
    if(PS&&PS.to===id&&PS.from&&PS.from!==' ')c={o:(c.o||[]).concat([['Не помогло — дальше по порядку',PS.from]]),oh:c.oh,t:c.t};
    if(c.o&&c.o.length){addBot(c.oh||'Не помогло или не то — выберите, что подходит:');akChips(c.o,t);}
    psRow(id,t);
    marsh(t,c.t,id);
    pohAlt(id,t);
  }
  function akChips(o,t){
    var wrap=el('pbot-chips');
    o.forEach(function(x){var b=document.createElement('button');b.type='button';b.className='pbot-chip';b.textContent=x[0];
      b.addEventListener('click',function(){addUser(x[0]);setTimeout(function(){if(!(RZI&&RZI.btn(x,o,t)))akGo(x[1],t+' → '+x[0]);},220);});wrap.appendChild(b);});
    log.appendChild(wrap);toBottom();
  }
  var PSD=null,PSG={},PS=null,PSB=null,PSX=/мотоцикл|скутер|мопед|квадроцикл|(^|[^а-я])(лодк|лодоч|катер)|электромоб|электрокар|(^|[^a-z])(tesla|zeekr)|(^|[^а-я])тесл/;
  function psInit(d){PSD=d||null;if(PSD)for(var g in PSD.g)PSD.g[g].split(' ').forEach(function(i){PSG[i]=g;});}
  function psMem(id,t){var g=PSD&&PSD.mem[id];if(g&&!PSX.test(norm(t)))PS={t:t,c:t,g:g,id:id};}   /* строки нет, а беду помним */
  function psN(t){return norm(t).replace(/[^a-zа-яәғқңөұүһі0-9]+/g,' ').trim();}
  function psT(s,t){return new RegExp(s).test(t);}
  function psE(k){for(var i=0;i<PSD.ev.length;i++)if(PSD.ev[i][0]===k)return PSD.ev[i];}
  function psEv(t,g,any,wait){   /* any — событие внутри жалобы, wait — строка на экране: хватит одного слова */
    var s=psN(t),i,k,e,did,aft,sel;if(!PSD||!s)return '';
    if(any?/(^| )(сколько|почем|запис[а-я]*|до|перед) |цен[аыу]|стоимост/.test(s):s.length>70||psT(PSD.no,s))return '';
    did=psT(PSD.vb,s);aft=psT(PSD.af,s);sel=psT(PSD.sel,s);
    for(i=0;i<PSD.ord.length;i++){k=PSD.ord[i];e=psE(k);
      if(!psT(e[3],s)||(k==='batt'&&sel&&!did&&(g==='start'||g==='bat')))continue;
      if(aft||did||(sel&&k==='batt'))return k;
      if(!any&&wait&&psT('^((да|ну|наверно|наверное|вроде|кажется|может|скорее всего) )*('+e[4]+')( (был|была|было|вчера|недавно|сегодня|наверно|наверное|да))*$',s))return k;}
    return '';
  }
  function psOff(){if(PSB&&PSB.parentNode)PSB.parentNode.removeChild(PSB);PSB=null;}
  function psRow(id,t,g){
    g=g||PSG[id];if(!g)psMem(id,t);if(!PSD||!g||PSX.test(norm(t)))return;
    if(!PS||t.indexOf(PS.t)!==0)PS={t:t};
    if(PS.k)return;
    var r=/^R_/.test(id||'R_')?'r':'n',b,d;PS.g=g;PS.id=id;PS.c=t;if(PS[r])return;PS[r]=1;
    psOff();PSB=el('pbot-ps');b=el('pbot-chips');PSB.appendChild(el('pbot-ps-q',PSD.q));PSB.appendChild(b);
    PSD.ev.forEach(function(e){var x=document.createElement('button');x.type='button';x.className='pbot-chip';x.textContent=e[1];
      x.addEventListener('click',function(){addUser(e[2]);setTimeout(function(){psGo(e[0],'');},220);});b.appendChild(x);});
    d=log.lastChild;if(d&&d.className==='pbot-wa')log.insertBefore(PSB,d);else log.appendChild(PSB);toBottom();
  }
  function psGo(k,said,from){PS.k=k;psOff();PS.to=PSD.go[PS.g][k];PS.from=from||(PS.id&&AK&&AK.n[PS.id]?PS.id:'');akGo(PS.to,PS.c+(from?'':' → '+(said||psE(k)[2])),null);}
  function psSaid(t){   /* «после мойки» в ответ на строку, а не новая беда */
    if(!PS||!PS.g||!PSD)return false;
    var k=psEv(t,PS.g,false,!!PSB),z;
    if(!k){if(!PSB||!psT(PSD.sam,psN(t)))return false;PS.k='sam';psOff();addBot('Понял, само по себе. Тогда идите по порядку выше.');return true;}
    if(k==='rem'){z=znMatch(PSD.fr[PS.g]+' '+t);if(z&&z.i&&psT(PSD.own,z.i)){PS.k=k;psOff();znGo(z,PS.c+' → '+t);return true;}}
    psGo(k,t);return true;
  }
  function psTry(t,id,g){   /* «после мойки горит чек»: событие уже в жалобе — сразу ответ для этого случая */
    g=g||PSG[id];var k=PSD&&g&&!PSX.test(norm(t))?psEv(t,g,true):'';if(!k)return false;
    PS={t:t,c:t,g:g};psGo(k,'',id||' ');return true;
  }
  function psCut(t){var n=psN(t),c=n.replace(new RegExp(PSD.cut),' ').trim();return c!==n&&c.length>4?c:'';}
  var PRICE=/(сколько\s*(стоит|будет|возьм|берет|берете)|(^|[^а-я])цен[аыуе]?(?![а-я])|стоимост|почем(?!у)|прайс|выезд|приед|вызвать)/;
  
  var HEXQ=false;
  var RZV='e183fbae',RZP=null,RZI=null,RSI=null,RZD=0,pohAlt0=pohAlt;   /* RSI — «помощник спрашивает, как Олег» (26.12.2026): tools/pomoshnik_ras.js, вопросы и выводы — RAS в tools/znanie_dialog.py */
  function rzLoad(){
    if(!RZV)return Promise.resolve(null);
    if(!RZP)RZP=new Promise(function(ok){var s=document.createElement('script');s.src='/assets/znaniya/rz.js?v='+RZV;s.onload=function(){try{RZI=PBOT_RZ({norm:norm,safe:safeMatch,zn:znMatch,y:akIntl,e:akMatch,rx:rxMatch,
      ctx:pohCtx,price:PRICE,ak:function(){return AK;},last:function(){return LASTID;},pst:function(){return PSD;},go:akAny,ps:psTry,lang:pohLang,bot:addBot,user:addUser,el:el,log:log,down:toBottom,rxr:rxReply});}catch(e){}
      try{RSI=PBOT_RAS({D:RZI.D,ak:function(){return AK;},pst:function(){return PSD;},menu:function(){return !!(AK&&AK.n[LASTID]);},net:function(t){return PSX.test(norm(t));},ev:psEv,psg:function(i){return PSG[i]||'';},psk:function(t){PS={t:t,k:'ras'};},
        psgo:function(k,g,t,id){PS={t:t,c:t,g:g,id:id};psGo(k,'',id);},rx:rxMatch,rxr:rxReply,rest:function(t){rest(t,match(t));},pre:preMatch,go:akAny,bot:addBot,user:addUser,wa:waBtn,el:el,log:log,down:toBottom});}catch(e){}ok(RZI);};
      s.onerror=function(){RZP=null;ok(null);};document.head.appendChild(s);});
    return Promise.race([RZP,new Promise(function(ok){setTimeout(function(){ok(null);},4000);})]);
  }
  if(RZV){for(var ro=0;ro<openers.length;ro++)openers[ro].addEventListener('click',rzLoad);pohAlt=function(id,t){pohAlt0(id,t);if(RZI)RZI.est();};}
  function rzAsk(t){Promise.all([rzLoad(),akLoad().then(function(){return pohLoad(t);}).then(function(){return yz(t);})]).then(function(a){var ok=0;try{ok=a[0]&&a[0].say(t);}catch(e){}if(!ok){RZD=1;PQN=PQT;respond(t);RZD=0;}});}
  function respond(t){
    if(/Своими словами: «/.test(t)&&!/Вопросов в разговоре/.test(t))t=t.replace(/\s*Помощник подсказал:[\s\S]*$/,'')||t;   /* прислали нашу же сводку: разбираем слова водителя, а не прошлый совет (26.12) */
    var aq=akAns(t),sf=safeMatch(t);yz(t);
    if(sf){PS=null;psOff();if(RSI)RSI.stop();rxReply(sf,t);return;}
    if(RSI)RSI.mem(t);if(!RZD&&RSI&&RSI.say(t))return;
    if(psSaid(t))return;
    PS=null;psOff();PALT=null;PQT=PQN;PQN=t;
    var code=findCode(t);
    if(code){codeReply(code,t);return;}
    var spn=findSpn(t);
    if(spn){udsCode(spn).then(function(c){if(c)codeReply(c,t);else codeReply('SPN '+spn,t,'spn-'+spn);});return;}
    var bx=bmwScan(t);HEXQ=bx.doubt.length>0&&!bx.ok.length;
    if(bx.ok.length){bmwReply(bx.ok,t,bx.pos);return;}
    var pr=preMatch(t);
    if(pr){rxReply(pr,t);return;}
    if(RZV&&!RZD&&!aq){rzAsk(t);return;}
    if(aq){akGo(aq,t);return;}
    akLoad().then(function(){return pohLoad(t);}).then(function(){   /* на эталоне темы знания приходят вместе с общей базой; у клонов — уже в app.js */
      var u=window.PBOT_POH?PBOT_POH.ruText(t):t;if(u!==t&&akIntl(t))u=t;if(u!==t&&!LANGS.ru){LANGS.ru=1;}
      var z=znMatch(u),y=akIntl(u),g=z?null:akMatch(u),x=pohCtx(norm(u)),e=akMatch(u);
      if(x){akAny(x,t);return;}
      if(y&&!(z&&(!/[а-я]/.test(u)||/\d{4}/.test(u)))){if(!pohGo(u,y.id,1)){pohLang(t);if(!psTry(t,y.id))akAny(y.id,t);}return;}
      if(e&&e.tr&&(!z||e.k<z.k)){if(!pohGo(u,e.id,e.tr)&&!psTry(t,e.id))akAny(e.id,t);return;}
      if(z){if(!pohGo(u,z.g||'R_z_'+z.id,z.tr)&&!psTry(t,z.i))znGo(z,t);return;}
      t=u;
      var r=rxMatch(t);
      if(r){if(!psTry(t,'',r.pg))rxReply(r,t);return;}
      var m=match(t);
      if(m&&PRICE.test(norm(t))&&/цена/.test(m.t)){addBot(m.a);if(EAP)linkBtn('🔧 Компьютерная диагностика','/kompyuternaya-diagnostika-avto-v-almaty');waBtn(t,m.t);return;}
      var a=akMatch(t),c=PSD&&(!a||a.id===PSD.how)?psCut(t):'';
      if(c&&(c=akMatch(c))&&psTry(t,c.id))return;
      if(!a&&m&&/цена/.test(m.t)){rest(t,m);return;}
      if(!/оплат|рассрочк|(^|[^а-я])плат(а|ить|ите)(?![а-я])/.test(norm(t))&&pohGo(t,a?a.id:'',0))return;
      if(a){if(!psTry(t,a.id))akGo(a.id,t,function(){rest(t,m);});return;}
      rest(t,m);
    });
  }
  function rest(t,m){
    var zl=m?null:znMatch(t,true);
    if(zl){znGo(zl,t);}
    else if(m){if(RSI&&RSI.vhod('t:'+m.t,t))return;addBot(m.a);lesBtn(m.u);psRow('',t,m.pg);waBtn(t,m.t);}
    else if(HEXQ){HEXQ=false;addBot('Это код ошибки со сканера? Какой блок и что написано рядом с ним? Пришлите текст расшифровки целиком — Launch пишет её по-русски, — тогда разберу.');waBtn(t,null);}
    else if(LASTID==='R_z_buy_choose'&&/\d/.test(t)){addBot('Записал. По году и пробегу не скажу, хороша ли именно эта машина: это покажут холодный пуск, коробка и сканирование всех блоков. Дальше — проверка по шагам, прямо у машины.');akAny('R_buy',t);}   /* выбирают машину (25.12): год и пробег — ответ на нашу просьбу, а не поломка */
    else if(!pohDuo(t)){NZ(t);}
  }
  function kluchBat(t){var z=znMatch(t),y=akIntl(t),e=akMatch(t);return [z&&(z.g||'R_z_'+z.id),y&&y.id,e&&e.id].indexOf('R_z_key_batt')>=0;}
  if(typeof rzAsk==='function'){var rzAsk0=rzAsk;rzAsk=function(t){if(!/батаре|battery/i.test(t)){rzAsk0(t);return;}akLoad().then(function(){return pohLoad(t);}).then(function(){return yz(t);}).then(function(){var k=0;try{k=kluchBat(t);}catch(e){}if(!k){rzAsk0(t);return;}RZD=1;PQN=PQT;respond(t);RZD=0;});};}


akLoad().then(function(){return pohLoad('');});rzLoad();
return {otvet:function(t){NAB=1;respond(t);},
  /* разговор уже идёт здесь: «да», «после мойки», «греется нормально» — ответ на наш вопрос, а не новая беда */
  prod:function(t){NAB=1;var a=akAns(t);if(a){akGo(a,t);return true;}if(RSI){RSI.mem(t);if(RSI.say(t))return true;}return psSaid(t);},
  /* это новая беда из общей базы, а не ответ на «после чего началось?» */
  beda:function(t){try{return !!(akMatch(t)||znMatch(t)||dop(t));}catch(e){return false;}},
  stop:function(){PS=null;psOff();if(RSI)RSI.stop();},zhdet:function(){return !!(PSB||PS||AKQ||LASTID);}};
};
