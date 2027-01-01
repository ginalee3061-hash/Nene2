/* READ · Flow (ported from READ Flow 工具.html, scoped inside #longFlowOverlay) */
(function(){
'use strict';

var OVERLAY_HTML = '<div class="scenery" aria-hidden="true">\n  <div class="stars"></div><div class="moon"></div>\n  <svg viewBox="0 0 1440 460" preserveAspectRatio="none">\n    <path d="M0 210 Q 240 90 520 170 T 1080 150 T 1440 190 V460 H0 Z" fill="#8d7bd8" opacity=".75"/>\n    <path d="M0 300 Q 300 190 640 265 T 1440 285 V460 H0 Z" fill="#6f5cc0" opacity=".9"/>\n    <path d="M0 385 Q 360 300 760 360 T 1440 375 V460 H0 Z" fill="#5847a8"/>\n    <path d="M180 460 C 420 380, 560 420, 760 368 C 960 318, 1120 392, 1300 340" fill="none" stroke="#ffeec2" stroke-width="5" stroke-dasharray="1 22" stroke-linecap="round" opacity=".8"/>\n    <g fill="#4c3d96">\n      <circle cx="150" cy="300" r="34"/><rect x="144" y="318" width="12" height="34" rx="5"/>\n      <circle cx="1255" cy="268" r="42"/><rect x="1248" y="292" width="14" height="40" rx="6"/>\n      <circle cx="1330" cy="300" r="28"/><rect x="1324" y="316" width="11" height="30" rx="5"/>\n      <circle cx="70" cy="345" r="26"/><rect x="64" y="360" width="11" height="28" rx="5"/>\n    </g>\n    <g fill="#ffe9b8"><circle cx="300" cy="402" r="4"/><circle cx="980" cy="420" r="4"/><circle cx="1180" cy="398" r="3.5"/><circle cx="520" cy="432" r="3.5"/></g>\n  </svg>\n</div>\n<div class="wrap">\n\n  <!-- ============ SHELF · 黄昏小径 ============ -->\n  <section id="view-shelf" class="view on">\n    <div class="topbar">\n      <div style="display:flex;align-items:center;gap:8px"><button class="icon-key dark" id="shelfExitBtn" aria-label="返回主页">←</button><span class="pill"><span class="dotlive"></span><b>READ</b></span></div>\n      <div class="top-actions">\n        <button class="icon-key" id="langBtn" aria-label="切换语言">文</button>\n        <button class="icon-key plus" id="plusBtn" aria-label="新建文章">＋</button>\n        <div class="lang-menu" id="langMenu"></div>\n      </div>\n    </div>\n    <div class="shelf-hero" id="shelfHero"></div>\n    <div class="cards" id="cards"></div>\n  </section>\n\n  <!-- ============ CREATE · 手帐 ============ -->\n  <section id="view-create" class="view">\n    <div class="back-row"><button class="icon-key dark" data-back="shelf" aria-label="返回">←</button>\n      <span class="pill"><b>NEW</b> · 新的一页</span></div>\n    <div class="paper journal"><span class="tape" aria-hidden="true"></span>\n      <div class="field-label">Title · 标题</div>\n      <input type="text" id="newTitle" placeholder="给这一页起个名字">\n      <div class="field-label">Text · 粘贴长文</div>\n      <textarea id="newText" rows="6" placeholder="Paste a long text here…"></textarea>\n      <div class="field-label" id="splitLabel">点句子 = 精读 ★</div>\n      <div class="sent-blocks" id="sentBlocks"></div>\n      <div class="field-label">JSON · 粘回 AI 的讲解</div>\n      <textarea id="jsonBox" rows="4" placeholder=\'{"deep":[…]}\'></textarea>\n    </div>\n    <div style="height:30px"></div>\n  </section>\n\n  <!-- ============ PREVIEW · 笔记本 ============ -->\n  <section id="view-preview" class="view">\n    <div class="back-row"><button class="icon-key dark" data-back="shelf" aria-label="返回">←</button>\n      <span class="pill" id="pvCrumb">PREVIEW</span>\n      <button class="edit-key" id="editToggle">✎ 编辑</button></div>\n    <h2 class="page-title" id="pvTitle"></h2>\n    <p class="tiny-note" id="modeNote"></p>\n    <div id="editPanel"></div>\n    <div class="notebook-wrap">\n      <div class="paper preview-sheet holes" id="previewList"></div>\n    </div>\n    <div style="height:30px"></div>\n  </section>\n\n  <!-- ============ FLOW ============ -->\n  <section id="view-flow" class="view">\n    <div class="flow-head">\n      <button class="icon-key dark" id="flowExit" aria-label="退出">✕</button>\n      <span class="where" id="flowWhere"></span>\n      <div class="ring-wrap" id="ringWrap" aria-label="进度">\n        <svg width="54" height="54"><circle cx="27" cy="27" r="22" fill="none" stroke="rgba(255,250,240,.25)" stroke-width="3.5"/>\n        <circle id="ringArc" cx="27" cy="27" r="22" fill="none" stroke="#ffe9b8" stroke-width="3.5"\n          stroke-linecap="round" stroke-dasharray="138.2" stroke-dashoffset="138.2" style="transition:stroke-dashoffset .7s ease"/></svg>\n        <span class="ring-num" id="ringNum"></span>\n      </div>\n    </div>\n    <div class="stage"><div id="stageBody"></div></div>\n    <div style="height:40px"></div>\n  </section>\n\n  <!-- ============ DESK ============ -->\n  <section id="view-desk" class="view">\n    <div class="back-row"><button class="icon-key dark" data-back="preview" aria-label="返回">←</button>\n      <span class="pill"><b>DESK</b></span></div>\n    <h2 class="page-title" id="deskTitle"></h2>\n    <div id="deskList"></div>\n    <div style="height:30px"></div>\n  </section>\n\n  <!-- ============ FINISH ============ -->\n  <section id="view-finish" class="view">\n    <div class="finish">\n      <div id="finishNene"></div>\n      <div class="paper finish-card"><span class="tape" aria-hidden="true"></span>\n        <div class="big">这一篇，嚼完了。</div>\n        <p id="finishNote"></p>\n      </div>\n    </div>\n  </section>\n\n  <!-- ============ AWARD · 读满揭晓 ============ -->\n  <section id="view-award" class="view">\n    <div class="award-stage">\n      <div class="award-kicker">嚼完啦 · 获得一枚贴纸</div>\n      <div class="award-glow">\n        <div class="award-rays" aria-hidden="true"></div>\n        <div class="award-halo" aria-hidden="true"></div>\n        <div class="award-spark" id="awardSpark" aria-hidden="true"></div>\n        <div class="award-badge-pop" id="awardBadge"></div>\n      </div>\n      <div class="award-title" id="awardTitle"></div>\n      <div class="award-sub" id="awardSub"></div>\n      <div class="award-nene" id="awardNene"></div>\n    </div>\n  </section>\n</div>\n\n<div class="bottom-bar" id="bottomBar" style="display:none"><div class="inner" id="bottomInner"></div></div>\n<div class="toast" id="toast"></div>';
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
  var clean=text.replace(/\s+/g,' ').trim();if(!clean)return[];
  var parts=clean.match(/[^.!?。！？…]+[.!?。！？…]+["'”’)]?|[^.!?。！？…]+$/g)||[];
  return parts.map(function(p){return p.trim()}).filter(function(p){return p.length>1});
}
function chunkify(text){
  var words=text.split(/\s+/);
  if(words.length<=3)return[text];
  var chunks=[],per=Math.ceil(words.length/Math.min(4,Math.ceil(words.length/3)));
  for(var i=0;i<words.length;i+=per)chunks.push(words.slice(i,i+per).join(' '));
  return chunks;
}
function splitInput(){
  var texts=splitText($('newText').value);
  var prevDeep={};draftSents.forEach(function(s){if(s.deep)prevDeep[s.text]=1});
  draftSents=texts.map(function(t){return{text:t,zh:'',chunks:chunkify(t),deep:!!prevDeep[t],deepData:null}});
  var box=$('sentBlocks');box.innerHTML='';
  var deepN=draftSents.filter(function(s){return s.deep}).length;
  $('splitLabel').textContent=draftSents.length?('点句子 = 精读 ★ · '+deepN+' / '+draftSents.length):'点句子 = 精读 ★';
  if(!draftSents.length){box.innerHTML='<div class="empty-hint">✦<br>句子会在这里像贴纸一样，一句一句贴上来</div>';return}
  draftSents.forEach(function(s,i){
    var b=document.createElement('button');b.className='sent-block'+(s.deep?' deep':'');
    b.style.animationDelay=(i*0.07)+'s';
    b.innerHTML='<span class="dot">★</span><span style="flex:1">'+esc(s.text)+'</span><span class="tag">'+(s.deep?'精读':'轻读')+'</span>'+(i===0?coach('create'):'');
    b.onclick=function(){markCoach('create');s.deep=!s.deep;splitInput()};
    box.appendChild(b);
  });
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
  if(!state.edit||!state.edit.showJson){panel.innerHTML='';return}
  panel.innerHTML='<div class="paper edit-panel"><span class="tape" aria-hidden="true"></span>'+
    '<div class="field-label">JSON · 粘回补充的讲解</div>'+
    '<textarea id="editJson" rows="4" placeholder=\'{"deep":[…]}\'>'+esc(state.edit.jsonText)+'</textarea>'+
    '<div class="panel-foot"><span class="panel-nene">'+characterSVG('idle')+'</span>'+
    '<button class="btn primary" id="editConfirmBtn">确认补充</button></div></div>';
  $('editJson').addEventListener('input',function(e){state.edit.jsonText=e.target.value});
  $('editConfirmBtn').onclick=confirmSupplement;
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
  $('modeNote').textContent=editing?'点句子 · 盖星 = 精读，再点取消'
    :(state.pickedIdx!=null?'已选第 '+(state.pickedIdx+1)+' 句 · 选一种读法 ↓'
      :'点一句选起点 · 或直接选一种读法 ↓');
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
function bubbleHTML(){return '<div class="bubble-wrap"><span class="bubble-nene">'+characterSVG('idle')+'</span>'+
  '<span class="b-name-tag">'+esc(CHARACTER_NAME.toUpperCase())+'</span>'+
  '<button class="bubble" type="button" aria-label="'+esc(CHARACTER_NAME)+' 的讲解 · 点继续">'+
  '<span class="b-txt" style="display:block"></span>'+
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
