"use strict";
// 5-language transit dictionary & Kanto single-language translation helpers
// Transit dictionary data © Akihiko Kusanagi (MIT License)
(function () {
  var lang = "ja";
  try {
    var saved = localStorage.getItem("dkt_lang");
    if (saved && ["ja", "en", "zh-TW", "zh-CN", "ko"].indexOf(saved) >= 0) lang = saved;
  } catch (e) {}

  var DICT = null;
  var AIRPORTS = null;
  var AIRLINE_BY_CODE = {};
  var STATION_EN_MAP = {};

  function idxFor(l) {
    if (l === "en") return 0;
    if (l === "zh-TW") return 1;
    if (l === "zh-CN") return 2;
    if (l === "ko") return 3;
    return -1;
  }

  // Decode MT3D compact 4-element array [en, zh-TW, zh-CN, ko] keyed by jaName
  function decode4(arr, jaName, l, enFallback) {
    if (l === "ja") return jaName;
    if (!arr) return (l === "en" && enFallback) ? enFallback : jaName;
    var i = idxFor(l);
    if (i < 0) return jaName;
    var v = arr[i];
    if (l === "en") return v || enFallback || jaName;
    if (l === "zh-TW") return v || jaName;
    if (l === "zh-CN") {
      if (v === "=") return arr[1] || jaName;
      return v || jaName;
    }
    if (l === "ko") return v || arr[0] || enFallback || jaName;
    return jaName;
  }

  // Decode MT3D compact 5-element array [ja, en, zh-TW, zh-CN, ko]
  function decode5(arr, fallback, l) {
    if (!arr) return fallback || "";
    var ja = arr[0] || fallback || "";
    if (l === "ja") return ja;
    if (l === "en") return arr[1] || ja;
    if (l === "zh-TW") return arr[2] || ja;
    if (l === "zh-CN") {
      if (arr[3] === "=") return arr[2] || ja;
      return arr[3] || ja;
    }
    if (l === "ko") return arr[4] || arr[1] || ja;
    return ja;
  }

  function registerIndexStations(indexData) {
    if (!indexData || !indexData.operators) return;
    indexData.operators.forEach(function (op) {
      (op.lines || []).forEach(function (ln) {
        (ln.stations || []).forEach(function (st) {
          if (st.n && st.en && !STATION_EN_MAP[st.n]) STATION_EN_MAP[st.n] = st.en;
        });
      });
    });
  }

  // Common Japanese railway operators -> 5 languages
  var OPERATORS = {
    "いすみ鉄道": { en: "Isumi Railway", "zh-TW": "夷隅鐵道", "zh-CN": "夷隅铁道", ko: "이스미 철도" },
    "ひたちなか海浜鉄道": { en: "Hitachinaka Seaside Railway", "zh-TW": "常陸那珂海濱鐵道", "zh-CN": "常陆那珂海滨铁道", ko: "히타치나카 해변 철도" },
    "宇都宮ライトレール": { en: "Utsunomiya Light Rail", "zh-TW": "宇都宮輕軌", "zh-CN": "宇都宫轻轨", ko: "우쓰노미야 라이트레일" },
    "わたらせ渓谷鐵道": { en: "Watarase Keikoku Railway", "zh-TW": "渡良瀨溪谷鐵道", "zh-CN": "渡良濑溪谷铁道", ko: "와타라세 계곡 철도" },
    "わたらせ渓谷鉄道": { en: "Watarase Keikoku Railway", "zh-TW": "渡良瀨溪谷鐵道", "zh-CN": "渡良濑溪谷铁道", ko: "와타라세 계곡 철도" },
    "都営": { en: "Toei", "zh-TW": "都營", "zh-CN": "都营", ko: "도에이" },
    "芝山鉄道": { en: "Shibayama Railway", "zh-TW": "芝山鐵道", "zh-CN": "芝山铁道", ko: "시바야마 철도" },
    "山万": { en: "Yamaman", "zh-TW": "山萬", "zh-CN": "山万", ko: "야마만" },
    "関東鉄道": { en: "Kanto Railway", "zh-TW": "關東鐵道", "zh-CN": "关东铁道", ko: "간토 철도" },
    "流鉄": { en: "Ryutetsu", "zh-TW": "流鐵", "zh-CN": "流铁", ko: "류테쓰" },
    "伊豆箱根鉄道": { en: "Izuhakone Railway", "zh-TW": "伊豆箱根鐵道", "zh-CN": "伊豆箱根铁道", ko: "이즈하코네 철도" },
    "富士山麓電気鉄道": { en: "Fuji Kyuko", "zh-TW": "富士山麓電氣鐵道", "zh-CN": "富士山麓电气铁道", ko: "후지산로쿠 전기철도" },
    "秩父鉄道": { en: "Chichibu Railway", "zh-TW": "秩父鐵道", "zh-CN": "秩父铁道", ko: "지치부 철도" },
    "銚子電気鉄道": { en: "Choshi Electric Railway", "zh-TW": "銚子電氣鐵道", "zh-CN": "铫子电气铁道", ko: "조시 전기철도" },
    "鹿島臨海鉄道": { en: "Kashima Rinkai Railway", "zh-TW": "鹿島臨海鐵道", "zh-CN": "鹿岛临海铁道", ko: "가시마 린카이 철도" },
    "上毛電気鉄道": { en: "Jomo Electric Railway", "zh-TW": "上毛電氣鐵道", "zh-CN": "上毛电气铁道", ko: "조모 전기철도" },
    "上信電鉄": { en: "Joshin Electric Railway", "zh-TW": "上信電鐵", "zh-CN": "上信电铁", ko: "조신 전철" },
    "JR東海": { en: "JR Central", "zh-TW": "JR東海", "zh-CN": "JR东海", ko: "JR 도카이" },
    "小田急箱根": { en: "Odakyu Hakone", "zh-TW": "小田急箱根", "zh-CN": "小田急箱根", ko: "오다큐 하코네" },
    "伊豆急行": { en: "Izukyu", "zh-TW": "伊豆急行", "zh-CN": "伊豆急行", ko: "이즈 급행" },
    "小湊鐵道": { en: "Kominato Railway", "zh-TW": "小湊鐵道", "zh-CN": "小凑铁道", ko: "고미나토 철도" },
    "小湊鉄道": { en: "Kominato Railway", "zh-TW": "小湊鐵道", "zh-CN": "小凑铁道", ko: "고미나토 철도" },
    "真岡鐵道": { en: "Moka Railway", "zh-TW": "真岡鐵道", "zh-CN": "真冈铁道", ko: "모카 철도" },
    "真岡鉄道": { en: "Moka Railway", "zh-TW": "真岡鐵道", "zh-CN": "真冈铁道", ko: "모카 철도" },
    "JR東日本": { en: "JR East", "zh-TW": "JR東日本", "zh-CN": "JR东日本", ko: "JR 동일본" },
    "東京メトロ": { en: "Tokyo Metro", "zh-TW": "東京Metro地鐵", "zh-CN": "东京地铁", ko: "도쿄 메트로" },
    "都営地下鉄": { en: "Toei Subway", "zh-TW": "都營地下鐵", "zh-CN": "都营地铁", ko: "도에이 지하철" },
    "東京都交通局": { en: "Toei Transportation", "zh-TW": "東京都交通局", "zh-CN": "东京都交通局", ko: "도쿄도 교통국" },
    "東急電鉄": { en: "Tokyu Railways", "zh-TW": "東急電鐵", "zh-CN": "东急电铁", ko: "도큐 전철" },
    "東急": { en: "Tokyu", "zh-TW": "東急", "zh-CN": "东急", ko: "도큐" },
    "小田急電鉄": { en: "Odakyu Electric Railway", "zh-TW": "小田急電鐵", "zh-CN": "小田急电铁", ko: "오다큐 전철" },
    "小田急": { en: "Odakyu", "zh-TW": "小田急", "zh-CN": "小田急", ko: "오다큐" },
    "京王電鉄": { en: "Keio Corporation", "zh-TW": "京王電鐵", "zh-CN": "京王电铁", ko: "게이오 전철" },
    "京王": { en: "Keio", "zh-TW": "京王", "zh-CN": "京王", ko: "게이오" },
    "西武鉄道": { en: "Seibu Railway", "zh-TW": "西武鐵道", "zh-CN": "西武铁道", ko: "세이부 철도" },
    "西武": { en: "Seibu", "zh-TW": "西武", "zh-CN": "西武", ko: "세이부" },
    "東武鉄道": { en: "Tobu Railway", "zh-TW": "東武鐵道", "zh-CN": "东武铁道", ko: "도부 철도" },
    "東武": { en: "Tobu", "zh-TW": "東武", "zh-CN": "东武", ko: "도부" },
    "京成電鉄": { en: "Keisei Electric Railway", "zh-TW": "京成電鐵", "zh-CN": "京成电铁", ko: "게이세이 전철" },
    "京成": { en: "Keisei", "zh-TW": "京成", "zh-CN": "京成", ko: "게이세이" },
    "京急電鉄": { en: "Keikyu Corporation", "zh-TW": "京急電鐵", "zh-CN": "京急电铁", ko: "게이큐 전철" },
    "京急": { en: "Keikyu", "zh-TW": "京急", "zh-CN": "京急", ko: "게이큐" },
    "相鉄": { en: "Sotetsu", "zh-TW": "相鐵", "zh-CN": "相铁", ko: "소테츠" },
    "相模鉄道": { en: "Sotetsu", "zh-TW": "相模鐵道", "zh-CN": "相模铁道", ko: "사가미 철도" },
    "つくばエクスプレス": { en: "Tsukuba Express", "zh-TW": "筑波快線", "zh-CN": "筑波快线", ko: "쓰쿠바 익스프레스" },
    "首都圏新都市鉄道": { en: "Tsukuba Express", "zh-TW": "筑波快線", "zh-CN": "筑波快线", ko: "쓰쿠바 익스프레스" },
    "東京臨海高速鉄道": { en: "Rinkai Line", "zh-TW": "臨海線", "zh-CN": "临海线", ko: "린카이 선" },
    "りんかい線": { en: "Rinkai Line", "zh-TW": "臨海線", "zh-CN": "临海线", ko: "린카이 선" },
    "ゆりかもめ": { en: "Yurikamome", "zh-TW": "百合海鷗號", "zh-CN": "百合海鸥号", ko: "유리카모메" },
    "東京モノレール": { en: "Tokyo Monorail", "zh-TW": "東京單軌電車", "zh-CN": "东京单轨电车", ko: "도쿄 모노레일" },
    "多摩モノレール": { en: "Tama Monorail", "zh-TW": "多摩都市單軌電車", "zh-CN": "多摩都市单轨电车", ko: "타마 모노레일" },
    "横浜高速鉄道": { en: "Minatomirai Line", "zh-TW": "橫濱高速鐵道", "zh-CN": "横滨高速铁道", ko: "요코하마 고속철도" },
    "横浜市営地下鉄": { en: "Yokohama Municipal Subway", "zh-TW": "橫濱市營地下鐵", "zh-CN": "横滨市营地铁", ko: "요코하마 시영 지하철" },
    "横浜市交通局": { en: "Yokohama Municipal Subway", "zh-TW": "橫濱市交通局", "zh-CN": "横滨市交通局", ko: "요코하마시 교통국" },
    "江ノ島電鉄": { en: "Enoden", "zh-TW": "江之島電鐵", "zh-CN": "江之岛电铁", ko: "에노시마 전철" },
    "東葉高速鉄道": { en: "Toyo Rapid Railway", "zh-TW": "東葉高速鐵道", "zh-CN": "东叶高速铁道", ko: "도요 고속철도" },
    "埼玉高速鉄道": { en: "Saitama Railway", "zh-TW": "埼玉高速鐵道", "zh-CN": "埼玉高速铁道", ko: "사이타마 고속철도" },
    "北総鉄道": { en: "Hokuso Railway", "zh-TW": "北總鐵道", "zh-CN": "北总铁道", ko: "호쿠소 철도" },
    "新京成電鉄": { en: "Shin-Keisei", "zh-TW": "新京成電鐵", "zh-CN": "新京成电铁", ko: "신게이세이 전철" },
    "横浜シーサイドライン": { en: "Kanazawa Seaside Line", "zh-TW": "橫濱海岸線", "zh-CN": "横滨海岸线", ko: "요코하마 시사이드 라인" },
    "千葉都市モノレール": { en: "Chiba Urban Monorail", "zh-TW": "千葉都市單軌電車", "zh-CN": "千叶都市单轨电车", ko: "지바 도시 모노레일" },
    "湘南モノレール": { en: "Shonan Monorail", "zh-TW": "湘南單軌電車", "zh-CN": "湘南单轨电车", ko: "쇼난 모노레일" },
    "埼玉新都市交通": { en: "New Shuttle", "zh-TW": "埼玉新都市交通", "zh-CN": "埼玉新都市交通", ko: "사이타마 신도시 교통" },
    "舞浜リゾートライン": { en: "Disney Resort Line", "zh-TW": "迪士尼渡假區線", "zh-CN": "迪士尼度假区线", ko: "디즈니 리조트 라인" }
  };

  var PREFS = {
    "東京都": { en: "Tokyo", "zh-TW": "東京都", "zh-CN": "东京都", ko: "도쿄도" },
    "千葉県": { en: "Chiba", "zh-TW": "千葉縣", "zh-CN": "千叶县", ko: "지바현" },
    "埼玉県": { en: "Saitama", "zh-TW": "埼玉縣", "zh-CN": "埼玉县", ko: "사이타마현" },
    "神奈川県": { en: "Kanagawa", "zh-TW": "神奈川縣", "zh-CN": "神奈川县", ko: "가나가와현" },
    "栃木県": { en: "Tochigi", "zh-TW": "櫪木縣", "zh-CN": "栃木县", ko: "도치기현" },
    "群馬県": { en: "Gunma", "zh-TW": "群馬縣", "zh-CN": "群马县", ko: "군마현" },
    "茨城県": { en: "Ibaraki", "zh-TW": "茨城縣", "zh-CN": "茨城县", ko: "이바라키현" }
  };

  // Airline IATA/ODPT code -> Japanese key in mt3d.operators
  var AIRLINE_ALIASES = {
    ANA: "全日本空輸", NH: "全日本空輸",
    JAL: "日本航空", JL: "日本航空",
    SKY: "スカイマーク", BC: "スカイマーク",
    ADO: "AIRDO", HD: "AIRDO",
    SNJ: "ソラシドエア", "6J": "ソラシドエア",
    SFJ: "スターフライヤー", "7G": "スターフライヤー",
    APJ: "Peach Aviation", MM: "Peach Aviation",
    JJP: "ジェットスター・ジャパン", GK: "ジェットスター・ジャパン",
    SJO: "スプリング・ジャパン", IJ: "スプリング・ジャパン",
    EVA: "エバー航空", BR: "エバー航空",
    CAL: "チャイナエアライン", CI: "チャイナエアライン",
    KAL: "大韓航空", KE: "大韓航空",
    AAR: "アシアナ航空", OZ: "アシアナ航空",
    CPA: "キャセイパシフィック航空", CX: "キャセイパシフィック航空",
    SIA: "シンガポール航空", SQ: "シンガポール航空",
    UAL: "ユナイテッド航空", UA: "ユナイテッド航空",
    DAL: "デルタ航空", DL: "デルタ航空",
    AAL: "アメリカン航空", AA: "アメリカン航空",
    BAW: "ブリティッシュ・エアウェイズ", BA: "ブリティッシュ・エアウェイズ",
    AFR: "エールフランス航空", AF: "エールフランス航空",
    DLH: "ルフトハンザドイツ航空", LH: "ルフトハンザドイツ航空",
    THA: "タイ国際航空", TG: "タイ国際航空",
    QFA: "カンタス航空", QF: "カンタス航空",
    CCA: "中国国際航空", CA: "中国国際航空",
    CES: "中国東方航空", MU: "中国東方航空",
    CSN: "中国南方航空", CZ: "中国南方航空",
    HVN: "ベトナム航空", VN: "ベトナム航空",
    PAL: "フィリピン航空", PR: "フィリピン航空",
    GIA: "ガルーダ・インドネシア航空", GA: "ガルーダ・インドネシア航空",
    MAS: "マレーシア航空", MH: "マレーシア航空",
    UAE: "エミレーツ航空", EK: "エミレーツ航空",
    QTR: "カタール航空", QR: "カタール航空",
    THY: "ターキッシュ エアラインズ", TK: "ターキッシュ エアラインズ",
    ACA: "エア・カナダ", AC: "エア・カナダ",
    FIN: "フィンエアー", AY: "フィンエアー",
    ITA: "ITAエアウェイズ", AZ: "ITAエアウェイズ",
    HAL: "ハワイアン航空", HA: "ハワイアン航空",
    ANZ: "ニュージーランド航空", NZ: "ニュージーランド航空",
    SJX: "スターラックス航空", JX: "スターラックス航空",
    TTW: "タイガーエア台湾", IT: "タイガーエア台湾"
  };

  // All 29 curated locker descriptions -> zh-TW, zh-CN, ko (ja & en already in LUGGAGE_STORAGE)
  var LOCKER_I18N = {
    "改札内 地下1階 グランスタ付近：大型（L）コインロッカーあり": {
      "zh-TW": "驗票口內 B1 樓 GRANSTA 附近：設有大型（L）投幣式寄物櫃",
      "zh-CN": "闸机内 B1 层 GRANSTA 附近：设有大型（L）投币式寄存柜",
      ko: "개찰구 내 지하 1층 그란스타 부근: 대형(L) 코인 라커 있음"
    },
    "有人預かり：改札内 B1 グランスタ内クロークサービス／改札外 1F JR東日本トラベルサービスセンター クローク": {
      "zh-TW": "人工寄放：驗票口內 B1 GRANSTA 寄物處／驗票口外 1F JR東日本旅行服務中心寄物處",
      "zh-CN": "人工寄存：闸机内 B1 GRANSTA 寄存处／闸机外 1F JR东日本旅行服务中心寄存处",
      ko: "유인 보관: 개찰구 내 B1 그란스타 클로크／개찰구 외 1F JR 동일본 여행 서비스 센터 클로크"
    },
    "2F 改札内 南改札付近／1F 改札外 東口：大型（L）コインロッカーあり": {
      "zh-TW": "2F 驗票口內 南驗票口附近／1F 驗票口外 東口：設有大型（L）投幣式寄物櫃",
      "zh-CN": "2F 闸机内 南闸机附近／1F 闸机外 东口：设有大型（L）投币式寄存柜",
      ko: "2F 개찰구 내 남쪽 개찰구 부근／1F 개찰구 외 동쪽 출구: 대형(L) 코인 라커 있음"
    },
    "2F 改札外 新南改札 Suicaペンギン広場付近（バスタ新宿直結）：大型（L）あり": {
      "zh-TW": "2F 驗票口外 新南驗票口 Suica 企鵝廣場附近（直通新宿高速巴士總站）：設有大型（L）寄物櫃",
      "zh-CN": "2F 闸机外 新南闸机 Suica 企鹅广场附近（直通新宿高速巴士总站）：设有大型（L）寄存柜",
      ko: "2F 개찰구 외 신남 개찰구 Suica 펭귄 광장 부근(바스타 신주쿠 직결): 대형(L) 있음"
    },
    "有人預かり：バスタ新宿3階 東京観光情報センター内 佐川急便サービスセンター": {
      "zh-TW": "人工寄放：新宿高速巴士總站（Busta 新宿）3樓 東京觀光資訊中心內 佐川急便服務中心",
      "zh-CN": "人工寄存：新宿高速巴士总站（Busta 新宿）3楼 东京观光信息中心内 佐川急便服务中心",
      ko: "유인 보관: 바스타 신주쿠 3층 도쿄 관광정보센터 내 사가와큐빈 서비스센터"
    },
    "JR 改札内 ハチ公口 1・2番線行きエスカレーター付近：大型（L）コインロッカー": {
      "zh-TW": "JR 驗票口內 八公口往 1・2 號月台電扶梯附近：大型（L）投幣式寄物櫃",
      "zh-CN": "JR 闸机内 八公口往 1・2 号站台扶梯附近：大型（L）投币式寄存柜",
      ko: "JR 개찰구 내 하치코 출구 1·2번 승강장 에스컬레이터 부근: 대형(L) 코인 라커"
    },
    "東急 B1F SHIBUYA109入口前／B2F ロッカー取扱所周辺：大型・特大型コインロッカー": {
      "zh-TW": "東急 B1F SHIBUYA109 入口前／B2F 寄物櫃服務處周邊：大型・特大型投幣式寄物櫃",
      "zh-CN": "东急 B1F SHIBUYA109 入口前／B2F 寄存柜服务处周边：大型・特大型投币式寄存柜",
      ko: "도큐 B1F SHIBUYA109 입구 앞／B2F 라커 관리소 주변: 대형·특대형 코인 라커"
    },
    "改札内 中央1改札・南改札内：大型（L）コインロッカー": {
      "zh-TW": "驗票口內 中央1驗票口・南驗票口內：大型（L）投幣式寄物櫃",
      "zh-CN": "闸机内 中央1闸机・南闸机内：大型（L）投币式寄存柜",
      ko: "개찰구 내 중앙1개찰구·남개찰구 내: 대형(L) 코인 라커"
    },
    "改札外 東口（北）パルコ前（いけふくろう付近 階段裏ロッカールーム）：大型（L）あり": {
      "zh-TW": "驗票口外 東口（北）PARCO 前（貓頭鷹像附近樓梯後方寄物櫃室）：設有大型（L）寄物櫃",
      "zh-CN": "闸机外 东口（北）PARCO 前（猫头鹰像附近楼梯后方寄存柜室）：设有大型（L）寄存柜",
      ko: "개찰구 외 동쪽 출구(북) 파르코 앞(이케후쿠로 부근 계단 뒤 라커룸): 대형(L) 있음"
    },
    "改札内 中央 化粧室通路：大型（L）コインロッカー（マルチエキューブ）": {
      "zh-TW": "驗票口內 中央洗手間通道：大型（L）投幣式寄物櫃（Multi-Ecube）",
      "zh-CN": "闸机内 中央洗手间通道：大型（L）投币式寄存柜（Multi-Ecube）",
      ko: "개찰구 내 중앙 화장실 통로: 대형(L) 코인 라커(멀티 에큐브)"
    },
    "改札内が満杯の場合：港南口のタクシー乗り場沿いのコインロッカー": {
      "zh-TW": "若驗票口內已滿：可使用港南口計程車招呼站沿線的投幣式寄物櫃",
      "zh-CN": "若闸机内已满：可使用港南口出租车乘车处沿线的投币式寄存柜",
      ko: "개찰구 내 만실 시: 고난 출구 택시 승강장 주변 코인 라커 이용"
    },
    "改札外 THE LINKPILLAR 1 NORTH／SOUTH：大型（L）コインロッカー（マルチエキューブ）": {
      "zh-TW": "驗票口外 THE LINKPILLAR 1 NORTH／SOUTH：大型（L）投幣式寄物櫃（Multi-Ecube）",
      "zh-CN": "闸机外 THE LINKPILLAR 1 NORTH／SOUTH：大型（L）投币式寄存柜（Multi-Ecube）",
      ko: "개찰구 외 THE LINKPILLAR 1 NORTH／SOUTH: 대형(L) 코인 라커(멀티 에큐브)"
    },
    "JR上野 改札内 公園口南北通路（公園改札を入って右）／不忍改札内通路：大型（L）あり": {
      "zh-TW": "JR 上野 驗票口內 公園口南北通道（進公園驗票口右轉）／不忍驗票口內通道：設有大型（L）寄物櫃",
      "zh-CN": "JR 上野 闸机内 公园口南北通道（进公园闸机右转）／不忍闸机内通道：设有大型（L）寄存柜",
      ko: "JR 우에노 개찰구 내 공원 출구 남북 통로(공원 개찰구 진입 후 우측)／시노바즈 개찰구 내 통로: 대형(L) 있음"
    },
    "京成上野：改札口から京成上野駐車場へ向かう途中にコインロッカー": {
      "zh-TW": "京成上野：從驗票口往京成上野停車場方向途中設有投幣式寄物櫃",
      "zh-CN": "京成上野：从闸机口往京成上野停车场方向途中设有投币式寄存柜",
      ko: "게이세이 우에노: 개찰구에서 게이세이 우에노 주차장 방면 통로에 코인 라커 있음"
    },
    "都営浅草線 浅草駅 B1階 改札外コンコース（銀座線・雷門方面改札付近）：大型コインロッカー": {
      "zh-TW": "都營淺草線 淺草站 B1 樓 驗票口外大廳（銀座線・雷門方向驗票口附近）：大型投幣式寄物櫃",
      "zh-CN": "都营浅草线 浅草站 B1 层 闸机外大厅（银座线・雷门方向闸机附近）：大型投币式寄存柜",
      ko: "도에이 아사쿠사선 아사쿠사역 B1층 개찰구 외 콘코스(긴자선·가미나리몬 방면 개찰구 부근): 대형 코인 라커"
    },
    "同 B1階 改札外コンコース（A2出口付近・駅務室横）にもコインロッカー": {
      "zh-TW": "同層 B1 驗票口外大廳（A2 出口附近・站務室旁）亦設有投幣式寄物櫃",
      "zh-CN": "同层 B1 闸机外大厅（A2 出口附近・站务室旁）亦设有投币式寄存柜",
      ko: "동일 B1층 개찰구 외 콘코스(A2 출구 부근·역무실 옆)에도 코인 라커 있음"
    },
    "改札外 電気街改札 東西通路ロッカールーム内：大型（L）コインロッカー": {
      "zh-TW": "驗票口外 電器街驗票口 東西通道寄物櫃室內：大型（L）投幣式寄物櫃",
      "zh-CN": "闸机外 电器街闸机 东西通道寄存柜室内：大型（L）投币式寄存柜",
      ko: "개찰구 외 전자상가 개찰구 동서 통로 라커룸 내: 대형(L) 코인 라커"
    },
    "改札内 2F 電気街口行きエスカレーター付近：大型（L）あり": {
      "zh-TW": "驗票口內 2F 往電器街口電扶梯附近：設有大型（L）寄物櫃",
      "zh-CN": "闸机内 2F 往电器街口扶梯附近：设有大型（L）寄存柜",
      ko: "개찰구 내 2F 전자상가 출구 방면 에스컬레이터 부근: 대형(L) 있음"
    },
    "有人預かり：東京ソラマチ 1F 7番地 佐川急便 宅配便・手荷物一時預かり所（押上駅直結）": {
      "zh-TW": "人工寄放：東京晴空街道 1F 7番地 佐川急便 宅配・行李臨時寄放處（直通押上站）",
      "zh-CN": "人工寄存：东京晴空街道 1F 7番地 佐川急便 快递・行李临时寄存处（直通押上站）",
      ko: "유인 보관: 도쿄 소라마치 1F 7번지 사가와큐빈 택배·수하물 임시 보관소(오시아게역 직결)"
    },
    "東京ソラマチ館内各所にコインロッカー（特大サイズあり）": {
      "zh-TW": "東京晴空街道館內各處設有投幣式寄物櫃（提供特大尺寸）",
      "zh-CN": "东京晴空街道馆内各处设有投币式寄存柜（提供特大尺寸）",
      ko: "도쿄 소라마치 관내 각처에 코인 라커 있음(특대 사이즈 구비)"
    },
    "第3ターミナル 2F 到着ロビー／3F 出発ロビー：有人 手荷物一時預かり所（24時間）": {
      "zh-TW": "第3航廈 2F 入境大廳／3F 出境大廳：人工行李臨時寄放處（24小時）",
      "zh-CN": "第3航站楼 2F 到达大厅／3F 出发大厅：人工行李临时寄存处（24小时）",
      ko: "제3터미널 2F 도착 로비／3F 출발 로비: 유인 수하물 임시 보관소(24시간)"
    },
    "第3ターミナル コインロッカー：2F 到着ロビー、3F 出発ロビー（南は特大あり）": {
      "zh-TW": "第3航廈 投幣式寄物櫃：2F 入境大廳、3F 出境大廳（南側設有特大尺寸）",
      "zh-CN": "第3航站楼 投币式寄存柜：2F 到达大厅、3F 出发大厅（南侧设有特大尺寸）",
      ko: "제3터미널 코인 라커: 2F 도착 로비, 3F 출발 로비(남쪽에 특대 있음)"
    },
    "第1ターミナル B1F ロビー（南）／第2ターミナル B1F ロビー（北）：手荷物一時預り所": {
      "zh-TW": "第1航廈 B1F 大廳（南）／第2航廈 B1F 大廳（北）：行李臨時寄放處",
      "zh-CN": "第1航站楼 B1F 大厅（南）／第2航站楼 B1F 大厅（北）：行李临时寄存处",
      ko: "제1터미널 B1F 로비(남)／제2터미널 B1F 로비(북): 수하물 임시 보관소"
    },
    "JR原宿駅 改札内 表参道改札方面通路／表参道改札外 東口エスカレーター脇：大サイズあり": {
      "zh-TW": "JR 原宿站 驗票口內往表參道驗票口通道／表參道驗票口外 東口電扶梯旁：設有大型寄物櫃",
      "zh-CN": "JR 原宿站 闸机内往表参道闸机通道／表参道闸机外 东口扶梯旁：设有大型寄存柜",
      ko: "JR 하라주쿠역 개찰구 내 오모테산도 개찰구 방면 통로／개찰구 외 동쪽 출구 에스컬레이터 옆: 대형 있음"
    },
    "東京メトロ明治神宮前〈原宿〉駅 改札外 B1F 3番出口付近：大・特大サイズあり": {
      "zh-TW": "東京Metro 明治神宮前〈原宿〉站 驗票口外 B1F 3號出口附近：設有大型・特大型寄物櫃",
      "zh-CN": "东京地铁 明治神宫前〈原宿〉站 闸机外 B1F 3号出口附近：设有大型・特大型寄存柜",
      ko: "도쿄 메트로 메이지진구마에(하라주쿠)역 개찰구 외 B1F 3번 출구 부근: 대형·특대형 있음"
    },
    "りんかい線 国際展示場駅 改札外側：大サイズコインロッカー": {
      "zh-TW": "臨海線 國際展示場站 驗票口外側：大型投幣式寄物櫃",
      "zh-CN": "临海线 国际展示场站 闸机外侧：大型投币式寄存柜",
      ko: "린카이선 고쿠사이텐지조역 개찰구 외측: 대형 코인 라커"
    },
    "りんかい線 東京テレポート駅 改札内側・改札外側：大サイズあり": {
      "zh-TW": "臨海線 東京電訊站 驗票口內側・外側：設有大型寄物櫃",
      "zh-CN": "临海线 东京电讯站 闸机内侧・外侧：设有大型寄存柜",
      ko: "린카이선 도쿄 텔레포트역 개찰구 내측·외측: 대형 있음"
    },
    "りんかい線 東京テレポート駅 改札内側・改札外側：大サイズコインロッカー": {
      "zh-TW": "臨海線 東京電訊站 驗票口內側・外側：大型投幣式寄物櫃",
      "zh-CN": "临海线 东京电讯站 闸机内侧・外侧：大型投币式寄存柜",
      ko: "린카이선 도쿄 텔레포트역 개찰구 내측·외측: 대형 코인 라커"
    },
    "都営大江戸線 赤羽橋駅 B1階 改札外コンコース（赤羽橋口方）：大型コインロッカー": {
      "zh-TW": "都營大江戶線 赤羽橋站 B1 樓 驗票口外大廳（赤羽橋口方向）：大型投幣式寄物櫃",
      "zh-CN": "都营大江户线 赤羽桥站 B1 层 闸机外大厅（赤羽桥口方向）：大型投币式寄存柜",
      ko: "도에이 오에도선 아카바네바시역 B1층 개찰구 외 콘코스(아카바네바시 출구 방면): 대형 코인 라커"
    }
  };

  // TIC service tag translations (covers all 91 tokens across 288 Kanto JNTO TICs)
  var TIC_SVC = {
    "英語常勤": { en: "English (full-time)", "zh-TW": "英語常駐", "zh-CN": "英语常驻", ko: "영어 상주" },
    "英語パートタイム対応": { en: "English (part-time)", "zh-TW": "英語（部分時段）", "zh-CN": "英语（部分时段）", ko: "영어(파트타임)" },
    "英語翻訳ツールあり": { en: "English translation device", "zh-TW": "英語翻譯裝置", "zh-CN": "英语翻译设备", ko: "영어 번역기" },
    "英語電話通訳あり": { en: "English phone interpreter", "zh-TW": "英語電話口譯", "zh-CN": "英语电话口译", ko: "영어 전화 통역" },
    "英語ビデオ通話通訳あり": { en: "English video interpreter", "zh-TW": "英語視訊口譯", "zh-CN": "英语视频口译", ko: "영어 화상 통역" },
    "中国語常勤": { en: "Chinese (full-time)", "zh-TW": "中文常駐", "zh-CN": "中文常驻", ko: "중국어 상주" },
    "中国語パートタイム対応": { en: "Chinese (part-time)", "zh-TW": "中文（部分時段）", "zh-CN": "中文（部分时段）", ko: "중국어(파트타임)" },
    "中国語翻訳ツールあり": { en: "Chinese translation device", "zh-TW": "中文翻譯裝置", "zh-CN": "中文翻译设备", ko: "중국어 번역기" },
    "中国語電話通訳あり": { en: "Chinese phone interpreter", "zh-TW": "中文電話口譯", "zh-CN": "中文电话口译", ko: "중국어 전화 통역" },
    "中国語ビデオ通話通訳あり": { en: "Chinese video interpreter", "zh-TW": "中文視訊口譯", "zh-CN": "中文视频口译", ko: "중국어 화상 통역" },
    "韓国語常勤": { en: "Korean (full-time)", "zh-TW": "韓語常駐", "zh-CN": "韩语常驻", ko: "한국어 상주" },
    "韓国語パートタイム対応": { en: "Korean (part-time)", "zh-TW": "韓語（部分時段）", "zh-CN": "韩语（部分时段）", ko: "한국어(파트타임)" },
    "韓国語翻訳ツールあり": { en: "Korean translation device", "zh-TW": "韓語翻譯裝置", "zh-CN": "韩语翻译设备", ko: "한국어 번역기" },
    "韓国語電話通訳あり": { en: "Korean phone interpreter", "zh-TW": "韓語電話口譯", "zh-CN": "韩语电话口译", ko: "한국어 전화 통역" },
    "韓国語ビデオ通話通訳あり": { en: "Korean video interpreter", "zh-TW": "韓語視訊口譯", "zh-CN": "韩语视频口译", ko: "한국어 화상 통역" },
    "SIMカード販売": { en: "SIM card sales", "zh-TW": "SIM卡販售", "zh-CN": "SIM卡销售", ko: "SIM 카드 판매" },
    "Wi-Fiレンタル": { en: "Wi-Fi rental", "zh-TW": "Wi-Fi 租借", "zh-CN": "Wi-Fi 租赁", ko: "Wi-Fi 대여" },
    "お土産": { en: "Souvenirs", "zh-TW": "伴手禮", "zh-CN": "纪念品", ko: "기념품" },
    "お手洗い": { en: "Restroom", "zh-TW": "洗手間", "zh-CN": "洗手间", ko: "화장실" },
    "シェアサイクル": { en: "Bike share", "zh-TW": "共享單車", "zh-CN": "共享单车", ko: "공유 자전거" },
    "レンタサイクル": { en: "Bike rental", "zh-TW": "單車租借", "zh-CN": "自行车租赁", ko: "자전거 대여" },
    "タブレット利用": { en: "Tablet access", "zh-TW": "平板電腦", "zh-CN": "平板电脑", ko: "태블릿 이용" },
    "PC": { en: "PC access", "zh-TW": "電腦使用", "zh-CN": "电脑使用", ko: "PC 이용" },
    "バリアフリー": { en: "Wheelchair accessible", "zh-TW": "無障礙設施", "zh-CN": "无障碍设施", ko: "배리어프리" },
    "ベビーケアルーム": { en: "Baby care room", "zh-TW": "育嬰室", "zh-CN": "母婴室", ko: "수유실" },
    "両替": { en: "Currency exchange", "zh-TW": "外幣兌換", "zh-CN": "外币兑换", ko: "환전" },
    "充電スポット": { en: "Charging spot", "zh-TW": "充電區", "zh-CN": "充电区", ko: "충전소" },
    "手荷物一時預かり所": { en: "Luggage storage", "zh-TW": "行李臨時寄放", "zh-CN": "行李临时寄存", ko: "수하물 임시 보관" },
    "文化体験": { en: "Cultural experience", "zh-TW": "文化體驗", "zh-CN": "文化体验", ko: "문화 체험" },
    "礼拝室": { en: "Prayer room", "zh-TW": "祈禱室", "zh-CN": "祈祷室", ko: "기도실" }
  };

  var LANG_WORDS = {
    "フランス語": { en: "French", "zh-TW": "法語", "zh-CN": "法语", ko: "프랑스어" },
    "ドイツ語": { en: "German", "zh-TW": "德語", "zh-CN": "德语", ko: "독일어" },
    "イタリア語": { en: "Italian", "zh-TW": "義大利語", "zh-CN": "意大利语", ko: "이탈리아어" },
    "スペイン語": { en: "Spanish", "zh-TW": "西班牙語", "zh-CN": "西班牙语", ko: "스페인어" },
    "ポルトガル語": { en: "Portuguese", "zh-TW": "葡萄牙語", "zh-CN": "葡萄牙语", ko: "포르투갈어" },
    "ロシア語": { en: "Russian", "zh-TW": "俄語", "zh-CN": "俄语", ko: "러시아어" },
    "タイ語": { en: "Thai", "zh-TW": "泰語", "zh-CN": "泰语", ko: "태국어" },
    "ベトナム語": { en: "Vietnamese", "zh-TW": "越南語", "zh-CN": "越南语", ko: "베트남어" },
    "インドネシア語": { en: "Indonesian", "zh-TW": "印尼語", "zh-CN": "印尼语", ko: "인도네시아어" },
    "タガログ語": { en: "Tagalog", "zh-TW": "他加祿語", "zh-CN": "他加禄语", ko: "타갈로그어" },
    "マレー語": { en: "Malay", "zh-TW": "馬來語", "zh-CN": "马来语", ko: "말레이어" },
    "オランダ語": { en: "Dutch", "zh-TW": "荷蘭語", "zh-CN": "荷兰语", ko: "네덜란드어" },
    "クメール語": { en: "Khmer", "zh-TW": "高棉語", "zh-CN": "高棉语", ko: "크메르어" },
    "台湾語": { en: "Taiwanese", "zh-TW": "台語", "zh-CN": "闽南语", ko: "대만어" },
    "広東語": { en: "Cantonese", "zh-TW": "廣東話", "zh-CN": "粤语", ko: "광둥어" },
    "French": { en: "French", "zh-TW": "法語", "zh-CN": "法语", ko: "프랑스어" },
    "German": { en: "German", "zh-TW": "德語", "zh-CN": "德语", ko: "독일어" },
    "Italian": { en: "Italian", "zh-TW": "義大利語", "zh-CN": "意大利语", ko: "이탈리아어" },
    "Spanish": { en: "Spanish", "zh-TW": "西班牙語", "zh-CN": "西班牙语", ko: "스페인어" },
    "Russian": { en: "Russian", "zh-TW": "俄語", "zh-CN": "俄语", ko: "러시아어" },
    "Thai": { en: "Thai", "zh-TW": "泰語", "zh-CN": "泰语", ko: "태국어" },
    "Tagalog": { en: "Tagalog", "zh-TW": "他加祿語", "zh-CN": "他加禄语", ko: "타갈로그어" },
    "Burmese": { en: "Burmese", "zh-TW": "緬甸語", "zh-CN": "缅甸语", ko: "미얀마어" },
    "Myanmar": { en: "Burmese", "zh-TW": "緬甸語", "zh-CN": "缅甸语", ko: "미얀마어" },
    "Nepali": { en: "Nepali", "zh-TW": "尼泊爾語", "zh-CN": "尼泊尔语", ko: "네팔어" }
  };

  function trStation(jaName, enFallback) {
    if (!jaName) return enFallback || "";
    var l = lang;
    var ef = enFallback || STATION_EN_MAP[jaName] || "";
    if (l === "ja") return jaName;
    if (DICT && DICT.stations) {
      if (DICT.stations[jaName]) return decode4(DICT.stations[jaName], jaName, l, ef);
      // Try stripping parenthetical suffixes like 明治神宮前〈原宿〉
      var stripped = jaName.replace(/[〈(（][^〉)）]*[〉)）]/g, "").trim();
      if (stripped && DICT.stations[stripped]) return decode4(DICT.stations[stripped], jaName, l, ef);
    }
    if (l !== "en" && /ターミナル$/.test(jaName)) {
      var base = jaName.replace(/ターミナル$/, "");
      var term = { "zh-TW": "航廈", "zh-CN": "航站楼", ko: "터미널" }[l];
      if (term) return trStation(base) + term;
    }
    return (l === "en" && ef) ? ef : jaName;
  }

  function trLine(jaLine, odptId, opId) {
    if (!jaLine) return "";
    var l = lang;
    if (l === "ja") return jaLine;
    if (DICT && DICT.railways) {
      if (odptId && DICT.railwaysById && DICT.railwaysById[odptId]) {
        var rk = DICT.railwaysById[odptId];
        if (DICT.railways[rk]) return decode4(DICT.railways[rk], jaLine, l);
      }
      if (opId && DICT.railways[opId + ":" + jaLine]) {
        return decode4(DICT.railways[opId + ":" + jaLine], jaLine, l);
      }
      if (DICT.railways[jaLine]) {
        return decode4(DICT.railways[jaLine], jaLine, l);
      }
      // Fallback: strip leading operator prefix if present
      var shortLn = jaLine.replace(/^(JR|東京メトロ|都営|東急|小田急|京王|西武|東武|京成|京急|相鉄)/, "");
      if (shortLn && DICT.railways[shortLn]) return decode4(DICT.railways[shortLn], jaLine, l);
    }
    return jaLine;
  }

  function trTrainType(jaType) {
    if (!jaType) return "";
    var l = lang;
    if (l === "ja") return jaType;
    var TYPE_OVERRIDE = {
      "アクセス特急": { en: "Access Express", "zh-TW": "機場特急", "zh-CN": "机场特急", ko: "액세스특급" },
      "スカイライナー": { en: "Skyliner", "zh-TW": "Skyliner", "zh-CN": "Skyliner", ko: "스카이라이너" }
    };
    if (TYPE_OVERRIDE[jaType]) return TYPE_OVERRIDE[jaType][l] || jaType;
    if (DICT && DICT.trainTypes && DICT.trainTypes[jaType]) {
      return decode4(DICT.trainTypes[jaType], jaType, l);
    }
    // Common fallbacks if not yet loaded or special named trains
    var FALLBACK_TYPES = {
      "各停": { en: "Local", "zh-TW": "各站停車", "zh-CN": "各站停车", ko: "각역정차" },
      "各駅停車": { en: "Local", "zh-TW": "各站停車", "zh-CN": "各站停车", ko: "각역정차" },
      "普通": { en: "Local", "zh-TW": "普通", "zh-CN": "普通", ko: "보통" },
      "快速": { en: "Rapid", "zh-TW": "快速", "zh-CN": "快速", ko: "쾌속" },
      "急行": { en: "Express", "zh-TW": "急行", "zh-CN": "急行", ko: "급행" },
      "準急": { en: "Semi Express", "zh-TW": "準急", "zh-CN": "准急", ko: "준급" },
      "特急": { en: "Limited Express", "zh-TW": "特急", "zh-CN": "特急", ko: "특급" }
    };
    if (FALLBACK_TYPES[jaType]) return FALLBACK_TYPES[jaType][l] || jaType;
    return jaType;
  }

  function trDirection(jaDir, dirId) {
    if (!jaDir && !dirId) return "";
    var l = lang;
    if (l === "ja") return jaDir || (DICT && DICT.directionsById && DICT.directionsById[dirId]) || dirId || "";
    var key = jaDir;
    if ((!key || !(DICT && DICT.directions && DICT.directions[key])) && dirId && DICT && DICT.directionsById && DICT.directionsById[dirId]) {
      key = DICT.directionsById[dirId];
    }
    if (DICT && DICT.directions && key && DICT.directions[key]) {
      return decode4(DICT.directions[key], key, l);
    }
    // Dynamic "X方面" or "Xゆき" or "X・Y方面"
    var s = String(jaDir || "");
    var m = s.match(/^(.+?)(方面|ゆき)$/);
    if (m) {
      var parts = m[1].split("・").map(function (p) { return trStation(p.trim()); });
      var joined = l === "en" ? parts.join(" / ") : parts.join("・");
      if (l === "en") return "For " + joined;
      if (l === "zh-TW") return "往 " + joined;
      if (l === "zh-CN") return "往 " + joined;
      if (l === "ko") return joined + " 방면";
    }
    return s;
  }


  function trDest(jaDest, enFallback) {
    if (!jaDest) return "";
    var s = String(jaDest);
    var alias = {
      "羽田空港第２": "羽田空港第2ターミナル",
      "羽田空港第2": "羽田空港第2ターミナル",
      "羽田空港第２ターミナル": "羽田空港第2ターミナル",
      "羽田空港第１": "羽田空港第1ターミナル",
      "羽田空港第1": "羽田空港第1ターミナル",
      "羽田空港第１・第２": "羽田空港第１・第２ターミナル",
      "羽田空港第1・第2": "羽田空港第１・第２ターミナル"
    };
    if (alias[s]) s = alias[s];
    if (lang === "ja") return jaDest;
    if (/方面$|ゆき$|行き$/.test(s) || s.indexOf("・") >= 0) {
      var suffix = "";
      var core = s;
      var m = s.match(/^(.+?)(方面|ゆき|行き)$/);
      if (m) { core = m[1]; suffix = m[2]; }
      var parts = core.split("・").map(function (p) {
        var q = p.trim();
        if (alias[q]) q = alias[q];
        return trStation(q);
      });
      var joined = lang === "en" ? parts.join(" / ") : parts.join("・");
      if (!suffix) return joined;
      if (lang === "en") return "For " + joined;
      if (lang === "ko") return joined + " 방면";
      return "往 " + joined;
    }
    var tr = trStation(s, enFallback);
    return tr;
  }

  function trServiceLabel(label) {
    if (!label) return "";
    if (lang === "ja") return label;
    var map = {
      "運転見合わせ": { en: "Service suspended", "zh-TW": "暫停行駛", "zh-CN": "暂停运行", ko: "운행 중지" },
      "運休": { en: "Cancelled", "zh-TW": "停駛", "zh-CN": "停运", ko: "운휴" },
      "遅延": { en: "Delay", "zh-TW": "延誤", "zh-CN": "延误", ko: "지연" },
      "列車遅延": { en: "Train delay", "zh-TW": "列車延誤", "zh-CN": "列车延误", ko: "열차 지연" },
      "平常運転": { en: "Normal service", "zh-TW": "正常行駛", "zh-CN": "正常运行", ko: "정상 운행" },
      "運転再開": { en: "Service resumed", "zh-TW": "恢復行駛", "zh-CN": "恢复运行", ko: "운행 재개" },
      "運転状況": { en: "Service status", "zh-TW": "運行狀況", "zh-CN": "运行状况", ko: "운행 상황" },
      "運行情報": { en: "Service information", "zh-TW": "運行資訊", "zh-CN": "运行信息", ko: "운행 정보" },
      "運行情報あり": { en: "Service information", "zh-TW": "運行資訊", "zh-CN": "运行信息", ko: "운행 정보" },
      "遅延・運行情報": { en: "Delay / service information", "zh-TW": "延誤・運行資訊", "zh-CN": "延误・运行信息", ko: "지연·운행 정보" },
      "その他": { en: "Other", "zh-TW": "其他", "zh-CN": "其他", ko: "기타" },
      "一部列車に運休": { en: "Some trains cancelled", "zh-TW": "部分列車停駛", "zh-CN": "部分列车停运", ko: "일부 열차 운휴" }
    };
    if (map[label] && map[label][lang]) return map[label][lang];
    if (/見合わせ/.test(label)) return map["運転見合わせ"][lang];
    if (/運休/.test(label)) return map["運休"][lang];
    if (/遅延|遅れ/.test(label)) return map["遅延"][lang];
    if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(label)) return map["運行情報"][lang];
    return label;
  }


  var PLACE_GLOSS = {
    "ファミリーマート": { en: "FamilyMart", "zh-TW": "全家便利商店", "zh-CN": "全家便利店", ko: "패밀리마트" },
    "ローソン": { en: "Lawson", "zh-TW": "Lawson", "zh-CN": "Lawson", ko: "로손" },
    "セブンイレブン": { en: "7-Eleven", "zh-TW": "7-Eleven", "zh-CN": "7-Eleven", ko: "세븐일레븐" },
    "セブン-イレブン": { en: "7-Eleven", "zh-TW": "7-Eleven", "zh-CN": "7-Eleven", ko: "세븐일레븐" },
    "センター": { en: "Center", "zh-TW": "中心", "zh-CN": "中心", ko: "센터" },
    "ビル": { en: "Building", "zh-TW": "大樓", "zh-CN": "大楼", ko: "빌딩" },
    "パーク": { en: "Park", "zh-TW": "園區", "zh-CN": "园区", ko: "파크" },
    "ガーデン": { en: "Garden", "zh-TW": "花園", "zh-CN": "花园", ko: "가든" },
    "エアポート": { en: "Airport", "zh-TW": "機場", "zh-CN": "机场", ko: "공항" },
    "ステーション": { en: "Station", "zh-TW": "站", "zh-CN": "站", ko: "스테이션" },
    "ホテル": { en: "Hotel", "zh-TW": "飯店", "zh-CN": "酒店", ko: "호텔" },
    "マンション": { en: "Mansion", "zh-TW": "公寓", "zh-CN": "公寓", ko: "맨션" },
    "アパート": { en: "Apartment", "zh-TW": "公寓", "zh-CN": "公寓", ko: "아파트" },
    "ハイツ": { en: "Heights", "zh-TW": "ハイツ", "zh-CN": "ハイツ", ko: "하이츠" },
    "プラザ": { en: "Plaza", "zh-TW": "廣場", "zh-CN": "广场", ko: "플라자" },
    "モール": { en: "Mall", "zh-TW": "購物中心", "zh-CN": "购物中心", ko: "몰" },
    "イオンモール": { en: "AEON Mall", "zh-TW": "AEON購物中心", "zh-CN": "AEON购物中心", ko: "이온몰" },
    "株式会社": { en: "Co., Ltd.", "zh-TW": "股份有限公司", "zh-CN": "股份有限公司", ko: "주식회사" },
    "公益社団法人": { en: "Association", "zh-TW": "公益社團法人", "zh-CN": "公益社团法人", ko: "공익사단법인" },
    "クリニック": { en: "Clinic", "zh-TW": "診所", "zh-CN": "诊所", ko: "클리닉" },
    "病院": { en: "Hospital", "zh-TW": "醫院", "zh-CN": "医院", ko: "병원" },
    "公園": { en: "Park", "zh-TW": "公園", "zh-CN": "公园", ko: "공원" },
    "小学校": { en: "Elementary School", "zh-TW": "小學", "zh-CN": "小学", ko: "초등학교" },
    "駅前": { en: "Station Front", "zh-TW": "站前", "zh-CN": "站前", ko: "역 앞" },
    "駅": { en: "Station", "zh-TW": "站", "zh-CN": "站", ko: "역" },
    "入口": { en: "Entrance", "zh-TW": "入口", "zh-CN": "入口", ko: "입구" },
    "前": { en: "", "zh-TW": "前", "zh-CN": "前", ko: "앞" },
    "ムーバス": { en: "Mu Bus", "zh-TW": "Mu Bus", "zh-CN": "Mu Bus", ko: "무 버스" }
  };
  var JP2TW_PLACE = {"亜":"亞","悪":"惡","圧":"壓","囲":"圍","医":"醫","稲":"稻","隠":"隱","営":"營","栄":"榮","駅":"站","円":"圓","塩":"鹽","奥":"奧","応":"應","桜":"櫻","仮":"假","価":"價","画":"畫","会":"會","壊":"壞","拡":"擴","覚":"覺","学":"學","楽":"樂","観":"觀","関":"關","気":"氣","帰":"歸","旧":"舊","挙":"舉","区":"區","経":"經","軽":"輕","県":"縣","険":"險","験":"驗","広":"廣","号":"號","国":"國","黒":"黑","済":"濟","雑":"雜","参":"參","残":"殘","糸":"絲","歯":"齒","児":"兒","実":"實","写":"寫","収":"收","渋":"澀","縦":"縱","処":"處","将":"將","焼":"燒","証":"證","条":"條","状":"狀","畳":"疊","尽":"盡","図":"圖","酔":"醉","数":"數","瀬":"瀨","斉":"齊","静":"靜","声":"聲","専":"專","浅":"淺","戦":"戰","銭":"錢","潜":"潛","双":"雙","荘":"莊","装":"裝","総":"總","増":"增","蔵":"藏","属":"屬","続":"續","対":"對","体":"體","帯":"帶","滞":"滯","台":"臺","沢":"澤","担":"擔","単":"單","団":"團","断":"斷","弾":"彈","遅":"遲","昼":"晝","庁":"廳","聴":"聽","鉄":"鐵","点":"點","転":"轉","伝":"傳","灯":"燈","当":"當","稲":"稻","独":"獨","読":"讀","悩":"惱","脳":"腦","拝":"拜","廃":"廢","売":"賣","麦":"麥","発":"發","髪":"髮","抜":"拔","浜":"濱","払":"拂","仏":"佛","辺":"邊","変":"變","宝":"寶","豊":"豐","万":"萬","満":"滿","訳":"譯","薬":"藥","与":"與","様":"樣","来":"來","頼":"賴","乱":"亂","竜":"龍","両":"兩","涙":"淚","礼":"禮","霊":"靈","齢":"齡","暦":"曆","歴":"歷","恋":"戀","労":"勞","楼":"樓","録":"錄","湾":"灣","戸":"戶","権":"權","産":"產","竜":"龍","黄":"黃","内":"內","氷":"冰","争":"爭","乗":"乘","予":"預","価":"價"};
  function jpToTwPlace(s) {
    var out = "";
    for (var i = 0; i < s.length; i++) out += JP2TW_PLACE[s[i]] || s[i];
    return out;
  }
  var KANA_ROMA = {"あ":"a","い":"i","う":"u","え":"e","お":"o","か":"ka","き":"ki","く":"ku","け":"ke","こ":"ko","が":"ga","ぎ":"gi","ぐ":"gu","げ":"ge","ご":"go","さ":"sa","し":"shi","す":"su","せ":"se","そ":"so","ざ":"za","じ":"ji","ず":"zu","ぜ":"ze","ぞ":"zo","た":"ta","ち":"chi","つ":"tsu","て":"te","と":"to","だ":"da","ぢ":"ji","づ":"zu","で":"de","ど":"do","な":"na","に":"ni","ぬ":"nu","ね":"ne","の":"no","は":"ha","ひ":"hi","ふ":"fu","へ":"he","ほ":"ho","ば":"ba","び":"bi","ぶ":"bu","べ":"be","ぼ":"bo","ぱ":"pa","ぴ":"pi","ぷ":"pu","ぺ":"pe","ぽ":"po","ま":"ma","み":"mi","む":"mu","め":"me","も":"mo","や":"ya","ゆ":"yu","よ":"yo","ら":"ra","り":"ri","る":"ru","れ":"re","ろ":"ro","わ":"wa","を":"o","ん":"n","ぁ":"a","ぃ":"i","ぅ":"u","ぇ":"e","ぉ":"o","ゃ":"ya","ゅ":"yu","ょ":"yo","ゔ":"vu"};
  var KANA_DIG = {"きゃ":"kya","きゅ":"kyu","きょ":"kyo","しゃ":"sha","しゅ":"shu","しょ":"sho","ちゃ":"cha","ちゅ":"chu","ちょ":"cho","にゃ":"nya","にゅ":"nyu","にょ":"nyo","ひゃ":"hya","ひゅ":"hyu","ひょ":"hyo","みゃ":"mya","みゅ":"myu","みょ":"myo","りゃ":"rya","りゅ":"ryu","りょ":"ryo","ぎゃ":"gya","ぎゅ":"gyu","ぎょ":"gyo","じゃ":"ja","じゅ":"ju","じょ":"jo","びゃ":"bya","びゅ":"byu","びょ":"byo","ぴゃ":"pya","ぴゅ":"pyu","ぴょ":"pyo","ふぁ":"fa","ふぃ":"fi","ふぇ":"fe","ふぉ":"fo","てぃ":"ti","でぃ":"di","うぃ":"wi","うぇ":"we","うぉ":"wo"};
  function kataToHira(s) {
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var o = s.charCodeAt(i);
      out += (o >= 0x30A1 && o <= 0x30F6) ? String.fromCharCode(o - 0x60) : s[i];
    }
    return out;
  }
  function kanaRomaji(s) {
    s = kataToHira(s);
    var out = "", i = 0;
    while (i < s.length) {
      if (s[i] === "っ") { i++; continue; }
      if (s[i] === "ー") { i++; continue; }
      var two = s.substr(i, 2);
      if (KANA_DIG[two]) { out += KANA_DIG[two]; i += 2; continue; }
      out += KANA_ROMA[s[i]] || "";
      i++;
    }
    return out;
  }
  function kanaHangul(s) {
    var r = kanaRomaji(s);
    // rough latin to hangul is hard; use syllable map from romaji pieces is unreliable.
    // Map hiragana directly.
    var H = {"あ":"아","い":"이","う":"우","え":"에","お":"오","か":"가","き":"기","く":"구","け":"게","こ":"고","が":"가","ぎ":"기","ぐ":"구","げ":"게","ご":"고","さ":"사","し":"시","す":"스","せ":"세","そ":"소","ざ":"자","じ":"지","ず":"즈","ぜ":"제","ぞ":"조","た":"다","ち":"지","つ":"쓰","て":"데","と":"도","だ":"다","で":"데","ど":"도","な":"나","に":"니","ぬ":"누","ね":"네","の":"노","は":"하","ひ":"히","ふ":"후","へ":"헤","ほ":"호","ば":"바","び":"비","ぶ":"부","べ":"베","ぼ":"보","ぱ":"파","ぴ":"피","ぷ":"푸","ぺ":"페","ぽ":"포","ま":"마","み":"미","む":"무","め":"메","も":"모","や":"야","ゆ":"유","よ":"요","ら":"라","り":"리","る":"루","れ":"레","ろ":"로","わ":"와","を":"오","ん":"ㄴ"};
    var D = {"きゃ":"갸","きゅ":"규","きょ":"교","しゃ":"샤","しゅ":"슈","しょ":"쇼","ちゃ":"자","ちゅ":"주","ちょ":"조","じゃ":"자","じゅ":"주","じょ":"조","にゃ":"냐","にゅ":"뉴","にょ":"뇨","りゃ":"랴","りゅ":"류","りょ":"료","ひゃ":"햐","ひゅ":"휴","ひょ":"효"};
    s = kataToHira(s);
    var out = "", i = 0;
    while (i < s.length) {
      if (s[i] === "っ" || s[i] === "ー") { i++; continue; }
      var two = s.substr(i, 2);
      if (D[two]) { out += D[two]; i += 2; continue; }
      out += H[s[i]] || "";
      i++;
    }
    return out.replace(/ㄴ/g, "ン").replace(/ン/g, "ㄴ");
  }
  function trPlaceName(ja, en) {
    if (!ja) return en || "";
    if (lang === "ja") return ja;
    var s = String(ja);
    var prefix = "";
    var m = s.match(/^([A-Za-z]?\d*[A-Za-z]?-?\d+)\.(.+)$/);
    if (m) { prefix = m[1] + " "; s = m[2]; }
    var keys = Object.keys(PLACE_GLOSS).sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < keys.length; i++) {
      if (s.indexOf(keys[i]) >= 0) {
        var v = PLACE_GLOSS[keys[i]][lang];
        if (v != null && v.indexOf("ハイツ") < 0) s = s.split(keys[i]).join(lang === "en" || lang === "ko" ? " " + v + " " : v);
      }
    }
    if (lang === "en" && en && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(s)) return (prefix + s).replace(/\s+/g, " ").trim();
    if (lang === "en" && en && /[\u3040-\u30ff\u4e00-\u9fff]/.test(ja) && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(en)) {
      // prefer provided English if remaining Japanese
      if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(s)) return prefix + en;
    }
    s = s.replace(/([\u3400-\u9fff])[のノヶケ]([\u3400-\u9fff])/g, lang === "en" ? "$1 $2" : (lang === "ko" ? "$1$2" : "$1之$2"));
    if (lang === "zh-TW" || lang === "zh-CN") {
      s = jpToTwPlace(s);
      s = s.replace(/[\u3040-\u30ffー]+/g, function (k) {
        var r = kanaRomaji(k);
        return r ? r.charAt(0).toUpperCase() + r.slice(1) : "";
      });
      if (lang === "zh-CN") {
        // light simplified conversions for common chars already handled by jp map? use a few
        s = s.replace(/區/g, "区").replace(/縣/g, "县").replace(/國/g, "国").replace(/學/g, "学").replace(/廣/g, "广").replace(/澤/g, "泽").replace(/澀/g, "涩").replace(/濱/g, "滨").replace(/驛/g, "站").replace(/站/g, "站").replace(/內/g, "内").replace(/臺/g, "台").replace(/萬/g, "万").replace(/與/g, "与").replace(/龍/g, "龙").replace(/櫻/g, "樱").replace(/藝/g, "艺").replace(/鐵/g, "铁").replace(/會/g, "会").replace(/體/g, "体");
      }
    } else if (lang === "en") {
      if (DICT && DICT.stations && DICT.stations[s]) s = trStation(s, en);
      s = s.replace(/[\u3040-\u30ff\u3400-\u9fffー]+/g, function (k) {
        var st = trStation(k, "");
        if (st && st !== k && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(st)) return " " + st + " ";
        var r = kanaRomaji(k);
        if (r && !/[\u3400-\u9fff]/.test(k)) return " " + r.charAt(0).toUpperCase() + r.slice(1) + " ";
        // kanji without reading: drop Japanese script by using station dict pieces or empty romanization fallback
        return " " + (r ? r.charAt(0).toUpperCase() + r.slice(1) : "") + " ";
      });
    } else if (lang === "ko") {
      s = s.replace(/[\u3040-\u30ff\u3400-\u9fffー]+/g, function (k) {
        var st = trStation(k, "");
        if (st && st !== k && /[\uac00-\ud7af]/.test(st)) return st;
        var r = kanaHangul(k);
        if (r && !/[\u3400-\u9fff]/.test(k)) return r;
        return r || "";
      });
    }
    s = (prefix + s).replace(/\s+/g, " ").trim();
    if (lang !== "ja" && /[\u3040-\u30ff]/.test(s)) s = s.replace(/[\u3040-\u30ffー]/g, "");
    if ((lang === "en" || lang === "ko") && /[\u3400-\u9fff]/.test(s)) s = s.replace(/[\u3400-\u9fff]/g, "");
    return s || (lang === "en" && en ? en : ja);
  }

  function trFlightStatus(statusId) {
    if (!statusId) return "";
    var id = String(statusId).replace(/^odpt.FlightStatus:/, "");
    if (DICT && DICT.flightStatuses && DICT.flightStatuses[id]) {
      return decode5(DICT.flightStatuses[id], id, lang);
    }
    return id;
  }

  function trAirline(jaOrCode) {
    if (!jaOrCode) return "";
    var raw = String(jaOrCode).replace(/^odpt.Operator:/, "").trim();
    var jaKey = raw;
    if (AIRLINE_BY_CODE[raw.toUpperCase()]) jaKey = AIRLINE_BY_CODE[raw.toUpperCase()];
    else if (AIRLINE_ALIASES[raw.toUpperCase()]) jaKey = AIRLINE_ALIASES[raw.toUpperCase()];
    if (DICT && DICT.operators && DICT.operators[jaKey]) {
      return decode4(DICT.operators[jaKey], jaKey, lang);
    }
    return raw;
  }

  function trAirport(iataOrJa) {
    if (!iataOrJa) return "";
    var code = String(iataOrJa).replace(/^odpt.Airport:/, "").trim();
    if (AIRPORTS && AIRPORTS[code]) {
      var a = AIRPORTS[code];
      return a[lang] || a.en || a.ja || code;
    }
    return code;
  }

  function trPref(jaPref) {
    if (!jaPref) return "";
    if (lang === "ja") return jaPref;
    return (PREFS[jaPref] && PREFS[jaPref][lang]) || jaPref;
  }

  function trOperator(jaOp) {
    if (!jaOp) return "";
    var clean = String(jaOp).replace(/（.*）/, "").trim();
    if (lang === "ja") return clean;
    if (OPERATORS[clean] && OPERATORS[clean][lang]) return OPERATORS[clean][lang];
    return clean;
  }

  function trTicService(svcStr) {
    if (!svcStr) return "";
    if (lang === "ja") return svcStr;
    var sep = lang === "en" ? ", " : "・";
    var rawTokens = String(svcStr).split(/[、,／/・]/);
    var out = [];
    var seen = {};
    rawTokens.forEach(function (raw) {
      var tok = raw.replace(/^その他:s*/, "").trim();
      if (!tok || /^not here/i.test(tok) || /^None/i.test(tok) || tok === "N" || tok === "A") return;
      var translated = "";
      if (TIC_SVC[tok]) {
        translated = TIC_SVC[tok][lang] || tok;
      } else if (/videophone interpreting/i.test(tok)) {
        translated = { en: "Video interpreting", "zh-TW": "視訊口譯服務", "zh-CN": "视频口译服务", ko: "화상 통역 지원" }[lang];
      } else {
        // Match language words + optional (常勤 / パートタイム)
        var found = [];
        Object.keys(LANG_WORDS).forEach(function (kw) {
          if (tok.indexOf(kw) >= 0) {
            var lw = LANG_WORDS[kw][lang];
            if (lw && found.indexOf(lw) < 0) found.push(lw);
          }
        });
        if (found.length) {
          translated = found.join(sep);
        }
      }
      if (translated && !seen[translated]) {
        seen[translated] = true;
        out.push(translated);
      }
    });
    return out.join(sep);
  }

  function trLockerItem(jaText, enText) {
    if (lang === "ja") return jaText || enText || "";
    if (lang === "en") return enText || jaText || "";
    var entry = LOCKER_I18N[jaText];
    if (entry && entry[lang]) return entry[lang];
    return enText || jaText || "";
  }

  function loadDictionaries() {
    Promise.all([
      fetch("data/mt3d-i18n.json?v=20261225p").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
      fetch("data/airports-5lang.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    ]).then(function (res) {
      if (res[0]) {
        DICT = res[0];
        if (DICT.operators) {
          Object.keys(DICT.operators).forEach(function (ja) {
            var arr = DICT.operators[ja];
            if (arr && arr[4]) AIRLINE_BY_CODE[String(arr[4]).toUpperCase()] = ja;
          });
        }
      }
      if (res[1] && res[1].airports) {
        AIRPORTS = res[1].airports;
      }
      window.dispatchEvent(new CustomEvent("dkt-dict-ready"));
    });
  }

  window.DKT_TR = {
    getLang: function () { return lang; },
    setLang: function (l) {
      if (["ja", "en", "zh-TW", "zh-CN", "ko"].indexOf(l) >= 0) lang = l;
    },
    isReady: function () { return !!(DICT && AIRPORTS); },
    stationDict: function () { return DICT && DICT.stations ? DICT.stations : null; },
    registerIndexStations: registerIndexStations,
    trStation: trStation,
    trLine: trLine,
    trTrainType: trTrainType,
    trDirection: trDirection,
    trDest: trDest,
    trPlaceName: trPlaceName,
    trServiceLabel: trServiceLabel,
    trFlightStatus: trFlightStatus,
    trAirline: trAirline,
    trAirport: trAirport,
    trPref: trPref,
    trOperator: trOperator,
    trTicService: trTicService,
    trLockerItem: trLockerItem
  };

  loadDictionaries();
})();
