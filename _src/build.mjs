import { readFileSync as rd, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const src = dirname(fileURLToPath(import.meta.url)), out = join(src, '..');
const cfg = JSON.parse(rd(join(src, 'config.json'), 'utf8')), BASE = cfg.base;
const STORE = 'https://apps.apple.com/il/app/id6846970925', STORE_EN = 'https://apps.apple.com/us/app/id6846970925';
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const write = (p, s) => { mkdirSync(dirname(join(out, p)), { recursive: true }); writeFileSync(join(out, p), s); };
const heDate = d => new Date(d + 'T12:00:00Z').toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' });
const org = { '@type': 'Organization', name: 'Glowboard', url: BASE, logo: BASE + 'assets/icon-512.png' };

const posts = readdirSync(join(src, 'content')).filter(f => f.endsWith('.html')).sort().map(f => {
  const t = rd(join(src, 'content', f), 'utf8'), i = t.indexOf('\n');
  const m = JSON.parse(t.slice(0, i)); m.body = t.slice(i + 1); m.date ||= cfg.published; m.updated ||= m.date; m.url = `blog/${m.slug}.html`; return m;
});
const alt = { santorini: 'בתים לבנים מעל הים בסנטוריני', beach: 'חוף ים בזריחה', yoga: 'תרגול יוגה מול השקיעה', books: 'מדפי ספרים עם מנורות', paris: 'מגדל אייפל מעל הסיין בשקיעה' };
const size = { santorini: [1000, 755], beach: [600, 399], paris: [600, 399], yoga: [600, 378], books: [600, 555] };
const img = (n, r, lazy = true) => `<img src="${r}assets/${n}.webp" alt="${alt[n]}" width="${size[n][0]}" height="${size[n][1]}"${lazy ? ' loading="lazy"' : ''}>`;
const tile = (t, r) => t.startsWith('w:') ? `<div class="tile word k ${t.split(':')[1]}">${t.split(':')[2]}</div>` : `<div class="tile">${img(t, r, false)}</div>`;

function page({ path, title, desc, body, lang = 'he', extra = '', type = 'website', alts = '', index = true, other }) {
  const r = path.includes('/') ? '../' : '', he = lang === 'he', url = BASE + path.replace(/(^|\/)index\.html$/, '$1');
  const store = he ? STORE : STORE_EN;
  return `<!DOCTYPE html>
<html lang="${lang}" dir="${he ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="claude:search" content="${esc(desc)}">
<meta name="description" content="${esc(desc)}">
${index ? '' : '<meta name="robots" content="noindex">\n'}<link rel="canonical" href="${url}">
${alts}<meta name="apple-itunes-app" content="app-id=6846970925">
${cfg.googleVerification ? `<meta name="google-site-verification" content="${esc(cfg.googleVerification)}">\n` : ''}<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Glowboard">
<meta property="og:locale" content="${he ? 'he_IL' : 'en_US'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${BASE}assets/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#000000">
<link rel="icon" href="${r}assets/favicon.png">
<link rel="apple-touch-icon" href="${r}assets/icon-180.png">
<link rel="preload" href="${r}assets/karantina-${he ? 'hebrew' : 'latin'}-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${r}assets/style.css">
${extra}
</head>
<body>
<nav class="nav"><div class="w"><a class="logo" href="${r}${he ? '' : 'en/'}index.html" dir="ltr"><img src="${r}assets/icon-180.png" alt="" width="34" height="34">Glowboard</a>${he
    ? `<a class="opt" href="${r}index.html#how">איך זה עובד</a><a href="${r}blog/index.html">בלוג</a><a${other ? '' : ' class="opt"'} href="${r}${other || 'en/index.html'}" lang="en">English</a><a class="btn" href="${store}">הורדה</a>`
    : `<a href="${r}${other || 'index.html'}" lang="he">עברית</a><a class="btn" href="${store}">Download</a>`}</div></nav>
${body}
<footer class="foot"><div class="w"><span class="logo" dir="ltr"><img src="${r}assets/icon-180.png" alt="" width="34" height="34" loading="lazy">Glowboard</span>${he
    ? `<a href="${r}blog/index.html">בלוג</a><a href="${r}he/privacy.html">פרטיות</a><a href="${r}he/terms.html">תנאי שימוש</a>`
    : `<a href="${r}privacy.html">Privacy</a><a href="${r}terms.html">Terms</a>`}<a href="mailto:vouchcontact@gmail.com">vouchcontact@gmail.com</a><span>© 2026 Ofri Gross</span></div></footer>
</body>
</html>
`;
}
const card = (p, r) => `<a class="card" href="${r}${p.url}"><div class="pic">${img(p.tiles.find(t => !t.startsWith('w:')), r)}</div><div><div class="k">${p.short}</div><p>${p.desc}</p></div></a>`;
const end = `<section class="band end"><div class="w"><h2>הלוח של 2027 מתחיל ממטרה אחת.</h2><a class="btn" href="${STORE}">הורדה חינם מה-App Store</a></div></section>`;

/* ---- home, shared by both languages ---- */
const T = {
  he: {
    title: 'Glowboard: אפליקציית לוח חזון וויז\'ן בורד עם חברים', desc: 'לוח חזון בטלפון, בעברית: כל מטרה היא תמונה עם תאריך וצעדים, וחברים שבודקים איתך ביום היעד. כל התכונות חינם, לאייפון.',
    h1: 'לוח חזון שהחברים שלך זוכרים', lead: 'ב-Glowboard כל מטרה היא תמונה על הלוח, עם תאריך וצעדים. חברים שמים תזכורת, וביום היעד שואלים אם זה קרה.',
    dl: 'הורדה חינם מה-App Store', fine: 'לאייפון, iOS 16.4 ומעלה. עברית ואנגלית.', hint: 'לוח לדוגמה. לחיצה על תמונה מסמנת שהמטרה התגשמה.',
    tiles: ['סנטוריני ביוני', 'יוגה שלוש פעמים בשבוע', '12 ספרים השנה', 'שחייה בים בזריחה', 'סוף שבוע בפריז'], words: ['צעד קטן, כל שבוע', 'גם יום קשה נחשב'], done: 'התגשם',
    how: 'מתמונה יפה לדבר שקורה', steps: [['בוחרים תמונה', 'מהגלריה, מהמצלמה או מקישור של Pinterest. לוח של 4 עד 16 מטרות מסתדר בקולאז\' פסיפס, מגזיני או רשת.'], ['נותנים לה תאריך', 'עד שנה קדימה, עם צעדים בדרך. פס דק על התמונה מראה כמה מהזמן עבר.'], ['החברים נכנסים לתמונה', 'הם מעודדים, מגיבים, ויכולים לשים תזכורת ליום היעד. כשהיום מגיע עונים בכנות: הצלחתי, חלקית, או לא הפעם.']],
    shots: ['לוח חזון 2027 מוכן לשיתוף באפליקציית Glowboard', 'פיד החברים ב-Glowboard עם התקדמות של מטרה: צעד 2 מתוך 4'],
    bh: 'בינגו 2027', bs: 'שמונה מטרות סביב משבצת חופשית. שורה, עמודה או אלכסון שהתגשמו הם בינגו. חברים מנחשים מראש אילו משבצות יצליחו לך. נסו ללחוץ:', bingo: ['לרוץ 5 ק"מ', 'טיסה ליעד חדש', 'לסיים קורס', 'לארח פעם בחודש', 'חופשי', '12 ספרים', 'סדנת קרמיקה', 'לילה באוהל', 'לחסוך לחוויה'], win: 'בינגו! שורה שלמה התגשמה.',
    fh: 'מה עוד יש בפנים', feats: [['לוחות משותפים', 'מזמינים חברים או בן ובת זוג, וכל אחד מוסיף מטרות משלו.'], ['צ\'ק-אין שבועי', 'בוחרים חבר אחד ומספרים לו איך היה השבוע: זז, תקוע או נח.'], ['פוסט "יום קשה"', 'כותבים מה עצר אותך. העוקבים שולחים כוח, בלי לייקים ובלי מספרים.'], ['ווידג\'ט למסך הבית', 'המטרות הקרובות מופיעות בכל פעם שפותחים את הטלפון.'], ['סרטון תהליך', 'התמונות מהדרך הופכות לסרטון קצר לשיתוף בסטורי או ב-TikTok.'], ['פרטי כשרוצים', 'חשבון פרטי, חברים קרובים, חסימה ודיווח, ומחיקת חשבון מההגדרות.']],
    qh: 'שאלות נפוצות', faq: [['האפליקציה באמת חינם?', 'כן. כרגע כל התכונות פתוחות לכולם בלי תשלום, בלי מנוי ובלי הגבלה על מספר המטרות.'], ['אפשר לכתוב מטרות בעברית?', 'כן. האפליקציה כולה בעברית ובאנגלית, ומחליפים שפה בהגדרות.'], ['כולם יראו את הלוח שלי?', 'חשבון חדש פתוח כברירת מחדל. אפשר להפוך אותו לפרטי בהגדרות, ואז רק עוקבים שאישרת רואים את הלוח.'], ['יש גרסה לאנדרואיד?', 'כרגע Glowboard זמינה לאייפון, מ-iOS 16.4.'], ['מה ההבדל בין זה לבין לוח בפינטרסט?', 'פינטרסט מצוין לאיסוף תמונות. כאן לכל תמונה יש תאריך, צעדים ואנשים ששואלים מה קורה איתה.']],
  },
  en: {
    title: 'Glowboard: the vision board app you share with friends', desc: 'A vision board app for iPhone. Every goal is a photo with a date and steps, and friends check in on the due date. All features are free right now.',
    h1: 'A vision board your friends remember', lead: 'On Glowboard every goal is a photo with a date and steps. Friends set a reminder, and on the due date they ask if it happened.',
    dl: 'Download free on the App Store', fine: 'For iPhone, iOS 16.4 or later. English and Hebrew.', hint: 'Sample board. Tap a photo to mark the goal as done.',
    tiles: ['Santorini in June', 'Yoga three times a week', '12 books this year', 'A sunrise swim', 'A weekend in Paris'], words: ['One small step a week', 'Hard days count too'], done: 'Came true',
    how: 'From a nice picture to a thing you did', steps: [['Pick a photo', 'From your gallery, your camera or a Pinterest link. Boards of 4 to 16 goals fall into a mosaic, editorial or grid collage.'], ['Give it a date', 'Up to a year ahead, with steps along the way. A thin bar on the photo shows how much time has passed.'], ['Let friends in', 'They cheer, comment and can set a reminder for the due date. When it comes you answer honestly: made it, partly, or not this time.']],
    shots: ['A 2027 vision board ready to share in Glowboard', 'The Glowboard friends feed showing a goal at step 2 of 4'],
    bh: '2027 bingo', bs: 'Eight goals around a free square. A finished row, column or diagonal is a bingo, and friends guess in advance which squares will come true. Try tapping:', bingo: ['Run a 5K', 'Fly somewhere new', 'Finish a course', 'Host once a month', 'Free', 'Read 12 books', 'Pottery class', 'A night in a tent', 'Save for a trip'], win: 'Bingo! A whole line came true.',
    fh: 'What else is inside', feats: [['Shared boards', 'Invite friends or your partner, and everyone adds their own goals.'], ['Weekly check-in', 'Pick one friend and tell them how the week went: moved, stuck or resting.'], ['Hard day posts', 'Say what stopped you. Followers send strength, with no likes and no counts.'], ['Home screen widget', 'Your nearest goals show up every time you unlock your phone.'], ['Process video', 'Photos from the way become a short video for your story or TikTok.'], ['Private when you want', 'Private account, close friends, block and report, and account deletion in Settings.']],
    qh: 'Common questions', faq: [['Is it really free?', 'Yes. Right now every feature is open to everyone, with no payment, no subscription and no limit on goals.'], ['Will everyone see my board?', 'New accounts are public by default. Switch to private in Settings and only followers you approve can see your board.'], ['Is there an Android version?', 'Glowboard is currently available for iPhone, from iOS 16.4.'], ['Do vision boards work?', 'Pictures alone probably don\'t do much. Written goals, small steps and regular reports to a friend look more promising in <a href="https://www.dominican.edu/sites/default/files/2020-02/gailmatthews-harvard-goals-researchsummary.pdf">a small study by Gail Matthews</a>, and Glowboard is built around those.']],
  }
};
function home(L) {
  const t = T[L], r = L === 'en' ? '../' : '', he = L === 'he', S = he ? STORE : STORE_EN;
  const ph = [['santorini', 'a', 64], ['yoga', 'c', 40], ['books', 'd', 75], ['beach', 'e', 20], ['paris', 'g', 100]];
  const enAlt = { santorini: 'White houses above the sea in Santorini', yoga: 'Yoga at sunset', books: 'Bookshelves', beach: 'A beach at sunrise', paris: 'The Eiffel Tower at sunset' };
  const pic = n => he ? img(n, r, false) : img(n, r, false).replace(alt[n], enAlt[n]);
  const body = `<main>
<header class="hero"><div class="say"><h1>${t.h1}</h1><p>${t.lead}</p><div><a class="btn" href="${S}">${t.dl}</a></div><p class="fine">${t.fine}<br>${t.hint}</p></div>
<div class="board">${ph.map(([n, a, p], i) => `<button type="button" class="tile" style="grid-area:${a}" aria-pressed="${p === 100}" data-t="${esc(t.tiles[i])}">${pic(n)}<span>${t.tiles[i]}${p === 100 ? '. ' + t.done : ''}</span><i style="--p:${p}%"></i></button>`).join('')}<div class="tile word k paper" style="grid-area:b">${t.words[0]}</div><div class="tile word k sage" style="grid-area:f">${t.words[1]}</div></div></header>
<section class="band light" id="how"><div class="w two"><div><h2>${t.how}</h2><ul class="steps">${t.steps.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul></div>
<div class="phones"><img src="${r}assets/screen-board.webp" alt="${t.shots[0]}" width="720" height="1468" loading="lazy"><img src="${r}assets/screen-feed.webp" alt="${t.shots[1]}" width="720" height="1296" loading="lazy"></div></div></section>
<section class="band dark"><div class="w two"><div><h2>${t.bh}</h2><p class="sub">${t.bs}</p></div><div><div class="bingo">${t.bingo.map((b, i) => i === 4 ? `<div class="free k">${b}</div>` : `<button type="button" aria-pressed="${[0, 5].includes(i)}">${b}</button>`).join('')}</div><p class="say-bingo" role="status" data-win="${esc(t.win)}"></p></div></div></section>
<section class="band light"><div class="w"><h2>${t.fh}</h2><div class="feats">${t.feats.map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join('')}</div></div></section>
${he ? `<section class="band dark"><div class="w"><h2>מהבלוג</h2><p class="sub">מדריכים שאפשר להשתמש בהם גם עם בריסטול ודבק.</p><div class="cards">${posts.slice(0, 3).map(p => card(p, r)).join('')}</div><p class="sub"><a href="blog/index.html">לכל המדריכים</a></p></div></section>` : ''}
<section class="band light"${he ? '' : ' style="border-top:1px solid #cfc5b5"'}><div class="w"><h2>${t.qh}</h2><div class="faq">${t.faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>
${he ? end : `<section class="band end"><div class="w"><h2>Your 2027 board starts with one goal.</h2><a class="btn" href="${S}">${t.dl}</a></div></section>`}
</main>
<script>{
const done=${JSON.stringify(t.done)};
for(const b of document.querySelectorAll('button.tile'))b.onclick=()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);b.querySelector('span').textContent=b.dataset.t+(on?'. '+done:'')};
const g=[...document.querySelector('.bingo').children],say=document.querySelector('.say-bingo'),L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
g.forEach((b,i)=>{if(i!==4)b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');say.textContent=L.some(l=>l.every(k=>k===4||g[k].getAttribute('aria-pressed')==='true'))?say.dataset.win:''}});
}</script>`;
  const alts = `<link rel="alternate" hreflang="he" href="${BASE}"><link rel="alternate" hreflang="en" href="${BASE}en/"><link rel="alternate" hreflang="x-default" href="${BASE}en/">\n`;
  // The App Store listing links to #privacy and #terms: keep these redirects.
  const hash = he ? `<script>{const m={'#privacy':'privacy.html','#terms':'terms.html'}[location.hash];if(m)location.replace(m)}</script>\n` : '';
  const extra = hash + ld({ '@context': 'https://schema.org', '@type': 'MobileApplication', name: 'Glowboard', operatingSystem: 'iOS 16.4+', applicationCategory: 'LifestyleApplication', inLanguage: ['he', 'en'], description: t.desc, url: BASE, installUrl: S, image: BASE + 'assets/icon-512.png', author: { '@type': 'Person', name: 'Ofri Gross' }, offers: { '@type': 'Offer', price: '0', priceCurrency: he ? 'ILS' : 'USD' } });
  write(he ? 'index.html' : 'en/index.html', page({ path: he ? 'index.html' : 'en/index.html', title: t.title, desc: t.desc, lang: L, body, alts, extra }));
}
home('he'); home('en');

/* ---- blog ---- */
write('blog/index.html', page({
  path: 'blog/index.html', title: 'בלוג לוח חזון: מדריכים, שאלות ורעיונות | Glowboard', desc: 'מדריכים מעשיים ללוח חזון ולמטרות: איך מכינים ויז\'ן בורד, שאלות ורעיונות, ערב עם חברים, לוח זוגי ורשימת מטרות לשנה החדשה.',
  body: `<main class="band dark"><div class="w"><h1 style="font-size:clamp(54px,7vw,92px)">מדריכים ללוח חזון ולמטרות</h1><p class="sub">תוכניות, שאלות ורשימות מוכנות, לנייר או לטלפון.</p><div class="cards">${posts.map(p => card(p, '../')).join('')}</div></div></main>${end}`,
  extra: ld({ '@context': 'https://schema.org', '@type': 'Blog', name: 'הבלוג של Glowboard', url: BASE + 'blog/', inLanguage: 'he', publisher: org })
}));
for (const p of posts) {
  const toc = []; let n = 0;
  let b = p.body.replace(/<h2>(.*?)<\/h2>/g, (_, h) => { const id = 's' + ++n; toc.push([id, h]); return `<h2 id="${id}">${h}</h2>`; });
  b = b.replace('[[toc]]', `<nav class="toc" aria-label="תוכן העניינים">${toc.map(([i, h]) => `<a href="#${i}">${h}</a>`).join('')}</nav>`)
    .replace(/\[\[cta:(.*?)\|(.*?)\]\]/g, (_, h, t) => `<aside class="cta"><div class="k">${h}</div><p>${t}</p><a class="btn" href="${STORE}">הורדה חינם לאייפון</a></aside>`);
  const more = [1, 2, 3].map(k => posts[(posts.indexOf(p) + k) % posts.length]);
  write(p.url, page({
    path: p.url, title: p.seo, desc: p.desc, type: 'article',
    body: `<main><header class="top"><div class="say"><p class="crumb"><a href="index.html">בלוג</a></p><h1>${p.title}</h1><p class="lead">${p.desc}</p><p class="meta">מאת צוות Glowboard. עודכן ב-<time datetime="${p.updated}">${heDate(p.updated)}</time></p></div><div class="mini">${p.tiles.map(t => tile(t, '../')).join('')}</div></header>
<div class="read"><article>${b}</article></div>
<section class="band dark"><div class="w"><h2>להמשיך מכאן</h2><div class="cards">${more.map(m => card(m, '../')).join('')}</div></div></section></main>`,
    extra: ld({ '@context': 'https://schema.org', '@graph': [{ '@type': 'BlogPosting', headline: p.title, description: p.desc, image: `${BASE}assets/${p.tiles[0]}.webp`, datePublished: p.date, dateModified: p.updated, inLanguage: 'he', mainEntityOfPage: BASE + p.url, author: org, publisher: org }, { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Glowboard', item: BASE }, { '@type': 'ListItem', position: 2, name: 'בלוג', item: BASE + 'blog/' }, { '@type': 'ListItem', position: 3, name: p.short }] }] })
  }));
}

/* ---- legal: content/<name>.txt is English, content/<name>.he.txt its Hebrew translation: change both together.
   English stays at privacy.html and terms.html, which the App Store listing and older app versions open. ---- */
for (const [f, en, he] of [
  ['privacy', ['Privacy policy | Glowboard', 'What information the Glowboard app collects, how it is used, and your choices.'], ['מדיניות פרטיות | Glowboard', 'איזה מידע אפליקציית Glowboard אוספת, איך משתמשים בו ומה אפשר לבחור.']],
  ['terms', ['Terms of use | Glowboard', 'The terms for using the Glowboard app.'], ['תנאי שימוש | Glowboard', 'התנאים לשימוש באפליקציית Glowboard.']],
]) {
  const paths = { en: f + '.html', he: `he/${f}.html` };
  const alts = `<link rel="alternate" hreflang="en" href="${BASE}${paths.en}"><link rel="alternate" hreflang="he" href="${BASE}${paths.he}">\n`;
  for (const [lang, [title, desc]] of [['en', en], ['he', he]]) {
    const t = rd(join(src, 'content', f + (lang === 'he' ? '.he' : '') + '.txt'), 'utf8').replace(/<\/?section[^>]*>/g, '').replace(/<div class="wrap">|<\/div>/g, '').replace(/<h2>(.*?)<\/h2>/, '<h1 class="k" style="font-size:60px">$1</h1>').replace('class="meta"', '');
    write(paths[lang], page({ path: paths[lang], title, desc, lang, alts, other: paths[lang === 'he' ? 'en' : 'he'], body: `<main class="read legal"><article>${t}<p id="contact">${lang === 'he' ? 'ליצירת קשר' : 'Contact'}: <a href="mailto:vouchcontact@gmail.com">vouchcontact@gmail.com</a></p></article></main>` }));
  }
}
/* ---- "stop emails" link at the bottom of every email: unsubscribe.html?lang=he#<code>. Stops only after a tap, because mail scanners open links by themselves. ---- */
const stopPage = page({ path: 'unsubscribe.html', title: 'Stop emails | Glowboard', desc: 'Stop emails from Glowboard.', lang: 'en', index: false, body: `<main class="band dark"><div class="w" id="stop">
<h1 style="font-size:64px" data-t="title">Stop emails from Glowboard?</h1>
<p class="sub" data-t="body">You won't get news, tips or offers by email any more. Your account and your board stay as they are.</p>
<p><button class="btn" id="go" type="button" style="border:0;margin-top:22px;cursor:pointer" data-t="go">Stop the emails</button></p>
<p class="sub" id="msg" role="status"></p>
<noscript><p class="sub">Please write to vouchcontact@gmail.com and we will stop them.</p></noscript>
</div></main>
<script>
{
  const SB_URL = '${cfg.supabaseUrl}', SB_KEY = '${cfg.supabaseKey}';
  const he = new URLSearchParams(location.search).get('lang') === 'he';
  const T = he ? {
    title: 'להפסיק את המיילים מ-Glowboard?', body: 'לא יגיעו יותר עדכונים, טיפים ומבצעים במייל. החשבון והלוח נשארים כמו שהם.', go: 'הפסקת המיילים',
    wait: 'רגע…', doneTitle: 'המיילים הופסקו', done: 'אפשר לחזור ולקבל אותם בכל רגע בהגדרות האפליקציה.', bad: 'הקישור לא תקין. אפשר להפסיק את המיילים בהגדרות האפליקציה, או לכתוב ל-vouchcontact@gmail.com.', fail: 'זה לא הצליח. אפשר לנסות שוב בעוד רגע.'
  } : {
    wait: 'One moment…', doneTitle: 'Emails stopped', done: 'You can turn them back on at any time in the app\\'s Settings.', bad: 'This link isn\\'t valid. You can stop the emails in the app\\'s Settings, or write to vouchcontact@gmail.com.', fail: 'That didn\\'t work. Please try again in a moment.'
  };
  const box = document.getElementById('stop'), go = document.getElementById('go'), msg = document.getElementById('msg');
  const part = n => box.querySelector('[data-t=' + n + ']');
  if (he) { document.documentElement.lang = 'he'; document.documentElement.dir = 'rtl'; for (const n of ['title', 'body', 'go']) part(n).textContent = T[n]; }
  const code = location.hash.slice(1);
  const bad = () => { go.style.display = 'none'; part('body').textContent = T.bad; msg.textContent = ''; };
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(code)) bad();
  go.addEventListener('click', async () => {
    go.disabled = true; msg.textContent = T.wait;
    try {
      const r = await fetch(SB_URL + '/rest/v1/rpc/stop_emails', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ code }) });
      if (!r.ok) throw new Error(String(r.status));
      if (await r.json() !== true) return bad();
      go.style.display = 'none'; part('title').textContent = T.doneTitle; part('body').textContent = T.done; msg.textContent = '';
    } catch { go.disabled = false; msg.textContent = T.fail; }
  });
}
</script>` });
write('unsubscribe.html', stopPage);
const nf = page({ path: '404.html', title: 'העמוד לא נמצא | Glowboard', desc: 'העמוד לא נמצא.', index: false, body: `<main class="band dark"><div class="w"><h1 style="font-size:80px">העמוד הזה לא על הלוח</h1><p class="sub"><a href="index.html">לדף הבית</a> או <a href="blog/index.html">למדריכים</a></p></div></main>` });
write('404.html', nf.replace('<head>', `<head>\n<base href="${BASE}">`));

const urls = [['', cfg.published], ['en/', cfg.published], ['blog/', posts.map(p => p.updated).sort().at(-1)], ...posts.map(p => [p.url, p.updated])];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${BASE}${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log('built', urls.length, 'indexed pages');
