"use strict";
// Live Last-Mile Module: Toei Bus (■ square dots + mini bus-stop icons),
// docomo & HELLO CYCLING GBFS (bicycle icon + clusters + nearest-5),
// Mini Station icons (zoom >= 12.8), and verified Kanto GTFS-Flex static info.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var TOEI_BUS_URL = "https://api-public.odpt.org/api/v4/odpt:Bus?odpt:operator=odpt.Operator:Toei";
  var BUS_TT_PROXY = "https://odpt-challenge-proxy.shinka543-odpt.workers.dev/api/bus-timetable"; // T-57
  var KANTO_BUS_PROXY = "https://odpt-challenge-proxy.shinka543-odpt.workers.dev/api/kanto-bus"; // T-69
  var GBFS_DOCOMO_INFO = "https://api-public.odpt.org/api/v4/gbfs/docomo-cycle/station_information.json";
  var GBFS_DOCOMO_STAT = "https://api-public.odpt.org/api/v4/gbfs/docomo-cycle/station_status.json";
  var GBFS_HELLO_INFO = "https://api-public.odpt.org/api/v4/gbfs/hellocycling/station_information.json";
  var GBFS_HELLO_STAT = "https://api-public.odpt.org/api/v4/gbfs/hellocycling/station_status.json";

  var LM_I18N = {
    ja: {
      btnBus: "バス", btnBike: "自転車",
      busTitle: "都営バス リアルタイム位置",
      busRoute: "系統", busNumber: "車両", busFrom: "現在付近", busTerm: "行先",
      busSrc: "出典：ODPT 公開API（都営バス）",
      busTtTitle: "都営バス 時刻表", busTtNext: "次のバス", busTtIn: "あと{m}分", busTtNone: "本日の残りのバスはありません。", busTtFail: "⚠ 時刻表を取得できませんでした。", busTtLoading: "時刻表を取得中…", kantoTtTitle: "関東バス 時刻表", kantoSrc: "出典：ODPT 関東バス GTFS",
      busCardTitle: "周辺路線バス（都営バス LIVE）",
      busCardTag: "都営バス LIVE",
      busCardNote: "※都営バスはリアルタイム取得中。西武・京王バス等は別途 api.odpt.org キーが必要です。",
      busNearCount: "都営バス運行中：{n}台（東京都心部全体・この駅の800m以内にバス停 {s}ヶ所）", busNearNone: "都営バス運行中：{n}台（東京都心部全体・基準駅の800m以内に都営バス停なし）",
      busNearEmpty: "現在地付近（800m以内）に都営バス停が見つかりません（23区中心部で稼働）。",
      busShowMap: "🗺 地図で■表示", busHideMap: "🗺 地図表示中",
      busLoading: "都営バス位置データを取得中…",
      bikeCardTitle: "シェアサイクル（docomo / HELLO CYCLING）",
      bikeCardTag: "GBFS LIVE",
      bikeNearHead: "最寄りポート5件（基準：{ref}）",
      bikeAvail: "貸出 {b}台・返却 {d}枠",
      bikeOpenApp: "予約・詳細 ↗",
      bikeShowMap: "🚲 地図で表示", bikeHideMap: "🚲 地図表示中",
      bikeLoading: "GBFS リアルタイムポートを取得中…",
      bikeErr: "シェアサイクル情報の取得に失敗しました。",
      bikePopupBikes: "貸出可能", bikePopupDocks: "返却可能",
      bikeSrc: "出典：ODPT GBFS（docomo / HELLO CYCLING）",
      flexCardTitle: "デマンド交通（関東郊外 GTFS-Flex）",
      flexCardTag: "静的データ確認済",
      flexCardNote: "※リアルタイム運行ではなく、ODPT Challenge 掲載の関東郊外向け静的GTFS-Flexデータです。",
      flexMizuho: "瑞穂町「チョイソコみずほまち」— 125停留所（東京都西多摩郡）",
      flexKawagoe: "川越市「かわまる」— 374停留所（埼玉県川越市）",
      distApprox: "約{d}", walkMin: "徒歩約{m}分",
      busStopLabel: "都営バス停", goBtn: "🚶 ここまでいく",
      refGps: "現在地", refOrigin: "出発駅", refCenter: "地図中心"
    },
    en: {
      btnBus: "Bus", btnBike: "Bikes",
      busTitle: "Toei Bus Live Position",
      busRoute: "Route", busNumber: "Bus", busFrom: "Near stop", busTerm: "To",
      busSrc: "Source: ODPT Public API (Toei Bus)",
      busTtTitle: "Toei Bus Timetable", busTtNext: "Next buses", busTtIn: "in {m} min", busTtNone: "No more buses today.", busTtFail: "⚠ Could not load the timetable.", busTtLoading: "Loading timetable…", kantoTtTitle: "Kanto Bus Timetable", kantoSrc: "Source: ODPT Kanto Bus GTFS",
      busCardTitle: "Local Buses (Toei Bus LIVE)",
      busCardTag: "Toei Bus LIVE",
      busCardNote: "* Toei Bus is live. Seibu / Keio buses require an additional api.odpt.org key.",
      busNearCount: "Toei buses running citywide (central Tokyo): {n} ({s} Toei bus stops within 800m of this station)", busNearNone: "Toei buses running citywide (central Tokyo): {n} (no Toei bus stops within 800m of the reference station)",
      busNearEmpty: "No Toei Bus stops within 800m (operates mainly in central Tokyo 23 wards).",
      busShowMap: "🗺 Show ■ on Map", busHideMap: "🗺 Showing on Map",
      busLoading: "Loading live Toei Bus positions…",
      bikeCardTitle: "Bike Share (docomo / HELLO CYCLING)",
      bikeCardTag: "GBFS LIVE",
      bikeNearHead: "5 nearest ports (from {ref})",
      bikeAvail: "{b} bikes · {d} docks",
      bikeOpenApp: "Open port ↗",
      bikeShowMap: "🚲 Show on Map", bikeHideMap: "🚲 Showing on Map",
      bikeLoading: "Loading live GBFS bike ports…",
      bikeErr: "Failed to load bike-share data.",
      bikePopupBikes: "Bikes available", bikePopupDocks: "Docks available",
      bikeSrc: "Source: ODPT GBFS (docomo / HELLO CYCLING)",
      flexCardTitle: "On-Demand Transit (Suburban Kanto GTFS-Flex)",
      flexCardTag: "Static Verified",
      flexCardNote: "* Static suburban GTFS-Flex datasets from ODPT Challenge (not live telemetry).",
      flexMizuho: "Mizuho Town 'Choisoko Mizuhomachi' — 125 stops (Western Tokyo)",
      flexKawagoe: "Kawagoe City 'Kawamaru' — 374 stops (Saitama)",
      distApprox: "~{d}", walkMin: "~{m} min walk",
      busStopLabel: "Toei Bus Stop", goBtn: "🚶 Go here",
      refGps: "your location", refOrigin: "origin station", refCenter: "map center"
    },
    "zh-TW": {
      btnBus: "公車", btnBike: "單車",
      busTitle: "都營公車即時位置",
      busRoute: "路線", busNumber: "車號", busFrom: "目前附近", busTerm: "開往",
      busSrc: "資料來源：ODPT 公開 API（都營公車）",
      busTtTitle: "都營公車時刻表", busTtNext: "接下來的班次", busTtIn: "約{m}分後", busTtNone: "今天已無班次。", busTtFail: "⚠ 時刻表取得失敗。", busTtLoading: "正在取得時刻表…", kantoTtTitle: "關東巴士時刻表", kantoSrc: "資料來源：ODPT 關東巴士 GTFS",
      busCardTitle: "周邊路線公車（都營公車 LIVE）",
      busCardTag: "都營公車 LIVE",
      busCardNote: "※都營公車為即時連線資料；西武・京王等公車需另行申請 api.odpt.org 金鑰。",
      busNearCount: "東京都心全區運行中：{n} 輛（此站 800m 內有 {s} 處都營公車站）", busNearNone: "東京都心全區運行中：{n} 輛（目前基準站 800m 內無都營公車站）",
      busNearEmpty: "目前基準點 800m 內無都營公車站（主要行駛東京都23區）。",
      busShowMap: "🗺 在地圖顯示■", busHideMap: "🗺 地圖顯示中",
      busLoading: "正在取得都營公車即時位置…",
      bikeCardTitle: "共享單車（docomo / HELLO CYCLING）",
      bikeCardTag: "GBFS LIVE",
      bikeNearHead: "最近 5 處租借站（基準：{ref}）",
      bikeAvail: "可借 {b} 輛・可還 {d} 位",
      bikeOpenApp: "預約／詳情 ↗",
      bikeShowMap: "🚲 在地圖顯示", bikeHideMap: "🚲 地圖顯示中",
      bikeLoading: "正在取得 GBFS 即時單車租借站…",
      bikeErr: "無法取得共享單車資料。",
      bikePopupBikes: "可借車輛", bikePopupDocks: "可還空位",
      bikeSrc: "資料來源：ODPT GBFS（docomo / HELLO CYCLING）",
      flexCardTitle: "預約制接駁交通（關東郊區 GTFS-Flex）",
      flexCardTag: "靜態資料已驗證",
      flexCardNote: "※此為 ODPT Challenge 收錄之關東郊區靜態 GTFS-Flex 資料，非即時動態。",
      flexMizuho: "瑞穗町「Choisoko Mizuhomachi」— 125 站（東京都西多摩郡）",
      flexKawagoe: "川越市「Kawamaru」— 374 站（埼玉縣川越市）",
      distApprox: "約{d}", walkMin: "步行約{m}分",
      busStopLabel: "都營公車站", goBtn: "🚶 去這裡",
      refGps: "目前位置", refOrigin: "出發站", refCenter: "地圖中心"
    },
    "zh-CN": {
      btnBus: "公交", btnBike: "单车",
      busTitle: "都营公交实时位置",
      busRoute: "线路", busNumber: "车号", busFrom: "当前附近", busTerm: "开往",
      busSrc: "数据来源：ODPT 公开 API（都营公交）",
      busTtTitle: "都营公交时刻表", busTtNext: "接下来的班次", busTtIn: "约{m}分钟后", busTtNone: "今天已无班次。", busTtFail: "⚠ 时刻表获取失败。", busTtLoading: "正在获取时刻表…", kantoTtTitle: "关东巴士时刻表", kantoSrc: "数据来源：ODPT 关东巴士 GTFS",
      busCardTitle: "周边线路公交（都营公交 LIVE）",
      busCardTag: "都营公交 LIVE",
      busCardNote: "※都营公交为实时连接数据；西武・京王等公交需另行申请 api.odpt.org 密钥。",
      busNearCount: "东京都心全区运行中：{n} 辆（此站 800m 内有 {s} 处都营公交站）", busNearNone: "东京都心全区运行中：{n} 辆（当前基准站 800m 内无都营公交站）",
      busNearEmpty: "当前基准点 800m 内无都营公交站（主要行驶东京都23区）。",
      busShowMap: "🗺 在地图显示■", busHideMap: "🗺 地图显示中",
      busLoading: "正在获取都营公交实时位置…",
      bikeCardTitle: "共享单车（docomo / HELLO CYCLING）",
      bikeCardTag: "GBFS LIVE",
      bikeNearHead: "最近 5 处租借点（基准：{ref}）",
      bikeAvail: "可借 {b} 辆・可还 {d} 位",
      bikeOpenApp: "预约／详情 ↗",
      bikeShowMap: "🚲 在地图显示", bikeHideMap: "🚲 地图显示中",
      bikeLoading: "正在获取 GBFS 实时单车站点…",
      bikeErr: "无法获取共享单车数据。",
      bikePopupBikes: "可借车辆", bikePopupDocks: "可还空位",
      bikeSrc: "数据来源：ODPT GBFS（docomo / HELLO CYCLING）",
      flexCardTitle: "预约制接驳交通（关东郊区 GTFS-Flex）",
      flexCardTag: "静态数据已验证",
      flexCardNote: "※此为 ODPT Challenge 收录的关东郊区静态 GTFS-Flex 数据，非实时动态。",
      flexMizuho: "瑞穗町「Choisoko Mizuhomachi」— 125 站（东京都西多摩郡）",
      flexKawagoe: "川越市「Kawamaru」— 374 站（埼玉县川越市）",
      distApprox: "约{d}", walkMin: "步行约{m}分",
      busStopLabel: "都营公交站", goBtn: "🚶 去这里",
      refGps: "当前位置", refOrigin: "出发站", refCenter: "地图中心"
    },
    ko: {
      btnBus: "버스", btnBike: "자전거",
      busTitle: "도에이 버스 실시간 위치",
      busRoute: "노선", busNumber: "차량", busFrom: "현재 부근", busTerm: "방면",
      busSrc: "출처: ODPT 공개 API (도에이 버스)",
      busTtTitle: "도에이 버스 시간표", busTtNext: "다음 버스", busTtIn: "{m}분 후", busTtNone: "오늘 남은 버스가 없습니다.", busTtFail: "⚠ 시간표를 불러오지 못했습니다.", busTtLoading: "시간표를 불러오는 중…", kantoTtTitle: "간토 버스 시간표", kantoSrc: "출처: ODPT 간토 버스 GTFS",
      busCardTitle: "주변 시내버스 (도에이 버스 LIVE)",
      busCardTag: "도에이 버스 LIVE",
      busCardNote: "※ 도에이 버스는 실시간 연동 중입니다. 세이부·게이오 버스는 별도의 api.odpt.org 키가 필요합니다.",
      busNearCount: "도쿄 도심 전역 운행 중: {n}대 (이 역 800m 이내 도에이 버스 정류장 {s}곳)", busNearNone: "도쿄 도심 전역 운행 중: {n}대 (현재 기준 역 800m 이내에 도에이 버스 정류장 없음)",
      busNearEmpty: "기준 지점 800m 이내에 도에이 버스 정류장이 없습니다(도쿄 23구 중심 운행).",
      busShowMap: "🗺 지도에 ■ 표시", busHideMap: "🗺 지도 표시 중",
      busLoading: "도에이 버스 실시간 위치를 불러오는 중…",
      bikeCardTitle: "공유 자전거 (docomo / HELLO CYCLING)",
      bikeCardTag: "GBFS LIVE",
      bikeNearHead: "가장 가까운 대여소 5곳 (기준: {ref})",
      bikeAvail: "대여 {b}대 · 반납 {d}대",
      bikeOpenApp: "예약·상세 ↗",
      bikeShowMap: "🚲 지도에 표시", bikeHideMap: "🚲 지도 표시 중",
      bikeLoading: "GBFS 실시간 자전거 대여소를 불러오는 중…",
      bikeErr: "공유 자전거 정보를 불러오지 못했습니다.",
      bikePopupBikes: "대여 가능", bikePopupDocks: "반납 가능",
      bikeSrc: "출처: ODPT GBFS (docomo / HELLO CYCLING)",
      flexCardTitle: "수요응답형 교통 (간토 교외 GTFS-Flex)",
      flexCardTag: "정적 데이터 확인",
      flexCardNote: "※ 실시간 위치가 아닌 ODPT Challenge 등록 간토 교외 정적 GTFS-Flex 데이터입니다.",
      flexMizuho: "미즈호마치 '초이소코 미즈호마치' — 125개 정류장 (도쿄 니시타마군)",
      flexKawagoe: "가와고에시 '가와마루' — 374개 정류장 (사이타마현 가와고에시)",
      distApprox: "약 {d}", walkMin: "도보 약 {m}분",
      busStopLabel: "도에이 버스 정류장", goBtn: "🚶 여기로 가기",
      refGps: "현재 위치", refOrigin: "출발역", refCenter: "지도 중심"
    }
  };

  function getLang() {
    // T-70: do not depend solely on DKT_TR (dictionary file) — if it fails
    // to load, bus/bike labels used to stay Japanese in every language.
    var l = (window.DKT_TR && window.DKT_TR.getLang) ? window.DKT_TR.getLang() : "";
    if (!LM_I18N[l]) l = document.documentElement.lang || "";
    if (!LM_I18N[l]) { try { l = localStorage.getItem("dkt_lang") || ""; } catch (e) {} }
    return LM_I18N[l] ? l : "ja";
  }

  function lt(key, params) {
    var l = getLang();
    var dict = LM_I18N[l] || LM_I18N.ja;
    var s = (dict && dict[key]) || LM_I18N.ja[key] || key;
    if (params) {
      Object.keys(params).forEach(function (k) {
        s = s.split("{" + k + "}").join(String(params[k]));
      });
    }
    return s;
  }

  function escHtml(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function hav(lat1, lng1, lat2, lng2) {
    var R = 6371000, r = Math.PI / 180;
    var dLat = (lat2 - lat1) * r, dLng = (lng2 - lng1) * r;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function fmtDist(m) {
    var d = m >= 1000 ? (m / 1000).toFixed(1) + "km" : Math.round(m) + "m";
    return lt("distApprox", { d: d });
  }

  var mapRef = null;
  var refProvider = null;

  var busState = {
    on: false,
    stops: null,
    stopsArr: null,
    stopsPromise: null,
    buses: [],
    lastFetch: 0,
    timer: null,
    layersReady: false,
    popup: null,
    kantoStops: null,      // T-69 Kanto Bus stops [[id,name,lng,lat]]
    kantoPromise: null
  };

  var bikeState = {
    on: false,
    ports: null,
    lastFetch: 0,
    loading: null,
    layersReady: false,
    popup: null,
    error: false,      // T-62: last load produced no ports at all
    infoCache: {}      // T-62: station_information rarely changes; cache 30 min
  };

  // ---------- HiDPI Canvas Icons ----------
  // 1. Mini Station Icon (clean train/station badge for zoom >= 12.8)
  function createMiniStationIcon() {
    var s = 32, c = document.createElement("canvas");
    c.width = s; c.height = s;
    var ctx = c.getContext("2d");
    // Rounded dark-cyan badge
    ctx.beginPath();
    ctx.roundRect(4, 4, 24, 24, 6);
    ctx.fillStyle = "rgba(8, 22, 42, 0.92)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#38bdf8";
    ctx.stroke();
    // Minimal train front silhouette
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.roundRect(10, 8, 12, 12, 3);
    ctx.fill();
    ctx.fillStyle = "#082f49";
    ctx.fillRect(12, 10, 8, 4.5);
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(13, 17.5, 1.3, 0, Math.PI * 2);
    ctx.arc(19, 17.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
    // Rails
    ctx.strokeStyle = "#7dd3fc";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(12, 21); ctx.lineTo(10, 24.5);
    ctx.moveTo(20, 21); ctx.lineTo(22, 24.5);
    ctx.stroke();
    return ctx.getImageData(0, 0, s, s);
  }

  // 2. Live Toei Bus Square Dot (■) — crisp glowing amber/gold square per Hank's spec
  function createBusSquareIcon() {
    var s = 36, c = document.createElement("canvas");
    c.width = s; c.height = s;
    var ctx = c.getContext("2d");
    ctx.shadowColor = "rgba(251, 191, 36, 0.85)";
    ctx.shadowBlur = 7;
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(8, 8, 20, 20);
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = "#fef3c7";
    ctx.strokeRect(8, 8, 20, 20);
    // Crisp inner highlight square
    ctx.fillStyle = "#fffbeb";
    ctx.fillRect(14, 14, 8, 8);
    return ctx.getImageData(0, 0, s, s);
  }

  // 3. Mini Bus Stop Pole Icon (zoom >= 14.0)
  function createMiniBusStopIcon() {
    var s = 32, c = document.createElement("canvas");
    c.width = s; c.height = s;
    var ctx = c.getContext("2d");
    // Pole
    ctx.strokeStyle = "#fcd34d";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(16, 17); ctx.lineTo(16, 28);
    ctx.moveTo(11, 28); ctx.lineTo(21, 28);
    ctx.stroke();
    // Sign head circle
    ctx.beginPath();
    ctx.arc(16, 11, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#1c1917";
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = "#f59e0b";
    ctx.stroke();
    // Tiny bus square inside sign
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(12, 8, 8, 6);
    ctx.fillStyle = "#b45309";
    ctx.fillRect(13.2, 9.2, 5.6, 2.5);
    return ctx.getImageData(0, 0, s, s);
  }

  // 4. Crisp Bicycle Icon (green badge for docomo, orange badge for HELLO CYCLING)
  function createBicycleIcon(kind) {
    var s = 56, c = document.createElement("canvas");
    c.width = s; c.height = s;
    var ctx = c.getContext("2d");
    var isHello = kind === "hello";
    // Badge circle
    ctx.beginPath();
    ctx.arc(28, 28, 24, 0, Math.PI * 2);
    ctx.fillStyle = isHello ? "#3b1d06" : "#052e16";
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = isHello ? "#fb923c" : "#4ade80";
    ctx.stroke();
    // Draw clean bicycle silhouette
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Left & right wheels
    ctx.beginPath();
    ctx.arc(18, 34, 6.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(38, 34, 6.2, 0, Math.PI * 2);
    ctx.stroke();
    // Frame
    ctx.beginPath();
    ctx.moveTo(18, 34); ctx.lineTo(26, 34); ctx.lineTo(33, 23); ctx.lineTo(23, 23); ctx.closePath();
    ctx.moveTo(26, 34); ctx.lineTo(22, 20);
    ctx.moveTo(19, 20); ctx.lineTo(25, 20); // saddle
    ctx.moveTo(38, 34); ctx.lineTo(33, 20); ctx.lineTo(37, 19); // fork & handlebar
    ctx.stroke();
    return ctx.getImageData(0, 0, s, s);
  }

  // ---------- Mini Station Icons + localized names on ALL drawn-line stations (T-47) ----------
  // Root causes fixed: (1) station-bg only held major-operator stations inside a central bbox,
  // so ~1,200 station names on drawn lines (e.g. 大宮, 立川, 千葉) had no icon/name source;
  // (2) station-mini-labels sits above station-mini-icons and, with icon-allow-overlap:false,
  // the label's collision box removed the icon underneath it (e.g. 赤羽 showed a name but no icon).
  var stationLabelState = { base: null, lang: null, routeKey: "" };
  function stationSourceId(map) {
    return map.getSource("station-all-src") ? "station-all-src" : "station-bg";
  }
  function setupMiniStationIcons(map) {
    if (!map || !map.getSource("station-bg")) return;
    if (!map.hasImage("mini-station-icon")) {
      map.addImage("mini-station-icon", createMiniStationIcon(), { pixelRatio: 2 });
    }
    if (!map.getSource("station-labels-src")) {
      map.addSource("station-labels-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    }
    if (!map.getLayer("station-mini-icons")) {
      map.addLayer({
        id: "station-mini-icons",
        type: "symbol",
        source: "station-labels-src",
        minzoom: 11.5,
        layout: {
          "icon-image": "mini-station-icon",
          "icon-size": ["interpolate", ["linear"], ["zoom"], 11.5, 0.6, 12.8, 0.72, 15, 0.96],
          "icon-allow-overlap": true,
          "icon-ignore-placement": true,
          "icon-padding": 1,
          "symbol-sort-key": ["-", ["+", ["get", "lines"], ["*", 1000, ["get", "route"]]]]
        },
        paint: {
          "icon-opacity": ["interpolate", ["linear"], ["zoom"], 11.5, 0.7, 14, 0.95]
        }
      });
    }
  }

  function currentStationLang() { return getLang(); }
  function havM(a, b) {
    var R = 6371000, dLat = (b[1] - a[1]) * Math.PI / 180, dLng = (b[0] - a[0]) * Math.PI / 180;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a[1] * Math.PI / 180) * Math.cos(b[1] * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  // One point per station name, merging platforms of the same name within ~40 m... hubs whose
  // platforms are further apart (different operators) still merge up to 350 m so a hub gets ONE icon.
  function buildStationLabelBase(map) {
    var src = map.getSource(stationSourceId(map));
    var data = src && (src._data || src._options && src._options.data);
    if (!data || typeof data === "string" || !data.features || !data.features.length) return null;
    var groups = {};
    data.features.forEach(function (f) {
      var n = f.properties && f.properties.name;
      if (!n || !f.geometry || f.geometry.type !== "Point") return;
      var c = f.geometry.coordinates;
      var list = groups[n] || (groups[n] = []);
      for (var i = 0; i < list.length; i++) {
        if (havM([list[i].sum[0] / list[i].k, list[i].sum[1] / list[i].k], c) < 350) {
          list[i].sum[0] += c[0]; list[i].sum[1] += c[1]; list[i].k++; return;
        }
      }
      list.push({ sum: [c[0], c[1]], k: 1 });
    });
    var feats = [];
    Object.keys(groups).forEach(function (n) {
      groups[n].forEach(function (g) {
        feats.push({ type: "Feature", properties: { name: n, label: n, lines: g.k, route: 0 }, geometry: { type: "Point", coordinates: [g.sum[0] / g.k, g.sum[1] / g.k] } });
      });
    });
    return { type: "FeatureCollection", features: feats };
  }
  function routeStationNames(map) {
    var set = {};
    try {
      var rs = map.getSource("route-nodes-src");
      var d = rs && (rs._data || rs._options && rs._options.data);
      if (d && d.features) d.features.forEach(function (f) { if (f.properties && f.properties.name) set[f.properties.name] = 1; });
    } catch (e) {}
    return set;
  }
  function refreshStationLabels(map, force) {
    if (!map || !map.getSource("station-labels-src")) return;
    if (!stationLabelState.base) stationLabelState.base = buildStationLabelBase(map);
    var base = stationLabelState.base;
    if (!base) return;
    var l = currentStationLang();
    var rn = routeStationNames(map);
    var rk = Object.keys(rn).sort().join("|");
    if (!force && stationLabelState.lang === l && stationLabelState.routeKey === rk) return;
    stationLabelState.lang = l;
    stationLabelState.routeKey = rk;
    var tr = window.DKT_TR && window.DKT_TR.trStation;
    var out = base.features.map(function (f) {
      var n = f.properties.name;
      var label = tr ? tr(n) : n;
      return { type: "Feature", properties: { name: n, label: label || n, lines: f.properties.lines, route: rn[n] ? 1 : 0 }, geometry: f.geometry };
    });
    map.getSource("station-labels-src").setData({ type: "FeatureCollection", features: out });
  }
  function syncStationLabelOverlap(map) {
    if (!map.getLayer("station-mini-labels")) return;
    var hi = map.getZoom() >= 14.0;
    if (map._dktStLblHi === hi) return;
    map._dktStLblHi = hi;
    map.setLayoutProperty("station-mini-labels", "text-allow-overlap", hi);
    map.setLayoutProperty("station-mini-labels", "text-ignore-placement", hi);
  }
  function setupStationLabels(map) {
    if (!map || !map.getSource("station-bg")) return;
    stationLabelState.base = buildStationLabelBase(map);
    if (!map.getSource("station-labels-src")) {
      map.addSource("station-labels-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    }
    if (!map.getLayer("station-mini-labels")) {
      map.addLayer({
        id: "station-mini-labels",
        type: "symbol",
        source: "station-labels-src",
        minzoom: 12.2,
        layout: {
          "text-field": ["get", "label"],
          "text-font": ["Noto Sans Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 12.2, 10.5, 12.8, 11, 15, 12.5],
          "text-anchor": "bottom",
          "text-offset": [0, -0.9],
          "text-allow-overlap": false,
          "text-optional": true,
          "text-padding": 2,
          "text-max-width": 9,
          "text-pitch-alignment": "viewport",
          "text-rotation-alignment": "viewport",
          "symbol-sort-key": ["-", ["+", ["get", "lines"], ["*", 1000, ["get", "route"]]]]
        },
        paint: {
          "text-color": "#e8f4ff",
          "text-halo-color": "#050a18",
          "text-halo-width": 1.8,
          "text-halo-blur": 0.4
        }
      });
    }
    refreshStationLabels(map, true);
    syncStationLabelOverlap(map);
    if (!map._dktStLblBound) {
      map._dktStLblBound = true;
      map.on("zoomend", function () { syncStationLabelOverlap(map); });
      map.on("sourcedata", function (ev) {
        if (ev.sourceId === "route-nodes-src" && ev.isSourceLoaded) refreshStationLabels(map, false);
      });
    }
    var menu = document.getElementById("langMenu");
    if (menu && !menu._stLabelBound) {
      menu._stLabelBound = true;
      menu.addEventListener("click", function () { setTimeout(function () { refreshStationLabels(map); refreshBusStopLabels(); refreshKantoLabels(); }, 0); }, true);
    }
    window.addEventListener("dkt-dict-ready", function () { refreshStationLabels(map, true); refreshBusStopLabels(); refreshKantoLabels(); });
  }

  // ---------- Toei Bus Data + Square Dot Layer + Mini Bus Stop Layer ----------
  function loadToeiStops() {
    if (busState.stops) return Promise.resolve(busState.stops);
    if (busState.stopsPromise) return busState.stopsPromise;
    busState.stopsPromise = fetch("data/toei-bus-stops.json")
      .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
      .then(function (d) {
        busState.stops = (d && d.stops) || {};
        busState.stopsArr = Object.keys(busState.stops).map(function (k) {
          var v = busState.stops[k];
          return { key: k, lng: v[0], lat: v[1], ja: v[2] || "", en: v[3] || "" };
        });
        return busState.stops;
      })
      .catch(function (e) { busState.stopsPromise = null; throw e; });
    return busState.stopsPromise;
  }

  function fetchToeiBuses(force) {
    var now = Date.now();
    if (!force && busState.buses.length && now - busState.lastFetch < 25000) {
      return Promise.resolve(busState.buses);
    }
    return loadToeiStops().then(function (stops) {
      return fetch(TOEI_BUS_URL, { headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
        .then(function (arr) {
          if (!Array.isArray(arr)) return [];
          var out = [];
          arr.forEach(function (b) {
            var fromKey = String(b["odpt:fromBusstopPole"] || "").replace("odpt.BusstopPole:Toei.", "");
            var termKey = String(b["odpt:terminalBusstopPole"] || "").replace("odpt.BusstopPole:Toei.", "");
            var st = stops[fromKey];
            if (!st) return;
            var term = stops[termKey];
            var routeId = String(b["odpt:busroute"] || "").replace("odpt.Busroute:Toei.", "");
            out.push({
              lng: st[0], lat: st[1],
              fromJa: st[2] || "", fromEn: st[3] || "",
              termJa: term ? term[2] : "", termEn: term ? term[3] : "",
              route: routeId,
              busNo: b["odpt:busNumber"] || "",
              vid: b["owl:sameAs"] || b["@id"] || ((b["odpt:busNumber"] || "") + "|" + routeId),
              note: b["odpt:note"] || ""
            });
          });
          busState.buses = out;
          busState.lastFetch = Date.now();
          updateBusMotion(out);
          updateBusSource();
          return out;
        });
    });
  }

  // T-42: single-language bus stop name (English when EN and available, otherwise the Japanese source name)
    // T-74 (problem 32): bus-stop popups get ここまでいく too. The button
  // reuses map-hud's .walk-btn click handler (GPS auto + route calc).
  function goBtnHtml(lngLat, name) {
    var walk = '<button type="button" class="walk-btn" data-walk-lat="' + lngLat[1] +
      '" data-walk-lng="' + lngLat[0] + '" data-walk-name="' + escHtml(name || "") + '">' +
      escHtml(lt("goBtn")) + '</button>';
    // T-53: side-by-side copy-coordinates button (shared map-hud helper).
    if (window.DKT_COPY && window.DKT_COPY.rowHtml) return window.DKT_COPY.rowHtml(walk, lngLat[1], lngLat[0]);
    return walk;
  }
var placeI18n = null, placeI18nP = null;
  function loadPlaceI18n() {
    if (placeI18n) return Promise.resolve(placeI18n);
    if (placeI18nP) return placeI18nP;
    placeI18nP = fetch("data/place-i18n.json?v=20261225p").then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) {
      placeI18n = d || {};
      try { refreshBusStopLabels(); refreshKantoLabels(); renderAltLastMile(); } catch (e) {}
      return placeI18n;
    }).catch(function () { placeI18n = {}; return placeI18n; });
    return placeI18nP;
  }
  function placeFromDict(ja, en, l) {
    if (!ja || !placeI18n) return "";
    var rec = placeI18n[ja];
    if (!rec) return "";
    var i = l === "en" ? 0 : l === "zh-TW" ? 1 : l === "zh-CN" ? 2 : l === "ko" ? 3 : -1;
    return i >= 0 ? (rec[i] || "") : "";
  }
  function localizePlace(ja, en) {
    var l = currentStationLang();
    if (l === "ja") return ja || en || "";
    var hit = placeFromDict(ja, en, l);
    if (hit) return hit;
    if (window.DKT_TR && window.DKT_TR.trPlaceName && ja) {
      var g = window.DKT_TR.trPlaceName(ja, en);
      if (g) return g;
    }
    if (l === "en" && en && !/[\u3041-\u3096\u30a1-\u30fa\u4e00-\u9fff]/.test(en)) return en;
    return l === "en" ? (en || "") : (ja || "");
  }
function busStopLabel(ja, en) {
    var l = currentStationLang();
    if (l === "ja") return ja || en || "";
    var placed = placeFromDict(ja, en, l);
    if (placed) return placed;
    if (window.DKT_TR && window.DKT_TR.trStation && ja) {
      var tr = window.DKT_TR.trStation(ja, en);
      if (tr && tr !== ja && !(l !== "en" && en && tr === en)) return tr;
    }
    // #47: only English UI falls back to the English name; zh/ko keep the
    // Japanese name instead of showing English.
    if (l === "en" && en) return en;
    return ja || "";
  }
  function busDestLabel(dest) {
    if (!dest) return "";
    var l = currentStationLang();
    if (l === "ja") return dest;
    var base = String(dest).replace(/(ゆき|行き|方面)$/, "");
    var label = busStopLabel(base, "");
    var suffix = { en: " bound", ko: " 방면", "zh-TW": " 方向", "zh-CN": " 方向" }[l] || "";
    return label + (base !== dest ? suffix : "");
  }
  function refreshBusStopLabels() {
    var sSrc = mapRef && mapRef.getSource("toei-busstops-src");
    if (!sSrc || !sSrc._loadedStops || !busState.stopsArr) return;
    sSrc.setData({
      type: "FeatureCollection",
      features: busState.stopsArr.map(function (st) {
        return { type: "Feature", properties: { key: st.key, ja: st.ja, en: st.en, label: busStopLabel(st.ja, st.en) }, geometry: { type: "Point", coordinates: [st.lng, st.lat] } };
      })
    });
  }

  // ---------- T-69 Kanto Bus stops + timetable (via proxy GTFS) ----------
  function loadKantoStops() {
    if (busState.kantoStops) return Promise.resolve(busState.kantoStops);
    if (busState.kantoPromise) return busState.kantoPromise;
    busState.kantoPromise = fetch(KANTO_BUS_PROXY, { headers: { Accept: "application/json" } })
      .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
      .then(function (d) {
        busState.kantoStops = (d && d.stops) || [];
        var src = mapRef && mapRef.getSource("kanto-busstops-src");
        if (src) src.setData(kantoStopsGeoJson());
        return busState.kantoStops;
      })
      .catch(function (e) { busState.kantoPromise = null; throw e; });
    return busState.kantoPromise;
  }
  function kantoStopsGeoJson() {
    return {
      type: "FeatureCollection",
      features: (busState.kantoStops || []).map(function (st) {
        return { type: "Feature", properties: { key: st[0], ja: st[1], label: busStopLabel(st[1], "") }, geometry: { type: "Point", coordinates: [st[2], st[3]] } };
      })
    };
  }
  function refreshKantoLabels() {
    var src = mapRef && mapRef.getSource("kanto-busstops-src");
    if (src && busState.kantoStops) src.setData(kantoStopsGeoJson());
  }
  function setupKantoBusLayer() {
    var map = mapRef;
    if (!map || map.getLayer("kanto-busstop-icons")) return;
    if (!map.hasImage("mini-busstop-icon")) map.addImage("mini-busstop-icon", createMiniBusStopIcon(), { pixelRatio: 2 });
    if (!map.getSource("kanto-busstops-src")) {
      map.addSource("kanto-busstops-src", { type: "geojson", data: kantoStopsGeoJson() });
    }
    var beforeLbl = map.getLayer("station-mini-labels") ? "station-mini-labels" : undefined;
    map.addLayer({
      id: "kanto-busstop-icons", type: "symbol", source: "kanto-busstops-src", minzoom: 13.5,
      layout: {
        "icon-image": "mini-busstop-icon",
        "icon-size": ["interpolate", ["linear"], ["zoom"], 13.5, 0.78, 16, 1.0],
        "icon-allow-overlap": false, "icon-padding": 3,
        "text-field": ["get", "label"], "text-font": ["Noto Sans Regular"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 13.5, 10.5, 16, 12],
        "text-anchor": "bottom", "text-offset": [0, -0.85],
        "text-allow-overlap": false, "text-optional": true, "text-padding": 2, "text-max-width": 8,
        "text-pitch-alignment": "viewport", "text-rotation-alignment": "viewport",
        visibility: busState.on ? "visible" : "none"
      },
      paint: { "text-color": "#a7f3d0", "text-halo-color": "#050a18", "text-halo-width": 1.8, "text-halo-blur": 0.4 }
    }, beforeLbl);
    map.on("mouseenter", "kanto-busstop-icons", function () { map.getCanvas().style.cursor = "pointer"; });
    map.on("mouseleave", "kanto-busstop-icons", function () { map.getCanvas().style.cursor = ""; });
    map.on("click", "kanto-busstop-icons", function (e) {
      var f = e.features && e.features[0];
      if (!f) return;
      openKantoBusStopPopup(f.geometry.coordinates.slice(), f.properties || {});
    });
  }
  function openKantoBusStopPopup(coords, p) {
      var map = mapRef;
      if (!map) return;
      var f = { geometry: { coordinates: coords } };
      p = p || {};
      {
      function popHtml(body) {
        return '<div class="lm-pop bus-pop">' +
          '<div class="lmp-head"><span class="lmp-sq">■</span><strong>' + escHtml(lt("kantoTtTitle")) + '</strong></div>' +
          '<div class="lmp-title">' + escHtml(busStopLabel(p.ja, p.en)) + '</div>' + body +
          goBtnHtml(f.geometry.coordinates, busStopLabel(p.ja, p.en)) +
          '<div class="lmp-src">' + escHtml(lt("kantoSrc")) + '</div></div>';
      }
      if (busState.popup) busState.popup.remove();
      var popup = new maplibregl.Popup({ closeButton: true, maxWidth: "300px", className: "lm-popup" })
        .setLngLat(f.geometry.coordinates.slice())
        .setHTML(popHtml('<div class="lmp-meta">' + escHtml(lt("busTtLoading")) + '</div>'))
        .addTo(map);
      busState.popup = popup;
      fetch(KANTO_BUS_PROXY + "?stop=" + encodeURIComponent(p.key || ""), { headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
        .then(function (d) {
          if (!popup.isOpen()) return;
          var now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" }));
          var nowMin = now.getHours() * 60 + now.getMinutes();
          var next = (d.departures || []).filter(function (x) { return x.min >= nowMin; }).slice(0, 5);
          if (!next.length) { popup.setHTML(popHtml('<div class="lmp-meta">' + escHtml(lt("busTtNone")) + '</div>')); return; }
          var rows = next.map(function (x) {
            return '<div><b>' + escHtml(x.time) + '</b> ' + escHtml(x.route) + ' ' + escHtml(busDestLabel(x.destination)) +
              ' <span class="lmp-note">(' + escHtml(lt("busTtIn", { m: x.min - nowMin })) + ')</span></div>';
          }).join("");
          popup.setHTML(popHtml('<div class="lmp-meta"><div><b>' + escHtml(lt("busTtNext")) + '</b></div>' + rows + '</div>'));
        })
        .catch(function () {
          if (popup.isOpen()) popup.setHTML(popHtml('<div class="lmp-meta">' + escHtml(lt("busTtFail")) + '</div>'));
        });
      }
  }

  function setupBusLayers() {
    var map = mapRef;
    if (!map || busState.layersReady) return;
    if (!map.hasImage("bus-square-icon")) map.addImage("bus-square-icon", createBusSquareIcon(), { pixelRatio: 2 });
    if (!map.hasImage("mini-busstop-icon")) map.addImage("mini-busstop-icon", createMiniBusStopIcon(), { pixelRatio: 2 });

    if (!map.getSource("toei-busstops-src")) {
      map.addSource("toei-busstops-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    }
    if (!map.getSource("toei-buses-src")) {
      map.addSource("toei-buses-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    }
    // T-55: bus layers go UNDER station name labels so a passing bus never covers 駅名
    var beforeLbl = map.getLayer("station-mini-labels") ? "station-mini-labels" : undefined;
    if (!map.getLayer("toei-busstop-icons")) {
      map.addLayer({
        id: "toei-busstop-icons",
        type: "symbol",
        source: "toei-busstops-src",
        minzoom: 13.5,
        layout: {
          "icon-image": "mini-busstop-icon",
          "icon-size": ["interpolate", ["linear"], ["zoom"], 13.5, 0.78, 16, 1.0],
          "icon-allow-overlap": false,
          "icon-padding": 3,
          // T-42: bus stop name paired with each mini bus-stop icon
          "text-field": ["get", "label"],
          "text-font": ["Noto Sans Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 13.5, 10.5, 16, 12],
          "text-anchor": "bottom",
          "text-offset": [0, -0.85],
          "text-allow-overlap": false,
          "text-optional": true,
          "text-padding": 2,
          "text-max-width": 8,
          "text-pitch-alignment": "viewport",
          "text-rotation-alignment": "viewport",
          visibility: "none"
        },
        paint: {
          "text-color": "#ffd98a",
          "text-halo-color": "#050a18",
          "text-halo-width": 1.8,
          "text-halo-blur": 0.4
        }
      }, beforeLbl);
    }
    if (!map.getLayer("toei-buses-squares")) {
      map.addLayer({
        id: "toei-buses-squares",
        type: "symbol",
        source: "toei-buses-src",
        minzoom: window.DKT_VEHICLE_TAP ? window.DKT_VEHICLE_TAP.busMinZoom : 13.0,
        layout: {
          "icon-image": "bus-square-icon",
          "icon-size": ["interpolate", ["linear"], ["zoom"], 10, 0.65, 13, 0.88, 16, 1.05],
          "icon-allow-overlap": true,
          "icon-ignore-placement": true,
          visibility: "none"
        },
        paint: { "icon-opacity": 0.9 }
      }, beforeLbl);
      map.on("mouseenter", "toei-buses-squares", function () { if (window.DKT_VEHICLE_TAP && map.getZoom() >= window.DKT_VEHICLE_TAP.busMinZoom) map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", "toei-buses-squares", function () { map.getCanvas().style.cursor = ""; });
      map.on("click", "toei-buses-squares", function (e) {
        if (window.DKT_VEHICLE_TAP && map.getZoom() < window.DKT_VEHICLE_TAP.busMinZoom) return;
        var f = e.features && e.features[0];
        if (!f) return;
        var p = f.properties || {};
        var fromName = busStopLabel(p.fromJa, p.fromEn);
        var termName = busStopLabel(p.termJa, p.termEn);
        if (busState.popup) { busState.popup.remove(); busState.popup = null; }
        if (window.DKT_TAP && window.DKT_TAP.openBus) {
          if (e.originalEvent) { e.originalEvent._dktTapHandled = true; e.originalEvent._dktTapCardOpened = true; }
          window.DKT_TAP.openBus({
            busKey: (p.route || "") + "|" + (p.busNo || ""),
            route: p.route || "",
            busNo: p.busNo || "",
            fromLabel: fromName,
            termLabel: termName,
            title: lt("busTitle"),
            routeLbl: lt("busRoute"),
            fromLbl: lt("busFrom"),
            termLbl: lt("busTerm")
          }, f.geometry.coordinates.slice());
          return;
        }
        var html =
          '<div class="lm-pop bus-pop">' +
            '<div class="lmp-head"><span class="lmp-sq">■</span><strong>' + escHtml(lt("busTitle")) + '</strong></div>' +
            '<div class="lmp-meta">' +
              (p.route ? '<div><b>' + escHtml(lt("busRoute")) + ':</b> ' + escHtml(p.route) + (p.busNo ? ' (' + escHtml(p.busNo) + ')' : '') + '</div>' : '') +
              (fromName ? '<div><b>' + escHtml(lt("busFrom")) + ':</b> ' + escHtml(fromName) + '</div>' : '') +
              (termName ? '<div><b>' + escHtml(lt("busTerm")) + ':</b> ' + escHtml(termName) + '</div>' : '') +
            '</div>' +
          '</div>';
        busState.popup = new maplibregl.Popup({ closeButton: true, maxWidth: "240px", className: "lm-popup" })
          .setLngLat(f.geometry.coordinates.slice())
          .setHTML(html)
          .addTo(map);
      });
    }
    // T-57: click a bus stop -> next Toei departures from the proxy timetable
    if (!map._dktBusTtBound) {
      map._dktBusTtBound = true;
      map.on("mouseenter", "toei-busstop-icons", function () { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", "toei-busstop-icons", function () { map.getCanvas().style.cursor = ""; });
      map.on("click", "toei-busstop-icons", function (e) {
        var f = e.features && e.features[0];
        if (!f) return;
        openToeiBusStopPopup(f.geometry.coordinates.slice(), f.properties || {});
      });
    }
    busState.layersReady = true;
  }
  function openToeiBusStopPopup(coords, p) {
        var map = mapRef;
        if (!map) return;
        var f = { geometry: { coordinates: coords } };
        p = p || {};
        var name = busStopLabel(p.ja, p.en);
        function popHtml(body) {
          return '<div class="lm-pop bus-pop">' +
            '<div class="lmp-head"><span class="lmp-sq">■</span><strong>' + escHtml(lt("busTtTitle")) + '</strong></div>' +
            '<div class="lmp-title">' + escHtml(name) + '</div>' + body +
            goBtnHtml(f.geometry.coordinates, name) +
            '<div class="lmp-src">' + escHtml(lt("busSrc")) + '</div></div>';
        }
        if (busState.popup) busState.popup.remove();
        var popup = new maplibregl.Popup({ closeButton: true, maxWidth: "300px", className: "lm-popup" })
          .setLngLat(f.geometry.coordinates.slice())
          .setHTML(popHtml('<div class="lmp-meta">' + escHtml(lt("busTtLoading")) + '</div>'))
          .addTo(map);
        busState.popup = popup;
        fetch(BUS_TT_PROXY + "?pole=" + encodeURIComponent(p.key || ""), { headers: { Accept: "application/json" } })
          .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
          .then(function (d) {
            if (!popup.isOpen()) return;
            var now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" }));
            var nowMin = now.getHours() * 60 + now.getMinutes();
            var next = (d.departures || []).map(function (x) {
              var m = String(x.time || "").match(/(\d+):(\d+)/);
              x._min = m ? (+m[1]) * 60 + (+m[2]) : -1;
              return x;
            }).filter(function (x) { return x._min >= nowMin; }).slice(0, 5);
            if (!next.length) { popup.setHTML(popHtml('<div class="lmp-meta">' + escHtml(lt("busTtNone")) + '</div>')); return; }
            var rows = next.map(function (x) {
              return '<div><b>' + escHtml(x.time) + '</b> ' + escHtml(x.route) + ' ' + escHtml(busDestLabel(x.destination)) +
                ' <span class="lmp-note">(' + escHtml(lt("busTtIn", { m: x._min - nowMin })) + ')</span></div>';
            }).join("");
            popup.setHTML(popHtml('<div class="lmp-meta"><div><b>' + escHtml(lt("busTtNext")) + '</b></div>' + rows + '</div>'));
          })
          .catch(function () {
            if (popup.isOpen()) popup.setHTML(popHtml('<div class="lmp-meta">' + escHtml(lt("busTtFail")) + '</div>'));
          });
  }

  // ---------- T-44: smooth Toei bus marker interpolation ----------
  var busMotion = { tracks: {}, raf: 0, lastPaint: 0 };
  function busDistM(aLng, aLat, bLng, bLat) {
    var R = 6371000, dLat = (bLat - aLat) * Math.PI / 180, dLng = (bLng - aLng) * Math.PI / 180;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(aLat * Math.PI / 180) * Math.cos(bLat * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  function busTrackPos(tr, now) {
    if (!(tr.durMs > 0)) return [tr.targetLng, tr.targetLat];
    var u = Math.max(0, Math.min(1, (now - tr.startMs) / tr.durMs));
    var e = 0.3 * u + 0.7 * (1 - Math.pow(1 - u, 2));
    return [tr.startLng + (tr.targetLng - tr.startLng) * e, tr.startLat + (tr.targetLat - tr.startLat) * e];
  }
  function updateBusMotion(list) {
    var now = performance.now();
    var next = {};
    list.forEach(function (b, i) {
      var id = b.vid || ("i" + i);
      var prev = busMotion.tracks[id];
      var tr;
      if (prev) {
        var cur = busTrackPos(prev, now);
        var d = busDistM(cur[0], cur[1], b.lng, b.lat);
        if (d > 5 && d < 3000) {
          tr = { startLng: cur[0], startLat: cur[1], targetLng: b.lng, targetLat: b.lat, startMs: now, durMs: 25000 };
        } else if (d <= 5) {
          tr = { startLng: cur[0], startLat: cur[1], targetLng: cur[0], targetLat: cur[1], startMs: now, durMs: 0 };
        } else {
          tr = { startLng: b.lng, startLat: b.lat, targetLng: b.lng, targetLat: b.lat, startMs: now, durMs: 0 };
        }
      } else {
        tr = { startLng: b.lng, startLat: b.lat, targetLng: b.lng, targetLat: b.lat, startMs: now, durMs: 0 };
      }
      tr.b = b;
      next[id] = tr;
    });
    busMotion.tracks = next;
    startBusAnimation();
  }
  function busAnimating() {
    var now = performance.now();
    var ids = Object.keys(busMotion.tracks);
    for (var i = 0; i < ids.length; i++) {
      var tr = busMotion.tracks[ids[i]];
      if (tr.durMs > 0 && now - tr.startMs < tr.durMs) return true;
    }
    return false;
  }
  function paintBuses() {
    var map = mapRef;
    if (!map) return;
    var src = map.getSource("toei-buses-src");
    if (!src) return;
    var now = performance.now();
    var feats = Object.keys(busMotion.tracks).map(function (id) {
      var tr = busMotion.tracks[id], b = tr.b;
      return {
        type: "Feature",
        properties: { route: b.route, busNo: b.busNo, fromJa: b.fromJa, fromEn: b.fromEn, termJa: b.termJa, termEn: b.termEn, note: b.note },
        geometry: { type: "Point", coordinates: busTrackPos(tr, now) }
      };
    });
    src.setData({ type: "FeatureCollection", features: feats });
  }
  function busTick(now) {
    busMotion.raf = 0;
    if (!busState.on || document.hidden) return;
    var busPaintGap = (window.matchMedia && window.matchMedia("(max-width: 899px), (pointer: coarse)").matches) ? 400 : 150;
    if (now - busMotion.lastPaint >= busPaintGap) {
      busMotion.lastPaint = now;
      paintBuses();
    }
    if (busAnimating()) busMotion.raf = requestAnimationFrame(busTick);
  }
  function startBusAnimation() {
    if (!busMotion.raf && busState.on && !document.hidden && window.requestAnimationFrame) {
      busMotion.raf = requestAnimationFrame(busTick);
    }
  }
  function refreshBusesForeground() {
    if (!busState.on || document.hidden) return;
    var now = Date.now();
    if (busMotion.lastFg && now - busMotion.lastFg < 3000) return;
    busMotion.lastFg = now;
    fetchToeiBuses(true).catch(function () {});
  }

  function updateBusSource() {
    var map = mapRef;
    if (!map) return;
    setupBusLayers();
    var bSrc = map.getSource("toei-buses-src");
    if (bSrc) {
      bSrc.setData({
        type: "FeatureCollection",
        features: (Object.keys(busMotion.tracks).length ? Object.keys(busMotion.tracks).map(function (id) { var tr = busMotion.tracks[id]; var p = busTrackPos(tr, performance.now()); return { b: tr.b, lng: p[0], lat: p[1] }; }) : busState.buses).map(function (x) {
          var b = x.b || x;
          return {
            type: "Feature",
            properties: {
              route: b.route, busNo: b.busNo,
              fromJa: b.fromJa, fromEn: b.fromEn,
              termJa: b.termJa, termEn: b.termEn,
              note: b.note
            },
            geometry: { type: "Point", coordinates: [x.b ? x.lng : b.lng, x.b ? x.lat : b.lat] }
          };
        })
      });
    }
    var sSrc = map.getSource("toei-busstops-src");
    if (sSrc && busState.stopsArr && !sSrc._loadedStops) {
      sSrc._loadedStops = true;
      sSrc.setData({
        type: "FeatureCollection",
        features: busState.stopsArr.map(function (st) {
          return {
            type: "Feature",
            properties: { key: st.key, ja: st.ja, en: st.en, label: busStopLabel(st.ja, st.en) },
            geometry: { type: "Point", coordinates: [st.lng, st.lat] }
          };
        })
      });
    }
  }

  function setBusLayer(on) {
    busState.on = !!on;
    updateToggleButtons();
    if (!mapRef) return;
    setupBusLayers();
    var vis = busState.on ? "visible" : "none";
    setupKantoBusLayer();
    if (window.DKT_LAYER_ORDER && window.DKT_LAYER_ORDER.keepConvBelowTransit) window.DKT_LAYER_ORDER.keepConvBelowTransit();
    if (window.DKT_LAYER_ORDER && window.DKT_LAYER_ORDER.keepToiletsBelowTransit) window.DKT_LAYER_ORDER.keepToiletsBelowTransit();
    ["toei-buses-squares", "toei-busstop-icons", "kanto-busstop-icons"].forEach(function (ly) {
      if (mapRef.getLayer(ly)) mapRef.setLayoutProperty(ly, "visibility", vis);
    });
    if (busState.on) {
      if (currentStationLang() !== "ja") loadPlaceI18n();
      loadKantoStops().catch(function () {});
      fetchToeiBuses(false).then(function () {
        updateBusSource();
        renderAltLastMile();
      }).catch(function () {});
      if (busState.timer) clearInterval(busState.timer);
      busState.timer = setInterval(function () {
        if (busState.on && !document.hidden) fetchToeiBuses(true).catch(function () {});
      }, 30000);
    } else {
      if (busState.timer) { clearInterval(busState.timer); busState.timer = null; }
      if (busState.popup) { busState.popup.remove(); busState.popup = null; }
    }
    renderAltLastMile();
  }

  // ---------- GBFS Bike Share (docomo + HELLO CYCLING) ----------
  function inKanto(lat, lon) {
    return lat >= 34.8 && lat <= 37.0 && lon >= 138.4 && lon <= 141.0;
  }

  // T-62: GBFS payloads are large (HELLO info ~8.4MB raw); a hung request
  // must not leave the layer silently empty forever.
  function fetchJsonTimeout(url, ms) {
    var ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, ms) : null;
    return fetch(url, ctrl ? { signal: ctrl.signal } : undefined).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).catch(function (e) {
      if (timer) clearTimeout(timer);
      throw e;
    });
  }

  function loadBikes(force) {
    var now = Date.now();
    if (!force && bikeState.ports && bikeState.ports.length && now - bikeState.lastFetch < 60000) {
      return Promise.resolve(bikeState.ports);
    }
    if (bikeState.loading) return bikeState.loading;
    bikeState.error = false;
    // T-62: mark loading before fetching so the toggle shows feedback at once.
    var resolveLoad, rejectLoad;
    bikeState.loading = new Promise(function (res, rej) { resolveLoad = res; rejectLoad = rej; });
    updateToggleButtons();
    function fetchPair(infoUrl, statUrl, provider) {
      var cached = bikeState.infoCache[provider];
      var infoP = (cached && now - cached.at < 1800000)
        ? Promise.resolve(cached.data)
        : fetchJsonTimeout(infoUrl, 20000).then(function (d) {
            bikeState.infoCache[provider] = { at: Date.now(), data: d };
            return d;
          });
      return Promise.all([
        infoP,
        fetchJsonTimeout(statUrl, 20000)
      ]).then(function (res) {
        var infos = (res[0] && res[0].data && res[0].data.stations) || [];
        var stats = (res[1] && res[1].data && res[1].data.stations) || [];
        var stMap = {};
        stats.forEach(function (s) { stMap[s.station_id] = s; });
        var list = [];
        infos.forEach(function (inf) {
          var lat = Number(inf.lat), lon = Number(inf.lon);
          if (!isFinite(lat) || !isFinite(lon) || !inKanto(lat, lon)) return;
          var st = stMap[inf.station_id] || {};
          if (st.is_installed === false) return;
          var uri = (inf.rental_uris && (inf.rental_uris.web || inf.rental_uris.ios)) || "";
          list.push({
            id: provider + ":" + inf.station_id,
            provider: provider,
            name: inf.name || "",
            lat: lat, lng: lon,
            bikes: typeof st.num_bikes_available === "number" ? st.num_bikes_available : 0,
            docks: typeof st.num_docks_available === "number" ? st.num_docks_available : 0,
            url: uri
          });
        });
        return list;
      }).catch(function () { return null; }); // T-62: null = provider failed (not "zero ports")
    }
    // T-62: progressive render — docomo (~1/6 the bytes) usually lands first;
    // show it immediately instead of waiting for HELLO's 8.4MB info file.
    var byProvider = { docomo: null, hello: null };
    function publish() {
      var merged = (byProvider.docomo || []).concat(byProvider.hello || []);
      if (merged.length) {
        bikeState.ports = merged;
        updateBikeSource();
        renderAltLastMile();
      }
      return merged;
    }
    Promise.all([
      fetchPair(GBFS_DOCOMO_INFO, GBFS_DOCOMO_STAT, "docomo").then(function (l) { byProvider.docomo = l; publish(); return l; }),
      fetchPair(GBFS_HELLO_INFO, GBFS_HELLO_STAT, "hello").then(function (l) { byProvider.hello = l; publish(); return l; })
    ]).then(function () {
      var merged = publish();
      bikeState.loading = null;
      if (merged.length) {
        bikeState.error = false;
        bikeState.lastFetch = Date.now();
      } else {
        // T-62: total failure must be visible and retryable, not cached empty.
        bikeState.error = true;
        bikeState.ports = null;
        bikeState.lastFetch = 0;
        if (bikeState.on) showBikeErrorNotice();
      }
      updateToggleButtons();
      renderAltLastMile();
      resolveLoad(bikeState.ports || []);
    }).catch(function (e) {
      bikeState.loading = null;
      bikeState.error = true;
      updateToggleButtons();
      rejectLoad(e);
    });
    return bikeState.loading;
  }

  // T-62: explicit offline notice instead of a silently empty map.
  function showBikeErrorNotice() {
    if (!mapRef || typeof maplibregl === "undefined") return;
    if (bikeState.popup) bikeState.popup.remove();
    var c = mapRef.getCenter();
    bikeState.popup = new maplibregl.Popup({ closeButton: true, maxWidth: "280px", className: "lm-popup" })
      .setLngLat([c.lng, c.lat])
      .setHTML('<div class="lm-pop bike-pop"><div class="lmp-title">⚠ ' + escHtml(lt("bikeErr")) + '</div>' +
        '<div class="lmp-src">' + escHtml(lt("bikeSrc")) + '</div></div>')
      .addTo(mapRef);
  }

  function setupBikeLayers() {
    var map = mapRef;
    if (!map) return;
    // T-62: if the style was reloaded the layers are gone; allow re-setup.
    if (bikeState.layersReady && map.getLayer("bike-points")) return;
    bikeState.layersReady = false;
    if (!map.hasImage("bike-docomo-icon")) map.addImage("bike-docomo-icon", createBicycleIcon("docomo"), { pixelRatio: 2 });
    if (!map.hasImage("bike-hello-icon")) map.addImage("bike-hello-icon", createBicycleIcon("hello"), { pixelRatio: 2 });

    if (!map.getSource("gbfs-bikes-src")) {
      map.addSource("gbfs-bikes-src", {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        cluster: true,
        clusterMaxZoom: 14,
        clusterRadius: 46
      });
    }
    if (!map.getLayer("bike-clusters")) {
      map.addLayer({
        id: "bike-clusters", minzoom: 14.0,
        type: "circle",
        source: "gbfs-bikes-src",
        filter: ["has", "point_count"],
        layout: { visibility: "none" },
        paint: {
          "circle-color": "#16a34a",
          "circle-radius": ["step", ["get", "point_count"], 15, 25, 19, 100, 24],
          "circle-stroke-width": 2,
          "circle-stroke-color": "#bbf7d0",
          "circle-opacity": 0.9
        }
      });
      map.addLayer({
        id: "bike-cluster-count", minzoom: 14.0,
        type: "symbol",
        source: "gbfs-bikes-src",
        filter: ["has", "point_count"],
        layout: {
          "text-field": ["get", "point_count_abbreviated"],
          "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
          "text-size": 12,
          visibility: "none"
        },
        paint: { "text-color": "#ffffff" }
      });
      map.addLayer({
        id: "bike-points", minzoom: 14.0,
        type: "symbol",
        source: "gbfs-bikes-src",
        filter: ["!", ["has", "point_count"]],
        layout: {
          "icon-image": ["case", ["==", ["get", "provider"], "hello"], "bike-hello-icon", "bike-docomo-icon"],
          "icon-size": ["interpolate", ["linear"], ["zoom"], 13, 0.72, 16, 1.0],
          "icon-allow-overlap": true,
          visibility: "none"
        }
      });
      var onCluster = function (e) {
        var f = e.features && e.features[0];
        if (!f) return;
        var src = map.getSource("gbfs-bikes-src");
        var coords = f.geometry.coordinates.slice();
        var go = function (z) { map.easeTo({ center: coords, zoom: Math.min(Math.max(z, map.getZoom() + 1.2) + 0.3, 17), duration: 550 }); };
        try {
          var pr = src.getClusterExpansionZoom(f.properties.cluster_id);
          if (pr && typeof pr.then === "function") pr.then(go).catch(function () { go(map.getZoom() + 2); });
          else src.getClusterExpansionZoom(f.properties.cluster_id, function (err, z) { go(err ? map.getZoom() + 2 : z); });
        } catch (err) { go(map.getZoom() + 2); }
      };
      map.on("click", "bike-clusters", onCluster);
      map.on("click", "bike-cluster-count", onCluster);
      map.on("click", "bike-points", function (e) {
        var f = e.features && e.features[0];
        if (!f) return;
        var p = f.properties || {};
        openBikePopup({
          lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1],
          provider: p.provider, name: p.name, bikes: p.bikes, docks: p.docks, url: p.url
        });
      });
      ["bike-clusters", "bike-cluster-count", "bike-points"].forEach(function (ly) {
        map.on("mouseenter", ly, function () { map.getCanvas().style.cursor = "pointer"; });
        map.on("mouseleave", ly, function () { map.getCanvas().style.cursor = ""; });
      });
    }
    bikeState.layersReady = true;
  }

  function openBikePopup(pt) {
    if (!mapRef) return;
    var ref = getRefPoint();
    var distStr = ref ? fmtDist(hav(ref.lat, ref.lng, pt.lat, pt.lng)) : "";
    var provName = pt.provider === "hello" ? "HELLO CYCLING" : "docomo bike share";
    var html =
      '<div class="lm-pop bike-pop">' +
        '<div class="lmp-head"><span class="lmp-prov ' + escHtml(pt.provider) + '">' + escHtml(provName) + '</span></div>' +
        '<div class="lmp-title">' + escHtml(localizePlace(pt.name, '')) + '</div>' +
        (distStr ? '<div class="lmp-dist">' + escHtml(distStr) + '</div>' : '') +
        '<div class="lmp-stats">' +
          '<span class="lmp-stat ok">🚲 ' + escHtml(lt("bikePopupBikes")) + ': <b>' + pt.bikes + '</b></span>' +
          '<span class="lmp-stat">🅿 ' + escHtml(lt("bikePopupDocks")) + ': <b>' + pt.docks + '</b></span>' +
        '</div>' +
        goBtnHtml([pt.lng, pt.lat], localizePlace(pt.name, '')) +
        (pt.url ? '<a class="lmp-link" href="' + escHtml(pt.url) + '" target="_blank" rel="noopener">' + escHtml(lt("bikeOpenApp")) + '</a>' : '') +
        '<div class="lmp-src">' + escHtml(lt("bikeSrc")) + '</div>' +
      '</div>';
    if (bikeState.popup) bikeState.popup.remove();
    bikeState.popup = new maplibregl.Popup({ closeButton: true, maxWidth: "280px", className: "lm-popup" })
      .setLngLat([pt.lng, pt.lat])
      .setHTML(html)
      .addTo(mapRef);
  }

  function updateBikeSource() {
    if (!mapRef || !bikeState.ports) return;
    setupBikeLayers();
    var src = mapRef.getSource("gbfs-bikes-src");
    if (!src) return;
    // T-62: keep visibility in sync if layers were just re-created.
    var vis = bikeState.on ? "visible" : "none";
    ["bike-clusters", "bike-cluster-count", "bike-points"].forEach(function (ly) {
      if (mapRef.getLayer(ly)) mapRef.setLayoutProperty(ly, "visibility", vis);
    });
    src.setData({
      type: "FeatureCollection",
      features: bikeState.ports.map(function (pt) {
        return {
          type: "Feature",
          properties: {
            provider: pt.provider, name: pt.name,
            bikes: pt.bikes, docks: pt.docks, url: pt.url
          },
          geometry: { type: "Point", coordinates: [pt.lng, pt.lat] }
        };
      })
    });
  }

  function setBikeLayer(on) {
    bikeState.on = !!on;
    updateToggleButtons();
    if (!mapRef) {
      // T-62: toggled before map load — start fetching now, init() applies it.
      if (bikeState.on) loadBikes(false).catch(function () {});
      return;
    }
    setupBikeLayers();
    var vis = bikeState.on ? "visible" : "none";
    ["bike-clusters", "bike-cluster-count", "bike-points"].forEach(function (ly) {
      if (mapRef.getLayer(ly)) mapRef.setLayoutProperty(ly, "visibility", vis);
    });
    if (bikeState.on) {
      if (currentStationLang() !== "ja") loadPlaceI18n();
      loadBikes(false).then(function () {
        updateBikeSource();
        renderAltLastMile();
      }).catch(function () {});
    } else if (bikeState.popup) {
      bikeState.popup.remove();
      bikeState.popup = null;
    }
    renderAltLastMile();
  }

  function getRefPoint() {
    if (refProvider) {
      var p = refProvider();
      if (p && typeof p.lat === "number" && typeof p.lng === "number") return p;
    }
    if (mapRef) {
      var c = mapRef.getCenter();
      return { lat: c.lat, lng: c.lng, kind: "center" };
    }
    return { lat: 35.6812, lng: 139.7671, kind: "center" };
  }

  // ---------- Alt Mobility Panel Cards (Bus, Bike, GTFS-Flex) ----------
  function renderAltLastMile() {
    var busCard = $("altBusCard"), bikeCard = $("altBikeCard"), flexCard = $("altFlexCard");
    var ref = getRefPoint();
    var refLabel = ref.kind === "gps" ? lt("refGps") : (ref.kind === "origin" ? lt("refOrigin") : lt("refCenter"));

    // 1. Bus Card (Toei Bus LIVE)
    if (busCard) {
      var nearStops = [];
      if (busState.stopsArr) {
        nearStops = busState.stopsArr.map(function (st) {
          return { st: st, d: hav(ref.lat, ref.lng, st.lat, st.lng) };
        }).filter(function (x) { return x.d <= 800; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 4);
      }
      var stopHtml = "";
      if (!busState.stopsArr) {
        stopHtml = '<p class="lm-muted">' + escHtml(lt("busLoading")) + '</p>';
      } else if (nearStops.length) {
        stopHtml = '<p class="lm-summary">' + escHtml(lt("busNearCount", { n: busState.buses.length, s: nearStops.length })) + '</p>' +
          '<ul class="lm-list">' + nearStops.map(function (x) {
            var nm = busStopLabel(x.st.ja, x.st.en);
            return '<li><span class="lm-nm">■ ' + escHtml(nm) + '</span><span class="lm-dist">' + escHtml(fmtDist(x.d)) + '</span></li>';
          }).join("") + '</ul>';
      } else {
        stopHtml = '<p class="lm-summary">' + escHtml(lt("busNearNone", { n: busState.buses.length })) + '</p>' +
          '<p class="lm-muted">' + escHtml(lt("busNearEmpty")) + '</p>';
      }
      busCard.innerHTML =
        '<div class="alt-card-head">' +
          '<span class="alt-badge cyan">BUS / ODPT</span>' +
          '<span class="alt-status-tag live">' + escHtml(lt("busCardTag")) + '</span>' +
        '</div>' +
        '<h4>' + escHtml(lt("busCardTitle")) + '</h4>' +
        stopHtml +
        '<p class="lm-note">' + escHtml(lt("busCardNote")) + '</p>' +
        '<button type="button" id="btnAltToggleBus" class="lm-map-btn' + (busState.on ? ' on' : '') + '">' + escHtml(busState.on ? lt("busHideMap") : lt("busShowMap")) + '</button>';
      var bb = $("btnAltToggleBus");
      if (bb) bb.onclick = function () { setBusLayer(!busState.on); };
    }

    // 2. Bike Card (docomo + HELLO CYCLING LIVE GBFS)
    if (bikeCard) {
      var bikeHtml = "";
      if (!bikeState.ports && bikeState.error) {
        // T-62: explicit failure state with retry via the toggle below.
        bikeHtml = '<p class="lm-muted">⚠ ' + escHtml(lt("bikeErr")) + '</p>';
      } else if (!bikeState.ports) {
        bikeHtml = '<p class="lm-muted">' + escHtml(lt("bikeLoading")) + '</p>';
      } else {
        var nearest = bikeState.ports.map(function (pt) {
          return { pt: pt, d: hav(ref.lat, ref.lng, pt.lat, pt.lng) };
        }).sort(function (a, b) { return a.d - b.d; }).slice(0, 5);
        bikeHtml =
          '<p class="lm-summary">' + escHtml(lt("bikeNearHead", { ref: refLabel })) + '</p>' +
          '<ul class="lm-list bike-list">' + nearest.map(function (x, i) {
            var pt = x.pt;
            var tag = pt.provider === "hello" ? "HELLO" : "docomo";
            var walkM = Math.max(1, Math.round(x.d / 80));
            return '<li class="lm-bike-row" data-bi="' + i + '">' +
              '<div class="lm-bike-top"><span class="lm-prov ' + escHtml(pt.provider) + '">' + tag + '</span><span class="lm-nm">' + escHtml(localizePlace(pt.name, '')) + '</span></div>' +
              '<div class="lm-bike-sub"><span>' + escHtml(fmtDist(x.d)) + ' · ' + escHtml(lt("walkMin", { m: walkM })) + '</span>' +
              '<span class="lm-avail">' + escHtml(lt("bikeAvail", { b: pt.bikes, d: pt.docks })) + '</span>' +
              (pt.url ? '<a class="lm-ext" href="' + escHtml(pt.url) + '" target="_blank" rel="noopener">' + escHtml(lt("bikeOpenApp")) + '</a>' : '') +
              '</div></li>';
          }).join("") + '</ul>';
      }
      bikeCard.innerHTML =
        '<div class="alt-card-head">' +
          '<span class="alt-badge green">BIKE / GBFS</span>' +
          '<span class="alt-status-tag live">' + escHtml(lt("bikeCardTag")) + '</span>' +
        '</div>' +
        '<h4>' + escHtml(lt("bikeCardTitle")) + '</h4>' +
        bikeHtml +
        '<button type="button" id="btnAltToggleBike" class="lm-map-btn' + (bikeState.on ? ' on' : '') + '">' + escHtml(bikeState.on ? lt("bikeHideMap") : lt("bikeShowMap")) + '</button>';
      var bk = $("btnAltToggleBike");
      if (bk) bk.onclick = function () { setBikeLayer(!bikeState.on); };
    }

    // 3. Demand / GTFS-Flex Card (Verified static suburban Kanto)
    if (flexCard) {
      flexCard.innerHTML =
        '<div class="alt-card-head">' +
          '<span class="alt-badge purple">DEMAND / GTFS-Flex</span>' +
          '<span class="alt-status-tag static">' + escHtml(lt("flexCardTag")) + '</span>' +
        '</div>' +
        '<h4>' + escHtml(lt("flexCardTitle")) + '</h4>' +
        '<ul class="lm-list">' +
          '<li>' + escHtml(lt("flexMizuho")) + '</li>' +
          '<li>' + escHtml(lt("flexKawagoe")) + '</li>' +
        '</ul>' +
        '<p class="lm-note">' + escHtml(lt("flexCardNote")) + '</p>';
    }
  }

  function updateToggleButtons() {
    var bBus = $("btnBus"), bBike = $("btnBikes");
    if (bBus) {
      bBus.classList.toggle("on", busState.on);
      bBus.setAttribute("aria-pressed", busState.on ? "true" : "false");
      bBus.title = lt("btnBus");
      bBus.setAttribute("aria-label", lt("btnBus"));
      var lbl = bBus.querySelector(".lm-lbl");
      if (lbl) lbl.textContent = lt("btnBus");
    }
    if (bBike) {
      bBike.classList.toggle("on", bikeState.on);
      // T-62: visible loading / error feedback on the toggle itself.
      bBike.classList.toggle("loading", !!bikeState.loading);
      bBike.classList.toggle("err", bikeState.on && bikeState.error && !bikeState.loading);
      bBike.setAttribute("aria-pressed", bikeState.on ? "true" : "false");
      var bikeLbl = bikeState.loading ? lt("bikeLoading") : (bikeState.error ? lt("bikeErr") : lt("btnBike"));
      bBike.title = bikeLbl;
      bBike.setAttribute("aria-label", bikeLbl);
      var blbl = bBike.querySelector(".lm-lbl");
      if (blbl) blbl.textContent = lt("btnBike");
    }
  }

  var altEverOpened = false;
  function onAltOpened() {
    altEverOpened = true;
    if (currentStationLang() !== "ja") loadPlaceI18n();
    renderAltLastMile();
    fetchToeiBuses(false).then(renderAltLastMile).catch(renderAltLastMile);
    loadBikes(false).then(renderAltLastMile).catch(renderAltLastMile);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) return;
    refreshBusesForeground();
    startBusAnimation();
  });
  window.addEventListener("pageshow", function () { refreshBusesForeground(); startBusAnimation(); });

  // T-62: bind toggles as soon as the script runs (it sits after the DOM),
  // not only after the map finishes loading — taps during map load used to
  // do nothing at all, which reads as "the bike layer is broken".
  function bindToggleButtons() {
    var bBus = $("btnBus");
    if (bBus && !bBus._lmBound) {
      bBus._lmBound = true;
      bBus.addEventListener("click", function () { setBusLayer(!busState.on); if (window.DKT_LAYER_FEEDBACK) window.DKT_LAYER_FEEDBACK.show("bus", busState.on); });
    }
    var bBike = $("btnBikes");
    if (bBike && !bBike._lmBound) {
      bBike._lmBound = true;
      bBike.addEventListener("click", function () { setBikeLayer(!bikeState.on); if (window.DKT_LAYER_FEEDBACK) window.DKT_LAYER_FEEDBACK.show("bike", bikeState.on); });
    }
  }

  function init(map, getRefFn) {
    mapRef = map;
    refProvider = getRefFn;
    bindToggleButtons();
    // T-62: one setup throwing must not kill the remaining layers/buttons.
    [function () { setupMiniStationIcons(map); },
     function () { setupStationLabels(map); },
     setupBusLayers,
     setupBikeLayers].forEach(function (fn) {
      try { fn(); } catch (e) { if (window.console) console.warn("[lastmile] setup failed", e); }
    });
    updateToggleButtons();
    // T-62: apply toggles the user flipped before the map was ready.
    if (busState.on) setBusLayer(true);
    if (bikeState.on) setBikeLayer(true);
  }

  bindToggleButtons(); // T-62: script runs after the toolbar DOM exists
  updateToggleButtons(); // T-70: label bus/bike buttons in saved language immediately

  window.DKT_LASTMILE = {
    init: init,
    refreshBuses: refreshBusesForeground,
    setBusLayer: setBusLayer,
    setBikeLayer: setBikeLayer,
    // T-63: items for the layer feedback nearby list
    layerItems: function (layer) {
      if (layer === "bike") {
        var bl = currentStationLang();
        return (bikeState.ports || []).map(function (p) {
          var nm = bl === "ja" ? (p.name || "") : localizePlace(p.name || "", "");
          return { name: nm, lng: p.lng, lat: p.lat, raw: p };
        });
      }
      if (layer === "bus") {
        var out = [];
        var bsl = currentStationLang();
        var busName = function (ja, en) {
          return busStopLabel(ja, en) || "";
        };
        (busState.stopsArr || []).forEach(function (st) { out.push({ name: busName(st.ja, st.en), lng: st.lng, lat: st.lat, ja: st.ja, en: st.en, kind: "toei", key: st.key }); });
        (busState.kantoStops || []).forEach(function (k) { if (Array.isArray(k)) out.push({ name: busName(k[1], ""), lng: k[2], lat: k[3], kind: "kanto", key: k[0] }); });
        return out;
      }
      return [];
    },
    openBike: function (p) { if (p) openBikePopup(p); },
    // T-74: nearby bus list opens the same full timetable popup as tapping the stop icon.
    openBusStop: function (it) {
      if (!mapRef || !it) return;
      try {
        if (it.kind === "kanto") openKantoBusStopPopup([it.lng, it.lat], { key: it.key, ja: it.ja || it.name, en: it.en || "" });
        else openToeiBusStopPopup([it.lng, it.lat], { key: it.key, ja: it.ja || it.name, en: it.en || "" });
      } catch (e) {}
    },
    onAltOpened: onAltOpened,
    renderAltLastMile: renderAltLastMile,
    refreshLanguage: function () {
      if (currentStationLang() !== "ja" && (busState.on || bikeState.on || altEverOpened)) loadPlaceI18n();
      updateToggleButtons();
      renderAltLastMile();
      refreshBusStopLabels();
      refreshKantoLabels();
      if (mapRef) refreshStationLabels(mapRef, true);
      if (busState.popup) { busState.popup.remove(); busState.popup = null; }
      if (bikeState.popup) { bikeState.popup.remove(); bikeState.popup = null; }
    },
    // T-71: nearest bus stop (Toei + Kanto) for the walking-route bus hint
    nearestBusStop: function (lat, lng) {
      return Promise.all([
        loadToeiStops().then(function () { return busState.stopsArr || []; }).catch(function () { return []; }),
        loadKantoStops().then(function (s) { return s || []; }).catch(function () { return []; })
      ]).then(function (parts) {
        var best = null;
        (parts[0] || []).forEach(function (st) {
          var d = havM([lng, lat], [st.lng, st.lat]);
          if (!best || d < best.dist) best = { name: busStopLabel(st.ja, st.en), ja: st.ja, en: st.en, lat: st.lat, lng: st.lng, dist: d, kind: "toei", key: st.key };
        });
        (parts[1] || []).forEach(function (st) {
          var d = havM([lng, lat], [st[2], st[3]]);
          if (!best || d < best.dist) best = { name: busStopLabel(st[1], ""), ja: st[1], en: "", lat: st[3], lng: st[2], dist: d, kind: "kanto", key: st[0] };
        });
        return best;
      });
    },
    // T-76 (problem 39): usable bus leg — nearest Toei/Kanto stops at both
    // ends (<=800m), timetable departures matched on same route+destination
    // serving both stops. Ride minutes estimated by distance (labelled in UI);
    // departure time is from the timetable. No match -> null (honest degrade).
    busLeg: function (oLat, oLng, dLat, dLng) {
      function near(lat, lng, toei, kanto) {
        var out = [];
        (toei || []).forEach(function (st) { var d = havM([lng, lat], [st.lng, st.lat]); if (d <= 800) out.push({ kind: "toei", key: st.key, name: busStopLabel(st.ja, st.en), ja: st.ja, en: st.en, lat: st.lat, lng: st.lng, dist: d }); });
        (kanto || []).forEach(function (st) { var d = havM([lng, lat], [st[2], st[3]]); if (d <= 800) out.push({ kind: "kanto", key: st[0], name: busStopLabel(st[1], ""), ja: st[1], en: "", lat: st[3], lng: st[2], dist: d }); });
        return out.sort(function (a, b) { return a.dist - b.dist; }).slice(0, 3);
      }
      function deps(stop) {
        var url = stop.kind === "toei" ? BUS_TT_PROXY + "?pole=" + encodeURIComponent(stop.key)
                                       : KANTO_BUS_PROXY + "?stop=" + encodeURIComponent(stop.key);
        return fetch(url, { headers: { Accept: "application/json" } })
          .then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); })
          .then(function (d) {
            return (d.departures || []).map(function (x) {
              var m = String(x.time || "").match(/(\d+):(\d+)/);
              return { route: x.route || "", dest: x.destination || "", time: x.time || "", min: x.min != null ? x.min : (m ? (+m[1]) * 60 + (+m[2]) : -1) };
            }).filter(function (x) { return x.route && x.min >= 0; });
          }).catch(function () { return []; });
      }
      return Promise.all([
        loadToeiStops().then(function () { return busState.stopsArr || []; }).catch(function () { return []; }),
        loadKantoStops().catch(function () { return []; })
      ]).then(function (parts) {
        var froms = near(oLat, oLng, parts[0], parts[1]);
        var tos = near(dLat, dLng, parts[0], parts[1]);
        if (!froms.length || !tos.length) return null;
        var jobs = [];
        froms.forEach(function (f) { jobs.push(deps(f).then(function (d) { return { stop: f, deps: d }; })); });
        tos.forEach(function (t2) { jobs.push(deps(t2).then(function (d) { return { stop: t2, deps: d, isTo: true }; })); });
        return Promise.all(jobs).then(function (res) {
          var now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" }));
          var nowMin = now.getHours() * 60 + now.getMinutes();
          var best = null;
          res.filter(function (r) { return !r.isTo; }).forEach(function (fr) {
            res.filter(function (r) { return r.isTo && r.stop.kind === fr.stop.kind; }).forEach(function (tr) {
              var toKeys = {};
              tr.deps.forEach(function (x) { toKeys[x.route + "|" + x.dest] = true; });
              fr.deps.forEach(function (x) {
                if (!toKeys[x.route + "|" + x.dest]) return;
                var walkA = fr.stop.dist * 1.25, walkB = tr.stop.dist * 1.25;
                var rideDist = havM([fr.stop.lng, fr.stop.lat], [tr.stop.lng, tr.stop.lat]);
                if (rideDist < 400) return;
                var rideMin = Math.max(3, Math.round(rideDist / 220));
                var wait = x.min - nowMin;
                if (wait < Math.ceil(walkA / 70) || wait > 60) return;
                var total = Math.ceil(walkA / 70) + wait + rideMin + Math.ceil(walkB / 70);
                if (!best || total < best.total) best = {
                  op: fr.stop.kind === "toei" ? "toei" : "kanto", route: x.route,
                  dest: busDestLabel(x.dest), time: x.time, rideMin: rideMin, total: total,
                  fromName: fr.stop.name, toName: tr.stop.name, fromJa: fr.stop.ja, fromEn: fr.stop.en, toJa: tr.stop.ja, toEn: tr.stop.en,
                  fromLat: fr.stop.lat, fromLng: fr.stop.lng, toLat: tr.stop.lat, toLng: tr.stop.lng,
                  walkA: walkA, walkB: walkB
                };
              });
            });
          });
          return best;
        });
      });
    },
    getState: function () {
      return {
        busOn: busState.on,
        busCount: busState.buses.length,
        busStops: busState.stopsArr ? busState.stopsArr.length : 0,
        bikeOn: bikeState.on,
        bikeCount: bikeState.ports ? bikeState.ports.length : 0
      };
    }
  };
})();
