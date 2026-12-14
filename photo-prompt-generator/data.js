/* 選択肢データと項目定義 */
'use strict';

const o = (ja, en, x = {}) => Object.assign({ id: ja, ja, en }, x);

/* 気温帯: cold / cool / mild / warm / hot */
const ALL_T = ['cold', 'cool', 'mild', 'warm', 'hot'];
const NOT_HOT = ['cold', 'cool', 'mild', 'warm'];
const NOT_COLD = ['cool', 'mild', 'warm', 'hot'];
const WARMISH = ['mild', 'warm', 'hot'];
const COOLISH = ['cold', 'cool', 'mild'];

const DATA = {};

/* ================= 環境 ================= */
DATA.season = [
  o('早春', 'early spring, still a little chilly', { temp: 'cool' }),
  o('春', 'mild spring', { temp: 'mild' }),
  o('梅雨', 'Japanese rainy season in early summer', { temp: 'warm', r15w: 1.5 }),
  o('真夏', 'midsummer heat', { temp: 'hot', r15w: 2.5 }),
  o('初秋', 'early autumn, lingering warmth', { temp: 'warm', r15w: 1.5 }),
  o('秋', 'crisp autumn', { temp: 'mild' }),
  o('晩秋', 'late autumn', { temp: 'cool' }),
  o('冬', 'winter', { temp: 'cold' }),
  o('真冬', 'the depth of winter', { temp: 'cold' }),
];

DATA.location = [
  o('都会の交差点', 'a busy city crosswalk', { tags: ['out', 'urban', 'street', 'neon'] }),
  o('飲み屋街の路地裏', 'a narrow back alley lined with small bars', { r15w: 2, tags: ['out', 'urban', 'street', 'neon', 'wall'] }),
  o('昔ながらの商店街', 'an old covered shopping arcade', { tags: ['out', 'urban', 'street', 'shop', 'public'] }),
  o('駅のホーム', 'a train station platform', { tags: ['out', 'urban', 'public', 'seat', 'stairs'] }),
  o('電車の車内', 'inside a commuter train car', { tags: ['in', 'public', 'seat', 'window'] }),
  o('歩道橋の上', 'on a pedestrian bridge over traffic', { tags: ['out', 'urban', 'railing', 'stairs', 'street'] }),
  o('住宅街の坂道', 'a sloped residential street', { tags: ['out', 'street', 'wall'] }),
  o('ビルの屋上', 'a building rooftop overlooking the city', { r15w: 2, tags: ['out', 'urban', 'railing', 'seat'] }),
  o('高架下', 'under an elevated railway', { tags: ['out', 'urban', 'wall', 'street', 'neon'] }),
  o('コンビニの前', 'in front of a convenience store', { tags: ['out', 'urban', 'street', 'neon', 'wall'] }),
  o('カフェの窓際席', 'a window seat in a cozy café', { tags: ['in', 'cafe', 'seat', 'table', 'window', 'public'] }),
  o('カフェのテラス席', 'a café terrace', { tags: ['out', 'cafe', 'seat', 'table', 'public', 'street'] }),
  o('レトロな喫茶店', 'a retro Showa-era coffee shop', { tags: ['in', 'cafe', 'seat', 'table', 'window', 'public'] }),
  o('古本屋', 'a cramped used bookstore', { tags: ['in', 'shop', 'shelf', 'public'] }),
  o('図書館', 'a quiet library between tall bookshelves', { tags: ['in', 'shelf', 'seat', 'table', 'window', 'public'] }),
  o('美術館', 'a white-walled art gallery', { tags: ['in', 'public', 'wall', 'seat'] }),
  o('オフィス', 'a modern office by a large window', { tags: ['in', 'office', 'seat', 'table', 'window', 'public'] }),
  o('自宅のリビング', 'a sunlit apartment living room', { r15w: 2, tags: ['in', 'home', 'seat', 'table', 'window', 'sofa', 'lie', 'shelf'] }),
  o('寝室', 'a bedroom with rumpled white sheets', { r15w: 3, tags: ['in', 'home', 'bed', 'window', 'lie', 'seat'] }),
  o('自宅のキッチン', 'a small home kitchen', { tags: ['in', 'home', 'kitchen', 'window', 'shelf', 'table'] }),
  o('ベランダ', 'an apartment balcony with potted plants', { tags: ['out', 'balcony', 'railing', 'plants'] }),
  o('和室', 'a traditional tatami room with sliding paper doors', { tags: ['in', 'home', 'window', 'lie', 'traditional'] }),
  o('古着屋', 'a vintage clothing shop', { tags: ['in', 'shop', 'shelf', 'public'] }),
  o('花屋', 'a small flower shop', { tags: ['in', 'shop', 'shelf', 'plants', 'public'] }),
  o('スーパーの通路', 'a supermarket aisle', { tags: ['in', 'shop', 'shelf', 'public'] }),
  o('コインランドリー', 'a laundromat', { tags: ['in', 'public', 'seat', 'window'] }),
  o('ホテルの部屋', 'a hotel room', { r15w: 4, tags: ['in', 'hotel', 'bed', 'window', 'seat', 'lie', 'sofa'] }),
  o('ホテルのラウンジ', 'an elegant hotel lounge', { r15w: 2, tags: ['in', 'formal', 'seat', 'table', 'public', 'window'] }),
  o('ビストロ', 'a candlelit bistro table', { r15w: 2, tags: ['in', 'restaurant', 'seat', 'table', 'public'] }),
  o('公園の芝生', 'a park lawn', { tags: ['out', 'park', 'nature', 'trees', 'lie', 'seat'] }),
  o('桜並木', 'a path lined with cherry blossoms', { tags: ['out', 'park', 'trees', 'seat'], seasons: ['早春', '春'] }),
  o('紅葉の公園', 'a park full of autumn foliage', { tags: ['out', 'park', 'trees', 'seat', 'lie'], seasons: ['秋', '晩秋'] }),
  o('森の小道', 'a forest trail', { tags: ['out', 'nature', 'trees', 'rough'] }),
  o('ひまわり畑', 'a sunflower field', { tags: ['out', 'nature', 'rough'], seasons: ['真夏', '初秋'] }),
  o('海辺の砂浜', 'a sandy beach', { r15w: 4, tags: ['out', 'beach', 'water', 'rough', 'lie', 'nature'] }),
  o('海沿いの防波堤', 'a seaside breakwater', { tags: ['out', 'water', 'seat', 'railing'] }),
  o('河川敷', 'a grassy riverside embankment', { tags: ['out', 'water', 'nature', 'lie', 'seat', 'stairs'] }),
  o('湖のほとりの桟橋', 'a wooden pier on a lake', { tags: ['out', 'water', 'nature', 'seat'] }),
  o('雪の公園', 'a snow-covered park', { tags: ['out', 'snow', 'park', 'trees', 'rough', 'seat'], temps: ['cold'] }),
  o('山の展望台', 'a mountain lookout', { tags: ['out', 'nature', 'rough', 'railing'] }),
  o('神社の参道', 'a shrine approach with stone lanterns', { tags: ['out', 'traditional', 'trees', 'stairs'] }),
  o('古い町並み', 'a historic street of old wooden houses', { tags: ['out', 'traditional', 'street', 'wall'] }),
  o('夏祭りの屋台通り', 'a summer festival street with food stalls and paper lanterns', { tags: ['out', 'festival', 'neon', 'street', 'traditional'], seasons: ['梅雨', '真夏', '初秋'], times: ['夕焼け', 'ブルーアワー', '夜'] }),
  o('遊園地', 'an amusement park', { tags: ['out', 'public', 'neon', 'seat'] }),
  o('大学のキャンパス', 'a university campus courtyard', { tags: ['out', 'public', 'trees', 'seat', 'stairs'] }),
  o('アトリエ', 'an art studio with easels and paint-stained tables', { tags: ['in', 'studio', 'table', 'window', 'seat', 'shelf'] }),
  o('ガラスの温室', 'a glass greenhouse full of tropical plants', { tags: ['in', 'plants', 'window', 'public'] }),
  o('地下鉄の通路', 'a tiled subway passage', { tags: ['in', 'public', 'wall', 'urban', 'stairs'] }),
  o('屋上駐車場', 'an empty rooftop parking lot', { tags: ['out', 'urban', 'railing'] }),
  o('雨のバス停', 'a bus stop with a small shelter', { tags: ['out', 'street', 'seat'] }),
  o('屋外の階段', 'outdoor concrete stairs', { tags: ['out', 'urban', 'stairs', 'seat', 'railing'] }),
  o('古いアパートの外廊下', 'the open-air corridor of an old apartment building', { tags: ['out', 'railing', 'wall'] }),
  o('空港のロビー', 'an airport terminal by huge windows', { tags: ['in', 'public', 'seat', 'window'] }),
  o('田んぼのあぜ道', 'a narrow path between rice fields', { tags: ['out', 'nature', 'rural', 'rough'] }),
  o('無人駅', 'a tiny rural train station', { tags: ['out', 'rural', 'seat'] }),
  o('水族館', 'a dim aquarium in front of a big tank', { tags: ['in', 'public', 'water', 'wall'] }),
  o('ホテルのプールサイド', 'a hotel poolside with sun loungers', { r15w: 6, tags: ['out', 'pool', 'water', 'seat', 'lie', 'hotel'], temps: ['warm', 'hot'] }),
  o('ナイトプール', 'a night pool glowing with colorful lights', { r15w: 6, tags: ['out', 'pool', 'water', 'seat', 'neon', 'hotel'], temps: ['warm', 'hot'], times: ['ブルーアワー', '夜', '深夜'] }),
];

DATA.time = [
  o('早朝', 'early morning just after sunrise', { flags: ['day', 'low'] }),
  o('朝', 'morning', { flags: ['day'] }),
  o('正午', 'midday', { flags: ['day', 'high'] }),
  o('午後', 'afternoon', { flags: ['day'] }),
  o('ゴールデンアワー', 'golden hour', { flags: ['day', 'low'] }),
  o('夕焼け', 'sunset', { flags: ['low', 'dusk'] }),
  o('ブルーアワー', 'blue hour after sunset', { flags: ['dusk', 'dark'] }),
  o('夜', 'night', { flags: ['dark'] }),
  o('深夜', 'late at night', { flags: ['dark'] }),
];

DATA.weather = [
  o('快晴', 'a clear cloudless sky', { flags: ['sun'] }),
  o('晴れ時々曇り', 'a partly cloudy sky', { flags: ['sun'] }),
  o('薄曇り', 'thin high clouds softening the sun', { flags: ['soft', 'sun'] }),
  o('曇天', 'an overcast gray sky', { flags: ['soft'] }),
  o('小雨', 'light drizzle', { flags: ['rain', 'soft'] }),
  o('本降りの雨', 'heavy rain', { flags: ['rain', 'soft'] }),
  o('雨上がり', 'just after the rain, wet reflective ground', { flags: ['soft', 'wet'] }),
  o('霧', 'misty fog', { flags: ['soft'] }),
  o('雪が舞う', 'gently falling snow', { flags: ['snow', 'soft'], temps: ['cold'] }),
  o('強い風', 'a strong breeze', { flags: ['sun', 'wind'] }),
  o('蒸し暑いもや', 'hazy humid air', { flags: ['soft', 'sun'], temps: ['warm', 'hot'] }),
  o('雪の翌日の晴天', 'bright sunshine after a snowfall, snow on the ground', { flags: ['sun', 'snowground'], temps: ['cold'] }),
];

const DAY = ['早朝', '朝', '正午', '午後', 'ゴールデンアワー'];
const DUSKNIGHT = ['夕焼け', 'ブルーアワー', '夜', '深夜'];
DATA.light = [
  o('直射日光', 'harsh direct sunlight with crisp hard shadows', { times: ['朝', '正午', '午後'], wx: ['sun'], needs: ['out', 'window'] }),
  o('木漏れ日', 'dappled sunlight filtering through leaves', { times: ['早朝', '朝', '正午', '午後', 'ゴールデンアワー'], wx: ['sun'], needs: ['trees'] }),
  o('太陽の逆光', 'backlit by the sun with a glowing rim light', { times: ['早朝', '朝', '午後', 'ゴールデンアワー', '夕焼け'], wx: ['sun'], needs: ['out', 'window'] }),
  o('低い位置からの斜光', 'low warm side light raking across the scene', { times: ['早朝', 'ゴールデンアワー', '夕焼け'], wx: ['sun'] }),
  o('曇りの柔らかい光', 'soft diffused overcast light', { times: DAY, wx: ['soft'], needs: ['out'] }),
  o('窓からの自然光', 'soft natural light from a window', { times: DAY.concat(['夕焼け']), needs: ['window'] }),
  o('ブラインド越しの光', 'sunlight through window blinds casting striped shadows', { times: ['早朝', '朝', '正午', '午後', 'ゴールデンアワー'], wx: ['sun'], needs: ['window'] }),
  o('暖色の室内照明', 'warm tungsten interior lighting', { needs: ['in'] }),
  o('蛍光灯', 'flat cool fluorescent overhead lighting', { needs: ['in'], avoid: ['home', 'formal', 'restaurant', 'hotel'] }),
  o('ネオンサイン', 'colorful neon signs casting colored light', { times: ['ブルーアワー', '夜', '深夜'], needs: ['neon'] }),
  o('街灯', 'orange sodium streetlights', { times: ['ブルーアワー', '夜', '深夜'], needs: ['street', 'urban', 'rural'] }),
  o('カメラ直付けフラッシュ', 'direct on-camera flash with hard shadows behind her', { w: 1.2 }),
  o('日中シンクロ', 'daylight fill flash balancing the ambient light', { times: DAY, needs: ['out'] }),
  o('キャンドル', 'flickering candlelight', { times: DUSKNIGHT, needs: ['home', 'restaurant', 'hotel', 'cafe', 'traditional'] }),
  o('スマホ画面の明かり', 'lit only by the glow of a phone screen', { times: ['夜', '深夜'] }),
  o('薄暮のアンビエント光', 'soft ambient twilight glow', { times: ['夕焼け', 'ブルーアワー'], needs: ['out', 'window'] }),
  o('雪の照り返し', 'bright light bouncing off the snow', { times: DAY, wx: ['snow', 'snowground'], needs: ['out'] }),
  o('水面の反射光', 'shimmering light reflected off the water', { times: DAY.concat(['夕焼け']), needs: ['water'] }),
  o('ショーウィンドウの混合光', 'mixed light spilling from shop windows', { times: ['夕焼け', 'ブルーアワー', '夜', '深夜'], needs: ['street', 'shop'] }),
  o('天窓からのトップライト', 'light falling from a skylight above', { times: DAY, needs: ['in'], avoid: ['shop', 'restaurant'] }),
  o('提灯の灯り', 'warm glow of paper lanterns', { times: ['夕焼け', 'ブルーアワー', '夜', '深夜'], needs: ['festival', 'traditional'] }),
];

/* ================= 人物 ================= */
DATA.faceShape = [
  o('卵型', 'an oval face'), o('丸顔', 'a round face'), o('面長', 'a long oval face'),
  o('ハート型', 'a heart-shaped face'), o('ベース型', 'a face with a strong square jawline'),
  o('ひし形', 'a diamond-shaped face with defined cheekbones'), o('逆三角形', 'an inverted-triangle face with a pointed chin'),
  o('シャープなVライン', 'a small face with a sharp V-line jaw'), o('ふっくら頬', 'a face with soft full cheeks'),
  o('頬骨が高い', 'a face with high cheekbones'), o('縦長で顎がシャープ', 'a long face with a sharp chin'),
];
DATA.eyes = [
  o('アーモンド形', 'almond-shaped eyes'), o('丸く大きな目', 'large round eyes'), o('切れ長の一重', 'narrow monolid eyes'),
  o('くっきり二重', 'eyes with distinct double eyelids'), o('奥二重', 'hooded inner-double-lid eyes'), o('タレ目', 'gently downturned eyes'),
  o('ツリ目', 'upturned cat-like eyes'), o('離れ目', 'wide-set eyes'), o('寄り目がち', 'slightly close-set eyes'),
  o('涙袋がぷっくり', 'eyes with prominent puffy under-eye fat (aegyo-sal)'), o('小さめで涼しげ', 'small calm eyes'),
  o('三白眼ぎみ', 'slightly sanpaku eyes'), o('奥まった目', 'deep-set eyes'),
];
DATA.nose = [
  o('小ぶり', 'a small button nose'), o('鼻筋が通る', 'a straight, defined nose bridge'), o('丸みのある鼻', 'a soft rounded nose'),
  o('高い鼻', 'a high nose bridge'), o('低めの鼻', 'a low, flat nose bridge'), o('わずかに上向き', 'a slightly upturned nose'),
  o('やや鷲鼻', 'a slightly aquiline nose'), o('細い鼻', 'a narrow nose'), o('小鼻が広め', 'a broad nose with wide nostrils'),
];
DATA.mouth = [
  o('小さめの唇', 'small lips'), o('ふっくら厚い唇', 'full plump lips'), o('薄い唇', 'thin lips'),
  o('口角が上がる', 'naturally upturned mouth corners'), o('くっきりM字の上唇', 'a defined cupid\'s bow'), o('横に広い口', 'a wide mouth'),
  o('ハート型の唇', 'heart-shaped lips'), o('下唇が厚め', 'a fuller lower lip'), o('口角が下がり気味', 'slightly downturned mouth corners'),
];
DATA.brows = [
  o('平行眉', 'straight flat eyebrows'), o('アーチ眉', 'arched eyebrows'), o('太眉', 'thick natural eyebrows'), o('細眉', 'thin eyebrows'),
  o('困り眉', 'softly slanted "worried" eyebrows'), o('眉山くっきり', 'eyebrows with a defined peak'), o('ふんわり眉', 'natural feathered eyebrows'),
  o('短め眉', 'short eyebrows'), o('薄い眉', 'sparse light eyebrows'), o('上がり眉', 'upward-angled eyebrows'),
];
DATA.skinTone = [
  o('色白', 'fair porcelain skin'), o('明るい肌', 'light skin'), o('ナチュラルベージュ', 'light-medium beige skin'),
  o('黄み肌', 'warm golden-undertone skin'), o('小麦色', 'sun-kissed tan skin'), o('オリーブ肌', 'olive skin'),
  o('ミディアムブラウン', 'medium brown skin'), o('ディープブラウン', 'deep brown skin'),
];
DATA.skinTexture = [
  o('毛穴まで見える素肌感', 'realistic skin texture with visible pores'), o('ツヤ肌', 'dewy glowing skin', { r15: true }), o('セミマット', 'smooth semi-matte skin'),
  o('ハリのある健康肌', 'firm healthy skin'), o('目元にほくろ', 'a small beauty mark near one eye'), o('鼻周りのそばかす', 'light freckles across the nose'),
  o('頬の自然な赤み', 'a natural flush on the cheeks'), o('口元にほくろ', 'a tiny mole near the lips'), o('うっすら産毛', 'faint peach fuzz catching the light'),
];
DATA.impression = [
  o('清楚', 'pure and graceful'), o('クール', 'cool and composed'), o('可愛らしい', 'cute and sweet'), o('大人っぽい', 'mature and sophisticated'),
  o('親しみやすい', 'friendly and approachable'), o('ミステリアス', 'mysterious'), o('健康的', 'healthy and sporty'), o('華やか', 'glamorous'),
  o('素朴', 'simple and down-to-earth'), o('知的', 'intelligent'), o('中性的', 'androgynous'), o('柔らかい', 'gentle and soft'),
  o('凛とした', 'dignified and striking'), o('小悪魔的', 'playful and mischievous'), o('気だるげ', 'languid and effortless'),
];

/* ================= 体型 ================= */
DATA.height = [
  o('小柄（150cm前後）', 'petite, around 150 cm tall'), o('やや小柄（155cm前後）', 'slightly petite, around 155 cm tall'),
  o('平均的（158cm前後）', 'average height, around 158 cm'), o('やや高め（163cm前後）', 'slightly tall, around 163 cm'),
  o('高め（168cm前後）', 'tall, around 168 cm'), o('長身（173cm前後）', 'very tall, around 173 cm'), o('モデル級（178cm前後）', 'model-tall, around 178 cm'),
];
DATA.frame = [
  o('骨格ストレート', 'a "straight" body type with a solid, dimensional upper body'),
  o('骨格ウェーブ', 'a "wave" body type with a soft, lower-body-centered frame'),
  o('骨格ナチュラル', 'a "natural" body type with a sturdy, angular bone structure'),
  o('華奢な骨格', 'a delicate small-boned frame'), o('骨太', 'a big-boned frame'), o('首が長くすっきり', 'an elegant frame with a long neck'),
];
DATA.build = [
  o('細身', 'a slim build'), o('スレンダー', 'a slender build'), o('標準体型', 'an average build'), o('引き締まった', 'a toned athletic build'),
  o('筋肉質', 'a muscular, fit build'), o('柔らかい肉付き', 'a soft curvy build'), o('ややぽっちゃり', 'a slightly plump build'),
  o('ぽっちゃり', 'a chubby plus-size build'), o('メリハリ体型', 'a curvy hourglass figure'),
];
DATA.shoulders = [
  o('なで肩', 'sloping shoulders'), o('狭い肩幅', 'narrow shoulders'), o('標準の肩幅', 'average shoulders'), o('やや広い肩幅', 'slightly broad shoulders'),
  o('広い肩幅', 'broad shoulders'), o('直角肩', 'square shoulders'), o('華奢な肩と鎖骨', 'delicate shoulders with visible collarbones'),
];
DATA.legs = [
  o('脚が長い', 'long legs'), o('標準的な脚', 'proportionate legs'), o('やや短めの脚', 'shorter legs'), o('すらりと細い脚', 'slender straight legs'),
  o('筋肉質な脚', 'athletic muscular legs'), o('肉付きのよい太もも', 'fuller thighs'), o('膝下が長い', 'long lower legs'),
];
DATA.bust = [
  o('控えめ', 'a small bust'), o('やや小さめ', 'a modest bust'), o('標準', 'an average bust'), o('やや大きめ', 'a slightly full bust'), o('大きめ', 'a full bust'),
];
DATA.waist = [
  o('くびれがはっきり', 'a defined narrow waist'), o('適度なくびれ', 'a softly defined waist'), o('ストレートなウエスト', 'a straight waistline'),
  o('ふっくらしたお腹まわり', 'a soft rounded midsection'), o('引き締まったお腹', 'a toned midsection'), o('ウエスト位置が高い', 'a high natural waistline'),
];
DATA.hips = [
  o('小さめのヒップ', 'narrow hips'), o('標準的なヒップ', 'average hips'), o('丸みのあるヒップ', 'rounded hips'), o('張りのある腰まわり', 'wide hips'),
  o('平らな腰まわり', 'a straight, flat hip line'),
];

/* ================= 髪・メイク ================= */
DATA.hairStyle = [
  o('ベリーショート', 'a very short pixie cut'), o('ショートボブ', 'a short bob'), o('前下がりボブ', 'an angled A-line bob'),
  o('切りっぱなしボブ', 'a blunt-cut bob'), o('耳掛けボブ', 'a bob tucked behind the ears'), o('ウルフカット', 'a shaggy wolf cut'),
  o('レイヤーショート', 'layered short hair with side-swept bangs'), o('ミディアムレイヤー', 'shoulder-length layered hair'),
  o('外ハネミディアム', 'shoulder-length hair flipped outward at the ends'), o('ロングストレート', 'long straight hair'),
  o('ロングの巻き髪', 'long hair in loose waves'), o('ゆるふわパーマ', 'soft permed curls'), o('スパイラルパーマ', 'long spiral-permed hair'),
  o('ナチュラルカーリー', 'tight natural curls'), o('アフロ', 'a voluminous afro'), o('ボックスブレイズ', 'long box braids'),
  o('高めのポニーテール', 'a high ponytail'), o('低めのポニーテール', 'a low ponytail'), o('無造作お団子', 'a messy top bun'),
  o('低めのシニヨン', 'a low chignon'), o('ハーフアップ', 'a half-up hairstyle'), o('サイドの三つ編み', 'a single braid over one shoulder'),
  o('低めの二つ結び', 'two low loose ponytails'), o('編み込みアップ', 'a braided updo'), o('センターパートのロング', 'long hair with a center part'),
  o('シースルーバング', 'medium hair with wispy see-through bangs'), o('姫カット', 'a hime cut with blunt bangs and sidelocks'),
  o('ぱっつん前髪ロング', 'long hair with blunt bangs'), o('濡れ髪オールバック', 'wet-look slicked-back hair'),
  o('寝起き風の無造作ヘア', 'tousled, just-woke-up messy hair'), o('バンスクリップでまとめ髪', 'hair twisted up with a claw clip'),
];
DATA.hairColor = [
  o('漆黒', 'jet black hair'), o('自然な黒髪', 'natural black hair'), o('ダークブラウン', 'dark brown hair'), o('ミルクティーベージュ', 'milk-tea beige hair'),
  o('アッシュブラウン', 'ash brown hair'), o('ハニーブラウン', 'honey brown hair'), o('赤みブラウン', 'auburn hair'), o('カッパーオレンジ', 'copper orange hair'),
  o('ピンクブラウン', 'pinkish brown hair'), o('ラベンダーアッシュ', 'lavender ash hair'), o('オリーブグレージュ', 'olive greige hair'),
  o('プラチナブロンド', 'platinum blonde hair'), o('ゴールドブロンド', 'golden blonde hair'), o('シルバーグレー', 'silver gray hair'),
  o('黒髪＋青のインナーカラー', 'black hair with a hidden blue inner color'), o('顔まわりハイライト', 'brown hair with face-framing highlights'),
  o('バレイヤージュ', 'dark roots fading to light balayage ends'), o('ワインレッド', 'burgundy hair'), o('ブルーブラック', 'blue-black hair'),
];
DATA.makeup = [
  o('ほぼすっぴん', 'barely-there no-makeup look'), o('ナチュラルメイク', 'natural everyday makeup'), o('ツヤ肌メイク', 'dewy glass-skin makeup', { r15: true }),
  o('マット肌に赤リップ', 'matte skin with classic red lips', { r15: true }), o('ブラウン系', 'warm brown-toned makeup'), o('くすみピンク', 'muted rose-pink makeup'),
  o('オレンジ系ヘルシー', 'healthy orange-toned makeup with bronzer'), o('スモーキーアイ', 'smoky eye makeup', { r15: true }), o('キャットアイライン', 'sharp winged eyeliner'),
  o('グリッターまぶた', 'glittery eyelids'), o('血色チーク多め', 'flushed blush across the cheeks and nose'), o('上品なミニマルメイク', 'refined minimal makeup'),
  o('ベリー系ダークリップ', 'dark berry lipstick', { r15: true }), o('グラデーションリップ', 'K-beauty style gradient lips'), o('涙袋強調', 'emphasized under-eye makeup'),
  o('太眉で他は控えめ', 'bold brows with minimal makeup'), o('ヌーディー', 'nude lips and soft contour'), o('カラーアイライナー', 'colorful graphic eyeliner'),
];

/* ================= 服装 ================= */
DATA.outfitStyle = [
  o('トップス＋ボトムス', 'separates', { w: 3 }),
  o('ワンピース・オールインワン', 'one-piece', { w: 1.6, r15w: 2.2 }),
  o('セットアップ', 'matching set', { w: 1 }),
];
DATA.top = [
  o('クルーネックTシャツ', 'a crew-neck T-shirt', { temps: WARMISH }),
  o('オーバーサイズTシャツ', 'an oversized T-shirt', { temps: WARMISH }),
  o('タンクトップ', 'a tank top', { temps: ['warm', 'hot'] }),
  o('キャミソール', 'a camisole top', { temps: ['warm', 'hot'], r15: true }),
  o('ノースリーブブラウス', 'a sleeveless blouse', { temps: ['warm', 'hot'] }),
  o('フリルブラウス', 'a ruffled blouse', { temps: ['cool', 'mild', 'warm'] }),
  o('オーバーサイズシャツ', 'an oversized button-up shirt', { temps: ['cool', 'mild', 'warm'] }),
  o('ボウタイブラウス', 'a bow-tie blouse', { temps: ['cool', 'mild'] }),
  o('リブニット', 'a ribbed knit top', { temps: COOLISH }),
  o('ケーブルニット', 'a chunky cable-knit sweater', { temps: ['cold', 'cool'] }),
  o('タートルネックニット', 'a turtleneck sweater', { temps: ['cold', 'cool'] }),
  o('前ボタンのカーディガン', 'a buttoned cardigan worn as a top', { temps: ['cool', 'mild'] }),
  o('スウェット', 'a crewneck sweatshirt', { temps: COOLISH }),
  o('パーカー', 'a hoodie', { temps: COOLISH }),
  o('ポロシャツ', 'a polo shirt', { temps: ['mild', 'warm'] }),
  o('オフショルダートップス', 'an off-shoulder top', { temps: ['warm', 'hot'], r15: true }),
  o('ボートネックの長袖カットソー', 'a boat-neck long-sleeve top', { temps: ['cool', 'mild', 'warm'] }),
  o('シャツにニットベスト', 'a knit vest layered over a collared shirt', { temps: ['cool', 'mild'] }),
  o('ペプラムトップス', 'a peplum top', { temps: ['mild', 'warm'] }),
  o('ショート丈トップス', 'a cropped top', { temps: ['warm', 'hot'], r15: true }),
  o('ヘンリーネック', 'a henley shirt', { temps: ['cool', 'mild', 'warm'] }),
  o('サテンブラウス', 'a satin blouse', { temps: ['cool', 'mild', 'warm'], r15: true }),
  o('レースのハイネックブラウス', 'a high-neck lace blouse', { temps: ['cool', 'mild'] }),
  o('モックネック長袖T', 'a mock-neck long-sleeve tee', { temps: COOLISH }),
  o('ラガーシャツ', 'a rugby shirt', { temps: ['cool', 'mild'] }),
  o('ホルターネックトップス', 'a halter-neck top', { temps: ['warm', 'hot'], r15: 'only' }),
  o('チューブトップ', 'a strapless tube top', { temps: ['warm', 'hot'], r15: 'only' }),
  o('背中が大きく開いたトップス', 'an open-back top', { temps: ['mild', 'warm', 'hot'], r15: 'only' }),
  o('深いVネックのニット', 'a deep V-neck knit sweater', { temps: COOLISH, r15: 'only' }),
  o('肩出しリブニット', 'an off-the-shoulder ribbed knit', { temps: COOLISH, r15: 'only' }),
  o('ボディスーツ', 'a fitted scoop-neck bodysuit', { temps: ['cool', 'mild', 'warm'], r15: 'only' }),
  o('ビスチェ風トップス', 'a bustier-style top', { temps: ['mild', 'warm', 'hot'], r15: 'only' }),
  o('胸元のボタンを開けたシャツ', 'a satin shirt with the top buttons undone', { temps: ['cool', 'mild', 'warm'], r15: 'only' }),
];
DATA.bottom = [
  o('ストレートデニム', 'straight-leg jeans'), o('ワイドデニム', 'wide-leg jeans'), o('スキニーデニム', 'skinny jeans'),
  o('デニムショートパンツ', 'denim shorts', { temps: ['warm', 'hot'], r15: true }),
  o('ワイドスラックス', 'wide-leg tailored trousers'), o('センタープレスパンツ', 'pleated straight trousers', { temps: NOT_HOT }),
  o('カーゴパンツ', 'cargo pants', { temps: ['cool', 'mild', 'warm'] }), o('ジョガーパンツ', 'jogger sweatpants', { temps: COOLISH }),
  o('リネンワイドパンツ', 'linen wide pants', { temps: ['warm', 'hot'] }), o('プリーツミディスカート', 'a pleated midi skirt'),
  o('タイトスカート', 'a pencil skirt', { temps: ['cool', 'mild', 'warm'], r15: true }), o('ミニスカート', 'a mini skirt', { temps: WARMISH, r15: true }),
  o('膝丈フレアスカート', 'a flared knee-length skirt', { temps: WARMISH }), o('マーメイドスカート', 'a mermaid skirt', { temps: ['cool', 'mild'] }),
  o('デニムロングスカート', 'a long denim skirt', { temps: NOT_HOT }), o('ティアードマキシスカート', 'a tiered maxi skirt', { temps: ['warm', 'hot'] }),
  o('キュロット', 'culottes', { temps: WARMISH }), o('Aラインスカート', 'an A-line skirt'),
  o('ニットロングスカート', 'a long knit skirt', { temps: ['cold', 'cool'] }), o('バミューダパンツ', 'bermuda shorts', { temps: ['warm', 'hot'] }),
  o('バルーンパンツ', 'balloon pants', { temps: ['mild', 'warm'] }), o('フレアパンツ', 'flared bootcut pants'),
  o('コーデュロイパンツ', 'corduroy pants', { temps: ['cold', 'cool'] }),
  o('マイクロミニスカート', 'a micro mini skirt', { temps: WARMISH, r15: 'only' }),
  o('深いスリットのロングスカート', 'a maxi skirt with a thigh-high slit', { r15: 'only' }),
  o('ホットパンツ', 'tiny hot pants', { temps: ['warm', 'hot'], r15: 'only' }),
  o('レザーミニスカート', 'a faux-leather mini skirt', { temps: COOLISH, r15: 'only' }),
  o('タイトなミニスカート', 'a tight bodycon mini skirt', { r15: 'only' }),
];
DATA.dress = [
  o('シャツワンピース', 'a shirt dress', { temps: ['cool', 'mild', 'warm'] }), o('キャミワンピース', 'a slip dress', { temps: ['warm', 'hot'], r15: true }),
  o('ニットワンピース', 'a knit sweater dress', { temps: ['cold', 'cool'] }), o('ティアードワンピース', 'a tiered maxi dress', { temps: ['warm', 'hot'] }),
  o('ラップワンピース', 'a wrap dress', { temps: ['mild', 'warm'], r15: true }), o('Aラインのミディ丈ワンピース', 'an A-line midi dress'),
  o('ジャンパースカート', 'a pinafore dress over a long-sleeve top', { temps: COOLISH }),
  o('デニムサロペット', 'denim overalls over a T-shirt', { temps: ['mild', 'warm'] }), o('オールインワン', 'a jumpsuit', { temps: ['cool', 'mild', 'warm'] }),
  o('ノースリーブのマキシワンピ', 'a sleeveless maxi dress', { temps: ['warm', 'hot'] }),
  o('浴衣', 'a cotton yukata with an obi sash', { temps: ['warm', 'hot'], needs: ['festival', 'traditional', 'water', 'park', 'street', 'home', 'hotel'], avoid: ['office', 'formal'] }),
  o('ベルト付きミディワンピース', 'a belted midi dress', { temps: ['cool', 'mild', 'warm'] }), o('パフスリーブワンピース', 'a puff-sleeve dress', { temps: ['mild', 'warm'] }),
  o('リブニットのミディワンピ', 'a fitted ribbed-knit midi dress', { temps: COOLISH, r15: true }), o('Tシャツワンピース', 'a T-shirt dress', { temps: ['warm', 'hot'] }),
  o('ワンショルダーワンピース', 'a one-shoulder dress', { temps: ['warm', 'hot'], r15: true }),
  o('ボディコンのミニワンピース', 'a bodycon mini dress', { temps: NOT_COLD, r15: 'only' }),
  o('スリット入りサテンドレス', 'a satin dress with a high leg slit', { r15: 'only' }),
  o('背中の開いたワンピース', 'a backless dress', { temps: WARMISH, r15: 'only' }),
  o('サテンのミニスリップドレス', 'a short satin slip dress', { temps: WARMISH, r15: 'only' }),
  o('肩出しニットのミニワンピ', 'an off-the-shoulder knit mini dress', { temps: ['cold', 'cool'], r15: 'only' }),
  o('ビキニ', 'a bikini', { temps: ['warm', 'hot'], r15w: 12, swim: true, needs: ['beach', 'pool'], r15: 'only' }),
  o('ワンピース水着', 'a one-piece swimsuit', { temps: ['warm', 'hot'], r15w: 12, swim: true, needs: ['beach', 'pool'], r15: 'only' }),
  o('ハイカットのワンピース水着', 'a high-cut one-piece swimsuit', { temps: ['warm', 'hot'], r15w: 12, swim: true, needs: ['beach', 'pool'], r15: 'only' }),
  o('彼シャツ（大きめシャツ一枚）', 'only an oversized men\'s button-up shirt worn as a dress', { homey: true, needs: ['home', 'hotel'], avoid: ['pool'], r15: 'only' }),
  o('バスローブ', 'a fluffy white bathrobe', { homey: true, needs: ['home', 'hotel'], avoid: ['pool'], r15: 'only' }),
  o('サテンのパジャマ', 'silky satin pajamas', { homey: true, needs: ['home', 'hotel'], avoid: ['pool'], r15: 'only' }),
];
DATA.outer = [
  o('なし', 'no outerwear', { none: true, temps: NOT_COLD, w: 2.5, r15w: 3 }),
  o('デニムジャケット', 'a denim jacket', { temps: ['cool', 'mild'] }), o('テーラードジャケット', 'a tailored blazer', { temps: ['cool', 'mild'] }),
  o('トレンチコート', 'a trench coat', { temps: ['cool', 'mild'] }), o('チェスターコート', 'a long wool Chesterfield coat', { temps: ['cold', 'cool'], heavy: true }),
  o('ダウンジャケット', 'a puffer jacket', { temps: ['cold'], heavy: true }), o('ボアジャケット', 'a fluffy fleece boa jacket', { temps: ['cold', 'cool'], heavy: true }),
  o('ライダースジャケット', 'a leather biker jacket', { temps: ['cool', 'mild'] }), o('肩掛けカーディガン', 'a cardigan draped over her shoulders', { temps: ['cool', 'mild', 'warm'] }),
  o('シアーシャツの羽織り', 'a sheer shirt worn open as a light layer', { temps: ['mild', 'warm', 'hot'] }),
  o('マウンテンパーカー', 'a lightweight shell jacket', { temps: ['cool', 'mild'] }), o('ダッフルコート', 'a duffle coat', { temps: ['cold'], heavy: true }),
  o('ノーカラーコート', 'a collarless wool coat', { temps: ['cold', 'cool'], heavy: true }), o('MA-1ブルゾン', 'a bomber jacket', { temps: ['cool', 'mild'] }),
  o('ニットポンチョ', 'a knit poncho', { temps: ['cool'] }), o('ダウンベスト', 'a puffer vest', { temps: ['cold', 'cool'] }),
  o('ロングカーディガン', 'a long knit cardigan', { temps: ['cool', 'mild'] }), o('ムートンコート', 'a shearling coat', { temps: ['cold'], heavy: true }),
];
DATA.color = [
  o('白', 'white'), o('アイボリー', 'ivory'), o('黒', 'black'), o('チャコールグレー', 'charcoal gray'), o('杢グレー', 'heather gray'),
  o('ベージュ', 'beige'), o('キャメル', 'camel'), o('ブラウン', 'chocolate brown'), o('ネイビー', 'navy'), o('サックスブルー', 'pale sky blue'),
  o('コバルトブルー', 'cobalt blue'), o('セージグリーン', 'sage green'), o('オリーブ', 'olive'), o('フォレストグリーン', 'forest green'),
  o('ミント', 'mint'), o('レモンイエロー', 'lemon yellow'), o('マスタード', 'mustard'), o('オレンジ', 'bright orange'), o('テラコッタ', 'terracotta'),
  o('コーラル', 'coral'), o('ベビーピンク', 'baby pink'), o('くすみピンク', 'dusty pink'), o('ホットピンク', 'hot pink'), o('赤', 'red'),
  o('ボルドー', 'burgundy'), o('ラベンダー', 'lavender'), o('パープル', 'deep purple'), o('白黒モノトーン', 'black-and-white monochrome'),
  o('アースカラー', 'earthy neutral tones'), o('パステル配色', 'mixed pastel tones'), o('オールブラック', 'all-black'), o('ビビッドな配色', 'bold color-blocked brights'),
];
DATA.material = [
  o('コットン', 'cotton'), o('リネン', 'linen', { temps: ['mild', 'warm', 'hot'] }), o('ウールニット', 'wool knit', { temps: COOLISH }),
  o('カシミヤ', 'cashmere', { temps: ['cold', 'cool'] }), o('モヘア', 'fuzzy mohair', { temps: ['cold', 'cool'] }), o('デニム', 'denim'),
  o('コーデュロイ', 'corduroy', { temps: ['cold', 'cool'] }), o('サテン', 'satin', { temps: NOT_COLD }),
  o('シフォン', 'silk chiffon', { temps: ['mild', 'warm', 'hot'] }), o('レース', 'lace', { temps: NOT_COLD }), o('ツイード', 'tweed', { temps: ['cold', 'cool'] }),
  o('ベロア', 'velvet', { temps: ['cold', 'cool'] }), o('フェイクレザー', 'faux leather', { temps: COOLISH }), o('ジャージー', 'soft jersey'),
  o('シアサッカー', 'seersucker', { temps: ['warm', 'hot'] }), o('ナイロン', 'technical nylon'), o('フリース', 'fleece', { temps: ['cold'] }),
  o('オーガンジー', 'sheer organza', { temps: ['mild', 'warm'] }), o('かぎ編み', 'crochet knit', { temps: ['warm', 'hot'] }), o('スウェット生地', 'brushed sweat fabric', { temps: COOLISH }),
];
DATA.pattern = [
  o('無地', 'solid colors', { w: 3 }), o('細いストライプ', 'thin pinstripes'), o('ボーダー', 'Breton stripes'), o('ギンガムチェック', 'gingham check'),
  o('グレンチェック', 'glen check'), o('千鳥格子', 'houndstooth'), o('ドット', 'polka dots'), o('小花柄', 'a small ditsy floral print'),
  o('大柄の花柄', 'a large bold floral print'), o('レオパード', 'leopard print'), o('ペイズリー', 'paisley'), o('アーガイル', 'argyle', { temps: COOLISH }),
  o('タータンチェック', 'tartan plaid', { temps: COOLISH }), o('タイダイ', 'tie-dye', { temps: ['warm', 'hot'] }), o('ボタニカル柄', 'a botanical leaf print'),
  o('幾何学模様', 'an abstract geometric print'), o('ロゴプリント', 'a graphic logo print'), o('刺繍入り', 'embroidered details'),
  o('パッチワーク', 'patchwork'), o('配色切り替え', 'color-block panels'),
];
DATA.silhouette = [
  o('Iライン', 'a slim straight I-line silhouette'), o('Aライン', 'an A-line silhouette'), o('Xライン', 'an X-line silhouette with a cinched waist'),
  o('Yライン', 'a Y-line silhouette, loose top with slim bottom'), o('Oライン', 'a rounded cocoon silhouette'), o('全身オーバーサイズ', 'a relaxed oversized fit'),
  o('ボディラインに沿う', 'a body-skimming fitted silhouette'), o('ハイウエストで脚長', 'a high-waisted, leg-lengthening silhouette'),
  o('重ね着多め', 'a heavily layered look'), o('ゆるタイトのメリハリ', 'a contrast of loose and fitted pieces'),
];
DATA.shoes = [
  o('白スニーカー', 'white sneakers', { avoid: ['home'] }), o('ダッドスニーカー', 'chunky dad sneakers', { avoid: ['home'] }),
  o('ハイカットスニーカー', 'canvas high-top sneakers', { avoid: ['home'] }), o('ローファー', 'leather loafers', { avoid: ['home', 'rough'] }),
  o('バレエシューズ', 'ballet flats', { avoid: ['home', 'rough', 'snow'] }), o('メリージェーン', 'Mary Jane shoes', { avoid: ['home', 'rough', 'snow'] }),
  o('ポインテッドパンプス', 'pointed-toe heels', { avoid: ['home', 'rough', 'snow'] }), o('ストラップサンダル', 'strappy heeled sandals', { temps: ['warm', 'hot'], avoid: ['home', 'rough'] }),
  o('フラットサンダル', 'flat slide sandals', { temps: ['warm', 'hot'], avoid: ['home', 'snow'] }), o('エスパドリーユ', 'espadrilles', { temps: ['mild', 'warm', 'hot'], avoid: ['home', 'snow'] }),
  o('ショートブーツ', 'ankle boots', { temps: COOLISH, avoid: ['home'] }), o('ロングブーツ', 'knee-high boots', { temps: ['cold', 'cool'], avoid: ['home'] }),
  o('サイドゴアブーツ', 'Chelsea boots', { temps: COOLISH, avoid: ['home'] }), o('レースアップブーツ', 'lace-up combat boots', { temps: NOT_HOT, avoid: ['home'] }),
  o('スノーブーツ', 'insulated snow boots', { temps: ['cold'], avoid: ['home', 'formal'] }), o('ミュール', 'mules', { temps: NOT_COLD, avoid: ['home', 'rough', 'snow'] }),
  o('キトゥンヒール', 'kitten heels', { avoid: ['home', 'rough', 'snow'] }), o('コルクサンダル', 'cork footbed sandals', { temps: ['warm', 'hot'], avoid: ['home', 'snow'] }),
  o('レインブーツ', 'rain boots', { wx: ['rain', 'wet'], avoid: ['home', 'formal'] }), o('ランニングシューズ', 'running shoes', { avoid: ['home', 'formal'] }),
  o('下駄', 'wooden geta sandals', { geta: true, avoid: ['home', 'snow'] }),
  o('素足', 'barefoot', { indoor: true, needs: ['home', 'beach', 'hotel', 'lie', 'pool'] }),
  o('靴下のみ', 'just socks, no shoes', { indoor: true, needs: ['home', 'hotel'] }),
  o('ルームスリッパ', 'soft house slippers', { indoor: true, needs: ['home', 'hotel'] }),
];
DATA.bag = [
  o('なし', 'no bag', { none: true, w: 3 }), o('トートバッグ', 'a leather tote bag', { avoid: ['home'] }), o('キャンバストート', 'a canvas tote bag', { avoid: ['formal'] }),
  o('ミニショルダー', 'a mini shoulder bag', { avoid: ['home'] }), o('サコッシュ', 'a small crossbody pouch', { avoid: ['home', 'formal'] }),
  o('リュック', 'a backpack', { avoid: ['home', 'formal'] }), o('クラッチ', 'a clutch bag', { avoid: ['home', 'rough'] }),
  o('かごバッグ', 'a woven basket bag', { temps: ['warm', 'hot'], avoid: ['home'] }), o('レザーハンドバッグ', 'a structured leather handbag', { avoid: ['home', 'rough'] }),
  o('チェーンバッグ', 'a quilted chain bag', { avoid: ['home', 'rough'] }), o('ウエストポーチ', 'a belt bag worn across the chest', { avoid: ['home', 'formal'] }),
  o('巾着バッグ', 'a drawstring bucket bag', { avoid: ['home'] }), o('PCバッグ', 'a slim laptop bag', { avoid: ['home', 'beach'] }),
  o('エコバッグ', 'a reusable shopping bag', { avoid: ['formal'] }),
];
DATA.accessory = [
  o('なし', 'no accessories', { none: true, w: 2 }), o('華奢なゴールドネックレス', 'a delicate gold necklace'), o('パールネックレス', 'a pearl necklace'),
  o('小ぶりなフープピアス', 'small hoop earrings'), o('大ぶりのイヤリング', 'statement earrings'), o('シルバーリング重ね付け', 'stacked thin silver rings'),
  o('腕時計', 'a classic wristwatch'), o('バングル', 'bangles'), o('ヘアクリップ', 'a hair clip'), o('カチューシャ', 'a padded headband'),
  o('手首にシュシュ', 'a scrunchie on her wrist'), o('キャップ', 'a baseball cap', { avoid: ['formal'] }), o('バケットハット', 'a bucket hat', { avoid: ['formal'] }),
  o('麦わら帽子', 'a straw hat', { temps: ['warm', 'hot'] }), o('ベレー帽', 'a beret', { temps: COOLISH }), o('ニット帽', 'a knit beanie', { temps: ['cold', 'cool'] }),
  o('ウールマフラー', 'a chunky wool scarf', { temps: ['cold', 'cool'] }), o('首元にスカーフ', 'a silk scarf tied at the neck'),
  o('頭にサングラス', 'sunglasses pushed up on her head'), o('丸メガネ', 'round eyeglasses'), o('細フレームのメガネ', 'thin metal-frame glasses'),
  o('アンクレット', 'a thin anklet', { temps: ['warm', 'hot'] }), o('髪にリボン', 'a ribbon tied in her hair'), o('イヤーマフ', 'fluffy earmuffs', { temps: ['cold'] }),
];

/* ================= ポーズ ================= */
/* cat: 仕様上のカテゴリー / pos: 姿勢(脚・重心の候補を決める) / hands: 0=両手自由,1=片手使用,2=両手使用 */
const P = (ja, en, cat, pos, x = {}) => o(ja, en, Object.assign({ cat, pos, hands: 0 }, x));
DATA.poseType = [
  P('まっすぐ立つ', 'standing upright', '立つ', 'stand'),
  P('何気なく立ち止まる', 'pausing casually mid-stroll', '立つ', 'stand'),
  P('つま先立ち', 'standing on tiptoe', '立つ', 'stand'),
  P('壁にもたれる', 'leaning back against a wall', 'もたれる', 'stand', { needs: ['wall', 'in'] }),
  P('手すりに腕を乗せる', 'leaning on a railing with her forearms', 'もたれる', 'stand', { needs: ['railing'], hands: 1 }),
  P('柱に肩を預ける', 'resting one shoulder against a pillar', 'もたれる', 'stand', { needs: ['urban', 'public', 'in', 'wall'] }),
  P('椅子に座る', 'sitting on a chair', '座る', 'sit', { needs: ['seat'] }),
  P('階段に座る', 'sitting on steps', '座る', 'sit', { needs: ['stairs'] }),
  P('床に座る', 'sitting on the floor', '座る', 'sit', { needs: ['in', 'lie'] }),
  P('低い段差に腰掛ける', 'perched on a low ledge', '座る', 'sit', { needs: ['out'] }),
  P('テーブルで頬杖', 'sitting at a table, chin resting on one hand', '座る', 'sit', { needs: ['table'], hands: 1 }),
  P('膝を抱えて座る', 'sitting with her knees hugged to her chest', '座る', 'sit', { needs: ['in', 'lie', 'stairs', 'seat'], hands: 2 }),
  P('横座り', 'sitting sideways with legs folded to one side', '座る', 'sit', { needs: ['lie', 'in'] }),
  P('歩く', 'walking mid-stride', '歩く', 'walk', { needs: ['out', 'public'] }),
  P('小走り', 'jogging lightly', '歩く', 'walk', { needs: ['out'] }),
  P('階段を上る', 'climbing a flight of stairs', '歩く', 'walk', { needs: ['stairs'] }),
  P('ゆっくり散歩', 'strolling slowly with loose arms', '歩く', 'walk', { needs: ['out'] }),
  P('しゃがむ', 'crouching down', 'しゃがむ', 'crouch'),
  P('しゃがんで何かを拾う', 'crouching to pick something up', 'しゃがむ', 'crouch', { hands: 1 }),
  P('しゃがんで足元を見つめる', 'crouching to look at something on the ground', 'しゃがむ', 'crouch'),
  P('前屈みで覗き込む', 'bending forward to peer at something', '屈む', 'bend'),
  P('屈んで靴を直す', 'bending down to adjust her shoe', '屈む', 'bend', { hands: 2 }),
  P('前屈みでカメラに近づく', 'leaning forward toward the camera from the waist', '屈む', 'bend'),
  P('歩きながら振り返る', 'looking back over her shoulder while walking', '振り返る', 'walk', { needs: ['out', 'public'] }),
  P('立ち止まって振り返る', 'turning around mid-step', '振り返る', 'stand'),
  P('座ったまま振り返る', 'turning back while seated', '振り返る', 'sit', { needs: ['seat'] }),
  P('コーヒーカップを持つ', 'holding a coffee cup', '物を持つ', 'stand', { hands: 1 }),
  P('花束を抱える', 'holding a bouquet of flowers', '物を持つ', 'stand', { hands: 1 }),
  P('傘を差す', 'holding an umbrella', '物を持つ', 'stand', { hands: 1, wx: ['rain'], needs: ['out'] }),
  P('日傘を差す', 'holding a parasol', '物を持つ', 'stand', { hands: 1, wx: ['sun'], temps: ['warm', 'hot'], needs: ['out'] }),
  P('本を胸に抱える', 'hugging a book to her chest', '物を持つ', 'stand', { hands: 2 }),
  P('スマホを見る', 'looking at a smartphone in her hand', '物を持つ', 'stand', { hands: 1 }),
  P('買い物袋を提げる', 'carrying shopping bags', '物を持つ', 'stand', { hands: 1, avoid: ['home', 'nature'] }),
  P('フィルムカメラを構える', 'raising a film camera to her eye', '物を持つ', 'stand', { hands: 2 }),
  P('アイスを持つ', 'holding an ice cream cone', '物を持つ', 'stand', { hands: 1, temps: ['warm', 'hot'] }),
  P('上着を肩に掛けて持つ', 'holding a jacket slung over her shoulder', '物を持つ', 'stand', { hands: 1 }),
  P('高い棚に手を伸ばす', 'reaching up toward a high shelf', '手を伸ばす', 'stand', { hands: 1, needs: ['shelf'] }),
  P('枝や花に手を伸ばす', 'reaching out to touch a branch or flower', '手を伸ばす', 'stand', { hands: 1, needs: ['trees', 'plants', 'nature'] }),
  P('窓を開ける', 'reaching to open a window', '手を伸ばす', 'stand', { hands: 1, needs: ['window'] }),
  P('カメラに手を差し出す', 'reaching her hand out toward the camera', '手を伸ばす', 'stand', { hands: 1 }),
  P('光に手をかざす', 'raising one hand up into the light', '手を伸ばす', 'stand', { hands: 1 }),
  P('ノートPCで作業', 'typing on a laptop', '作業する', 'sit', { hands: 2, needs: ['table', 'cafe', 'office'] }),
  P('料理をする', 'cooking at the stove', '作業する', 'stand', { hands: 2, needs: ['kitchen'] }),
  P('コーヒーを淹れる', 'pouring hand-drip coffee', '作業する', 'stand', { hands: 2, needs: ['kitchen', 'cafe'] }),
  P('本を読む', 'reading a book', '作業する', 'sit', { hands: 2, needs: ['seat', 'lie', 'stairs', 'in'] }),
  P('ノートに書き込む', 'writing in a notebook', '作業する', 'sit', { hands: 2, needs: ['table'] }),
  P('植物に水やり', 'watering plants', '作業する', 'stand', { hands: 1, needs: ['plants', 'balcony', 'home'] }),
  P('洗濯物を干す', 'hanging laundry', '作業する', 'stand', { hands: 2, needs: ['balcony'] }),
  P('スケッチをする', 'sketching in a sketchbook', '作業する', 'sit', { hands: 2, needs: ['seat', 'studio', 'lie', 'stairs'] }),
  P('花を生ける', 'arranging flowers in a vase', '作業する', 'stand', { hands: 2, needs: ['in'] }),
  P('商品を手に取って選ぶ', 'picking up items to browse', '作業する', 'stand', { hands: 1, needs: ['shop'] }),
  P('自転車を押す', 'walking a bicycle', '作業する', 'walk', { hands: 2, needs: ['street', 'park', 'rural'] }),
  P('髪を結ぶ', 'tying her hair up', '作業する', 'stand', { hands: 2 }),
  P('手鏡でメイク直し', 'checking her makeup in a compact mirror', '作業する', 'stand', { hands: 2 }),
  P('膝立ち', 'kneeling upright', 'ひざまずく', 'kneel', { needs: ['lie', 'in', 'park'] }),
  P('片膝をつく', 'kneeling on one knee', 'ひざまずく', 'kneel'),
  P('芝生に寝転ぶ', 'lying on her back on the ground', '寝そべる', 'lie', { needs: ['lie'], avoid: ['in'] }),
  P('ベッドでうつ伏せ', 'lying on her stomach on a bed, propped on her elbows', '寝そべる', 'lie', { needs: ['bed'], hands: 2 }),
  P('ソファでくつろぐ', 'lounging across a sofa', '寝そべる', 'lie', { needs: ['sofa'], r15: true }),
  P('ベッドの端に腰掛ける', 'sitting on the edge of a bed', '座る', 'sit', { needs: ['bed'], r15: 'only' }),
  P('プールサイドに腰掛け足を水に', 'sitting at the pool edge with her feet in the water', '座る', 'sit', { needs: ['pool'], r15: 'only' }),
  P('水に腰まで浸かる', 'standing waist-deep in the water', '立つ', 'stand', { needs: ['pool', 'beach'], swimOnly: true, temps: ['warm', 'hot'], r15: 'only' }),
  P('窓辺にもたれる', 'leaning against the window frame', 'もたれる', 'stand', { needs: ['window'], r15: 'only' }),
  P('壁にもたれて顔を上げる', 'leaning back against a wall with her head tilted back', 'もたれる', 'stand', { needs: ['wall', 'in'], r15: 'only' }),
  P('ソファに背をあずけて見上げる', 'sinking back into a sofa, looking up', '寝そべる', 'lie', { needs: ['sofa'], r15: 'only' }),
  P('ビーチチェアに寝そべる', 'reclining on a sun lounger', '寝そべる', 'lie', { needs: ['pool', 'beach'], r15: 'only' }),
];
DATA.torso = [
  o('体と顔が同じ方向', 'torso and head facing the same direction'), o('上半身をカメラ側にひねる', 'upper body twisted toward the camera', { twistCam: true, r15: true }),
  o('上半身をカメラから背ける', 'torso twisted away from the camera'), o('体はそのまま顔だけ横へ', 'body still, head turned to the side'),
  o('首を傾げる', 'head tilted to one side', { r15: true }), o('肩の力を抜く', 'shoulders dropped and relaxed'), o('胸を張る', 'chest open, upright posture'),
  o('背中を少し丸める', 'back slightly rounded'), o('片方の肩を上げる', 'one shoulder raised'), o('上体を後ろへ反らす', 'leaning back slightly', { r15: true }),
  o('上体を前へ傾ける', 'leaning forward slightly'), o('顎を引く', 'chin tucked down'), o('顎を上げる', 'chin raised'),
  o('腰を横に突き出す', 'hip pushed out to one side', { pos: ['stand'], r15: true }),
];
const ST = ['stand'], SI = ['sit'], WA = ['walk'], CR = ['crouch'], KN = ['kneel'], LI = ['lie'], BE = ['bend'];
DATA.arms = [
  o('両腕を自然に下ろす', 'both arms relaxed at her sides', { k: 'two', pos: ST.concat(WA, KN) }),
  o('両手をポケットに', 'both hands in her pockets', { k: 'two', pos: ST.concat(WA) }),
  o('腕を組む', 'arms crossed', { k: 'two', pos: ST.concat(SI) }),
  o('後ろで手を組む', 'hands clasped behind her back', { k: 'two', pos: ST.concat(WA, BE) }),
  o('両手で髪をかき上げる', 'running both hands through her hair', { k: 'two', r15: true }),
  o('両手で頬を包む', 'hands cupping her cheeks', { k: 'two', pos: SI.concat(CR, LI, KN, ST) }),
  o('両手を頭の後ろに', 'hands behind her head', { k: 'two', pos: ST.concat(SI, LI), r15: true }),
  o('伸びをする', 'stretching both arms overhead', { k: 'two', pos: ST.concat(SI), r15: true }),
  o('両手で裾をつまむ', 'lightly holding the hem of her clothes with both hands', { k: 'two', pos: ST.concat(SI, KN) }),
  o('両手を膝に置く', 'both hands resting on her knees', { k: 'two', pos: SI.concat(CR, BE, KN) }),
  o('両手を後ろについて支える', 'leaning back on both hands', { k: 'two', pos: SI }),
  o('片手で髪を耳にかける', 'one hand tucking her hair behind her ear', { k: 'one', r15: true }),
  o('片手をポケットに', 'one hand in her pocket', { k: 'one', pos: ST.concat(WA, BE) }),
  o('片手を腰に', 'one hand on her hip', { k: 'one', pos: ST.concat(WA) }),
  o('片手で首元に触れる', 'one hand touching her neck and collarbone', { k: 'one', r15: true }),
  o('片手で頬杖', 'chin resting on one hand', { k: 'one', pos: SI.concat(LI, CR) }),
  o('片手を軽く振る', 'waving lightly with one hand', { k: 'one' }),
  o('風になびく髪を押さえる', 'holding down her windblown hair with one hand', { k: 'one' }),
  o('片手でバッグの持ち手を握る', 'one hand gripping the strap of her bag', { k: 'one', bag: true, pos: ST.concat(WA, SI) }),
  o('片手を額にかざす', 'shading her eyes with one hand', { k: 'one' }),
  o('片手を壁や手すりにつく', 'one hand braced on a nearby surface', { k: 'one', pos: ST.concat(BE, CR) }),
  o('片腕をだらりと下げる', 'one arm hanging loosely', { k: 'one', pos: ST.concat(WA, SI, BE) }),
  o('片手を胸元に添える', 'one hand resting lightly on her chest', { k: 'one' }),
];
DATA.legPose = [
  o('足を揃える', 'feet together', { pos: ST }), o('肩幅に開く', 'feet shoulder-width apart', { pos: ST.concat(BE) }),
  o('片足を少し前に', 'one foot slightly forward', { pos: ST.concat(BE) }), o('立ったまま足首を交差', 'ankles crossed while standing', { pos: ST }),
  o('片膝を軽く曲げる', 'one knee softly bent', { pos: ST.concat(BE) }), o('つま先を内向きに', 'toes turned slightly inward', { pos: ST }),
  o('片足のかかとを上げる', 'one heel popped up', { pos: ST }), o('片足を後ろに跳ね上げる', 'one foot kicked up behind her', { pos: ST }),
  o('脚を組む', 'legs crossed at the knee', { pos: SI }), o('足首で交差', 'ankles crossed', { pos: SI.concat(LI) }),
  o('膝を揃えて斜めに流す', 'knees together, legs angled to one side', { pos: SI }), o('片膝を立てる', 'one knee raised', { pos: SI.concat(LI, KN) }),
  o('あぐら', 'sitting cross-legged', { pos: SI }), o('脚を前に投げ出す', 'legs stretched out in front', { pos: SI }),
  o('足をぶらぶらさせる', 'legs dangling', { pos: SI }), o('膝を胸に引き寄せる', 'knees pulled up toward her chest', { pos: SI }),
  o('大股の一歩', 'a long confident stride', { pos: WA }), o('小股で軽やかに', 'small light steps', { pos: WA }),
  o('片足が宙に浮く瞬間', 'one foot lifted mid-step', { pos: WA }), o('かかとから着地', 'heel striking the ground', { pos: WA }),
  o('一直線上を歩く', 'one foot crossing in front of the other, catwalk-style', { pos: WA }),
  o('かかとを浮かせてしゃがむ', 'balancing on the balls of her feet', { pos: CR }), o('片膝を低く', 'one knee lower than the other', { pos: CR }),
  o('膝を揃えてしゃがむ', 'knees pressed together', { pos: CR }),
  o('両膝をつく', 'both knees on the ground', { pos: KN }), o('正座', 'sitting back on her heels in seiza', { pos: KN }),
  o('脚をまっすぐ伸ばす', 'legs stretched out straight', { pos: LI.concat(BE) }), o('両膝を立てる', 'both knees bent upward', { pos: LI }),
  o('足先を宙で揺らす', 'feet kicked up and crossed in the air', { pos: LI }), o('片脚だけ曲げる', 'one leg bent', { pos: LI }),
  o('片脚を後ろに引いてバランス', 'one leg extended back for balance', { pos: BE }),
];
DATA.weight = [
  o('右足に体重', 'weight on her right leg', { pos: ST.concat(BE) }), o('左足に体重', 'weight on her left leg', { pos: ST.concat(BE) }),
  o('両足に均等', 'weight evenly balanced', { pos: ST.concat(CR) }), o('前のめり', 'weight shifted forward onto her toes', { pos: ST.concat(CR, KN, BE) }),
  o('かかと寄り', 'weight rocking back onto her heels', { pos: ST.concat(CR) }),
  o('深く腰掛ける', 'sitting deep with a relaxed posture', { pos: SI }), o('浅く腰掛ける', 'perched on the edge, sitting upright', { pos: SI }),
  o('片側に体重を預ける', 'weight leaning to one side', { pos: SI.concat(CR, LI, KN) }), o('膝に肘をつき前傾', 'leaning forward with elbows on her knees', { pos: SI }),
  o('前足へ体重移動中', 'weight transferring onto her front foot', { pos: WA }), o('後ろ足に体重が残る', 'weight still on her back foot', { pos: WA }),
  o('弾むような重心', 'a light, bouncy center of gravity', { pos: WA }), o('上体を起こし直立', 'upper body upright over her knees', { pos: KN }),
  o('かかとにお尻を下ろす', 'sitting back onto her heels', { pos: KN }), o('背中全体で寝る', 'weight spread evenly along her back', { pos: LI }),
  o('肘で上体を支える', 'propped up on her elbows', { pos: LI }), o('横向きで片肘をつく', 'on her side, propped on one elbow', { pos: LI }),
  o('腰から前傾', 'hinging forward from the hips', { pos: BE }),
];

/* ================= カメラ ================= */
DATA.camHeight = [
  o('地面すれすれ', 'camera placed right at ground level', { h: 0 }), o('膝の高さ', 'camera at knee height', { h: 1 }),
  o('腰の高さ', 'camera at waist height', { h: 2 }), o('胸の高さ', 'camera at chest height', { h: 3 }),
  o('目線の高さ', 'camera at eye level', { h: 4 }), o('頭より少し上', 'camera held slightly above head height', { h: 5 }),
  o('高所（2階・段上）', 'shot from an elevated spot such as a second floor or top of stairs', { h: 6 }),
  o('真上', 'camera positioned directly overhead', { h: 7 }),
];
DATA.vAngle = [
  o('強いあおり', 'steep low angle looking up at about 45 degrees', { hs: [0, 1, 2] }),
  o('ややあおり', 'slight low angle looking up', { hs: [0, 1, 2, 3, 4] }),
  o('水平', 'level, straight-on vertical angle', { hs: [0, 1, 2, 3, 4, 5] }),
  o('やや俯瞰', 'slight high angle looking down', { hs: [3, 4, 5, 6] }),
  o('強い俯瞰', 'steep high angle looking down', { hs: [5, 6, 7] }),
  o('真上から真下', 'top-down bird\'s-eye view', { hs: [6, 7] }),
];
DATA.roll = [
  o('水平', 'horizon perfectly level', { w: 4 }), o('右にわずかに傾く', 'slight clockwise dutch tilt'), o('左にわずかに傾く', 'slight counterclockwise dutch tilt'),
  o('強いダッチアングル', 'strong dutch angle', { w: 0.6 }), o('手持ちで何気なく傾く', 'casually tilted handheld framing'),
];
DATA.direction = [
  o('正面', 'shot from directly in front of her', { back: false }), o('右斜め前', 'shot from her front-right at three-quarters', { back: false }),
  o('左斜め前', 'shot from her front-left at three-quarters', { back: false }), o('真横（右側）', 'shot from her right side in profile', { side: true }),
  o('真横（左側）', 'shot from her left side in profile', { side: true }), o('右斜め後ろ', 'shot from behind her right shoulder', { back: true, w: 0.8 }),
  o('左斜め後ろ', 'shot from behind her left shoulder', { back: true, w: 0.8 }), o('真後ろ', 'shot from directly behind her', { back: true, full: true, w: 0.6 }),
];
/* cov: 画面縦方向に写る範囲(m) */
DATA.framing = [
  o('目元などの超アップ', 'extreme close-up on part of her face', { cov: 0.12 }), o('顔のアップ', 'close-up headshot', { cov: 0.3 }),
  o('頭が切れる大胆なクロップ', 'bold tight crop cutting off the top of her head', { cov: 0.4 }), o('胸から上', 'chest-up shot', { cov: 0.6 }),
  o('腰から上', 'waist-up medium shot', { cov: 0.95 }), o('太ももから上', 'mid-thigh shot', { cov: 1.2 }), o('膝から上', 'knee-up shot', { cov: 1.45 }),
  o('全身', 'full-body shot', { cov: 2.2 }), o('全身＋周囲の環境', 'wide shot showing her full body within the environment', { cov: 5 }),
  o('引きの風景（人物は小さく）', 'extreme wide shot with her small in the scene', { cov: 15 }),
];
DATA.distance = [
  o('30cmの至近距離', 'from about 30 cm away', { m: 0.35 }), o('腕の長さ（約70cm）', 'from about arm\'s length away', { m: 0.7 }),
  o('1〜1.5m', 'from about 1.2 meters away', { m: 1.2 }), o('2〜3m', 'from about 2.5 meters away', { m: 2.5 }), o('4〜6m', 'from about 5 meters away', { m: 5 }),
  o('8〜15m', 'from about 10 meters away', { m: 11 }), o('20〜40m', 'from about 30 meters away', { m: 30 }), o('50m以上', 'from more than 50 meters away', { m: 60 }),
];
DATA.device = [
  o('最新スマートフォン', 'a recent smartphone camera', { g: 'phone' }), o('少し古いスマートフォン', 'an older smartphone camera with a slightly noisy image', { g: 'oldphone' }),
  o('2000年代のCCDコンデジ', 'a 2000s CCD compact digital camera', { g: 'ccd' }), o('高級コンデジ', 'a premium compact digital camera', { g: 'compact' }),
  o('フィルムコンパクトカメラ', 'a 35mm film point-and-shoot camera', { g: 'filmcompact' }), o('使い捨てカメラ', 'a disposable film camera', { g: 'disposable' }),
  o('インスタントカメラ', 'an instant film camera', { g: 'instant' }), o('デジタル一眼レフ', 'a DSLR camera', { g: 'dslr' }),
  o('フルサイズミラーレス', 'a full-frame mirrorless camera', { g: 'mirrorless' }), o('フィルム一眼レフ', 'a 35mm film SLR', { g: 'filmslr' }),
  o('レンジファインダー', 'a rangefinder camera', { g: 'rangefinder' }), o('中判フィルムカメラ', 'a medium format film camera', { g: 'medium' }),
];
const ILC = ['dslr', 'mirrorless', 'filmslr'];
/* f: 35mm換算焦点距離 / minD: 最短撮影距離(m) / dev: 対応機材 */
DATA.lens = [
  o('スマホ超広角（13mm相当）', 'smartphone ultra-wide lens (13mm equivalent)', { f: 13, minD: 0.1, dev: ['phone'] }),
  o('スマホ標準（26mm相当）', 'smartphone main camera (26mm equivalent)', { f: 26, minD: 0.1, dev: ['phone', 'oldphone'] }),
  o('スマホ望遠（77mm相当）', 'smartphone 3x telephoto (77mm equivalent)', { f: 77, minD: 0.3, dev: ['phone'] }),
  o('スマホ5倍望遠（120mm相当）', 'smartphone 5x telephoto (120mm equivalent)', { f: 120, minD: 0.8, dev: ['phone'] }),
  o('コンデジズーム広角端（24mm）', 'compact zoom at its 24mm wide end', { f: 24, minD: 0.1, dev: ['ccd', 'compact'] }),
  o('コンデジズーム中間（50mm）', 'compact zoom at around 50mm', { f: 50, minD: 0.3, dev: ['ccd', 'compact'] }),
  o('コンデジズーム望遠端（200mm）', 'compact zoom at its 200mm telephoto end', { f: 200, minD: 0.5, dev: ['ccd', 'compact'] }),
  o('固定28mmレンズ', 'fixed 28mm lens', { f: 28, minD: 0.35, dev: ['compact', 'filmcompact'] }),
  o('固定35mmレンズ', 'fixed 35mm lens', { f: 35, minD: 0.4, dev: ['filmcompact', 'instant'] }),
  o('使い捨てカメラのプラスチックレンズ（32mm）', 'cheap fixed 32mm plastic lens', { f: 32, minD: 1, dev: ['disposable'] }),
  o('魚眼レンズ', 'fisheye lens', { f: 10, minD: 0.15, dev: ILC }),
  o('16mm超広角', '16mm ultra-wide lens', { f: 16, minD: 0.2, dev: ILC }),
  o('24mm広角', '24mm wide-angle lens', { f: 24, minD: 0.25, dev: ILC }),
  o('28mm', '28mm lens', { f: 28, minD: 0.3, dev: ILC.concat(['rangefinder']) }),
  o('35mm', '35mm lens', { f: 35, minD: 0.3, dev: ILC.concat(['rangefinder']) }),
  o('50mm標準', '50mm standard lens', { f: 50, minD: 0.45, dev: ILC.concat(['rangefinder']) }),
  o('中判80mm標準（50mm相当）', 'medium format 80mm standard lens', { f: 50, minD: 0.7, dev: ['medium'] }),
  o('中判150mm（90mm相当）', 'medium format 150mm portrait lens', { f: 90, minD: 1.2, dev: ['medium'] }),
  o('85mm中望遠', '85mm portrait lens', { f: 85, minD: 0.8, dev: ILC }),
  o('100mmマクロ', '100mm macro lens', { f: 100, minD: 0.3, dev: ILC }),
  o('135mm望遠', '135mm telephoto lens', { f: 135, minD: 1, dev: ILC }),
  o('70-200mmの200mm側', '70-200mm zoom at 200mm', { f: 200, minD: 1.2, dev: ILC }),
  o('400mm超望遠', '400mm super-telephoto lens', { f: 400, minD: 3, dev: ['dslr', 'mirrorless'] }),
];
DATA.position = [
  o('中央', 'centered in the frame'), o('左三分割線上', 'placed on the left third of the frame'), o('右三分割線上', 'placed on the right third of the frame'),
  o('上寄り', 'placed high in the frame'), o('下寄り（上に余白）', 'placed low in the frame with lots of space above'),
  o('左端で一部見切れ', 'at the far left edge, partly cut off'), o('右端で一部見切れ', 'at the far right edge, partly cut off'),
  o('対角線上', 'placed along a diagonal'), o('前景越しのフレームインフレーム', 'framed through out-of-focus foreground objects'),
  o('隅に小さく', 'small in a corner of the frame', { minCov: 4 }),
];
DATA.aspect = [
  o('1:1', 'square 1:1', { ar: '1:1' }), o('4:5', 'vertical 4:5', { ar: '4:5' }), o('3:4', 'vertical 3:4', { ar: '3:4' }),
  o('2:3', 'vertical 2:3', { ar: '2:3' }), o('9:16', 'tall vertical 9:16', { ar: '9:16' }), o('5:4', 'horizontal 5:4', { ar: '5:4' }),
  o('4:3', 'horizontal 4:3', { ar: '4:3' }), o('3:2', 'horizontal 3:2', { ar: '3:2' }), o('16:9', 'widescreen 16:9', { ar: '16:9' }),
  o('2.39:1', 'cinematic 2.39:1 widescreen', { ar: '239:100' }),
];
const BOKEH_DEV = ILC.concat(['rangefinder', 'medium']);
DATA.focus = [
  o('瞳にピント・背景大ボケ（f/1.4）', 'razor-thin depth of field at f/1.4, focus on her eyes, creamy bokeh', { dev: BOKEH_DEV, bokeh: true }),
  o('程よいボケ（f/2.8）', 'subject sharp with a softly blurred background at f/2.8', { dev: BOKEH_DEV.concat(['compact']), bokeh: true }),
  o('パンフォーカス（f/8）', 'deep focus at f/8, everything sharp'),
  o('スマホのポートレートモード', 'smartphone portrait mode with artificial background blur', { dev: ['phone'] }),
  o('前ボケを入れる', 'blurred foreground elements in front of the lens, subject in focus', { dev: BOKEH_DEV.concat(['phone', 'compact']) }),
  o('ピントが背景に外れる', 'focus slightly missed, background sharp and her face a little soft'),
  o('流し撮り', 'panning shot, subject sharp and background streaked with motion blur', { poseCat: ['歩く', '振り返る'] }),
  o('髪や手に動きのブレ', 'slight motion blur in her hair and hands'),
  o('ソフトフォーカス', 'dreamy soft-focus glow', { dev: BOKEH_DEV.concat(['filmcompact']) }),
  o('全体がうっすら甘い', 'everything slightly soft, low-fi sharpness', { dev: ['oldphone', 'ccd', 'disposable', 'instant', 'filmcompact'] }),
];

/* ================= 撮影状況 ================= */
DATA.awareness = [
  o('気づいていない', 'candid, completely unaware of the camera', { gaze: 'no' }),
  o('今まさに気づいた', 'just noticed the camera', { gaze: 'yes' }),
  o('気づいているが自然体', 'aware of the camera but acting natural'),
  o('意識してポーズ', 'posing deliberately for the camera'),
  o('照れて隠れようとする', 'shyly trying to avoid the camera, half-hiding her face', { gaze: 'shy' }),
  o('撮られ慣れて余裕', 'relaxed and used to being photographed'),
  o('撮影者と会話中', 'mid-conversation with the photographer'),
];
/* cam: カメラを見る系 */
DATA.gaze = [
  o('カメラ目線', 'looking straight into the lens', { cam: true, front: true }),
  o('カメラの少し横', 'looking just past the camera'),
  o('画面外の誰か', 'looking at someone off-frame'),
  o('遠くを見る', 'gazing into the distance'),
  o('下を見る', 'looking down'),
  o('上を見る', 'looking up'),
  o('手元を見る', 'looking at what is in her hands', { needHands: true }),
  o('目を閉じる', 'eyes closed'),
  o('横目でカメラを見る', 'glancing sideways at the camera', { cam: true }),
  o('肩越しにカメラを見る', 'looking over her shoulder at the camera', { cam: true, shoulder: true }),
  o('窓の外を見る', 'looking out the window', { needs: ['window'] }),
];
DATA.expression = [
  o('自然な笑顔', 'a natural smile'), o('歯を見せて笑う', 'a wide smile showing her teeth'), o('口を閉じた微笑み', 'a subtle closed-lip smile', { r15: true }),
  o('無表情', 'a neutral, expressionless face'), o('物憂げ', 'a pensive, wistful look', { r15: true }), o('真剣', 'a focused, serious expression'),
  o('驚き', 'a surprised look with raised eyebrows'), o('はにかみ', 'a shy, bashful smile'), o('いたずらっぽい', 'a playful smirk'),
  o('眠そう', 'a sleepy, drowsy expression'), o('ふくれっ面', 'a little pout'), o('目を細めて大笑い', 'mid-laugh with her eyes squeezed shut'),
  o('穏やか', 'a calm, serene expression'), o('少し不機嫌', 'a slightly annoyed look'), o('考えごと', 'lost in thought'),
  o('話している途中', 'mid-sentence, mouth slightly open'), o('まぶしそう', 'squinting in the bright light', { wx: ['sun', 'snowground'] }),
  o('ほっとした顔', 'a relieved, softened expression'), o('自信に満ちた', 'a confident, self-assured look', { r15: true }), o('少し寂しげ', 'a slightly lonely expression'),
  o('色っぽい流し目', 'a sultry sidelong look', { r15: 'only' }),
  o('誘うような微笑み', 'an alluring half-smile', { r15: 'only' }),
  o('唇を少し開く', 'lips slightly parted', { r15: 'only' }),
  o('とろんとした目', 'heavy-lidded, dreamy eyes', { r15: 'only' }),
  o('挑発的な視線', 'a confident, teasing gaze', { r15: 'only' }),
];
DATA.relation = [
  o('通りすがりのスナップ', 'a street snapshot by a stranger'), o('親しい友人', 'taken by a close friend'), o('恋人', 'taken by her partner, intimate and relaxed', { r15: true }),
  o('家族', 'taken by a family member'), o('職場の同僚', 'taken by a coworker'), o('プロのカメラマン', 'shot by a professional photographer on assignment'),
  o('初対面の作品撮り', 'a first-time photo session with a photographer she just met'), o('旅の同行者', 'taken by a travel companion'),
  o('三脚でセルフタイマー', 'a self-timer shot from a tripod', { timer: true }),
];
DATA.mood = [
  o('フィルム風ノスタルジック', 'nostalgic film look with visible grain'), o('ドキュメンタリー', 'honest documentary realism'), o('ファッションエディトリアル', 'fashion editorial'),
  o('ライフスタイル誌', 'lifestyle magazine photography'), o('シネマティック', 'cinematic film still'), o('ローファイスナップ', 'lo-fi casual snapshot'),
  o('ドリーミー', 'dreamy and soft with pastel tones'), o('ムーディー', 'moody low-key atmosphere'), o('明るく爽やか', 'clean, bright and airy'),
  o('Y2K', 'Y2K-era snapshot aesthetic'), o('ストリートフォト', 'raw street photography'), o('日記のような生活感', 'intimate diary-like everyday moment'),
  o('ミニマル', 'minimal and calm'), o('ハイコントラスト白黒', 'high-contrast black and white'), o('色褪せた写真', 'faded, washed-out colors'),
  o('ビビッド', 'vivid saturated colors'),
  o('色っぽく親密', 'sensual and intimate', { r15: 'only' }),
  o('グラビア風', 'Japanese gravure-style glamour', { r15: 'only' }),
  o('夜の妖艶さ', 'sultry late-night glamour', { r15: 'only' }),
];

/* ================= 項目定義 ================= */
const CATS = [
  { key: 'person', label: '人物・顔立ち', icon: '👤' },
  { key: 'body', label: '体型', icon: '🧍‍♀️' },
  { key: 'hair', label: '髪・メイク', icon: '💇‍♀️' },
  { key: 'outfit', label: '服装', icon: '👗' },
  { key: 'pose', label: 'ポーズ', icon: '🤸‍♀️' },
  { key: 'camera', label: 'カメラ', icon: '📷' },
  { key: 'situation', label: '撮影状況', icon: '🎬' },
  { key: 'env', label: '場所・光・季節', icon: '🌤️' },
];

DATA.age = Array.from({ length: 20 }, (_, i) => o(String(18 + i), `${18 + i}-year-old adult woman`, { n: 18 + i }));

/* 表示順 */
const FIELDS = [
  { key: 'age', cat: 'person', label: '年齢', noRepeat: true },
  { key: 'faceShape', cat: 'person', label: '輪郭' },
  { key: 'eyes', cat: 'person', label: '目' },
  { key: 'nose', cat: 'person', label: '鼻' },
  { key: 'mouth', cat: 'person', label: '口' },
  { key: 'brows', cat: 'person', label: '眉' },
  { key: 'skinTone', cat: 'person', label: '肌の色' },
  { key: 'skinTexture', cat: 'person', label: '肌の質感' },
  { key: 'impression', cat: 'person', label: '顔の印象' },
  { key: 'height', cat: 'body', label: '身長' },
  { key: 'frame', cat: 'body', label: '骨格' },
  { key: 'build', cat: 'body', label: '肉付き' },
  { key: 'shoulders', cat: 'body', label: '肩幅' },
  { key: 'legs', cat: 'body', label: '脚の長さ・形' },
  { key: 'bust', cat: 'body', label: 'バスト' },
  { key: 'waist', cat: 'body', label: 'ウエスト' },
  { key: 'hips', cat: 'body', label: 'ヒップ' },
  { key: 'hairStyle', cat: 'hair', label: '髪型' },
  { key: 'hairColor', cat: 'hair', label: '髪色' },
  { key: 'makeup', cat: 'hair', label: 'メイク' },
  { key: 'outfitStyle', cat: 'outfit', label: '服の構成' },
  { key: 'top', cat: 'outfit', label: 'トップス', dep: 'outfitStyle', applicable: s => s.outfitStyle && s.outfitStyle.id !== 'ワンピース・オールインワン', naLabel: 'ワンピースのため無し' },
  { key: 'bottom', cat: 'outfit', label: 'ボトムス', dep: 'outfitStyle', applicable: s => s.outfitStyle && s.outfitStyle.id !== 'ワンピース・オールインワン', naLabel: 'ワンピースのため無し' },
  { key: 'dress', cat: 'outfit', label: 'ワンピース', dep: 'outfitStyle', applicable: s => s.outfitStyle && s.outfitStyle.id === 'ワンピース・オールインワン', naLabel: 'セパレートのため無し' },
  { key: 'outer', cat: 'outfit', label: 'アウター' },
  { key: 'color', cat: 'outfit', label: 'メインカラー' },
  { key: 'material', cat: 'outfit', label: '素材' },
  { key: 'pattern', cat: 'outfit', label: '柄' },
  { key: 'silhouette', cat: 'outfit', label: 'シルエット' },
  { key: 'shoes', cat: 'outfit', label: '靴' },
  { key: 'bag', cat: 'outfit', label: 'バッグ' },
  { key: 'accessory', cat: 'outfit', label: 'アクセサリー' },
  { key: 'poseType', cat: 'pose', label: '動作', noRepeat: true, balance: true },
  { key: 'torso', cat: 'pose', label: '身体の向き・ひねり' },
  { key: 'arms', cat: 'pose', label: '腕・手', dep: 'poseType', applicable: s => s.poseType && s.poseType.hands < 2, naLabel: '動作で両手を使用' },
  { key: 'legPose', cat: 'pose', label: '脚・足' },
  { key: 'weight', cat: 'pose', label: '重心' },
  { key: 'camHeight', cat: 'camera', label: 'カメラの高さ', noRepeat: true, balance: true },
  { key: 'vAngle', cat: 'camera', label: '垂直角度', noRepeat: true, balance: true },
  { key: 'roll', cat: 'camera', label: '水平角度（傾き）' },
  { key: 'direction', cat: 'camera', label: '撮影方向', noRepeat: true, balance: true },
  { key: 'distance', cat: 'camera', label: '撮影距離', noRepeat: true, balance: true },
  { key: 'framing', cat: 'camera', label: '画角（写る範囲）', noRepeat: true, balance: true },
  { key: 'lens', cat: 'camera', label: 'レンズ', balance: true },
  { key: 'position', cat: 'camera', label: '画面内の位置', noRepeat: true, balance: true },
  { key: 'aspect', cat: 'camera', label: '縦横比', balance: true },
  { key: 'focus', cat: 'camera', label: 'ピント・被写界深度', balance: true },
  { key: 'device', cat: 'situation', label: '撮影機材', balance: true },
  { key: 'awareness', cat: 'situation', label: 'カメラへの意識' },
  { key: 'gaze', cat: 'situation', label: '視線' },
  { key: 'expression', cat: 'situation', label: '表情' },
  { key: 'relation', cat: 'situation', label: '撮影者との距離感' },
  { key: 'mood', cat: 'situation', label: '写真の雰囲気' },
  { key: 'season', cat: 'env', label: '季節' },
  { key: 'location', cat: 'env', label: '場所・背景' },
  { key: 'time', cat: 'env', label: '時間帯' },
  { key: 'weather', cat: 'env', label: '天候' },
  { key: 'light', cat: 'env', label: '光源' },
];
FIELDS.forEach(f => { f.options = DATA[f.key]; });
const FIELD = Object.fromEntries(FIELDS.map(f => [f.key, f]));

/* 抽選順（依存されるものを先に） */
const DRAW_ORDER = [
  'season', 'location', 'time', 'weather', 'light',
  'outfitStyle', 'top', 'bottom', 'dress', 'outer', 'color', 'material', 'pattern', 'silhouette', 'shoes', 'bag', 'accessory',
  'age', 'faceShape', 'eyes', 'nose', 'mouth', 'brows', 'skinTone', 'skinTexture', 'impression',
  'height', 'frame', 'build', 'shoulders', 'legs', 'bust', 'waist', 'hips', 'hairStyle', 'hairColor', 'makeup',
  'poseType', 'torso', 'arms', 'legPose', 'weight',
  'aspect', 'camHeight', 'vAngle', 'roll', 'direction', 'position', 'device', 'framing', 'distance', 'lens', 'focus',
  'awareness', 'relation', 'gaze', 'expression', 'mood',
];

/* ================= 制約 ================= */
const CONSTRAINTS = [];
const C = (fields, fn) => CONSTRAINTS.push({ fields, fn });
const tagsOf = loc => loc.tags;
const anyIn = (need, have) => need.some(t => have.includes(t));

/* 季節（気温帯・季節ID） */
['location', 'weather', 'top', 'bottom', 'dress', 'outer', 'material', 'pattern', 'shoes', 'bag', 'accessory', 'poseType', 'expression'].forEach(k => {
  C([k, 'season'], s => {
    const x = s[k]; if (!x) return true;
    if (x.temps && !x.temps.includes(s.season.temp)) return false;
    if (x.seasons && !x.seasons.includes(s.season.id)) return false;
    return true;
  });
});
/* 場所タグ */
['light', 'dress', 'shoes', 'bag', 'accessory', 'poseType', 'gaze'].forEach(k => {
  C([k, 'location'], s => {
    const x = s[k]; if (!x) return true;
    const t = tagsOf(s.location);
    if (x.needs && !anyIn(x.needs, t)) return false;
    if (x.avoid && anyIn(x.avoid, t)) return false;
    return true;
  });
});
/* 時間帯 */
['light', 'location'].forEach(k => C([k, 'time'], s => !s[k].times || s[k].times.includes(s.time.id)));
/* 天候フラグ */
['light', 'shoes', 'poseType', 'expression'].forEach(k => C([k, 'weather'], s => {
  const x = s[k]; if (!x || !x.wx) return true;
  return anyIn(x.wx, s.weather.flags);
}));
/* 夜の屋外で「晴れ・まぶしい」は不自然なので表情だけ追加チェック */
C(['expression', 'time'], s => !(s.expression.wx && s.time.flags.includes('dark')));
/* 自宅では靴を履かない／室内用の足元は自宅・ホテル等に限定 */
C(['shoes', 'location'], s => {
  const home = s.location.tags.includes('home');
  return home ? !!s.shoes.indoor : true;
});
/* 寒い屋外ではアウター必須、自宅で重いコートは着ない */
C(['outer', 'season', 'location'], s => {
  if (s.season.temp === 'cold' && s.location.tags.includes('out') && s.outer.none) return false;
  if (s.outer.heavy && s.location.tags.includes('home')) return false;
  return true;
});
/* 浴衣 ↔ 下駄 */
C(['dress', 'shoes'], s => {
  const yukata = s.dress && s.dress.id === '浴衣';
  if (s.shoes.geta && !yukata) return false;
  if (yukata && !(s.shoes.geta || s.shoes.indoor || s.shoes.id === 'フラットサンダル')) return false;
  return true;
});
C(['dress', 'outer'], s => !(s.dress && s.dress.id === '浴衣' && !s.outer.none));
/* ポーズの姿勢 × 脚・重心・腕・身体の向き */
C(['poseType', 'legPose'], s => s.legPose.pos.includes(s.poseType.pos));
C(['poseType', 'weight'], s => s.weight.pos.includes(s.poseType.pos));
C(['poseType', 'torso'], s => !s.torso.pos || s.torso.pos.includes(s.poseType.pos));
C(['poseType', 'arms'], s => {
  if (!s.arms) return true;
  if (s.poseType.hands === 1 && s.arms.k !== 'one') return false;
  if (s.arms.pos && !s.arms.pos.includes(s.poseType.pos)) return false;
  return true;
});
C(['arms', 'bag'], s => !(s.arms && s.arms.bag && s.bag.none));
C(['arms', 'weather'], s => !(s.arms && s.arms.id === '風になびく髪を押さえる' && !s.weather.flags.includes('wind')));
/* カメラ高さ × 垂直角度 */
C(['camHeight', 'vAngle'], s => s.vAngle.hs.includes(s.camHeight.h));
/* 画角 × 距離 × レンズ × 機材（物理チェック） */
const lensFits = (framing, distance, lens, device) => {
  if (!lens.dev.includes(device.g)) return false;
  if (distance.m < lens.minD) return false;
  const H = distance.m * 24 / lens.f;
  const r = H / framing.cov;
  return r >= 0.55 && r <= 1.9;
};
C(['framing', 'distance', 'lens', 'device'], s => lensFits(s.framing, s.distance, s.lens, s.device));
C(['lens', 'device'], s => s.lens.dev.includes(s.device.g));
C(['focus', 'device'], s => !s.focus.dev || s.focus.dev.includes(s.device.g));
C(['focus', 'poseType'], s => !s.focus.poseCat || s.focus.poseCat.includes(s.poseType.cat));
/* 大きなボケは広角すぎるレンズ・遠すぎる距離では出ない */
C(['focus', 'lens', 'distance'], s => !s.focus.bokeh || (s.lens.f >= 28 && s.distance.m <= 11));
C(['position', 'framing'], s => !s.position.minCov || s.framing.cov >= s.position.minCov);
C(['aspect', 'device'], s => s.device.g !== 'instant' || ['1:1', '3:4', '4:3', '4:5'].includes(s.aspect.id));
C(['focus', 'framing'], s => !(s.focus.id === '流し撮り' && s.framing.cov < 0.9));
/* 撮影方向・意識 × 視線 */
C(['gaze', 'direction', 'poseType', 'torso'], s => {
  const g = s.gaze, d = s.direction;
  const turning = s.poseType.cat === '振り返る' || s.torso.twistCam;
  if (g.shoulder) return d.back || d.side || turning;
  if (d.back && g.cam) return turning;
  if (d.full && ['目を閉じる', '手元を見る'].includes(g.id)) return false;
  return true;
});
C(['gaze', 'awareness'], s => {
  const a = s.awareness.gaze, g = s.gaze;
  if (a === 'no' && g.cam) return false;
  if (a === 'yes' && !g.cam) return false;
  if (a === 'shy' && g.id === 'カメラ目線') return false;
  return true;
});
C(['gaze', 'poseType'], s => !(s.gaze.needHands && s.poseType.hands === 0));
C(['gaze', 'location'], s => !s.gaze.needs || anyIn(s.gaze.needs, s.location.tags));
C(['relation', 'awareness'], s => !(s.relation.timer && ['気づいていない', '今まさに気づいた', '撮影者と会話中'].includes(s.awareness.id)));
C(['relation', 'distance'], s => !(s.relation.timer && s.distance.m > 11));

/* 撮影モード（スマホスナップで統一 / R-15） */
const MODE = { snap: true, r15: true };
const R15_BOOST = 5;
/* 基本の重み。R-15モードでは色っぽい選択肢を出やすくする */
const baseWeight = o => (o.w === undefined ? 1 : o.w) * (MODE.r15 ? (o.r15w || (o.r15 ? R15_BOOST : 1)) : 1);
/* R-15専用の選択肢は通常モードでは出さない */
FIELDS.forEach(f => C([f.key], s => !s[f.key] || s[f.key].r15 !== 'only' || MODE.r15));
/* 水着・部屋着まわりの整合 */
const SWIM_SHOES = ['素足', 'フラットサンダル', 'コルクサンダル'];
C(['dress', 'shoes'], s => {
  if (!s.dress) return true;
  if (s.dress.swim) return SWIM_SHOES.includes(s.shoes.id);
  if (s.dress.homey) return !!s.shoes.indoor;
  return true;
});
C(['dress', 'outer'], s => {
  if (!s.dress) return true;
  if (s.dress.swim) return s.outer.none || s.outer.id === 'シアーシャツの羽織り';
  if (s.dress.homey) return s.outer.none;
  return true;
});
C(['dress', 'bag'], s => {
  if (!s.dress) return true;
  if (s.dress.swim) return s.bag.none || ['かごバッグ', 'キャンバストート'].includes(s.bag.id);
  if (s.dress.homey) return s.bag.none;
  return true;
});
C(['dress', 'material'], s => !(s.dress && s.dress.swim) || ['ナイロン', 'ジャージー', 'かぎ編み', 'サテン'].includes(s.material.id));
C(['poseType', 'dress'], s => !s.poseType.swimOnly || !!(s.dress && s.dress.swim));
/* R-15モードのプールでは水着 */
C(['location', 'outfitStyle', 'dress'], s => !(MODE.r15 && s.location.tags.includes('pool'))
  || (s.outfitStyle.id === 'ワンピース・オールインワン' && !!(s.dress && s.dress.swim)));
const SNAP_NG = {
  relation: ['プロのカメラマン', '初対面の作品撮り'],
  mood: ['ファッションエディトリアル'],
};
C(['device'], s => !MODE.snap || ['phone', 'oldphone'].includes(s.device.g));
/* スマホのカメラで撮れる縦横比（4:3・16:9・1:1 とその縦向き） */
const PHONE_AR = ['1:1', '3:4', '4:3', '9:16', '16:9'];
C(['aspect'], s => !MODE.snap || PHONE_AR.includes(s.aspect.id));
C(['aspect', 'device'], s => !['phone', 'oldphone'].includes(s.device.g) || PHONE_AR.includes(s.aspect.id));
C(['relation'], s => !MODE.snap || !SNAP_NG.relation.includes(s.relation.id));
C(['mood'], s => !MODE.snap || !SNAP_NG.mood.includes(s.mood.id));

/* 類似度判定に使う主要項目 */
const SIM_KEYS = ['age', 'framing', 'camHeight', 'vAngle', 'direction', 'distance', 'lens', 'poseType', 'location', 'time', 'hairStyle', 'top', 'dress', 'expression', 'device', 'mood', 'light'];
