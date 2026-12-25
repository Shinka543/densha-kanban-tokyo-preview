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
    var rawTokens = String(svcStr).split(/[、,／/]/);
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
      fetch("data/mt3d-i18n.json?v=20261225j").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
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
