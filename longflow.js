/* READ · Flow (ported from READ Flow 工具.html, scoped inside #longFlowOverlay) */
(function(){
'use strict';

var OVERLAY_HTML = '<div class="scenery" aria-hidden="true">\n  <div class="stars"></div><div class="moon"></div>\n  <svg viewBox="0 0 1440 460" preserveAspectRatio="none">\n    <path d="M0 210 Q 240 90 520 170 T 1080 150 T 1440 190 V460 H0 Z" fill="#8d7bd8" opacity=".75"/>\n    <path d="M0 300 Q 300 190 640 265 T 1440 285 V460 H0 Z" fill="#6f5cc0" opacity=".9"/>\n    <path d="M0 385 Q 360 300 760 360 T 1440 375 V460 H0 Z" fill="#5847a8"/>\n    <path d="M180 460 C 420 380, 560 420, 760 368 C 960 318, 1120 392, 1300 340" fill="none" stroke="#ffeec2" stroke-width="5" stroke-dasharray="1 22" stroke-linecap="round" opacity=".8"/>\n    <g fill="#4c3d96">\n      <circle cx="150" cy="300" r="34"/><rect x="144" y="318" width="12" height="34" rx="5"/>\n      <circle cx="1255" cy="268" r="42"/><rect x="1248" y="292" width="14" height="40" rx="6"/>\n      <circle cx="1330" cy="300" r="28"/><rect x="1324" y="316" width="11" height="30" rx="5"/>\n      <circle cx="70" cy="345" r="26"/><rect x="64" y="360" width="11" height="28" rx="5"/>\n    </g>\n    <g fill="#ffe9b8"><circle cx="300" cy="402" r="4"/><circle cx="980" cy="420" r="4"/><circle cx="1180" cy="398" r="3.5"/><circle cx="520" cy="432" r="3.5"/></g>\n  </svg>\n</div>\n<div class="wrap">\n\n  <!-- ============ SHELF · 黄昏小径 ============ -->\n  <section id="view-shelf" class="view on">\n    <div class="topbar">\n      <div style="display:flex;align-items:center;gap:8px"><button class="icon-key dark" id="shelfExitBtn" aria-label="返回主页">←</button><span class="pill"><span class="dotlive"></span><b>READ</b></span></div>\n      <div class="top-actions">\n        <button class="icon-key" id="langBtn" aria-label="切换语言">文</button>\n        <button class="icon-key plus" id="plusBtn" aria-label="新建文章">＋</button>\n        <div class="lang-menu" id="langMenu"></div>\n      </div>\n    </div>\n    <div class="shelf-hero" id="shelfHero"></div>\n    <div class="cards" id="cards"></div>\n  </section>\n\n  <!-- ============ CREATE · 手帐 ============ -->\n  <section id="view-create" class="view">\n    <div class="back-row"><button class="icon-key dark" data-back="shelf" aria-label="返回">←</button>\n      <span class="pill"><b>NEW</b> · 新的一页</span></div>\n    <div class="paper journal"><span class="tape" aria-hidden="true"></span>\n      <div class="field-label">Title · 标题</div>\n      <input type="text" id="newTitle" placeholder="给这一页起个名字">\n      <div class="field-label">Text · 粘贴长文</div>\n      <textarea id="newText" rows="6" placeholder="Paste a long text here…\n按 Enter 换行即可自由分段"></textarea>\n      <div class="field-label" id="splitLabel">点句子 = 精读 ★</div>\n      <div class="sent-blocks" id="sentBlocks"></div>\n      <div class="field-label">JSON · 粘回 AI 的讲解</div>\n      <textarea id="jsonBox" rows="4" placeholder=\'{"deep":[…]}\'></textarea>\n    </div>\n    <div style="height:30px"></div>\n  </section>\n\n  <!-- ============ PREVIEW · 笔记本 ============ -->\n  <section id="view-preview" class="view">\n    <div class="back-row"><button class="icon-key dark" data-back="shelf" aria-label="返回">←</button>\n      <span class="pill" id="pvCrumb">PREVIEW</span>\n      <button class="edit-key" id="editToggle">✎ 编辑</button></div>\n    <h2 class="page-title" id="pvTitle"></h2>\n    <p class="tiny-note" id="modeNote"></p>\n    <div id="editPanel"></div>\n    <div class="notebook-wrap">\n      <div class="paper preview-sheet holes" id="previewList"></div>\n    </div>\n    <div style="height:30px"></div>\n  </section>\n\n  <!-- ============ FLOW ============ -->\n  <section id="view-flow" class="view">\n    <div class="flow-head">\n      <button class="icon-key dark" id="flowExit" aria-label="退出">✕</button>\n      <span class="where" id="flowWhere"></span>\n      <div class="ring-wrap" id="ringWrap" aria-label="进度">\n        <svg width="54" height="54"><circle cx="27" cy="27" r="22" fill="none" stroke="rgba(255,250,240,.25)" stroke-width="3.5"/>\n        <circle id="ringArc" cx="27" cy="27" r="22" fill="none" stroke="#ffe9b8" stroke-width="3.5"\n          stroke-linecap="round" stroke-dasharray="138.2" stroke-dashoffset="138.2" style="transition:stroke-dashoffset .7s ease"/></svg>\n        <span class="ring-num" id="ringNum"></span>\n      </div>\n    </div>\n    <div class="stage"><div id="stageBody"></div></div>\n    <div style="height:40px"></div>\n  </section>\n\n  <!-- ============ DESK ============ -->\n  <section id="view-desk" class="view">\n    <div class="back-row"><button class="icon-key dark" data-back="preview" aria-label="返回">←</button>\n      <span class="pill"><b>DESK</b></span></div>\n    <h2 class="page-title" id="deskTitle"></h2>\n    <div id="deskList"></div>\n    <div style="height:30px"></div>\n  </section>\n\n  <!-- ============ FINISH ============ -->\n  <section id="view-finish" class="view">\n    <div class="finish">\n      <div id="finishNene"></div>\n      <div class="paper finish-card"><span class="tape" aria-hidden="true"></span>\n        <div class="big">这一篇，嚼完了。</div>\n        <p id="finishNote"></p>\n      </div>\n    </div>\n  </section>\n\n  <!-- ============ AWARD · 读满揭晓 ============ -->\n  <section id="view-award" class="view">\n    <div class="award-stage">\n      <div class="award-kicker">嚼完啦 · 获得一枚贴纸</div>\n      <div class="award-glow">\n        <div class="award-rays" aria-hidden="true"></div>\n        <div class="award-halo" aria-hidden="true"></div>\n        <div class="award-spark" id="awardSpark" aria-hidden="true"></div>\n        <div class="award-badge-pop" id="awardBadge"></div>\n      </div>\n      <div class="award-title" id="awardTitle"></div>\n      <div class="award-sub" id="awardSub"></div>\n      <div class="award-nene" id="awardNene"></div>\n    </div>\n  </section>\n</div>\n\n<div class="bottom-bar" id="bottomBar" style="display:none"><div class="inner" id="bottomInner"></div></div>\n<div class="toast" id="toast"></div>';
var overlay = null;
var isOpen = false;
var flowSessionStart = 0;

function getBridge(){
  return window.__neneFlowBridge || null;
}

function ensureMounted(){
  if (overlay && overlay.dataset.flowMounted === '1') return overlay;
  overlay = document.getElementById('longFlowOverlay');
  if (!overlay) {
    overlay = document.createElement('section');
    overlay.id = 'longFlowOverlay';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);
  }
  overlay.innerHTML = OVERLAY_HTML;
  overlay.dataset.flowMounted = '1';
  overlay.dataset.view = 'shelf';
  return overlay;
}

ensureMounted();

/* ================= SEED DATA ================= */
/* ================= DATA ================= */
var LANGS={en:{label:'English',short:'英',side:'EN'},ja:{label:'日本語',short:'日',side:'JA'},ko:{label:'한국어',short:'韩',side:'KO'}};
function S(text,zh,chunks,deep){return{text:text,zh:zh,chunks:chunks,deep:!!deep,deepData:deep||null}}
var ARTICLES={
en:[
 {id:'en1',title:'The Quiet Art of Walking Alone',desk:3,flow:2,sents:[
  S('The city wakes before the sun, but the river is already moving.','城市在太阳之前醒来，可河水早已在流动。',['The city wakes','before the sun,','but the river','is already moving.']),
  S('I walk without a destination, letting the streets decide for me.','我没有目的地地走着，让街道替我决定去向。',['I walk','without a destination,','letting the streets','decide for me.'],{
    segs:[{zh:'我没有目的地地走着',orig:'I walk without a destination'},{zh:'，让街道',orig:'letting the streets'},{zh:'替我决定去向',orig:'decide for me'}],
    hints:[{t:'without a destination',zh:'没有目的地'},{t:'letting … decide',zh:'让……来决定'},{t:'for me',zh:'替我'}],
    pattern:'without … , letting …',
    teachSteps:[
      {say:'我们先把这句拆开看。它在说：一个人没目的地走着，把去哪儿交给街道。先亮起来的 without a destination——without 就是「没有」，后面直接放你没有的东西，整块就是「没有目的地」，不用绕一整句去说。',hl:'without a destination'},
      {say:'再看逗号后面：letting the streets decide。letting 是「让」，后面紧跟「谁 + 做什么」——让街道决定。逗号前是人在走，逗号后是他把决定权松开手，两边就这么连上了。',hl:'letting the streets decide'},
      {say:'连起来读一遍：我走着（主干）→ 没有目的地（什么状态）→ 让街道替我决定（顺手放手）。这句的放松感，就是一层一层这样搭出来的。',hl:'I walk without a destination, letting the streets decide for me'}],
    examples:[
      {en:'She left <mark>without a word</mark>, <mark>letting</mark> the door close behind her.',zh:'她一句话没说就走了，任由门在身后关上。',say:'同一个搭法，换个场面：她离开时什么都没带走，连一句话都没有——without a word，还是「没有 + 东西」。'},
      {en:'He sat <mark>without a plan</mark>, <mark>letting</mark> the afternoon unfold.',zh:'他没有计划地坐着，让下午自己展开。',say:'再换一个：没有计划地坐着，把下午交给下午自己。letting 后面还是「谁 + 做什么」。'},
      {en:'We drove <mark>without a map</mark>, <mark>letting</mark> the road choose for us.',zh:'我们没带地图开着车，让路替我们选。',say:'最后一个：没带地图开车，让路来选。钥匙还是同一把，只是换了个口袋。'}],
    flipSay:'接下来换个说法，意思不变。点下面这句——只有亮起来的那一小块在变，其余都安安静静的。',
    variants:[
      'I walk <mark>without a destination</mark>, letting the streets decide for me.',
      'I walk <mark>with nowhere to be</mark>, letting the streets decide for me.',
      'I walk <mark>just to walk</mark>, letting the streets decide for me.',
      'I walk without a destination, <mark>trusting the streets</mark> to decide for me.'],
    scenes:[
      {scene:'周末去哪',say:'周五下班，朋友问你周六有什么安排，你其实什么都没定，只想随便走走时——',lines:[['A','Any plans for Saturday?','周六有什么安排？'],['B','Not really. I might just walk <mark>without a destination</mark>, <mark>letting</mark> the city decide for me.','没什么。可能就没目的地走走，让城市替我决定。']]},
      {scene:'放下攻略',say:'旅行第三天，攻略排得满满的，你想把今天还给街道自己时——',lines:[['A','Should we follow the guidebook today?','今天要按攻略走吗？'],['B','Let’s skip it. Walk <mark>without a plan</mark>, <mark>letting</mark> the streets surprise us.','跳过吧。没计划地走，让街道给我们惊喜。']]}],
    closeSay:'这一句先嚼到这里。下次你没目的地走在街上，它会自己冒出来。'
  }),
  S('A baker lifts the shutter, and the smell of warm bread spills into the cold air.','面包师拉起卷帘门，热面包的香气漫进冷空气里。',['A baker lifts the shutter,','and the smell','of warm bread','spills into the cold air.']),
  S('For a moment, nobody needs anything from anyone else.','有那么一刻，谁也不需要从谁那里得到什么。',['For a moment,','nobody needs','anything','from anyone else.']),
  S('It is not loneliness; it is the rare feeling of being unobserved.','这不是孤独，这是难得的、不被注视的感觉。',['It is not loneliness;','it is the rare feeling','of being unobserved.'],{
    segs:[{zh:'这不是孤独',orig:'It is not loneliness'},{zh:'，这是难得的',orig:'it is the rare feeling'},{zh:'不被注视的感觉',orig:'of being unobserved'}],
    hints:[{t:'It is not …; it is …',zh:'这不是……，这是……'},{t:'the rare feeling of …',zh:'难得的……的感觉'},{t:'being unobserved',zh:'不被注视'}],
    pattern:'It is not … ; it is …',
    teachSteps:[
      {say:'我们来拆这句。它在说：一个人待着，没人看他，他反而觉得自由。先看前半句 It is not loneliness——先把一个误会轻轻推开：这不是孤独。',hl:'It is not loneliness'},
      {say:'分号后面才是他真正想说的：the rare feeling of being unobserved。feeling 是「感觉」，of 后面接 being unobserved，「不被注视」这个状态就被装进了感觉里；rare 是「难得的」。',hl:'the rare feeling of being unobserved'},
      {say:'连起来：不是孤独（推开误会）→ 是难得的不被注视的感觉（放下真心话）。先摇头、再点头，语气就慢下来了，整句的安静就是这么来的。',hl:'It is not loneliness; it is the rare feeling of being unobserved'}],
    examples:[
      {en:'It is <mark>not silence</mark>; it is <mark>the feeling of being</mark> at peace.',zh:'这不是沉默，这是安宁的感觉。',say:'同一个搭法：先推开「沉默」，再放下「安宁的感觉」。'},
      {en:'It is <mark>not luck</mark>; it is <mark>the rare feeling of being</mark> ready.',zh:'这不是运气，这是难得的、准备好了的感觉。',say:'再换一个：不是运气，是准备好了的感觉。先否定、再肯定，节奏不变。'},
      {en:'It is <mark>not escape</mark>; it is <mark>the feeling of being</mark> yourself again.',zh:'这不是逃避，这是重新做回自己的感觉。',say:'最后一个：不是逃避，是做回自己。分号像一次深呼吸，停一下再说真心话。'}],
    flipSay:'意思不变，只换中间那块。点这句，看「不被注视」还能怎么说——亮起来的就是换掉的地方。',
    variants:[
      'It is the rare feeling of <mark>being unobserved</mark>.',
      'It is the rare feeling of <mark>being invisible</mark>.',
      'It is the rare feeling of <mark>belonging to no one</mark>.',
      'It is the rare feeling of <mark>being unobserved</mark>.'],
    scenes:[
      {scene:'独自旅行',say:'朋友听说你一个人去旅行，担心你孤单，你想把那种自由说清楚时——',lines:[['A','Don’t you get lonely travelling alone?','一个人旅行不孤单吗？'],['B','<mark>It is not loneliness</mark>; it is <mark>the rare feeling of being unobserved</mark>.','这不是孤独，这是难得的不被注视的感觉。']]},
      {scene:'清晨咖啡馆',say:'清晨的咖啡馆，老板好奇你为什么总这么早来，你想说说没人认识你的舒服时——',lines:[['A','You always come here so early.','你总这么早来。'],['B','I love <mark>the feeling of being</mark> unknown for a while.','我喜欢有一阵子没人认识我的感觉。']]}],
    closeSay:'这一句先嚼到这里。清晨没人认识你的那一刻，它会回来找你。'
  }),
  S('My thoughts, usually so loud, begin to arrange themselves in order.','我那些通常很吵的念头，开始自己排起队来。',['My thoughts,','usually so loud,','begin to arrange themselves','in order.']),
  S('By the time the light turns gold, I have already forgiven the day in advance.','等光变成金色时，我已经提前原谅了这一天。',['By the time','the light turns gold,','I have already forgiven','the day in advance.']),
  S('I return home with empty hands and a quieter mind.','我空着手回家，心却安静了许多。',['I return home','with empty hands','and a quieter mind.'])
 ]},
 {id:'en2',title:'Notes on a Slow Morning',desk:4,flow:4,sents:[
  S('The kettle hums before anyone speaks.','水壶在任何人开口之前先哼起歌来。',['The kettle hums','before anyone speaks.']),
  S('Steam fogs the window, and the street outside softens.','蒸汽蒙住窗户，外面的街道变得柔和。',['Steam fogs the window,','and the street outside','softens.']),
  S('I read the same page twice, not because it is hard, but because it is kind.','同一页我读了两遍，不是因为它难，而是因为它温柔。',['I read the same page twice,','not because it is hard,','but because it is kind.']),
  S('Nothing is finished, and somehow that feels like enough.','什么都没做完，可不知怎的，这已经足够了。',['Nothing is finished,','and somehow','that feels like enough.'])
 ]},
 {id:'en3',title:'What the Sea Keeps',desk:0,flow:0,sents:[
  S('Every shell on this beach was once a small, busy house.','这片海滩上的每枚贝壳，都曾是一间忙碌的小房子。',['Every shell on this beach','was once','a small, busy house.']),
  S('The tide returns what it borrowed, but never in the same place.','潮汐会归还它借走的东西，却从不在同一个地方。',['The tide returns','what it borrowed,','but never','in the same place.']),
  S('We walk the line where the water forgets the sand.','我们走在水忘记沙子的那条线上。',['We walk the line','where the water','forgets the sand.'])
 ]}
],
ja:[
 {id:'ja1',title:'朝の駅で',desk:2,flow:1,sents:[
  S('朝の駅は、まだ半分眠っている。','清晨的车站，还半睡半醒。',['朝の駅は、','まだ半分','眠っている。']),
  S('電車を待つ人たちは、誰も急いでいないふりをしている。','等电车的人们，都装作一点也不着急。',['電車を待つ人たちは、','誰も急いでいない','ふりをしている。'],{
    segs:[{zh:'等电车的人们',orig:'電車を待つ人たちは'},{zh:'，都装作',orig:'ふりをしている'},{zh:'一点也不着急',orig:'誰も急いでいない'}],
    hints:[{t:'〜を待つ人たち',zh:'等待……的人们'},{t:'誰も〜ない',zh:'谁也不……'},{t:'ふりをしている',zh:'装作……的样子'}],
    pattern:'誰も〜ない + ふりをしている',
    teachSteps:[
      {say:'我们来拆这句。它在说：等电车的人明明赶时间，却都装作不急。先看誰も急いでいない——誰も 是「谁也」，后面跟上「不急」，合起来就是「谁也不着急」。',hl:'誰も急いでいない'},
      {say:'句尾的ふりをしている 是「装作……的样子」。前面那整块「谁也不急」，就是他们装出来的样子——装的内容，放在ふり的前面。',hl:'ふりをしている'},
      {say:'连起来：等电车的人（谁）→ 谁也不急（装出来的样子）→ 正在装（句尾落点）。日语把最重要的态度放在最后，要听到句尾，意思才完整。',hl:'電車を待つ人たちは、誰も急いでいないふりをしている'}],
    examples:[
      {en:'彼は<mark>聞いていないふりをしている</mark>。',zh:'他装作没在听。',say:'同一个搭法：装作没在听——装的内容「没在听」还是放在ふり前面。'},
      {en:'<mark>誰も</mark>そのことを<mark>知らない</mark>。',zh:'谁也不知道那件事。',say:'再看誰も：后面跟「不知道」，就是「谁也不知道」。'},
      {en:'彼女は<mark>平気なふりをして</mark>笑った。',zh:'她装作没事，笑了笑。',say:'最后一个：装作没事地笑了。ふりをして 后面还能接着说她做了什么。'}],
    flipSay:'意思不变，只换一小块。点这句，看「装作不急」还能怎么说——亮起来的就是换掉的地方。',
    variants:['誰も急いでいない<mark>ふりをしている</mark>。','誰も急いでいない<mark>ように見える</mark>。','みんな<mark>落ち着いているふり</mark>をしている。','誰も急いでいない<mark>ふりをしている</mark>。'],
    scenes:[
      {scene:'駅のホーム',say:'站台上，朋友感叹大家都好沉着，你想轻轻戳破这层体面时——',lines:[['A','みんな落ち着いてるね。','大家都很沉着呢。'],['B','うん、<mark>急いでいないふり</mark>をしてるだけだよ。','嗯，只是装作不急罢了。']]},
      {scene:'会議の前',say:'开会前五分钟，同事问你紧不紧张，你其实手心冒汗却想嘴硬时——',lines:[['A','緊張してる？','紧张吗？'],['B','<mark>平気なふり</mark>をしてる。','我在装作没事。']]}],
    closeSay:'这一句先嚼到这里。下次在站台上看大家装沉着，你会想起它。'
  }),
  S('アナウンスが流れると、全員が同時に顔を上げる。','广播一响，所有人同时抬起头。',['アナウンスが流れると、','全員が同時に','顔を上げる。']),
  S('その一瞬だけ、知らない人同士が同じ方向を見ている。','只有那一瞬，陌生人们看着同一个方向。',['その一瞬だけ、','知らない人同士が','同じ方向を見ている。'])
 ]},
 {id:'ja2',title:'雨上がりの路地',desk:0,flow:0,sents:[
  S('雨上がりの路地は、石畳が光っている。','雨后的小巷，石板路闪着光。',['雨上がりの路地は、','石畳が','光っている。']),
  S('猫が一匹、濡れた塀の上を歩いていく。','一只猫走过潮湿的墙头。',['猫が一匹、','濡れた塀の上を','歩いていく。']),
  S('どこかで、夕ごはんの匂いがした。','不知哪里，飘来了晚饭的香气。',['どこかで、','夕ごはんの匂いが','した。'])
 ]}
],
ko:[
 {id:'ko1',title:'저녁의 골목',desk:1,flow:3,sents:[
  S('저녁의 골목에는 밥 짓는 냄새가 난다.','傍晚的小巷里，飘着煮饭的香气。',['저녁의 골목에는','밥 짓는 냄새가','난다.']),
  S('창문마다 불빛이 켜지고, 하루가 천천히 접힌다.','每扇窗都亮起灯，一天慢慢被折叠起来。',['창문마다 불빛이 켜지고,','하루가 천천히','접힌다.'],{
    segs:[{zh:'每扇窗都亮起灯',orig:'창문마다 불빛이 켜지고'},{zh:'，一天慢慢',orig:'하루가 천천히'},{zh:'被折叠起来',orig:'접힌다'}],
    hints:[{t:'창문마다',zh:'每扇窗'},{t:'불빛이 켜지고',zh:'灯光亮起，并且…'},{t:'천천히 접힌다',zh:'慢慢被折叠'}],
    pattern:'-마다 … -고 …',
    teachSteps:[
      {say:'我们来拆这句。它在说：傍晚每扇窗亮起灯，一天慢慢收尾。先看창문마다——마다 接在东西后面就是「每……」，창문마다 是「每扇窗」，一扇一扇亮起来，画面自己就动了。',hl:'창문마다'},
      {say:'中间的불빛이 켜지고 是「灯光亮起，并且……」。-고 把前后两个画面轻轻连上：这边灯亮了，那边一天正在收尾。',hl:'불빛이 켜지고'},
      {say:'最后접힌다 是「被折叠起来」——一天像一封信，慢慢被折好收起。连起来：每扇窗亮灯（画面一）→ 一天慢慢被折叠（画面二），傍晚就这样安静下来了。',hl:'하루가 천천히 접힌다'}],
    examples:[
      {en:'<mark>집마다</mark> 웃음소리가 난다.',zh:'每户人家都传出笑声。',say:'同一个搭法：집마다 是「每户人家」，笑声一家一家传出来。'},
      {en:'해가 지고, 거리가 <mark>조용해진다</mark>.',zh:'太阳落下，街道安静下来。',say:'再看 -고：太阳落下，并且街道安静下来，两个画面轻轻接上。'},
      {en:'책이 <mark>접히고</mark> 가방에 들어간다.',zh:'书被合上，放进包里。',say:'最后一个：书被合上、放进包里。접히고 还是那个「被折叠」。'}],
    flipSay:'意思不变，只换最后那块。点这句，看「一天被折叠」还能怎么说——亮起来的就是换掉的地方。',
    variants:['하루가 천천히 <mark>접힌다</mark>.','하루가 천천히 <mark>저문다</mark>.','하루가 천천히 <mark>마무리된다</mark>.','하루가 천천히 <mark>접힌다</mark>.'],
    scenes:[
      {scene:'집에 돌아오는 길',say:'下班路上抬头，看见整栋楼的窗户一扇扇亮起来，想跟同行的人说一句时——',lines:[['A','벌써 저녁이네.','已经是傍晚了啊。'],['B','응, <mark>창문마다</mark> 불빛이 켜지고 있어.','嗯，每扇窗都亮起灯了。']]},
      {scene:'하루를 마치며',say:'晚上朋友问你今天过得怎么样，你想形容那种慢慢收尾、安安静静的感觉时——',lines:[['A','오늘 어땠어?','今天怎么样？'],['B','하루가 천천히 <mark>접히는</mark> 기분이야.','感觉一天正慢慢被折叠起来。']]}],
    closeSay:'这一句先嚼到这里。今晚回家路上抬头看窗户，它会亮起来。'
  }),
  S('나는 서두르지 않고 집으로 향한다.','我不慌不忙地朝家走去。',['나는 서두르지 않고','집으로 향한다.']),
  S('오늘도 무사히 지나갔다는 생각이 든다.','心里想：今天也平安地过去了。',['오늘도 무사히','지나갔다는 생각이','든다.'])
 ]},
 {id:'ko2',title:'바닷가 마을',desk:0,flow:0,sents:[
  S('바닷가 마을의 아침은 갈매기 소리로 시작된다.','海边村庄的清晨，从海鸥的叫声开始。',['바닷가 마을의 아침은','갈매기 소리로','시작된다.']),
  S('어부들은 이미 바다로 나간 뒤였다.','渔夫们已经出海了。',['어부들은 이미','바다로 나간','뒤였다.']),
  S('남은 것은 젖은 그물과 소금 냄새뿐이다.','剩下的只有潮湿的渔网和盐的味道。',['남은 것은','젖은 그물과','소금 냄새뿐이다.'])
 ]}
]};

/* ================= BRIDGE ADAPTER ================= */
function countWords(text){
  var t = String(text || '').trim();
  if (!t) return 0;
  return t.split(/\s+/).filter(Boolean).length;
}

function estimateDeskDone(rec, sents){
  if (!sents.length) return 0;
  var wi = Number(rec.wordIdx || 0);
  if (wi <= 0) return 0;
  var totalWords = countWords(rec.text || sents.map(function(s){return s.text}).join(' '));
  if (totalWords <= 0) return 0;
  return Math.min(sents.length, Math.max(0, Math.round(wi / totalWords * sents.length)));
}

function shelfRecordToFlow(rec){
  var lang = (rec.lang === 'ja' || rec.lang === 'ko') ? rec.lang : 'en';
  var sents = [];
  if (Array.isArray(rec.flowSents) && rec.flowSents.length) {
    sents = rec.flowSents.map(function(s){
      return {
        text: String(s.text || ''),
        zh: String(s.zh || ''),
        chunks: Array.isArray(s.chunks) && s.chunks.length ? s.chunks : chunkify(String(s.text || '')),
        deep: !!s.deep,
        deepData: s.deepData || null
      };
    });
  } else if (Array.isArray(rec.flowSegments) && rec.flowSegments.length) {
    sents = rec.flowSegments.map(function(seg){
      var t = String(seg.text || seg || '').trim();
      return { text: t, zh: String(seg.zh || ''), chunks: chunkify(t), deep: !!seg.deep, deepData: seg.deepData || null };
    }).filter(function(s){ return s.text; });
  } else if (rec.text) {
    sents = splitText(String(rec.text)).map(function(t){
      return { text: t, zh: '', chunks: chunkify(t), deep: false, deepData: null };
    });
  }
  var flowDone = 0;
  if (rec.progress && rec.progress.flow && typeof rec.progress.flow.cursor === 'number') {
    flowDone = rec.progress.flow.cursor;
  } else if (typeof rec.flowDone === 'number') {
    flowDone = rec.flowDone;
  }
  var deskDone = (typeof rec.deskDone === 'number') ? rec.deskDone : estimateDeskDone(rec, sents);
  return {
    id: String(rec.id || ('u' + Date.now())),
    title: String(rec.title || 'Untitled'),
    lang: lang,
    rawText: String(rec.text || sents.map(function(s){ return s.text }).join(' ')),
    desk: Math.min(sents.length, Math.max(0, deskDone)),
    flow: Math.min(sents.length, Math.max(0, flowDone)),
    sents: sents,
    stickers: Array.isArray(rec.stickers) ? rec.stickers.slice() : [],
    awardBadges: Array.isArray(rec.awardBadges) ? rec.awardBadges.slice() : [],
    awardFlow: !!rec.awardFlow,
    awardDesk: !!rec.awardDesk,
    wordIdx: Number(rec.wordIdx || 0),
    createdAt: Number(rec.createdAt || Date.now()),
    updatedAt: Number(rec.updatedAt || Date.now())
  };
}

function flowToShelfRecord(a, existing, lang){
  var base = existing ? Object.assign({}, existing) : {
    id: a.id,
    lang: lang,
    wordIdx: 0,
    highlights: [],
    completedPages: [],
    createdAt: a.createdAt || Date.now()
  };
  var fullText = a.rawText && a.rawText.trim()
    ? a.rawText.trim()
    : a.sents.map(function(s){ return s.text }).join(' ');
  base.id = a.id;
  base.title = a.title;
  base.lang = lang;
  base.text = fullText;
  base.flowSents = a.sents;
  base.flowSegments = a.sents.map(function(s){ return s.text });
  base.flowDone = a.flow;
  base.deskDone = a.desk;
  base.stickers = a.stickers || [];
  base.awardBadges = a.awardBadges || [];
  base.awardFlow = !!a.awardFlow;
  base.awardDesk = !!a.awardDesk;
  base.progress = Object.assign({}, base.progress || {});
  base.progress.flow = {
    cursor: a.flow,
    total: a.sents.length,
    updatedAt: Date.now()
  };
  base.updatedAt = a.updatedAt || Date.now();
  return base;
}

var SEED_BY_LANG = {};
['en','ja','ko'].forEach(function(k){
  SEED_BY_LANG[k] = (ARTICLES[k] || []).map(function(a){
    return JSON.parse(JSON.stringify(a));
  });
});

function loadFromBridge(){
  var br = getBridge();
  if (!br || typeof br.getShelf !== 'function') return;
  var shelf = br.getShelf();
  if (!Array.isArray(shelf)) return;
  ['en','ja','ko'].forEach(function(k){
    var matched = shelf.filter(function(rec){
      var rl = (rec.lang === 'ja' || rec.lang === 'ko') ? rec.lang : 'en';
      return rl === k;
    }).map(shelfRecordToFlow);
    if (matched.length > 0) {
      ARTICLES[k] = matched;
    } else if (SEED_BY_LANG[k] && SEED_BY_LANG[k].length) {
      ARTICLES[k] = SEED_BY_LANG[k].map(function(a){ return JSON.parse(JSON.stringify(a)); });
    }
  });
  Object.keys(ARTICLES).forEach(function(k){
    ARTICLES[k].forEach(function(a){
      if (a.sents.length && a.flow >= a.sents.length && a.awardFlow !== false) a.awardFlow = a.awardFlow || false;
      if (a.sents.length && a.desk >= a.sents.length && a.awardDesk !== false) a.awardDesk = a.awardDesk || false;
    });
  });
}

function syncAllToBridge(){
  var br = getBridge();
  if (!br || typeof br.saveShelf !== 'function') return;
  var currentShelf = Array.isArray(br.getShelf && br.getShelf()) ? br.getShelf() : [];
  var byId = {};
  currentShelf.forEach(function(r){ if (r && r.id) byId[String(r.id)] = r; });
  var next = [];
  var seen = {};
  ['en','ja','ko'].forEach(function(k){
    (ARTICLES[k] || []).forEach(function(a){
      var rec = flowToShelfRecord(a, byId[String(a.id)], k);
      next.push(rec);
      seen[String(a.id)] = 1;
    });
  });
  currentShelf.forEach(function(r){
    if (r && r.id && !seen[String(r.id)]) next.push(r);
  });
  br.saveShelf(next);
}

function logFlowTick(a, steps){
  var br = getBridge();
  if (!br || typeof br.logActivity !== 'function') return;
  try {
    br.logActivity({
      mode: 'flow',
      lang: state.lang,
      articleId: a ? a.id : '',
      steps: steps || 0,
      durationMs: 0
    });
  } catch(e) {}
}

function flushFlowSession(){
  if (!flowSessionStart) return;
  var elapsed = Math.max(0, Date.now() - flowSessionStart);
  flowSessionStart = 0;
  var br = getBridge();
  if (!br || typeof br.logActivity !== 'function' || elapsed < 2000) return;
  try {
    br.logActivity({
      mode: 'flow',
      lang: state.lang,
      articleId: state.article ? state.article.id : '',
      durationMs: elapsed
    });
  } catch(e) {}
}

/* ================= CORE PROTOTYPE ================= */
/* ================= CHARACTER (single replaceable component) =================
   Every appearance goes through characterSVG(pose). Poses: 'idle' | 'think' | 'hand' | 'jump'.
   To swap in hand-drawn art later, replace ONLY the SVG returned below — e.g. return an
   <img src="assets/character-'+pose+'.png"> per pose, or layered art animated by the
   .character.pose-* classes. Callers and layout sizing (.nene rules) stay untouched. */
var CHARACTER_NAME='Nene';
var NENE_PEEK_IMG='data:image/png;base64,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';
function characterSVG(pose){
  var p=['idle','think','hand','jump'].indexOf(pose)>-1?pose:'idle';
  var legacy=p==='idle'?'bob':p;
  return '<svg class="character nene pose-'+p+' '+legacy+'" data-pose="'+p+'" viewBox="0 0 120 122" role="img" aria-label="'+CHARACTER_NAME+'">'+
  '<rect x="86" y="58" width="24" height="34" rx="10" fill="#5f7042" stroke="#43302a" stroke-width="3"/>'+
  '<rect x="92" y="50" width="12" height="12" rx="5" fill="#7d9157" stroke="#43302a" stroke-width="3"/>'+
  '<circle cx="31" cy="33" r="17" fill="#fff3dd" stroke="#43302a" stroke-width="3"/>'+
  '<circle cx="89" cy="33" r="17" fill="#fff3dd" stroke="#43302a" stroke-width="3"/>'+
  '<g stroke="#43302a" stroke-width="3" stroke-linecap="round"><path d="M31 24v18M23 33h16M25 27l12 12M37 27L25 39"/></g>'+
  '<g stroke="#43302a" stroke-width="3" stroke-linecap="round"><path d="M89 24v18M81 33h16M83 27l12 12M95 27L83 39"/></g>'+
  '<circle cx="31" cy="33" r="4.5" fill="#d94a1e"/><circle cx="89" cy="33" r="4.5" fill="#d94a1e"/>'+
  '<ellipse cx="60" cy="74" rx="39" ry="37" fill="#fff6e6" stroke="#43302a" stroke-width="3"/>'+
  '<ellipse cx="24" cy="84" rx="8" ry="13" fill="#fff6e6" stroke="#43302a" stroke-width="3" transform="rotate(18 24 84)"/>'+
  '<ellipse cx="96" cy="84" rx="8" ry="13" fill="#fff6e6" stroke="#43302a" stroke-width="3" transform="rotate(-18 96 84)"/>'+
  '<ellipse cx="43" cy="112" rx="11" ry="6" fill="#43302a"/><ellipse cx="77" cy="112" rx="11" ry="6" fill="#43302a"/>'+
  '<circle cx="47" cy="68" r="4" fill="#43302a"/><circle cx="73" cy="68" r="4" fill="#43302a"/>'+
  '<path d="M54 78q6 5 12 0" fill="none" stroke="#43302a" stroke-width="3" stroke-linecap="round"/>'+
  '<ellipse cx="36" cy="78" rx="7" ry="4.5" fill="#f2a7b8" opacity=".85"/><ellipse cx="84" cy="78" rx="7" ry="4.5" fill="#f2a7b8" opacity=".85"/>'+
  '<path d="M28 92q32 14 64 0l-3 13q-29 11-58 0Z" fill="#d94a1e" stroke="#43302a" stroke-width="3" stroke-linejoin="round"/>'+
  '<rect x="76" y="100" width="13" height="18" rx="5" fill="#d94a1e" stroke="#43302a" stroke-width="3" transform="rotate(10 82 109)"/>'+
  '</svg>';
}
function footprintsSVG(){
  return '<span class="footprints" aria-hidden="true"><svg width="30" height="20" viewBox="0 0 30 20">'+
  '<ellipse cx="8" cy="13" rx="4.5" ry="6.5" fill="#d94a1e" transform="rotate(-14 8 13)"/>'+
  '<ellipse cx="21" cy="7" rx="4.5" ry="6.5" fill="#e8a91c" transform="rotate(12 21 7)"/></svg></span>';
}

/* ================= STATE ================= */
var state={lang:'en',article:null,pickedIdx:null,startIdx:0,flowIdx:0,rotation:[],freshId:null,edit:null,stampIdx:{},award:null};
var seenCoach={};
var REDUCED=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(id){return overlay.querySelector('#'+id)};
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function stripTags(s){return String(s||'').replace(/<[^>]*>/g,'')}
function toast(msg){var t=$('toast');if(t){t.textContent=msg;t.classList.add('on');setTimeout(function(){t.classList.remove('on')},2400)}else{var br=getBridge();if(br&&br.toast)br.toast(msg)}}
function coach(type,style){return seenCoach[type]?'':'<span class="coach" data-coach="'+type+'"'+(style?' style="'+style+'"':'')+' aria-hidden="true"><span class="cring"></span><span class="cdot"></span></span>'}
function safeMark(html){return esc(stripTags(String(html||'').replace(/<mark>/g,'\u0001').replace(/<\/mark>/g,'\u0002'))).replace(/\u0001/g,'<mark>').replace(/\u0002/g,'</mark>')}
function markCoach(type){seenCoach[type]=1;overlay.querySelectorAll('[data-coach="'+type+'"]').forEach(function(e){e.remove()})}
function showView(name){
  ['shelf','create','preview','flow','desk','finish','award'].forEach(function(v){$('view-'+v).classList.toggle('on',v===name)});
  if(name!=='flow')document.documentElement.classList.remove('snap');
  overlay.dataset.view=name;overlay.scrollTop=0;renderBottom(name);
}
function setBottom(html){var b=$('bottomBar');if(!html){b.style.display='none';return}b.style.display='block';$('bottomInner').innerHTML=html}
function renderBottom(view){
  if(view==='create')setBottom('<button class="btn ghost" id="copyPromptBtn">复制精读指令</button><button class="btn primary" id="saveBtn">确认保存</button>');
  else if(view==='preview'&&state.edit){
    var ed=editCounts();
    setBottom('<button class="btn ghost slim" id="editCancelBtn">取消</button>'+
      '<span class="bottom-count">★ 已新增 '+ed.added.length+' 句'+(ed.removed.length?' · 取消 '+ed.removed.length+' 句':'')+'</span>'+
      '<button class="btn primary" id="editMainBtn">'+(ed.added.length?'复制补充指令':'保存')+'</button>');
  }
  else if(view==='preview'&&state.article){
    var di=modeStartInfo(state.article,'desk'),fi=modeStartInfo(state.article,'flow');
    setBottom('<button class="btn olive mode-btn" id="deskBtn" aria-label="DESK · '+di.sub+'"><span class="mode-name">DESK</span><span class="mode-sub">'+di.sub+' · '+di.pct+'%</span><span class="mode-prog"><i style="width:'+di.pct+'%"></i></span></button>'+
      '<button class="btn amber mode-btn" id="flowBtn" aria-label="FLOW · '+fi.sub+'"><span class="mode-name">FLOW</span><span class="mode-sub">'+fi.sub+' · '+fi.pct+'%</span><span class="mode-prog"><i style="width:'+fi.pct+'%"></i></span></button>');
  }
  else if(view==='finish')setBottom('<button class="btn primary" id="finishBack">回到书架</button>');
  else if(view==='award')setBottom('<button class="btn primary" id="awardCollect">收下 ★</button>');
  else setBottom('');
  var cp=$('copyPromptBtn');if(cp)cp.onclick=copyPrompt;
  var sv=$('saveBtn');if(sv)sv.onclick=saveArticle;
  var db=$('deskBtn');if(db)db.onclick=function(){startReading('desk')};
  var flb=$('flowBtn');if(flb)flb.onclick=function(){startReading('flow')};
  var ec=$('editCancelBtn');if(ec)ec.onclick=cancelEdit;
  var em=$('editMainBtn');if(em)em.onclick=function(){editCounts().added.length?copySupplement():saveEdit()};
  var fb=$('finishBack');if(fb)fb.onclick=function(){renderShelf();showView('shelf')};
  var ac=$('awardCollect');if(ac)ac.onclick=collectAward;
}
overlay.querySelectorAll('[data-back]').forEach(function(b){b.onclick=function(){
  if(b.dataset.back==='shelf'){state.edit=null;renderShelf();showView('shelf')}else{renderPreview();showView('preview')}}});

/* ================= SHELF ================= */
var STRIPES=['var(--orange)','var(--blue)','var(--amber)','#8ba888'];
function renderShelf(){
  var menu=$('langMenu');menu.innerHTML='';
  Object.keys(LANGS).forEach(function(k){
    var b=document.createElement('button');if(k===state.lang)b.className='sel';
    b.innerHTML='<span>'+LANGS[k].label+'</span><span>'+LANGS[k].short+(k===state.lang?' ✓':'')+'</span>';
    b.onclick=function(){state.lang=k;var br=getBridge();if(br&&br.setLang)br.setLang(k);menu.classList.remove('on');renderShelf()};
    menu.appendChild(b);
  });
  var arts=ARTICLES[state.lang];
  var current=arts.filter(function(a){return a.flow>0&&a.flow<a.sents.length})[0]||arts[0];
  $('shelfHero').innerHTML=characterSVG('idle')+'<span class="nene-say">沿着小径，慢慢读</span>'+
    '<div class="hero-note">安静地把一篇长文嚼碎，<br>不让你觉得自己在啃课文。</div>';
  var box=$('cards');box.innerHTML='';
  var pathSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  pathSvg.setAttribute('class','path-svg');pathSvg.setAttribute('viewBox','0 0 100 100');
  pathSvg.setAttribute('preserveAspectRatio','none');pathSvg.setAttribute('aria-hidden','true');
  pathSvg.innerHTML='<path d="M32 0 C 78 14, 22 30, 68 46 C 96 56, 30 72, 58 88 C 70 95, 62 100, 58 100" fill="none" stroke="#ffeec2" stroke-width="1.6" stroke-dasharray="0.1 4.2" stroke-linecap="round" opacity=".85" vector-effect="non-scaling-stroke"/>';
  box.appendChild(pathSvg);
  arts.forEach(function(a,ai){
    var total=a.sents.length;
    var wrap=document.createElement('div');wrap.className='card-wrap'+(ai%2?' alt':'')+(a===current?' has-nene':'');
    var card=document.createElement('button');
    card.className='paper card'+(a.id===state.freshId?' fresh':'');
    var stickers=(a.awardBadges||[]).map(function(){return '<span class="mini-sticker award-sticker" title="读满贴纸">★</span>'}).join('')+
      (a.stickers||[]).map(function(){return '<span class="mini-sticker">★</span>'}).join('');
    card.innerHTML='<span class="tape" aria-hidden="true"></span><h3>'+esc(a.title)+'</h3>'+
      progRow('desk','DESK',a.desk,total)+progRow('flow','FLOW',a.flow,total)+
      (stickers?'<div class="sticker-row">'+stickers+'</div>':'')+
      (ai===0?coach('shelf','top:8px;right:14px;width:38px;height:38px'):'');
    card.onclick=function(){markCoach('shelf');state.article=a;state.pickedIdx=null;
      renderPreview();showView('preview')};
    wrap.appendChild(card);
    if(a===current){
      var stand=document.createElement('div');stand.className='nene-stand';
      stand.innerHTML='<span class="nene-say">读到这</span>'+characterSVG('idle');
      wrap.appendChild(stand);
    }
    box.appendChild(wrap);
  });
  state.freshId=null;
}
function progRow(cls,label,done,total){
  var pct=total?Math.min(100,Math.round(done/total*100)):0;
  return '<div class="prog-row"><span style="width:40px">'+label+'</span><span class="bar '+cls+'"><i style="width:'+pct+'%"></i></span><b>'+pct+'%</b></div>';
}
$('langBtn').onclick=function(e){e.stopPropagation();$('langMenu').classList.toggle('on')};
document.addEventListener('click',function(){var lm=$('langMenu');if(lm)lm.classList.remove('on')});
$('plusBtn').onclick=function(){showView('create');splitInput()};

/* ================= CREATE ================= */
var draftSents=[];
function splitText(text){
  var raw=String(text||'').replace(/\r\n?/g,'\n').trim();
  if(!raw)return[];
  if(raw.indexOf('\n')>-1){
    var byLine=raw.split(/\n+/).map(function(l){return l.trim()}).filter(function(l){return l.length>0});
    return byLine;
  }
  var clean=raw.replace(/\s+/g,' ').trim();
  var parts=clean.match(/[^.!?。！？…]+[.!?。！？…]+["'”’)]?|[^.!?。！？…]+$/g)||[];
  return parts.map(function(p){return p.trim()}).filter(function(p){return p.length>0});
}
function smartSplitOne(text){
  var t=String(text||'').trim();
  if(!t)return[t];
  var byPunct=t.match(/[^,;:.!?，；：。！？…]+[,;:.!?，；：。！？…]+["'”’)]?|[^,;:.!?，；：。！？…]+$/g)||[];
  byPunct=byPunct.map(function(x){return x.trim()}).filter(Boolean);
  if(byPunct.length>=2){
    var half=Math.ceil(byPunct.length/2);
    return[byPunct.slice(0,half).join(' ').trim(),byPunct.slice(half).join(' ').trim()];
  }
  var words=t.split(/\s+/);
  if(words.length>=4){
    var mid=Math.ceil(words.length/2);
    return[words.slice(0,mid).join(' ').trim(),words.slice(mid).join(' ').trim()];
  }
  if(t.length>=6){
    var ci=Math.ceil(t.length/2);
    return[t.slice(0,ci).trim(),t.slice(ci).trim()];
  }
  return[t];
}
function syncDraftTextarea(){
  var ta=$('newText');
  if(ta)ta.value=draftSents.map(function(s){return s.text}).join('\n');
}
function chunkify(text){
  var words=text.split(/\s+/);
  if(words.length<=3)return[text];
  var chunks=[],per=Math.ceil(words.length/Math.min(4,Math.ceil(words.length/3)));
  for(var i=0;i<words.length;i+=per)chunks.push(words.slice(i,i+per).join(' '));
  return chunks;
}
function renderDraftBlocks(){
  var box=$('sentBlocks');box.innerHTML='';
  var deepN=draftSents.filter(function(s){return s.deep}).length;
  $('splitLabel').textContent=draftSents.length?('点句子 = 精读 ★ · '+deepN+' / '+draftSents.length+'（Enter 换行或右侧拆/并）'):'点句子 = 精读 ★（支持 Enter 自由分段）';
  if(!draftSents.length){box.innerHTML='<div class="empty-hint">✦<br>句子会在这里像贴纸一样贴上来<br>输入时按 Enter 换行即可自由分段</div>';return}
  draftSents.forEach(function(s,i){
    var row=document.createElement('div');row.className='seg-row';
    var b=document.createElement('button');b.className='sent-block'+(s.deep?' deep':'');
    b.style.animationDelay=(i*0.04)+'s';
    b.innerHTML='<span class="dot">★</span><span style="flex:1">'+esc(s.text)+'</span><span class="tag">'+(s.deep?'精读':'轻读')+'</span>'+(i===0?coach('create'):'');
    b.onclick=function(){markCoach('create');s.deep=!s.deep;renderDraftBlocks()};
    var tools=document.createElement('div');tools.className='seg-tools';
    var sp=document.createElement('button');sp.type='button';sp.className='seg-mini-btn';sp.textContent='拆';sp.title='拆分这一句';
    sp.onclick=function(e){
      e.stopPropagation();
      var parts=smartSplitOne(s.text);
      if(parts.length<2){toast('这句已经很短啦');return}
      var items=parts.map(function(pt){return{text:pt,zh:'',chunks:chunkify(pt),deep:s.deep,deepData:null}});
      draftSents.splice.apply(draftSents,[i,1].concat(items));
      syncDraftTextarea();renderDraftBlocks();
    };
    tools.appendChild(sp);
    if(i>0){
      var mg=document.createElement('button');mg.type='button';mg.className='seg-mini-btn';mg.textContent='并';mg.title='与上一句合并';
      mg.onclick=function(e){
        e.stopPropagation();
        var prev=draftSents[i-1];
        var sep=(/[\u3040-\u30ff\u3400-\u9fff]/.test(prev.text+s.text))?'':' ';
        prev.text=(prev.text+sep+s.text).trim();
        prev.chunks=chunkify(prev.text);
        prev.deep=prev.deep||s.deep;
        draftSents.splice(i,1);
        syncDraftTextarea();renderDraftBlocks();
      };
      tools.appendChild(mg);
    }
    row.appendChild(b);row.appendChild(tools);
    box.appendChild(row);
  });
}
function splitInput(){
  var texts=splitText($('newText').value);
  var prevDeep={};draftSents.forEach(function(s){if(s.deep)prevDeep[s.text]=1});
  draftSents=texts.map(function(t){return{text:t,zh:'',chunks:chunkify(t),deep:!!prevDeep[t],deepData:null}});
  renderDraftBlocks();
}
var splitTimer=null;
$('newText').addEventListener('input',function(){clearTimeout(splitTimer);splitTimer=setTimeout(splitInput,450)});
function deepList(){return draftSents.filter(function(s){return s.deep})}
function buildPrompt(list,supplement){
  var deep=list||deepList();
  var lines=[
  '你是一位陪人慢慢读长文的老师，语气像游戏里站在旁边轻声讲解的伙伴。请为下面标记的句子生成精读讲解，只返回 JSON，不要任何其他文字。','',
  'JSON 结构（字段名必须一致）：',
  '{"deep":[{',
  ' "text":"原句（与给定句子一字不差）",',
  ' "zh":"整句中文翻译",',
  ' "segs":[{"zh":"中文片段","orig":"对应的原文片段"}],',
  ' "hints":[{"t":"短语或句型块","zh":"它的中文意思"}],',
  ' "pattern":"这个句型的骨架公式，如 without … , letting …（只写骨架，不写术语名）",',
  ' "teachSteps":[{"say":"教学冒泡台词","hl":"这一步要高亮的原文片段，必须是原句里一字不差的一段"}],',
  ' "examples":[{"en":"同骨架的例句，骨架部分用<mark>包住","zh":"翻译","say":"冒泡台词：这个场面里骨架怎么在工作"}],',
  ' "flipSay":"换说法的冒泡台词",',
  ' "variants":["原句（要换的那一小块用<mark>包住）","换一种说法1（只把变了的那一小块用<mark>包住）","换一种说法2","换一种说法3"],',
  ' "scenes":[{"scene":"两三个字的场面名","say":"具体情境的冒泡台词","lines":[["A","台词","翻译"],["B","台词（用到骨架的部分用<mark>包住）","翻译"]]}],',
  ' "closeSay":"收尾冒泡台词，一句就好"',
  '}]}','',
  '冒泡台词（teachSteps / examples.say / flipSay / scenes.say / closeSay）是每次根据这句内容现写的口语台词，要求：',
  '1. teachSteps 给 3 步，像 PPT 一步步亮：第一步先说清「我们现在在干嘛、这句在说什么」，再讲第一块骨架大概是什么意思；第二步讲下一块怎么把意思接上；第三步把整句连起来读一遍，说清意思是怎么一层层搭起来的。每步的 hl 只圈这一步正在讲的那一小块。',
  '2. 用白话讲意思和连接方式，禁止语法术语：不要出现「间接引语」「宾语」「被动语态」「状语」「定语从句」这类词。说「without 就是没有，后面直接放你没有的东西」，不要说术语定义。',
  '3. scenes 给 2 个完全不同的具体情境。say 必须写清具体的人、时刻和想说的话，例如「下雨了，你想把今晚和朋友的约改到明天时——」。禁止「这种情况下」「另一个情况」「在某些场合」这类空话。',
  '4. variants 是「换个说法」的选项：界面上句子下方有一排选项短语，用户点哪个，句中亮起的那一小块就换成哪个。每句只换一小块，<mark> 只包被换的那一小块，mark 里的文字本身就是选项短语，要短、能独立看懂；第一句放原句。flipSay 字段保留兼容即可，一句话说明意思不变。',
  '5. examples 给 3 句，场面彼此不同；say 用一句话点出骨架在这个场面里怎么工作。',
  '6. 台词口语化、短句、像在旁边陪读，不要写成课本讲解，不要打分不要考试腔。','',
  '目标语言：'+LANGS[state.lang].label+'。需要精读的句子共 '+deep.length+' 句：'];
  deep.forEach(function(s,i){lines.push((i+1)+'. '+s.text)});
  if(!deep.length)lines.push('（尚未标记精读句——请先在 READ 里点选想深入学的句子）');
  if(supplement){
    lines.push('','这是给已有文章《'+state.article.title+'》补充精读：上面就是这次新选的、尚无解析的句子。只为这 '+deep.length+' 句生成讲解，deep 数组只返回这几句，不要重复文章里已有的精读句，不要返回整篇文章。每句的 text 必须与上面给定的原句一字不差，方便贴回对应句子。');
  }
  return lines.join('\n');
}
function copyText(text,msg){
  function done(){toast(msg)}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,function(){fallbackCopy(text);done()})}
  else{fallbackCopy(text);done()}
}
function copyPrompt(){
  copyText(buildPrompt(),deepList().length?'精读指令已复制 · 发给本地 AI':'已复制 · 先点几句精读');
}
function fallbackCopy(text){var ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(e){}ta.remove()}
function saveArticle(){
  if(!draftSents.length){toast('先粘贴一篇长文');return}
  var title=$('newTitle').value.trim()||draftSents[0].text.slice(0,34)+(draftSents[0].text.length>34?'…':'');
  var jsonText=$('jsonBox').value.trim();
  if(jsonText){
    try{
      var data=JSON.parse(jsonText);var list=data.deep||data;
      if(Array.isArray(list))list.forEach(function(d){
        var target=draftSents.filter(function(s){return s.text===d.text})[0]||draftSents.filter(function(s){return s.deep&&!s.deepData})[0];
        if(target){target.deep=true;target.zh=d.zh||target.zh;target.deepData=d}
      });
      toast('讲解已贴好 · 上架了');
    }catch(e){toast('JSON 没读懂 · 先上架，讲解后补')}
  }else toast('上架了');
  var art={id:'u'+Date.now(),title:title,desk:0,flow:0,sents:draftSents,rawText:($('newText').value||'').trim(),createdAt:Date.now(),updatedAt:Date.now()};
  ARTICLES[state.lang].unshift(art);state.freshId=art.id;
  syncAllToBridge();
  $('newTitle').value='';$('newText').value='';$('jsonBox').value='';draftSents=[];
  renderShelf();showView('shelf');
}

/* ================= PREVIEW ================= */
function editCounts(){
  var a=state.article,added=[],removed=[];
  if(!state.edit)return{added:added,removed:removed};
  a.sents.forEach(function(sent,i){
    if(state.edit.sel[i]&&!sent.deepData)added.push(i);
    if(!state.edit.sel[i]&&state.edit.orig[i])removed.push(i);
  });
  return{added:added,removed:removed};
}
function enterEdit(){
  var a=state.article;
  state.edit={orig:a.sents.map(function(x){return !!x.deep}),
    sel:a.sents.map(function(x){return !!x.deep}),
    stamped:{},showJson:false,jsonText:''};
  renderPreview();renderBottom('preview');
}
function cancelEdit(){state.edit=null;renderPreview();renderBottom('preview')}
function saveEdit(){
  var a=state.article;
  a.sents.forEach(function(sent,i){sent.deep=state.edit.sel[i]});
  a.updatedAt=Date.now();syncAllToBridge();state.edit=null;renderPreview();renderBottom('preview');toast('贴好了 ★');
}
function copySupplement(){
  var a=state.article,idx=editCounts().added;
  if(!idx.length){toast('先点几句新的精读 ★');return}
  copyText(buildPrompt(idx.map(function(i){return a.sents[i]}),true),
    '补充指令已复制 · 只含新选的 '+idx.length+' 句');
  state.edit.showJson=true;
  renderPreview();renderBottom('preview');
  setTimeout(function(){
    var panel=$('editPanel');if(panel)panel.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'center'});
  },80);
}
function confirmSupplement(){
  var a=state.article,idx=editCounts().added;
  var text=($('editJson')?$('editJson').value:'').trim();
  if(!text){toast('先把 JSON 粘进来');return}
  var list;
  try{var data=JSON.parse(text);list=data.deep||data}catch(e){toast('JSON 没读懂 · 再检查一下');return}
  if(!Array.isArray(list)||!list.length){toast('JSON 里没有 deep 数组');return}
  var merged=0;
  list.forEach(function(d){
    var hit=idx.filter(function(i){return a.sents[i].text===d.text})[0];
    if(hit===undefined)return;
    var target=a.sents[hit];
    target.deep=true;target.zh=d.zh||target.zh;target.deepData=d;
    state.stampIdx[hit]=1;merged++;
  });
  if(!merged){toast('没对上句子 · text 要和原句一字不差');return}
  var left=editCounts().added.length;
  if(left>0){
    renderPreview();renderBottom('preview');
    toast('已贴好 '+merged+' 句 · 还差 '+left+' 句');
    return;
  }
  a.sents.forEach(function(sent,i){
    if(!state.edit.sel[i])sent.deep=false;
    else if(sent.deepData)sent.deep=true;
  });
  state.edit=null;
  renderPreview();renderBottom('preview');
  a.updatedAt=Date.now();syncAllToBridge();toast('新精读贴好了 ★ · FLOW 里见');
}
function renderEditPanel(){
  var panel=$('editPanel');
  if(!state.edit){panel.innerHTML='';return}
  var html='';
  if(state.edit.showSplit){
    var curText=state.edit.splitText!==undefined?state.edit.splitText:state.article.sents.map(function(x){return x.text}).join('\n');
    html+='<div class="free-split-box">'+
      '<div class="field-label" style="margin-top:0">自由分段 · 每行就是一段（按 Enter 切开，删掉换行即合并）</div>'+
      '<textarea id="editSplitTa" rows="6">'+esc(curText)+'</textarea>'+
      '<div class="free-split-actions">'+
      '<button type="button" class="btn ghost" id="cancelSplitBtn" style="min-height:34px;padding:6px 14px">收起</button>'+
      '<button type="button" class="btn primary" id="applySplitBtn" style="min-height:34px;padding:6px 14px">应用分段</button>'+
      '</div></div>';
  }
  if(state.edit.showJson){
    html+='<div class="paper edit-panel"><span class="tape" aria-hidden="true"></span>'+
      '<div class="field-label">JSON · 粘回补充的讲解</div>'+
      '<textarea id="editJson" rows="4" placeholder=\'{"deep":[…]}\'>'+esc(state.edit.jsonText)+'</textarea>'+
      '<div class="panel-foot"><span class="panel-nene">'+characterSVG('idle')+'</span>'+
      '<button class="btn primary" id="editConfirmBtn">确认补充</button></div></div>';
  }
  panel.innerHTML=html;
  if(state.edit.showSplit){
    var sta=$('editSplitTa');
    sta.addEventListener('input',function(e){state.edit.splitText=e.target.value});
    $('cancelSplitBtn').onclick=function(){state.edit.showSplit=false;renderEditPanel()};
    $('applySplitBtn').onclick=function(){
      var lines=splitText(sta.value);
      if(!lines.length){toast('内容不能为空');return}
      var oldByText={};
      state.article.sents.forEach(function(os){oldByText[os.text.trim()]=os});
      state.article.sents=lines.map(function(line){
        var hit=oldByText[line.trim()];
        if(hit)return hit;
        return{text:line,zh:'',chunks:chunkify(line),deep:false,deepData:null};
      });
      state.article.rawText=lines.join('\n');
      state.edit.orig=state.article.sents.map(function(x){return !!x.deep});
      state.edit.sel=state.article.sents.map(function(x){return !!x.deep});
      state.edit.showSplit=false;
      state.edit.splitText=undefined;
      state.article.updatedAt=Date.now();
      syncAllToBridge();
      renderPreview();renderBottom('preview');
      toast('已按新分段保存（'+lines.length+' 段）');
    };
  }
  if(state.edit.showJson){
    $('editJson').addEventListener('input',function(e){state.edit.jsonText=e.target.value});
    $('editConfirmBtn').onclick=confirmSupplement;
  }
}
function modeStartInfo(a,mode){
  var total=a.sents.length,done=mode==='flow'?a.flow:a.desk;
  var pct=total?Math.min(100,Math.round(done/total*100)):0;
  if(state.pickedIdx!=null)return{idx:state.pickedIdx,sub:'从第 '+(state.pickedIdx+1)+' 句',pct:pct};
  if(done>=total)return{idx:0,sub:'再来一遍',pct:pct};
  if(done>0)return{idx:done,sub:'上次第 '+(done+1)+' 句',pct:pct};
  return{idx:0,sub:'从头开始',pct:pct};
}
function renderPreview(){
  var a=state.article;if(!a)return;
  var editing=!!state.edit,total=a.sents.length;
  $('pvTitle').textContent=a.title;
  $('pvCrumb').innerHTML='<b>'+LANGS[state.lang].side+'</b> · '+total+' 句';
  var et=$('editToggle');
  et.className='edit-key'+(editing?' on':'');
  et.textContent=editing?'✕ 取消编辑':'✎ 编辑';
  et.onclick=function(){editing?cancelEdit():enterEdit()};
  if(editing){
    $('modeNote').innerHTML='<span>点句子盖星精读</span> · <button type="button" class="edit-seg-btn'+(state.edit.showSplit?' on':'')+'" id="toggleFreeSplitBtn">✂ 自由分段（换行改段）</button>';
    var tfs=$('toggleFreeSplitBtn');
    if(tfs)tfs.onclick=function(){
      state.edit.showSplit=!state.edit.showSplit;
      if(state.edit.showSplit)state.edit.splitText=a.sents.map(function(x){return x.text}).join('\n');
      renderPreview();
    };
  }else{
    $('modeNote').textContent=(state.pickedIdx!=null?'已选第 '+(state.pickedIdx+1)+' 句 · 选一种读法 ↓':'点一句选起点 · 或直接选一种读法 ↓');
  }
  var list=$('previewList');list.innerHTML='';
  var coachPlaced=false;
  a.sents.forEach(function(s,i){
    var b=document.createElement('button');
    if(editing){
      var sel=state.edit.sel[i];
      b.className='pv-sent'+(sel?' edit-sel':'');
      var dot=sel
        ?'<span class="deep-dot'+(state.edit.stamped[i]?' stamp':'')+'" title="精读">★</span>'
        :(state.edit.orig[i]
          ?'<span class="deep-dot off" title="已取消精读">★</span>'
          :'<span class="deep-dot hollow" title="点选精读">★</span>');
      var showCoach=!coachPlaced&&!sel&&!state.edit.orig[i];
      if(showCoach)coachPlaced=true;
      b.innerHTML='<span class="idx">'+(i+1)+'</span><span style="flex:1">'+esc(s.text)+'</span>'+dot+
        (showCoach?coach('edit'):'');
      b.onclick=function(){
        markCoach('edit');
        state.edit.sel[i]=!state.edit.sel[i];
        if(state.edit.sel[i])state.edit.stamped[i]=1;else delete state.edit.stamped[i];
        renderPreview();renderBottom('preview');
      };
      var pw=document.createElement('div');pw.className='pv-sent-wrap';
      var pt=document.createElement('div');pt.className='pv-seg-tools';
      var spb=document.createElement('button');spb.type='button';spb.className='seg-mini-btn';spb.textContent='拆';
      spb.onclick=function(ev){
        ev.stopPropagation();
        var parts=smartSplitOne(s.text);
        if(parts.length<2){toast('这句已经很短啦');return}
        var items=parts.map(function(ptx){return{text:ptx,zh:'',chunks:chunkify(ptx),deep:false,deepData:null}});
        a.sents.splice.apply(a.sents,[i,1].concat(items));
        state.edit.orig=a.sents.map(function(x){return !!x.deep});
        state.edit.sel=a.sents.map(function(x){return !!x.deep});
        a.rawText=a.sents.map(function(x){return x.text}).join('\n');
        a.updatedAt=Date.now();syncAllToBridge();
        renderPreview();renderBottom('preview');
      };
      pt.appendChild(spb);
      if(i>0){
        var mgb=document.createElement('button');mgb.type='button';mgb.className='seg-mini-btn';mgb.textContent='并';
        mgb.onclick=function(ev){
          ev.stopPropagation();
          var prev=a.sents[i-1];
          var sep=(/[\u3040-\u30ff\u3400-\u9fff]/.test(prev.text+s.text))?'':' ';
          prev.text=(prev.text+sep+s.text).trim();
          prev.chunks=chunkify(prev.text);
          a.sents.splice(i,1);
          state.edit.orig=a.sents.map(function(x){return !!x.deep});
          state.edit.sel=a.sents.map(function(x){return !!x.deep});
          a.rawText=a.sents.map(function(x){return x.text}).join('\n');
          a.updatedAt=Date.now();syncAllToBridge();
          renderPreview();renderBottom('preview');
        };
        pt.appendChild(mgb);
      }
      pw.appendChild(b);pw.appendChild(pt);
      list.appendChild(pw);
      return;
    }else{
      var deskLast=(a.desk>0&&a.desk<total&&i===a.desk);
      var flowLast=(a.flow>0&&a.flow<total&&i===a.flow);
      var picked=(i===state.pickedIdx);
      var readBoth=i<Math.min(a.desk,a.flow);
      b.className='pv-sent'+(readBoth?' read':'')+(picked?' start':'')+((deskLast||flowLast||picked)?' has-marks':'');
      var marks='';
      if(deskLast)marks+='<span class="chip last-desk">DESK 上次</span>';
      if(flowLast)marks+='<span class="chip last-flow">FLOW 上次</span>';
      if(picked)marks+='<span class="chip startchip">从这里开始</span>';
      b.innerHTML='<span class="idx">'+(i+1)+'</span><span style="flex:1">'+esc(s.text)+'</span>'+
        (picked?footprintsSVG():'')+
        (s.deep?'<span class="deep-dot'+(state.stampIdx[i]?' stamp':'')+'" title="精读">★</span>':'')+
        (marks?'<span class="marks">'+marks+'</span>':'')+(i===Math.min(1,total-1)?coach('preview'):'');
      b.onclick=function(){markCoach('preview');state.pickedIdx=i;renderPreview();renderBottom('preview')};
    }
    list.appendChild(b);
  });
  state.stampIdx={};
  if((a.stickers&&a.stickers.length)||(a.awardBadges&&a.awardBadges.length)){
    var sr=document.createElement('div');sr.className='nb-stickers';
    sr.innerHTML=(a.awardBadges||[]).map(function(){return '<span class="mini-sticker award-sticker" title="读满贴纸">★</span>'}).join('')+
      (a.stickers||[]).map(function(){return '<span class="mini-sticker">★</span>'}).join('');
    list.appendChild(sr);
  }
  renderEditPanel();
}
function startReading(mode){
  var a=state.article;if(!a||state.edit)return;
  state.startIdx=modeStartInfo(a,mode).idx;
  state.pickedIdx=null;
  if(mode==='desk'){var br=getBridge();if(br&&typeof br.openDeskPassage==='function'){syncAllToBridge();closeOverlay();br.openDeskPassage(a.id);return}renderDesk();showView('desk')}
  else{state.flowIdx=state.startIdx;state.rotation=[];showView('flow');renderFlowSentence()}
}

/* ================= AWARD (placeholder effect) =================
   Fires once per article per mode, the moment progress first reaches 100%.
   Articles already full at load are pre-marked awarded, so re-reading never re-fires.
   The badge is a placeholder collectible — the reward system itself is undecided. */
function awardBadgeSVG(){
  return '<svg class="award-badge" viewBox="0 0 200 200" role="img" aria-label="星星贴纸徽章">'+
  '<polygon points="100,8 135,52 188,72 157,119 154,174 100,160 46,174 43,119 13,72 65,52" '+
  'fill="#f6c453" stroke="#d94a1e" stroke-width="5" stroke-linejoin="round"/>'+
  '<polygon points="100,26 128,60 168,76 144,114 142,156 100,145 58,156 56,114 32,76 72,60" '+
  'fill="none" stroke="#fff3dd" stroke-width="3" stroke-linejoin="round" stroke-dasharray="1 7" stroke-linecap="round"/>'+
  '<circle cx="100" cy="104" r="41" fill="#fff8ec" stroke="#43302a" stroke-width="3.5"/>'+
  '<rect x="74" y="90" width="52" height="27" rx="8" fill="#e6e1fb" stroke="#43302a" stroke-width="3"/>'+
  '<circle cx="88" cy="103.5" r="6.5" fill="#d94a1e" stroke="#43302a" stroke-width="2.5"/>'+
  '<circle cx="112" cy="103.5" r="6.5" fill="#5f7042" stroke="#43302a" stroke-width="2.5"/>'+
  '<path d="M92 128q8 6 16 0" fill="none" stroke="#43302a" stroke-width="3" stroke-linecap="round"/>'+
  '<ellipse cx="76" cy="124" rx="6" ry="3.8" fill="#f2a7b8"/><ellipse cx="124" cy="124" rx="6" ry="3.8" fill="#f2a7b8"/>'+
  '</svg>';
}
function maybeAward(a,mode){
  var total=a.sents.length,done=mode==='flow'?a.flow:a.desk;
  var flag=mode==='flow'?'awardFlow':'awardDesk';
  if(done<total||a[flag])return false;
  a[flag]=true;
  state.award={article:a,mode:mode};
  setTimeout(function(){showAward(a,mode)},REDUCED?80:520);
  return true;
}
function showAward(a,mode){
  $('awardBadge').innerHTML=awardBadgeSVG();
  $('awardTitle').textContent=a.title;
  $('awardSub').textContent=(mode==='flow'?'FLOW':'DESK')+' · '+a.sents.length+' 句 · 读满啦';
  $('awardNene').innerHTML=characterSVG('jump');
  var spark=$('awardSpark');spark.innerHTML='';
  for(var k=0;k<20;k++){
    var i=document.createElement('i');i.textContent=k%3?'✦':'★';
    i.style.left=(Math.random()*96)+'%';i.style.top=(Math.random()*92)+'%';
    i.style.fontSize=(11+Math.random()*17)+'px';
    i.style.animationDelay=(Math.random()*2.4)+'s';
    spark.appendChild(i);
  }
  showView('award');
}
function collectAward(){
  var aw=state.award;state.award=null;
  if(aw){
    aw.article.awardBadges=aw.article.awardBadges||[];
    aw.article.awardBadges.push(aw.mode);
    aw.article.updatedAt=Date.now();syncAllToBridge();
    state.freshId=aw.article.id;
  }
  renderShelf();showView('shelf');
}

/* ================= DESK ================= */
function renderDesk(){
  var a=state.article;$('deskTitle').textContent=a.title;
  var box=$('deskList');box.innerHTML='';
  a.sents.forEach(function(s,i){
    var b=document.createElement('button');
    b.className='paper desk-sent holes'+(i<a.desk?' read':'');
    b.innerHTML='<div class="en">'+esc(s.text)+(s.deep?' <span class="chip deep">精读</span>':'')+'</div>'+
      '<div class="zh">'+esc(s.zh||'（中文待补充）')+'</div>'+
      '<div class="foot"><span>第 '+(i+1)+' 句</span><span class="'+(i<a.desk?'done':'')+'">'+(i<a.desk?'已读 ✓':'点开 · 中文')+'</span></div>';
    b.onclick=function(){
      b.classList.toggle('open');
      if(i>=a.desk){
        a.desk=i+1;
        if(!maybeAward(a,'desk'))setTimeout(renderDesk,350);
      }
    };
    box.appendChild(b);
    if(i===state.startIdx)setTimeout(function(){b.scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'center'})},80);
  });
}

/* ================= FLOW ================= */
$('flowExit').onclick=function(){document.documentElement.classList.remove('snap');flushFlowSession();renderPreview();showView('preview')};
function nextLightMode(){
  if(!state.rotation.length){
    state.rotation=['fill','rhythm','puzzle'];
    for(var i=state.rotation.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=state.rotation[i];state.rotation[i]=state.rotation[j];state.rotation[j]=t}
  }
  return state.rotation.pop();
}
function updateRing(bounce){
  var a=state.article,total=a.sents.length,done=Math.min(state.flowIdx,total);
  $('ringArc').style.strokeDashoffset=138.2*(1-done/total);
  $('ringNum').textContent=done+'/'+total;
  $('flowWhere').textContent=a.title;
  if(bounce){var r=$('ringWrap');r.classList.remove('bounce');void r.offsetWidth;r.classList.add('bounce')}
}
function advanceFlow(){
  var a=state.article;
  document.documentElement.classList.remove('snap');
  a.flow=Math.max(a.flow,state.flowIdx+1);
  state.flowIdx++;
  updateRing(true);
  if(state.flowIdx>=a.sents.length){
    if(maybeAward(a,'flow'))return;
    $('finishNote').innerHTML='「'+esc(a.title)+'」· '+a.sents.length+' 句，一句没落。<br>小径走到头了，贴纸都在笔记本里。';
    $('finishNene').innerHTML=characterSVG('jump');
    setTimeout(function(){showView('finish')},450);return;
  }
  setTimeout(renderFlowSentence,420);
}
function renderFlowSentence(){
  var a=state.article,s=a.sents[state.flowIdx];
  document.documentElement.classList.remove('snap');
  updateRing(false);
  var body=$('stageBody');body.innerHTML='';
  var slide=document.createElement('div');slide.className='slide';body.appendChild(slide);
  overlay.scrollTop=0;
  if(s.deep)renderDeepThink(slide,s);
  else{
    var mode=nextLightMode();
    if(mode==='fill')renderFill(slide,s);
    else if(mode==='rhythm')renderRhythm(slide,s);
    else renderPuzzle(slide,s);
  }
}
function modeRow(label){return '<div class="mode-row"><span class="pill">'+label+'</span></div>'}
function nextRow(label){return '<div class="btn-row"><button class="btn primary" id="nextBtn">'+label+'</button></div>'}
function wireNext(){var n=$('nextBtn');if(n)n.onclick=advanceFlow}

/* --- light 1: 照着打字 --- */
function renderFill(slide,s){
  var chunks=s.chunks.slice();
  var blankIdx=chunks.reduce(function(best,c,i){return c.length>chunks[best].length?i:best},0);
  var raw=chunks[blankIdx];
  var suffix=(raw.match(/[.,;。、]$/)||[''])[0];
  var answer=suffix?raw.slice(0,-1):raw;
  var ghost=answer.split(' ').map(function(word){
    return '<span style="white-space:nowrap">'+word.split('').map(function(ch){
      return '<span class="gchar">'+esc(ch)+'</span>'}).join('')+'</span>'}).join(' ');
  var shown=chunks.map(function(c,i){
    return i===blankIdx?'<span class="blank" id="blankSlot">'+ghost+esc(suffix)+'</span>':esc(c)}).join(' ');
  slide.innerHTML=modeRow('<b>照着打</b> · 描一遍')+
    '<div class="paper stage-card"><span class="tape" aria-hidden="true"></span>'+
    '<div class="big-sent">'+shown+'</div>'+(s.zh?'<div class="zh-gloss">'+esc(s.zh)+'</div>':'')+'</div>'+
    '<div class="type-row"><input type="text" id="typeIn" placeholder="照着上面浅色的字打…" autocomplete="off" autocapitalize="off" spellcheck="false">'+
    coach('fill','top:-8px;right:6px;width:38px;height:38px')+'</div>'+
    '<div class="feedback" id="fb"></div>';
  var done=false,input=$('typeIn'),slot=$('blankSlot');
  var norm=function(x){return x.trim().toLowerCase().replace(/\s+/g,' ').replace(/[.,;。、]$/,'')};
  input.addEventListener('input',function(){
    if(done)return;
    markCoach('fill');
    var v=input.value;
    var chars=slot.querySelectorAll('.gchar'),k=0;
    answer.split('').forEach(function(ch,i){
      if(ch===' ')return;
      var typed=v[i];
      chars[k].classList.toggle('lit',!!typed&&typed.toLowerCase()===ch.toLowerCase());
      k++;
    });
    if(norm(v)===norm(answer)){
      done=true;
      chars.forEach(function(c){c.classList.add('lit')});
      slot.classList.add('filled','just-filled');
      input.disabled=true;
      $('fb').className='feedback good';$('fb').textContent='对，就是它。';
      slide.insertAdjacentHTML('beforeend',nextRow('下一句 →'));wireNext();
    }
  });
  setTimeout(function(){input.focus()},350);
}
/* --- light 2: 节拍浮现 --- */
function renderRhythm(slide,s){
  var units=s.chunks;
  slide.innerHTML=modeRow('<b>节拍</b> · 踩着石头读')+
    '<div class="paper stage-card"><span class="tape" aria-hidden="true"></span>'+
    '<div class="big-sent rhythm-sent" id="rhythmSent">'+units.map(function(u){return '<span class="unit">'+esc(u)+'</span>'}).join('')+'</div></div>'+
    '<div class="beat-dots" id="beatDots">'+units.map(function(){return '<i></i>'}).join('')+'</div>'+
    '<div class="feedback" id="fb"></div>'+
    '<div class="btn-row"><button class="btn ghost" id="replayBtn" style="flex:none;padding:15px 26px">↺</button>'+
    '<button class="btn primary" id="rhythmDone" disabled>下一句 →</button></div>';
  var timers=[];
  function play(){
    timers.forEach(clearTimeout);timers=[];
    var els=slide.querySelectorAll('.unit'),dots=slide.querySelectorAll('#beatDots i');
    els.forEach(function(e){e.classList.remove('show','now')});dots.forEach(function(d){d.classList.remove('on')});
    $('rhythmDone').disabled=true;$('fb').textContent='';
    els.forEach(function(e,i){
      timers.push(setTimeout(function(){
        els.forEach(function(x){x.classList.remove('now')});
        e.classList.add('show','now');dots[i].classList.add('on');
        if(i===els.length-1)timers.push(setTimeout(function(){
          e.classList.remove('now');
          $('fb').textContent=s.zh||'';
          $('rhythmDone').disabled=false;
        },REDUCED?60:700));
      },REDUCED?60:350+i*1050));
    });
  }
  $('replayBtn').onclick=play;
  $('rhythmDone').onclick=advanceFlow;
  play();
}
/* --- light 3: 大块拼句 --- */
function renderPuzzle(slide,s){
  var blocks=s.chunks.slice();
  var shuffled=blocks.map(function(b,i){return{b:b,i:i}});
  for(var i=shuffled.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=shuffled[i];shuffled[i]=shuffled[j];shuffled[j]=t}
  if(shuffled.length>1&&shuffled.every(function(x,idx){return x.i===idx})){var t2=shuffled[0];shuffled[0]=shuffled[1];shuffled[1]=t2}
  var traj=seenCoach.puzzle?'':'<svg class="traj" viewBox="0 0 300 260" preserveAspectRatio="none" aria-hidden="true">'+
    '<path d="M70 235 C 70 160, 130 130, 150 62"/>'+
    '<circle r="6" fill="#d94a1e" stroke="#fff4e8" stroke-width="2.5">'+
    '<animateMotion dur="1.9s" repeatCount="indefinite" path="M70 235 C 70 160, 130 130, 150 62"/></circle></svg>';
  slide.innerHTML=modeRow('<b>拼句</b> · 点积木')+
    (s.zh?'<p class="zh-above">'+esc(s.zh)+'</p>':'')+
    '<div class="puzzle-wrap" id="puzzleWrap">'+traj+
    '<div class="celebrate"><div class="confetti" id="confetti"></div>'+
    '<div class="puzzle-zone" id="zone"><span class="ph">点下面的块 · 拼回这句</span></div></div>'+
    '<div class="block-pool" id="pool">'+shuffled.map(function(x){return '<button class="block" data-i="'+x.i+'">'+esc(x.b)+'</button>'}).join('')+'</div></div>'+
    '<div class="feedback" id="fb"></div>';
  var placed=[],locked=false;
  var zone=$('zone'),pool=$('pool');
  function renderZone(){
    zone.innerHTML=placed.length?'':'<span class="ph">点下面的块 · 拼回这句</span>';
    placed.forEach(function(idx,pos){
      var b=document.createElement('button');b.className='block placed';b.textContent=blocks[idx];
      b.onclick=function(){if(locked)return;placed.splice(pos,1);syncPool();renderZone()};
      zone.appendChild(b);
    });
  }
  function syncPool(){pool.querySelectorAll('.block').forEach(function(b){b.classList.toggle('used',placed.indexOf(+b.dataset.i)>-1)})}
  pool.querySelectorAll('.block').forEach(function(b){
    b.onclick=function(){
      if(locked)return;
      markCoach('puzzle');
      var tr=slide.querySelector('.traj');if(tr)tr.remove();
      placed.push(+b.dataset.i);syncPool();renderZone();
      if(placed.length===blocks.length)judge();
    };
  });
  /* Wrong-order correction, three physical phases per misplaced block:
     pause 250 (see your own order) -> lift 350 ease-out (+30px up, scale 1.04, soft deep shadow)
     -> glide 550 ease-in-out to above its correct slot (correct x, hover height kept;
        neighbours squeeze aside) -> squeeze-in 380 (drop into the gap, squash scaleY .94, rebound).
     Misplaced blocks stagger 120ms apart; correct sentence then holds highlighted 900ms. */
  var FIX={pause:250,lift:350,move:550,drop:380,stagger:120,hold:900,liftPx:30};
  function judge(){
    locked=true;
    var correct=placed.every(function(v,i){return v===i});
    if(correct){
      $('fb').className='feedback good';$('fb').textContent='一次拼对 ✓';
      var pn=document.createElement('div');pn.className='puzzle-nene';pn.innerHTML=characterSVG('jump');$('puzzleWrap').appendChild(pn);
      celebrate();slide.insertAdjacentHTML('beforeend',nextRow('下一句 →'));wireNext();
    }else fixWrongOrder();
  }
  function fixWrongOrder(){
    var fbEl=$('fb');
    var els=Array.prototype.slice.call(zone.querySelectorAll('.block'));
    var byIdx={},first={},final={};
    els.forEach(function(el,pos){byIdx[placed[pos]]=el;first[placed[pos]]=el.getBoundingClientRect()});
    var zoneH=zone.getBoundingClientRect().height;
    /* FLIP: measure the final layout synchronously, restore the user's order before paint */
    blocks.forEach(function(_,idx){zone.appendChild(byIdx[idx])});
    blocks.forEach(function(_,idx){final[idx]=byIdx[idx].getBoundingClientRect()});
    var finalH=zone.getBoundingClientRect().height;
    placed.forEach(function(idx){zone.appendChild(byIdx[idx])});
    zone.style.minHeight=Math.max(zoneH,finalH)+'px';
    function showNext(){
      if(!document.contains(zone)||$('nextBtn'))return;
      slide.insertAdjacentHTML('beforeend',nextRow('看好了 · 下一句 →'));wireNext();
    }
    function settle(){
      if(!document.contains(zone))return;
      placed=blocks.map(function(_,i){return i});
      renderZone();
      zone.querySelectorAll('.block').forEach(function(b){b.classList.add('settled')});
      zone.classList.remove('correcting');zone.dataset.fixPhase='settled';
      fbEl.className='feedback';
      fbEl.innerHTML='<span class="serif" style="font-size:19px;color:#ffe9b8">'+esc(s.text)+'</span>';
      if(REDUCED)showNext();else setTimeout(showNext,FIX.hold);
    }
    if(REDUCED||!els.length||!els[0].animate){settle();return}
    zone.classList.add('correcting');zone.dataset.fixPhase='pause';
    fbEl.className='feedback';fbEl.textContent='看错位的块自己挤回去';
    var misplaced=[];
    placed.forEach(function(idx,pos){if(idx!==pos)misplaced.push(idx)});
    misplaced.sort(function(x,y){return x-y});
    [[FIX.pause,'lift'],[FIX.pause+FIX.lift,'move'],[FIX.pause+FIX.lift+FIX.move,'drop']]
      .forEach(function(ph){setTimeout(function(){if(document.contains(zone))zone.dataset.fixPhase=ph[1]},ph[0])});
    var dur=FIX.lift+FIX.move+FIX.drop;
    var shadowRest='0 5px 0 rgba(185,192,141,1), 0 6px 14px rgba(43,32,96,.18)';
    var shadowLift='0 10px 0 rgba(185,192,141,.45), 0 24px 34px rgba(43,32,96,.45)';
    misplaced.forEach(function(idx,order){
      var el=byIdx[idx];
      var dx=final[idx].left-first[idx].left,dy=final[idx].top-first[idx].top;
      el.classList.add('fixing');el.style.zIndex=30+order;el.style.transformOrigin='50% 100%';
      el.animate([
        {transform:'translate(0px,0px) rotate(0deg) scale(1,1)',boxShadow:shadowRest,offset:0,easing:'ease-out'},
        {transform:'translate(0px,'+(-FIX.liftPx)+'px) rotate(-1.2deg) scale(1.04,1.04)',boxShadow:shadowLift,offset:FIX.lift/dur,easing:'ease-in-out'},
        {transform:'translate('+dx+'px,'+(dy-FIX.liftPx)+'px) rotate(.6deg) scale(1.04,1.04)',boxShadow:shadowLift,offset:(FIX.lift+FIX.move)/dur,easing:'cubic-bezier(.34,1.25,.4,1)'},
        {transform:'translate('+dx+'px,'+(dy+2)+'px) rotate(0deg) scale(1.03,.94)',boxShadow:'0 3px 0 rgba(185,192,141,1), 0 10px 18px rgba(43,32,96,.30)',offset:(FIX.lift+FIX.move+FIX.drop*.72)/dur,easing:'ease-out'},
        {transform:'translate('+dx+'px,'+dy+'px) rotate(0deg) scale(1,1)',boxShadow:shadowRest,offset:1}
      ],{duration:dur,delay:FIX.pause+order*FIX.stagger,fill:'both'});
    });
    /* blocks already in place: dim, then get squeezed aside into their final spot and rebound */
    placed.forEach(function(idx,pos){
      if(idx===pos){
        var el=byIdx[idx];
        var dx=final[idx].left-first[idx].left,dy=final[idx].top-first[idx].top;
        var nudge=dx===0?(pos%2?5:-5):(dx>0?5:-5);
        el.classList.add('dim-correct');el.style.transformOrigin='50% 100%';
        el.animate([
          {transform:'translate(0px,0px) scale(1,1)',opacity:.55,offset:0,easing:'ease-in-out'},
          {transform:'translate('+(dx+nudge)+'px,'+dy+'px) scale(.97,1.02)',opacity:.78,offset:.68,easing:'cubic-bezier(.34,1.4,.4,1)'},
          {transform:'translate('+dx+'px,'+dy+'px) scale(1,1)',opacity:1,offset:1}
        ],{duration:FIX.move+FIX.drop,delay:FIX.pause+FIX.lift,fill:'forwards'});
      }
    });
    var totalTime=FIX.pause+dur+(misplaced.length-1)*FIX.stagger;
    setTimeout(settle,totalTime+30);
  }
  function celebrate(){
    if(REDUCED)return;
    var c=$('confetti'),colors=['#d94a1e','#e0a51f','#a8bfa0','#f1eadd'];
    for(var k=0;k<26;k++){var p=document.createElement('i');
      p.style.left=(Math.random()*100)+'%';p.style.background=colors[k%4];
      p.style.animationDelay=(Math.random()*0.25)+'s';c.appendChild(p)}
  }
}

/* ================= DEEP ================= */
function normalizeDeep(d,s){
  d=d||{};
  var teachSteps=d.teachSteps;
  if(!teachSteps&&d.teach)teachSteps=d.teach.map(function(t){return{say:stripTags(t),hl:''}});
  if(!teachSteps||!teachSteps.length)teachSteps=[{say:'这句的讲解还没贴进来。回到全文预览，点「编辑」盖星，复制补充指令发给本地 AI，把 JSON 粘回来，这里就会长出完整的拆解。',hl:''}];
  return{
    segs:(d.segs&&d.segs.length)?d.segs:[{zh:d.zh||s.zh||s.text,orig:s.text}],
    hints:d.hints||s.chunks.map(function(c){return{t:c,zh:''}}),
    pattern:d.patternName?stripTags(d.pattern||''):stripTags(d.pattern||''),
    teachSteps:teachSteps,
    examples:d.examples||[],
    flipSay:d.flipSay||d.flipLead||'',
    variants:(d.variants&&d.variants.length)?d.variants:[esc(s.text)],
    scenes:(d.scenes||[]).map(function(sc){return{scene:sc.scene||'',say:sc.say||sc.scene||'',lines:sc.lines||[]}}),
    closeSay:d.closeSay||'这一句先嚼到这里。它会在后面的文章里再遇见你。'
  };
}
/* --- deep page 1: 先想一想 (own page, no scroll) --- */
function renderDeepThink(slide,s){
  var d=normalizeDeep(s.deepData,s);
  var marked={};
  slide.innerHTML='<div class="think-page">'+modeRow('<b>精读</b> · 先想一想')+
    '<div class="think-nene">'+characterSVG('think')+'</div>'+
    '<div class="paper think-card thought-card">'+coach('think')+
    '<div class="deep-zh" id="deepZh">'+d.segs.map(function(seg,i){
      return '<button class="zh-seg" data-i="'+i+'">'+esc(seg.zh)+'</button>'}).join('')+'</div></div>'+
    '<p class="tiny-note" style="text-align:center">心里默念一遍 · 点一点说不出的地方</p>'+
    '<div class="hint-row" id="hintBlocks" style="display:none">'+characterSVG('hand')+'<div class="hint-blocks">'+d.hints.map(function(h,i){
      return '<span class="hint-block" style="animation-delay:'+(i*0.12)+'s">'+esc(h.t)+(h.zh?'<small>'+esc(h.zh)+'</small>':'')+'</span>'}).join('')+'</div></div>'+
    '<div id="revealArea"></div>'+
    '<div class="think-foot"><button class="hint-key" id="hintBtn">HINT</button>'+
    '<button class="btn primary" id="revealBtn">想好了 · 看原文</button></div></div>';
  slide.querySelectorAll('.zh-seg').forEach(function(b){
    b.onclick=function(){markCoach('think');var i=b.dataset.i;marked[i]=!marked[i];b.classList.toggle('marked',marked[i])};
  });
  $('hintBtn').onclick=function(){var h=$('hintBlocks');h.style.display=h.style.display==='none'?'flex':'none'};
  $('revealBtn').onclick=function(){
    var origHtml=esc(s.text),notes=[];
    d.segs.forEach(function(seg,i){
      if(marked[i]&&seg.orig){
        var e=esc(seg.orig);
        if(origHtml.indexOf(e)>-1)origHtml=origHtml.replace(e,'<mark>'+e+'</mark>');
        notes.push('「'+seg.zh+'」→ '+seg.orig);
      }
    });
    $('revealArea').innerHTML='<div class="paper reveal-card"><div class="orig">'+origHtml+'</div>'+
      '<div class="note">'+(notes.length?'你点住的地方，在原文里亮起来了：<br>'+notes.map(esc).join('<br>'):'整句都想得出来——看看它和你想的有什么不一样。')+'</div></div>';
    $('revealBtn').textContent='下一步 · 拆开看 ↓';
    $('revealBtn').onclick=function(){renderDeepScroll(slide,s,d)};
    setTimeout(function(){$('revealArea').scrollIntoView({behavior:REDUCED?'auto':'smooth',block:'center'})},60);
  };
}
/* --- teaching dialogue box: character peeks over the top, name tag on the rim --- */
function bubbleHTML(){return '<div class="bubble-wrap">'+
  '<span class="bubble-nene"><img class="nene-peek-img" src="'+NENE_PEEK_IMG+'" alt="NENE" /></span>'+
  '<span class="b-name-tag">NENE<span class="b-spark-white" aria-hidden="true">✦</span></span>'+
  '<button class="bubble" type="button" aria-label="NENE 的讲解 · 点继续">'+
  '<span class="b-txt" style="display:block"></span>'+
  '<span class="b-spark-pink" aria-hidden="true">✦</span>'+
  '<span class="b-foot"><span class="b-dots"></span><span class="b-next" aria-hidden="true"></span></span></button></div>'}
function initBubble(sec,steps,onStep){
  var bubble=sec.querySelector('.bubble'),txt=sec.querySelector('.b-txt'),
      dots=sec.querySelector('.b-dots'),next=sec.querySelector('.b-next'),
      cue=sec.querySelector('.scroll-cue');
  var idx=0,typing=false,timer=null,started=false;
  dots.innerHTML=steps.map(function(){return '<i></i>'}).join('');
  function paintDots(){dots.querySelectorAll('i').forEach(function(el,i){el.classList.toggle('on',i===idx)})}
  function type(text){
    clearInterval(timer);
    if(REDUCED){txt.textContent=text;typing=false;afterType();return}
    typing=true;txt.classList.add('typing');txt.textContent='';
    var n=0;
    timer=setInterval(function(){
      n++;txt.textContent=text.slice(0,n);
      if(n>=text.length){clearInterval(timer);typing=false;txt.classList.remove('typing');afterType()}
    },30);
  }
  function afterType(){
    next.textContent='▼';
    if(idx>=steps.length-1&&cue)cue.classList.add('show');
  }
  function nod(){
    var nene=sec.querySelector('.bubble-nene .character');
    if(!nene||REDUCED)return;
    nene.classList.remove('step-nod');void nene.getBoundingClientRect();
    nene.classList.add('step-nod');
    setTimeout(function(){nene.classList.remove('step-nod')},700);
  }
  function go(i){
    idx=i;paintDots();next.textContent='';
    nod();
    if(onStep)onStep(steps[idx],idx);
    type(steps[idx].say||'');
  }
  bubble.onclick=function(){
    if(!started)return;
    if(typing){clearInterval(timer);typing=false;txt.classList.remove('typing');
      txt.textContent=steps[idx].say||'';afterType();return}
    if(idx<steps.length-1)go(idx+1);
  };
  return{start:function(){if(started)return;started=true;go(0)}};
}
function hlSentence(text,hl,drawn){
  if(!hl)return esc(text);
  var i=text.indexOf(hl);
  if(i<0)return esc(text);
  return '<span class="dim-part">'+esc(text.slice(0,i))+'</span>'+
    '<span class="hl-part'+(drawn?' drawn':'')+'">'+esc(hl)+'</span>'+
    '<span class="dim-part">'+esc(text.slice(i+hl.length))+'</span>';
}
/* Highlight choreography synced with the teaching steps:
   first step draws the marker left→right once typing has begun;
   later steps retract the old marker (erase right→left, 350ms), pause,
   then redraw on the new part (450ms). Never an instant jump. */
function makeHighlightPainter(el,text){
  var token=0,currentHl=null,hasPainted=false;
  return function(step){
    var ps=el.querySelector('#patternSent');if(!ps)return;
    var hl=(step&&step.hl)||'';
    if(hasPainted&&hl===currentHl)return;
    var mine=++token,first=!hasPainted;
    hasPainted=true;currentHl=hl;
    if(REDUCED){ps.innerHTML=hlSentence(text,hl,true);return}
    if(first){
      ps.innerHTML=hlSentence(text,hl,false);
      setTimeout(function(){
        if(mine!==token)return;
        var h=ps.querySelector('.hl-part');if(h)h.classList.add('drawn');
      },280);
      return;
    }
    var old=ps.querySelector('.hl-part');
    if(old)old.classList.remove('drawn');
    setTimeout(function(){
      if(mine!==token)return;
      ps.innerHTML=hlSentence(text,hl,false);
      void ps.offsetWidth;
      requestAnimationFrame(function(){
        if(mine!==token)return;
        var h=ps.querySelector('.hl-part');if(h)h.classList.add('drawn');
      });
    },460);
  };
}
/* Option phrases for 换个说法: each chip is the <mark>ed part of one variant;
   tapping it shows that variant's full sentence. Duplicate variants collapse. */
function variantOptions(variants){
  var seen={},out=[];
  (variants||[]).forEach(function(v){
    var m=String(v).match(/<mark>([\s\S]*?)<\/mark>/);
    var label=m?stripTags(m[1]):stripTags(v);
    var key=label+'|'+stripTags(v);
    if(seen[key]||!label)return;
    seen[key]=1;out.push({label:label,html:v});
  });
  return out;
}
/* --- deep page 2: PPT focus scroll --- */
function renderDeepScroll(slide,s,d){
  var secs=[];
  /* ① pattern */
  secs.push({pill:'<b>01</b> · 句型怎么搭',kind:'pattern',html:
    '<div class="paper pattern-card holes"><span class="tape" aria-hidden="true"></span>'+
    '<div class="pattern-sent" id="patternSent">'+esc(s.text)+'</div>'+
    (d.pattern?'<span class="pattern-formula">'+esc(d.pattern)+'</span>':'')+'</div>'+bubbleHTML()+
    '<div class="scroll-cue">↓</div>'});
  /* ① examples, each its own focus screen */
  d.examples.forEach(function(ex,i){
    secs.push({pill:'<b>01</b> · 同一个骨架 '+(i+1)+'/'+d.examples.length,kind:'example',ex:ex,html:
      '<div class="paper example-card holes"><span class="tape" aria-hidden="true"></span>'+
      '<div class="en">'+safeMark(ex.en)+'</div><div class="zh">'+esc(ex.zh||'')+'</div></div>'+bubbleHTML()+
      '<div class="scroll-cue">↓</div>'});
  });
  /* ② variants: quiet sentence + option-phrase chips (no flip, no bubble) */
  var variantOpts=variantOptions(d.variants);
  if(variantOpts.length>1){
    secs.push({pill:'<b>02</b> · 换个说法',kind:'variant',opts:variantOpts,html:
      '<div class="variant-card"><div class="vc-sent" id="variantSent">'+safeMark(variantOpts[0].html)+'</div></div>'+
      '<div class="variant-chips">'+variantOpts.map(function(o,oi){
        return '<button class="variant-chip'+(oi===0?' sel':'')+'" aria-pressed="'+(oi===0)+'">'+esc(o.label)+
          (oi===1?coach('variant'):'')+'</button>'}).join('')+'</div>'+
      '<div class="scroll-cue">↓</div>'});
  }
  /* ③ concrete scenes, each its own focus screen */
  d.scenes.forEach(function(sc,i){
    secs.push({pill:'<b>03</b> · 用得上的时候 '+(i+1)+'/'+d.scenes.length,kind:'scene',sc:sc,html:
      bubbleHTML()+
      '<div class="paper dialogue-card holes" style="margin-top:26px">'+
      sc.lines.map(function(l,li){
        return '<div class="dline '+String(l[0]).toLowerCase()+'" style="animation-delay:'+(0.25+li*0.45)+'s">'+
        '<span class="who">'+(String(l[0]).toUpperCase()==='B'?characterSVG('idle'):esc(l[0]))+'</span><div class="say">'+safeMark(l[1])+'<small>'+esc(l[2]||'')+'</small></div></div>'}).join('')+
      '</div><div class="scroll-cue">↓</div>'});
  });
  /* closing */
  var art=state.article;art.stickers=art.stickers||[];
  if(art.stickers.indexOf(s.text)<0)art.stickers.push(s.text);
  secs.push({pill:'<b>★</b> · 嚼完了',kind:'close',html:
    bubbleHTML()+'<div class="sticker-earn"><div class="big-sticker">★</div>'+
    '<div class="sticker-cap">贴纸贴回这一页了</div></div>'+
    '<div class="btn-row"><button class="btn primary" id="nextBtn">下一句 →</button></div>'});

  slide.innerHTML=secs.map(function(sec,i){
    return '<section class="focus-sec" data-kind="'+sec.kind+'" data-i="'+i+'"><div class="sec-inner">'+
      '<div class="sec-pill-row"><span class="pill">'+sec.pill+'</span></div>'+sec.html+'</div></section>';
  }).join('');
  document.documentElement.classList.add('snap');
  overlay.scrollTop=0;
  wireNext();

  var controllers={};
  secs.forEach(function(sec,i){
    var el=slide.querySelector('.focus-sec[data-i="'+i+'"]');
    if(sec.kind==='pattern'){
      controllers[i]=initBubble(el,d.teachSteps,makeHighlightPainter(el,s.text));
    }else if(sec.kind==='example'){
      controllers[i]=initBubble(el,[{say:sec.ex.say||'同一个骨架，换个场面——亮着的那块，就是刚才那把钥匙。'}]);
    }else if(sec.kind==='variant'){
      var selIdx=0,cueEl=el.querySelector('.scroll-cue'),cueShown=false;
      controllers[i]={start:function(){
        if(cueShown)return;cueShown=true;
        setTimeout(function(){if(cueEl)cueEl.classList.add('show')},REDUCED?60:650);
      }};
      el.querySelectorAll('.variant-chip').forEach(function(chip,ci){
        chip.onclick=function(){
          markCoach('variant');
          if(ci===selIdx)return;
          selIdx=ci;
          el.querySelectorAll('.variant-chip').forEach(function(c,di){
            c.classList.toggle('sel',di===ci);
            c.setAttribute('aria-pressed',di===ci?'true':'false');
          });
          var sent=el.querySelector('#variantSent');
          sent.innerHTML=safeMark(sec.opts[ci].html);
          var mk=sent.querySelector('mark');
          if(mk&&!REDUCED){
            mk.classList.add('swap-in');
            setTimeout(function(){mk.classList.remove('swap-in')},300);
          }
        };
      });
    }else if(sec.kind==='scene'){
      controllers[i]=initBubble(el,[{say:sec.sc.say}]);
    }else if(sec.kind==='close'){
      controllers[i]=initBubble(el,[{say:d.closeSay}]);
    }
  });

  /* animate only the block scrolled to */
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      var i=+e.target.dataset.i;
      if(e.isIntersecting){
        e.target.classList.add('active','seen');
        if(controllers[i])controllers[i].start();
      }else{
        e.target.classList.remove('active');
      }
    });
  },{threshold:0.45});
  slide.querySelectorAll('.focus-sec').forEach(function(sec){io.observe(sec)});
}

/* ================= OVERLAY LIFECYCLE & PUBLIC API ================= */
var shelfExit = $('shelfExitBtn');
if (shelfExit) {
  shelfExit.onclick = function() {
    closeOverlay();
  };
}

function openOverlay(targetView) {
  ensureMounted();
  var br = getBridge();
  if (br && typeof br.getLang === 'function') {
    var l = br.getLang();
    if (l === 'en' || l === 'ja' || l === 'ko') state.lang = l;
  }
  loadFromBridge();
  isOpen = true;
  flowSessionStart = Date.now();
  overlay.classList.add('is-open');
  overlay.setAttribute('aria-hidden', 'false');
  renderShelf();
  showView(targetView || 'shelf');
}

function closeOverlay() {
  if (!overlay) return;
  flushFlowSession();
  document.documentElement.classList.remove('snap');
  isOpen = false;
  state.edit = null;
  overlay.classList.remove('is-open');
  overlay.setAttribute('aria-hidden', 'true');
  var bb = $('bottomBar');
  if (bb) bb.style.display = 'none';
}

function openPassage(id) {
  openOverlay('shelf');
  var found = null;
  ['en','ja','ko'].forEach(function(k){
    (ARTICLES[k] || []).forEach(function(a){
      if (String(a.id) === String(id)) {
        found = a;
        state.lang = k;
      }
    });
  });
  if (found) {
    state.article = found;
    state.pickedIdx = null;
    renderPreview();
    showView('preview');
  }
}

/* Pre-seed award flags so initial sample guides don't spam award on open */
Object.keys(ARTICLES).forEach(function(k){
  ARTICLES[k].forEach(function(a){
    if (a.flow >= a.sents.length) a.awardFlow = true;
    if (a.desk >= a.sents.length) a.awardDesk = true;
  });
});

/* Build guides export matching app.js expectations */
var guidesExport = {};
['en','ja','ko'].forEach(function(k){
  var first = (SEED_BY_LANG[k] || [])[0];
  if (first) {
    guidesExport[k] = {
      title: first.title,
      text: first.sents.map(function(s){ return s.text; }).join(' '),
      flowSents: first.sents
    };
  }
});

window.__neneLongFlow = {
  open: function() { openOverlay('shelf'); },
  close: closeOverlay,
  openPassage: openPassage,
  guides: guidesExport
};

})();
