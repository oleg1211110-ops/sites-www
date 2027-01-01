/* Помощник сайта понимает живые слова (25.12.2026): тот же расчёт сходства, что в приложении (src/app.html, «Похоже на это?»), — «один мозг, два окна».
   Файл собран из кода приложения; правите расчёт там — перенесите сюда (сверяет tools/pohozhe_bank.py --sajt). Фразы — assets/pbot/poh_<язык>.json,
   их кладёт tools/site_new.py. Грузится только когда человек открыл помощник, скорость страниц не трогает. */
(function(){
'use strict';
let LANG = 'ru', HV = false;
const RESULTS = {}, NODES = {}, RULES = [], RULES_INTL = [], ROUTES = {}, state = {fuel: ''}, TR = {};
const resolve = id => id, isHeavy = () => HV, tr = s => TR[s] || '';
/* марки и модели в жалобе ничего не говорят о поломке: убираем, чтобы «камри 40 не заводится» и «не заводится» были одним вопросом.
   Приус и Тесла остаются: по ним видно гибрид */
const MARKI = /(^|[^а-яa-z0-9])(тойот[а-я]*|камри|королл?[а-я]*|рав ?4|прадо|крузак[а-я]*|крузер[а-я]*|ленд|land|cruiser|хайлендер|хайлюкс|лексус[а-я]*|хонд[а-я]*|цивик|аккорд|црв|ниссан[а-я]*|кашкай|альмер[а-я]*|патрол|мазд[а-я]*|субар[а-я]*|форестер|аутбек|сузуки|витар[а-я]*|митсубиси|мицубиси|паджеро|аутлендер|лансер|хюнда[йяе]|хундай|хендай|хёндай|солярис[а-я]*|акцент|элантр[а-я]*|сонат[а-я]*|туксон|крет[аыу]|санта ?фе|киа|рио|спортейдж|соренто|церато|сид|дэу|нексия|матиз|шевроле|авео|круз|лачетти|кобальт|нива|каптива|форд[а-я]*|фокус[а-я]*|мондео|куга|опель|астр[аы]|вектр[аы]|рено|логан|дастер|сандеро|меган|пежо|ситроен|берлинго|фольц[а-я]*|фолькс[а-я]*|пассат[а-я]*|гольф|поло|тигуан|туарег|джетт[аы]|ауди|шкод[аыу]|октави[яию]|рапид|бмв|бэха|мерс[а-я]*|вольво|джип|гранд|чероки|ленд ?ровер|рендж|эвок|ровер|порше|кайен|лад[аыу]|ваз|веста|весты|грант[аыу]|калин[аыу]|приор[аыу]|жигул[а-я]*|десятк[аи]|девятк[аи]|семерк[аи]|уаз|патриот|газел[ьи]|волг[аи]|чери|тигго|джили|хавал|чанган|омода|toyota|camry|corolla|rav ?4|prado|lexus|honda|civic|accord|cr-?v|nissan|altima|rogue|mazda|subaru|forester|outback|suzuki|mitsubishi|outlander|hyundai|elantra|sonata|tucson|santa fe|kia|rio|sportage|sorento|chevy|chevrolet|silverado|malibu|impala|equinox|aveo|gmc|ford|f-?150|focus|fusion|escape|explorer|opel|renault|logan|duster|peugeot|citroen|berlingo|volkswagen|vw|passat|golf|jetta|tiguan|audi|skoda|octavia|bmw|mercedes|benz|volvo|jeep|cherokee|dodge|ram|chrysler|range|rover|porsche|lada|vesta|granta|priora|chery|geely|haval)(?![а-яa-z])/gi;
const bezMarki = s => String(s).replace(MARKI, '$1 ').replace(/(^|\s)(19[89]\d|20[0-3]\d)(\s*(г|год[а-я]*))?(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
/* ── ниже — дословно из src/app.html ── */
function translitRu(s){
  const M = {tsya:'тся', shch:'щ', sch:'щ', zh:'ж', kh:'х', ch:'ч', sh:'ш', ts:'ц', yu:'ю', ya:'я', yo:'е', ye:'е', iu:'ю', ia:'я', a:'а', b:'б', c:'ц', d:'д', e:'е', f:'ф', g:'г', h:'х', i:'и', j:'ж',
    k:'к', l:'л', m:'м', n:'н', o:'о', p:'п', q:'к', r:'р', s:'с', t:'т', u:'у', v:'в', w:'в', x:'кс', y:'ы', z:'з', "'":'ь'};
  return String(s || '').toLowerCase().replace(/tsya|shch|sch|zh|kh|ch|sh|ts|yu|ya|yo|ye|iu|ia|[a-z']/g, m => M[m]).replace(/([аеиоуыэюя])ы(?![а-я])/g, '$1й');
}
/* текст латиницей без английских слов — вероятно, русский транслит */
function isTranslit(s){ const t = String(s || '').toLowerCase(); return /[a-z]{3}/.test(t) && !/[а-яәғқңөұүһі]/.test(t) && guessLang(t) !== 'en'; }
function guessLang(t){
  const s = String(t || '').toLowerCase();
  if (/[әғқңөұүһі]/.test(s) || /(^|[^а-я])(оталмай|оталып|отал[аы]|жумыс|жасамай|жасайды|калады|калай|неге|жок|ауыстыр|бирак|болып|туралы|кайда|канша|сондыктан|тусинбе|керек|болмай|жанбай|тартпай|жатыр|калды|калад|кетти|кетед|кеткен|турады|бермей|басылма|басылса|жанып|жанад|озинен|кейин(?![а-я])|кейн|шыгы[пб]|шыгад|шыкпай|суыкта|танертен|тунде|салсам|койсам|барсам|бассам|коссам|истемей|истейд|истейм|куйип|кайтем|дыбыс|агып|агад|айналма|ашылма|ашады(?![а-я])|косылма|кошпей|естилед|секирип|дирилде|деген(?![а-я])|шатас|сымдар|тексер|шыкты(?![а-я])|катес[иы]|казакша|программаны|тусинесин|аныкталма|ерип|жогал|бузыл|кызып|кызад|суытпай|жылытпай|тоңып|отырып|отырад)/.test(s)) return 'kk';
  if (/[а-я]{2,}[мбп][ае]йд[ыи](?![а-я])|[а-я]{2,}([мбп][ае]й|[ыи]п)\s+(тур|жатыр|калды|калган|кетти|кеткен|жур|койды|отыр)(?![а-я])|(^|[^а-я])(еткен|еткенде|еткенин|болды|болган|болса|берди|берет[иы]н|келе|шамы?|шамдары|колик|колиг|кун[иы]н?|машинам|бир|еки|сон|арты?нда|алдында|кыста|жазда|суык|ыстык|дейди|екен|емес|деп|пайда|бар\s*ма|бола\s*ма|акылы|болады|ауыр|озы|шебер)(?![а-я])|[а-я]{3,}сыз\s+ба(?![а-я])/.test(s)) return 'kk';   // то же по окончаниям: «устамайды», «жинамай тур» (25.12.2026)
  if (/[а-я]/.test(s)) return 'ru';
  if (/(^|[^a-z])(ne|net|kak|chto|cto|pochemu|mashina|mashinu|posle|gorit|svet|kogda|esli|ili|uzhe|nado|mne|moya|moy|akkum|dvigatel)(?![a-z])|zavod|rabot|zaglo|gloxn|glohn|skrip|stuchit|pechk|korobk/.test(s)) return '';   // русский латиницей
  if (/\b(it|its|it'?s|is|isnt|are|was|when|after|while|until|with|and|off|out|keeps?|goes|gets?|got|wont|dont|cant|doesnt|didnt|wouldnt|how|what|whats|why|where|dash|dashboard|brakes?|steering|wheel|alarm|headlights?|headlight|stuck|blows?|blowing|cold|hot|warm|smells?|reeks?|smoke|smoking|power|windows?|doors?|locks?|locked|keys?|fob|fuses?|fan|heater|heat|gears?|shifter|shifts?|shifting|trans|transmission|idles?|idling|fuel|gas|oil|pump|jumped|jump|jumping|dead|dies|died|dying|stalls?|stalled|stalling|cranks?|cranking|clicks?|clicking|turns?|turning|signals?|blinkers?|blinking|flashing|replaced|swapped|left|right|front|rear|lit|horn|wipers?|leaks?|leaking|noise|noises|charge|charging|alternator|starter|radio|temp|coolant|overheat[a-z]*|misfir[a-z]*|limp|sluggish|theft|stolen|gearbox|clutch|slip[a-z]*|cylinder|sensor|belt|prices?|courses?|trailers?|hood|trunk|airbag|cruise|bunk|sputter[a-z]*|slams?|jerks?|shak[a-z]*|vibrat[a-z]*|grind[a-z]*|squeal[a-z]*|rattl[a-z]*)\b/.test(s)) return 'en';
  if (/\b(the|my|car|truck|engine|not|no|start|starts|starting|light|lights|won'?t|doesn'?t|isn'?t|error|code|check|battery|help|problem|working|works)\b/.test(s)) return 'en';
  return '';
}
const POH = {f: null, go: [], stop: {}, syn: {}, ix: {}, name: {}, gen: {}};
function pohSet(d){
  if (!d) return;
  POH.f = d.f; POH.go = d.go; POH.ix = {}; POH.gen = {}; POH.stop = {}; POH.syn = {};
  pohKaz(d.stop).split(' ').forEach(w => { POH.stop[w] = 1; });
  Object.keys(d.syn).forEach(l => { POH.syn[l] = d.syn[l].map(x => [new RegExp('(^| )(?:' + pohKaz(x[0]) + ')(?= |$)', 'g'), '$1' + pohKaz(x[1])]); });
}
/* 25.12: «қақпақ» и «какпак» — одно слово: казахские буквы сводим к русским и в словаре, и во фразе */
function pohKaz(s){ return String(s).replace(/[әғқңөұүһі]/g, c => 'агкноуухи'['әғқңөұүһі'.indexOf(c)]); }
function pohNorm(s, l){
  s = pohKaz(String(s || '').replace(/<[^>]+>/g, ' ').toLowerCase().replace(/ё/g, 'е')).replace(/['’]/g, '').replace(/[^а-яa-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  (POH.syn[l] || []).forEach(r => { s = s.replace(r[0], r[1]); });
  return s;
}
function pohFeat(s){
  const c = new Map(), add = (k, w) => c.set(k, (c.get(k) || 0) + w), st = []; let no = 0;
  pohKaz(s).split(' ').forEach(w => {
    if (/^(не|нет|ни|not|no)$/.test(w)) no = 1;   // «не горит» и «горит» — разные беды
    if (!w || POH.stop[w]) return;
    if (no-- > 0) add('!' + w.slice(0, 4), 1);
    /* пары слов рядом (25.12): «руль … влево», «педаль … трещит» — две беды с одним словом больше не путаются */
    const s4 = w.slice(0, 4); st.slice(-3).forEach(p => add('&' + (p < s4 ? p + s4 : s4 + p), 1)); st.push(s4);
    add('#' + w.slice(0, 5), 1);
    const x = ' ' + w + ' ';
    for (let i = 0; i + 3 <= x.length; i++) add(x.substr(i, 3), .5);
  });
  return c;
}
const POH_SKIP = /^R_((b|m|s|ev|z_teh)_|lang)/, POH_DO = /^(Проверьте|Сначала|Похоже|Остановитесь|Долейте|Нужна|Заправьте|Как проверить)/;
function pohIndex(l){
  if (POH.ix[l]) return POH.ix[l];
  const g = POH.gen[l] || pohBuild(l); let r;
  do r = g.next(); while (!r.done);
  delete POH.gen[l];
  return POH.ix[l] = r.value;
}
function* pohBuild(l){
  const ids = [], docs = [], seen = {}, add = (id, s) => { ids.push(id); docs.push(pohFeat(s)); };
  let k = 0;
  for (const x of POH.f[l] || []){ add(POH.go[x[0]], x[1]); if (!(++k % 40)) yield; }
  const lab = (id, s) => { s = String(s || ''); if (!s || POH_SKIP.test(id) || seen[id + '|' + s]) return; seen[id + '|' + s] = 1; add(id, pohNorm(l === 'ru' ? s : tr(s), l)); };
  RULES.concat(RULES_INTL).forEach(r => { if (!r[3] && typeof r[1] === 'string'){ lab(r[1], r[2]); if (r[2] && !POH.name[r[1]]) POH.name[r[1]] = r[2]; } });
  Object.keys(RESULTS).forEach(id => { if (/^R_z_af_/.test(id)) return; const t = RESULTS[id].title; if (typeof t === 'string' && !(POH_DO.test(t) && !POH.name[id])) lab(id, t); });
  const df = new Map(), N = docs.length, inv = new Map(); let mx = 0;
  yield;
  for (let i = 0; i < N; i++){ docs[i].forEach((w, k) => df.set(k, (df.get(k) || 0) + 1)); if (!(i % 100)) yield; }
  df.forEach((n, k) => { const v = Math.log(1 + N / n); df.set(k, v); if (v > mx) mx = v; });
  yield;
  for (let i = 0; i < N; i++){
    const f = docs[i];
    let n = 0; f.forEach((w, k) => { const v = w * df.get(k); n += v * v; }); n = Math.sqrt(n) || 1;
    f.forEach((w, k) => { let p = inv.get(k); if (!p) inv.set(k, p = [[], []]); p[0].push(i); p[1].push(w * df.get(k) / n); });
    if (!(i % 40)) yield;
  }
  return {ids: ids, idf: df, inv: inv, mx: mx, N: N};
}
/* ближайшие темы: [[шаг или совет, сходство 0…1], …] */
function pohTop(text, l){
  const X = pohIndex(l), f = pohFeat(pohNorm(text, l)), S = new Float64Array(X.N), by = new Map(); let n = 0;
  f.forEach((w, k) => { const d = X.idf.get(k), v = w * (d === undefined ? X.mx * .7 : d); n += v * v; }); n = Math.sqrt(n) || 1;
  f.forEach((w, k) => { const p = X.inv.get(k); if (!p) return; const v = w * X.idf.get(k) / n; for (let i = 0; i < p[0].length; i++) S[p[0][i]] += v * p[1][i]; });
  S.forEach((s, i) => { if (!s) return; let id = X.ids[i]; try { id = resolve(id); } catch (e) { return; } if (!id || !(RESULTS[id] || NODES[id])) return; const q = by.get(id); if (q) q.push(s); else by.set(id, [s]); });
  const r = []; by.forEach((q, id) => { q.sort((a, b) => b - a); r.push([id, (q[0] + .5 * q.slice(1, 6).reduce((a, b) => a + b, 0)) / 2.2]); });   // 25.12: пять соседей вполовину
  r.forEach(x => { const o = POH_SVOI.find(e => e[0].test(x[0])); if (o && !o[1].test(String(text)) && !o[2]()) x[1] *= .55; });
  return r.sort((a, b) => b[1] - a[1]).slice(0, 8);
}
/* pohSvoi: темы особой техники — нужны слово в жалобе или такая машина */
const POH_SVOI = [
  [/^R_(z_)?hyb|_hyb/, /гибрид|приус|высоковольт|электромоб|электрокар|тягов|ready|реди|prius|hybrid|high.?volt|(^|[^a-z])(ev|hv)([^a-z]|$)|тесла|tesla|leaf|лиф/i, () => /hyb|^ev$/.test(state.fuel || '')],
  [/^R_(z_)?(gbo|gas_)/, /газ|гбо|баллон|редуктор|пропан|метан|lpg|cng|propane|(^|[^a-z])gas([^a-z]|$)/i, () => /gbo|lpg|gas/.test(state.fuel || '')],
  [/^R_(z_)?(aux|heat_flame|avt)/, /автоном|вебаст|вэбаст|планар|эбер|бинар|прогрев|сухой|(^|[^а-я])фен|котел|webasto|espar|eber|planar|heater|печк|пеш|жылыт/i, () => false],
  [/^R_(z_)?(air_|ebs|retard|trailer|truck_)/, /воздух|пневм|камаз|маз|фур|тягач|прицеп|груз|ебс|ebs|ретард|ресивер|пгу|truck|trailer|semi|rig|air|жүк|тіркем|ауа/i, () => isHeavy(state)]
];
const POH_MENU = {R_cig:1, R_lamps:1, R_check:1, R_scan:1, R_fusebox:1, R_jump:1, R_fuse_check:1};   // общие ответы: конкретная тема обычно точнее
const pohUrg = id => id === 'R_gas_smell' || id === 'R_burn' || !!(RESULTS[id] && RESULTS[id].sev === 'stop');
/* пожар, газ и бензин, угарный газ, тормоза, заглохла в потоке: похожая тема + слово об этом в самой жалобе → сразу ответ, без выбора */
const POH_NOW = [
  [/^R_(burn|z_u_(fire|sparks))$/, /дым|плам|(^|[^а-я])ог(онь|ня|нем)|пожар|искр|гарь|гари|пал[её]н|тле[ею]т|smok|fire|flame|spark|burning|түтін|өрт|жалын|ұшқын|күйік/],
  [/^R_(gas_smell|z_u_(gas_hiss|fuel))$/, /запах|пахн|воня|прет|шип|теч|льет|капа|сочит|smell|hiss|leak|drip|иіс|ағып|ағад|тамад|ысылд/],
  [/^R_z_u_(co|heater_co)$/, /угар|голов|тошн|выхлоп|exhaust|headache|dizzy|carbon|иіс|бас[а-я]*\s*ауыр/],
  [/^R_z_u_(brakes|truck_park|air_lost)$/, /тормоз|торможен|педал|brake|pedal|тежегіш|педаль/],
  [/^R_z_u_stall_move$/, /^(?=.*(глох|вырубил|встал[аи]?(?![а-я])|stall|died|quit|shut|сөн|өш))(?=.*(ходу|трасс|поток|дорог|мост|тоннел|тунел|перекр|полос|переезд|железн|highway|freeway|traffic|road|middle|жол|көпір))/]
];
/* null — показать нечего или ответ правила уверенный; {go} — срочное, сразу ответом; {ids, weak} — три темы на выбор.
   Правило нашлось: общий вопрос («Стеклоподъёмники…») уступает, если слов три и больше и конкретная тема похожа заметно (от .45), и остаётся третьей кнопкой;
   готовый совет — только если его нет в пятёрке похожих, а другая тема почти совпала (от .7). Срочный ответ не трогаем никогда. */
function pohWords(t){ return pohNorm(String(t || ''), LANG).split(' ').filter(w => w && !POH.stop[w] && !/^[0-9]+$/.test(w)).length; }
function pohFind(norm, rule, car, mid){
  if (!POH.f) return null;
  try {
    const h = rule ? resolve(rule[1]) : null;
    if (h && (pohUrg(h) || /^(R_z_teh_[a-z_]+|R_z_price_q|check1|alarm_q|kuzov_q|fuel_q[a-z_]*|at_p|fan_which|ac_aft|sc_q|R_z_haldex_clutch|R_z_vag_[a-z0-9]+|R_fuel_use|R_z_fuel_(?:cold|check|batt|filter|carb|after|winter|diesel|old))$/.test(h))) return null;
    if (car){ const nb = bezMarki(norm); if (nb) norm = nb; }   // «Audi: не заводится — с чего начать?» — те же темы, что и без марки (24.12.2026)   // срочное и вопрос о цене — как есть
    const cyr = /[а-яәғқңөұүһі]/.test(norm); let t = norm, ls = [LANG];
    if (LANG === 'ru' && !cyr){ if (isTranslit(norm)) t = translitRu(norm); else ls = ['en']; }
    else if (LANG === 'en' && cyr) ls = ['ru'];
    else if (LANG === 'kk' || /[әғқңөұүһі]/.test(norm)) ls = cyr ? ['kk', 'ru'] : ['en'];
    let T = pohTop(t, ls[0]);
    if (ls[1]){ const m = new Map(T); pohTop(t, ls[1]).forEach(x => { if (!(m.get(x[0]) >= x[1])) m.set(x[0], x[1]); }); T = [...m].sort((a, b) => b[1] - a[1]); }
    if (!T.length) return null;
    const s0 = T[0][1], words = pohNorm(t, ls[0]).split(' ').filter(w => w && !POH.stop[w] && !/^[0-9]+$/.test(w)).length;
    /* 25.12: пороги сняты по 640 фразам. d1 — насколько первая тема дальше второй; отвечаем сразу, когда отрыв заметен, иначе — три темы на выбор */
    const menu = h && (!/^R_/.test(h) || POH_MENU[h]), d1 = (s0 - (T[1] ? T[1][1] : 0)) / s0, hs = h ? (T.find(x => x[0] === h) || [0, 0])[1] : 0,
      sure = words >= 2 && (d1 >= .3 && s0 >= .25 || d1 >= .2 && s0 >= .35 || d1 >= .1 && s0 >= .5);
    if (h){
      if (T[0][0] === h || rule[3] === 2 || rule[3] && !(s0 >= .6 && hs <= .35 * s0 && d1 >= .4) || (menu ? words < 3 || s0 < .3 : !/^R_/.test(T[0][0]) || !(s0 >= .5 && hs <= .5 * s0 && d1 >= .3 || s0 >= .45 && hs <= .35 * s0 && d1 >= .4))) return null;
    } else if (s0 < (car ? (words > 3 ? .22 : .4) : mid || /(^|[^а-яa-z])(вы|вас|вам|ваш[а-я]*|кто|мастер[а-я]*|олег[а-я]*|официальн[а-я]*|работаете|you|your|мастер|сіз[а-я]*)(?![а-яa-z])/.test(norm) ? .4 : words < 3 ? .42 : .17) || words < (mid ? 3 : 2)) return null;
    // названа машина — порог выше: «Тойота Камри 2010» не жалоба; mid — человек отвечает на вопрос помощника или пишет после совета: не уводим по слабому сходству
    const u = T.slice(0, 3).find(x => x[1] >= .35 && POH_NOW.some(n => n[0].test(x[0]) && n[1].test(norm)));
    if (u && (!h || u === T[0])) return {go: u[0]};
    if (sure) return {go: T[0][0], alt: s0 >= .8 && d1 >= .4 ? null : (h && !menu ? [h] : []).concat(T.slice(1, 4).filter(x => x[1] >= .15).map(x => x[0])).filter((x, i, a) => x !== T[0][0] && a.indexOf(x) === i).slice(0, 2)};
    let ids = T.map(x => x[0]).filter((id, i) => id !== h && !(pohUrg(id) && h && i)).slice(0, h ? 2 : 3);
    if (h) ids.push(h);
    const v = id => (T.find(x => x[0] === id) || [0, 0])[1], ug = id => id !== h && pohUrg(id);
    ids = ids.filter(id => !(ug(id) && v(id) < .5 * s0));
    ids = ids.filter(id => ug(id) && v(id) >= .7 * s0).concat(ids.filter(id => !(ug(id) && v(id) >= .7 * s0)));
    return {ids: ids, weak: !!h};
  } catch (e) { return null; }
}
/* ── конец кода приложения ── */
function load(d, l){
  if (l === 'ru'){
    pohSet({f: d.f, go: d.go, stop: d.stop, syn: d.syn});
    Object.keys(d.R).forEach(id => { RESULTS[id] = {title: d.R[id][0], sev: d.R[id][1] ? 'stop' : ''}; });
    Object.keys(d.N).forEach(id => { NODES[id] = {short: d.N[id]}; });
    d.P.forEach(p => RULES.push([null, p[0], p[1]]));
  } else if (POH.f){ POH.f[l] = d.f; Object.assign(TR, d.tr); }
}
function warm(l){
  if (!POH.f || !POH.f[l] || POH.ix[l] || POH.gen[l]) return;
  const g = POH.gen[l] = pohBuild(l);
  const step = () => {
    if (POH.gen[l] !== g) return;
    const t = Date.now(); let r;
    do r = g.next(); while (!r.done && Date.now() - t < 12);
    if (r.done){ POH.ix[l] = r.value; delete POH.gen[l]; } else setTimeout(step, 40);
  };
  setTimeout(step, 300);
}
/* язык вопроса: 'en' и 'kk' — нужны их фразы; '' — хватает русских (в том числе русский латиницей) */
function lang(t){
  t = String(t || '').toLowerCase();
  if (/[әғқңөұүһі]/.test(t) || guessLang(t) === 'kk') return 'kk';
  return !/[а-я]/.test(t) && /[a-z]{3}/.test(t) && !isTranslit(t) ? 'en' : '';
}
function find(text, id, own, mid){
  if (!POH.f) return null;
  const n = String(text || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim(), l = lang(n), b = bezMarki(n);
  HV = /камаз|(^|[^а-я])маз(?![а-я])|фур[аеуы](?![а-я])|тягач|грузов|самосвал|автобус|truck|semi|rig(?![a-z])|жүк/.test(n);
  LANG = l === 'kk' && !/[әғқңөұүһі]/.test(n) ? 'kk' : 'ru';
  try { return pohFind(n, id ? [null, id, '', own] : null, b !== n && !!b, mid); } finally { LANG = 'ru'; }
}
const name = id => { const r = RESULTS[id], n = POH.name[id]; return r && !(POH_DO.test(r.title) && n) ? r.title : n || (NODES[id] && NODES[id].short) || ''; };
const ruText = t => !/[а-яәғқңөұүһі]/i.test(String(t || '')) && isTranslit(t) ? translitRu(t) : t;
window.PBOT_POH = {load: load, warm: warm, lang: lang, find: find, name: name, top: pohTop, ruText: ruText};
})();
