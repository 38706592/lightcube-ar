/* 多語言：中文（原文在 config.js）／English／日本語
   ・語言：網址 ?lang=zh|en|ja → 上次選的 → 手機語言（中文＝zh、日文＝ja、其他＝en）
   ・config.js 的內容（板子名稱、題目、人格、鼓勵話）在這裡翻譯；刪掉某塊板子不用改這裡
   ・新增題目或人格時，記得在 en / ja 也補上同一個位置 */
export const LANGS = ['zh', 'en', 'ja'];
export const LANG_LABEL = { zh: '中', en: 'EN', ja: '日' };

function detect() {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) { try { localStorage.setItem('lc_lang', q); } catch (e) {} return q; }
  try { const s = localStorage.getItem('lc_lang'); if (LANGS.includes(s)) return s; } catch (e) {}
  for (const l of navigator.languages || [navigator.language || '']) { const k = String(l).toLowerCase(); if (k.startsWith('zh')) return 'zh'; if (k.startsWith('ja')) return 'ja'; if (k.startsWith('en')) return 'en'; }
  return 'en';
}
export const LANG = typeof location !== 'undefined' ? detect() : 'zh';
export function setLang(l) { try { localStorage.setItem('lc_lang', l); } catch (e) {} const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.href); }

/* ---------- 板子、題目、人格的翻譯 ---------- */
const DATA = {
  en: {
    targets: {
      card: ['Postcard', 'Handed out at the entrance'], poster: ['A1 Key Visual Poster', 'Around campus'], main: ['Key Visual Board', 'Facing the entrance'],
      w1: ['Lightning Panel · Light', 'W wall, panel 1'], w2: ['Lightning Panel · Square', 'W wall, panel 2'], w3: ['Lightning Panel · Particle', 'W wall, panel 3'], w4: ['Lightning Panel · Space', 'W wall, panel 4'],
      x1: ['Banner · Exhibition Overview', 'Inside the main door'], x2: ['Banner · Visitor Guide', 'Inside the main door'], x3: ['Banner · Info Desk', 'Info desk'],
      x4: ['Banner · Main Projection Show', 'Next to the main stage'], x5: ['Banner · Student Projection', 'Student projection area'], x6: ['Banner · Student Works', 'Works display area'], x7: ['Banner · Live Stream', 'Live stream area'],
    },
    types: {
      spark: { name: 'Light Sprite', role: 'The Pioneer', line: 'In the dark, the first light to shine is always you.',
        desc: 'You are the light that flies out at the start of the story. You act on ideas right away and dare to draw the first line on a blank page. People often start moving only after they see you begin.',
        traits: ['Doer', 'Idea maker', 'Starts from zero'] },
      tower: { name: 'Main Tower', role: 'The Guardian', line: 'The whole castle stands because of you.',
        desc: 'You are the tower in the middle of the castle. Steady, reliable, true to your word. When the lights go out, everyone drifts toward you, because where you are, the light comes back.',
        traits: ['Reliable', 'Patient', 'Center of the group'] },
      fire: { name: 'Fireworks', role: 'The Performer', line: 'The moment you show up, the whole room lights up.',
        desc: 'You are the fireworks bursting from the top of the tower. Passionate, direct and contagious, you love sharing joy with everyone. Wherever you are, the mood never goes cold.',
        traits: ['Passionate', 'Contagious', 'Stage presence'] },
      paint: { name: 'Paint Cube', role: 'The Artist', line: 'World too plain? Coloring it is your job.',
        desc: 'You are the cube drenched in paint. Curious and ever-changing, you want a new pattern every beat. You see more colors in the world than others do, and you are happy to paint them for everyone.',
        traits: ['Creative', 'Curious', 'Great taste'] },
      eye: { name: 'Code Eye', role: 'The Solver', line: 'Others see the light. You see how it was written.',
        desc: 'You are the eye hidden in the code. Calm and observant, you always want to know how things work. While others are still amazed, you have already seen the next step.',
        traits: ['Observant', 'Logical', 'Calm'] },
      relay: { name: 'Relay Sprite', role: 'The Connector', line: 'Wherever you land, the light follows.',
        desc: 'You are the sprite hopping between the five towers. You care about your friends and bring people together. Your light is not about shining brightest yourself, but about making everyone shine.',
        traits: ['Loyal friend', 'Warm', 'Team glue'] },
    },
    questions: [
      ['The story starts in total darkness. What should light up first?', ['A light flying out', 'The main tower in the middle', 'Fireworks with a bang', 'Code slowly appearing']],
      ['Cubes grow one by one. Which one do you want to be?', ['The very first one', 'The one at the bottom holding everyone up', 'The one that keeps changing color', 'The one beside them passing the light']],
      ['Fireworks burst from the tower top. What are you doing?', ['Cheering out loud!', 'Filming it to share with friends', 'Watching the colors flow down', 'Wondering how it was made']],
      ['Suddenly the power goes out. You…', ['Fix your own tower', 'Send light to others', 'Find out why it went out', 'Draw something new in the dark']],
      ['If the castle could change its pattern, you would pick…', ['Neat stripes', 'Rainbow gradient', 'Twinkling dots of light', 'Stars lighting up one by one']],
      ['The Code Eye is staring at you. You…', ['Stare right back', 'Say hi to it', 'Strike a pose for it', 'Draw it a new look']],
      ['The camera dives into an endless cube tunnel. You want to…', ['Keep charging forward', 'Remember the way back', 'See what is at the end', 'Find someone to go with']],
      ['Among the five towers, where would you stand?', ['The steadiest one in the very middle', 'The first one to light up', 'Hopping around all of them', 'The top of the tallest one']],
      ['The sky turns into TV static. You think it is…', ['Someone peeking at us', 'An abstract painting', 'A lost signal that needs fixing', 'A new story about to begin']],
      ['The castle cracks open and light shines out. Inside, you hope for…', ['An even bigger fireworks show', 'A pile of new paint', 'A blueprint', 'A group photo of everyone']],
      ['At the end, the sprites go home. What is "home" to you?', ['The main tower', 'Friends going back together', 'The next place to paint', 'The brightest moment']],
      ['At an exhibition, you usually…', ['Rush to the brightest spot', 'See everything in order', 'Study how it was made', 'Chat with people as you go']],
      ['You get a pen that glows. First, you…', ['Draw a new cube', 'Color in an old cube', 'Draw a big explosion', 'Write a name for a friend']],
      ['Which character of 光影立方 (Light · Shadow · Stand · Cube) do you like best?', ['光 Light', '影 Shadow', '立 Stand', '方 Cube']],
    ],
    cheer: { first: 'Your first cube! Your light is starting to glow.', near: (n) => `Collect ${n} more to find out which cube you are.`, unlock: 'Unlocked! Your cube type has appeared.',
      more: (n) => `${n} cubes still hidden. The more you collect, the more accurate your result.`, all: 'All collected! You are a true Light Cube collector.' },
  },
  ja: {
    targets: {
      card: ['ポストカード', '入口で配布'], poster: ['A1 メインビジュアルポスター', '校内各所'], main: ['メインビジュアルボード', '入口の正面'],
      w1: ['稲妻パネル・光', 'Wウォール 1枚目'], w2: ['稲妻パネル・方', 'Wウォール 2枚目'], w3: ['稲妻パネル・粒', 'Wウォール 3枚目'], w4: ['稲妻パネル・空', 'Wウォール 4枚目'],
      x1: ['バナー・展覧会のご紹介', '正門の内側'], x2: ['バナー・観覧のご案内', '正門の内側'], x3: ['バナー・受付', '受付'],
      x4: ['バナー・メインプロジェクションショー', 'メインステージ横'], x5: ['バナー・学生プロジェクション', '学生プロジェクションエリア'], x6: ['バナー・学生作品展', '作品展示エリア'], x7: ['バナー・ライブ配信', 'ライブ配信エリア'],
    },
    types: {
      spark: { name: '光の精霊', role: '開拓者', line: '暗闇で最初に光るのは、きっとあなた。',
        desc: 'あなたは物語の始まりに飛び出す光。思いついたらすぐ動き、真っ白なところに最初の一筆を描ける人。あなたが始めるのを見て、みんなが動き出します。',
        traits: ['行動派', 'アイデアマン', 'ゼロから始められる'] },
      tower: { name: 'メインタワー', role: '守護者', line: 'お城全体を支えているのは、あなた。',
        desc: 'あなたはお城の真ん中に立つタワー。落ち着いていて頼れる、有言実行の人。停電したとき、みんな自然とあなたのそばに集まります。あなたがいれば、光は戻ってくるから。',
        traits: ['頼れる', '忍耐強い', 'みんなの中心'] },
      fire: { name: '花火', role: 'パフォーマー', line: 'あなたが現れると、会場がぱっと明るくなる。',
        desc: 'あなたはタワーの頂上で弾ける花火。情熱的でまっすぐ、まわりを巻き込む力があり、楽しさをみんなに分けたい人。あなたがいる場所は、いつも盛り上がっています。',
        traits: ['情熱的', '巻き込み力', 'ステージ映え'] },
      paint: { name: '絵の具キューブ', role: 'アーティスト', line: '世界が地味すぎる？色を塗るのはあなたの役目。',
        desc: 'あなたは絵の具をかぶったキューブ。好奇心旺盛で気まぐれ、いつも新しい模様を試したい人。人より多くの色が見えていて、それを描いてみんなに見せてくれます。',
        traits: ['クリエイティブ', '好奇心', 'センス抜群'] },
      eye: { name: 'コードの眼', role: '謎解き人', line: 'みんなは光を見る。あなたは光がどう書かれたかを見る。',
        desc: 'あなたはコードの中に隠れた眼。冷静で観察好き、物事の仕組みをいつも知りたい人。みんなが驚いているうちに、あなたはもう次の展開を見抜いています。',
        traits: ['観察力', '論理的', '冷静'] },
      relay: { name: 'リレーの精霊', role: 'つなぐ人', line: 'あなたが跳んだ先に、光が灯る。',
        desc: 'あなたは5つのタワーの間を跳び回る精霊。仲間を大切にし、人と人をつなぐのが得意。自分がいちばん光るより、みんなを光らせるのがあなたの光です。',
        traits: ['仲間思い', 'あたたかい', 'チームの接着剤'] },
    },
    questions: [
      ['物語は真っ暗から始まる。最初に光ってほしいのは？', ['飛び出してくる光', '真ん中のメインタワー', 'ドーンと上がる花火', 'ゆっくり浮かぶコード']],
      ['キューブがひとつずつ育っていく。なりたいのはどれ？', ['いちばん最初に育つキューブ', 'いちばん下でみんなを支えるキューブ', '色が変わり続けるキューブ', '隣で光を渡すキューブ']],
      ['タワーの頂上で花火が弾けた瞬間、あなたは？', ['一緒に叫ぶ！', '撮って友達にシェア', '色が流れ落ちるのを見る', 'どう作ったのか考える']],
      ['急に停電！あなたは？', ['自分のタワーを直す', '光をほかの人に届ける', '停電の原因を探す', '暗いうちに何か描く']],
      ['お城の模様を変えられるなら、どれにする？', ['きれいなストライプ', 'カラフルなグラデーション', 'またたく光の粒', 'ひとつずつ灯る星']],
      ['コードの眼があなたを見ている。あなたは？', ['見つめ返す', 'あいさつする', 'ポーズをとる', '新しいデザインを描いてあげる']],
      ['カメラが果てしないキューブのトンネルへ。あなたは？', ['ひたすら前へ進む', '帰り道を覚えておく', '終わりに何があるか見に行く', '誰かと一緒に進む']],
      ['5つのタワーの中で、立ちたい場所は？', ['真ん中のいちばん安定したタワー', '最初に光るタワー', 'あちこち跳び回る', 'いちばん高いタワーの頂上']],
      ['空がテレビの砂嵐になった。それは何だと思う？', ['誰かがのぞいている', '抽象画', '電波が切れた、直さなきゃ', '新しい物語の始まり']],
      ['お城が割れて光があふれる。中に入っていてほしいのは？', ['もっと大きな花火', '新しい絵の具の山', '設計図', 'みんなの集合写真']],
      ['最後に精霊たちは家に帰る。あなたにとって「家」とは？', ['メインタワー', '一緒に帰る仲間', '次に描く場所', 'いちばん輝いた瞬間']],
      ['展示を見るとき、あなたはいつも？', ['いちばん明るい所へ走る', '順番にひとつずつ見る', 'どう作ったのか研究する', '誰かと話しながら見る']],
      ['光るペンをもらったら、まず何をする？', ['新しいキューブを描く', '古いキューブに色を塗る', '大爆発を描く', '友達に名前を書いてあげる']],
      ['「光影立方」の4文字で、いちばん好きなのは？', ['光', '影', '立', '方']],
    ],
    cheer: { first: '1つ目のキューブ！あなたの光が輝きはじめた。', near: (n) => `あと ${n} 個集めると、あなたがどのキューブかわかります。`, unlock: '解放！あなたのキューブタイプが現れた。',
      more: (n) => `まだ ${n} 個見つかっていません。集めるほど結果が正確になります。`, all: 'コンプリート！あなたは本物の光影立方コレクター。' },
  },
};

/* 把 config.js 的內容換成該語言（中文時不動） */
export function localize(C, lang = LANG) {
  const D = DATA[lang]; if (!D) return;
  for (const t of C.TARGETS) { const v = D.targets[t.id]; if (v) { t.name = v[0]; t.where = v[1]; } }
  for (const [k, T] of Object.entries(C.TYPES)) { const v = D.types[k]; if (v) Object.assign(T, v); }
  C.QUESTIONS.forEach((q, i) => { const v = D.questions[i]; if (!v) return; q.q = v[0]; q.a.forEach((a, j) => { if (v[1][j]) a[0] = v[1][j]; }); });
  Object.assign(C.CHEER, D.cheer);
}
/* 不改 config，只拿某個語言的人格文字（大螢幕用） */
export function typeIn(TYPES, k, lang) { const base = TYPES[k]; const v = DATA[lang] && DATA[lang].types[k]; return v ? { ...base, ...v } : base; }

/* ---------- 介面文字 ---------- */
const UI = {
  zh: {
    scanHint: '把鏡頭對準展板上的方塊', close: '關閉', year: '115 學年度',
    startP: '開啟相機，把鏡頭對準展場裡 <span class="hl">酷卡</span> <span class="hl">海報</span> <span class="hl">展板</span> <span class="hl" style="white-space:nowrap">X 展架</span> 上的方塊，<br>方塊會從畫面裡浮出來。收集 <b id="sNeed">6</b> 塊，到大螢幕揭曉你是哪一種方塊。',
    go: '開啟相機 START AR', book: '方塊圖鑑', gotN: (n, N) => `已收集 ${n} / ${N} →`, site: '光影立方 官網', siteSub: '展覽資訊・3D 展場 →', small: '需允許相機權限｜治平高中 商業與管理群 多媒體技術科',
    startMsg: '要用相機掃描展場裡的方塊', openCam: '開啟相機', bookFirst: '先看圖鑑', school: '治平高中 · 商管群',
    lead: '展場裡藏著 <b id="nT">14</b> 塊方塊。用手機掃描海報和展板上的方塊，把它們收集起來，就能知道<b class="o" style="color:var(--or)">你是哪一種方塊</b>。',
    progress: '收集進度', reset: '↺ 重置進度 RESET', bookBtn: '圖鑑', myCube: '我的方塊', backCam: '回到相機', wallBtn: '手機桌布',
    resetQ: '要重置收集進度嗎？', resetP: '手機上的收集紀錄、回答、方塊人格都會清掉，回到 0 塊重新開始。<br>重新收集滿 6 塊後，可以再到大螢幕揭曉一次。', cancel: '取消', resetDo: '重置',
    wallAlt: '手機桌布', download: '下載', done: '完成', qrHint: '掃描大螢幕上的 QR Code', wallFile: '光影立方_我的方塊.png',
    none: '還沒收集任何方塊', needN: (k) => `還差 ${k} 塊解鎖`, aimQR: '對準大螢幕 QR 揭曉', toScreen: '到大螢幕揭曉', needShort: (k) => `還差 ${k} 塊`, openCamA: '開啟相機',
    already: (nm) => `「${nm}」已經收集過了，找找別塊吧`, qTag: 'QUESTION · 答完題才會繼續掃描',
    unlockMsg: '解鎖了！你的方塊人格已經準備好。<br><b>走到大螢幕前面，用這個相機對準螢幕上的 QR</b>，就會揭曉。',
    flavor: (nm, col) => `這一題，你的光帶有一點<b style="color:${col}">「${nm}」</b>的味道。`, goReveal: '去大螢幕揭曉', seeMine: '看我的方塊', seeBook: '看圖鑑', keepScan: '繼續掃描',
    noMind: '還沒有可以掃描的辨識檔', notHttps: '這個網址不能開相機（要 https 開頭的網址）',
    inApp: '你在 LINE／IG／FB 裡面開的，這裡通常不能開相機。<small>請按右上角「⋯」→「用預設瀏覽器開啟」，改用 Safari 或 Chrome。</small>',
    starting: '啟動中…', opening: '開啟相機中…', denied: '相機權限被拒絕了。<small>到瀏覽器的網站設定把相機改成「允許」，再重新整理。</small>',
    camFail: (m) => '相機開不起來：' + m + '<small>關掉其他用到相機的 App 後再試一次。</small>',
    qrMore: (k) => `這是大螢幕的 QR！再收集 ${k} 塊就能來這裡揭曉`, once: '你的方塊已經在大螢幕揭曉過了，每支手機只能揭曉一次',
    quote: (s) => '「' + s + '」', buddy: (nm, role) => `最合拍的夥伴是 <b>${nm}</b>（${role}），一起看主光雕吧。`,
    wallIos: '長按圖片 →「加入照片」，再到 設定 › 背景圖片 換上。', wallAnd: '按「下載」存到手機，再到 設定 › 桌布 換上。', wallGold: '<br>全部收集的金框限定版', wallAll: (N) => `<br>收集全部 ${N} 塊，可以換成金框限定版。`,
    needScreen: (k) => `還要再收集 ${k} 塊才能上大螢幕`, sendFail: '傳送失敗，請再掃一次大螢幕', demoSend: '（測試模式）沒有連上中繼站，直接揭曉',
    revealing: '揭曉中…抬頭看大螢幕！', taken: '有人比你先掃到了！等大螢幕出現新的 QR 碼再掃一次', sent: '已傳到大螢幕，抬頭看！', camErr: '相機開不起來', needMore: (k) => `還要再收集 ${k} 塊`,
    goScreen: '走到大螢幕前面，用相機對準螢幕上的 QR，就會揭曉！', resetDone: '進度已重置，重新開始收集吧！',
    comeBack: (k) => `再收集 ${k} 塊，就能回來大螢幕揭曉`, welcome: '歡迎！先用相機收集展場裡的方塊吧',
    wpFoot: '治平高中 跆拳道館 ・ 多媒體技術科', langTitle: '語言',
  },
  en: {
    scanHint: 'Point your camera at a cube on the boards', close: 'Close', year: 'Academic Year 115',
    startP: 'Open the camera and point it at the cubes on the <span class="hl">postcard</span> <span class="hl">poster</span> <span class="hl">boards</span> <span class="hl" style="white-space:nowrap">banners</span> around the venue.<br>The cubes will pop out of the screen. Collect <b id="sNeed">6</b>, then reveal your cube type on the big screen.',
    go: 'START AR', book: 'Cube Collection', gotN: (n, N) => `Collected ${n} / ${N} →`, site: 'Light Cube website', siteSub: 'Exhibition info · 3D venue →', small: 'Camera access required | Chih Ping Senior High School · Multimedia Technology',
    startMsg: 'Use your camera to scan the cubes around the venue', openCam: 'Open camera', bookFirst: 'View collection first', school: 'Chih Ping High School',
    lead: '<b id="nT">14</b> cubes are hidden around the venue. Scan the cubes on posters and boards with your phone, collect them, and find out <b class="o" style="color:var(--or)">which cube you are</b>.',
    progress: 'Progress', reset: '↺ RESET PROGRESS', bookBtn: 'Collection', myCube: 'My cube', backCam: 'Back to camera', wallBtn: 'Wallpaper',
    resetQ: 'Reset your progress?', resetP: 'Your collection, answers and cube type on this phone will be cleared, back to 0.<br>After collecting 6 again, you can reveal on the big screen once more.', cancel: 'Cancel', resetDo: 'Reset',
    wallAlt: 'Phone wallpaper', download: 'Download', done: 'Done', qrHint: 'Scan the QR code on the big screen', wallFile: 'LightCube_MyCube.png',
    none: 'No cubes collected yet', needN: (k) => `${k} more to unlock`, aimQR: 'Aim at the big-screen QR', toScreen: 'Reveal on big screen', needShort: (k) => `${k} more`, openCamA: 'Open camera',
    already: (nm) => `"${nm}" is already collected. Find another one!`, qTag: 'QUESTION · Scanning resumes after you answer',
    unlockMsg: 'Unlocked! Your cube type is ready.<br><b>Go to the big screen and point this camera at the QR code on it</b> to reveal.',
    flavor: (nm, col) => `This answer gives your light a touch of <b style="color:${col}">"${nm}"</b>.`, goReveal: 'Reveal on big screen', seeMine: 'See my cube', seeBook: 'Collection', keepScan: 'Keep scanning',
    noMind: 'No scan targets available yet', notHttps: 'The camera cannot open on this address (it must start with https)',
    inApp: 'You opened this inside LINE / IG / FB, where the camera usually cannot open.<small>Tap "⋯" at the top right → "Open in browser", then use Safari or Chrome.</small>',
    starting: 'Starting…', opening: 'Opening camera…', denied: 'Camera access was denied.<small>Set the camera to "Allow" in your browser’s site settings, then reload.</small>',
    camFail: (m) => 'The camera could not start: ' + m + '<small>Close other apps using the camera and try again.</small>',
    qrMore: (k) => `This is the big-screen QR! Collect ${k} more to reveal here.`, once: 'Your cube has already been revealed on the big screen. Each phone can reveal only once.',
    quote: (s) => '“' + s + '”', buddy: (nm, role) => `Your best buddy is <b>${nm}</b> (${role}). Watch the main show together!`,
    wallIos: 'Long-press the image → "Add to Photos", then set it in Settings › Wallpaper.', wallAnd: 'Tap "Download" to save it, then set it in Settings › Wallpaper.', wallGold: '<br>Gold edition for collecting everything', wallAll: (N) => `<br>Collect all ${N} to unlock the gold edition.`,
    needScreen: (k) => `Collect ${k} more before going to the big screen`, sendFail: 'Sending failed. Please scan the big screen again.', demoSend: '(Test mode) Relay not connected, revealing directly',
    revealing: 'Revealing… look up at the big screen!', taken: 'Someone scanned it first! Wait for a new QR code on the big screen and scan again', sent: 'Sent to the big screen. Look up!', camErr: 'The camera could not start', needMore: (k) => `Collect ${k} more`,
    goScreen: 'Go to the big screen and point your camera at its QR code to reveal!', resetDone: 'Progress reset. Start collecting again!',
    comeBack: (k) => `Collect ${k} more, then come back to the big screen to reveal`, welcome: 'Welcome! Start by collecting the cubes around the venue.',
    wpFoot: 'Chih Ping Senior High School · Multimedia Technology', langTitle: 'Language',
  },
  ja: {
    scanHint: 'パネルのキューブにカメラを向けてください', close: '閉じる', year: '2026 年度',
    startP: 'カメラを開き、会場の <span class="hl">ポストカード</span> <span class="hl">ポスター</span> <span class="hl">パネル</span> <span class="hl" style="white-space:nowrap">バナー</span> にあるキューブに向けてください。<br>キューブが画面から飛び出します。<b id="sNeed">6</b> 個集めたら、大型スクリーンであなたのキューブタイプを発表。',
    go: 'カメラを開く START AR', book: 'キューブ図鑑', gotN: (n, N) => `収集 ${n} / ${N} →`, site: '光影立方 公式サイト', siteSub: '展示情報・3D 会場 →', small: 'カメラの許可が必要です｜治平高校 マルチメディア技術科',
    startMsg: 'カメラで会場のキューブをスキャンしましょう', openCam: 'カメラを開く', bookFirst: '先に図鑑を見る', school: '治平高校',
    lead: '会場には <b id="nT">14</b> 個のキューブが隠れています。ポスターやパネルのキューブをスマホでスキャンして集めると、<b class="o" style="color:var(--or)">あなたがどのキューブか</b>がわかります。',
    progress: '収集状況', reset: '↺ リセット RESET', bookBtn: '図鑑', myCube: 'マイキューブ', backCam: 'カメラに戻る', wallBtn: '壁紙',
    resetQ: '収集状況をリセットしますか？', resetP: 'このスマホの収集記録・回答・キューブタイプが消え、0 個からやり直しになります。<br>もう一度 6 個集めると、大型スクリーンでまた発表できます。', cancel: 'キャンセル', resetDo: 'リセット',
    wallAlt: 'スマホ壁紙', download: 'ダウンロード', done: '完了', qrHint: '大型スクリーンの QR コードをスキャン', wallFile: 'LightCube_MyCube.png',
    none: 'まだキューブを集めていません', needN: (k) => `あと ${k} 個で解放`, aimQR: '大型スクリーンの QR に向けて発表', toScreen: '大型スクリーンで発表', needShort: (k) => `あと ${k} 個`, openCamA: 'カメラを開く',
    already: (nm) => `「${nm}」はもう集めました。ほかのキューブを探そう`, qTag: 'QUESTION · 答えるとスキャンを再開します',
    unlockMsg: '解放！あなたのキューブタイプの準備ができました。<br><b>大型スクリーンの前で、このカメラを画面の QR に向けると</b>発表されます。',
    flavor: (nm, col) => `この答えで、あなたの光に<b style="color:${col}">「${nm}」</b>らしさが少し加わりました。`, goReveal: '大型スクリーンで発表', seeMine: 'マイキューブを見る', seeBook: '図鑑を見る', keepScan: 'スキャンを続ける',
    noMind: 'スキャンできるデータがまだありません', notHttps: 'このアドレスではカメラを開けません（https で始まるアドレスが必要です）',
    inApp: 'LINE／IG／FB の中で開いているため、カメラが使えないことがあります。<small>右上の「⋯」→「ブラウザで開く」を押して、Safari または Chrome で開いてください。</small>',
    starting: '起動中…', opening: 'カメラを起動中…', denied: 'カメラの許可が拒否されました。<small>ブラウザのサイト設定でカメラを「許可」にして、再読み込みしてください。</small>',
    camFail: (m) => 'カメラを起動できません：' + m + '<small>カメラを使うほかのアプリを閉じて、もう一度お試しください。</small>',
    qrMore: (k) => `これは大型スクリーンの QR です！あと ${k} 個集めたら、ここで発表できます`, once: 'あなたのキューブはもう大型スクリーンで発表済みです。発表は 1 台につき 1 回までです',
    quote: (s) => '「' + s + '」', buddy: (nm, role) => `相性ぴったりの仲間は <b>${nm}</b>（${role}）。一緒にメインショーを見よう。`,
    wallIos: '画像を長押し →「写真に追加」、設定 › 壁紙 で設定してください。', wallAnd: '「ダウンロード」で保存して、設定 › 壁紙 で設定してください。', wallGold: '<br>コンプリート限定のゴールド版', wallAll: (N) => `<br>全 ${N} 個を集めると、ゴールド版に変わります。`,
    needScreen: (k) => `大型スクリーンで発表するには、あと ${k} 個必要です`, sendFail: '送信に失敗しました。もう一度大型スクリーンをスキャンしてください', demoSend: '（テストモード）中継サーバーにつながらないため、直接発表します',
    revealing: '発表中…大型スクリーンを見て！', taken: 'ほかの人が先にスキャンしました！大型スクリーンに新しいQRコードが出たら、もう一度スキャンしてください', sent: '大型スクリーンに送りました。見上げて！', camErr: 'カメラを起動できません', needMore: (k) => `あと ${k} 個集めてください`,
    goScreen: '大型スクリーンの前で、カメラを画面の QR に向けると発表されます！', resetDone: 'リセットしました。もう一度集めよう！',
    comeBack: (k) => `あと ${k} 個集めたら、大型スクリーンに戻って発表しよう`, welcome: 'ようこそ！まずはカメラで会場のキューブを集めよう',
    wpFoot: '治平高校 テコンドー館 ・ マルチメディア技術科', langTitle: '言語',
  },
};
export function t(key, ...a) { const v = (UI[LANG] && UI[LANG][key]) ?? UI.zh[key]; return typeof v === 'function' ? v(...a) : v; }
export function tIn(lang, key, ...a) { const v = (UI[lang] && UI[lang][key]) ?? UI.zh[key]; return typeof v === 'function' ? v(...a) : v; }

/* 大螢幕文字（三語輪播用） */
export const SCREEN = {
  zh: { title: '你是哪一種方塊？', steps: (n) => [['1', '掃描展場裡的方塊', '海報、展板、X 展架都有'], ['2', '每收集一塊，回答一題', `收集 ${n} 塊就能解鎖`], ['3', '用 AR 相機對準下面的 QR', '你的方塊人格會在這裡揭曉']],
    cta: '收集滿了？用 AR 相機對準 QR', cta2: (c) => '還沒開始？用手機相機掃也可以開始 ・ CODE ' + c, today: (n) => n ? `今天已經有 ${n} 個方塊出現` : '今天的第一個方塊，會是你嗎？',
    place: '治平高中 跆拳道館', newCube: '新的方塊出現了！', all: (n) => `★ 全部 ${n} 塊收集完成！`, got: (n, N) => `收集了 ${n} / ${N} 塊`, buddy: (nm) => `最合拍的夥伴：${nm}`, back: (s) => `${s} 秒後自動回到首頁` },
  en: { title: 'Which cube are you?', steps: (n) => [['1', 'Scan the cubes in the venue', 'On posters, boards and banners'], ['2', 'Answer a question for each cube', `Collect ${n} to unlock`], ['3', 'Point the AR camera at the QR below', 'Your cube type is revealed here']],
    cta: 'Collected enough? Aim your AR camera at the QR', cta2: (c) => 'Not started yet? Scan with your phone camera to begin · CODE ' + c, today: (n) => n ? `${n} cubes have appeared today` : 'Will the first cube of the day be yours?',
    place: 'Chih Ping High School', newCube: 'A new cube has appeared!', all: (n) => `★ All ${n} cubes collected!`, got: (n, N) => `Collected ${n} / ${N}`, buddy: (nm) => `Best buddy: ${nm}`, back: (s) => `Back to home in ${s} s` },
  ja: { title: 'あなたはどのキューブ？', steps: (n) => [['1', '会場のキューブをスキャン', 'ポスター、パネル、バナーにあります'], ['2', '1 個集めるごとに 1 問答える', `${n} 個集めると解放`], ['3', 'AR カメラを下の QR に向ける', 'あなたのキューブタイプがここで発表されます']],
    cta: '集め終わった？AR カメラを QR に向けて', cta2: (c) => 'まだの人はスマホのカメラでスキャンしてスタート ・ CODE ' + c, today: (n) => n ? `今日はもう ${n} 個のキューブが現れました` : '今日最初のキューブは、あなた？',
    place: '治平高校 テコンドー館', newCube: '新しいキューブが現れた！', all: (n) => `★ 全 ${n} 個コンプリート！`, got: (n, N) => `${n} / ${N} 個収集`, buddy: (nm) => `相性ぴったりの仲間：${nm}`, back: (s) => `${s} 秒後にホームに戻ります` },
};
