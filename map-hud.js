"use strict";
(function () {
  var rail = window.DKT_RAIL;
  function railIndex() {
    return state.index || (window.DKT && window.DKT.getIndex && window.DKT.getIndex());
  }
  function odptStatusItems() {
    return rail.expand((state.odpt && state.odpt.statusItems) || [], railIndex(), true);
  }
  // T-69: lock page zoom; pinch zoom belongs to the map only
  // (viewport maximum-scale/user-scalable + iOS gesturestart guard).
  ["gesturestart", "gesturechange", "gestureend"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false });
  });
  // T-75: minimum map zoom at which tapping a vehicle opens its mini-card.
  var BUS_TAP_MIN_ZOOM = 12.5;
  var TRAIN_TAP_MIN_ZOOM = 13.5;
  var VEHICLE_TAP_MIN_ZOOM = {
    "toei-buses-squares": BUS_TAP_MIN_ZOOM,
    "trains-core": TRAIN_TAP_MIN_ZOOM,
    "trains-glow": TRAIN_TAP_MIN_ZOOM
  };
  window.DKT_VEHICLE_TAP = {
    busMinZoom: BUS_TAP_MIN_ZOOM,
    trainMinZoom: TRAIN_TAP_MIN_ZOOM
  };
  function vehicleLayerTapEnabled(map, id) {
    if (!Object.prototype.hasOwnProperty.call(VEHICLE_TAP_MIN_ZOOM, id)) return true;
    return map.getZoom() >= VEHICLE_TAP_MIN_ZOOM[id];
  }

  var $ = function (id) { return document.getElementById(id); };
  function trSt(n, en) { return (window.DKT_TR && window.DKT_TR.trStation) ? window.DKT_TR.trStation(n, en) : (n || en || ""); }
  function trLn(n, id, op) { return (window.DKT_TR && window.DKT_TR.trLine) ? window.DKT_TR.trLine(n, id, op) : (n || ""); }
  function trOp(n) { return (window.DKT_TR && window.DKT_TR.trOperator) ? window.DKT_TR.trOperator(n) : (n || ""); }
  function trTy(n) { return (window.DKT_TR && window.DKT_TR.trTrainType) ? window.DKT_TR.trTrainType(n) : (n || ""); }
  function trDir(n, id) { return (window.DKT_TR && window.DKT_TR.trDirection) ? window.DKT_TR.trDirection(n, id) : (n || ""); }
  function trDest(n, en) { return (window.DKT_TR && window.DKT_TR.trDest) ? window.DKT_TR.trDest(n, en) : trSt(n, en); }
  function trSvc(n) { return (window.DKT_TR && window.DKT_TR.trServiceLabel) ? window.DKT_TR.trServiceLabel(n) : (n || ""); }
  function trFs(id) { return (window.DKT_TR && window.DKT_TR.trFlightStatus) ? window.DKT_TR.trFlightStatus(id) : (id || ""); }
  function trAl(c) { return (window.DKT_TR && window.DKT_TR.trAirline) ? window.DKT_TR.trAirline(c) : (c || ""); }
  function trAp(c) { return (window.DKT_TR && window.DKT_TR.trAirport) ? window.DKT_TR.trAirport(c) : (c || ""); }
  function trPref(p) { return (window.DKT_TR && window.DKT_TR.trPref) ? window.DKT_TR.trPref(p) : (p || ""); }
  function trSvc(s) { return (window.DKT_TR && window.DKT_TR.trTicService) ? window.DKT_TR.trTicService(s) : (s || ""); }
  function trLk(ja, en) { return (window.DKT_TR && window.DKT_TR.trLockerItem) ? window.DKT_TR.trLockerItem(ja, en) : (ja || en || ""); }

  // ---------- 5-Language i18n (ja / en / zh-TW / zh-CN / ko) ----------
  var LANG_CODES = { ja: "JP", en: "EN", "zh-TW": "繁", "zh-CN": "简", ko: "한" };
  var I18N = {
    ja: {
      appTitle: "関東観光マップ",
      modeFastest: "最速", modeFewest: "乗換少", modeLesswalk: "徒歩少",
      btnSpots: "★ 観光", btnTics: "ℹ 案内所",
      questLabel: "観光回遊", questClassic: "🗼 王道ハイライト", questShrine: "🌿 神社・公園",
      questNeon: "⚡ サブカル＆夜景",
      originLbl: "出発地", destLbl: "目的地", btnBoard: "駅看板情報", btnAlt: "代替移動",
      details: "詳細 ▴", statusNormal: "平常運転", statusChecking: "確認中", statusDelay: "遅延あり", statusDelayMin: "約{m}分遅れ",
      panelTag: "ルート詳細",
      panelFootnote: "※所要時間は距離・停車駅数・乗換から算出した概算値です。",
      badgeFastest: "最短・おすすめ", badgeFewest: "最少乗換", badgeMinWalk: "徒歩最小",
      badgeSameXfer: "乗換同数", badgeAlt: "別ルート", badgeSameRoute: "同じルート", odptOfflineEst: "⚠ リアルタイム接続失敗・時刻表推算で表示中",
      estMin: "約{m}分（概算）", estMinShort: "約{m}分",
      xferCount: "乗換 {n}回", xferCountMin: "乗換 {n}回（目安 約{m}分）",
      walkDist: "徒歩 約{m}m", opsCount: "{n}社利用",
      boardOriginMain: "🚉 乗車準備（発車看板）",
      boardOriginSub: "{st} の駅看板情報をすぐ表示",
      legBoardBtn: "🚉 乗車準備・駅看板",
      stopsUnit: "（{n}駅）", statusOk: "● 平常運転",
      showStops: "▼ タップで経由駅（{n}駅）", hideStops: "▲ 経由駅を閉じる",
      stopBoard: "乗車", stopAlight: "下車",
      xferWalk: "⇣ 乗換徒歩 約{d}m（{a} → {b}）",
      xferNormal: "🚶 通常乗換 目安 約{m}分",
      xferBf: "🧳 スーツケース・バリアフリー目安 約{m}分（概算）",
      stopoverTitle: "✨ 途中下車・寄り道チャンス", stopoverAdd: "+ 寄り道",
      stopoverNear: "最寄：{st} ・ 経路から約{d}",
      beaconOrigin: "出発地：{st}", beaconDest: "目的地：{st}", beaconVia: "★ 寄り道：{st}",
      calloutMeta: "約{m}分・乗換{n}回",
      mobileMain: "約{m}分（概算）・乗換{n}回 ｜ {lines}",
      waiting: "待機中", pickOriginDest: "出発地と目的地を選択",
      sameStWarn: "出発地と目的地を別の駅に設定してください。",
      lesswalkHint: "🧳 スーツケース・ベビーカー優先：乗換徒歩距離が短い経路を優先表示しています（JR6大拠点はGTFS-Pathways対象駅）。",
      gpsTracking: "GPS追跡中", gpsPaused: "GPS追跡中（追従停止）", gpsLocating: "GPS測位中…",
      gpsNearest: "最寄り: {st}（約{d}）",
      gpsSetOrigin: "出発に設定", gpsShowBoard: "看板", gpsResume: "追従に戻る", gpsStop: "GPS終了",
      gpsOriginSet: "出発駅を {st} に設定しました",
      gpsNearHere: "📍 現在地付近：{st}（約{d}）", gpsNearShort: "📍 現在地付近（約{d}）",
      gpsDenied: "位置情報の利用が許可されていません。ブラウザの設定で許可してください。",
      gpsTimeout: "位置情報の取得がタイムアウトしました。電波状況の良い場所で再度お試しください。",
      gpsErr: "位置情報を取得できませんでした。",
      gpsUnsupported: "このブラウザでは位置情報（GPS）を利用できません。", pickerGpsSearching: "現在地から最寄り駅を検索中…", pickerGpsFail: "位置情報を取得できませんでした。駅名で検索してください。",
      mlbDetail: "詳細", mlbFirst: "先発", mlbSecond: "次発", mlbCd: "あと{n}分", mlbDue: "まもなく", mlbSched: "予定{s}",
      mlbNoData: "この駅の時刻表データがありません", mlbEnded: "本日の運転は終了しました",
      mlbLoadErr: "時刻表データを読み込めませんでした", mlbDirSuffix: "方面",
      tabBoard: "駅看板情報", tabAlt: "代替・遅延観光", tabData: "データ連携",
      boardHeading: "リアルタイム駅看板情報", nearStations: "📍 附近の駅",
      searchPlaceholder: "会社・路線・駅", histLabel: "入力履歴", favLabel: "常用駅",
      modeAuto: "自動", modeWd: "平日", modeWe: "土休日", btnRefresh: "更新", btnFavAdd: "よく使う登録",
      pickerTitleOrigin: "出発駅（現在地）を選択", pickerTitleDest: "目的地を選択",
      pickerPlaceholder: "駅名・路線名・鉄道会社で検索（例：新宿、山手線）", pickerGps: "📍 現在地",
      planeArr: "ARR 到着", planeDep: "DEP 出発", planeSched: "定刻", planeAct: "実績/見込",
      planeAircraft: "機材", planeStatus: "状況",
      planeNote: "※ 羽田・成田 ODPT 時刻表に基づく推定航跡",
      btnToilets: "トイレ", toiletAll: "すべて", toiletW: "多機能・車いす", toiletB: "おむつ交換台", toiletF: "無料", toiletH: "24時間", toiletNearTitle: "近くのトイレ3件", toiletRefGps: "現在地から", toiletRefMap: "地図の中心から", toiletFallback: "公衆トイレ", toiletFallbackW: "バリアフリートイレ", toiletGateIn: "改札内", toiletGateOut: "改札外", toiletDist: "約{d}・徒歩約{n}分（目安）", toiletPaid: "有料", toiletNone: "条件に合うトイレが見つかりません", toiletLoading: "読み込み中…", toiletError: "トイレ情報を読み込めませんでした", nearToilet: "近くのトイレ", convStore: "コンビニ・スーパー", supermarket: "スーパー", convHours: "営業時間", convHoursUnknown: "営業時間不明", spotHours: "営業・開放時間", spotOfficial: "公式サイト", convZoom: "拡大するとコンビニ・スーパーを表示", convLoading: "コンビニ・スーパー読み込み中…", convError: "コンビニ・スーパー情報を読み込めませんでした", nrtHead: "✈ 成田空港リアルタイム便（JAL・ANAのみ）", nrtNote: "※ 成田はJAL・ANA便のみ表示", airportBus: "空港バス（リムジン）", airportBusNote: "共同運行事業者のGTFS時刻表", walkBtn: "🚶 ここまでいく", setDestBtn: "目的地に設定", busOpToei: "都営バス", busOpKanto: "関東バス", mlbDelayMin: "遅延 +{m}分", mlbDelayed: "遅延", mlbCanceled: "運休", mlbInfo: "運行情報", convGeneric: "コンビニ", superGeneric: "スーパー", walkTitle: "徒歩ルート", walkSummary: "約{d}・徒歩約{n}分", walkLoading: "徒歩ルート計算中…", walkFail: "ルートを取得できませんでした（直線の目安を表示）", walkEst: "直線距離の目安（実際の徒歩ルートではありません）", walkRetry: "ルートを再取得", walkNoGps: "GPSがオフのため出発駅から表示しています。現在地から見るにはGPSをオンにしてください", walkFromStation: "出発駅（{st}）から", walkBusHint: "🚌 近くのバス停: {name}（目的地から約{d}）バスも利用できます", walkBusBtn: "バス停と時刻表を見る", walkSrc: "徒歩ルート: OSRM / OpenStreetMap (ODbL)", walkBar: "🚶 {n}分・{d}", walkMinLabel: "{n}分", walkArrive: "到着 {time}", walkCurrent: "現在位置", walkUnitM: "{m}m", walkUnitKm: "{km}km", convHoursRef: "営業時間（参考・ブランドの一般的な時間）: {h}", walkCombo: "🚃 交通機関を使う場合（目安）", walkPure: "徒歩のみ", walkComboNote: "※ 乗車時間は時刻表ベースの目安。バスは都営・関東の時刻表で検索", walkComboLeg: "🚶{a}駅 → 🚃{lines} → 🚶目的地", walkDetail: "ルート詳細", walkBusOpt: "🚌 バス", walkBusLeg: "🚌 {op} {route}（{dest}ゆき）{from} {time}発 → {to}下車", walkBusEst: "※ バス乗車時間は距離ベースの目安、発車は時刻表", walkBoardBtn: "乗車準備・駅看板", walkXfers: "乗換 {n}回", walkSheetDetails: "詳細 ▴", walkSheetCollapse: "折りたたむ ▾", walkSheetBusNear: "付近にバス",
      spotNearest: "最寄り駅", spotHighlights: "見どころ", spotBestTime: "おすすめの時間帯", spotStay: "滞在目安", spotAccess: "アクセス",
      ticNearest: "最寄り観光案内所", ticHours: "営業時間", ticAccess: "アクセス", ticAddr: "住所", ticStraight: "スポットから直線 約{d}", ticClosed: "休業日", srcLabel: "出典", lockerTitle: "最寄り大型ロッカー・手荷物", lockerSuitcase: "スーツケース対応", lockerStaffed: "有人預かり", lockerAvail: "空き状況は現地・公式案内で確認", lockerFallback: "最寄り駅 新宿御苑前の最寄り確認済み拠点：新宿駅・バスタ新宿", pathwaysHub: "GTFS-Pathways 対象駅", ticCat1: "JNTO認定 カテゴリー1", ticCat2: "JNTO認定 カテゴリー2", ticCat3: "JNTO認定 カテゴリー3", ticCatP: "JNTO認定パートナー施設", spotGo: "ここへ行く", spotVia: "+ 寄り道", spotNearby: "周辺回遊スポット", spotWalk: "徒歩約{n}分", questNear: "最寄：{st}",
    },
    en: {
      appTitle: "Kanto Sightseeing Map",
      modeFastest: "Fastest", modeFewest: "Few Xfers", modeLesswalk: "Less Walk",
      btnSpots: "★ Spots", btnTics: "ℹ Info",
      questLabel: "Loops", questClassic: "🗼 Highlights", questShrine: "🌿 Shrines",
      questNeon: "⚡ Neon & Subculture",
      originLbl: "Origin", destLbl: "Destination", btnBoard: "Station Board", btnAlt: "Alt Transit",
      details: "Details ▴", statusNormal: "On Time", statusChecking: "Checking", statusDelay: "Delays", statusDelayMin: "~{m}m delay",
      panelTag: "Route details",
      panelFootnote: "* Est. times are calculated from distance, stops & transfers.",
      badgeFastest: "Fastest · Best", badgeFewest: "Fewest Xfers", badgeMinWalk: "Least Walk",
      badgeSameXfer: "Same Xfers", badgeAlt: "Alt Route", badgeSameRoute: "Same route", odptOfflineEst: "⚠ Live connection failed · timetable estimate",
      estMin: "~{m} min (est.)", estMinShort: "~{m}m",
      xferCount: "{n} xfer", xferCountMin: "{n} xfer (~{m} min)",
      walkDist: "Walk ~{m}m", opsCount: "{n} ops",
      boardOriginMain: "🚉 Boarding Prep (LED Board)",
      boardOriginSub: "Open {st} departure board now",
      legBoardBtn: "🚉 Boarding · LED Board",
      stopsUnit: " ({n} stops)", statusOk: "● Normal",
      showStops: "▼ Tap for stops ({n})", hideStops: "▲ Hide stops",
      stopBoard: "Board", stopAlight: "Exit",
      xferWalk: "⇣ Transfer walk ~{d}m ({a} → {b})",
      xferNormal: "🚶 Normal transfer ~{m} min",
      xferBf: "🧳 Suitcase / Barrier-free ~{m} min (est.)",
      stopoverTitle: "✨ En-Route Stopover Ideas", stopoverAdd: "+ Stopover",
      stopoverNear: "Near {st} · ~{d} off route",
      beaconOrigin: "Origin: {st}", beaconDest: "Dest: {st}", beaconVia: "★ Via: {st}",
      calloutMeta: "~{m}m · {n} xfer",
      mobileMain: "~{m} min · {n} xfer | {lines}",
      waiting: "Ready", pickOriginDest: "Select origin & destination",
      sameStWarn: "Please choose different origin and destination stations.",
      lesswalkHint: "🧳 Suitcase & Stroller mode: prioritizing shorter transfer walks.",
      gpsTracking: "GPS Live", gpsPaused: "GPS Live (Paused)", gpsLocating: "Locating GPS…",
      gpsNearest: "Nearest: {st} (~{d})",
      gpsSetOrigin: "Set Origin", gpsShowBoard: "Board", gpsResume: "Recenter", gpsStop: "Stop GPS",
      gpsOriginSet: "Origin set to {st}",
      gpsNearHere: "📍 Near you: {st} (~{d})", gpsNearShort: "📍 Near (~{d})",
      gpsDenied: "Location permission denied. Enable it in browser settings.",
      gpsTimeout: "GPS timed out. Try again in an open area.",
      gpsErr: "Unable to get GPS location.",
      gpsUnsupported: "Geolocation is not supported in this browser.", pickerGpsSearching: "Finding the nearest station from your location…", pickerGpsFail: "Could not get your location. Please search by station name.",
      mlbDetail: "Full", mlbFirst: "1st", mlbSecond: "2nd", mlbCd: "in {n}m", mlbDue: "Due", mlbSched: "sched {s}",
      mlbNoData: "No timetable data for this station", mlbEnded: "Service ended for today",
      mlbLoadErr: "Failed to load timetable", mlbDirSuffix: " bound",
      tabBoard: "Station Board", tabAlt: "Alt & Rescue", tabData: "Live Data",
      boardHeading: "Live Station Departure Board", nearStations: "📍 Nearby",
      searchPlaceholder: "Operator / Line / Station", histLabel: "History", favLabel: "Favorites",
      modeAuto: "Auto", modeWd: "Weekday", modeWe: "Weekend", btnRefresh: "Refresh", btnFavAdd: "Save Fav",
      pickerTitleOrigin: "Select Origin Station", pickerTitleDest: "Select Destination",
      pickerPlaceholder: "Search station, line, or operator", pickerGps: "📍 My Location",
      planeArr: "ARRIVAL", planeDep: "DEPARTURE", planeSched: "Sched", planeAct: "Actual/Est",
      planeAircraft: "Aircraft", planeStatus: "Status",
      planeNote: "* Estimated trajectory from Haneda/Narita ODPT timetable",
      btnToilets: "Toilets", toiletAll: "All", toiletW: "Wheelchair", toiletB: "Baby", toiletF: "Free", toiletH: "24h", toiletNearTitle: "3 nearest toilets", toiletRefGps: "from your location", toiletRefMap: "from map center", toiletFallback: "Public Restroom", toiletFallbackW: "Accessible toilet", toiletGateIn: "Inside ticket gate", toiletGateOut: "Outside ticket gate", toiletDist: "~{d} · ~{n} min walk (estimate)", toiletPaid: "Paid", toiletNone: "No toilets match this filter", toiletLoading: "Loading…", toiletError: "Could not load toilet data", nearToilet: "Nearest toilets", convStore: "Convenience stores & supermarkets", supermarket: "Supermarket", convHours: "Hours", convHoursUnknown: "Hours unknown", spotHours: "Hours", spotOfficial: "Official site", convZoom: "Zoom in to show convenience stores & supermarkets", convLoading: "Loading convenience stores & supermarkets…", convError: "Could not load convenience store & supermarket data", nrtHead: "✈ Narita Airport Live Flights (JAL/ANA only)", nrtNote: "* Narita shows JAL/ANA flights only", airportBus: "Airport bus (Limousine)", airportBusNote: "GTFS timetable from joint operators", walkBtn: "🚶 Go here", setDestBtn: "Set Destination", busOpToei: "Toei Bus", busOpKanto: "Kanto Bus", mlbDelayMin: "+{m}m delay", mlbDelayed: "Delayed", mlbCanceled: "Canceled", mlbInfo: "Service info", convGeneric: "Convenience store", superGeneric: "Supermarket", walkTitle: "Walking route", walkSummary: "~{d} · ~{n} min walk", walkLoading: "Calculating walking route…", walkFail: "Could not get route (showing straight-line estimate)", walkEst: "Straight-line estimate (not a walkable route)", walkRetry: "Retry route", walkNoGps: "GPS is off, so this starts from your origin station. Turn GPS on for your current location", walkFromStation: "From origin station ({st})", walkBusHint: "🚌 Nearby bus stop: {name} (~{d} from destination) — bus is an option too", walkBusBtn: "See bus stop & timetable", walkSrc: "Walking route: OSRM / OpenStreetMap (ODbL)", walkBar: "🚶 {n} min · {d}", walkMinLabel: "{n} min", walkArrive: "Arrive {time}", walkCurrent: "Current location", walkUnitM: "{m} m", walkUnitKm: "{km} km", convHoursRef: "Hours (reference, typical for this chain): {h}", walkCombo: "🚃 With transit (estimate)", walkPure: "Walk only", walkComboNote: "* Ride time is a timetable-based estimate. Buses are searched using Toei Bus and Kanto Bus timetables", walkComboLeg: "🚶{a} Stn → 🚃{lines} → 🚶destination", walkDetail: "Route Detail", walkBusOpt: "🚌 Bus", walkBusLeg: "🚌 {op} {route} (to {dest}) {from} dep {time} → alight {to}", walkBusEst: "※ Bus ride time estimated by distance; departure from timetable", walkBoardBtn: "Station Board", walkXfers: "{n} transfers", walkSheetDetails: "Details ▴", walkSheetCollapse: "Hide ▾", walkSheetBusNear: "Bus nearby",
      spotNearest: "Nearest station", spotHighlights: "Highlights", spotBestTime: "Best time", spotStay: "Suggested stay", spotAccess: "Access",
      ticNearest: "Nearest Tourist Info", ticHours: "Hours", ticAccess: "Access", ticAddr: "Address", ticStraight: "Approx. {d} straight-line from spot", ticClosed: "Closed", srcLabel: "Source", lockerTitle: "Nearest Suitcase Lockers & Storage", lockerSuitcase: "Suitcase OK", lockerStaffed: "Staffed", lockerAvail: "Check availability on-site or via official info", lockerFallback: "Nearest verified storage hub to Shinjuku-gyoemmae: Shinjuku Sta. / Busta Shinjuku", pathwaysHub: "GTFS-Pathways station", ticCat1: "JNTO Certified Category 1", ticCat2: "JNTO Certified Category 2", ticCat3: "JNTO Certified Category 3", ticCatP: "JNTO Certified Partner Facility", spotGo: "Go here", spotVia: "+ Stopover", spotNearby: "Nearby spots", spotWalk: "about {n} min walk", questNear: "Nearest: {st}",
    },
    "zh-TW": {
      appTitle: "關東觀光地圖",
      modeFastest: "最速", modeFewest: "少轉乘", modeLesswalk: "少步行",
      btnSpots: "★ 觀光", btnTics: "ℹ 觀光諮詢",
      questLabel: "觀光回遊", questClassic: "🗼 經典必去", questShrine: "🌿 神社・公園",
      questNeon: "⚡ 次文化＆夜景",
      originLbl: "出發地", destLbl: "目的地", btnBoard: "車站看板", btnAlt: "替代移動",
      details: "詳情 ▴", statusNormal: "正常行駛", statusChecking: "確認中", statusDelay: "有延誤", statusDelayMin: "誤點約{m}分",
      panelTag: "路線詳情",
      panelFootnote: "※預估時間係依距離、停靠站數與轉乘推算之概算值。",
      badgeFastest: "最短・推薦", badgeFewest: "最少轉乘", badgeMinWalk: "步行最少",
      badgeSameXfer: "同轉乘數", badgeAlt: "替代路線", badgeSameRoute: "相同路線", odptOfflineEst: "⚠ 即時資料連線失敗・目前為時刻表推算",
      estMin: "約{m}分（概算）", estMinShort: "約{m}分",
      xferCount: "轉乘 {n}次", xferCountMin: "轉乘 {n}次（預估約{m}分）",
      walkDist: "步行 約{m}m", opsCount: "{n}家鐵路",
      boardOriginMain: "🚉 準備搭車（發車看板）",
      boardOriginSub: "立即顯示 {st} 的車站發車看板",
      legBoardBtn: "🚉 準備搭車・車站看板",
      stopsUnit: "（{n}站）", statusOk: "● 正常行駛",
      showStops: "▼ 點擊查看經過車站（{n}站）", hideStops: "▲ 收合經過車站",
      stopBoard: "上車", stopAlight: "下車",
      xferWalk: "⇣ 轉乘步行 約{d}m（{a} → {b}）",
      xferNormal: "🚶 一般轉乘 預估約{m}分",
      xferBf: "🧳 行李箱・無障礙 預估約{m}分（概算）",
      stopoverTitle: "✨ 沿途順遊・下車推薦", stopoverAdd: "+ 順遊",
      stopoverNear: "最近：{st} ・ 距路線約{d}",
      beaconOrigin: "出發地：{st}", beaconDest: "目的地：{st}", beaconVia: "★ 順遊：{st}",
      calloutMeta: "約{m}分・轉乘{n}次",
      mobileMain: "約{m}分（概算）・轉乘{n}次 ｜ {lines}",
      waiting: "待機中", pickOriginDest: "請選擇出發站與目的地",
      sameStWarn: "請將出發站與目的地設為不同車站。",
      lesswalkHint: "🧳 行李箱・嬰兒車優先：優先顯示轉乘步行距離較短的路線。",
      gpsTracking: "GPS 追蹤中", gpsPaused: "GPS 追蹤中（暫停跟隨）", gpsLocating: "GPS 定位中…",
      gpsNearest: "最近車站: {st}（約{d}）",
      gpsSetOrigin: "設為出發", gpsShowBoard: "看板", gpsResume: "恢復跟隨", gpsStop: "停止GPS",
      gpsOriginSet: "已將出發站設為 {st}",
      gpsNearHere: "📍 現在地附近：{st}（約{d}）", gpsNearShort: "📍 附近（約{d}）",
      gpsDenied: "未允許位置權限，請在瀏覽器設定中開啟。",
      gpsTimeout: "GPS 定位逾時，請在訊號良好處重試。",
      gpsErr: "無法取得 GPS 位置。",
      gpsUnsupported: "此瀏覽器不支援 GPS 定位。", pickerGpsSearching: "正在從目前位置尋找最近車站…", pickerGpsFail: "無法取得目前位置，請改用站名搜尋。",
      mlbDetail: "詳情", mlbFirst: "先發", mlbSecond: "次發", mlbCd: "還有{n}分", mlbDue: "即將發車", mlbSched: "預定{s}",
      mlbNoData: "此車站暫無時刻表資料", mlbEnded: "今日班次已結束",
      mlbLoadErr: "無法載入時刻表資料", mlbDirSuffix: "方向",
      tabBoard: "車站看板", tabAlt: "替代・延誤觀光", tabData: "資料串接",
      boardHeading: "即時車站發車看板", nearStations: "📍 附近車站",
      searchPlaceholder: "鐵路公司・路線・車站", histLabel: "搜尋紀錄", favLabel: "常用車站",
      modeAuto: "自動", modeWd: "平日", modeWe: "假日", btnRefresh: "更新", btnFavAdd: "加入常用",
      pickerTitleOrigin: "選擇出發站（現在地）", pickerTitleDest: "選擇目的地",
      pickerPlaceholder: "輸入站名・路線・公司（例：新宿、山手線）", pickerGps: "📍 現在地",
      planeArr: "ARR 抵達", planeDep: "DEP 起飛", planeSched: "表定", planeAct: "實際/預估",
      planeAircraft: "機型", planeStatus: "狀態",
      planeNote: "※ 依羽田・成田 ODPT 時刻表推估之航跡",
      btnToilets: "公廁", toiletAll: "全部", toiletW: "無障礙", toiletB: "尿布台", toiletF: "免費", toiletH: "24小時", toiletNearTitle: "最近的3間公廁", toiletRefGps: "從目前位置", toiletRefMap: "從地圖中心", toiletFallback: "公共廁所", toiletFallbackW: "無障礙廁所", toiletGateIn: "剪票口內", toiletGateOut: "剪票口外", toiletDist: "約{d}・步行約{n}分（估算）", toiletPaid: "付費", toiletNone: "找不到符合條件的公廁", toiletLoading: "載入中…", toiletError: "無法載入公廁資料", nearToilet: "最近廁所", convStore: "便利商店・超市", supermarket: "超市", convHours: "營業時間", convHoursUnknown: "營業時間不明", spotHours: "營業・開放時間", spotOfficial: "官方網站", convZoom: "放大地圖顯示便利商店與超市", convLoading: "便利商店與超市載入中…", convError: "無法載入便利商店與超市資料", nrtHead: "✈ 成田機場即時航班（僅JAL・ANA）", nrtNote: "※ 成田僅顯示JAL・ANA航班", airportBus: "機場巴士（利木津）", airportBusNote: "共同運行業者GTFS時刻表", walkBtn: "🚶 去這裡", setDestBtn: "設為目的地", busOpToei: "都營公車", busOpKanto: "關東巴士", mlbDelayMin: "延遲 +{m}分", mlbDelayed: "延遲", mlbCanceled: "運休", mlbInfo: "運行情報", convGeneric: "便利商店", superGeneric: "超市", walkTitle: "步行路線", walkSummary: "約{d}・步行約{n}分", walkLoading: "步行路線計算中…", walkFail: "無法取得路線（顯示直線估算）", walkEst: "直線距離估算（不是可走的路線）", walkRetry: "重新取得路線", walkNoGps: "GPS 未開啟，先從出發站顯示；要從現在地看請開啟 GPS", walkFromStation: "從出發站（{st}）", walkBusHint: "🚌 附近巴士站：{name}（離目的地約{d}），也可以利用巴士", walkBusBtn: "看巴士站與時刻表", walkSrc: "步行路線：OSRM / OpenStreetMap (ODbL)", walkBar: "🚶 {n} 分鐘・{d}", walkMinLabel: "{n} 分鐘", walkArrive: "抵達 {time}", walkCurrent: "現在位置", walkUnitM: "{m} 公尺", walkUnitKm: "{km} 公里", convHoursRef: "營業時間（參考・品牌常見時間）：{h}", walkCombo: "🚃 搭交通工具（估算）", walkPure: "只步行", walkComboNote: "※ 乘車時間為時刻表估算。巴士以都營・關東時刻表搜尋", walkComboLeg: "🚶{a}站 → 🚃{lines} → 🚶目的地", walkDetail: "路線詳細", walkBusOpt: "🚌 巴士", walkBusLeg: "🚌 {op} {route}（往{dest}）{from} {time}發 → {to}下車", walkBusEst: "※ 巴士乘車時間為距離估算，發車依時刻表", walkBoardBtn: "乘車準備・車站看板", walkXfers: "轉乘 {n} 次", walkSheetDetails: "詳情 ▴", walkSheetCollapse: "收合 ▾", walkSheetBusNear: "附近有公車",
      spotNearest: "最近車站", spotHighlights: "必看亮點", spotBestTime: "推薦時段", spotStay: "建議停留", spotAccess: "交通方式",
      ticNearest: "最近觀光服務處", ticHours: "營業時間", ticAccess: "交通方式", ticAddr: "地址", ticStraight: "距景點直線約{d}", ticClosed: "休息日", srcLabel: "資料來源", lockerTitle: "最近大型置物櫃・行李寄放", lockerSuitcase: "可放行李箱", lockerStaffed: "人工寄放", lockerAvail: "空位狀況請於現場或官方資訊確認", lockerFallback: "距最近車站新宿御苑前最近的已確認寄放據點：新宿站・Busta新宿", pathwaysHub: "GTFS-Pathways 對象車站", ticCat1: "JNTO認證 第1類", ticCat2: "JNTO認證 第2類", ticCat3: "JNTO認證 第3類", ticCatP: "JNTO認證合作設施", spotGo: "前往這裡", spotVia: "+ 順遊", spotNearby: "周邊順遊景點", spotWalk: "步行約{n}分", questNear: "最近：{st}",
    },
    "zh-CN": {
      appTitle: "关东观光地图",
      modeFastest: "最快", modeFewest: "少换乘", modeLesswalk: "少步行",
      btnSpots: "★ 观光", btnTics: "ℹ 咨询处",
      questLabel: "观光环游", questClassic: "🗼 经典必去", questShrine: "🌿 神社・公园",
      questNeon: "⚡ 次文化＆夜景",
      originLbl: "出发地", destLbl: "目的地", btnBoard: "车站看板", btnAlt: "替代出行",
      details: "详情 ▴", statusNormal: "正常运行", statusChecking: "确认中", statusDelay: "有延误", statusDelayMin: "晚点约{m}分",
      panelTag: "路线详情",
      panelFootnote: "※预估时间按距离、停靠站数与换乘推算，仅供参考。",
      badgeFastest: "最短・推荐", badgeFewest: "最少换乘", badgeMinWalk: "步行最少",
      badgeSameXfer: "同换乘数", badgeAlt: "备选路线", badgeSameRoute: "相同路线", odptOfflineEst: "⚠ 实时数据连接失败・目前为时刻表推算",
      estMin: "约{m}分（估算）", estMinShort: "约{m}分",
      xferCount: "换乘 {n}次", xferCountMin: "换乘 {n}次（约{m}分）",
      walkDist: "步行 约{m}m", opsCount: "{n}家铁路",
      boardOriginMain: "🚉 准备乘车（发车看板）",
      boardOriginSub: "立即显示 {st} 的车站发车看板",
      legBoardBtn: "🚉 准备乘车・车站看板",
      stopsUnit: "（{n}站）", statusOk: "● 正常运行",
      showStops: "▼ 点击查看经过车站（{n}站）", hideStops: "▲ 收起经过车站",
      stopBoard: "上车", stopAlight: "下车",
      xferWalk: "⇣ 换乘步行 约{d}m（{a} → {b}）",
      xferNormal: "🚶 普通换乘 预估约{m}分",
      xferBf: "🧳 行李箱・无障碍 预估约{m}分（估算）",
      stopoverTitle: "✨ 沿途顺游・下车推荐", stopoverAdd: "+ 顺游",
      stopoverNear: "最近：{st} ・ 距路线约{d}",
      beaconOrigin: "出发地：{st}", beaconDest: "目的地：{st}", beaconVia: "★ 顺游：{st}",
      calloutMeta: "约{m}分・换乘{n}次",
      mobileMain: "约{m}分（估算）・换乘{n}次 ｜ {lines}",
      waiting: "待机中", pickOriginDest: "请选择出发站与目的地",
      sameStWarn: "请将出发站与目的地设为不同车站。",
      lesswalkHint: "🧳 行李箱・婴儿车优先：优先显示换乘步行距离较短的路线。",
      gpsTracking: "GPS 追踪中", gpsPaused: "GPS 追踪中（暂停跟随）", gpsLocating: "GPS 定位中…",
      gpsNearest: "最近车站: {st}（约{d}）",
      gpsSetOrigin: "设为出发", gpsShowBoard: "看板", gpsResume: "恢复跟随", gpsStop: "停止GPS",
      gpsOriginSet: "已将出发站设为 {st}",
      gpsNearHere: "📍 当前位置附近：{st}（约{d}）", gpsNearShort: "📍 附近（约{d}）",
      gpsDenied: "未允许位置权限，请在浏览器设置中开启。",
      gpsTimeout: "GPS 定位超时，请在信号良好处重试。",
      gpsErr: "无法获取 GPS 位置。",
      gpsUnsupported: "当前浏览器不支持 GPS 定位。", pickerGpsSearching: "正在从当前位置查找最近车站…", pickerGpsFail: "无法获取当前位置，请改用站名搜索。",
      mlbDetail: "详情", mlbFirst: "先发", mlbSecond: "次发", mlbCd: "还有{n}分", mlbDue: "即将发车", mlbSched: "预定{s}",
      mlbNoData: "该车站暂无时刻表数据", mlbEnded: "今日班次已结束",
      mlbLoadErr: "无法加载时刻表数据", mlbDirSuffix: "方向",
      tabBoard: "车站看板", tabAlt: "替代・延误观光", tabData: "数据联动",
      boardHeading: "实时车站发车看板", nearStations: "📍 附近车站",
      searchPlaceholder: "铁路公司・路线・车站", histLabel: "搜索记录", favLabel: "常用车站",
      modeAuto: "自动", modeWd: "工作日", modeWe: "节假日", btnRefresh: "刷新", btnFavAdd: "加入常用",
      pickerTitleOrigin: "选择出发站（当前位置）", pickerTitleDest: "选择目的地",
      pickerPlaceholder: "输入站名・路线・公司（例：新宿、山手线）", pickerGps: "📍 当前位置",
      planeArr: "ARR 到达", planeDep: "DEP 起飞", planeSched: "计划", planeAct: "实际/预计",
      planeAircraft: "机型", planeStatus: "状态",
      planeNote: "※ 依据羽田・成田 ODPT 时刻表推算的航迹",
      btnToilets: "公厕", toiletAll: "全部", toiletW: "无障碍", toiletB: "尿布台", toiletF: "免费", toiletH: "24小时", toiletNearTitle: "最近的3间公厕", toiletRefGps: "从当前位置", toiletRefMap: "从地图中心", toiletFallback: "公共厕所", toiletFallbackW: "无障碍厕所", toiletGateIn: "检票口内", toiletGateOut: "检票口外", toiletDist: "约{d}・步行约{n}分钟（估算）", toiletPaid: "收费", toiletNone: "找不到符合条件的公厕", toiletLoading: "加载中…", toiletError: "无法加载公厕数据", nearToilet: "最近厕所", convStore: "便利店・超市", supermarket: "超市", convHours: "营业时间", convHoursUnknown: "营业时间不明", spotHours: "营业・开放时间", spotOfficial: "官方网站", convZoom: "放大地图显示便利店与超市", convLoading: "便利店与超市加载中…", convError: "无法加载便利店与超市数据", nrtHead: "✈ 成田机场实时航班（仅JAL・ANA）", nrtNote: "※ 成田仅显示JAL・ANA航班", airportBus: "机场巴士（利木津）", airportBusNote: "共同运营业者GTFS时刻表", walkBtn: "🚶 去这里", setDestBtn: "设为目的地", busOpToei: "都营公交", busOpKanto: "关东巴士", mlbDelayMin: "延误 +{m}分", mlbDelayed: "延误", mlbCanceled: "停运", mlbInfo: "运行信息", convGeneric: "便利店", superGeneric: "超市", walkTitle: "步行路线", walkSummary: "约{d}・步行约{n}分钟", walkLoading: "步行路线计算中…", walkFail: "无法取得路线（显示直线估算）", walkEst: "直线距离估算（不是可走的路线）", walkRetry: "重新获取路线", walkNoGps: "GPS 未开启，先从出发站显示；要从当前位置看请开启 GPS", walkFromStation: "从出发站（{st}）", walkBusHint: "🚌 附近公交站：{name}（离目的地约{d}），也可以利用公交", walkBusBtn: "看公交站与时刻表", walkSrc: "步行路线：OSRM / OpenStreetMap (ODbL)", walkBar: "🚶 {n} 分钟・{d}", walkMinLabel: "{n} 分钟", walkArrive: "抵达 {time}", walkCurrent: "当前位置", walkUnitM: "{m} 米", walkUnitKm: "{km} 公里", convHoursRef: "营业时间（参考・品牌常见时间）：{h}", walkCombo: "🚃 乘交通工具（估算）", walkPure: "只步行", walkComboNote: "※ 乘车时间为时刻表估算。公交以都营・关东时刻表搜索", walkComboLeg: "🚶{a}站 → 🚃{lines} → 🚶目的地", walkDetail: "路线详细", walkBusOpt: "🚌 巴士", walkBusLeg: "🚌 {op} {route}（往{dest}）{from} {time}发 → {to}下车", walkBusEst: "※ 巴士乘车时间为距离估算，发车依时刻表", walkBoardBtn: "乘车准备・车站看板", walkXfers: "换乘 {n} 次", walkSheetDetails: "详情 ▴", walkSheetCollapse: "收起 ▾", walkSheetBusNear: "附近有公交",
      spotNearest: "最近车站", spotHighlights: "必看亮点", spotBestTime: "推荐时段", spotStay: "建议停留", spotAccess: "交通方式",
      ticNearest: "最近旅游咨询处", ticHours: "营业时间", ticAccess: "交通方式", ticAddr: "地址", ticStraight: "距景点直线约{d}", ticClosed: "休息日", srcLabel: "资料来源", lockerTitle: "最近大型储物柜・行李寄存", lockerSuitcase: "可放行李箱", lockerStaffed: "人工寄存", lockerAvail: "空位情况请在现场或官方信息确认", lockerFallback: "距最近车站新宿御苑前最近的已确认寄存点：新宿站・Busta新宿", pathwaysHub: "GTFS-Pathways 对象车站", ticCat1: "JNTO认证 第1类", ticCat2: "JNTO认证 第2类", ticCat3: "JNTO认证 第3类", ticCatP: "JNTO认证合作设施", spotGo: "前往这里", spotVia: "+ 顺游", spotNearby: "周边顺游景点", spotWalk: "步行约{n}分钟", questNear: "最近：{st}",
    },
    ko: {
      appTitle: "간토 관광 지도",
      modeFastest: "최단", modeFewest: "최소환승", modeLesswalk: "최소도보",
      btnSpots: "★ 관광", btnTics: "ℹ 안내소",
      questLabel: "관광 코스", questClassic: "🗼 대표 명소", questShrine: "🌿 신사·공원",
      questNeon: "⚡ 서브컬처·야경",
      originLbl: "출발지", destLbl: "목적지", btnBoard: "역 전광판", btnAlt: "대체 이동",
      details: "상세 ▴", statusNormal: "정상 운행", statusChecking: "확인 중", statusDelay: "지연 있음", statusDelayMin: "약 {m}분 지연",
      panelTag: "경로 상세",
      panelFootnote: "※ 소요 시간은 거리·정차역·환승 기준 추정치입니다.",
      badgeFastest: "최단·추천", badgeFewest: "최소 환승", badgeMinWalk: "최소 도보",
      badgeSameXfer: "동일 환승", badgeAlt: "대체 경로", badgeSameRoute: "같은 경로", odptOfflineEst: "⚠ 실시간 연결 실패 · 시간표 추정 표시 중",
      estMin: "약 {m}분 (추정)", estMinShort: "약 {m}분",
      xferCount: "환승 {n}회", xferCountMin: "환승 {n}회 (약 {m}분)",
      walkDist: "도보 약 {m}m", opsCount: "{n}개 노선사",
      boardOriginMain: "🚉 승차 준비 (출발 전광판)",
      boardOriginSub: "{st} 역 출발 전광판 바로 보기",
      legBoardBtn: "🚉 승차 준비·전광판",
      stopsUnit: " ({n}역)", statusOk: "● 정상 운행",
      showStops: "▼ 탭하여 경유역 보기 ({n}역)", hideStops: "▲ 경유역 닫기",
      stopBoard: "승차", stopAlight: "하차",
      xferWalk: "⇣ 환승 도보 약 {d}m ({a} → {b})",
      xferNormal: "🚶 일반 환승 약 {m}분",
      xferBf: "🧳 캐리어·배리어프리 약 {m}분 (추정)",
      stopoverTitle: "✨ 경유지·중간 하차 추천", stopoverAdd: "+ 경유",
      stopoverNear: "인근: {st} · 경로에서 약 {d}",
      beaconOrigin: "출발지: {st}", beaconDest: "목적지: {st}", beaconVia: "★ 경유: {st}",
      calloutMeta: "약 {m}분·환승 {n}회",
      mobileMain: "약 {m}분 (추정)·환승 {n}회 ｜ {lines}",
      waiting: "대기 중", pickOriginDest: "출발역과 목적지를 선택하세요",
      sameStWarn: "출발역과 목적지를 다른 역으로 선택해 주세요.",
      lesswalkHint: "🧳 캐리어·유모차 우선: 환승 도보가 짧은 경로를 우선 표시합니다.",
      gpsTracking: "GPS 추적 중", gpsPaused: "GPS 추적 중 (따라가기 일시정지)", gpsLocating: "GPS 위치 확인 중…",
      gpsNearest: "가장 가까운 역: {st} (약 {d})",
      gpsSetOrigin: "출발역 설정", gpsShowBoard: "전광판", gpsResume: "위치 복귀", gpsStop: "GPS 종료",
      gpsOriginSet: "출발역을 {st}(으)로 설정했습니다",
      gpsNearHere: "📍 현재 위치 부근: {st} (약 {d})", gpsNearShort: "📍 부근 (약 {d})",
      gpsDenied: "위치 권한이 거부되었습니다. 브라우저 설정에서 허용해 주세요.",
      gpsTimeout: "GPS 위치 확인 시간이 초과되었습니다.",
      gpsErr: "GPS 위치를 가져올 수 없습니다.",
      gpsUnsupported: "이 브라우저에서는 GPS 위치를 지원하지 않습니다.", pickerGpsSearching: "현재 위치에서 가까운 역을 찾는 중…", pickerGpsFail: "현재 위치를 가져오지 못했습니다. 역 이름으로 검색해 주세요.",
      mlbDetail: "상세", mlbFirst: "선발", mlbSecond: "차발", mlbCd: "{n}분 후", mlbDue: "곧 출발", mlbSched: "예정 {s}",
      mlbNoData: "이 역의 시간표 데이터가 없습니다", mlbEnded: "오늘 운행이 종료되었습니다",
      mlbLoadErr: "시간표 데이터를 불러올 수 없습니다", mlbDirSuffix: " 방면",
      tabBoard: "역 전광판", tabAlt: "대체·지연 관광", tabData: "데이터 연동",
      boardHeading: "실시간 역 출발 전광판", nearStations: "📍 주변 역",
      searchPlaceholder: "철도사·노선·역 검색", histLabel: "검색 기록", favLabel: "자주 가는 역",
      modeAuto: "자동", modeWd: "평일", modeWe: "주말/휴일", btnRefresh: "새로고침", btnFavAdd: "즐겨찾기",
      pickerTitleOrigin: "출발역 (현재 위치) 선택", pickerTitleDest: "목적지 선택",
      pickerPlaceholder: "역명·노선명·철도사 검색", pickerGps: "📍 현재 위치",
      planeArr: "ARR 도착", planeDep: "DEP 출발", planeSched: "정시", planeAct: "실제/예상",
      planeAircraft: "기종", planeStatus: "상태",
      planeNote: "※ 하네다·나리타 ODPT 시간표 기반 추정 항적",
      btnToilets: "화장실", toiletAll: "전체", toiletW: "휠체어", toiletB: "기저귀", toiletF: "무료", toiletH: "24시간", toiletNearTitle: "가까운 화장실 3곳", toiletRefGps: "현재 위치 기준", toiletRefMap: "지도 중심 기준", toiletFallback: "공중화장실", toiletFallbackW: "무장애 화장실", toiletGateIn: "개찰구 안", toiletGateOut: "개찰구 밖", toiletDist: "약 {d}・도보 약 {n}분(예상)", toiletPaid: "유료", toiletNone: "조건에 맞는 화장실이 없습니다", toiletLoading: "불러오는 중…", toiletError: "화장실 정보를 불러오지 못했습니다", nearToilet: "가까운 화장실", convStore: "편의점·슈퍼", supermarket: "슈퍼마켓", convHours: "영업시간", convHoursUnknown: "영업시간 불명", spotHours: "영업·개방 시간", spotOfficial: "공식 사이트", convZoom: "확대하면 편의점·슈퍼마켓 표시", convLoading: "편의점·슈퍼마켓 불러오는 중…", convError: "편의점·슈퍼마켓 정보를 불러오지 못했습니다", nrtHead: "✈ 나리타 공항 실시간 항공편 (JAL·ANA만)", nrtNote: "※ 나리타는 JAL·ANA 항공편만 표시", airportBus: "공항버스 (리무진)", airportBusNote: "공동 운행 사업자 GTFS 시간표", walkBtn: "🚶 여기로 가기", setDestBtn: "목적지 설정", busOpToei: "도에이 버스", busOpKanto: "간토 버스", mlbDelayMin: "지연 +{m}분", mlbDelayed: "지연", mlbCanceled: "운휴", mlbInfo: "운행 정보", convGeneric: "편의점", superGeneric: "슈퍼마켓", walkTitle: "도보 경로", walkSummary: "약 {d}・도보 약 {n}분", walkLoading: "도보 경로 계산 중…", walkFail: "경로를 가져오지 못했습니다(직선 추정 표시)", walkEst: "직선 거리 추정(걸을 수 있는 경로 아님)", walkRetry: "경로 다시 가져오기", walkNoGps: "GPS가 꺼져 있어 출발역부터 표시합니다. 현재 위치에서 보려면 GPS를 켜세요", walkFromStation: "출발역({st})부터", walkBusHint: "🚌 가까운 버스 정류장: {name}(목적지에서 약 {d}) 버스도 이용할 수 있습니다", walkBusBtn: "정류장과 시간표 보기", walkSrc: "도보 경로: OSRM / OpenStreetMap (ODbL)", walkBar: "🚶 {n}분・{d}", walkMinLabel: "{n}분", walkArrive: "도착 {time}", walkCurrent: "현재 위치", walkUnitM: "{m}m", walkUnitKm: "{km}km", convHoursRef: "영업시간(참고·브랜드 일반 시간): {h}", walkCombo: "🚃 대중교통 이용 시(예상)", walkPure: "도보만", walkComboNote: "※ 승차 시간은 시간표 기반 예상. 버스는 도에이·간토 버스 시간표로 검색", walkComboLeg: "🚶{a}역 → 🚃{lines} → 🚶목적지", walkDetail: "루트 상세", walkBusOpt: "🚌 버스", walkBusLeg: "🚌 {op} {route} ({dest}행) {from} {time} 출발 → {to} 하차", walkBusEst: "※ 버스 승차 시간은 거리 기반 추정, 출발은 시간표", walkBoardBtn: "승차 준비·역 전광판", walkXfers: "환승 {n}회", walkSheetDetails: "상세 ▴", walkSheetCollapse: "접기 ▾", walkSheetBusNear: "근처 버스",
      spotNearest: "가장 가까운 역", spotHighlights: "주요 볼거리", spotBestTime: "추천 시간대", spotStay: "추천 체류 시간", spotAccess: "교통편",
      ticNearest: "가장 가까운 관광안내소", ticHours: "영업시간", ticAccess: "교통편", ticAddr: "주소", ticStraight: "명소에서 직선 약 {d}", ticClosed: "휴무일", srcLabel: "출처", lockerTitle: "가장 가까운 대형 물품보관함·수하물", lockerSuitcase: "캐리어 보관 가능", lockerStaffed: "유인 보관", lockerAvail: "빈 공간은 현장·공식 안내에서 확인", lockerFallback: "가장 가까운 역 신주쿠교엔마에에서 가장 가까운 확인된 보관 거점: 신주쿠역·버스타 신주쿠", pathwaysHub: "GTFS-Pathways 대상 역", ticCat1: "JNTO 인정 카테고리 1", ticCat2: "JNTO 인정 카테고리 2", ticCat3: "JNTO 인정 카테고리 3", ticCatP: "JNTO 인정 파트너 시설", spotGo: "여기로 가기", spotVia: "+ 경유", spotNearby: "주변 관광 명소", spotWalk: "도보 약 {n}분", questNear: "가까운 역: {st}",
    }
  };
  var currentLang = "ja";
  try {
    var savedLang = localStorage.getItem("dkt_lang");
    if (savedLang && I18N[savedLang]) currentLang = savedLang;
  } catch (e) {}

  function t(key, params) {
    var dict = I18N[currentLang] || I18N.ja;
    var str = (dict && dict[key] !== undefined) ? dict[key] : (I18N.ja[key] !== undefined ? I18N.ja[key] : key);
    if (params) {
      Object.keys(params).forEach(function (k) {
        str = str.split("{" + k + "}").join(String(params[k]));
      });
    }
    return str;
  }

  var EXTRA_I18N = {
    ja: {
      copyCoord: "📋 座標をコピー", copyCoordDone: "✓ コピー済",
      odptLive: "LIVE ODPT · {live} ＋ 時刻表 · {hyb}", odptLiveOnly: "LIVE ODPT · {live}列車", odptHybOnly: "時刻表 · {hyb}列車", odptOffline: "ODPT 再接続待機中", liveRT: "リアルタイム {n}列車・{t}更新", liveRTHyb: "リアルタイム {n}列車＋時刻表推算 {h}列車・{t}更新", liveHyb: "時刻表推算 {h}列車・{t}更新", liveStale: "1分以上更新なし", timeNote: "乗換徒歩の目安を含み、待ち時間は含みません", calcRoute: "ルート計算中…", sampleTag: "サンプル経路・タップで変更", searchNone: "一致する駅がありません", searchLines: "タップで路線を選択", odptLoading: "ODPT 接続中…",
      lblOp: "鉄道会社", lblLine: "路線", lblSt: "駅", modeHint: "平日・土休日の時刻表を確認したいときは、手動で切り替えてください。",
      pickerOriginTitle: "現在地・出発駅を選択", pickerDestTitle: "目的地を選択",
      pqFav: "常用駅", pqHist: "入力履歴", pqHubs: "主要ターミナル",
      roleXfer: "乗換駅", roleVia: "経由駅", roleDest: "目的地", roleOrigin: "出発駅",
      suspWarn: "⚠️ 運転見合わせ区間あり：{line}", suspBadge: "⚠️ 運転見合わせ", suspAllAffected: "ほかの候補ルートも運転見合わせの影響を受けています。代替移動をご利用ください。", suspOpenAlt: "⚡ 代替移動を見る", suspAltNotice: "✅ 運転見合わせ（{line}）を避けた代替ルートをおすすめしています", suspAltBadge: "迂回ルート", altRef: "基準：{st}", altNormalHead: "● 現在の路線は平常運転です（実運行情報）",
      altNormalSub: "万が一の遅延時にすぐ切り替えられる周辺1.5km以内の別路線・他社駅を表示しています。",
      altWarnHead: "⚠ {line}：{label}（実運行情報）",
      altWarnSub: "迂回ルート・待ち時間で寄れる周辺スポット・別路線候補を表示しています。",
      altSecHead: "附近の別路線・他社駅（半径 1.2km）",
      altNearHead: "付近の別路線・他社駅（半径 {r}）", altNoRail: "半径{r}以内に他路線の駅が見つかりませんでした。",
      altWalk: "{d}（徒歩約{m}分）",
      simTag: "仮想遅延テスト（シミュレーション）", simStart: "⚡ 仮想遅延をテスト", simStop: "シミュレーション解除",
      simRunning: "現在「{line}」の仮想遅延テスト中（※実運行は平常運転です）。",
      simReady: "実運行には影響しません。「{line}」遅延時の迂回＆観光リカバリーを体験できます。",
      simNoRoute: "実運行には影響しません。ルート設定後に仮想遅延リカバリーを体験できます。",
      bypassModeSim: "仮想遅延テスト（シミュレーション）", bypassModeLive: "実運行・迂回提案",
      bypassHead: "🛡 {line} を回避する迂回ルート", bypassSearchHead: "🛡 {line} の迂回探索",
      bypassMeta: "所要目安 約{m}分（概算）・乗換 {t}回・徒歩 約{w}m",
      bypassShowMap: "🗺 この迂回ルートを3Dマップに表示",
      bypassNone: "同一出発駅からの完全回避鉄道ルートが見つからないため、下の「半径1.2kmの別路線駅」またはバス・シェアサイクルをご利用ください。",
      waitHead: "☕ 待ち時間で寄れる周辺スポット", waitPill: "遅延時の観光リカバリー",
      waitBody: "運転再開を待つ時間を有効活用して、現在地周辺から立ち寄れる観光スポットを提案します。",
      waitMeta: "現在駅から約{d}（徒歩目安 約{m}分）",
      hndHead: "✈ 羽田空港リアルタイム便（ODPT）", hndLoading: "ODPT取得中…",
      hndCounts: "到着 {a}便 ・ 出発 {d}便", hndArr: "到着", hndDep: "出発",
      afpHnd: "羽田空港", afpNrt: "成田空港", afpLive: "リアルタイム発着便", afpUpdated: "更新 {t}", afpClose: "閉じる", afpEmpty: "表示できる便はありません", afpFail: "フライト情報を取得できませんでした", afpSched: "定刻", afpEst: "見込", afpHndShort: "羽田", afpNrtShort: "成田", afpTerm1: "第1ターミナル", afpTerm2: "第2ターミナル", afpTerm3: "第3ターミナル", afpNoTerminal: "このターミナルの便は、現在フィードに掲載されていません", afpUnassigned: "ターミナル未記載の便：到着 {a}・出発 {d}（各ターミナルには含めていません）",
      pathwaysBadge: "♿ GTFS-Pathways 対象駅（{hubs}）",
    pathwaysReal: "♿ GTFS-Pathways 実測（{st}）：通常 {sm}m（約{stMin}分）／エレベーター無段差 {bm}m（約{btMin}分）・EV {ev}基・改札{gt}箇所",
    pathwaysRealNoBf: "♿ GTFS-Pathways 実測（{st}）：ホーム間 {sm}m（約{stMin}分）・EV {ev}基・改札{gt}箇所",
      stopoverSub: "途中下車", questExit: "通常ルートへ", stopoverBadge: "★ 寄り道中", stopoverExit: "寄り道解除", approxMinParen: "（約{m}分）", walkApproxM: "徒歩約{w}m", questLoopBadge: " 観光回遊", questLoopFare: "3スポット周遊", questLoopMain: "{title} ｜ 移動計 約{m}分（概算）", totalApproxMin: "計 約{m}分（概算）",
      approachNote: "📍 駅接近（{st}・約{d}）", nextDayPrefix: "翌", roleBoard: "駅看板情報の駅", lockerNone: "この駅の公式確認済みロッカー情報は未登録です", odptStatusHead: "📡 ODPT リアルタイム運行情報（実データ）", odptStatusWarn: "遅延・変更 {n}件 / 全{tot}路線", odptStatusOk: "全{tot}路線 平常運転", odptStatusOkSub: "ODPT公式運行情報を受信中。現在、大きな運転見合わせはありません。", odptKindSuspend: "運休・見合わせ", odptKindDelay: "遅延", odptKindNotice: "お知らせ", odptStatusNormalCount: "ほか{n}路線は平常運転", altDetailsSummary: "詳細情報（運行情報・バス・自転車）", altOtherLines: "その他の路線の運行情報 {n}件", altRouteLinesOk: "現在のルートの路線に遅延・変更はありません"
    },
    en: {
      copyCoord: "📋 Copy coords", copyCoordDone: "✓ Copied",
      odptLive: "LIVE ODPT · {live} + Timetable · {hyb}", odptLiveOnly: "LIVE ODPT · {live} trains", odptHybOnly: "Timetable · {hyb} trains", odptOffline: "ODPT reconnecting", liveRT: "Live trains: {n} · Updated {t}", liveRTHyb: "Live trains: {n} + timetable est. {h} · Updated {t}", liveHyb: "Timetable estimate: {h} trains · Updated {t}", liveStale: ">1m stale", timeNote: "Incl. est. transfer walking, excl. waiting time", calcRoute: "Calculating route…", sampleTag: "Sample route · tap to change", searchNone: "No matching stations", searchLines: "Tap a line to choose", odptLoading: "Connecting to ODPT…",
      lblOp: "Operator", lblLine: "Line", lblSt: "Station", modeHint: "Switch manually to view weekday or weekend/holiday timetables.",
      pickerOriginTitle: "Select Origin Station", pickerDestTitle: "Select Destination",
      pqFav: "Favorites", pqHist: "Recent", pqHubs: "Major Terminals",
      roleXfer: "Transfer", roleVia: "Via", roleDest: "Destination", roleOrigin: "Origin",
      suspWarn: "⚠️ Includes suspended line: {line}", suspBadge: "⚠️ Suspended", suspAllAffected: "Other candidate routes are also affected by the suspension. Please use alternative transit.", suspOpenAlt: "⚡ See alternative transit", suspAltNotice: "✅ Recommended alternative that avoids the suspended line ({line})", suspAltBadge: "Detour route", altRef: "Base: {st}", altNormalHead: "● Current line is operating normally (Live)",
      altNormalSub: "Showing alternative lines and stations within 1.5km in case of service disruptions.",
      altWarnHead: "⚠ {line}: {label} (Live)",
      altWarnSub: "Showing bypass routes, nearby waiting spots, and alternative lines.",
      altSecHead: "Nearby Alternative Lines & Stations (1.2km)",
      altNearHead: "Nearby stations on other lines (within {r})", altNoRail: "No alternative rail stations found within {r}.",
      altWalk: "{d} (~{m} min walk)",
      simTag: "Simulated Delay Test", simStart: "⚡ Test Delay Recovery", simStop: "Stop Simulation",
      simRunning: "Simulating delay on {line} (actual service is normal).",
      simReady: "Does not affect live data. Preview bypass & sightseeing recovery for {line}.",
      simNoRoute: "Does not affect live data. Set a route to test delay recovery.",
      bypassModeSim: "Simulated Delay", bypassModeLive: "Live Bypass",
      bypassHead: "🛡 Bypass Route Avoiding {line}", bypassSearchHead: "🛡 Bypass Search for {line}",
      bypassMeta: "Est. ~{m} min · {t} transfer(s) · ~{w}m walk",
      bypassShowMap: "🗺 Show Bypass Route on 3D Map",
      bypassNone: "No full rail bypass from the same origin. Try nearby stations below, buses, or bike share.",
      waitHead: "☕ Nearby Spots While Waiting", waitPill: "Delay Recovery",
      waitBody: "Make the most of your wait with sightseeing spots near your station.",
      waitMeta: "~{d} from station (~{m} min walk)",
      hndHead: "✈ Haneda Airport Live Flights (ODPT)", hndLoading: "Loading ODPT…",
      hndCounts: "{a} arrivals · {d} departures", hndArr: "Arrivals", hndDep: "Departures",
      afpHnd: "Haneda Airport", afpNrt: "Narita Airport", afpLive: "Live flights", afpUpdated: "Updated {t}", afpClose: "Close", afpEmpty: "No flights to show", afpFail: "Could not load flight info", afpSched: "Sched", afpEst: "Est", afpHndShort: "HND ", afpNrtShort: "NRT ", afpTerm1: "Terminal 1", afpTerm2: "Terminal 2", afpTerm3: "Terminal 3", afpNoTerminal: "No flights are currently listed for this terminal in the feed", afpUnassigned: "Flights with no terminal listed: {a} arrivals, {d} departures (not assigned to any terminal)",
      pathwaysBadge: "♿ GTFS-Pathways Hub ({hubs})",
    pathwaysReal: "♿ GTFS-Pathways ({st}): Standard {sm}m (~{stMin} min) / Elevator barrier-free {bm}m (~{btMin} min) · {ev} elevators · {gt} gates",
    pathwaysRealNoBf: "♿ GTFS-Pathways ({st}): Platform walk {sm}m (~{stMin} min) · {ev} elevators · {gt} gates",
      stopoverSub: "En-Route Stopover", questExit: "Back to normal route", stopoverBadge: "★ Stopover", stopoverExit: "Clear Stopover", approxMinParen: " (~{m} min)", walkApproxM: "Walk ~{w}m", questLoopBadge: " Sightseeing loop", questLoopFare: "3-spot loop", questLoopMain: "{title} | Travel ~{m} min (est.)", totalApproxMin: "Total ~{m} min (est.)",
      approachNote: "📍 Approaching {st} (~{d})", nextDayPrefix: "+1 ", roleBoard: "Board station", lockerNone: "No verified locker info registered for this station", odptStatusHead: "📡 ODPT Live Service Status", odptStatusWarn: "{n} delays/notices / {tot} lines", odptStatusOk: "All {tot} lines normal", odptStatusOkSub: "Receiving official ODPT live service status. No major suspensions.", odptKindSuspend: "Suspended", odptKindDelay: "Delay", odptKindNotice: "Notice", odptStatusNormalCount: "{n} other lines operating normally", altDetailsSummary: "Details (service status, buses, bikes)", altOtherLines: "Service notices on other lines: {n}", altRouteLinesOk: "No delays or changes on your current route lines"
    },
    "zh-TW": {
      copyCoord: "📋 複製座標", copyCoordDone: "✓ 已複製",
      odptLive: "LIVE ODPT · {live} ＋ 時刻表 · {hyb}", odptLiveOnly: "LIVE ODPT · {live}班列車", odptHybOnly: "時刻表 · {hyb}班列車", odptOffline: "ODPT 等待重新連線", liveRT: "即時列車 {n} 班・更新於 {t}", liveRTHyb: "即時列車 {n} 班＋時刻表推算 {h} 班・更新於 {t}", liveHyb: "時刻表推算 {h} 班・更新於 {t}", liveStale: "超過1分未更新", timeNote: "含轉乘步行估計，不含候車時間", calcRoute: "路線計算中…", sampleTag: "範例路線，點此更改", searchNone: "找不到符合的車站", searchLines: "點選路線以切換", odptLoading: "ODPT 連線中…",
      lblOp: "鐵道公司", lblLine: "路線", lblSt: "車站", modeHint: "如需查詢平日或假日時刻表，請手動切換。",
      pickerOriginTitle: "選擇出發車站", pickerDestTitle: "選擇目的地",
      pqFav: "常用車站", pqHist: "搜尋紀錄", pqHubs: "主要轉乘樞紐",
      roleXfer: "轉乘站", roleVia: "途經站", roleDest: "目的地", roleOrigin: "出發站",
      suspWarn: "⚠️ 含停駛路線：{line}", suspBadge: "⚠️ 停駛", suspAllAffected: "其他候選路線也受到停駛影響，請改用替代移動。", suspOpenAlt: "⚡ 查看替代移動", suspAltNotice: "✅ 已為你推薦避開停駛路線（{line}）的替代路線", suspAltBadge: "繞道路線", altRef: "基準：{st}", altNormalHead: "● 目前路線正常行駛（即時運行資訊）",
      altNormalSub: "以下顯示半徑 1.5km 內可立即改搭的替代路線與他社車站。",
      altWarnHead: "⚠ {line}：{label}（即時運行資訊）",
      altWarnSub: "以下顯示繞道建議、候車可順遊景點與周邊替代路線。",
      altSecHead: "周邊替代路線・他社車站（半徑 1.2km）",
      altNearHead: "周邊替代路線・他社車站（半徑 {r}）", altNoRail: "半徑 {r} 內未找到其他路線車站。",
      altWalk: "{d}（步行約{m}分）",
      simTag: "模擬誤點測試", simStart: "⚡ 測試誤點應變", simStop: "結束模擬",
      simRunning: "目前正在模擬「{line}」誤點（※實際路線正常行駛）。",
      simReady: "不影響實際資料，可體驗「{line}」誤點時的繞道與觀光救援功能。",
      simNoRoute: "不影響實際資料，設定路線後即可體驗誤點應變。",
      bypassModeSim: "模擬誤點測試", bypassModeLive: "即時繞道建議",
      bypassHead: "🛡 避開 {line} 的繞道路線", bypassSearchHead: "🛡 {line} 繞道搜尋",
      bypassMeta: "預估約{m}分・轉乘 {t}次・步行約{w}m",
      bypassShowMap: "🗺 在 3D 地圖顯示此繞道路線",
      bypassNone: "從同一出發站找不到完全避開的鐵道路線，請改用下方 1.2km 內替代車站、公車或共享單車。",
      waitHead: "☕ 候車時間可順遊的周邊景點", waitPill: "誤點觀光救援",
      waitBody: "善用等待復駛的空檔，推薦您從目前車站周邊順道造訪的景點。",
      waitMeta: "距目前車站約{d}（步行約{m}分）",
      hndHead: "✈ 羽田機場即時航班（ODPT）", hndLoading: "正在取得 ODPT…",
      hndCounts: "抵達 {a}班・出發 {d}班", hndArr: "抵達", hndDep: "出發",
      afpHnd: "羽田機場", afpNrt: "成田機場", afpLive: "即時航班", afpUpdated: "更新於 {t}", afpClose: "關閉", afpEmpty: "目前沒有可顯示的航班", afpFail: "無法取得航班資訊", afpSched: "表定", afpEst: "預估", afpHndShort: "羽田", afpNrtShort: "成田", afpTerm1: "第1航廈", afpTerm2: "第2航廈", afpTerm3: "第3航廈", afpNoTerminal: "目前資料中沒有這個航廈的航班", afpUnassigned: "未標示航廈的航班：抵達 {a}・出發 {d}（不列入各航廈）",
      pathwaysBadge: "♿ GTFS-Pathways 支援樞紐（{hubs}）",
    pathwaysReal: "♿ GTFS-Pathways 實測（{st}）：一般 {sm}m（約{stMin}分）／無障礙電梯 {bm}m（約{btMin}分）· 電梯 {ev} 座・剪票口 {gt} 處",
    pathwaysRealNoBf: "♿ GTFS-Pathways 實測（{st}）：月台步行 {sm}m（約{stMin}分）· 電梯 {ev} 座・剪票口 {gt} 處",
      stopoverSub: "途中順遊", questExit: "回到一般路線", stopoverBadge: "★ 順遊中", stopoverExit: "取消順遊", approxMinParen: "（約{m}分）", walkApproxM: "步行約{w}m", questLoopBadge: " 觀光周遊", questLoopFare: "3景點周遊", questLoopMain: "{title} ｜ 移動共約{m}分（估算）", totalApproxMin: "共約{m}分（估算）",
      approachNote: "📍 接近車站（{st}・約{d}）", nextDayPrefix: "次日 ", roleBoard: "目前看板車站", lockerNone: "此站尚無官方已驗證的置物櫃資料", odptStatusHead: "📡 ODPT 即時運行狀態（實際資料）", odptStatusWarn: "誤點・異動 {n}件／共 {tot} 條路線", odptStatusOk: "全 {tot} 條路線正常行駛", odptStatusOkSub: "正在接收 ODPT 官方即時運行狀態，目前無重大停駛。", odptKindSuspend: "停駛", odptKindDelay: "誤點", odptKindNotice: "運行通知", odptStatusNormalCount: "其他 {n} 條路線正常行駛", altDetailsSummary: "詳細資訊（運行狀態・公車・單車）", altOtherLines: "其他路線另有 {n} 件運行資訊", altRouteLinesOk: "目前路線所經路線無誤點・異動"
    },
    "zh-CN": {
      copyCoord: "📋 复制坐标", copyCoordDone: "✓ 已复制",
      odptLive: "LIVE ODPT · {live} ＋ 时刻表 · {hyb}", odptLiveOnly: "LIVE ODPT · {live}班列车", odptHybOnly: "时刻表 · {hyb}班列车", odptOffline: "ODPT 等待重连", liveRT: "实时列车 {n} 班・更新于 {t}", liveRTHyb: "实时列车 {n} 班＋时刻表推算 {h} 班・更新于 {t}", liveHyb: "时刻表推算 {h} 班・更新于 {t}", liveStale: "超过1分钟未更新", timeNote: "含换乘步行估算，不含候车时间", calcRoute: "路线计算中…", sampleTag: "示例路线，点击更改", searchNone: "未找到匹配的车站", searchLines: "点击线路以切换", odptLoading: "ODPT 连接中…",
      lblOp: "铁道公司", lblLine: "线路", lblSt: "车站", modeHint: "如需查看平日或节假日时刻表，请手动切换。",
      pickerOriginTitle: "选择出发车站", pickerDestTitle: "选择目的地",
      pqFav: "常用车站", pqHist: "搜索记录", pqHubs: "主要换乘枢纽",
      roleXfer: "换乘站", roleVia: "途经站", roleDest: "目的地", roleOrigin: "出发站",
      suspWarn: "⚠️ 含停运线路：{line}", suspBadge: "⚠️ 停运", suspAllAffected: "其他候选路线也受到停运影响，请改用替代出行。", suspOpenAlt: "⚡ 查看替代出行", suspAltNotice: "✅ 已为你推荐避开停运线路（{line}）的替代路线", suspAltBadge: "绕行路线", altRef: "基准：{st}", altNormalHead: "● 当前线路正常运行（实时运行信息）",
      altNormalSub: "以下显示半径 1.5km 内可随时改乘的替代线路与他社车站。",
      altWarnHead: "⚠ {line}：{label}（实时运行信息）",
      altWarnSub: "以下显示绕行方案、候车可逛景点与周边替代线路。",
      altSecHead: "周边替代线路・他社车站（半径 1.2km）",
      altNearHead: "周边替代线路・其他公司车站（半径 {r}）", altNoRail: "半径 {r} 内未找到其他线路车站。",
      altWalk: "{d}（步行约{m}分）",
      simTag: "模拟晚点测试", simStart: "⚡ 测试晚点应对", simStop: "结束模拟",
      simRunning: "当前正在模拟「{line}」晚点（※实际线路正常运行）。",
      simReady: "不影响实际数据，可体验「{line}」晚点时的绕行与观光救援功能。",
      simNoRoute: "不影响实际数据，设置路线后即可体验晚点应对。",
      bypassModeSim: "模拟晚点测试", bypassModeLive: "实时绕行建议",
      bypassHead: "🛡 避开 {line} 的绕行路线", bypassSearchHead: "🛡 {line} 绕行搜索",
      bypassMeta: "预计约{m}分・换乘 {t}次・步行约{w}m",
      bypassShowMap: "🗺 在 3D 地图显示此绕行路线",
      bypassNone: "从同一出发站未找到完全避开的铁路路线，请改用下方 1.2km 内替代车站、公交或共享单车。",
      waitHead: "☕ 候车时间可逛的周边景点", waitPill: "晚点观光救援",
      waitBody: "利用等待恢复运行的空档，推荐从当前车站周边顺路前往的景点。",
      waitMeta: "距当前车站约{d}（步行约{m}分）",
      hndHead: "✈ 羽田机场实时航班（ODPT）", hndLoading: "正在获取 ODPT…",
      hndCounts: "到达 {a}班・出发 {d}班", hndArr: "到达", hndDep: "出发",
      afpHnd: "羽田机场", afpNrt: "成田机场", afpLive: "实时航班", afpUpdated: "更新于 {t}", afpClose: "关闭", afpEmpty: "暂无可显示的航班", afpFail: "无法获取航班信息", afpSched: "计划", afpEst: "预计", afpHndShort: "羽田", afpNrtShort: "成田", afpTerm1: "1号航站楼", afpTerm2: "2号航站楼", afpTerm3: "3号航站楼", afpNoTerminal: "目前数据中没有这个航站楼的航班", afpUnassigned: "未标注航站楼的航班：到达 {a}・出发 {d}（不列入各航站楼）",
      pathwaysBadge: "♿ GTFS-Pathways 支持枢纽（{hubs}）",
    pathwaysReal: "♿ GTFS-Pathways 实测（{st}）：普通 {sm}m（约{stMin}分）／无障碍电梯 {bm}m（约{btMin}分）· 电梯 {ev} 座・闸机 {gt} 处",
    pathwaysRealNoBf: "♿ GTFS-Pathways 实测（{st}）：站台步行 {sm}m（约{stMin}分）· 电梯 {ev} 座・闸机 {gt} 处",
      stopoverSub: "途中顺游", questExit: "回到一般路线", stopoverBadge: "★ 顺游中", stopoverExit: "取消顺游", approxMinParen: "（约{m}分）", walkApproxM: "步行约{w}m", questLoopBadge: " 观光周游", questLoopFare: "3景点周游", questLoopMain: "{title} ｜ 移动共约{m}分（估算）", totalApproxMin: "共约{m}分（估算）",
      approachNote: "📍 接近车站（{st}・约{d}）", nextDayPrefix: "次日 ", roleBoard: "当前看板车站", lockerNone: "此站尚无官方已验证的储物柜信息", odptStatusHead: "📡 ODPT 实时运行状态（实际数据）", odptStatusWarn: "晚点・变更 {n}条／共 {tot} 条线路", odptStatusOk: "全 {tot} 条线路正常运行", odptStatusOkSub: "正在接收 ODPT 官方实时运行状态，目前无重大停运。", odptKindSuspend: "停运", odptKindDelay: "晚点", odptKindNotice: "运行通知", odptStatusNormalCount: "其他 {n} 条线路正常运行", altDetailsSummary: "详细信息（运行状态・公交・单车）", altOtherLines: "其他线路另有 {n} 条运行信息", altRouteLinesOk: "当前路线所经线路无晚点・变更"
    },
    ko: {
      copyCoord: "📋 좌표 복사", copyCoordDone: "✓ 복사됨",
      odptLive: "LIVE ODPT · {live} + 시간표 · {hyb}", odptLiveOnly: "LIVE ODPT · {live}편", odptHybOnly: "시간표 · {hyb}편", odptOffline: "ODPT 재연결 대기 중", liveRT: "실시간 열차 {n}편 · {t} 업데이트", liveRTHyb: "실시간 열차 {n}편 + 시간표 추정 {h}편 · {t} 업데이트", liveHyb: "시간표 추정 {h}편 · {t} 업데이트", liveStale: "1분 이상 업데이트 없음", timeNote: "환승 도보 추정치 포함, 대기 시간 제외", calcRoute: "경로 계산 중…", sampleTag: "예시 경로 · 탭하여 변경", searchNone: "일치하는 역이 없습니다", searchLines: "노선을 탭하여 선택", odptLoading: "ODPT 연결 중…",
      lblOp: "철도 회사", lblLine: "노선", lblSt: "역", modeHint: "평일·주말 시간표를 확인하려면 수동으로 전환하세요.",
      pickerOriginTitle: "출발역 선택", pickerDestTitle: "도착역 선택",
      pqFav: "즐겨찾는 역", pqHist: "최근 기록", pqHubs: "주요 터미널",
      roleXfer: "환승역", roleVia: "경유역", roleDest: "도착역", roleOrigin: "출발역",
      suspWarn: "⚠️ 운행 중지 노선 포함: {line}", suspBadge: "⚠️ 운행 중지", suspAllAffected: "다른 후보 경로도 운행 중지의 영향을 받고 있습니다. 대체 이동을 이용해 주세요.", suspOpenAlt: "⚡ 대체 이동 보기", suspAltNotice: "✅ 운행 중지 노선({line})을 피하는 대체 경로를 추천합니다", suspAltBadge: "우회 경로", altRef: "기준: {st}", altNormalHead: "● 현재 노선은 정상 운행 중입니다 (실시간)",
      altNormalSub: "지연 시 바로 갈아탈 수 있는 반경 1.5km 이내 대체 노선 및 타사 역을 표시합니다.",
      altWarnHead: "⚠ {line}: {label} (실시간)",
      altWarnSub: "우회 경로, 대기 중 들를 수 있는 주변 명소, 대체 노선을 표시합니다.",
      altSecHead: "주변 대체 노선·타사 역 (반경 1.2km)",
      altNearHead: "주변 다른 노선・타사 역 (반경 {r})", altNoRail: "반경 {r} 이내에 다른 노선의 역이 없습니다.",
      altWalk: "{d} (도보 약 {m}분)",
      simTag: "가상 지연 테스트", simStart: "⚡ 지연 대응 테스트", simStop: "시뮬레이션 종료",
      simRunning: "현재 '{line}' 가상 지연 테스트 중입니다 (실제 운행은 정상).",
      simReady: "실제 데이터에 영향을 주지 않습니다. '{line}' 지연 시 우회 및 관광 추천을 체험해 보세요.",
      simNoRoute: "실제 데이터에 영향을 주지 않습니다. 경로 설정 후 테스트할 수 있습니다.",
      bypassModeSim: "가상 지연 테스트", bypassModeLive: "실시간 우회 제안",
      bypassHead: "🛡 {line} 우회 경로", bypassSearchHead: "🛡 {line} 우회 검색",
      bypassMeta: "예상 약 {m}분 · 환승 {t}회 · 도보 약 {w}m",
      bypassShowMap: "🗺 이 우회 경로를 3D 지도에 표시",
      bypassNone: "동일 출발역에서 완전 우회 철도 경로를 찾지 못했습니다. 아래 대체 역, 버스 또는 공유 자전거를 이용해 주세요.",
      waitHead: "☕ 대기 중 들를 수 있는 주변 명소", waitPill: "지연 시 관광 추천",
      waitBody: "운행 재개를 기다리는 동안 주변 명소에 들러 보세요.",
      waitMeta: "현재 역에서 약 {d} (도보 약 {m}분)",
      hndHead: "✈ 하네다 공항 실시간 항공편 (ODPT)", hndLoading: "ODPT 불러오는 중…",
      hndCounts: "도착 {a}편 · 출발 {d}편", hndArr: "도착", hndDep: "출발",
      afpHnd: "하네다 공항", afpNrt: "나리타 공항", afpLive: "실시간 항공편", afpUpdated: "{t} 업데이트", afpClose: "닫기", afpEmpty: "표시할 항공편이 없습니다", afpFail: "항공편 정보를 불러오지 못했습니다", afpSched: "정시", afpEst: "예상", afpHndShort: "하네다", afpNrtShort: "나리타", afpTerm1: "제1터미널", afpTerm2: "제2터미널", afpTerm3: "제3터미널", afpNoTerminal: "현재 피드에 이 터미널의 항공편이 없습니다", afpUnassigned: "터미널 정보 없는 항공편: 도착 {a}·출발 {d} (각 터미널에 포함하지 않음)",
      pathwaysBadge: "♿ GTFS-Pathways 대상역 ({hubs})",
    pathwaysReal: "♿ GTFS-Pathways 실측 ({st}): 일반 {sm}m (약 {stMin}분) / 엘리베이터 배리어프리 {bm}m (약 {btMin}분) · EV {ev}대 · 개찰구 {gt}곳",
    pathwaysRealNoBf: "♿ GTFS-Pathways 실측 ({st}): 승강장 이동 {sm}m (약 {stMin}분) · EV {ev}대 · 개찰구 {gt}곳",
      stopoverSub: "경유 관광", questExit: "일반 경로로", stopoverBadge: "★ 경유 중", stopoverExit: "경유 해제", approxMinParen: " (약 {m}분)", walkApproxM: "도보 약 {w}m", questLoopBadge: " 관광 순회", questLoopFare: "3곳 순회", questLoopMain: "{title} | 이동 약 {m}분 (추정)", totalApproxMin: "합계 약 {m}분 (추정)",
      approachNote: "📍 역 접근 ({st} · 약 {d})", nextDayPrefix: "익일 ", roleBoard: "전광판 역", lockerNone: "이 역의 공식 확인된 보관함 정보가 등록되어 있지 않습니다", odptStatusHead: "📡 ODPT 실시간 운행 정보", odptStatusWarn: "지연·변경 {n}건 / 전체 {tot}개 노선", odptStatusOk: "전체 {tot}개 노선 정상 운행", odptStatusOkSub: "ODPT 공식 실시간 운행 정보를 수신 중입니다. 현재 큰 운행 중단은 없습니다.", odptKindSuspend: "운행 중지", odptKindDelay: "지연", odptKindNotice: "운행 안내", odptStatusNormalCount: "다른 {n}개 노선 정상 운행", altDetailsSummary: "상세 정보 (운행 정보・버스・자전거)", altOtherLines: "다른 노선 운행 정보 {n}건", altRouteLinesOk: "현재 경로 노선에 지연·변경이 없습니다"
    }
  };
  Object.keys(EXTRA_I18N).forEach(function (lk) {
    if (!I18N[lk]) return;
    Object.keys(EXTRA_I18N[lk]).forEach(function (k) { I18N[lk][k] = EXTRA_I18N[lk][k]; });
  });

  // ---------- T-76: mobile view cycle 3D → 2D → compass heading-up → 3D ----------
  var COMPASS_I18N = {
    ja: ["コンパス連動（端末の向きに合わせる）", "コンパス権限が許可されませんでした", "コンパスを取得できませんでした", "3D視点切替"],
    en: ["Compass heading-up", "Compass permission denied", "Compass sensor unavailable", "Toggle 3D view"],
    "zh-TW": ["羅盤方向連動（依手機朝向旋轉地圖）", "未允許羅盤方向權限", "無法取得電子羅盤訊號", "切換3D視角"],
    "zh-CN": ["罗盘方向联动（按手机朝向旋转地图）", "未允许罗盘方向权限", "无法获取电子罗盘信号", "切换3D视角"],
    ko: ["나침반 연동(기기 방향에 맞춤)", "나침반 권한이 거부되었습니다", "나침반 센서를 사용할 수 없습니다", "3D 보기 전환"]
  };
  var compassSupported = !!(window.DeviceOrientationEvent &&
    ((window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
     /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || "")));
  var compassActive = false, compassPending = false, compassSession = 0;
  var compassTarget = null, compassFiltered = 0, compassAbsolute = false;
  var compassRaf = 0, compassLastFrame = 0, compassTimeout = null;
  var compassFallbackTimer = null, compassFallbackAlpha = null;
  var compassToastTimer = null, compassToastKey = 0, compassTouches = 0;
  var COMPASS_SVG = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9.5"/><path d="M12 4.5l3.6 7.5H8.4z" fill="currentColor"/><path d="M8.4 12h7.2L12 19.5z"/></svg>';

  function compassStrings() { return COMPASS_I18N[currentLang] || COMPASS_I18N.ja; }
  function compassNorm(a) { return ((a % 360) + 360) % 360; }
  function compassDelta(a, b) { var d = compassNorm(a - b); return d > 180 ? d - 360 : d; }
  function compassScreenAngle() {
    if (window.screen && window.screen.orientation && typeof window.screen.orientation.angle === "number") return window.screen.orientation.angle;
    return window.orientation || 0;
  }
  function renderCompassViewButton() {
    var b = $("btnTilt");
    if (!b || !compassSupported) return;
    var mode = compassActive ? "compass" : (state.tilt3d ? "3d" : "2d");
    b.setAttribute("data-view-mode", mode);
    b.classList.toggle("on", mode !== "2d");
    b.classList.toggle("active", mode !== "2d");
    if (compassActive) b.innerHTML = COMPASS_SVG;
    else b.textContent = state.tilt3d ? "3D" : "2D";
    updateCompassLanguage();
  }
  function updateCompassLanguage() {
    if (!compassSupported) return;
    var b = $("btnTilt"), s = compassStrings();
    if (b) {
      var label = compassActive ? s[0] : s[3];
      b.title = label;
      b.setAttribute("aria-label", label);
    }
    var toast = $("compassToast");
    if (toast && !toast.hidden && compassToastKey) toast.textContent = s[compassToastKey];
  }
  function compassToast(key) {
    var el = $("compassToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "compassToast";
      el.className = "conv-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      ($("appShell") || document.body).appendChild(el);
    }
    clearTimeout(compassToastTimer);
    compassToastKey = key;
    el.textContent = compassStrings()[key];
    el.hidden = false;
    compassToastTimer = setTimeout(function () { el.hidden = true; compassToastKey = 0; }, 3000);
  }
  function compassTouch(e) {
    compassTouches = e.touches ? e.touches.length : 0;
  }
  function compassTouchListeners(add) {
    if (!state.map) return;
    var c = state.map.getCanvasContainer();
    ["touchstart", "touchend", "touchcancel"].forEach(function (name) {
      if (add) c.addEventListener(name, compassTouch, { passive: true });
      else c.removeEventListener(name, compassTouch);
    });
    compassTouches = 0;
  }
  function stopCompass(resetNorth) {
    var wasActive = compassActive;
    compassSession++;
    compassPending = false;
    compassActive = false;
    clearTimeout(compassTimeout); compassTimeout = null;
    clearTimeout(compassFallbackTimer); compassFallbackTimer = null;
    compassFallbackAlpha = null;
    if (compassRaf) cancelAnimationFrame(compassRaf);
    compassRaf = 0;
    window.removeEventListener("deviceorientation", onCompassOrientation);
    window.removeEventListener("deviceorientationabsolute", onCompassOrientation);
    if (wasActive) compassTouchListeners(false);
    compassTarget = null;
    if (wasActive) {
      state.tilt3d = false;
      renderCompassViewButton();
      if (resetNorth && state.map) state.map.easeTo({ bearing: 0, duration: 350 });
    }
  }
  function setCompassTarget(heading) {
    if (!compassActive || !isFinite(heading)) return;
    if (compassTimeout !== null) { clearTimeout(compassTimeout); compassTimeout = null; }
    compassTarget = compassNorm(heading);
    scheduleCompassFrame();
  }
  function onCompassOrientation(e) {
    if (!compassActive) return;
    var angle = compassScreenAngle();
    if (typeof e.webkitCompassHeading === "number" && isFinite(e.webkitCompassHeading)) {
      setCompassTarget(e.webkitCompassHeading + angle);
      return;
    }
    if (typeof e.alpha !== "number" || !isFinite(e.alpha)) return;
    if (e.type === "deviceorientationabsolute" || e.absolute === true) {
      compassAbsolute = true;
      clearTimeout(compassFallbackTimer); compassFallbackTimer = null;
      compassFallbackAlpha = null;
      setCompassTarget(360 - e.alpha + angle);
    } else if (!compassAbsolute) {
      if ("ondeviceorientationabsolute" in window) {
        // Give the absolute sensor a moment to arrive before using relative orientation.
        compassFallbackAlpha = e.alpha;
        if (compassFallbackTimer === null && compassTarget === null) {
          compassFallbackTimer = setTimeout(function () {
            compassFallbackTimer = null;
            if (compassActive && !compassAbsolute && compassFallbackAlpha !== null) {
              setCompassTarget(360 - compassFallbackAlpha + compassScreenAngle());
            }
          }, 300);
        } else if (compassTarget !== null) {
          setCompassTarget(360 - e.alpha + angle);
        }
      } else {
        setCompassTarget(360 - e.alpha + angle);
      }
    }
  }
  function scheduleCompassFrame() {
    if (compassActive && !compassRaf) compassRaf = requestAnimationFrame(compassFrame);
  }
  function compassFrame() {
    compassRaf = 0;
    var map = state.map;
    if (!compassActive || !map || compassTarget === null) return;
    var now = performance.now();
    if (compassLastFrame && now - compassLastFrame < 50) {
      scheduleCompassFrame();
      return;
    }
    compassLastFrame = now;
    var current = compassNorm(map.getBearing());
    if (Math.abs(compassDelta(compassTarget, current)) < 1.5) {
      compassFiltered = current;
      return;
    }
    compassFiltered = compassNorm(compassFiltered + compassDelta(compassTarget, compassFiltered) * 0.22);
    var remaining = compassDelta(compassTarget, compassFiltered);
    if (Math.abs(remaining) < 0.8) compassFiltered = compassTarget;
    if (Math.abs(compassDelta(compassFiltered, current)) >= 0.5) {
      // MapLibre bearing is the compass direction at the top of the screen (90 = east).
      if ((map.isEasing && map.isEasing()) || compassTouches > 0 ||
          (map.handlers && map.handlers.isMoving && map.handlers.isMoving())) {
        // Preserve ongoing GPS/camera movement and user gestures while rotating.
        if (map.transform) {
          map.transform.bearing = compassFiltered;
          map.fire("rotate");
          map.fire("move");
          map.triggerRepaint();
        }
      } else {
        map.setBearing(compassFiltered);
      }
    }
    if (compassActive && Math.abs(compassDelta(compassTarget, map.getBearing())) >= 1.5) scheduleCompassFrame();
  }
  function startCompass() {
    if (!state.map) { compassToast(2); return; }
    if (tapFollow) tapStopFollow();
    compassActive = true;
    state.tilt3d = false;
    compassTarget = null;
    compassAbsolute = false;
    compassLastFrame = 0;
    compassFiltered = compassNorm(state.map.getBearing());
    if (state.map.getPitch() !== 0 && !state.map.isEasing()) state.map.easeTo({ pitch: 0, duration: 250 });
    if ("ondeviceorientationabsolute" in window) window.addEventListener("deviceorientationabsolute", onCompassOrientation);
    window.addEventListener("deviceorientation", onCompassOrientation);
    compassTouchListeners(true);
    renderCompassViewButton();
    compassTimeout = setTimeout(function () {
      compassTimeout = null;
      if (compassActive && compassTarget === null) {
        stopCompass(false);
        compassToast(2);
      }
    }, 2500);
  }
  function requestCompass() {
    if (!state.map) { compassToast(2); return; }
    if (compassPending) return;
    var session = ++compassSession;
    function denied() {
      if (session !== compassSession) return;
      compassPending = false;
      state.tilt3d = false;
      renderCompassViewButton();
      compassToast(1);
    }
    try {
      if (typeof DeviceOrientationEvent.requestPermission === "function") {
        // Must be called synchronously from the user's click for iOS Safari.
        var permission = DeviceOrientationEvent.requestPermission();
        compassPending = true;
        Promise.resolve(permission).then(function (result) {
          if (session !== compassSession) return;
          compassPending = false;
          if (result === "granted") startCompass();
          else denied();
        }, denied);
      } else {
        startCompass();
      }
    } catch (err) {
      denied();
    }
  }
  function cycleMobileView() {
    var map = state.map;
    if (compassPending) return;
    if (compassActive) {
      stopCompass(false);
      state.tilt3d = true;
      renderCompassViewButton();
      if (map) map.easeTo({ pitch: 56, bearing: 0, duration: 500 });
    } else if (state.tilt3d) {
      state.tilt3d = false;
      renderCompassViewButton();
      if (map) map.easeTo({ pitch: 0, bearing: 0, duration: 500 });
    } else {
      requestCompass();
    }
  }
  function bindCompassMap(map) {
    if (!compassSupported) return;
    map.on("rotatestart", function (e) {
      if (e && e.originalEvent && (compassActive || compassPending)) stopCompass(false);
    });
    map.on("moveend", function () {
      if (compassActive && compassTarget !== null &&
          Math.abs(compassDelta(compassTarget, map.getBearing())) >= 1.5) scheduleCompassFrame();
    });
  }
  function applyLanguage(lang) {
    if (!I18N[lang]) lang = "ja";
    currentLang = lang;
    if (window.DKT_TR && window.DKT_TR.setLang) window.DKT_TR.setLang(lang);
    try { localStorage.setItem("dkt_lang", lang); } catch (e) {}
    document.documentElement.lang = lang;
    var ARIA = {
      ja: { close: "閉じる", lang: "言語切替", map: "関東鉄道路線3Dマップ", modes: "ルート優先モード", spots: "観光スポット表示切替", tics: "関東全域の観光案内所表示切替", quest: "テーマ別・観光回遊ループ", route: "候補ルート詳細", routeClose: "ルート詳細を閉じる", tilt: "3D視点切替", originGps: "現在地から最寄り駅を設定", origin: "現在地・出発駅を変更", swap: "出発地と目的地を入替", dest: "目的地を変更", spot: "観光スポット情報", bottom: "出発地・目的地と操作", drawer: "駅看板情報・代替移動", search: "鉄道会社・路線・駅名で検索", hist: "履歴", fav: "常用駅", recenter: "ルート全体を表示" },
      en: { close: "Close", lang: "Switch language", map: "Kanto railway 3D map", modes: "Route priority", spots: "Show or hide sightseeing spots", tics: "Show or hide tourist information centers", quest: "Themed sightseeing loops", route: "Candidate route details", routeClose: "Close route details", tilt: "Toggle 3D view", originGps: "Set nearest station from current location", origin: "Change origin station", swap: "Swap origin and destination", dest: "Change destination", spot: "Sightseeing spot details", bottom: "Origin, destination and actions", drawer: "Station board and alternatives", search: "Search railway, line or station", hist: "History", fav: "Favorite stations", recenter: "Show whole route" },
      "zh-TW": { close: "關閉", lang: "切換語言", map: "關東鐵路路線3D地圖", modes: "路線優先模式", spots: "顯示或隱藏觀光景點", tics: "顯示或隱藏旅遊服務中心", quest: "主題觀光回遊", route: "候選路線詳情", routeClose: "關閉路線詳情", tilt: "切換3D視角", originGps: "以目前位置設定最近車站", origin: "變更出發車站", swap: "交換出發地與目的地", dest: "變更目的地", spot: "觀光景點資訊", bottom: "出發地、目的地與操作", drawer: "車站看板與替代移動", search: "搜尋鐵路公司、路線或車站", hist: "紀錄", fav: "常用車站", recenter: "顯示整條路線" },
      "zh-CN": { close: "关闭", lang: "切换语言", map: "关东铁路线路3D地图", modes: "路线优先模式", spots: "显示或隐藏观光景点", tics: "显示或隐藏旅游咨询处", quest: "主题观光回游", route: "候选路线详情", routeClose: "关闭路线详情", tilt: "切换3D视角", originGps: "以当前位置设置最近车站", origin: "更改出发车站", swap: "交换出发地与目的地", dest: "更改目的地", spot: "观光景点信息", bottom: "出发地、目的地与操作", drawer: "车站看板与替代出行", search: "搜索铁路公司、线路或车站", hist: "历史", fav: "常用车站", recenter: "显示整条路线" },
      ko: { close: "닫기", lang: "언어 전환", map: "간토 철도 노선 3D 지도", modes: "경로 우선 모드", spots: "관광 명소 표시 전환", tics: "관광안내소 표시 전환", quest: "테마별 관광 순환", route: "후보 경로 상세", routeClose: "경로 상세 닫기", tilt: "3D 보기 전환", originGps: "현재 위치에서 가장 가까운 역 설정", origin: "출발역 변경", swap: "출발지와 목적지 바꾸기", dest: "목적지 변경", spot: "관광 명소 정보", bottom: "출발지, 목적지 및 조작", drawer: "역 전광판 및 대체 이동", search: "철도 회사, 노선, 역 검색", hist: "기록", fav: "자주 쓰는 역", recenter: "전체 경로 보기" }
    };
    var A = ARIA[currentLang] || ARIA.ja;
    function setA(id, attr, val) { var el = $(id); if (el) el.setAttribute(attr, val); }
    setA("spotClose", "aria-label", A.close);
    setA("pickerClose", "aria-label", A.close);
    setA("drawerClose", "aria-label", A.close);
    setA("routePanelClose", "aria-label", A.routeClose);
    setA("btnLang", "aria-label", A.lang); setA("btnLang", "title", A.lang); setA("langMenu", "aria-label", A.lang);
    var mapEl = $("map"); if (mapEl) mapEl.setAttribute("aria-label", A.map);
    setA("hudModes", "aria-label", A.modes);
    setA("btnSpots", "title", A.spots);
    setA("btnTics", "title", A.tics);
    setA("questRibbon", "aria-label", A.quest);
    setA("routePanel", "aria-label", A.route);
    setA("btnTilt", "aria-label", A.tilt); setA("btnTilt", "title", A.tilt);
    updateCompassLanguage();
    setA("btnOriginGps", "aria-label", A.originGps); setA("btnOriginGps", "title", A.originGps);
    setA("btnOrigin", "aria-label", A.origin);
    setA("btnSwap", "aria-label", A.swap); setA("btnSwap", "title", A.swap);
    setA("btnDest", "aria-label", A.dest);
    setA("spotCard", "aria-label", A.spot);
    var hb = document.querySelector(".hud-bottom"); if (hb) hb.setAttribute("aria-label", A.bottom);
    setA("drawer", "aria-label", A.drawer);
    setA("q", "aria-label", A.search);
    setA("histbar", "aria-label", A.hist);
    setA("favbar", "aria-label", A.fav);
    setA("btnRecenter", "aria-label", A.recenter); setA("btnRecenter", "title", A.recenter);
    var note = document.querySelector(".data-note");
    if (note) {
      var NOTES = {
        ja: "<b>データと注意事項</b><br>時刻表は公共交通オープンデータセンターのデータ、運行情報は ODPT 由来のリアルタイム運行情報と <a href='https://transit.yahoo.co.jp/diainfo/area/4' target='_blank' rel='noopener'>Yahoo!路線情報</a>、のりば番号は日本語版ウィキペディア（CC BY-SA 4.0）より取得しています。",
        en: "<b>Data and notes</b><br>Timetables come from the Public Transportation Open Data Center. Service status uses ODPT real-time information and <a href='https://transit.yahoo.co.jp/diainfo/area/4' target='_blank' rel='noopener'>Yahoo! Transit Information</a>. Platform numbers come from the Japanese Wikipedia (CC BY-SA 4.0).",
        "zh-TW": "<b>資料與注意事項</b><br>時刻表來自公共交通開放資料中心。運行資訊使用 ODPT 即時運行資訊與 <a href='https://transit.yahoo.co.jp/diainfo/area/4' target='_blank' rel='noopener'>Yahoo!路線資訊</a>。月台編號取自日文維基百科（CC BY-SA 4.0）。",
        "zh-CN": "<b>数据与注意事项</b><br>时刻表来自公共交通开放数据中心。运行信息使用 ODPT 实时运行信息与 <a href='https://transit.yahoo.co.jp/diainfo/area/4' target='_blank' rel='noopener'>Yahoo!线路信息</a>。站台编号取自日文维基百科（CC BY-SA 4.0）。",
        ko: "<b>데이터 및 주의사항</b><br>시간표는 대중교통 오픈데이터센터 자료입니다. 운행 정보는 ODPT 실시간 운행 정보와 <a href='https://transit.yahoo.co.jp/diainfo/area/4' target='_blank' rel='noopener'>Yahoo! 노선 정보</a>를 사용합니다. 승강장 번호는 일본어 위키백과(CC BY-SA 4.0)에서 가져옵니다."
      };
      var keep = "";
      var attr = note.querySelector("#dictAttr");
      var dv = note.querySelector("#dataver");
      note.innerHTML = (NOTES[currentLang] || NOTES.ja) + (attr ? attr.outerHTML : "") + (dv ? dv.outerHTML : "");
    }

    if ($("pickerTitle") && $("picker" ) && $("picker").hidden !== false) { /* keep */ }
    if ($("pickerTitle")) $("pickerTitle").textContent = { ja: "駅を選択", en: "Select station", "zh-TW": "選擇車站", "zh-CN": "选择车站", ko: "역 선택" }[currentLang];
    var modeEl = $("mode"); if (modeEl) modeEl.setAttribute("aria-label", { ja: "ダイヤ", en: "Timetable", "zh-TW": "時刻表", "zh-CN": "时刻表", ko: "시간표" }[currentLang]);
    if ($("btnSimToggle") && !state.simDelayLine) $("btnSimToggle").textContent = t("simStart");
    if ($("simNote") && !state.simDelayLine) $("simNote").textContent = { ja: "実運行には影響しません。審査・デモ用に第1路線の遅延時リカバリーを体験できます。", en: "Does not affect real operations. Try delay recovery on the first route for review and demos.", "zh-TW": "不影響實際運行。可供審查與展示，體驗第一條路線延誤時的應變。", "zh-CN": "不影响实际运行。可供审查与展示，体验第一条路线延误时的应对。", ko: "실제 운행에는 영향을 주지 않습니다. 심사·데모용으로 첫 번째 경로의 지연 시 대응을 체험할 수 있습니다." }[currentLang];
    if ($("altOriginRef")) $("altOriginRef").textContent = t("altRef", { st: state.origin ? trSt(state.origin.name) : "" });
    var altH = document.querySelector(".alt-section .alt-sec-head h3");
    if (altH) altH.textContent = { ja: "附近の別路線・他社駅（半径 1.2km）", en: "Nearby lines and stations of other operators (within 1.2 km)", "zh-TW": "附近的其他路線與其他公司車站（半徑 1.2 公里）", "zh-CN": "附近的其他线路与其他公司车站（半径 1.2 公里）", ko: "주변 다른 노선·다른 회사 역(반경 1.2km)" }[currentLang];

    var btnLang = $("btnLang");
    if (btnLang) btnLang.textContent = LANG_CODES[lang] || "JP";
    var menu = $("langMenu");
    if (menu) {
      Array.prototype.forEach.call(menu.querySelectorAll(".lang-opt"), function (b) {
        var on = b.getAttribute("data-lang") === lang;
        b.classList.toggle("on", on);
        b.setAttribute("aria-checked", on ? "true" : "false");
      });
    }
    var h1 = document.querySelector(".hud-title-box h1");
    if (h1) h1.textContent = t("appTitle");
    document.title = t("appTitle");
    var mMap = { fastest: "modeFastest", fewest: "modeFewest", lesswalk: "modeLesswalk" };
    Object.keys(mMap).forEach(function (k) {
      var el = document.querySelector('.mode-tab[data-mode="' + k + '"]');
      if (el) el.textContent = t(mMap[k]);
    });
    if ($("btnSpots")) $("btnSpots").textContent = t("btnSpots");
    if ($("btnTics")) $("btnTics").textContent = t("btnTics");
    refreshToiletsLanguage();
    var ql = document.querySelector(".qr-label"); if (ql) ql.textContent = t("questLabel");
    var qMap = { classic: "questClassic", shrine: "questShrine", neon: "questNeon" };
    Object.keys(qMap).forEach(function (k) {
      var el = document.querySelector('.quest-chip[data-quest="' + k + '"]');
      if (el) el.textContent = t(qMap[k]);
    });
    syncOutletBtn();
    var pt = document.querySelector(".panel-tag"); if (pt) pt.textContent = t("panelTag");
    var pf = document.querySelector(".panel-footnote"); if (pf) pf.textContent = t("panelFootnote");
    var oLbl = document.querySelector("#btnOrigin .od-lbl"); if (oLbl) oLbl.textContent = t("originLbl");
    var dLbl = document.querySelector("#btnDest .od-lbl"); if (dLbl) dLbl.textContent = t("destLbl");
    var bTxt = document.querySelector("#btnBoard .ap-text"); if (bTxt) bTxt.textContent = t("btnBoard");
    var aTxt = document.querySelector("#btnAlt .ap-text"); if (aTxt) aTxt.textContent = t("btnAlt");
    var chev = document.querySelector(".mrb-chevron"); if (chev) chev.textContent = t("details");
    if ($("tabBoard")) $("tabBoard").textContent = t("tabBoard");
    if ($("tabAlt")) $("tabAlt").textContent = t("tabAlt");
    if ($("tabData")) $("tabData").textContent = t("tabData");
    var bh = document.querySelector("#paneBoard .sechead h2"); if (bh) bh.textContent = t("boardHeading");
    if ($("nearbtn")) $("nearbtn").innerHTML = escHtml(t("nearStations")) + " <i>▾</i>";
    if ($("q")) $("q").setAttribute("placeholder", t("searchPlaceholder"));
    var ht = document.querySelector("#histbar .hist-t"); if (ht) ht.textContent = t("histLabel");
    var ft = document.querySelector("#favbar .hist-t"); if (ft) ft.textContent = t("favLabel");
    var mdMap = { auto: "modeAuto", wd: "modeWd", we: "modeWe" };
    Object.keys(mdMap).forEach(function (k) {
      var el = document.querySelector('#mode button[data-v="' + k + '"]');
      if (el) el.textContent = t(mdMap[k]);
    });
    if ($("refresh")) $("refresh").textContent = t("btnRefresh");
    if ($("favadd")) $("favadd").textContent = t("btnFavAdd");
    if ($("pickerInput")) $("pickerInput").setAttribute("placeholder", t("pickerPlaceholder"));
    if ($("pickerGpsBtn")) $("pickerGpsBtn").textContent = t("pickerGps");
    if ($("gpsSetOrigin")) $("gpsSetOrigin").textContent = t("gpsSetOrigin");
    if ($("gpsShowBoard")) $("gpsShowBoard").textContent = t("gpsShowBoard");
    if ($("gpsFollowBtn")) $("gpsFollowBtn").textContent = t("gpsResume");
    if ($("gpsStopBtn")) $("gpsStopBtn").textContent = t("gpsStop");
    if ($("mlbDetail")) $("mlbDetail").textContent = t("mlbDetail");
    if ($("mlbSetOrigin")) $("mlbSetOrigin").textContent = t("gpsSetOrigin");
    if ($("mlbSetDest")) $("mlbSetDest").textContent = t("setDestBtn");

    // Recompute route badges in active language & re-render visible views
    if (state.routes && state.routes.length && !state.activeQuest && !state.stopover) {
      assignRouteBadges(state.routes);
    }
    if (state.mapReady) paintMapRoutes();
    renderRoutePanel();
    updateLiveStatusBadge();
    if (gps.msg && Object.keys(I18N).some(function (k) { return I18N[k].gpsDenied === gps.msg; })) gps.msg = t("gpsDenied");
    if (gps.on || gps.msg) updateGpsUi();
    if (typeof lfPill !== "undefined" && lfPill && !lfPill.hidden && lfPill.dataset.layer) lfShow(lfPill.dataset.layer, lfPill.dataset.on === "1");
    if (state.mapReady) renderTouristSpots();
    if ($("spotCard") && !$("spotCard").hidden && state.openSpotId) {
      var openSp = spotById(state.openSpotId);
      if (openSp) openSpotCard(openSp);
    } else if ($("spotCard") && !$("spotCard").hidden && state.openTic) {
      openTicCard(state.openTic.tic, state.openTic.spotKey);
    }
    if ($("originLabel") && state.origin) $("originLabel").textContent = trSt(state.origin.name);
    if ($("destLabel") && state.dest) $("destLabel").textContent = trSt(state.dest.name);
    var ctrls = document.querySelectorAll("#paneBoard .controls label");
    if (ctrls[0] && ctrls[0].firstChild) ctrls[0].firstChild.textContent = t("lblOp");
    if (ctrls[1] && ctrls[1].firstChild) ctrls[1].firstChild.textContent = t("lblLine");
    if (ctrls[2] && ctrls[2].firstChild) ctrls[2].firstChild.textContent = t("lblSt");
    var mh = document.querySelector("#paneBoard .mode-hint"); if (mh) mh.textContent = t("modeHint");
    var pqLabels = document.querySelectorAll("#pickerQuick .pq-label");
    if (pqLabels[0]) pqLabels[0].textContent = t("pqFav");
    if (pqLabels[1]) pqLabels[1].textContent = t("pqHist");
    if (pqLabels[2]) pqLabels[2].textContent = t("pqHubs");
    var simTag = document.querySelector("#simControlBar .sim-tag"); if (simTag) simTag.textContent = t("simTag");
    var altH3 = document.querySelector("#paneAlt .alt-sec-head h3"); if (altH3) altH3.textContent = t("altSecHead");
    updateOdptPill();
    if (typeof updateSampleTag === "function") updateSampleTag();
    if (window.DKT && window.DKT.refreshLang) window.DKT.refreshLang();
    localizeDataPane();
    if (window.DKT_LASTMILE && window.DKT_LASTMILE.refreshLanguage) window.DKT_LASTMILE.refreshLanguage();
    if ($("paneAlt") && !$("paneAlt").hidden) renderAltMobility();
    renderDrawerLockers();
    if (typeof walkState !== "undefined" && walkState && walkState.active) { syncWalkOdLabels(); renderWalkBar(); }
    if (mapBoardStation) { updateMapBoardHeader(); renderMapBoardLines(); renderMapBoardBody(); }
    if (typeof refreshTapCardLang === "function") refreshTapCardLang();
    if (typeof renderGpsHelpCard === "function" && $("gpsHelpCard")) renderGpsHelpCard();
    // Guard: the initial applyLanguage() call can run before these vars are initialised.
    if (airportMarkers && airportBoard) {
      refreshAirportMarkers();
      if (airportBoard.id) renderAirportBoard(false);
    }
  }
  window.addEventListener("dkt-dict-ready", function () { applyLanguage(currentLang); });


  // Curated Tokyo tourist spots with accurate coordinates & nearest station
  var SPOT_META = {"akiba":{"hours":{"ja":"店舗により異なる（多くは10:00/11:00–20:00頃）。日曜の中央通り歩行者天国13:00–17:00（10–3月）／18:00（4–9月）","en":"Varies by shop (mostly around 10:00/11:00–20:00). Sunday pedestrian zone on Chuo-dori 13:00–17:00 (Oct–Mar) / 18:00 (Apr–Sep)","zh-TW":"店舖各自（多為10:00/11:00–20:00左右）；週日中央通步行者天國13:00–17:00（10–3月）／18:00（4–9月）","zh-CN":"店铺各自（多为10:00/11:00–20:00左右）；周日中央通步行街13:00–17:00（10–3月）／18:00（4–9月）","ko":"점포마다 다름(대부분 10:00/11:00–20:00경). 일요일 주오도리 보행자 천국 13:00–17:00(10–3월) / 18:00(4–9월)"},"url":"https://akiba.or.jp/","highlights":{"ja":"電気街やアニメ・ゲームの専門店を巡り、日曜午後は歩行者天国の中央通りを歩く。","en":"Browse the electronics district and anime and game shops, and walk Chuo-dori during the Sunday afternoon pedestrian zone.","zh-TW":"逛電器街與動畫、遊戲專門店，週日下午可在行人徒步區的中央通散步。","zh-CN":"逛电器街与动画、游戏专门店，周日下午可在步行街的中央通散步。","ko":"전자상가와 애니메이션·게임 전문점을 둘러보고, 일요일 오후에는 보행자 천국이 되는 주오도리를 걷는다."},"bestTime":{"ja":"昼〜午後","en":"Midday to afternoon","zh-TW":"中午至下午","zh-CN":"中午至下午","ko":"낮~오후"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":1},"ameyoko":{"hours":{"ja":"店舗により異なる。多くは10:00–19:00/20:00頃、飲食店は遅め","en":"Varies by shop; most around 10:00–19:00/20:00, restaurants later","zh-TW":"店舖各自，多數約10:00–19:00/20:00，飲食店較晚","zh-CN":"店铺各自，多数约10:00–19:00/20:00，餐饮店较晚","ko":"점포마다 다름. 대부분 10:00–19:00/20:00경, 음식점은 더 늦게까지"},"url":"http://www.ameyoko.net/","highlights":{"ja":"アメ横の活気ある通りで食べ歩きや買い物を楽しみ、上野の表通りとハシゴする。","en":"Enjoy street food and shopping along the lively Ameyoko lanes, then continue to Ueno's main streets.","zh-TW":"在熱鬧的阿美橫町邊走邊吃、購物，再順遊上野主要街道。","zh-CN":"在热闹的阿美横町边走边吃、购物，再顺游上野主要街道。","ko":"활기찬 아메요코 거리에서 먹거리와 쇼핑을 즐기고, 우에노 큰길도 함께 둘러본다."},"bestTime":{"ja":"昼〜午後","en":"Midday to afternoon","zh-TW":"中午至下午","zh-CN":"中午至下午","ko":"낮~오후"},"stay":{"ja":"約1時間","en":"About 1 hr","zh-TW":"約1小時","zh-CN":"约1小时","ko":"약 1시간"},"walkMin":4},"azabudai_hills":{"hours":{"ja":"ショップ11:00–20:00、レストラン11:00–23:00、Market 10:00–20:00。teamLab Borderlessは通常8:30–21:00（最終入館20:30、日により変動）。店舗により異なる","en":"Shops 11:00–20:00, restaurants 11:00–23:00, Market 10:00–20:00. teamLab Borderless usually 8:30–21:00 (last entry 20:30, varies by day). Varies by shop","zh-TW":"商店11:00–20:00、餐廳11:00–23:00、Market 10:00–20:00；teamLab Borderless通常8:30–21:00（最終入館20:30，依日異動）；店舖各自","zh-CN":"商店11:00–20:00、餐厅11:00–23:00、Market 10:00–20:00；teamLab Borderless通常8:30–21:00（最后入馆20:30，依日期变动）；店铺各自","ko":"상점 11:00–20:00, 레스토랑 11:00–23:00, Market 10:00–20:00. teamLab Borderless 보통 8:30–21:00(최종 입장 20:30, 날짜별 변동). 점포마다 다름"},"url":"https://www.azabudai-hills.com/","highlights":{"ja":"teamLab Borderlessで作品の中を歩き回り、中央広場や庭園、ショップを巡る。","en":"Wander through the artworks at teamLab Borderless, then explore the central plaza, gardens and shops.","zh-TW":"在teamLab Borderless中穿梭於作品之間，再逛中央廣場、庭園與商店。","zh-CN":"在teamLab Borderless中穿梭于作品之间，再逛中央广场、庭园与商店。","ko":"팀랩 보더리스에서 작품 속을 거닐고, 중앙 광장과 정원, 숍을 둘러본다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":8},"edotokyo_museum":{"hours":{"ja":"9:30–17:30（土曜は19:30まで）、最終入館は閉館30分前。月曜休館（祝日の場合は翌平日）、年末年始休館","en":"9:30–17:30 (until 19:30 on Saturdays), last entry 30 min before closing. Closed Mondays (following weekday if Monday is a holiday) and New Year holidays","zh-TW":"9:30–17:30（週六至19:30），最終入館閉館前30分；週一休（祝日順延翌平日）、年末年始休","zh-CN":"9:30–17:30（周六至19:30），最后入馆为闭馆前30分钟；周一闭馆（节假日顺延至下一个工作日）、年末年初闭馆","ko":"9:30–17:30(토요일은 19:30까지), 최종 입관은 폐관 30분 전. 월요일 휴관(공휴일이면 다음 평일), 연말연시 휴관"},"url":"https://www.edo-tokyo-museum.or.jp/","highlights":{"ja":"実物大の日本橋の復元や江戸の町並みの展示を歩き、両国の相撲の街の雰囲気も味わう。","en":"Walk through the full-scale replica of Nihonbashi and exhibits of Edo streets, and enjoy the sumo-town atmosphere of Ryogoku.","zh-TW":"參觀實物大小的日本橋復原與江戶街景展示，感受兩國相撲之町的氛圍。","zh-CN":"参观实物大小的日本桥复原与江户街景展示，感受两国相扑之町的氛围。","ko":"실물 크기로 복원된 니혼바시와 에도 거리 전시를 둘러보고, 료고쿠 스모 거리의 분위기도 느낀다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":2},"ghibli_inokashira":{"hours":{"ja":"ジブリ美術館10:00–18:00、指定入場10:00–16:00の毎時。火曜休館（長期休館あり）。井の頭公園は常時開放","en":"Ghibli Museum 10:00–18:00, timed entry hourly 10:00–16:00. Closed Tuesdays (plus longer closures). Inokashira Park is always open","zh-TW":"吉卜力美術館10:00–18:00，指定入場10:00–16:00每小時一梯；週二休（另有長期休館）；井之頭公園常時開放","zh-CN":"吉卜力美术馆10:00–18:00，指定入场10:00–16:00每小时一场；周二闭馆（另有长期闭馆）；井之头公园全天开放","ko":"지브리 미술관 10:00–18:00, 지정 입장 10:00–16:00 매시 정각. 화요일 휴관(장기 휴관 있음). 이노카시라 공원은 상시 개방"},"url":"https://www.ghibli-museum.jp/","highlights":{"ja":"予約した時間にジブリ美術館を見学し、井の頭公園の池のほとりを散歩する。","en":"Visit the Ghibli Museum at your reserved time, then stroll along the pond in Inokashira Park.","zh-TW":"在預約的時段參觀吉卜力美術館，再沿井之頭公園的池畔散步。","zh-CN":"在预约的时段参观吉卜力美术馆，再沿井之头公园的池畔散步。","ko":"예약한 시간에 지브리 미술관을 관람하고, 이노카시라 공원의 연못가를 산책한다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":18,"accessNote":{"ja":"吉祥寺駅から井の頭公園内の美術館付近までの徒歩ルートの目安。公式案内では三鷹駅から徒歩約15分。","en":"Walking-route estimate from Kichijoji Station to the museum inside Inokashira Park; the official guide says about 15 min on foot from Mitaka Station.","zh-TW":"從吉祥寺站到井之頭公園內美術館附近的徒步路線估算；官方說明為從三鷹站步行約15分。","zh-CN":"从吉祥寺站到井之头公园内美术馆附近的徒步路线估算；官方说明为从三鹰站步行约15分钟。","ko":"기치조지역에서 이노카시라 공원 안 미술관 부근까지의 도보 경로 기준. 공식 안내는 미타카역에서 도보 약 15분."}},"ginza":{"hours":{"ja":"店舗により異なる。中央通り歩行者天国は土日・祝日12:00–17:00（10–3月）／18:00（4–9月）","en":"Varies by shop. Chuo-dori pedestrian zone on weekends and holidays 12:00–17:00 (Oct–Mar) / 18:00 (Apr–Sep)","zh-TW":"店舖各自；中央通步行者天國週六日・祝日12:00–17:00（10–3月）／18:00（4–9月）","zh-CN":"店铺各自；中央通步行街周六日・节假日12:00–17:00（10–3月）／18:00（4–9月）","ko":"점포마다 다름. 주오도리 보행자 천국은 주말·공휴일 12:00–17:00(10–3월) / 18:00(4–9월)"},"url":"https://www.ginza.jp/","highlights":{"ja":"中央通りの百貨店やブランド店を巡り、週末の歩行者天国で通りを歩く。","en":"Visit the department stores and boutiques on Chuo-dori, and stroll the street during the weekend pedestrian zone.","zh-TW":"逛中央通的百貨公司與品牌店，週末可在行人徒步區散步。","zh-CN":"逛中央通的百货公司与品牌店，周末可在步行街散步。","ko":"주오도리의 백화점과 브랜드 숍을 둘러보고, 주말 보행자 천국에서 거리를 걷는다."},"bestTime":{"ja":"午後〜夕方","en":"Afternoon to evening","zh-TW":"下午至傍晚","zh-CN":"下午至傍晚","ko":"오후~저녁"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":1},"gyoen":{"hours":{"ja":"9:00–16:30（10/1–3/14）、9:00–18:00（3/15–9/30、6/11–7/31は19:00まで）、最終入園は閉園30分前。月曜休園（祝日の場合は翌平日）、12/29–1/3休園","en":"9:00–16:30 (Oct 1–Mar 14), 9:00–18:00 (Mar 15–Sep 30; until 19:00 Jun 11–Jul 31), last entry 30 min before closing. Closed Mondays (following weekday if a holiday) and Dec 29–Jan 3","zh-TW":"9:00–16:30（10/1–3/14）、9:00–18:00（3/15–9/30，6/11–7/31至19:00），最終入園閉園前30分；週一休（祝日順延翌平日）、12/29–1/3休","zh-CN":"9:00–16:30（10/1–3/14）、9:00–18:00（3/15–9/30，6/11–7/31至19:00），最后入园为闭园前30分钟；周一闭园（节假日顺延至下一个工作日）、12/29–1/3闭园","ko":"9:00–16:30(10/1–3/14), 9:00–18:00(3/15–9/30, 6/11–7/31은 19:00까지), 최종 입장은 폐원 30분 전. 월요일 휴원(공휴일이면 다음 평일), 12/29–1/3 휴원"},"url":"https://policies.env.go.jp/national-garden/shinjukugyoen/","highlights":{"ja":"日本庭園、イギリス風景式庭園、フランス式整形庭園を巡り、春は桜、秋は紅葉を楽しむ。","en":"Explore the Japanese, English landscape and French formal gardens, with cherry blossoms in spring and foliage in autumn.","zh-TW":"遊覽日本庭園、英式風景庭園與法式整形庭園，春天賞櫻、秋天賞楓。","zh-CN":"游览日本庭园、英式风景庭园与法式整形庭园，春天赏樱、秋天赏枫。","ko":"일본 정원, 영국 풍경식 정원, 프랑스 정형식 정원을 둘러보고, 봄에는 벚꽃, 가을에는 단풍을 즐긴다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":7},"haneda":{"hours":{"ja":"展望デッキ：第1・第2ターミナル6:30–22:00、第3ターミナル24時間","en":"Observation decks: Terminals 1 and 2 6:30–22:00, Terminal 3 open 24 hours","zh-TW":"展望台：第1・第2航廈6:30–22:00，第3航廈24小時","zh-CN":"观景台：第1・第2航站楼6:30–22:00，第3航站楼24小时","ko":"전망대: 제1·제2터미널 6:30–22:00, 제3터미널 24시간"},"url":"https://tokyo-haneda.com/","highlights":{"ja":"展望デッキから飛行機の離着陸を眺め、江戸の町並みを再現した館内施設を楽しむ。","en":"Watch planes take off and land from the observation decks, and enjoy the terminal areas recreating old Edo streets.","zh-TW":"從展望台觀看飛機起降，並逛逛重現江戶街景的航廈設施。","zh-CN":"从展望台观看飞机起降，并逛逛重现江户街景的航站楼设施。","ko":"전망 데크에서 비행기의 이착륙을 보고, 에도 거리 풍경을 재현한 터미널 시설을 즐긴다."},"bestTime":{"ja":"午後〜夕方","en":"Afternoon to evening","zh-TW":"下午至傍晚","zh-CN":"下午至傍晚","ko":"오후~저녁"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":15},"imperial":{"hours":{"ja":"皇居東御苑は9:00開園、閉園は季節により16:00–18:00（最終入園は閉園30分前）。月曜・金曜休園（祝日などは例外）、12/28–1/3休園","en":"Imperial Palace East Gardens open 9:00; closing 16:00–18:00 by season (last entry 30 min before closing). Closed Mondays and Fridays (exceptions such as holidays) and Dec 28–Jan 3","zh-TW":"皇居東御苑9:00開園，閉園依季節16:00–18:00（最終入園閉園前30分）；週一・週五休（祝日等例外）、12/28–1/3休","zh-CN":"皇居东御苑9:00开园，闭园依季节16:00–18:00（最后入园为闭园前30分钟）；周一・周五闭园（节假日等例外）、12/28–1/3闭园","ko":"고쿄 히가시교엔 9:00 개원, 폐원은 계절에 따라 16:00–18:00(최종 입장은 폐원 30분 전). 월요일·금요일 휴원(공휴일 등 예외), 12/28–1/3 휴원"},"url":"https://www.kunaicho.go.jp/visit/higashigyoen/index.html","highlights":{"ja":"東京駅丸の内駅舎の赤レンガを眺め、皇居外苑や皇居東御苑を散策する。","en":"Admire the red-brick Marunouchi building of Tokyo Station, then stroll the Imperial Palace Outer Gardens or East Gardens.","zh-TW":"欣賞東京站丸之內站舍的紅磚建築，再散步皇居外苑或皇居東御苑。","zh-CN":"欣赏东京站丸之内站舍的红砖建筑，再散步皇居外苑或皇居东御苑。","ko":"도쿄역 마루노우치 역사의 붉은 벽돌을 보고, 고쿄 외원이나 고쿄 히가시교엔을 산책한다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":1},"kabukicho":{"hours":{"ja":"店舗により異なる。飲食・娯楽店の多くは深夜まで営業","en":"Varies by shop; many restaurants and entertainment venues stay open late","zh-TW":"店舖各自，許多餐飲・娛樂店營業至深夜","zh-CN":"店铺各自，许多餐饮・娱乐店营业至深夜","ko":"점포마다 다름. 많은 음식점·오락 시설이 심야까지 영업"},"url":"https://www.kabukicho.or.jp/","highlights":{"ja":"ゴジラヘッドやネオンの街並みを眺め、映画館や飲食店が集まる夜の繁華街を歩く。","en":"See the Godzilla head and neon streets, and walk the night entertainment district of cinemas and restaurants.","zh-TW":"欣賞哥吉拉頭像與霓虹街景，漫步電影院與餐廳聚集的夜晚鬧區。","zh-CN":"欣赏哥斯拉头像与霓虹街景，漫步电影院与餐厅聚集的夜晚闹区。","ko":"고질라 머리와 네온 거리 풍경을 보고, 영화관과 음식점이 모인 밤의 번화가를 걷는다."},"bestTime":{"ja":"夜","en":"Night","zh-TW":"夜晚","zh-CN":"夜晚","ko":"밤"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":5},"kabukiza":{"hours":{"ja":"公演は月により異なる：二部制は11:00・16:30開演、三部制は11:00・14:30・18:00開演。毎月約2日休演","en":"Performances vary by month: two-part days start 11:00 and 16:30, three-part days start 11:00, 14:30 and 18:00. About 2 days off each month","zh-TW":"公演依月而定：二部制11:00・16:30開演，或三部制11:00・14:30・18:00開演；每月休演約2日","zh-CN":"公演依月份而定：两部制11:00・16:30开演，或三部制11:00・14:30・18:00开演；每月约2天休演","ko":"공연은 월별로 다름: 2부제는 11:00·16:30 개연, 3부제는 11:00·14:30·18:00 개연. 매월 약 2일 휴연"},"url":"https://www.kabuki-bito.jp/theaters/kabukiza","highlights":{"ja":"歌舞伎の公演を観るほか、一幕だけ観られる「一幕見席」も利用できる。","en":"Watch a kabuki performance, or use the hitomaku-mi seats to see just a single act.","zh-TW":"除了欣賞歌舞伎公演，也可利用只看一幕的「一幕見席」。","zh-CN":"除了欣赏歌舞伎公演，也可利用只看一幕的“一幕见席”。","ko":"가부키 공연을 보는 것 외에, 한 막만 볼 수 있는 '히토마쿠미' 좌석도 이용할 수 있다."},"bestTime":{"ja":"昼〜午後","en":"Midday to afternoon","zh-TW":"中午至下午","zh-CN":"中午至下午","ko":"낮~오후"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":1},"kappabashi":{"hours":{"ja":"店舗により異なる。多くは9:00/10:00–17:00頃。日曜・祝日は約7割の店が休み","en":"Varies by shop; most around 9:00/10:00–17:00. About 70% of shops close on Sundays and holidays","zh-TW":"店舖各自，多數約9:00/10:00–17:00；週日・祝日約七成店家休息","zh-CN":"店铺各自，多数约9:00/10:00–17:00；周日・节假日约七成店铺休息","ko":"점포마다 다름. 대부분 9:00/10:00–17:00경. 일요일·공휴일에는 약 70%의 점포가 휴무"},"url":"https://www.kappabashi.or.jp/","highlights":{"ja":"包丁や食器、食品サンプルの専門店を見て回り、合羽橋のシンボル「ニイミの巨大コック人形」を探す。","en":"Browse shops for knives, tableware and food samples, and look for the giant chef figure that is a symbol of Kappabashi.","zh-TW":"逛菜刀、餐具與食品模型專門店，尋找合羽橋的象徵「巨大廚師人偶」。","zh-CN":"逛菜刀、餐具与食品模型专门店，寻找合羽桥的象征“巨大厨师人偶”。","ko":"식칼, 식기, 식품 샘플 전문점을 둘러보고, 갓파바시의 상징인 거대 요리사 인형을 찾아본다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"約1時間","en":"About 1 hr","zh-TW":"約1小時","zh-CN":"约1小时","ko":"약 1시간"},"walkMin":13},"meiji":{"hours":{"ja":"日の出に開門、日の入りに閉門。月により約5:00–6:40開門、16:00–18:30閉門。年中無休","en":"Opens at sunrise and closes at sunset, roughly 5:00–6:40 opening and 16:00–18:30 closing depending on the month. Open daily","zh-TW":"日出開門・日落閉門，依月約5:00–6:40開、16:00–18:30閉；全年無休","zh-CN":"日出开门・日落关门，依月份约5:00–6:40开、16:00–18:30关；全年无休","ko":"일출에 개문, 일몰에 폐문. 월에 따라 약 5:00–6:40 개문, 16:00–18:30 폐문. 연중무휴"},"url":"https://www.meijijingu.or.jp/","highlights":{"ja":"大きな鳥居をくぐり、森の参道を歩いて本殿に参拝し、奉納された酒樽の壁を見る。","en":"Pass through the great torii, walk the forest approach to the main hall, and see the wall of donated sake barrels.","zh-TW":"穿過大鳥居，沿著森林參道參拜本殿，欣賞供奉的酒桶牆。","zh-CN":"穿过大鸟居，沿着森林参道参拜本殿，欣赏供奉的酒桶墙。","ko":"큰 도리이를 지나 숲속 참배길을 걸어 본전을 참배하고, 봉납된 술통 벽을 본다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"1〜1.5時間","en":"1–1.5 hrs","zh-TW":"1〜1.5小時","zh-CN":"1〜1.5小时","ko":"1~1.5시간"},"walkMin":16},"mt_takao":{"hours":{"ja":"登山道は常時通行可。ケーブルカーは8:00から、最終便は月により17:15–18:30。リフト9:00–16:00/16:30","en":"Trails always accessible. Cable car from 8:00, last departure 17:15–18:30 depending on the month. Chair lift 9:00–16:00/16:30","zh-TW":"登山道常時可入；纜車8:00起，末班依月17:15–18:30；吊椅9:00–16:00/16:30","zh-CN":"登山道全天可进入；缆车8:00起，末班依月份17:15–18:30；吊椅9:00–16:00/16:30","ko":"등산로는 상시 이용 가능. 케이블카 8:00부터, 막차는 월에 따라 17:15–18:30. 리프트 9:00–16:00/16:30"},"url":"https://www.takaotozan.co.jp/timeprice/","highlights":{"ja":"ケーブルカーやリフトで中腹へ上がり、山頂から富士山や関東平野を眺める。","en":"Ride the cable car or chair lift partway up, then see Mt. Fuji and the Kanto Plain from the summit.","zh-TW":"搭乘纜車或吊椅上到半山腰，從山頂眺望富士山與關東平原。","zh-CN":"乘坐缆车或吊椅上到半山腰，从山顶眺望富士山与关东平原。","ko":"케이블카나 리프트로 중턱까지 올라가, 정상에서 후지산과 간토 평야를 바라본다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"半日","en":"Half a day","zh-TW":"半天","zh-CN":"半天","ko":"반나절"},"walkMin":50,"accessNote":{"ja":"高尾山口駅から山頂付近の座標までの徒歩ルートの目安。ケーブルカー・リフト利用で短縮できる。","en":"Walking-route estimate from Takaosanguchi Station to the summit area; the cable car or chair lift shortens the climb.","zh-TW":"從高尾山口站到山頂附近座標的徒步路線估算；搭乘纜車或吊椅可縮短路程。","zh-CN":"从高尾山口站到山顶附近坐标的徒步路线估算；乘坐缆车或吊椅可缩短路程。","ko":"다카오산구치역에서 정상 부근 좌표까지의 도보 경로 기준. 케이블카나 리프트를 이용하면 줄일 수 있다."}},"nact":{"hours":{"ja":"10:00–18:00（最終入館17:30）、企画展開催中の金曜・土曜は20:00まで（最終19:30）。火曜休館（祝日の場合は翌平日）、年末年始休館","en":"10:00–18:00 (last entry 17:30); until 20:00 on Fridays and Saturdays during special exhibitions (last entry 19:30). Closed Tuesdays (following weekday if a holiday) and New Year holidays","zh-TW":"10:00–18:00（最終入館17:30），企劃展期週五・六至20:00（最終19:30）；週二休（祝日順延翌平日）、年末年始休","zh-CN":"10:00–18:00（最后入馆17:30），企划展期间周五・周六至20:00（最后入馆19:30）；周二闭馆（节假日顺延至下一个工作日）、年末年初闭馆","ko":"10:00–18:00(최종 입관 17:30), 기획전 기간 금요일·토요일은 20:00까지(최종 19:30). 화요일 휴관(공휴일이면 다음 평일), 연말연시 휴관"},"url":"https://www.nact.jp/","highlights":{"ja":"黒川紀章設計の波打つガラスの外観を眺め、開催中の企画展を鑑賞する。","en":"Admire the wavy glass facade designed by Kisho Kurokawa and see the current exhibitions.","zh-TW":"欣賞黑川紀章設計的波浪玻璃外觀，並參觀正在展出的企劃展。","zh-CN":"欣赏黑川纪章设计的波浪玻璃外观，并参观正在展出的企划展。","ko":"구로카와 기쇼가 설계한 물결치는 유리 외관을 보고, 개최 중인 기획전을 감상한다."},"bestTime":{"ja":"昼〜午後","en":"Midday to afternoon","zh-TW":"中午至下午","zh-CN":"中午至下午","ko":"낮~오후"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":6},"odaiba":{"hours":{"ja":"東京ビッグサイト8:00–22:00、展示会・イベントの時間は主催者により異なる。不定休","en":"Tokyo Big Sight 8:00–22:00; exhibition and event hours vary by organizer. Irregular closing days","zh-TW":"東京國際展示場8:00–22:00，展覽・活動時間依主辦單位；不定休","zh-CN":"东京国际展示场8:00–22:00，展览・活动时间依主办方而定；不定期休息","ko":"도쿄 빅사이트 8:00–22:00, 전시회·이벤트 시간은 주최자에 따라 다름. 부정기 휴무"},"url":"https://www.bigsight.jp/","highlights":{"ja":"東京ビッグサイト周辺を歩き、自由の女神像とレインボーブリッジ、湾岸の夜景を楽しむ。","en":"Walk around Tokyo Big Sight and enjoy the Statue of Liberty, Rainbow Bridge and the bay night view.","zh-TW":"在東京國際展示場周邊散步，欣賞自由女神像、彩虹大橋與灣岸夜景。","zh-CN":"在东京国际展示场周边散步，欣赏自由女神像、彩虹大桥与湾岸夜景。","ko":"도쿄 빅사이트 주변을 걸으며 자유의 여신상과 레인보우 브리지, 만의 야경을 즐긴다."},"bestTime":{"ja":"午後〜夕方","en":"Afternoon to evening","zh-TW":"下午至傍晚","zh-CN":"下午至傍晚","ko":"오후~저녁"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":10},"odaiba_marine_park":{"hours":{"ja":"常時開放（24時間）","en":"Always open (24 hours)","zh-TW":"常時開放（24小時）","zh-CN":"全天开放（24小时）","ko":"상시 개방(24시간)"},"url":"https://www.tptc.co.jp/park/01_02","highlights":{"ja":"砂浜からレインボーブリッジと自由の女神像を眺め、夜はライトアップを楽しむ。","en":"See the Rainbow Bridge and Statue of Liberty from the beach, and enjoy the illumination at night.","zh-TW":"從沙灘眺望彩虹大橋與自由女神像，夜晚欣賞燈光。","zh-CN":"从沙滩眺望彩虹大桥与自由女神像，夜晚欣赏灯光。","ko":"백사장에서 레인보우 브리지와 자유의 여신상을 바라보고, 밤에는 라이트업을 즐긴다."},"bestTime":{"ja":"夕方〜夜（日没前後）","en":"Evening (around sunset)","zh-TW":"傍晚至夜晚（日落前後）","zh-CN":"傍晚至夜晚（日落前后）","ko":"저녁~밤(해 질 무렵)"},"stay":{"ja":"約1時間","en":"About 1 hr","zh-TW":"約1小時","zh-CN":"约1小时","ko":"약 1시간"},"walkMin":6},"omotesando":{"hours":{"ja":"店舗により異なる","en":"Varies by shop","zh-TW":"店舖各自","zh-CN":"店铺各自","ko":"점포마다 다름"},"url":"https://omotesando.or.jp/","highlights":{"ja":"ケヤキ並木の通りを歩き、表参道ヒルズや建築の美しいブランド店を見て回る。","en":"Walk the zelkova-lined avenue and see Omotesando Hills and architecturally striking boutiques.","zh-TW":"漫步櫸木林蔭大道，欣賞表參道之丘與建築優美的品牌店。","zh-CN":"漫步榉木林荫大道，欣赏表参道之丘与建筑优美的品牌店。","ko":"느티나무 가로수길을 걸으며 오모테산도 힐스와 건축이 아름다운 브랜드 숍을 둘러본다."},"bestTime":{"ja":"午後〜夕方","en":"Afternoon to evening","zh-TW":"下午至傍晚","zh-CN":"下午至傍晚","ko":"오후~저녁"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":4},"pokepark_kanto":{"hours":{"ja":"2026/10–2027/1は11:00–19:00、2027/2以降は10:00–18:00（7–9月は12:00–20:00）。不定休、事前チケット購入制","en":"Oct 2026–Jan 2027 11:00–19:00; from Feb 2027 10:00–18:00 (Jul–Sep 12:00–20:00). Irregular closing days; advance tickets required","zh-TW":"2026/10–2027/1 11:00–19:00，2027/2起10:00–18:00（7–9月12:00–20:00）；不定休，事先購票","zh-CN":"2026/10–2027/1 11:00–19:00，2027/2起10:00–18:00（7–9月12:00–20:00）；不定期休息，需提前购票","ko":"2026/10–2027/1 11:00–19:00, 2027/2부터 10:00–18:00(7–9월 12:00–20:00). 부정기 휴무, 사전 티켓 구매 필요"},"url":"https://www.pokepark-kanto.co.jp/","highlights":{"ja":"ポケモンの世界を再現した屋外エリアを歩き、ポケモンたちとの出会いやアトラクションを楽しむ。","en":"Walk through outdoor areas recreating the world of Pokémon, meeting Pokémon and enjoying the attractions.","zh-TW":"漫步重現寶可夢世界的戶外區域，與寶可夢相遇並體驗各項設施。","zh-CN":"漫步重现宝可梦世界的户外区域，与宝可梦相遇并体验各项设施。","ko":"포켓몬 세계를 재현한 야외 구역을 걸으며 포켓몬과의 만남과 어트랙션을 즐긴다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"半日","en":"Half a day","zh-TW":"半天","zh-CN":"半天","ko":"반나절"},"walkMin":18},"roppongi_hills":{"hours":{"ja":"Tokyo City View 10:00–22:00（最終入館21:30）","en":"Tokyo City View 10:00–22:00 (last entry 21:30)","zh-TW":"Tokyo City View 10:00–22:00（最終入館21:30）","zh-CN":"Tokyo City View 10:00–22:00（最后入馆21:30）","ko":"Tokyo City View 10:00–22:00(최종 입장 21:30)"},"url":"https://www.roppongihills.com/","highlights":{"ja":"東京シティビューから東京タワーと夜景を眺め、屋上のスカイデッキにも上がる。","en":"See Tokyo Tower and the night view from Tokyo City View, and go up to the rooftop Sky Deck.","zh-TW":"從Tokyo City View眺望東京鐵塔與夜景，也可登上屋頂的Sky Deck。","zh-CN":"从Tokyo City View眺望东京铁塔与夜景，也可登上屋顶的Sky Deck。","ko":"도쿄 시티 뷰에서 도쿄 타워와 야경을 보고, 옥상 스카이 데크에도 올라간다."},"bestTime":{"ja":"夕方〜夜（日没前後）","en":"Evening (around sunset)","zh-TW":"傍晚至夜晚（日落前後）","zh-CN":"傍晚至夜晚（日落前后）","ko":"저녁~밤(해 질 무렵)"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":6},"senkyaku_banrai":{"hours":{"ja":"飲食は多くが10:00–22:00、物販10:00–18:00、足湯9:00–22:00、温浴24時間。年中無休（店舗により異なる）","en":"Most restaurants 10:00–22:00, shops 10:00–18:00, foot bath 9:00–22:00, baths 24 hours. Open daily (varies by shop)","zh-TW":"餐飲多為10:00–22:00、物販10:00–18:00、足湯9:00–22:00、溫浴24小時；全年無休（店舖各自）","zh-CN":"餐饮多为10:00–22:00、商品销售10:00–18:00、足汤9:00–22:00、温泉浴池24小时；全年无休（店铺各自）","ko":"음식점은 대부분 10:00–22:00, 상점 10:00–18:00, 족욕 9:00–22:00, 목욕 시설 24시간. 연중무휴(점포마다 다름)"},"url":"https://www.toyosu-senkyakubanrai.jp/","highlights":{"ja":"江戸の街並みを再現した横丁で食事や買い物を楽しみ、足湯でひと休みする。","en":"Eat and shop in the alleys recreating Edo streets, and rest at the foot bath.","zh-TW":"在重現江戶街景的橫巷中用餐購物，並在足湯稍作休息。","zh-CN":"在重现江户街景的横巷中用餐购物，并在足汤稍作休息。","ko":"에도 거리 풍경을 재현한 골목에서 식사와 쇼핑을 즐기고, 족욕으로 잠시 쉰다."},"bestTime":{"ja":"昼〜夜","en":"Midday to night","zh-TW":"中午至夜晚","zh-CN":"中午至夜晚","ko":"낮~밤"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":3},"sensoji":{"hours":{"ja":"本堂6:00–17:00（10–3月は6:30開門）。境内は常時参拝可、仲見世は店舗により異なる","en":"Main hall 6:00–17:00 (opens 6:30 Oct–Mar). Grounds always accessible; Nakamise shops vary","zh-TW":"本堂6:00–17:00（10–3月6:30開堂）；境內常時可入，仲見世店舖各自","zh-CN":"正殿6:00–17:00（10–3月6:30开门）；院内全天可进入，仲见世店铺各自","ko":"본당 6:00–17:00(10–3월은 6:30 개당). 경내는 상시 참배 가능, 나카미세는 점포마다 다름"},"url":"https://www.senso-ji.jp/","highlights":{"ja":"雷門で写真を撮り、仲見世通りで人形焼などを食べ歩き、本堂と五重塔を参拝する。","en":"Photograph Kaminarimon, snack on ningyo-yaki along Nakamise, and visit the main hall and five-story pagoda.","zh-TW":"在雷門拍照，在仲見世通邊走邊吃人形燒等點心，再參拜本堂與五重塔。","zh-CN":"在雷门拍照，在仲见世通边走边吃人形烧等点心，再参拜本堂与五重塔。","ko":"가미나리몬에서 사진을 찍고, 나카미세도리에서 닌교야키 등을 먹으며 걷고, 본당과 오층탑을 참배한다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":7},"shibuya":{"hours":{"ja":"常時開放（公道）","en":"Always open (public street)","zh-TW":"常時開放（公道）","zh-CN":"全天开放（公共道路）","ko":"상시 개방(공공 도로)"},"url":"https://www.gotokyo.org/jp/spot/78/index.html","highlights":{"ja":"スクランブル交差点を渡り、忠犬ハチ公像で待ち合わせ、周辺の展望スポットから人波を見下ろす。","en":"Cross the scramble crossing, meet at the Hachiko statue, and look down on the crowds from nearby viewpoints.","zh-TW":"走過十字路口，在忠犬八公像前等人，再從周邊展望點俯瞰人潮。","zh-CN":"走过十字路口，在忠犬八公像前等人，再从周边展望点俯瞰人潮。","ko":"스크램블 교차로를 건너 충견 하치코 동상에서 만나고, 주변 전망 명소에서 인파를 내려다본다."},"bestTime":{"ja":"夕方〜夜","en":"Evening to night","zh-TW":"傍晚至夜晚","zh-CN":"傍晚至夜晚","ko":"저녁~밤"},"stay":{"ja":"約1時間","en":"About 1 hr","zh-TW":"約1小時","zh-CN":"约1小时","ko":"약 1시간"},"walkMin":1},"shibuya_sky":{"hours":{"ja":"10:00–22:30（最終入場21:20）。1/1休業（年末年始は時間変更あり）","en":"10:00–22:30 (last entry 21:20). Closed Jan 1 (hours change over New Year)","zh-TW":"10:00–22:30（最終入場21:20）；1/1休（年末年始時間異動）","zh-CN":"10:00–22:30（最后入场21:20）；1/1休息（年末年初时间有变动）","ko":"10:00–22:30(최종 입장 21:20). 1/1 휴무(연말연시 시간 변경 있음)"},"url":"https://www.shibuya-scramble-square.com/sky/","highlights":{"ja":"屋上の屋外展望空間から渋谷のスクランブル交差点と夕焼け、夜景を360度見渡す。","en":"Look out 360 degrees from the open-air rooftop over the Shibuya scramble, sunset and night views.","zh-TW":"從屋頂露天展望空間360度眺望澀谷十字路口、夕陽與夜景。","zh-CN":"从屋顶露天展望空间360度眺望涩谷十字路口、夕阳与夜景。","ko":"옥상 야외 전망 공간에서 시부야 스크램블 교차로와 노을, 야경을 360도로 둘러본다."},"bestTime":{"ja":"夕方〜夜（日没前後）","en":"Evening (around sunset)","zh-TW":"傍晚至夜晚（日落前後）","zh-CN":"傍晚至夜晚（日落前后）","ko":"저녁~밤(해 질 무렵)"},"stay":{"ja":"約1時間","en":"About 1 hr","zh-TW":"約1小時","zh-CN":"约1小时","ko":"약 1시간"},"walkMin":2},"skytree":{"hours":{"ja":"展望台：月–金10:00–22:00、土日・祝日9:00–22:00（最終入場21:00）","en":"Observation decks: Mon–Fri 10:00–22:00, weekends and holidays 9:00–22:00 (last entry 21:00)","zh-TW":"展望台：週一至五10:00–22:00，週六日・祝日9:00–22:00（最終入場21:00）","zh-CN":"观景台：周一至周五10:00–22:00，周六日・节假日9:00–22:00（最后入场21:00）","ko":"전망대: 월–금 10:00–22:00, 주말·공휴일 9:00–22:00(최종 입장 21:00)"},"url":"https://www.tokyo-skytree.jp/","highlights":{"ja":"天望デッキ（350m）と天望回廊（450m）から眺め、足元の東京ソラマチで食事や買い物を楽しむ。","en":"Take in the view from the Tembo Deck (350 m) and Tembo Galleria (450 m), then eat and shop at Tokyo Solamachi at the base.","zh-TW":"從天望甲板（350m）與天望迴廊（450m）眺望景色，再到塔下的東京晴空街道用餐購物。","zh-CN":"从天望甲板（350米）与天望回廊（450米）眺望景色，再到塔下的东京晴空街道用餐购物。","ko":"덴보 데크(350m)와 덴보 갤러리아(450m)에서 전망을 즐기고, 아래의 도쿄 소라마치에서 식사와 쇼핑을 즐긴다."},"bestTime":{"ja":"夕方〜夜（日没前後）","en":"Evening (around sunset)","zh-TW":"傍晚至夜晚（日落前後）","zh-CN":"傍晚至夜晚（日落前后）","ko":"저녁~밤(해 질 무렵)"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":7},"sunshine_city":{"hours":{"ja":"専門店10:00–20:00、レストラン11:00–22:00、展望台11:00–21:00。水族館など施設により異なる","en":"Shops 10:00–20:00, restaurants 11:00–22:00, observatory 11:00–21:00. Aquarium and other facilities vary","zh-TW":"專門店10:00–20:00、餐廳11:00–22:00、展望台11:00–21:00；水族館等設施各自","zh-CN":"专卖店10:00–20:00、餐厅11:00–22:00、观景台11:00–21:00；水族馆等设施各自","ko":"전문점 10:00–20:00, 레스토랑 11:00–22:00, 전망대 11:00–21:00. 수족관 등 시설마다 다름"},"url":"https://sunshinecity.jp/","highlights":{"ja":"サンシャイン水族館や展望台、プラネタリウムを楽しみ、館内のショップを巡る。","en":"Enjoy Sunshine Aquarium, the observatory and the planetarium, and browse the shops inside.","zh-TW":"遊玩太陽城水族館、展望台與天文館，並逛館內商店。","zh-CN":"游玩太阳城水族馆、展望台与天文馆，并逛馆内商店。","ko":"선샤인 수족관, 전망대, 천체관을 즐기고 관내 숍을 둘러본다."},"bestTime":{"ja":"昼〜午後","en":"Midday to afternoon","zh-TW":"中午至下午","zh-CN":"中午至下午","ko":"낮~오후"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":6},"takanawa_gateway_city":{"hours":{"ja":"NEWoMan高輪は基本11:00–20:00、MIMURE 10:00–22:00。店舗・施設により異なる","en":"NEWoMan Takanawa generally 11:00–20:00, MIMURE 10:00–22:00. Varies by shop and facility","zh-TW":"NEWoMan高輪基準11:00–20:00、MIMURE 10:00–22:00；店舖・設施各自","zh-CN":"NEWoMan高轮基本11:00–20:00、MIMURE 10:00–22:00；店铺・设施各自","ko":"NEWoMan 다카나와 기본 11:00–20:00, MIMURE 10:00–22:00. 점포·시설마다 다름"},"url":"https://www.takanawagateway-city.com/","highlights":{"ja":"駅直結の新しい街を歩き、商業施設や文化施設、イベントスペースを見て回る。","en":"Walk the new district directly connected to the station, exploring its shops, cultural facilities and event spaces.","zh-TW":"漫步與車站直通的新街區，逛逛商業設施、文化設施與活動空間。","zh-CN":"漫步与车站直通的新街区，逛逛商业设施、文化设施与活动空间。","ko":"역과 바로 연결된 새로운 거리를 걸으며 상업 시설, 문화 시설, 이벤트 공간을 둘러본다."},"bestTime":{"ja":"昼〜午後","en":"Midday to afternoon","zh-TW":"中午至下午","zh-CN":"中午至下午","ko":"낮~오후"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":1},"takeshita":{"hours":{"ja":"店舗により異なる。歩行者天国は毎日11:00–18:00","en":"Varies by shop. Pedestrian zone daily 11:00–18:00","zh-TW":"店舖各自；步行者天國每日11:00–18:00","zh-CN":"店铺各自；步行街每天11:00–18:00","ko":"점포마다 다름. 보행자 천국은 매일 11:00–18:00"},"url":"https://www.takeshita-street.com/","highlights":{"ja":"クレープやわたあめを食べ歩き、古着や雑貨の店をのぞく。","en":"Snack on crêpes and cotton candy while browsing vintage clothing and accessory shops.","zh-TW":"邊走邊吃可麗餅與棉花糖，逛逛古著與雜貨店。","zh-CN":"边走边吃可丽饼与棉花糖，逛逛古着与杂货店。","ko":"크레이프와 솜사탕을 먹으며 걷고, 빈티지 의류와 잡화점을 구경한다."},"bestTime":{"ja":"昼〜午後","en":"Midday to afternoon","zh-TW":"中午至下午","zh-CN":"中午至下午","ko":"낮~오후"},"stay":{"ja":"約1時間","en":"About 1 hr","zh-TW":"約1小時","zh-CN":"约1小时","ko":"약 1시간"},"walkMin":5},"teamlab_planets":{"hours":{"ja":"8:00–22:00（最終入館21:00）。不定休","en":"8:00–22:00 (last entry 21:00). Irregular closing days","zh-TW":"8:00–22:00（最終入館21:00）；不定休","zh-CN":"8:00–22:00（最后入馆21:00）；不定期休息","ko":"8:00–22:00(최종 입장 21:00). 부정기 휴관"},"url":"https://www.teamlab.art/jp/e/planets/","highlights":{"ja":"水の中を裸足で歩き、光と花の空間を全身で体験する。濡れてもよい服装で。","en":"Walk barefoot through water and experience spaces of light and flowers with your whole body; wear clothes that can get wet.","zh-TW":"赤腳走在水中，全身感受光與花的空間；建議穿著不怕濕的衣物。","zh-CN":"赤脚走在水中，全身感受光与花的空间；建议穿着不怕湿的衣物。","ko":"맨발로 물속을 걸으며 빛과 꽃의 공간을 온몸으로 체험한다. 젖어도 되는 옷차림이 좋다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"1〜1.5時間","en":"1–1.5 hrs","zh-TW":"1〜1.5小時","zh-CN":"1〜1.5小时","ko":"1~1.5시간"},"walkMin":2},"tocho_observatory":{"hours":{"ja":"南展望室9:30–22:00（最終入室21:30、第1・3火曜休室）。北展望室9:30–17:30（最終入室17:00、第2・4月曜休室）。12/29–31、1/2–3休室","en":"South observatory 9:30–22:00 (last entry 21:30; closed 1st and 3rd Tuesdays). North observatory 9:30–17:30 (last entry 17:00; closed 2nd and 4th Mondays). Closed Dec 29–31 and Jan 2–3","zh-TW":"南展望室9:30–22:00（最終入室21:30，第1・3週二休）；北展望室9:30–17:30（最終入室17:00，第2・4週一休）；12/29–31、1/2–3休","zh-CN":"南展望室9:30–22:00（最后入室21:30，第1・3周二休息）；北展望室9:30–17:30（最后入室17:00，第2・4周一休息）；12/29–31、1/2–3休息","ko":"남쪽 전망실 9:30–22:00(최종 입장 21:30, 첫째·셋째 화요일 휴실). 북쪽 전망실 9:30–17:30(최종 입장 17:00, 둘째·넷째 월요일 휴실). 12/29–31, 1/2–3 휴실"},"url":"https://www.zaimu.metro.tokyo.lg.jp/tochousha/goannai/tenbou","highlights":{"ja":"無料の展望室から新宿の高層ビル群を見渡し、晴れた日は富士山も望む。","en":"Look over Shinjuku's skyscrapers from the free observatories, with Mt. Fuji visible on clear days.","zh-TW":"從免費展望室俯瞰新宿高樓群，晴天還能看到富士山。","zh-CN":"从免费展望室俯瞰新宿高楼群，晴天还能看到富士山。","ko":"무료 전망실에서 신주쿠 고층 빌딩군을 내려다보고, 맑은 날에는 후지산도 보인다."},"bestTime":{"ja":"夕方〜夜（日没前後）","en":"Evening (around sunset)","zh-TW":"傍晚至夜晚（日落前後）","zh-CN":"傍晚至夜晚（日落前后）","ko":"저녁~밤(해 질 무렵)"},"stay":{"ja":"30分〜1時間","en":"30 min–1 hr","zh-TW":"30分〜1小時","zh-CN":"30分钟〜1小时","ko":"30분~1시간"},"walkMin":3},"tokyo_dome_city":{"hours":{"ja":"遊園地は日により約10:00/11:00–19:00/20:00/21:00。LaQuaショップ11:00–21:00、レストラン11:00–22:00。Spa LaQua 11:00–翌9:00","en":"Amusement area roughly 10:00/11:00–19:00/20:00/21:00 depending on the day. LaQua shops 11:00–21:00, restaurants 11:00–22:00. Spa LaQua 11:00–9:00 next day","zh-TW":"遊樂園依日約10:00/11:00–19:00/20:00/21:00；LaQua商店11:00–21:00、餐廳11:00–22:00；Spa LaQua 11:00–翌9:00","zh-CN":"游乐园依日期约10:00/11:00–19:00/20:00/21:00；LaQua商店11:00–21:00、餐厅11:00–22:00；Spa LaQua 11:00–次日9:00","ko":"놀이공원은 날짜에 따라 약 10:00/11:00–19:00/20:00/21:00. LaQua 상점 11:00–21:00, 레스토랑 11:00–22:00. Spa LaQua 11:00–다음 날 9:00"},"url":"https://www.tokyo-dome.co.jp/","highlights":{"ja":"アトラクションや東京ドームの試合・コンサートを楽しみ、スパ ラクーアでくつろぐ。","en":"Enjoy the attractions or a game or concert at Tokyo Dome, and relax at Spa LaQua.","zh-TW":"玩遊樂設施，或在東京巨蛋看比賽、聽演唱會，再到Spa LaQua放鬆。","zh-CN":"玩游乐设施，或在东京巨蛋看比赛、听演唱会，再到Spa LaQua放松。","ko":"놀이기구나 도쿄 돔의 경기·콘서트를 즐기고, 스파 라쿠아에서 휴식을 취한다."},"bestTime":{"ja":"午後〜夕方","en":"Afternoon to evening","zh-TW":"下午至傍晚","zh-CN":"下午至傍晚","ko":"오후~저녁"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":4},"tokyotower":{"hours":{"ja":"メインデッキ9:00–23:00（最終入場22:30）。トップデッキツアーは22:45まで（最終22:15）","en":"Main Deck 9:00–23:00 (last entry 22:30). Top Deck Tour until 22:45 (last entry 22:15)","zh-TW":"主展望台9:00–23:00（最終入場22:30）；Top Deck Tour至22:45（最終22:15）","zh-CN":"主展望台9:00–23:00（最后入场22:30）；Top Deck Tour至22:45（最后入场22:15）","ko":"메인 데크 9:00–23:00(최종 입장 22:30). Top Deck Tour 22:45까지(최종 22:15)"},"url":"https://www.tokyotower.co.jp/","highlights":{"ja":"メインデッキから都心を一望し、夜はライトアップされた塔を芝公園や増上寺側から眺める。","en":"See the city from the Main Deck, and at night view the illuminated tower from Shiba Park or the Zojo-ji side.","zh-TW":"從大展望台俯瞰市中心，夜晚從芝公園或增上寺一側欣賞點燈的鐵塔。","zh-CN":"从大展望台俯瞰市中心，夜晚从芝公园或增上寺一侧欣赏亮灯的铁塔。","ko":"메인 데크에서 도심을 한눈에 보고, 밤에는 시바 공원이나 조조지 쪽에서 라이트업된 탑을 바라본다."},"bestTime":{"ja":"夕方〜夜（日没前後）","en":"Evening (around sunset)","zh-TW":"傍晚至夜晚（日落前後）","zh-CN":"傍晚至夜晚（日落前后）","ko":"저녁~밤(해 질 무렵)"},"stay":{"ja":"1〜1.5時間","en":"1–1.5 hrs","zh-TW":"1〜1.5小時","zh-CN":"1〜1.5小时","ko":"1~1.5시간"},"walkMin":8},"tsukiji_outer":{"hours":{"ja":"通常の販売は9:00–14:00、14:00以降は店舗により異なる。日曜・祝日と一部の水曜は多くの店が休み","en":"Main sales 9:00–14:00; after 14:00 varies by shop. Most shops close on Sundays, holidays and some Wednesdays","zh-TW":"通常販售9:00–14:00，14:00後店舖各自；週日・祝日及部分週三多數店家休息","zh-CN":"通常销售9:00–14:00，14:00后店铺各自；周日・节假日及部分周三多数店铺休息","ko":"일반 판매 9:00–14:00, 14:00 이후는 점포마다 다름. 일요일·공휴일과 일부 수요일은 대부분 휴무"},"url":"https://www.tsukiji.or.jp/","highlights":{"ja":"海鮮丼、玉子焼き、食べ歩きグルメを楽しみ、包丁などの道具店も見て回る。","en":"Enjoy seafood bowls, tamagoyaki and street food, and browse shops selling knives and kitchen tools.","zh-TW":"品嚐海鮮丼、玉子燒與各種邊走邊吃的美食，也逛逛菜刀等刀具店。","zh-CN":"品尝海鲜丼、玉子烧与各种边走边吃的美食，也逛逛菜刀等刀具店。","ko":"해산물 덮밥, 달걀말이, 길거리 음식을 즐기고, 식칼 등 도구 가게도 둘러본다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":6},"ueno":{"hours":{"ja":"常時開園。園内の博物館・動物園など施設により異なる","en":"Always open. Museums, the zoo and other facilities inside vary","zh-TW":"常時開園；園內博物館・動物園等設施各自","zh-CN":"全天开园；园内博物馆・动物园等设施各自","ko":"상시 개원. 원내 박물관·동물원 등 시설마다 다름"},"url":"https://www.tokyo-park.or.jp/park/ueno/","highlights":{"ja":"東京国立博物館や国立西洋美術館を巡り、不忍池のほとりを散歩する。春は桜の名所。","en":"Visit the Tokyo National Museum and National Museum of Western Art, and stroll around Shinobazu Pond; a famous cherry-blossom spot in spring.","zh-TW":"參觀東京國立博物館與國立西洋美術館，在不忍池畔散步；春天是賞櫻名所。","zh-CN":"参观东京国立博物馆与国立西洋美术馆，在不忍池畔散步；春天是赏樱名所。","ko":"도쿄 국립박물관과 국립서양미술관을 둘러보고 시노바즈 연못가를 산책한다. 봄에는 벚꽃 명소."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":11},"ueno_zoo":{"hours":{"ja":"9:30–17:00（最終入園16:00）。月曜休園（祝日の場合は翌日）、12/29–1/1休園","en":"9:30–17:00 (last entry 16:00). Closed Mondays (next day if Monday is a holiday) and Dec 29–Jan 1","zh-TW":"9:30–17:00（最終入園16:00）；週一休（祝日順延翌日）、12/29–1/1休","zh-CN":"9:30–17:00（最后入园16:00）；周一闭园（节假日顺延至次日）、12/29–1/1闭园","ko":"9:30–17:00(최종 입장 16:00). 월요일 휴원(공휴일이면 다음 날), 12/29–1/1 휴원"},"url":"https://www.tokyo-zoo.net/zoo/ueno/","highlights":{"ja":"ジャイアントパンダを見学し、東西園を結ぶモノレールにも乗る。","en":"See the giant pandas and ride the monorail linking the east and west gardens.","zh-TW":"參觀大貓熊，並搭乘連接東西園區的單軌電車。","zh-CN":"参观大熊猫，并乘坐连接东西园区的单轨电车。","ko":"자이언트 판다를 보고, 동원과 서원을 잇는 모노레일도 타 본다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":18},"wb_studio_tour":{"hours":{"ja":"日により異なる：開館は約8:30–10:30、閉館は17:30–21:00、指定時間入場。不定休","en":"Varies by day: opens around 8:30–10:30, closes 17:30–21:00, timed entry. Irregular closing days","zh-TW":"依日而定：開館約8:30–10:30、閉館17:30–21:00，指定時間入場；不定休","zh-CN":"依日期而定：开馆约8:30–10:30、闭馆17:30–21:00，指定时间入场；不定期休息","ko":"날짜에 따라 다름: 개관 약 8:30–10:30, 폐관 17:30–21:00, 지정 시간 입장. 부정기 휴관"},"url":"https://www.wbstudiotour.jp/","highlights":{"ja":"大広間やダイアゴン横丁など映画のセットを歩き、バタービールを味わう。","en":"Walk through film sets such as the Great Hall and Diagon Alley, and try Butterbeer.","zh-TW":"漫步大廳、斜角巷等電影場景，品嚐奶油啤酒。","zh-CN":"漫步大厅、对角巷等电影场景，品尝黄油啤酒。","ko":"대연회장과 다이애건 앨리 등 영화 세트를 걸으며 버터맥주를 맛본다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"半日","en":"Half a day","zh-TW":"半天","zh-CN":"半天","ko":"반나절"},"walkMin":8},"yanaka_ginza":{"hours":{"ja":"店舗により異なる","en":"Varies by shop","zh-TW":"店舖各自","zh-CN":"店铺各自","ko":"점포마다 다름"},"url":"https://www.yanakaginza.com/","highlights":{"ja":"夕やけだんだんの階段から商店街を見下ろし、猫のオブジェや下町の食べ歩きを楽しむ。","en":"Look down the shopping street from the Yuyake Dandan steps, and enjoy the cat figures and old-town snacks.","zh-TW":"從「夕陽階梯」俯瞰商店街，欣賞貓咪擺飾與下町小吃。","zh-CN":"从“夕阳阶梯”俯瞰商店街，欣赏猫咪摆饰与下町小吃。","ko":"유야케단단 계단에서 상점가를 내려다보고, 고양이 조형물과 서민 거리의 먹거리를 즐긴다."},"bestTime":{"ja":"夕方〜夜（日没前後）","en":"Evening (around sunset)","zh-TW":"傍晚至夜晚（日落前後）","zh-CN":"傍晚至夜晚（日落前后）","ko":"저녁~밤(해 질 무렵)"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":4},"meguro_river":{"hours":{"ja":"川沿いの遊歩道は常時開放。桜の開花から15日間、ぼんぼり点灯17:00–20:00","en":"Riverside promenade always open. Lanterns lit 17:00–20:00 for 15 days from the cherry blossoms opening","zh-TW":"河川沿岸步道常時開放；櫻花開花起15天內，燈籠點燈17:00–20:00","zh-CN":"河川沿岸步道全天开放；樱花开花起15天内，灯笼点灯17:00–20:00","ko":"강변 산책로는 상시 개방. 벚꽃 개화 후 15일간 등불 점등 17:00–20:00"},"url":"https://www.meguro-kanko.com/","highlights":{"ja":"川沿いの桜並木を歩き、春の開花期には夜のライトアップも楽しむ。","en":"Walk the cherry trees along the river, and enjoy the evening illumination during the spring bloom.","zh-TW":"沿著河岸櫻花樹散步，春季開花期間也可欣賞夜間點燈。","zh-CN":"沿着河岸樱花树散步，春季开花期间也可欣赏夜间灯光。","ko":"강변 벚꽃길을 걷고, 봄 개화기에는 밤의 라이트업도 즐긴다."},"bestTime":{"ja":"春の桜の時期（昼〜夜）","en":"Spring cherry-blossom season (day to night)","zh-TW":"春季櫻花季（白天至夜晚）","zh-CN":"春季樱花季（白天至夜晚）","ko":"봄 벚꽃 시즌(낮~밤)"},"stay":{"ja":"約1時間","en":"About 1 hr","zh-TW":"約1小時","zh-CN":"约1小时","ko":"약 1시간"},"walkMin":3},"gotokuji":{"hours":{"ja":"拝観時間6:00–17:00、寺務所受付8:00–15:00","en":"Visiting hours 6:00–17:00; temple office 8:00–15:00","zh-TW":"參觀時間6:00–17:00，寺務處受理8:00–15:00","zh-CN":"参观时间6:00–17:00，寺务处受理8:00–15:00","ko":"참배 시간 6:00–17:00, 사무소 접수 8:00–15:00"},"url":"https://gotokuji.jp/","highlights":{"ja":"招福殿に並ぶ無数の招き猫を眺め、自分の招き猫を奉納する。","en":"See the countless maneki-neko figures lined up at the Maneki-den, and dedicate one of your own.","zh-TW":"欣賞招福殿內排列的無數招財貓，也可以供奉自己的招財貓。","zh-CN":"欣赏招福殿内排列的无数招财猫，也可以供奉自己的招财猫。","ko":"마네키덴에 늘어선 수많은 마네키네코를 보고, 자신의 마네키네코를 봉납한다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"30分〜1時間","en":"30 min–1 hr","zh-TW":"30分〜1小時","zh-CN":"30分钟〜1小时","ko":"30분~1시간"},"walkMin":5},"shinagawa_shrine":{"hours":{"ja":"9:00–17:00、年中無休","en":"9:00–17:00, open daily","zh-TW":"9:00–17:00，全年無休","zh-CN":"9:00–17:00，全年无休","ko":"9:00–17:00, 연중무휴"},"url":"https://shinagawajinja.tokyo/","highlights":{"ja":"双龍鳥居をくぐり、富士塚「品川富士」に登って境内を見渡す。","en":"Pass through the twin-dragon torii and climb the Shinagawa Fuji mound for a view over the grounds.","zh-TW":"穿過雙龍鳥居，登上富士塚「品川富士」俯瞰境內。","zh-CN":"穿过双龙鸟居，登上富士冢“品川富士”俯瞰境内。","ko":"쌍룡 도리이를 지나 후지즈카 '시나가와 후지'에 올라 경내를 내려다본다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"30分〜1時間","en":"30 min–1 hr","zh-TW":"30分〜1小時","zh-CN":"30分钟〜1小时","ko":"30분~1시간"},"walkMin":3},"nakano_broadway":{"hours":{"ja":"目安10:00–20:00（店舗により異なる）。2月の第3水曜は全館休業","en":"Generally 10:00–20:00 (varies by shop). Entire building closed on the 3rd Wednesday of February","zh-TW":"約10:00–20:00（依店舖而定），2月第3個週三全館休息","zh-CN":"约10:00–20:00（依店铺而定），2月第3个周三全馆休息","ko":"대략 10:00–20:00(점포마다 다름). 2월 셋째 수요일은 전관 휴무"},"url":"https://nakano-broadway.com/","highlights":{"ja":"まんだらけなどサブカル専門店でアニメ、マンガ、フィギュアを探す。","en":"Hunt for anime, manga and figures at subculture shops such as Mandarake.","zh-TW":"在MANDARAKE等次文化專門店尋找動畫、漫畫與公仔。","zh-CN":"在MANDARAKE等亚文化专门店寻找动画、漫画与手办。","ko":"만다라케 등 서브컬처 전문점에서 애니메이션, 만화, 피규어를 찾아본다."},"bestTime":{"ja":"昼〜午後","en":"Midday to afternoon","zh-TW":"中午至下午","zh-CN":"中午至下午","ko":"낮~오후"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":6},"koenji_junjo":{"hours":{"ja":"店舗により異なる","en":"Varies by shop","zh-TW":"依店舖而定","zh-CN":"依店铺而定","ko":"점포마다 다름"},"url":"https://www.kouenji.or.jp/","highlights":{"ja":"純情商店街や周辺のアーケードで古着屋や飲食店を巡り、高円寺の下町の雰囲気を楽しむ。","en":"Browse vintage shops and eateries in Junjo Shotengai and nearby arcades, and enjoy Koenji's old-town feel.","zh-TW":"在純情商店街與周邊拱廊商店街逛古著店與餐飲店，感受高圓寺的下町氛圍。","zh-CN":"在纯情商店街与周边拱廊商店街逛古着店与餐饮店，感受高圆寺的下町氛围。","ko":"준조 상점가와 주변 아케이드에서 빈티지 숍과 음식점을 둘러보며 고엔지의 서민 거리 분위기를 즐긴다."},"bestTime":{"ja":"午後〜夕方","en":"Afternoon to evening","zh-TW":"下午至傍晚","zh-CN":"下午至傍晚","ko":"오후~저녁"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":2},"asukayama_park":{"hours":{"ja":"終日開放（一部閉鎖区域あり）。旧渋沢庭園は3/1–11/30 9:00–16:30、12/1–2月末 9:00–16:00","en":"Open all day (some areas closed). Former Shibusawa Garden: Mar 1–Nov 30 9:00–16:30, Dec 1–end of Feb 9:00–16:00","zh-TW":"全日開放（部分區域關閉）；舊澀澤庭園3/1–11/30 9:00–16:30，12/1–2月底 9:00–16:00","zh-CN":"全天开放（部分区域关闭）；旧涩泽庭园3/1–11/30 9:00–16:30，12/1–2月底 9:00–16:00","ko":"종일 개방(일부 폐쇄 구역 있음). 옛 시부사와 정원은 3/1–11/30 9:00–16:30, 12/1–2월 말 9:00–16:00"},"url":"https://www.city.kita.lg.jp/parks/asukayamapark/index.html","highlights":{"ja":"桜並木を歩き、園内を走る「あすかパークレール」や旧渋沢庭園を楽しむ。","en":"Walk the cherry trees, ride the Asuka Park Rail monorail in the park, and visit the former Shibusawa Garden.","zh-TW":"漫步櫻花林，搭乘園內的「飛鳥公園軌道車」，並參觀舊澀澤庭園。","zh-CN":"漫步樱花林，乘坐园内的“飞鸟公园轨道车”，并参观旧涩泽庭园。","ko":"벚꽃길을 걷고, 원내를 달리는 '아스카 파크 레일'과 옛 시부사와 정원을 즐긴다."},"bestTime":{"ja":"春の桜の時期","en":"Spring cherry-blossom season","zh-TW":"春季櫻花季","zh-CN":"春季樱花季","ko":"봄 벚꽃 시즌"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":4},"arakawa_yuen":{"hours":{"ja":"9:00–17:00（夜間開園日は20:00まで）。火曜休園（祝日の場合は翌日）、12/29–1/1休園","en":"9:00–17:00 (until 20:00 on night-opening days). Closed Tuesdays (next day if Tuesday is a holiday) and Dec 29–Jan 1","zh-TW":"9:00–17:00（夜間開園日到20:00）；週二休園（遇祝日則隔日休）、12/29–1/1休園","zh-CN":"9:00–17:00（夜间开园日到20:00）；周二闭园（遇节假日则次日闭园）、12/29–1/1闭园","ko":"9:00–17:00(야간 개원일은 20:00까지). 화요일 휴원(공휴일이면 다음 날), 12/29–1/1 휴원"},"url":"https://www.city.arakawa.tokyo.jp/a022/shisetsuannai/kankouspot/ogu001.html","highlights":{"ja":"観覧車から周辺を眺め、家族で乗り物や動物とのふれあいを楽しむ。","en":"See the surroundings from the Ferris wheel and enjoy the rides and animal encounters with family.","zh-TW":"從摩天輪眺望周邊，全家一起玩遊樂設施、與動物互動。","zh-CN":"从摩天轮眺望周边，全家一起玩游乐设施、与动物互动。","ko":"관람차에서 주변을 바라보고, 가족과 놀이기구와 동물 체험을 즐긴다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":5},"tokyo_daibutsu":{"hours":{"ja":"開門9:00、最終入門15:45、閉門16:00。正月など行事の際は変更の場合あり","en":"Opens 9:00, last entry 15:45, closes 16:00. Hours may change for New Year and other events","zh-TW":"9:00開門、15:45最後入門、16:00閉門；新年等活動期間可能變更","zh-CN":"9:00开门、15:45最后入门、16:00关门；新年等活动期间可能变更","ko":"9:00 개문, 최종 입장 15:45, 16:00 폐문. 정월 등 행사 때는 변경될 수 있음"},"url":"https://www.tokyo-daibutsu.com/","highlights":{"ja":"高さ約13mの青銅の阿弥陀如来坐像を間近で拝み、静かな境内を歩く。","en":"See the bronze seated Amida Buddha, about 13 m tall, up close and walk the quiet grounds.","zh-TW":"近距離參拜高約13m的青銅阿彌陀如來坐像，漫步寧靜的境內。","zh-CN":"近距离参拜高约13米的青铜阿弥陀如来坐像，漫步宁静的境内。","ko":"높이 약 13m의 청동 아미타여래 좌상을 가까이서 참배하고, 조용한 경내를 걷는다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"30分〜1時間","en":"30 min–1 hr","zh-TW":"30分〜1小時","zh-CN":"30分钟〜1小时","ko":"30분~1시간"},"walkMin":19},"nishiarai_daishi":{"hours":{"ja":"境内開門6:00–20:00、本堂8:00–18:00。年末年始は特別時間","en":"Grounds 6:00–20:00, main hall 8:00–18:00. Special hours over the New Year period","zh-TW":"境內開門6:00–20:00、本堂8:00–18:00；年末年初為特別時間","zh-CN":"院内开门6:00–20:00、正殿8:00–18:00；年末年初为特别时间","ko":"경내 개문 6:00–20:00, 본당 8:00–18:00. 연말연시는 특별 시간"},"url":"https://www.nishiaraidaishi.or.jp/","highlights":{"ja":"本堂で護摩祈祷を見学し、五重塔や境内の参道を歩く。","en":"Watch the goma fire ritual at the main hall and walk past the five-story pagoda and the approach.","zh-TW":"在本堂觀看護摩祈禱，並散步五重塔與境內參道。","zh-CN":"在本堂观看护摩祈祷，并散步五重塔与境内参道。","ko":"본당에서 호마 기도를 보고, 오층탑과 경내 참배길을 걷는다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"約1時間","en":"About 1 hr","zh-TW":"約1小時","zh-CN":"约1小时","ko":"약 1시간"},"walkMin":3},"shibamata_taishakuten":{"hours":{"ja":"開門5:00–20:00。彫刻ギャラリー・邃渓園9:00–16:00（16:30閉館）","en":"Gates 5:00–20:00. Sculpture Gallery and Suikeien Garden 9:00–16:00 (close 16:30)","zh-TW":"開門5:00–20:00；雕刻藝廊・邃溪園9:00–16:00（16:30閉館）","zh-CN":"开门5:00–20:00；雕刻艺廊・邃溪园9:00–16:00（16:30闭馆）","ko":"개문 5:00–20:00. 조각 갤러리·스이케이엔 정원 9:00–16:00(16:30 폐관)"},"url":"https://www.taishakuten.com/","highlights":{"ja":"帝釈天の彫刻ギャラリーを鑑賞し、参道で草だんごなどの食べ歩きを楽しむ。","en":"See the carved wood panels in the sculpture gallery, and snack on kusa-dango rice dumplings along the approach.","zh-TW":"欣賞帝釋天的雕刻藝廊，並在參道邊走邊吃草糰子等點心。","zh-CN":"欣赏帝释天的雕刻艺廊，并在参道边走边吃草团子等点心。","ko":"다이샤쿠텐의 조각 갤러리를 감상하고, 참배길에서 구사당고 등을 먹으며 걷는다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":5},"kasai_rinkai_park":{"hours":{"ja":"常時開園（園内施設は定休日あり）","en":"Always open (facilities inside have closing days)","zh-TW":"常時開園（園內設施有休息日）","zh-CN":"全天开园（园内设施有休息日）","ko":"상시 개원(원내 시설은 휴무일 있음)"},"url":"https://www.tokyo-park.or.jp/park/kasairinkai/index.html","highlights":{"ja":"ダイヤと花の大観覧車に乗り、東京湾と都心の眺め、広い芝生を楽しむ。","en":"Ride the Diamond and Flower Ferris Wheel for views of Tokyo Bay and the city, and enjoy the wide lawns.","zh-TW":"搭乘鑽石與花大摩天輪，欣賞東京灣與市中心景色，並享受寬闊草坪。","zh-CN":"乘坐钻石与花大摩天轮，欣赏东京湾与市中心景色，并享受宽阔草坪。","ko":"다이아몬드와 꽃의 대관람차를 타고 도쿄만과 도심 전망, 넓은 잔디밭을 즐긴다."},"bestTime":{"ja":"午後〜夕方","en":"Afternoon to evening","zh-TW":"下午至傍晚","zh-CN":"下午至傍晚","ko":"오후~저녁"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":5},"shakujii_park":{"hours":{"ja":"常時開園（サービスセンターなどは年末年始休業）","en":"Always open (service center and some facilities close over New Year)","zh-TW":"常時開園（服務中心等年末年初休息）","zh-CN":"全天开园（服务中心等年末年初休息）","ko":"상시 개원(서비스 센터 등은 연말연시 휴무)"},"url":"https://www.tokyo-park.or.jp/park/shakujii/index.html","highlights":{"ja":"石神井池と三宝寺池の周りを歩き、ボートや野鳥、季節の自然を楽しむ。","en":"Walk around Shakujii Pond and Sanpoji Pond, and enjoy boating, birds and seasonal nature.","zh-TW":"繞著石神井池與三寶寺池散步，享受划船、野鳥與季節自然景觀。","zh-CN":"绕着石神井池与三宝寺池散步，享受划船、野鸟与季节自然景观。","ko":"샤쿠지이 연못과 산포지 연못 둘레를 걸으며 보트, 들새, 계절의 자연을 즐긴다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":14},"shimokitazawa":{"hours":{"ja":"店舗により異なる","en":"Varies by shop","zh-TW":"依店舖而異","zh-CN":"各店铺不同","ko":"점포마다 다름"},"url":"https://shimokita1ban.com/","highlights":{"ja":"一番街商店街や線路跡の「下北線路街」を歩き、古着屋と小さなライブハウスを巡る。","en":"Stroll Ichibangai Street and the Shimokita Senrogai area on the old tracks, browsing vintage shops and small live houses.","zh-TW":"漫步一番街商店街與鐵路舊址的「下北線路街」，逛古著店與小型Live House。","zh-CN":"漫步一番街商店街与铁路旧址的“下北线路街”，逛古着店与小型Live House。","ko":"이치반가이 상점가와 옛 철길의 '시모키타 센로가이'를 걸으며 빈티지 숍과 작은 라이브 하우스를 둘러본다."},"bestTime":{"ja":"午後〜夕方","en":"Afternoon to evening","zh-TW":"下午至傍晚","zh-CN":"下午至傍晚","ko":"오후~저녁"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":2},"kagurazaka":{"hours":{"ja":"店舗により異なる","en":"Varies by shop","zh-TW":"依店舖而異","zh-CN":"各店铺不同","ko":"점포마다 다름"},"url":"https://www.kagurazaka-6.com/","highlights":{"ja":"神楽坂通りから石畳の横丁「兵庫横丁」「かくれんぼ横丁」へ入り、坂の上の毘沙門天 善國寺を訪ねる。","en":"Turn off Kagurazaka-dori into the cobbled Hyogo-yokocho and Kakurenbo-yokocho alleys, then visit Bishamonten Zenkoku-ji at the top of the slope.","zh-TW":"從神樂坂通轉進石板橫巷「兵庫橫丁」「捉迷藏橫丁」，再造訪坡頂的毘沙門天善國寺。","zh-CN":"从神乐坂通转进石板横巷“兵库横丁”“捉迷藏横丁”，再造访坡顶的毗沙门天善国寺。","ko":"가구라자카도리에서 돌길 골목 '효고 요코초'와 '가쿠렌보 요코초'로 들어가 언덕 위 비샤몬텐 젠코쿠지를 찾는다."},"bestTime":{"ja":"夕方〜夜","en":"Evening to night","zh-TW":"傍晚至夜晚","zh-CN":"傍晚至夜晚","ko":"저녁~밤"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":5},"jimbocho":{"hours":{"ja":"店舗により異なる","en":"Varies by shop","zh-TW":"依店舖而異","zh-CN":"各店铺不同","ko":"점포마다 다름"},"url":"https://jimbou.info/","highlights":{"ja":"靖国通り沿いの古書店を一軒ずつ眺め、裏通りの専門書店やブックカフェで本を探す。","en":"Browse the secondhand bookshops along Yasukuni-dori one by one, then look for specialist shops and book cafés on the side streets.","zh-TW":"逐一瀏覽靖國通沿線的古書店，再到巷弄裡的專門書店與書籍咖啡店找書。","zh-CN":"逐一浏览靖国通沿线的古书店，再到巷弄里的专门书店与书籍咖啡店找书。","ko":"야스쿠니도리의 헌책방을 하나하나 둘러보고, 뒷골목의 전문 서점과 북카페에서 책을 찾아본다."},"bestTime":{"ja":"昼〜午後","en":"Midday to afternoon","zh-TW":"中午至下午","zh-CN":"中午至下午","ko":"낮~오후"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":2},"rikugien":{"hours":{"ja":"9:00–17:00（入園は16:30まで）。年末年始（12/29–1/1）休園","en":"9:00–17:00 (entry until 16:30). Closed Dec 29–Jan 1","zh-TW":"9:00–17:00（入園至16:30）；年末年初（12/29–1/1）休園","zh-CN":"9:00–17:00（入园至16:30）；年末年初（12/29–1/1）闭园","ko":"9:00–17:00(입장 16:30까지). 연말연시(12/29–1/1) 휴원"},"url":"https://www.tokyo-park.or.jp/park/rikugien/index.html","highlights":{"ja":"池のほとりを一周し、築山や橋から四季の景色を眺める。秋の紅葉ライトアップと冬のしだれ桜も人気。","en":"Walk the loop around the pond and view the seasonal scenery from the hills and bridges; the autumn foliage illumination and winter weeping cherry are popular.","zh-TW":"繞池塘一圈，從假山與橋上欣賞四季景色；秋季紅葉點燈與冬季垂櫻也很受歡迎。","zh-CN":"绕池塘一圈，从假山与桥上欣赏四季景色；秋季红叶灯光秀与冬季垂樱也很受欢迎。","ko":"연못가를 한 바퀴 돌며 언덕과 다리에서 사계절 풍경을 감상한다. 가을 단풍 라이트업과 겨울 수양벚꽃도 인기."},"bestTime":{"ja":"午前（秋は紅葉期の夜も）","en":"Morning (also evenings during autumn foliage illumination)","zh-TW":"上午（秋季紅葉點燈期間的夜晚也適合）","zh-CN":"上午（秋季红叶灯光秀期间的夜晚也适合）","ko":"오전(가을 단풍 라이트업 기간에는 밤도 좋음)"},"stay":{"ja":"1〜1.5時間","en":"1–1.5 hrs","zh-TW":"1〜1.5小時","zh-CN":"1〜1.5小时","ko":"1~1.5시간"},"walkMin":7},"kiyosumi_teien":{"hours":{"ja":"9:00–17:00（入園は16:30まで）。年末年始（12/29–1/1）休園","en":"9:00–17:00 (entry until 16:30). Closed Dec 29–Jan 1","zh-TW":"9:00–17:00（入園至16:30）；年末年初（12/29–1/1）休園","zh-CN":"9:00–17:00（入园至16:30）；年末年初（12/29–1/1）闭园","ko":"9:00–17:00(입장 16:30까지). 연말연시(12/29–1/1) 휴원"},"url":"https://www.tokyo-park.or.jp/park/kiyosumi/index.html","highlights":{"ja":"池に架かる石橋を渡り、磯渡り風の飛び石と名石を眺めながら池を一周する。","en":"Cross the stone bridges, then circle the pond along stepping stones set like a rocky shore, admiring the famous rocks.","zh-TW":"走過池上的石橋，沿著仿海岸的踏腳石繞池一圈，欣賞名石。","zh-CN":"走过池上的石桥，沿着仿海岸的踏脚石绕池一圈，欣赏名石。","ko":"연못에 놓인 돌다리를 건너고, 바닷가처럼 놓인 징검돌과 명석을 보며 연못을 한 바퀴 돈다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"約1時間","en":"About 1 hr","zh-TW":"約1小時","zh-CN":"约1小时","ko":"약 1시간"},"walkMin":3},"hamarikyu":{"hours":{"ja":"9:00–17:00（入園は16:30まで）。年末年始（12/29–1/1）休園","en":"9:00–17:00 (entry until 16:30). Closed Dec 29–Jan 1","zh-TW":"9:00–17:00（入園至16:30）；年末年初（12/29–1/1）休園","zh-CN":"9:00–17:00（入园至16:30）；年末年初（12/29–1/1）闭园","ko":"9:00–17:00(입장 16:30까지). 연말연시(12/29–1/1) 휴원"},"url":"https://www.tokyo-park.or.jp/park/hama-rikyu/index.html","highlights":{"ja":"池に浮かぶ「中島の御茶屋」で抹茶と和菓子を味わい、水上バスで浅草へ向かう船着場も使える。","en":"Enjoy matcha and sweets at the Nakajima-no-Ochaya teahouse on the pond; the garden pier also has water buses to Asakusa.","zh-TW":"在池中的「中島御茶屋」品嚐抹茶與和菓子，也可從園內碼頭搭水上巴士前往淺草。","zh-CN":"在池中的“中岛御茶屋”品尝抹茶与和果子，也可从园内码头乘水上巴士前往浅草。","ko":"연못 위 '나카지마노 오차야' 찻집에서 말차와 화과자를 즐기고, 정원 선착장에서 아사쿠사행 수상버스를 탈 수도 있다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"1〜1.5時間","en":"1–1.5 hrs","zh-TW":"1〜1.5小時","zh-CN":"1〜1.5小时","ko":"1~1.5시간"},"walkMin":5},"zojoji":{"hours":{"ja":"本堂6:00–17:30、安国殿9:00–17:00","en":"Main hall 6:00–17:30, Ankokuden 9:00–17:00","zh-TW":"本堂6:00–17:30、安國殿9:00–17:00","zh-CN":"本堂6:00–17:30、安国殿9:00–17:00","ko":"본당 6:00–17:30, 안코쿠덴 9:00–17:00"},"url":"https://www.zojoji.or.jp/","highlights":{"ja":"三解脱門と大殿を参拝し、境内に並ぶおびんずる様や千躰子育地蔵を見て回る。","en":"Visit the Sangedatsu-mon gate and main hall, then see the rows of Binzuru statues and the thousand child-rearing Jizo figures.","zh-TW":"參拜三解脫門與大殿，再看看境內排列的賓頭盧尊者像與千體育兒地藏。","zh-CN":"参拜三解脱门与大殿，再看看境内排列的宾头卢尊者像与千体育儿地藏。","ko":"산게다쓰몬과 대전을 참배하고, 경내에 늘어선 빈즈루상과 천 체의 고소다테 지조를 둘러본다."},"bestTime":{"ja":"昼〜夕方","en":"Daytime to evening","zh-TW":"白天至傍晚","zh-CN":"白天至傍晚","ko":"낮~저녁"},"stay":{"ja":"約1時間","en":"About 1 hr","zh-TW":"約1小時","zh-CN":"约1小时","ko":"약 1시간"},"walkMin":6},"kanda_myojin":{"hours":{"ja":"境内は自由参拝。資料館9:00–16:00（最終受付15:45）","en":"Grounds open for worship. Museum 9:00–16:00 (last admission 15:45)","zh-TW":"境內自由參拜；資料館9:00–16:00（最終受理15:45）","zh-CN":"境内自由参拜；资料馆9:00–16:00（最后受理15:45）","ko":"경내 자유 참배. 자료관 9:00–16:00(최종 접수 15:45)"},"url":"https://www.kandamyoujin.or.jp/","highlights":{"ja":"随神門と社殿を参拝し、境内の文化交流館や資料館、アニメとのコラボ授与品を見て回る。","en":"Visit the Zuishin-mon gate and main hall, then look around the cultural exchange hall, the museum, and the anime collaboration amulets.","zh-TW":"參拜隨神門與社殿，再看看境內的文化交流館、資料館，以及與動畫合作的御守。","zh-CN":"参拜随神门与社殿，再看看境内的文化交流馆、资料馆，以及与动画合作的护身符。","ko":"즈이신몬과 사당을 참배하고, 경내의 문화교류관과 자료관, 애니메이션 컬래버 부적을 둘러본다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"約1時間","en":"About 1 hr","zh-TW":"約1小時","zh-CN":"约1小时","ko":"약 1시간"},"walkMin":5},"nezu_jinja":{"hours":{"ja":"唐門開門：1月6:00–17:00、2月6:00–17:30、3〜6月5:30–18:00、7〜8月5:00–18:00、9月5:30–18:00、10月5:30–17:30、11〜12月6:00–17:00","en":"Karamon gate: Jan 6:00–17:00, Feb 6:00–17:30, Mar–Jun 5:30–18:00, Jul–Aug 5:00–18:00, Sep 5:30–18:00, Oct 5:30–17:30, Nov–Dec 6:00–17:00","zh-TW":"唐門開門：1月6:00–17:00、2月6:00–17:30、3〜6月5:30–18:00、7〜8月5:00–18:00、9月5:30–18:00、10月5:30–17:30、11〜12月6:00–17:00","zh-CN":"唐门开门：1月6:00–17:00、2月6:00–17:30、3〜6月5:30–18:00、7〜8月5:00–18:00、9月5:30–18:00、10月5:30–17:30、11〜12月6:00–17:00","ko":"가라몬 개문: 1월 6:00–17:00, 2월 6:00–17:30, 3~6월 5:30–18:00, 7~8월 5:00–18:00, 9월 5:30–18:00, 10월 5:30–17:30, 11~12월 6:00–17:00"},"url":"https://nedujinja.or.jp/","highlights":{"ja":"朱色の千本鳥居をくぐり、つつじ苑の斜面に咲くつつじと、国の重要文化財の楼門・唐門を見る。","en":"Walk through the vermilion torii tunnel and see the azaleas on the slopes of the azalea garden, plus the Important Cultural Property romon and karamon gates.","zh-TW":"穿過朱紅色的千本鳥居，欣賞杜鵑苑斜坡上的杜鵑花，以及國家重要文化財的樓門與唐門。","zh-CN":"穿过朱红色的千本鸟居，欣赏杜鹃苑斜坡上的杜鹃花，以及国家重要文化财的楼门与唐门。","ko":"붉은 센본 도리이를 지나 철쭉원 비탈의 철쭉과 국가 중요문화재인 누문·가라몬을 본다."},"bestTime":{"ja":"午前（つつじは4月中旬〜5月上旬）","en":"Morning (azaleas mid-April to early May)","zh-TW":"上午（杜鵑花期為4月中旬至5月上旬）","zh-CN":"上午（杜鹃花期为4月中旬至5月上旬）","ko":"오전(철쭉은 4월 중순~5월 초)"},"stay":{"ja":"約1時間","en":"About 1 hr","zh-TW":"約1小時","zh-CN":"约1小时","ko":"약 1시간"},"walkMin":9},"nihonbashi":{"hours":{"ja":"橋・公道は常時通行可。店舗により異なる","en":"Bridge and streets always open; shops vary","zh-TW":"橋與道路常時可通行；店舖依各店而異","zh-CN":"桥与道路全天可通行；店铺各不相同","ko":"다리와 도로는 상시 통행 가능. 점포마다 다름"},"url":"https://www.nihonbashi-tokyo.jp/","highlights":{"ja":"麒麟と獅子の像がある日本橋を渡り、三越や日本銀行など周辺の歴史的建築を歩く。","en":"Cross Nihonbashi Bridge with its kirin and lion statues, then walk past historic buildings such as Mitsukoshi and the Bank of Japan.","zh-TW":"走過有麒麟與獅子雕像的日本橋，再散步欣賞三越、日本銀行等周邊歷史建築。","zh-CN":"走过有麒麟与狮子雕像的日本桥，再散步欣赏三越、日本银行等周边历史建筑。","ko":"기린과 사자 상이 있는 니혼바시 다리를 건너 미쓰코시와 일본은행 등 주변 역사 건축물을 둘러본다."},"bestTime":{"ja":"昼〜夕方","en":"Daytime to evening","zh-TW":"白天至傍晚","zh-CN":"白天至傍晚","ko":"낮~저녁"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":4},"sugamo_jizo":{"hours":{"ja":"店舗により異なる","en":"Varies by shop","zh-TW":"依店舖而異","zh-CN":"各店铺不同","ko":"점포마다 다름"},"url":"https://sugamo.or.jp/","highlights":{"ja":"塩大福や地蔵焼きなどの食べ歩きを楽しみ、高岩寺のとげぬき地蔵尊にお参りする。","en":"Snack on salt daifuku and Jizo-yaki sweets, then pay respects to Togenuki Jizo at Kogan-ji.","zh-TW":"邊走邊吃鹽大福、地藏燒等小吃，再參拜高岩寺的拔刺地藏尊。","zh-CN":"边走边吃盐大福、地藏烧等小吃，再参拜高岩寺的拔刺地藏尊。","ko":"시오다이후쿠와 지조야키 등을 먹으며 걷고, 고간지의 도게누키 지조를 참배한다."},"bestTime":{"ja":"昼（縁日の4日・14日・24日は特に賑やか）","en":"Midday (liveliest on fair days: the 4th, 14th and 24th)","zh-TW":"中午（4日、14日、24日廟會時最熱鬧）","zh-CN":"中午（4日、14日、24日庙会时最热闹）","ko":"낮(연일 4일·14일·24일에 특히 붐빔)"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":5},"daikanyama":{"hours":{"ja":"代官山T-SITE 7:00–23:00、年中無休（元日を除く）。蔦屋書店9:00–22:00。店舗により異なる","en":"Daikanyama T-Site 7:00–23:00, open daily except Jan 1. Tsutaya Books 9:00–22:00. Varies by shop","zh-TW":"代官山T-SITE 7:00–23:00，全年無休（元旦除外）；蔦屋書店9:00–22:00；依店舖而異","zh-CN":"代官山T-SITE 7:00–23:00，全年无休（元旦除外）；茑屋书店9:00–22:00；各店铺不同","ko":"다이칸야마 T-SITE 7:00–23:00, 연중무휴(1월 1일 제외). 쓰타야 서점 9:00–22:00. 점포마다 다름"},"url":"https://store.tsite.jp/daikanyama/","highlights":{"ja":"代官山T-SITEの蔦屋書店で本を眺め、旧山手通り沿いのヒルサイドテラスやカフェを巡る。","en":"Browse Tsutaya Books at Daikanyama T-Site, then explore Hillside Terrace and the cafés along Kyu-Yamate-dori.","zh-TW":"在代官山T-SITE的蔦屋書店看書，再逛舊山手通沿線的Hillside Terrace與咖啡店。","zh-CN":"在代官山T-SITE的茑屋书店看书，再逛旧山手通沿线的Hillside Terrace与咖啡店。","ko":"다이칸야마 T-SITE의 쓰타야 서점에서 책을 보고, 옛 야마테도리의 힐사이드 테라스와 카페를 둘러본다."},"bestTime":{"ja":"昼〜午後","en":"Midday to afternoon","zh-TW":"中午至下午","zh-CN":"中午至下午","ko":"낮~오후"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":6},"kawagoe_kurazukuri":{"hours":{"ja":"町並みは常時散策可。店舗により異なる","en":"Street always open for walking; shops vary","zh-TW":"老街常時可散步；店舖依各店而異","zh-CN":"老街全天可散步；店铺各不相同","ko":"거리는 상시 산책 가능. 점포마다 다름"},"url":"https://koedo.or.jp/","highlights":{"ja":"蔵造りの町並みと時の鐘を眺め、菓子屋横丁で駄菓子を食べ歩き、川越氷川神社も訪ねる。","en":"See the kurazukuri streetscape and Toki no Kane, snack on old-fashioned sweets in Kashiya Yokocho, and visit Kawagoe Hikawa Shrine.","zh-TW":"欣賞藏造老街與時之鐘，在菓子屋橫丁邊走邊吃傳統點心，也可順遊川越冰川神社。","zh-CN":"欣赏藏造老街与时之钟，在菓子屋横丁边走边吃传统点心，也可顺游川越冰川神社。","ko":"구라즈쿠리 거리와 도키노카네를 보고, 가시야 요코초에서 옛날 과자를 먹으며 걷고, 가와고에 히카와 신사도 찾는다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"3〜4時間","en":"3–4 hrs","zh-TW":"3〜4小時","zh-CN":"3〜4小时","ko":"3~4시간"},"walkMin":16},"kamakura_daibutsu":{"hours":{"ja":"開門：4〜9月8:00–17:30、10〜3月8:00–17:00（入場は閉門15分前まで）。胎内拝観8:00–16:30","en":"Gates: Apr–Sep 8:00–17:30, Oct–Mar 8:00–17:00 (entry until 15 min before closing). Interior viewing 8:00–16:30","zh-TW":"開門：4〜9月8:00–17:30、10〜3月8:00–17:00（入場至閉門前15分）；胎內參觀8:00–16:30","zh-CN":"开门：4〜9月8:00–17:30、10〜3月8:00–17:00（入场至闭门前15分钟）；胎内参观8:00–16:30","ko":"개문: 4~9월 8:00–17:30, 10~3월 8:00–17:00(입장은 폐문 15분 전까지). 내부 관람 8:00–16:30"},"url":"https://www.kotoku-in.jp/","highlights":{"ja":"大仏を正面と側面から眺め、胎内拝観で像の内側の構造を見る。","en":"View the Great Buddha from the front and side, and step inside it to see the interior structure.","zh-TW":"從正面與側面欣賞大佛，並進入胎內參觀佛像內部結構。","zh-CN":"从正面与侧面欣赏大佛，并进入胎内参观佛像内部结构。","ko":"대불을 앞과 옆에서 바라보고, 내부 관람으로 불상 안쪽 구조를 본다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"30分〜1時間","en":"30 min–1 hr","zh-TW":"30分〜1小時","zh-CN":"30分钟〜1小时","ko":"30분~1시간"},"walkMin":7},"hase_dera":{"hours":{"ja":"拝観受付：通常8:00–16:30（閉山17:00）、4〜6月8:00–17:00（閉山17:30）","en":"Admission: usually 8:00–16:30 (grounds close 17:00); Apr–Jun 8:00–17:00 (grounds close 17:30)","zh-TW":"參觀受理：通常8:00–16:30（17:00閉山）；4〜6月8:00–17:00（17:30閉山）","zh-CN":"参观受理：通常8:00–16:30（17:00闭山）；4〜6月8:00–17:00（17:30闭山）","ko":"관람 접수: 보통 8:00–16:30(17:00 폐산), 4~6월 8:00–17:00(17:30 폐산)"},"url":"https://www.hasedera.jp/","highlights":{"ja":"観音堂の十一面観音を拝み、見晴台から海を眺め、6月はあじさい路の花を楽しむ。","en":"See the eleven-headed Kannon in the Kannon-do, look out to sea from the viewpoint, and enjoy the hydrangea path in June.","zh-TW":"參拜觀音堂的十一面觀音，從展望台眺望大海，6月可欣賞繡球花小徑。","zh-CN":"参拜观音堂的十一面观音，从展望台眺望大海，6月可欣赏绣球花小径。","ko":"간논도의 십일면관음을 참배하고, 전망대에서 바다를 바라보며, 6월에는 수국 길의 꽃을 즐긴다."},"bestTime":{"ja":"午前（あじさいは6月）","en":"Morning (hydrangeas in June)","zh-TW":"上午（繡球花期為6月）","zh-CN":"上午（绣球花期为6月）","ko":"오전(수국은 6월)"},"stay":{"ja":"1〜1.5時間","en":"1–1.5 hrs","zh-TW":"1〜1.5小時","zh-CN":"1〜1.5小时","ko":"1~1.5시간"},"walkMin":6},"tsurugaoka_hachimangu":{"hours":{"ja":"開門6:00–20:00（通年）","en":"Gates 6:00–20:00 (year-round)","zh-TW":"開門6:00–20:00（全年）","zh-CN":"开门6:00–20:00（全年）","ko":"개문 6:00–20:00(연중)"},"url":"https://www.hachimangu.or.jp/","highlights":{"ja":"段葛を歩いて三の鳥居をくぐり、石段を上って本宮から参道と街並みを見下ろす。","en":"Walk the Dankazura, pass through the third torii, climb the steps, and look down over the approach and town from the main hall.","zh-TW":"沿著段葛步行穿過三之鳥居，登上石階，從本宮俯瞰參道與街景。","zh-CN":"沿着段葛步行穿过三之鸟居，登上石阶，从本宫俯瞰参道与街景。","ko":"단카즈라를 걸어 산노 도리이를 지나 돌계단을 올라, 본궁에서 참배길과 거리 풍경을 내려다본다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"1〜1.5時間","en":"1–1.5 hrs","zh-TW":"1〜1.5小時","zh-CN":"1〜1.5小时","ko":"1~1.5시간"},"walkMin":10},"enoshima":{"hours":{"ja":"江の島シーキャンドル・サムエル・コッキング苑9:00–20:00（最終入場19:30）。施設により異なる","en":"Enoshima Sea Candle and Samuel Cocking Garden 9:00–20:00 (last entry 19:30); varies by facility","zh-TW":"江之島Sea Candle・山姆爾・柯金庭園9:00–20:00（最終入場19:30）；依設施而異","zh-CN":"江之岛Sea Candle・塞缪尔·科金庭园9:00–20:00（最后入场19:30）；各设施不同","ko":"에노시마 시 캔들·사무엘 코킹 정원 9:00–20:00(최종 입장 19:30), 시설마다 다름"},"url":"https://enoshima-seacandle.com/","highlights":{"ja":"弁財天仲見世通りを上り、シーキャンドルから富士山と相模湾を眺め、島の西の岩屋を訪ねる。","en":"Climb Benten Nakamise Street, see Mt. Fuji and Sagami Bay from the Sea Candle, and visit the Iwaya Caves on the west side.","zh-TW":"沿著弁財天仲見世通往上走，從Sea Candle眺望富士山與相模灣，再造訪島西側的岩屋。","zh-CN":"沿着弁财天仲见世通往上走，从Sea Candle眺望富士山与相模湾，再造访岛西侧的岩屋。","ko":"벤자이텐 나카미세도리를 올라 시 캔들에서 후지산과 사가미만을 바라보고, 섬 서쪽의 이와야를 찾는다."},"bestTime":{"ja":"午後〜夕方（夕日）","en":"Afternoon to sunset","zh-TW":"下午至傍晚（夕陽）","zh-CN":"下午至傍晚（夕阳）","ko":"오후~저녁(노을)"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":19},"yokohama_akarenga":{"hours":{"ja":"1号館10:00–19:00、2号館11:00–20:00。カフェ・レストランは店舗により異なる","en":"Warehouse No. 1 10:00–19:00, No. 2 11:00–20:00. Cafés and restaurants vary","zh-TW":"1號館10:00–19:00、2號館11:00–20:00；咖啡廳・餐廳依店舖而異","zh-CN":"1号馆10:00–19:00、2号馆11:00–20:00；咖啡厅・餐厅各店铺不同","ko":"1호관 10:00–19:00, 2호관 11:00–20:00. 카페·레스토랑은 점포마다 다름"},"url":"https://www.yokohama-akarenga.jp/","highlights":{"ja":"1号館と2号館のショップやレストランを巡り、広場からみなとみらいの夜景を眺める。冬はクリスマスマーケットも。","en":"Browse the shops and restaurants in Warehouses No. 1 and No. 2, then see the Minato Mirai night view from the plaza; a Christmas market is held in winter.","zh-TW":"逛1號館與2號館的商店和餐廳，從廣場欣賞港未來夜景；冬季還有聖誕市集。","zh-CN":"逛1号馆与2号馆的商店和餐厅，从广场欣赏港未来夜景；冬季还有圣诞市集。","ko":"1호관과 2호관의 숍과 레스토랑을 둘러보고, 광장에서 미나토미라이 야경을 감상한다. 겨울에는 크리스마스 마켓도 열린다."},"bestTime":{"ja":"夕方〜夜","en":"Evening to night","zh-TW":"傍晚至夜晚","zh-CN":"傍晚至夜晚","ko":"저녁~밤"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":10},"yokohama_chinatown":{"hours":{"ja":"街は常時散策可。店舗により異なる","en":"Streets always open; shops vary","zh-TW":"街區常時可散步；店舖依各店而異","zh-CN":"街区全天可散步；店铺各不相同","ko":"거리는 상시 산책 가능. 점포마다 다름"},"url":"https://www.chinatown.or.jp/","highlights":{"ja":"善隣門などの牌楼をくぐり、肉まんや小籠包を食べ歩き、関帝廟に参拝する。","en":"Pass through gates such as the Zenrin-mon, snack on pork buns and xiaolongbao, and visit Kanteibyo (Guan Di Temple).","zh-TW":"穿過善隣門等牌樓，邊走邊吃肉包與小籠包，並參拜關帝廟。","zh-CN":"穿过善邻门等牌楼，边走边吃肉包与小笼包，并参拜关帝庙。","ko":"젠린몬 등 패루를 지나 고기만두와 샤오롱바오를 먹으며 걷고, 관제묘를 참배한다."},"bestTime":{"ja":"昼〜夜","en":"Midday to night","zh-TW":"中午至夜晚","zh-CN":"中午至夜晚","ko":"낮~밤"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":7},"minatomirai":{"hours":{"ja":"屋外エリアは常時散策可。施設により異なる","en":"Outdoor areas always open; facilities vary","zh-TW":"戶外區域常時可散步；依設施而異","zh-CN":"户外区域全天可散步；各设施不同","ko":"야외 구역은 상시 산책 가능. 시설마다 다름"},"url":"https://minatomirai21.com/","highlights":{"ja":"汽車道や女神橋を歩き、大観覧車と高層ビル群の夜景を海沿いで楽しむ。","en":"Walk the Kishamichi promenade and Megami Bridge, and enjoy the night view of the Ferris wheel and skyscrapers along the water.","zh-TW":"漫步汽車道與女神橋，在海邊欣賞大摩天輪與高樓群的夜景。","zh-CN":"漫步汽车道与女神桥，在海边欣赏大摩天轮与高楼群的夜景。","ko":"기샤미치와 메가미 다리를 걸으며 바닷가에서 대관람차와 고층 빌딩군의 야경을 즐긴다."},"bestTime":{"ja":"夕方〜夜","en":"Evening to night","zh-TW":"傍晚至夜晚","zh-CN":"傍晚至夜晚","ko":"저녁~밤"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":12},"nikko_toshogu":{"hours":{"ja":"4/1–10/31 9:00–17:00、11/1–3/31 9:00–16:00（受付は閉門30分前まで）","en":"Apr 1–Oct 31 9:00–17:00, Nov 1–Mar 31 9:00–16:00 (admission closes 30 min before closing)","zh-TW":"4/1–10/31 9:00–17:00、11/1–3/31 9:00–16:00（受理至閉門前30分）","zh-CN":"4/1–10/31 9:00–17:00、11/1–3/31 9:00–16:00（受理至闭门前30分钟）","ko":"4/1–10/31 9:00–17:00, 11/1–3/31 9:00–16:00(접수는 폐문 30분 전까지)"},"url":"https://toshogu.jp/","highlights":{"ja":"陽明門の彫刻をじっくり眺め、三猿と眠り猫を探し、奥宮へ続く杉並木の石段を上る。","en":"Study the carvings of the Yomeimon, find the Three Wise Monkeys and the Sleeping Cat, and climb the cedar-lined steps to the inner shrine.","zh-TW":"細看陽明門的雕刻，尋找三猿與睡貓，再登上通往奧宮的杉木林石階。","zh-CN":"细看阳明门的雕刻，寻找三猿与睡猫，再登上通往奥宫的杉木林石阶。","ko":"요메이몬의 조각을 천천히 보고, 삼원과 잠자는 고양이를 찾아, 오쿠샤로 이어지는 삼나무 돌계단을 오른다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"1.5〜2時間","en":"1.5–2 hrs","zh-TW":"1.5〜2小時","zh-CN":"1.5〜2小时","ko":"1.5~2시간"},"walkMin":34},"hakone_jinja":{"hours":{"ja":"お札所・御神印8:15–17:00、御祈祷受付8:30–16:00、宝物殿9:00–16:00（通常時）","en":"Amulet and goshuin office 8:15–17:00, prayer reception 8:30–16:00, treasure hall 9:00–16:00 (normal times)","zh-TW":"神符所・御神印8:15–17:00、祈禱受理8:30–16:00、寶物殿9:00–16:00（通常時）","zh-CN":"神符处・御朱印8:15–17:00、祈祷受理8:30–16:00、宝物殿9:00–16:00（通常时）","ko":"부적·고슈인 접수 8:15–17:00, 기도 접수 8:30–16:00, 보물전 9:00–16:00(평상시)"},"url":"https://hakonejinja.or.jp/","highlights":{"ja":"杉並木の参道を歩き、湖中の平和の鳥居を眺め、湖畔の九頭龍神社（新宮）にも参拝する。","en":"Walk the cedar approach, view the Peace Torii in the lake, and visit Kuzuryu Shrine (Shingu) by the shore.","zh-TW":"漫步杉木參道，欣賞湖中的和平鳥居，並參拜湖畔的九頭龍神社（新宮）。","zh-CN":"漫步杉木参道，欣赏湖中的和平鸟居，并参拜湖畔的九头龙神社（新宫）。","ko":"삼나무 참배길을 걷고 호수 속 평화의 도리이를 바라보며, 호숫가의 구즈류 신사(신구)도 참배한다."},"bestTime":{"ja":"朝（人が少ない時間）","en":"Morning (when it is less crowded)","zh-TW":"早晨（人潮較少時）","zh-CN":"早晨（人较少时）","ko":"아침(사람이 적을 때)"},"stay":{"ja":"約1時間","en":"About 1 hr","zh-TW":"約1小時","zh-CN":"约1小时","ko":"약 1시간"},"walkMin":124,"accessNote":{"ja":"最寄り鉄道駅は小涌谷駅だが徒歩は現実的ではない。箱根湯本駅などからバス、または芦ノ湖の遊覧船で元箱根港へ行き徒歩約10分。","en":"Kowakidani is the nearest rail station, but walking is not practical. Take a bus from Hakone-Yumoto or the Lake Ashi sightseeing boat to Motohakone-ko, then walk about 10 min.","zh-TW":"最近的鐵路車站是小涌谷站，但步行並不實際；可從箱根湯本站等搭巴士，或搭蘆之湖遊覽船到元箱根港後步行約10分。","zh-CN":"最近的铁路车站是小涌谷站，但步行并不实际；可从箱根汤本站等乘巴士，或乘芦之湖游览船到元箱根港后步行约10分钟。","ko":"가장 가까운 철도역은 고와키다니역이지만 도보는 현실적이지 않다. 하코네유모토역 등에서 버스, 또는 아시노코 유람선으로 모토하코네항에 가서 도보 약 10분."},"walkImpractical":true},"owakudani":{"hours":{"ja":"黒たまご販売9:00–16:40、くろたまSHOP 9:00–16:30（季節により変動あり）","en":"Black egg sales 9:00–16:40, Kuro-tama Shop 9:00–16:30 (may vary by season)","zh-TW":"黑雞蛋販售9:00–16:40、黑蛋SHOP 9:00–16:30（依季節可能變動）","zh-CN":"黑鸡蛋销售9:00–16:40、黑蛋SHOP 9:00–16:30（依季节可能变动）","ko":"검은 달걀 판매 9:00–16:40, 구로타마 SHOP 9:00–16:30(계절에 따라 변동)"},"url":"https://owakudani.com/","highlights":{"ja":"自然研究路を歩いて噴気地帯を間近に見ながら、黒たまごを味わう。晴れた日は富士山も見える。","en":"Walk the nature trail close to the steaming vents and try the black eggs; Mt. Fuji is visible on clear days.","zh-TW":"沿著自然研究路近距離觀看噴氣地帶，品嚐黑雞蛋；晴天還能看到富士山。","zh-CN":"沿着自然研究路近距离观看喷气地带，品尝黑鸡蛋；晴天还能看到富士山。","ko":"자연 연구로를 걸으며 분기 지대를 가까이서 보고 검은 달걀을 맛본다. 맑은 날에는 후지산도 보인다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"1〜1.5時間","en":"1–1.5 hrs","zh-TW":"1〜1.5小時","zh-CN":"1〜1.5小时","ko":"1~1.5시간"},"walkMin":75,"accessNote":{"ja":"最寄り鉄道駅は強羅駅。強羅から箱根ロープウェイで大涌谷駅へ行くのが一般的。火山ガスにより立入規制が行われる場合がある。","en":"Gora is the nearest rail station; most visitors continue by Hakone Ropeway to Owakudani Station. Access may be restricted due to volcanic gas.","zh-TW":"最近的鐵路車站是強羅站，一般從強羅搭箱根空中纜車到大涌谷站；可能因火山氣體而限制進入。","zh-CN":"最近的铁路车站是强罗站，一般从强罗乘箱根索道到大涌谷站；可能因火山气体而限制进入。","ko":"가장 가까운 철도역은 고라역. 고라에서 하코네 로프웨이로 오와쿠다니역까지 가는 것이 일반적. 화산 가스로 출입이 제한될 수 있다."},"walkImpractical":true},"naritasan":{"hours":{"ja":"大本堂の朝護摩：4〜9月5:30から、10〜3月6:00から。参道の店舗により異なる","en":"Morning goma at the Great Main Hall from 5:30 (Apr–Sep) or 6:00 (Oct–Mar). Shops on the approach vary","zh-TW":"大本堂朝護摩：4〜9月5:30起、10〜3月6:00起；參道店舖依各店而異","zh-CN":"大本堂早护摩：4〜9月5:30起、10〜3月6:00起；参道店铺各不相同","ko":"대본당 아침 호마: 4~9월 5:30부터, 10~3월 6:00부터. 참배길 점포는 점포마다 다름"},"url":"https://www.naritasan.or.jp/","highlights":{"ja":"表参道で食べ歩きを楽しみ、総門と大本堂を参拝し、広大な成田山公園の池や滝を散策する。","en":"Snack along Omotesando, visit the Somon gate and Great Main Hall, and stroll past the ponds and waterfall of spacious Naritasan Park.","zh-TW":"在表參道邊走邊吃，參拜總門與大本堂，再散步欣賞廣大成田山公園的池塘與瀑布。","zh-CN":"在表参道边走边吃，参拜总门与大本堂，再散步欣赏广大成田山公园的池塘与瀑布。","ko":"오모테산도에서 먹거리를 즐기고, 소몬과 대본당을 참배한 뒤 넓은 나리타산 공원의 연못과 폭포를 산책한다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":10},"yoyogi_park":{"hours":{"ja":"常時開園（サービスセンターなどは年末年始休業）","en":"Always open (service center and some facilities close over New Year)","zh-TW":"常時開園（服務中心等年末年初休息）","zh-CN":"全天开园（服务中心等年末年初休息）","ko":"상시 개원(서비스 센터 등은 연말연시 휴무)"},"url":"https://www.tokyo-park.or.jp/park/yoyogi/index.html","highlights":{"ja":"中央広場の噴水と並木道を歩き、春は桜、秋は紅葉を楽しむ。明治神宮の参拝と組み合わせやすい。","en":"Walk by the fountain in the central plaza and along the tree-lined paths, with cherry blossoms in spring and foliage in autumn; easy to combine with Meiji Jingu.","zh-TW":"漫步中央廣場的噴水池與林蔭道，春天賞櫻、秋天賞楓；很適合與參拜明治神宮一起安排。","zh-CN":"漫步中央广场的喷水池与林荫道，春天赏樱、秋天赏枫；很适合与参拜明治神宫一起安排。","ko":"중앙 광장의 분수와 가로수길을 걷고, 봄에는 벚꽃, 가을에는 단풍을 즐긴다. 메이지 진구 참배와 함께 둘러보기 좋다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":3},"outlet_kisarazu":{"url":"https://mitsui-shopping-park.com/mop/kisarazu/","hours":{"ja":"ショップ 10:00–20:00、レストラン 11:00–21:00、フードコート 10:30–21:00","en":"Shops 10:00–20:00, restaurants 11:00–21:00, food court 10:30–21:00","zh-TW":"商店 10:00–20:00、餐廳 11:00–21:00、美食街 10:30–21:00","zh-CN":"商店 10:00–20:00、餐厅 11:00–21:00、美食广场 10:30–21:00","ko":"매장 10:00–20:00, 레스토랑 11:00–21:00, 푸드코트 10:30–21:00"},"highlights":{"ja":"国内外のラグジュアリー・スポーツブランドが充実し、都心や羽田空港から直行バスでもアクセス抜群。","en":"Wide mix of luxury, fashion and sports brands with easy direct highway buses from central Tokyo and Haneda Airport.","zh-TW":"匯集國內外精品與運動品牌，從東京市區與羽田機場搭乘直達高速巴士即可輕鬆抵達。","zh-CN":"汇聚国内外精品与运动品牌，从东京市区与羽田机场搭乘直达高速巴士即可轻松抵达。","ko":"국내외 명품과 스포츠 브랜드가 풍부하며 도쿄 도심과 하네다 공항에서 직행 버스로 편리하게 갈 수 있다."},"bestTime":{"ja":"午前〜夕方","en":"Morning to late afternoon","zh-TW":"上午至傍晚","zh-CN":"上午至傍晚","ko":"오전~저녁"},"stay":{"ja":"3〜5時間","en":"3–5 hrs","zh-TW":"3〜5小時","zh-CN":"3〜5小时","ko":"3~5시간"},"walkImpractical":true,"accessNote":{"ja":"袖ケ浦駅から路線バス約10分（東京駅・新宿駅・羽田空港から直行高速バスあり）","en":"About 10 min by bus from Sodegaura Station (direct highway buses from Tokyo, Shinjuku & Haneda Airport)","zh-TW":"從袖浦站搭路線公車約10分鐘（東京站、新宿站、羽田機場另有直達高速巴士）","zh-CN":"从袖浦站乘路线巴士约10分钟（东京站、新宿站、羽田机场另有直达高速巴士）","ko":"소데가우라역에서 노선버스 약 10분(도쿄역·신주쿠역·하네다 공항 직행 고속버스 운행)"}},"outlet_makuhari":{"url":"https://mitsui-shopping-park.com/mop/makuhari/","hours":{"ja":"ショップ 10:00–20:00、レストラン 11:00–21:30（店舗により異なる）","en":"Shops 10:00–20:00, restaurants 11:00–21:30 (varies by shop)","zh-TW":"商店 10:00–20:00、餐廳 11:00–21:30（依店舖異動）","zh-CN":"商店 10:00–20:00、餐厅 11:00–21:30（依店铺而异）","ko":"매장 10:00–20:00, 레스토랑 11:00–21:30(점포별 상이)"},"highlights":{"ja":"海浜幕張駅から徒歩1〜2分で雨の日も立ち寄りやすく、セレクトショップやスポーツ用品が揃う。","en":"Just a 1–2 min walk from Kaihin-Makuhari Station with Japanese select shops, sports gear and cafes.","zh-TW":"海濱幕張站步行1至2分鐘即達，集合日系選物店與運動品牌，適合半日輕鬆採買。","zh-CN":"海滨幕张站步行1至2分钟即达，集合日系买手店与运动品牌，适合半日轻松采购。","ko":"가이힌마쿠하리역에서 도보 1~2분 거리로 일본 셀렉트숍과 스포츠 브랜드를 가볍게 둘러보기 좋다."},"bestTime":{"ja":"昼〜夕方","en":"Midday to evening","zh-TW":"中午至傍晚","zh-CN":"中午至傍晚","ko":"낮~저녁"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":2},"outlet_shisui":{"url":"https://www.premiumoutlets.co.jp/shisui/","hours":{"ja":"10:00–20:00（レストラン 11:00–21:00、2月第3木曜休）","en":"10:00–20:00 (restaurants 11:00–21:00; closed 3rd Thu of Feb)","zh-TW":"10:00–20:00（餐廳 11:00–21:00，2月第三個週四公休）","zh-CN":"10:00–20:00（餐厅 11:00–21:00，2月第三个周四休息）","ko":"10:00–20:00(레스토랑 11:00–21:00, 2월 셋째 목요일 휴무)"},"highlights":{"ja":"フライト前後の立ち寄りに最適で、免税対応店舗や大型コインロッカーも充実。","en":"Ideal before or after a Narita flight, with tax-free shops and large luggage lockers.","zh-TW":"最適合搭機前後順遊補貨，園區內免稅店舖與大型寄物櫃設施完善。","zh-CN":"最适合乘机前后顺游补货，园区内免税店铺与大型寄存柜设施完善。","ko":"나리타 공항 출입국 전후에 들르기 좋으며 면세 매장과 대형 코인 로커가 잘 갖춰져 있다."},"bestTime":{"ja":"午前〜夕方","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"2〜4時間","en":"2–4 hrs","zh-TW":"2〜4小時","zh-CN":"2〜4小时","ko":"2~4시간"},"walkImpractical":true,"accessNote":{"ja":"酒々井駅・京成酒々井駅から路線バス約15分（成田空港から直行バス約15分）","en":"About 15 min by bus from Shisui Station or Keisei-Shisui Station (direct bus from Narita Airport ~15 min)","zh-TW":"從酒酒井站或京成酒酒井站搭公車約15分鐘（成田機場亦有直達巴士約15分鐘）","zh-CN":"从酒酒井站或京成酒酒井站乘巴士约15分钟（成田机场亦有直达巴士约15分钟）","ko":"시스이역·게이세이시스이역에서 버스 약 15분(나리타 공항 직행 버스 약 15분)"}},"outlet_iruma":{"url":"https://mitsui-shopping-park.com/mop/iruma/","hours":{"ja":"ショップ 10:00–20:00、レストラン 11:00–21:00、フードコート 10:30–21:00","en":"Shops 10:00–20:00, restaurants 11:00–21:00, food court 10:30–21:00","zh-TW":"商店 10:00–20:00、餐廳 11:00–21:00、美食街 10:30–21:00","zh-CN":"商店 10:00–20:00、餐厅 11:00–21:00、美食广场 10:30–21:00","ko":"매장 10:00–20:00, 레스토랑 11:00–21:00, 푸드코트 10:30–21:00"},"highlights":{"ja":"屋根付きの2階建てモール構造で天候を問わず買い物でき、アウトドアや生活雑貨も豊富。","en":"Two-story covered open-air walkways make shopping comfortable in any weather, with strong outdoor and lifestyle brands.","zh-TW":"二層樓遮雨棚設計不怕日曬雨淋，戶外用品、運動服飾與生活雜貨品牌齊全。","zh-CN":"二层遮雨棚设计无惧日晒雨淋，户外用品、运动服饰与生活杂货品牌齐全。","ko":"지붕이 있는 2층 구조로 날씨와 무관하게 쇼핑할 수 있으며 아웃도어·생활잡화 브랜드가 다양하다."},"bestTime":{"ja":"午前〜夕方","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"2〜4時間","en":"2–4 hrs","zh-TW":"2〜4小時","zh-CN":"2〜4小时","ko":"2~4시간"},"walkImpractical":true,"accessNote":{"ja":"入間市駅南口から西武バスで約15分","en":"About 15 min by Seibu Bus from Irumashi Station South Exit","zh-TW":"從入間市站南口搭乘西武巴士約15分鐘","zh-CN":"从入间市站南口搭乘西武巴士约15分钟","ko":"이루마시역 남쪽 출구에서 세이부 버스 약 15분"}},"outlet_yokohama_bayside":{"url":"https://mitsui-shopping-park.com/mop/yokohama/","hours":{"ja":"ショップ 10:00–20:00、レストラン 11:00–21:00、フードコート 10:30–21:00","en":"Shops 10:00–20:00, restaurants 11:00–21:00, food court 10:30–21:00","zh-TW":"商店 10:00–20:00、餐廳 11:00–21:00、美食街 10:30–21:00","zh-CN":"商店 10:00–20:00、餐厅 11:00–21:00、美食广场 10:30–21:00","ko":"매장 10:00–20:00, 레스토랑 11:00–21:00, 푸드코트 10:30–21:00"},"highlights":{"ja":"ヨットハーバーを眺めながら食事や買い物を楽しめ、八景島シーパラダイスと合わせて巡れる。","en":"Enjoy seaside dining and shopping beside the yacht marina, easily combined with Hakkeijima Sea Paradise.","zh-TW":"可邊欣賞遊艇港海景邊用餐購物，並可搭海岸線順遊八景島海島樂園。","zh-CN":"可边欣赏游艇港海景边用餐购物，并可乘海岸线顺游八景岛海岛乐园。","ko":"요트 하버 전망과 함께 식사·쇼핑을 즐길 수 있으며 핫케이지마 시파라다이스와 함께 둘러보기 좋다."},"bestTime":{"ja":"昼〜夕暮れ","en":"Midday to sunset","zh-TW":"中午至黃昏","zh-CN":"中午至黄昏","ko":"낮~해질녘"},"stay":{"ja":"2〜4時間","en":"2–4 hrs","zh-TW":"2〜4小時","zh-CN":"2〜4小时","ko":"2~4시간"},"walkMin":5},"outlet_tama_minamiosawa":{"url":"https://mitsui-shopping-park.com/mop/tama/","hours":{"ja":"ショップ 10:00–20:00、レストラン 11:00–22:00（店舗により異なる）","en":"Shops 10:00–20:00, restaurants 11:00–22:00 (varies by shop)","zh-TW":"商店 10:00–20:00、餐廳 11:00–22:00（依店舖異動）","zh-CN":"商店 10:00–20:00、餐厅 11:00–22:00（依店铺而异）","ko":"매장 10:00–20:00, 레스토랑 11:00–22:00(점포별 상이)"},"highlights":{"ja":"新宿から京王線で約40分と近く、サンリオピューロランドや高尾山とも組み合わせやすい。","en":"About 40 min from Shinjuku on the Keio Line, easy to combine with Sanrio Puroland or Mt. Takao.","zh-TW":"從新宿搭京王線約40分鐘即達，適合與三麗鷗彩虹樂園或高尾山排成同日行程。","zh-CN":"从新宿乘京王线约40分钟即达，适合与三丽鸥彩虹乐园或高尾山排成同日行程。","ko":"신주쿠에서 게이오선으로 약 40분 거리로 산리오 퓨로랜드나 다카오산과 함께 방문하기 좋다."},"bestTime":{"ja":"昼〜夕方","en":"Midday to afternoon","zh-TW":"中午至傍晚","zh-CN":"中午至傍晚","ko":"낮~저녁"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":2},"outlet_fukaya_hanazono":{"url":"https://www.premiumoutlets.co.jp/fukayahanazono/","hours":{"ja":"10:00–20:00（レストラン 11:00–21:00、2月第3木曜休）","en":"10:00–20:00 (restaurants 11:00–21:00; closed 3rd Thu of Feb)","zh-TW":"10:00–20:00（餐廳 11:00–21:00，2月第三個週四公休）","zh-CN":"10:00–20:00（餐厅 11:00–21:00，2月第三个周四休息）","ko":"10:00–20:00(레스토랑 11:00–21:00, 2월 셋째 목요일 휴무)"},"highlights":{"ja":"開放的な緑の広場やガリガリ君のアトラクションがあり、長瀞・秩父観光の行き帰りにも便利。","en":"Spacious green plazas and family play areas, convenient on the way to or from Nagatoro and Chichibu.","zh-TW":"園區寬敞綠意十足，設有親子遊樂區，適合在長瀞或秩父旅遊途中順路逛街。","zh-CN":"园区宽敞绿意十足，设有亲子游乐区，适合在长瀞或秩父旅游途中顺路逛街。","ko":"탁 트인 녹지 광장과 가족 놀이 공간이 있어 나가토로·지치부 여행길에 들르기 좋다."},"bestTime":{"ja":"午前〜夕方","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"2〜4時間","en":"2–4 hrs","zh-TW":"2〜4小時","zh-CN":"2〜4小时","ko":"2~4시간"},"walkMin":3},"outlet_sano":{"url":"https://www.premiumoutlets.co.jp/sano/","hours":{"ja":"10:00–20:00（レストラン 11:00–21:00、2月第3木曜休）","en":"10:00–20:00 (restaurants 11:00–21:00; closed 3rd Thu of Feb)","zh-TW":"10:00–20:00（餐廳 11:00–21:00，2月第三個週四公休）","zh-CN":"10:00–20:00（餐厅 11:00–21:00，2月第三个周四休息）","ko":"10:00–20:00(레스토랑 11:00–21:00, 2월 셋째 목요일 휴무)"},"highlights":{"ja":"国内外の定番ブランドが揃い、東京駅・新宿駅から直行高速バスでも訪れやすい。","en":"Well-stocked international and Japanese brands with direct highway bus service from Tokyo and Shinjuku.","zh-TW":"國內外知名品牌齊全，亦可從東京站或新宿站搭乘直達高速巴士前往，還能品嚐佐野拉麵。","zh-CN":"国内外知名品牌齐全，亦可从东京站或新宿站搭乘直达高速巴士前往，还能品尝佐野拉面。","ko":"국내외 인기 브랜드가 다양하며 도쿄역·신주쿠역 직행 고속버스로 편하게 방문할 수 있다."},"bestTime":{"ja":"午前〜夕方","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"3〜4時間","en":"3–4 hrs","zh-TW":"3〜4小時","zh-CN":"3〜4小时","ko":"3~4시간"},"walkImpractical":true,"accessNote":{"ja":"佐野駅からバス約15分（東京駅・新宿駅から直行高速バスあり）","en":"About 15 min by bus from Sano Station (direct highway buses from Tokyo & Shinjuku)","zh-TW":"從佐野站搭公車約15分鐘（東京站、新宿站另有直達高速巴士）","zh-CN":"从佐野站乘巴士约15分钟（东京站、新宿站另有直达高速巴士）","ko":"사노역에서 버스 약 15분(도쿄역·신주쿠역 직행 고속버스 운행)"}},"outlet_gotemba":{"url":"https://www.premiumoutlets.co.jp/gotemba/","hours":{"ja":"10:00–20:00（12–2月は19:00まで、2月第3木曜休）","en":"10:00–20:00 (until 19:00 Dec–Feb; closed 3rd Thu of Feb)","zh-TW":"10:00–20:00（12至2月營業至19:00，2月第三個週四公休）","zh-CN":"10:00–20:00（12至2月营业至19:00，2月第三个周四休息）","ko":"10:00–20:00(12~2월은 19:00까지, 2월 셋째 목요일 휴무)"},"highlights":{"ja":"富士山を背景にハイブランド巡りができ、箱根や河口湖観光の拠点としても定番。","en":"Shop top international luxury brands against a Mt. Fuji backdrop; easy to pair with Hakone or Kawaguchiko.","zh-TW":"以富士山為背景逛遍一線精品與日系品牌，最適合與箱根或河口湖行程串聯。","zh-CN":"以富士山为背景逛遍一线精品与日系品牌，最适合与箱根或河口湖行程串联。","ko":"후지산을 배경으로 명품과 일본 브랜드를 쇼핑할 수 있으며 하코네·가와구치코 여행과 묶기 좋다."},"bestTime":{"ja":"午前（富士山が見えやすい）","en":"Morning for clear Mt. Fuji views","zh-TW":"上午（富士山能見度較佳）","zh-CN":"上午（富士山能见度较佳）","ko":"오전(후지산 조망에 유리)"},"stay":{"ja":"4〜6時間","en":"4–6 hrs","zh-TW":"4〜6小時","zh-CN":"4〜6小时","ko":"4~6시간"},"walkImpractical":true,"accessNote":{"ja":"御殿場駅から無料シャトルバス約15分（新宿・東京・箱根方面から直行バス多数）","en":"Free shuttle bus ~15 min from Gotemba Station (direct highway buses from Shinjuku, Tokyo & Hakone)","zh-TW":"從御殿場站搭免費接駁巴士約15分鐘（新宿、東京、箱根皆有直達巴士）","zh-CN":"从御殿场站乘免费接驳巴士约15分钟（新宿、东京、箱根皆有直达巴士）","ko":"고텐바역에서 무료 셔틀버스 약 15분(신주쿠·도쿄·하코네 직행 버스 다수)"}},"outlet_karuizawa":{"url":"https://www.karuizawa-psp.jp/","hours":{"ja":"10:00–19:00（季節により20:00まで延長あり）","en":"10:00–19:00 (extended to 20:00 in peak seasons)","zh-TW":"10:00–19:00（旺季部分日期延長至20:00）","zh-CN":"10:00–19:00（旺季部分日期延长至20:00）","ko":"10:00–19:00(성수기 20:00까지 연장 운영)"},"highlights":{"ja":"高原の爽やかな景色の中でショッピングとグルメを満喫でき、東京から新幹線で約1時間。","en":"Shop and dine amid cool highland scenery, just ~1 hour from Tokyo by Hokuriku Shinkansen.","zh-TW":"在涼爽的高原草坪景色中悠閒逛街用餐，從東京搭北陸新幹線約1小時即可抵達。","zh-CN":"在凉爽的高原草坪景色中悠闲逛街用餐，从东京乘北陆新干线约1小时即可抵达。","ko":"상쾌한 고원 풍경 속에서 쇼핑과 미식을 즐길 수 있으며 도쿄에서 호쿠리쿠 신칸센으로 약 1시간 거리."},"bestTime":{"ja":"午前〜夕方","en":"Morning to late afternoon","zh-TW":"上午至傍晚","zh-CN":"上午至傍晚","ko":"오전~저녁"},"stay":{"ja":"3〜5時間","en":"3–5 hrs","zh-TW":"3〜5小時","zh-CN":"3〜5小时","ko":"3~5시간"},"walkImpractical":true,"accessNote":{"ja":"北陸新幹線・軽井沢駅南口から徒歩約3分（在来線ルート検索は横川駅まで・横川駅から路線バス約34分）","en":"3-min walk from Karuizawa Station South Exit via Hokuriku Shinkansen (local rail routing ends at Yokokawa Station; transfer to bus ~34 min)","zh-TW":"搭北陸新幹線至輕井澤站南口步行約3分鐘（一般鐵道路線規劃僅至橫川站，可轉乘路線巴士約34分鐘）","zh-CN":"乘北陆新干线至轻井泽站南口步行约3分钟（普通铁路路线规划仅至横川站，可换乘路线巴士约34分钟）","ko":"호쿠리쿠 신칸센 가루이자와역 남쪽 출구에서 도보 약 3분(일반 철도 경로 검색은 요코카와역까지이며 버스로 약 34분 환승)"}},"tokyo_disneyland":{"url":"https://www.tokyodisneyresort.jp/tdl/","hours":{"ja":"通常 9:00–21:00（日により変動・事前チケット購入推奨）","en":"Usually 9:00–21:00 (varies by date; advance tickets recommended)","zh-TW":"通常 9:00–21:00（依日期異動，建議事前線上購票）","zh-CN":"通常 9:00–21:00（依日期变动，建议提前线上购票）","ko":"보통 9:00–21:00(날짜별 변동, 사전 티켓 구매 권장)"},"highlights":{"ja":"美女と野獣エリアや昼夜のパレード、季節イベントが充実し、舞浜駅から歩いてすぐ。","en":"Beauty and the Beast area, day and night parades, seasonal shows, just a short walk from Maihama Station.","zh-TW":"必玩美女與野獸園區、欣賞日夜花車遊行與煙火秀，從舞濱站步行即可抵達。","zh-CN":"必玩美女与野兽园区、欣赏日夜花车游行与烟花秀，从舞滨站步行即可抵达。","ko":"미녀와 야수 구역과 주야간 퍼레이드, 시즌 이벤트가 알차며 마이하마역에서 걸어서 바로 닿는다."},"bestTime":{"ja":"開園前〜閉園まで終日","en":"Full day from rope drop to night parade","zh-TW":"開園至夜間遊行全日","zh-CN":"开园至夜间游行全日","ko":"개장 전~야간 퍼레이드 종일"},"stay":{"ja":"終日（8〜12時間）","en":"Full day (8–12 hrs)","zh-TW":"全日（8〜12小時）","zh-CN":"全日（8〜12小时）","ko":"종일(8~12시간)"},"walkMin":5},"tokyo_disneysea":{"url":"https://www.tokyodisneyresort.jp/tds/","hours":{"ja":"通常 9:00–21:00（日により変動・事前チケット購入推奨）","en":"Usually 9:00–21:00 (varies by date; advance tickets recommended)","zh-TW":"通常 9:00–21:00（依日期異動，建議事前線上購票）","zh-CN":"通常 9:00–21:00（依日期变动，建议提前线上购票）","ko":"보통 9:00–21:00(날짜별 변동, 사전 티켓 구매 권장)"},"highlights":{"ja":"メディテレーニアンハーバーの夜景ショーやソアリン、ファンタジースプリングスが圧巻。","en":"Mediterranean Harbor night spectaculars, Soaring, and Fantasy Springs make it a full-day highlight.","zh-TW":"地中海港灣的夜間水上大秀、翱翔夢幻奇航與夢幻泉鄉人氣極高，夜景氣氛浪漫迷人。","zh-CN":"地中海港湾的夜间水上大秀、翱翔梦幻奇航与梦幻泉乡人气极高，夜景氛围浪漫迷人。","ko":"메디테러니언 하버 야간 쇼와 소어링, 판타지 스프링스 어트랙션이 압권이다."},"bestTime":{"ja":"開園前〜閉園まで終日","en":"Full day through evening harbor show","zh-TW":"開園至夜間港灣大秀全日","zh-CN":"开园至夜间港湾大秀全日","ko":"개장 전~야간 하버 쇼 종일"},"stay":{"ja":"終日（8〜12時間）","en":"Full day (8–12 hrs)","zh-TW":"全日（8〜12小時）","zh-CN":"全日（8〜12小时）","ko":"종일(8~12시간)"},"walkMin":15,"accessNote":{"ja":"舞浜駅からディズニーリゾートライン約9分（徒歩約15分）","en":"About 9 min via Disney Resort Line monorail from Maihama Station (or ~15 min walk)","zh-TW":"從舞濱站轉乘迪士尼度假區線單軌電車約9分鐘（或步行約15分鐘）","zh-CN":"从舞滨站换乘迪士尼度假区线单轨电车约9分钟（或步行约15分钟）","ko":"마이하마역에서 디즈니 리조트 라인 모노레일 약 9분(도보 약 15분)"}},"sanrio_puroland":{"url":"https://www.puroland.jp/","hours":{"ja":"通常 9:30/10:00–17:00/18:00（日により変動・不定休・要来場予約）","en":"Usually 9:30/10:00–17:00/18:00 (varies by day; advance reservation required)","zh-TW":"通常 9:30/10:00–17:00/18:00（依日期異動，不定休，需事前預約入園）","zh-CN":"通常 9:30/10:00–17:00/18:00（依日期变动，不定期休馆，需提前预约入园）","ko":"보통 9:30/10:00–17:00/18:00(날짜별 변동, 부정기 휴무, 사전 예약 필요)"},"highlights":{"ja":"本格的なミュージカルショーやキャラクターグリーティング、可愛い限定フードが人気。","en":"Elaborate live musical shows, character meet-and-greets and themed cafes all under one roof.","zh-TW":"精緻華麗的室內歌舞劇遊行、角色見面會與造型餐點深受大小朋友與粉絲喜愛。","zh-CN":"精致华丽的室内歌舞剧游行、角色见面会与造型餐点深受大小朋友与粉丝喜爱。","ko":"완성도 높은 뮤지컬 쇼와 캐릭터 그리팅, 귀여운 한정 디저트가 인기다."},"bestTime":{"ja":"開館〜午後","en":"Opening through mid-afternoon","zh-TW":"開館至下午","zh-CN":"开馆至下午","ko":"개관~오후"},"stay":{"ja":"3〜5時間","en":"3–5 hrs","zh-TW":"3〜5小時","zh-CN":"3〜5小时","ko":"3~5시간"},"walkMin":5},"hakkeijima_sea_paradise":{"url":"https://www.seaparadise.co.jp/","hours":{"ja":"水族館 10:00–17:00/19:00頃（季節・曜日により変動、入島無料）","en":"Aquarium ~10:00–17:00/19:00 (varies by season/day; island admission free)","zh-TW":"水族館約 10:00–17:00/19:00（依季節與星期異動，入島免費）","zh-CN":"水族馆约 10:00–17:00/19:00（依季节与星期变动，入岛免费）","ko":"수족관 약 10:00–17:00/19:00(계절·요일별 변동, 섬 입장은 무료)"},"highlights":{"ja":"シロイルカやイワシの大群ショー、海へ突き出すジェットコースターが見どころ。","en":"Beluga whales, sardine-school shows and an over-water roller coaster on a scenic bay island.","zh-TW":"必看白鯨與沙丁魚風暴秀、互動海洋館以及伸向海面的雲霄飛車，親子情侶都適合。","zh-CN":"必看白鲸与沙丁鱼风暴秀、互动海洋馆以及伸向海面的过山车，亲子情侣都适合。","ko":"벨루가와 정어리 떼 공연, 바다 위로 뻗은 롤러코스터가 대표 볼거리다."},"bestTime":{"ja":"午前〜夕方","en":"Morning to late afternoon","zh-TW":"上午至傍晚","zh-CN":"上午至傍晚","ko":"오전~저녁"},"stay":{"ja":"4〜6時間","en":"4–6 hrs","zh-TW":"4〜6小時","zh-CN":"4〜6小时","ko":"4~6시간"},"walkMin":5},"moominvalley_park":{"url":"https://metsa-hanno.com/","hours":{"ja":"10:00–17:00（土日祝・季節により延長あり）","en":"10:00–17:00 (extended hours on weekends and select seasons)","zh-TW":"10:00–17:00（週末假日與旺季延長開放）","zh-CN":"10:00–17:00（周末假日与旺季延长开放）","ko":"10:00–17:00(주말·공휴일 및 시즌별 연장 운영)"},"highlights":{"ja":"ムーミン屋敷の見学や湖畔の散策、隣接する無料エリアのメッツァビレッジで北欧グルメも楽しめる。","en":"Tour the Moominhouse, stroll lakeside trails, and enjoy Nordic food at adjacent free-entry Metsa Village.","zh-TW":"可參觀嚕嚕米屋敷、欣賞湖畔自然風景，並順遊相鄰免費入園的北歐風梅薩村市集。","zh-CN":"可参观姆明屋、欣赏湖畔自然风景，并顺游相邻免费入园的北欧风梅萨村市集。","ko":"무민 하우스 관람과 호숫가 산책, 인접한 무료 구역 메차 빌리지의 북유럽 먹거리를 함께 즐길 수 있다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"3〜5時間","en":"3–5 hrs","zh-TW":"3〜5小時","zh-CN":"3〜5小时","ko":"3~5시간"},"walkImpractical":true,"accessNote":{"ja":"飯能駅北口からメッツァ行き直行バス約13分","en":"About 13 min by direct bus from Hanno Station North Exit","zh-TW":"從飯能站北口搭乘直達巴士約13分鐘","zh-CN":"从饭能站北口搭乘直达巴士约13分钟","ko":"한노역 북쪽 출구에서 직행 버스 약 13분"}},"fuji_q_highland":{"url":"https://www.fujiq.jp/","hours":{"ja":"9:00–17:00/19:00頃（季節・曜日により変動・入園無料）","en":"Usually 9:00–17:00/19:00 (varies by season/day; park entry free)","zh-TW":"約 9:00–17:00/19:00（依季節與星期異動，入園免費、設施可單購或買通票）","zh-CN":"约 9:00–17:00/19:00（依季节与星期变动，入园免费、设施可单购或买通票）","ko":"보통 9:00–17:00/19:00(계절·요일별 변동, 입장 무료)"},"highlights":{"ja":"FUJIYAMAやええじゃないかなど絶叫系コースターと、間近に迫る富士山の絶景が圧巻。","en":"Ride mega-coasters like Fujiyama and Eejanaika with unobstructed Mt. Fuji views right beside the tracks.","zh-TW":"在近距離富士山絕景下挑戰高飛車、高空雲霄飛車與戰慄迷宮，車站出站即達。","zh-CN":"在近距离富士山绝景下挑战高飞车、高空过山车与战栗迷宫，车站出站即达。","ko":"후지산을 눈앞에 두고 후지야마·에에자나이카 등 초대형 롤러코스터를 탈 수 있다."},"bestTime":{"ja":"開園〜夕方","en":"Morning opening to late afternoon","zh-TW":"開園至傍晚","zh-CN":"开园至傍晚","ko":"개장~저녁"},"stay":{"ja":"4〜7時間","en":"4–7 hrs","zh-TW":"4〜7小時","zh-CN":"4〜7小时","ko":"4~7시간"},"walkMin":1},"kamogawa_seaworld":{"url":"https://www.kamogawa-seaworld.jp/","hours":{"ja":"9:00–16:00/17:00（季節により変動・不定休）","en":"9:00–16:00/17:00 (varies by season; occasional closed days)","zh-TW":"9:00–16:00/17:00（依季節異動，不定休）","zh-CN":"9:00–16:00/17:00（依季节变动，不定期休馆）","ko":"9:00–16:00/17:00(계절별 변동, 부정기 휴관)"},"highlights":{"ja":"豪快な水しぶきが上がるシャチショーやベルーガ・イルカの展示が見応え抜群。","en":"Splash-filled killer whale shows, beluga exhibits and oceanfront stadiums right beside the surf.","zh-TW":"不可錯過水花四濺的虎鯨秀、白鯨與海豚海獅演出，園區緊鄰太平洋海灘景色遼闊。","zh-CN":"不可错过水花四溅的虎鲸秀、白鲸与海豚海狮演出，园区紧邻太平洋海滩景色辽阔。","ko":"거대한 물보라가 튀는 범고래 쇼와 벨루가·돌고래 공연이 압도적이다."},"bestTime":{"ja":"午前〜午後","en":"Morning to mid-afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"3〜5時間","en":"3–5 hrs","zh-TW":"3〜5小時","zh-CN":"3〜5小时","ko":"3~5시간"},"walkImpractical":true,"accessNote":{"ja":"安房鴨川駅西口から無料送迎バス約10分","en":"Free shuttle bus ~10 min from Awa-Kamogawa Station West Exit","zh-TW":"從安房鴨川站西口搭乘免費接駁巴士約10分鐘","zh-CN":"从安房鸭川站西口搭乘免费接驳巴士约10分钟","ko":"아와카모가와역 서쪽 출구에서 무료 셔틀버스 약 10분"}},"kawaguchiko_ropeway":{"url":"https://www.mtfujiropeway.jp/","hours":{"ja":"9:00–17:00頃（季節により変動、天候により運休あり）","en":"About 9:00–17:00 (varies by season; may suspend in high winds)","zh-TW":"約 9:00–17:00（依季節異動，強風惡劣天候可能停駛）","zh-CN":"约 9:00–17:00（依季节变动，强风恶劣天气可能停运）","ko":"약 9:00–17:00(계절별 변동, 강풍 시 운휴 가능)"},"highlights":{"ja":"山頂展望台から富士山と河口湖の大パノラマを望み、湖畔の遊覧船やカフェ巡りも人気。","en":"Sweeping views of Mt. Fuji and Lake Kawaguchi from the summit deck, plus lake cruises and lakeside cafes.","zh-TW":"從山頂展望台與絕景鞦韆將富士山與河口湖盡收眼底，亦可順搭湖上遊覽船。","zh-CN":"从山顶展望台与绝景秋千将富士山与河口湖尽收眼底，亦可顺乘湖上游览船。","ko":"정상 전망대에서 후지산과 가와구치코 대파노라마를 감상하고 유람선과 호숫가 카페도 즐길 수 있다."},"bestTime":{"ja":"早朝〜午前（晴天・逆さ富士狙い）","en":"Early morning for clear Mt. Fuji views","zh-TW":"清晨至上午（晴朗易見清晰富士山）","zh-CN":"清晨至上午（晴朗易见清晰富士山）","ko":"이른 아침~오전(맑은 후지산 조망)"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":15,"accessNote":{"ja":"河口湖駅から徒歩約15分、または周遊バス約10分","en":"About 15 min walk or 10 min sightseeing bus from Kawaguchiko Station","zh-TW":"從河口湖站步行約15分鐘，或搭周遊巴士約10分鐘","zh-CN":"从河口湖站步行约15分钟，或乘周游巴士约10分钟","ko":"가와구치코역에서 도보 약 15분 또는 주유버스 약 10분"}},"arakurayama_sengen":{"url":"https://www.arakurayama-sakura.com/","hours":{"ja":"終日開放（展望デッキは24時間、桜シーズンは入場整理あり）","en":"Open 24 hours (crowd management applies during cherry blossom season)","zh-TW":"全天開放（櫻花祭期間展望台實施人流管制）","zh-CN":"全天开放（樱花季期间展望台实施人流管制）","ko":"상시 개방(벚꽃 시즌에는 전망대 입장 제한 운영)"},"highlights":{"ja":"398段の石段を登った先から、日本を象徴する五重塔と富士山の構図を楽しめる。","en":"Climb 398 stone steps to the observation deck for Japan's iconic pagoda-and-Mt. Fuji vista.","zh-TW":"登上398階石階即可抵達展望台，清晨逆光較少、拍出清晰富士山的機率最高。","zh-CN":"登上398级石阶即可抵达展望台，清晨逆光较少、拍出清晰富士山的概率最高。","ko":"398개 돌계단을 오르면 일본을 상징하는 오층탑과 후지산 구도를 감상할 수 있다."},"bestTime":{"ja":"早朝〜午前","en":"Early morning to mid-morning","zh-TW":"清晨至上午","zh-CN":"清晨至上午","ko":"이른 아침~오전"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":10,"accessNote":{"ja":"下吉田駅から徒歩約10分で公園入口、さらに展望台まで石段398段（約15分）","en":"About 10 min walk from Shimoyoshida Station to park entrance, plus 398 steps (~15 min) to deck","zh-TW":"從下吉田站步行約10分鐘至公園入口，再登398階石階約15分鐘抵達展望台","zh-CN":"从下吉田站步行约10分钟至公园入口，再登398级石阶约15分钟抵达展望台","ko":"시모요시다역에서 공원 입구까지 도보 약 10분, 전망대까지 돌계단 398계단(약 15분)"}},"oshino_hakkai":{"url":"https://oshino-navi.com/","hours":{"ja":"散策自由（中池・榛の木林資料館など有料施設は9:00–17:00頃）","en":"Open 24 hours for strolling (Hannoki Bayashi Museum ~9:00–17:00)","zh-TW":"村落全天開放散步（資料館等付費設施約 9:00–17:00）","zh-CN":"村落全天开放散步（资料馆等付费设施约 9:00–17:00）","ko":"상시 산책 가능(자료관 등 유료 시설 약 9:00–17:00)"},"highlights":{"ja":"底まで透き通るコバルトブルーの湧池巡りと、名水を使ったそばや草餅の食べ歩きが魅力。","en":"Wander cobalt-blue spring ponds and sample spring-water soba noodles and grilled mugwort mochi.","zh-TW":"欣賞清澈見底的湧泉與錦鯉，品嚐當地名水蕎麥麵與現烤草餅，並遠眺富士山景。","zh-CN":"欣赏清澈见底的涌泉与锦鲤，品尝当地名水荞麦面与现烤草饼，并远眺富士山景。","ko":"바닥까지 비치는 푸른 용수 연못을 둘러보고 명수로 만든 소바와 쑥떡을 맛볼 수 있다."},"bestTime":{"ja":"午前","en":"Morning","zh-TW":"上午","zh-CN":"上午","ko":"오전"},"stay":{"ja":"1.5〜2時間","en":"1.5–2 hrs","zh-TW":"1.5〜2小時","zh-CN":"1.5〜2小时","ko":"1.5~2시간"},"walkImpractical":true,"accessNote":{"ja":"富士山駅または河口湖駅から路線バスで約20〜25分","en":"About 20–25 min by local bus from Mt. Fuji Station or Kawaguchiko Station","zh-TW":"從富士山站或河口湖站搭路線公車約20至25分鐘","zh-CN":"从富士山站或河口湖站乘路线巴士约20至25分钟","ko":"후지산역 또는 가와구치코역에서 노선버스 약 20~25분"}},"mt_fuji_5th_station":{"url":"https://www.fujisan-climb.jp/","hours":{"ja":"売店・小御嶽神社は概ね8:30–17:00（冬季・悪天候時は富士スバルライン通行止の場合あり）","en":"Shops & Komitake Shrine ~8:30–17:00 (Fuji Subaru Line may close in winter snow or bad weather)","zh-TW":"商店與小御嶽神社約 8:30–17:00（冬季積雪或惡劣天候時道路可能封閉）","zh-CN":"商店与小御岳神社约 8:30–17:00（冬季积雪或恶劣天气时道路可能封闭）","ko":"매점·고미타케 신사 약 8:30–17:00(겨울철 적설·악천후 시 도로 통제 가능)"},"highlights":{"ja":"小御嶽神社の参拝や簡易郵便局、展望台からの雲海鑑賞を楽しめ、夏期は吉田ルートの登山口となる。","en":"Visit Komitake Shrine, mail a postcard from the mountain post office, and enjoy views above the cloud line.","zh-TW":"可參拜小御嶽神社、在五合目郵局寄出紀念明信片，夏季7至9月上旬為吉田線登山口。","zh-CN":"可参拜小御岳神社、在五合目邮局寄出纪念明信片，夏季7至9月上旬为吉田线登山口。","ko":"고미타케 신사 참배와 5합목 우체국, 운해 감상이 가능하며 여름철 요시다 루트 등산로 입구다."},"bestTime":{"ja":"午前（春〜秋推奨・防寒着必須）","en":"Morning (spring–autumn best; bring warm layers)","zh-TW":"上午（建議春至秋季造訪，山上氣溫低需備保暖衣物）","zh-CN":"上午（建议春至秋季造访，山上气温低需备保暖衣物）","ko":"오전(봄~가을 추천, 방한복 필수)"},"stay":{"ja":"1.5〜2時間","en":"1.5–2 hrs","zh-TW":"1.5〜2小時","zh-CN":"1.5〜2小时","ko":"1.5~2시간"},"walkImpractical":true,"accessNote":{"ja":"河口湖駅または富士山駅から登山バス約50分（冬季積雪時は四合目以下折返しの場合あり）","en":"About 50 min by bus from Kawaguchiko or Mt. Fuji Station (seasonal winter road closures possible)","zh-TW":"從河口湖站或富士山站搭登山巴士約50分鐘（冬季積雪時可能僅行駛至一至四合目）","zh-CN":"从河口湖站或富士山站乘登山巴士约50分钟（冬季积雪时可能仅行驶至一至四合目）","ko":"가와구치코역 또는 후지산역에서 버스 약 50분(겨울철 적설 시 구간 단축 운행 가능)"}},"cupnoodles_museum":{"url":"https://www.cupnoodles-museum.jp/ja/yokohama/","hours":{"ja":"10:00–18:00（最終入館17:00、火曜休・祝日の場合は翌平日休）","en":"10:00–18:00 (last entry 17:00; closed Tue or following weekday if holiday)","zh-TW":"10:00–18:00（最後入館17:00，週二休館，遇國定假日順延）","zh-CN":"10:00–18:00（最后入馆17:00，周二闭馆，遇法定假日顺延）","ko":"10:00–18:00(최종 입장 17:00, 화요일 휴관·공휴일 시 익일 휴관)"},"highlights":{"ja":"マイカップヌードルファクトリーや世界各国の麺を味わえるフードコートが充実。","en":"Customize soup and toppings at My Cupnoodles Factory and sample noodle dishes from around the world.","zh-TW":"體驗專屬杯麵工廠與雞湯拉麵手作坊，還能在世界麵食街品嚐各國特色麵點。","zh-CN":"体验专属杯面工厂与鸡汤拉面手作坊，还能在世界面食街品尝各国特色面点。","ko":"마이 컵누들 팩토리 체험과 세계 각국의 면 요리를 맛보는 누들 바자가 알차다."},"bestTime":{"ja":"午前〜午後（体験は事前予約推奨）","en":"Morning to afternoon (advance workshop booking recommended)","zh-TW":"上午至下午（手作體驗建議事前預約）","zh-CN":"上午至下午（手作体验建议提前预约）","ko":"오전~오후(체험 사전 예약 권장)"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":8},"yamashita_park":{"url":"https://www.city.yokohama.lg.jp/kurashi/machizukuri-kankyo/midori-koen/koen/koen/daihyoteki/kouen008.html","hours":{"ja":"終日開放（氷川丸は10:00–17:00・月曜休）","en":"Open 24 hours (Hikawa Maru ship museum 10:00–17:00, closed Mon)","zh-TW":"全天開放（冰川丸參觀 10:00–17:00，週一休館）","zh-CN":"全天开放（冰川丸参观 10:00–17:00，周一闭馆）","ko":"상시 개방(히카와마루 10:00–17:00, 월요일 휴관)"},"highlights":{"ja":"春と秋の未来のバラ園、赤い靴はいてた女の子像、中華街と赤レンガ倉庫を結ぶ海辺散歩が魅力。","en":"Spring and autumn rose gardens, harbor cruise pier, and scenic seafront walk linking Chinatown to Red Brick Warehouse.","zh-TW":"春秋兩季玫瑰園盛開，適合串聯中華街、元町與紅磚倉庫悠閒散步賞海景與夜景。","zh-CN":"春秋两季玫瑰园盛开，适合串联中华街、元町与红砖仓库悠闲散步赏海景与夜景。","ko":"봄·가을 장미 정원과 바닷가 산책로가 아름다우며 차이나타운과 아카렌가 창고를 잇는 동선으로 좋다."},"bestTime":{"ja":"夕方〜夜（港の夜景が美しい）","en":"Late afternoon to evening for harbor views","zh-TW":"傍晚至夜間（海港夕陽與夜景迷人）","zh-CN":"傍晚至夜间（海港夕阳与夜景迷人）","ko":"저녁~밤(항구 야경 추천)"},"stay":{"ja":"1〜1.5時間","en":"1–1.5 hrs","zh-TW":"1〜1.5小時","zh-CN":"1〜1.5小时","ko":"1~1.5시간"},"walkMin":3},"yokohama_landmark_tower":{"url":"https://www.yokohama-landmark.jp/skygarden/","hours":{"ja":"10:00–21:00（土曜・特定日は22:00まで、最終入場30分前）","en":"10:00–21:00 (until 22:00 on Sat & select dates; last entry 30 min prior)","zh-TW":"10:00–21:00（週六與特定日延長至22:00，最後入場為閉館前30分鐘）","zh-CN":"10:00–21:00（周六与特定日延长至22:00，最后入场为闭馆前30分钟）","ko":"10:00–21:00(토요일·특정일 22:00까지, 최종 입장 마감 30분 전)"},"highlights":{"ja":"日本屈指の高速エレベーターで約40秒で69階へ到達。大観覧車やベイブリッジの夜景は必見。","en":"Zoom up to the 69th floor in ~40 seconds for dazzling night views over the Ferris wheel and Yokohama Bay.","zh-TW":"搭乘超高速電梯約40秒直達69樓，俯瞰摩天輪與橫濱港灣的璀璨夜景格外震撼。","zh-CN":"搭乘超高速电梯约40秒直达69楼，俯瞰摩天轮与横滨港湾的璀璨夜景格外震撼。","ko":"초고속 엘리베이터로 약 40초 만에 69층에 올라 대관람차와 요코하마항 야경을 내려다본다."},"bestTime":{"ja":"日没前後〜夜","en":"Sunset to night","zh-TW":"日落前後至夜間","zh-CN":"日落前后至夜间","ko":"일몰 전후~밤"},"stay":{"ja":"1〜1.5時間","en":"1–1.5 hrs","zh-TW":"1〜1.5小時","zh-CN":"1〜1.5小时","ko":"1~1.5시간"},"walkMin":3},"kamakura_kokomae":{"url":"https://www.enoden.co.jp/","hours":{"ja":"終日見学可（公道・踏切のため交通ルール厳守、車道への飛び出し禁止）","en":"Open public crossing (please stay on sidewalks and follow traffic safety rules)","zh-TW":"全天可參觀（位於一般道路與鐵道旁，請務必於人行道拍攝並遵守交通秩序）","zh-CN":"全天可参观（位于一般道路与铁道旁，请务必于人行道拍摄并遵守交通秩序）","ko":"상시 관람 가능(일반 도로·건널목이므로 인도에서 안전하게 촬영)"},"highlights":{"ja":"ホームや踏切越しに広がる七里ヶ浜の海と江ノ電のコントラストが印象的。","en":"Watch Enoden streetcars glide past Shichirigahama Beach with Enoshima visible across the bay.","zh-TW":"在車站月台與平交道旁欣賞江之電列車駛過波光粼粼的湘南海岸，傍晚夕陽更是迷人。","zh-CN":"在车站站台与平交道旁欣赏江之电列车驶过波光粼粼的湘南海岸，傍晚夕阳更是迷人。","ko":"승강장과 건널목 너머로 펼쳐진 시치리가하마 바다와 에노덴 열차의 조화가 인상적이다."},"bestTime":{"ja":"午前〜夕方（早朝は比較的空いている）","en":"Early morning (fewer crowds) or sunset","zh-TW":"清晨（人潮較少）或傍晚夕陽時分","zh-CN":"清晨（人潮较少）或傍晚夕阳时分","ko":"이른 아침(한산함) 또는 해질녘"},"stay":{"ja":"30分〜1時間","en":"30–60 min","zh-TW":"30分鐘〜1小時","zh-CN":"30分钟〜1小时","ko":"30분~1시간"},"walkMin":1},"komachi_dori":{"url":"https://www.kamakura-komachi.com/","hours":{"ja":"店舗により異なる（多くは10:00–18:00頃）","en":"Varies by shop (most open ~10:00–18:00)","zh-TW":"依各店舖不同（多數約 10:00–18:00）","zh-CN":"依各店铺不同（多数约 10:00–18:00）","ko":"점포마다 다름(대부분 약 10:00–18:00)"},"highlights":{"ja":"赤い鳥居をくぐり、鎌倉名物の鳩サブレー・抹茶ジェラート・しらすグルメや雑貨店を巡れる。","en":"Pass under the red torii gate to browse matcha gelato, shirasu bowls, Japanese crafts and souvenirs.","zh-TW":"穿過入口朱紅鳥居即可邊逛邊品嚐鎌倉可樂餅、濃厚抹茶霜淇淋、紫薯甜點與特色伴手禮。","zh-CN":"穿过入口朱红鸟居即可边逛边品尝镰仓可乐饼、浓厚抹茶霜淇淋、紫薯甜点与特色伴手礼。","ko":"붉은 도리이를 지나 말차 아이스크림, 시라스 덮밥, 가마쿠라 기념품 가게를 둘러볼 수 있다."},"bestTime":{"ja":"午前10時〜午後","en":"10:00 to mid-afternoon","zh-TW":"上午10點至下午","zh-CN":"上午10点至下午","ko":"오전 10시~오후"},"stay":{"ja":"1〜2時間","en":"1–2 hrs","zh-TW":"1〜2小時","zh-CN":"1〜2小时","ko":"1~2시간"},"walkMin":1},"lake_ashi_pirate_ship":{"url":"https://www.hakonenavi.jp/hakone-kankosen/","hours":{"ja":"概ね9:30–17:00頃（季節・航路によりダイヤ変動、悪天候時欠航あり）","en":"Approx. 9:30–17:00 (timetables vary by season; may suspend in high winds)","zh-TW":"約 9:30–17:00（班次依季節調整，強風濃霧可能停航）","zh-CN":"约 9:30–17:00（班次依季节调整，强风浓雾可能停航）","ko":"약 9:30–17:00(계절별 운항 시간 변동, 강풍 시 결항 가능)"},"highlights":{"ja":"大涌谷のロープウェイと海賊船を組み合わせた箱根ゴールデンコースで絶景を満喫できる。","en":"Pair the Hakone Ropeway from Owakudani with a Lake Ashi cruise for the classic Hakone round course.","zh-TW":"推薦搭配箱根空中纜車與登山電車走經典環狀路線，在甲板吹風欣賞湖光山色。","zh-CN":"推荐搭配箱根空中缆车与登山电车走经典环状路线，在甲板吹风欣赏湖光山色。","ko":"오와쿠다니 로프웨이와 해적선을 연계한 하코네 골든 코스로 절경을 만끽할 수 있다."},"bestTime":{"ja":"午前〜昼（富士山が見えやすい）","en":"Morning to midday","zh-TW":"上午至中午（能見度較佳）","zh-CN":"上午至中午（能见度较佳）","ko":"오전~낮"},"stay":{"ja":"1.5〜2.5時間","en":"1.5–2.5 hrs","zh-TW":"1.5〜2.5小時","zh-CN":"1.5〜2.5小时","ko":"1.5~2.5시간"},"walkImpractical":true,"accessNote":{"ja":"箱根湯本駅から箱根登山バス約35〜40分で元箱根港・箱根町港（またはロープウェイで桃源台港）","en":"About 35–40 min by bus from Hakone-Yumoto Station to Moto-Hakone Port (or via ropeway to Togendai)","zh-TW":"從箱根湯本站搭箱根登山巴士約35至40分鐘至元箱根港，或搭空中纜車至桃源台港","zh-CN":"从箱根汤本站乘箱根登山巴士约35至40分钟至元箱根港，或乘空中缆车至桃源台港","ko":"하코네유모토역에서 버스 약 35~40분(모토하코네항) 또는 로프웨이로 도겐다이항 이동"}},"hakone_open_air_museum":{"url":"https://www.hakone-oam.or.jp/","hours":{"ja":"9:00–17:00（最終入館16:30、年中無休）","en":"9:00–17:00 (last entry 16:30; open daily)","zh-TW":"9:00–17:00（最後入館16:30，全年無休）","zh-CN":"9:00–17:00（最后入馆16:30，全年无休）","ko":"9:00–17:00(최종 입장 16:30, 연중무휴)"},"highlights":{"ja":"幸せをよぶシンフォニー彫刻のステンドグラス空間や天然温泉の足湯、ピカソコレクションが見どころ。","en":"Step inside the kaleidoscopic Symphonic Sculpture stained-glass tower, relax at the hot-spring footbath, and tour the Picasso hall.","zh-TW":"必訪夢幻彩繪玻璃螺旋塔「鴻運交響雕塑」、館內免費源泉足湯與豐富畢卡索館藏。","zh-CN":"必访梦幻彩绘玻璃螺旋塔「鸿运交响雕塑」、馆内免费源泉足汤与丰富毕加索馆藏。","ko":"스테인드글라스 탑과 천연 온천 족욕장, 피카소 컬렉션이 대표 볼거리다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":2},"odawara_castle":{"url":"https://odawaracastle.com/","hours":{"ja":"天守閣 9:00–17:00（最終入館16:30、12月第2水曜・年末年始休）","en":"Castle Keep 9:00–17:00 (last entry 16:30; closed 2nd Wed of Dec & Dec 31–Jan 1)","zh-TW":"天守閣 9:00–17:00（最後入館16:30，12月第二個週三及年底年初休館）","zh-CN":"天守阁 9:00–17:00（最后入馆16:30，12月第二个周三及年底年初闭馆）","ko":"천수각 9:00–17:00(최종 입장 16:30, 12월 둘째 수요일·연말연시 휴관)"},"highlights":{"ja":"箱根や熱海の玄関口・小田原駅から徒歩10分で訪れやすく、侍・忍者体験施設も併設。","en":"Easy 10-min walk from Odawara Station (gateway to Hakone & Atami), with samurai and ninja museums on site.","zh-TW":"位於前往箱根與熱海的門戶小田原站步行10分鐘處，城址公園內另有武士館與忍者館。","zh-CN":"位于前往箱根与热海的门户小田原站步行10分钟处，城址公园内另有武士馆与忍者馆。","ko":"하코네·아타미 관문인 오다와라역에서 도보 10분 거리이며 사무라이·닌자 체험관도 함께 있다."},"bestTime":{"ja":"午前〜夕方（春は桜・初夏はあじさい）","en":"Morning to afternoon (cherry blossoms in spring, hydrangeas in June)","zh-TW":"上午至傍晚（春季賞櫻、初夏賞繡球花）","zh-CN":"上午至傍晚（春季赏樱、初夏赏绣球花）","ko":"오전~저녁(봄 벚꽃·초여름 수국)"},"stay":{"ja":"1.5〜2時間","en":"1.5–2 hrs","zh-TW":"1.5〜2小時","zh-CN":"1.5〜2小时","ko":"1.5~2시간"},"walkMin":10},"nokogiriyama_nihonji":{"url":"https://www.nihonji.jp/","hours":{"ja":"日本寺 9:00–16:00（ロープウェイは概ね9:00–17:00・冬季16:00）","en":"Nihon-ji Temple 9:00–16:00 (Ropeway ~9:00–17:00; 16:00 in winter)","zh-TW":"日本寺 9:00–16:00（鋸山纜車約 9:00–17:00，冬季至16:00）","zh-CN":"日本寺 9:00–16:00（锯山缆车约 9:00–17:00，冬季至16:00）","ko":"니혼지 9:00–16:00(로프웨이 약 9:00–17:00, 동절기 16:00)"},"highlights":{"ja":"ロープウェイで山頂へ登り、東京湾と富士山を見渡す地獄のぞき・百尺観音・大仏を巡る。","en":"Ride the ropeway up to walk past the Hundred-Shaku Kannon, thrilling cliff overhang, and giant carved Buddha.","zh-TW":"搭纜車登頂後可遠眺東京灣與富士山，沿山道參拜百尺觀音、千五百羅漢與31公尺大佛。","zh-CN":"乘缆车登顶后可远眺东京湾与富士山，沿山道参拜百尺观音、千五百罗汉与31米大佛。","ko":"로프웨이로 정상에 올라 도쿄만과 후지산을 내려다보며 백척관음과 대불을 둘러본다."},"bestTime":{"ja":"午前〜昼過ぎ（歩きやすい靴推奨）","en":"Morning to early afternoon (wear walking shoes)","zh-TW":"上午至午後（山路階梯多，建議穿好走的鞋）","zh-CN":"上午至午后（山路阶梯多，建议穿好走的鞋）","ko":"오전~이른 오후(편한 운동화 권장)"},"stay":{"ja":"2.5〜3.5時間","en":"2.5–3.5 hrs","zh-TW":"2.5〜3.5小時","zh-CN":"2.5〜3.5小时","ko":"2.5~3.5시간"},"walkMin":8,"accessNote":{"ja":"浜金谷駅から徒歩約8分で鋸山ロープウェー山麓駅","en":"About 8 min walk from Hamakanaya Station to Nokogiriyama Ropeway lower station","zh-TW":"從濱金谷站步行約8分鐘抵達鋸山纜車山麓站","zh-CN":"从滨金谷站步行约8分钟抵达锯山缆车山麓站","ko":"하마카나야역에서 노코기리야마 로프웨이 승강장까지 도보 약 8분"}},"mother_farm":{"url":"https://www.motherfarm.co.jp/","hours":{"ja":"2–11月 9:30–16:30（土日祝 9:00–17:00）、12–1月 10:00–16:00（冬季休園日あり）","en":"Feb–Nov 9:30–16:30 (weekends 9:00–17:00); Dec–Jan 10:00–16:00 (select winter closures)","zh-TW":"2至11月 9:30–16:30（週末假日 9:00–17:00）；12至1月 10:00–16:00（冬季有休園日）","zh-CN":"2至11月 9:30–16:30（周末假日 9:00–17:00）；12至1月 10:00–16:00（冬季有闭园日）","ko":"2~11월 9:30–16:30(주말 9:00–17:00), 12~1월 10:00–16:00(동절기 휴장일 있음)"},"highlights":{"ja":"春の菜の花・夏の桃色吐息、こぶたのレースやアルパカふれあい、牧場ソフトクリームが定番。","en":"Spring rapeseed blossoms, summer petunia hills, sheepdog shows, animal feeding and fresh dairy treats.","zh-TW":"春天賞滿山油菜花海、夏天賞粉紅矮牽牛，還能看小豬賽跑、牧羊犬秀並品嚐新鮮乳製品。","zh-CN":"春天赏满山油菜花海、夏天赏粉红矮牵牛，还能看小猪赛跑、牧羊犬秀并品尝新鲜乳制品。","ko":"봄 유채꽃밭과 아기 돼지 경주, 알파카 교감 체험, 목장 소프트아이스크림이 인기다."},"bestTime":{"ja":"午前〜午後（春・夏・秋が特におすすめ）","en":"Morning to afternoon (spring through autumn)","zh-TW":"上午至下午（春夏秋花季最推薦）","zh-CN":"上午至下午（春夏秋花季最推荐）","ko":"오전~오후(봄·여름·가을 추천)"},"stay":{"ja":"3〜5時間","en":"3–5 hrs","zh-TW":"3〜5小時","zh-CN":"3〜5小时","ko":"3~5시간"},"walkImpractical":true,"accessNote":{"ja":"君津駅南口から直通路線バス約35分（佐貫町駅からも路線バスあり）","en":"About 35 min by direct bus from Kimitsu Station South Exit","zh-TW":"從君津站南口搭乘直達路線公車約35分鐘","zh-CN":"从君津站南口搭乘直达路线巴士约35分钟","ko":"기미쓰역 남쪽 출구에서 직행 노선버스 약 35분"}},"sawara_historic_district":{"url":"https://www.suigo-sawara.ne.jp/","hours":{"ja":"町並み散策自由（店舗・舟めぐりは概ね10:00–16:00/17:00）","en":"Open for strolling anytime (shops & canal boats typically 10:00–16:00/17:00)","zh-TW":"老街全天開放散步（商家與運河遊船約 10:00–16:00/17:00）","zh-CN":"老街全天开放散步（商家与运河游船约 10:00–16:00/17:00）","ko":"거리 산책 상시 가능(상점·뱃놀이 약 10:00–16:00/17:00)"},"highlights":{"ja":"柳並木の小野川を小舟で巡り、樋橋（ジャージャー橋）や老舗の醤油・日本酒蔵を楽しめる。","en":"Glide down the willow-lined canal by wooden boat, see Ja-Ja Bridge, and visit historic soy sauce and sake breweries.","zh-TW":"乘傳統木舟穿梭垂柳運河、欣賞每半小時落水的樋橋，並走訪百年醬油與清酒老舖。","zh-CN":"乘传统木舟穿梭垂柳运河、欣赏每半小时落水的樋桥，并走访百年酱油与清酒老铺。","ko":"버드나무가 늘어선 오노가와 강 뱃놀이와 자자 다리, 전통 간장·사케 양조장을 즐길 수 있다."},"bestTime":{"ja":"午前10時〜夕方","en":"10:00 to late afternoon","zh-TW":"上午10點至傍晚","zh-CN":"上午10点至傍晚","ko":"오전 10시~저녁"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":10},"inubosaki_choshi":{"url":"https://www.choshi-kanko.com/","hours":{"ja":"灯台参観 8:30–16:00（3–9月は17:00まで・荒天時休止の場合あり）","en":"Lighthouse climbing 8:30–16:00 (until 17:00 Mar–Sep; may close in storms)","zh-TW":"燈塔登塔參觀 8:30–16:00（3至9月營業至17:00，惡劣天候可能暫停）","zh-CN":"灯塔登塔参观 8:30–16:00（3至9月营业至17:00，恶劣天气可能暂停）","ko":"등대 관람 8:30–16:00(3~9월 17:00까지, 악천후 시 중단 가능)"},"highlights":{"ja":"99段の螺旋階段を登る絶景展望と、レトロな銚子電鉄・犬吠テラステラスでの海鮮グルメが魅力。","en":"Climb 99 spiral steps for 360-degree ocean views, ride the retro Choshi Electric Railway and enjoy fresh seafood.","zh-TW":"登99階螺旋梯飽覽三面環海絕景，逛犬吠露台市集品嚐現撈海鮮與銚子電鐵名產濕煎餅。","zh-CN":"登99级螺旋梯饱览三面环海绝景，逛犬吠露台市集品尝现捞海鲜与铫子电铁名产湿煎饼。","ko":"99계단 나선 계단 전망대와 복고풍 조시 전철, 신선한 해산물 요리를 함께 즐길 수 있다."},"bestTime":{"ja":"午前〜夕方","en":"Morning to sunset","zh-TW":"上午至傍晚","zh-CN":"上午至傍晚","ko":"오전~저녁"},"stay":{"ja":"1.5〜2.5時間","en":"1.5–2.5 hrs","zh-TW":"1.5〜2.5小時","zh-CN":"1.5〜2.5小时","ko":"1.5~2.5시간"},"walkMin":7},"railway_museum_omiya":{"url":"https://www.railway-museum.jp/","hours":{"ja":"10:00–17:00（最終入館16:30、火曜・年末年始休）","en":"10:00–17:00 (last entry 16:30; closed Tue & New Year)","zh-TW":"10:00–17:00（最後入館16:30，週二及年底年初休館）","zh-CN":"10:00–17:00（最后入馆16:30，周二及年底年初闭馆）","ko":"10:00–17:00(최종 입장 16:30, 화요일·연말연시 휴관)"},"highlights":{"ja":"大宮駅からニューシャトル1駅で直結。巨大ジオラマや転車台回転実演、新幹線ビューラウンジが必見。","en":"One stop from Omiya on the New Shuttle; enjoy the giant diorama, turntable demo and Shinkansen viewing lounge.","zh-TW":"大宮站轉乘新都市交通僅1站即達，必看巨型鐵道模型秀、轉車盤旋轉與近距離觀賞行駛中的新幹線。","zh-CN":"大宫站换乘新都市交通仅1站即达，必看巨型铁道模型秀、转车盘旋转与近距离观赏行驶中的新干线。","ko":"오미야역에서 뉴셔틀 1정거장 거리. 대형 디오라마와 전차대 회전 시연, 신칸센 전망 라운지가 필수 코스다."},"bestTime":{"ja":"開館直後〜午後","en":"Opening through afternoon","zh-TW":"開館後至下午","zh-CN":"开馆后至下午","ko":"개관 직후~오후"},"stay":{"ja":"3〜4時間","en":"3–4 hrs","zh-TW":"3〜4小時","zh-CN":"3〜4小时","ko":"3~4시간"},"walkMin":1},"nagatoro_gorge":{"url":"https://www.nagatoro.gr.jp/","hours":{"ja":"渓谷散策自由（ラインくだり 9:00–16:00頃・3月〜12月上旬運航）","en":"Gorge open anytime (river boat rides ~9:00–16:00, Mar to early Dec)","zh-TW":"溪谷全天開放（遊船泛舟約 9:00–16:00，3月至12月上旬運行）","zh-CN":"溪谷全天开放（游船泛舟约 9:00–16:00，3月至12月上旬运行）","ko":"계곡 상시 산책 가능(뱃놀이 약 9:00–16:00, 3월~12월 초 운항)"},"highlights":{"ja":"長瀞駅から徒歩5分で岩畳に到着。宝登山ロープウェイや名物の天然氷かき氷も一緒に楽しめる。","en":"5-min walk from Nagatoro Station to the riverbanks; combine with Mt. Hodo Ropeway and natural-ice shaved ice.","zh-TW":"長瀞站步行5分鐘即達岩疊河岸，可順遊寶登山纜車並品嚐當地名產天然冰刨冰。","zh-CN":"长瀞站步行5分钟即达岩叠河岸，可顺游宝登山缆车并品尝当地名产天然冰刨冰。","ko":"나가토로역에서 도보 5분 거리로 호도산 로프웨이와 천연 얼음 빙수 맛집을 함께 즐길 수 있다."},"bestTime":{"ja":"午前〜午後（新緑・紅葉シーズン最高）","en":"Morning to afternoon (best in spring, summer & autumn foliage)","zh-TW":"上午至下午（新綠與紅葉季節最美）","zh-CN":"上午至下午（新绿与红叶季节最美）","ko":"오전~오후(신록·단풍 시즌 추천)"},"stay":{"ja":"2〜4時間","en":"2–4 hrs","zh-TW":"2〜4小時","zh-CN":"2〜4小时","ko":"2~4시간"},"walkMin":5},"mitsumine_shrine":{"url":"https://www.mitsuminejinja.or.jp/","hours":{"ja":"境内参拝自由（社務所・授与所は概ね9:00–17:00）","en":"Shrine grounds open anytime (shrine office ~9:00–17:00)","zh-TW":"境內全天可參拜（授與所與社務所約 9:00–17:00）","zh-CN":"境内全天可参拜（授与所与社务所约 9:00–17:00）","ko":"경내 상시 참배 가능(사무소·수여소 약 9:00–17:00)"},"highlights":{"ja":"オオカミを守護神とし、樹齢800年のご神木や遥拝殿からの秩父連山・雲海の絶景が圧巻。","en":"Guarded by wolf statues, featuring 800-year-old sacred cedars and breathtaking mountain views from the Yohaiden deck.","zh-TW":"以神犬狼為守護神，漫步杉木巨林參拜800年神木，並從遙拜殿俯瞰秩父連峰與夢幻雲海。","zh-CN":"以神犬狼为守护神，漫步杉木巨林参拜800年神木，并从遥拜殿俯瞰秩父连峰与梦幻云海。","ko":"늑대를 수호신으로 모시며 수령 800년 신목과 요하이덴 전망대의 지치부 산맥·운해 풍경이 압권이다."},"bestTime":{"ja":"午前（バス本数が限られるため時刻確認推奨）","en":"Morning (check express bus schedule in advance)","zh-TW":"上午（直達巴士班次較少，建議出發前確認時刻表）","zh-CN":"上午（直达巴士班次较少，建议出发前确认时刻表）","ko":"오전(직행 버스 배차 간격 사전 확인 권장)"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkImpractical":true,"accessNote":{"ja":"西武秩父駅から急行バスで約75分（三峰口駅経由）","en":"About 75 min by Seibu Kanko express bus from Seibu-Chichibu Station","zh-TW":"從西武秩父站搭乘西武觀光急行巴士約75分鐘","zh-CN":"从西武秩父站搭乘西武观光急行巴士约75分钟","ko":"세이부치치부역에서 급행 버스 약 75분"}},"lake_chuzenji_kegon":{"url":"https://kegon.jp/","hours":{"ja":"観瀑台エレベーター 8:00–17:00（12–2月は9:00–16:30、季節により変動）","en":"Falls elevator 8:00–17:00 (9:00–16:30 Dec–Feb; varies by season)","zh-TW":"觀瀑台電梯 8:00–17:00（12至2月 9:00–16:30，依季節微調）","zh-CN":"观瀑台电梯 8:00–17:00（12至2月 9:00–16:30，依季节微调）","ko":"폭포 전망 엘리베이터 8:00–17:00(12~2월 9:00–16:30)"},"highlights":{"ja":"エレベーターで100m下り滝壺を間近に望む迫力は圧巻。いろは坂と中禅寺湖畔の紅葉は絶景。","en":"Descend 100m by elevator to the base viewing deck; autumn foliage along Irohazaka and the lakeside is legendary.","zh-TW":"搭電梯深入岩盤100公尺近距離仰望奔騰瀑布水霧，秋季伊呂波坂與湖畔紅葉更是絕景。","zh-CN":"乘电梯深入岩盘100米近距离仰望奔腾瀑布水雾，秋季伊吕波坂与湖畔红叶更是绝景。","ko":"엘리베이터로 100m 내려가 폭포를 가까이 보는 박력이 압도적이며 가을 단풍이 절경이다."},"bestTime":{"ja":"午前〜午後（夏は避暑、秋は紅葉）","en":"Morning to afternoon (cool in summer, peak foliage in Oct)","zh-TW":"上午至下午（夏季避暑、10月中下旬賞楓絕佳）","zh-CN":"上午至下午（夏季避暑、10月中下旬赏枫绝佳）","ko":"오전~오후(여름 피서·10월 단풍)"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkImpractical":true,"accessNote":{"ja":"東武日光駅・日光駅から東武バス中禅寺温泉行き約45〜50分、下車徒歩5分","en":"About 45–50 min by Tobu Bus from Tobu-Nikko Station to Chuzenji Onsen, then 5-min walk","zh-TW":"從東武日光站或日光站搭東武巴士至中禪寺溫泉約45至50分鐘，下車步行5分鐘","zh-CN":"从东武日光站或日光站乘东武巴士至中禅寺温泉约45至50分钟，下车步行5分钟","ko":"도부닛코역에서 도부 버스 주젠지 온천행 약 45~50분, 하차 후 도보 5분"}},"kinugawa_onsen":{"url":"https://www.nikko-kankou.org/area/kinugawa","hours":{"ja":"足湯・散策自由（日帰り温泉やライン下りは施設により異なる）","en":"Town strolling & station footbath open daily (day-use baths & boat rides vary)","zh-TW":"溫泉街與站前足湯自由參觀（日歸溫泉與遊船依各設施時間為準）","zh-CN":"温泉街与站前足汤自由参观（日归温泉与游船依各设施时间为准）","ko":"온천가·역 앞 족욕장 자유 이용(당일 온천·뱃놀이는 시설별 상이)"},"highlights":{"ja":"鬼怒楯岩大吊橋からの渓谷美や鬼怒川ライン下り、駅前の無料足湯と東武ワールドスクウェアが人気。","en":"Cross the Kinutateiwa Suspension Bridge, take a river boat ride, soak in the station footbath, or visit Edo Wonderland.","zh-TW":"可走鬼怒楯岩大吊橋賞溪谷風光、搭鬼怒川遊船、泡站前鬼怒太足湯，順遊日光江戶村。","zh-CN":"可走鬼怒楯岩大吊桥赏溪谷风光、乘鬼怒川游船、泡站前鬼怒太足汤，顺游日光江户村。","ko":"기누타테이와 대현수교 계곡 풍경과 강 뱃놀이, 역 앞 무료 족욕탕, 닛코 에도무라가 인기다."},"bestTime":{"ja":"午後〜翌朝（宿泊・日帰り温泉）","en":"Afternoon through overnight stay","zh-TW":"下午至隔日早晨（適合住宿或日歸泡湯）","zh-CN":"下午至次日早晨（适合住宿或日归泡汤）","ko":"오후~익일 오전(숙박·당일 온천)"},"stay":{"ja":"半日〜1泊","en":"Half day to 1 night","zh-TW":"半日〜1晚","zh-CN":"半日〜1晚","ko":"반나절~1박"},"walkMin":5},"ashikaga_flower_park":{"url":"https://www.ashikaga.co.jp/","hours":{"ja":"季節により変動（通常 10:00–17:00、藤まつり・イルミ期間は夜間21:00頃まで営業）","en":"Varies by season (usually 10:00–17:00; open until ~21:00 for wisteria & winter lights)","zh-TW":"依季節調整（通常 10:00–17:00，紫藤祭與冬季點燈期間延長營業至約21:00）","zh-CN":"依季节调整（通常 10:00–17:00，紫藤节与冬季点灯期间延长营业至约21:00）","ko":"계절별 변동(보통 10:00–17:00, 등나무 축제·겨울 일루미네이션 기간 약 21:00까지)"},"highlights":{"ja":"4月中旬〜5月中旬の紫・白・黄の藤のトンネルと、10月下旬〜2月の500万球イルミネーションは必見。","en":"Walk under purple, white and golden wisteria tunnels (mid-Apr to mid-May) or 5 million winter lights (late Oct to Feb).","zh-TW":"4月中旬至5月中旬賞紫藤與白藤隧道，10月下旬至2月欣賞500萬顆燈泡打造的夢幻夜間燈海。","zh-CN":"4月中旬至5月中旬赏紫藤与白藤隧道，10月下旬至2月欣赏500万颗灯泡打造的梦幻夜间灯海。","ko":"4월 중순~5월 중순 등나무 터널과 10월 말~2월 500만 구 일루미네이션이 압권이다."},"bestTime":{"ja":"4–5月（藤）・11–2月夕方〜夜（イルミ）","en":"Apr–May for wisteria; Nov–Feb dusk–evening for lights","zh-TW":"4至5月賞紫藤、11至2月傍晚起賞燈飾","zh-CN":"4至5月赏紫藤、11至2月傍晚起赏灯饰","ko":"4~5월(등나무)·11~2월 저녁(일루미네이션)"},"stay":{"ja":"2〜3時間","en":"2–3 hrs","zh-TW":"2〜3小時","zh-CN":"2〜3小时","ko":"2~3시간"},"walkMin":3},"hitachi_seaside_park":{"url":"https://hitachikaihin.jp/","hours":{"ja":"9:30–17:00（夏季18:00・冬季16:30まで、原則火曜休・繁忙期は無休）","en":"9:30–17:00 (18:00 summer, 16:30 winter; generally closed Tue except peak seasons)","zh-TW":"9:30–17:00（夏季至18:00、冬季至16:30，原則週二休園，花季無休）","zh-CN":"9:30–17:00（夏季至18:00、冬季至16:30，原则周二闭园，花季无休）","ko":"9:30–17:00(하절기 18:00·동절기 16:30, 원칙적 화요일 휴원·성수기 무휴)"},"highlights":{"ja":"約530万本のネモフィラと太平洋の青が溶け合う景色は圧巻。園内サイクリングや大観覧車も楽しい。","en":"See 5.3 million baby-blue nemophila blending into the Pacific, cycle park trails, or ride the Ferris wheel.","zh-TW":"4月下旬至5月上旬賞530萬株粉蝶花與大海相連，10月中旬賞火紅波波草，園內亦可騎單車漫遊。","zh-CN":"4月下旬至5月上旬赏530万株粉蝶花与大海相连，10月中旬赏火红波波草，园内亦可骑单车漫游。","ko":"약 530만 송이 네모필라와 태평양이 어우러진 풍경이 장관이며 자전거 대여와 대관람차도 인기다."},"bestTime":{"ja":"4月下旬〜5月上旬・10月中旬（開園直後推奨）","en":"Late Apr–early May & mid-Oct (arrive at opening)","zh-TW":"4月下旬至5月上旬、10月中旬（建議開園即入園）","zh-CN":"4月下旬至5月上旬、10月中旬（建议开园即入园）","ko":"4월 말~5월 초·10월 중순(개원 직후 추천)"},"stay":{"ja":"3〜4時間","en":"3–4 hrs","zh-TW":"3〜4小時","zh-CN":"3〜4小时","ko":"3~4시간"},"walkImpractical":true,"accessNote":{"ja":"勝田駅東口から茨城交通バス約15〜20分（繁忙期は直行臨時バスあり）","en":"About 15–20 min by bus from Katsuta Station East Exit (extra shuttles in peak seasons)","zh-TW":"從勝田站東口搭茨城交通公車約15至20分鐘（花季加開直達臨時巴士）","zh-CN":"从胜田站东口乘茨城交通巴士约15至20分钟（花季加开直达临时巴士）","ko":"가쓰타역 동쪽 출구에서 노선버스 약 15~20분(성수기 임시 직행버스 운행)"}},"mito_kairakuen":{"url":"https://ibaraki-kairakuen.jp/","hours":{"ja":"本園 6:00–19:00（10–2月中旬は7:00–18:00、好文亭は9:00–17:00）","en":"Main garden 6:00–19:00 (7:00–18:00 Oct–mid Feb; Kobuntei Pavilion 9:00–17:00)","zh-TW":"本園 6:00–19:00（10月至2月中旬 7:00–18:00；好文亭 9:00–17:00）","zh-CN":"本园 6:00–19:00（10月至2月中旬 7:00–18:00；好文亭 9:00–17:00）","ko":"본원 6:00–19:00(10~2월 중순 7:00–18:00, 고분테이 9:00–17:00)"},"highlights":{"ja":"陰の竹林・杉林を抜けて陽の梅林と好文亭へ至る庭園美と、千波湖の眺めが心地よい。","en":"Stroll from serene bamboo groves to sunlit plum orchards and the historic Kobuntei Pavilion overlooking Lake Senba.","zh-TW":"體驗由幽靜孟宗竹林步入開闊梅林的「陰與陽」庭園美學，登好文亭遠眺千波湖景緻。","zh-CN":"体验由幽静孟宗竹林步入开阔梅林的「阴与阳」庭园美学，登好文亭远眺千波湖景致。","ko":"대나무 숲을 지나 매화 정원과 고분테이 누각에 이르는 조경미와 센바호 전망이 빼어나다."},"bestTime":{"ja":"午前（2月中旬〜3月の梅、春桜、秋萩）","en":"Morning (mid-Feb–Mar plum blossoms, spring cherry, autumn)","zh-TW":"上午（2月中旬至3月賞梅最盛，春秋亦宜人）","zh-CN":"上午（2月中旬至3月赏梅最盛，春秋亦宜人）","ko":"오전(2월 중순~3월 매화 시즌 추천)"},"stay":{"ja":"1.5〜2時間","en":"1.5–2 hrs","zh-TW":"1.5〜2小時","zh-CN":"1.5〜2小时","ko":"1.5~2시간"},"walkImpractical":true,"accessNote":{"ja":"水戸駅北口から路線バス約20分（梅まつり期間の土日祝は臨時・偕楽園駅停車あり）","en":"About 20 min by bus from Mito Station North Exit (seasonal Kairakuen Station opens on Plum Festival weekends)","zh-TW":"從水戶站北口搭路線公車約20分鐘（梅花祭週末常磐線臨時停靠偕樂園站）","zh-CN":"从水户站北口乘路线巴士约20分钟（梅花节周末常磐线临时停靠偕乐园站）","ko":"미토역 북쪽 출구에서 노선버스 약 20분(매화 축제 주말에는 임시 가이라쿠엔역 정차)"}},"oarai_isosaki_shrine":{"url":"https://www.oarai-isosakijinja.net/","hours":{"ja":"境内・鳥居は終日参拝可（社務所は概ね8:30–16:30）","en":"Shrine & seaside torii open 24 hours (office ~8:30–16:30)","zh-TW":"神社境內與海上鳥居全天開放（社務所約 8:30–16:30）","zh-CN":"神社境内与海上鸟居全天开放（社务所约 8:30–16:30）","ko":"경내·도리이 상시 참배 가능(사무소 약 8:30–16:30)"},"highlights":{"ja":"白波と朝日に照らされる神磯の鳥居を拝み、石段の上の本殿参拝や大洗のあんこう・海鮮料理も楽しめる。","en":"Photograph sunrise waves crashing beneath Kamiiso Torii, visit the hilltop main hall, and sample Oarai seafood.","zh-TW":"拍攝海浪拍打礁岩鳥居的震撼瞬間，登石階參拜本殿後可順道品嚐大洗名產新鮮海鮮與鮟鱇魚。","zh-CN":"拍摄海浪拍打礁岩鸟居的震撼瞬间，登石阶参拜本殿后可顺道品尝大洗名产新鲜海鲜与鮟鱇鱼。","ko":"파도와 일출이 어우러진 가미이소 도리이를 감상하고 오아라이의 신선한 해산물 요리도 즐길 수 있다."},"bestTime":{"ja":"日の出〜午前","en":"Sunrise to morning","zh-TW":"日出至上午","zh-CN":"日出至上午","ko":"일출~오전"},"stay":{"ja":"1〜1.5時間","en":"1–1.5 hrs","zh-TW":"1〜1.5小時","zh-CN":"1〜1.5小时","ko":"1~1.5시간"},"walkImpractical":true,"accessNote":{"ja":"大洗駅から循環バス「海遊号」で約15分（徒歩約40分）","en":"About 15 min by local loop bus from Oarai Station","zh-TW":"從大洗站搭乘循環公車約15分鐘","zh-CN":"从大洗站搭乘循环巴士约15分钟","ko":"오아라이역에서 순환버스 약 15분"}},"fukuroda_falls":{"url":"https://www.town.daigo.ibaraki.jp/page/page001474.html","hours":{"ja":"5–10月 8:00–18:00、11–4月 9:00–17:00（ライトアップ期間延長あり）","en":"May–Oct 8:00–18:00; Nov–Apr 9:00–17:00 (extended during autumn/winter illumination)","zh-TW":"5至10月 8:00–18:00；11至4月 9:00–17:00（夜間點燈期間延長開放）","zh-CN":"5至10月 8:00–18:00；11至4月 9:00–17:00（夜间点灯期间延长开放）","ko":"5~10월 8:00–18:00, 11~4월 9:00–17:00(야간 조명 기간 연장)"},"highlights":{"ja":"観瀑トンネルとエレベーターで第1・第2観瀑台から間近に鑑賞でき、吊り橋からの眺めも見事。","en":"Walk through the rock tunnel to two viewing decks and cross the suspension bridge for panoramic waterfall views.","zh-TW":"穿過觀瀑隧道與電梯從上下兩層觀瀑台近距離感受水勢，亦可走過吊橋品嚐烤香魚與軍雞料理。","zh-CN":"穿过观瀑隧道与电梯从上下两层观瀑台近距离感受水势，亦可走过吊桥品尝烤香鱼与军鸡料理。","ko":"관폭 터널과 엘리베이터를 통해 제1·제2 전망대에서 폭포를 가까이 감상하고 현수교도 건널 수 있다."},"bestTime":{"ja":"午前〜午後（11月の紅葉・1–2月の氷瀑）","en":"Morning to afternoon (Nov foliage & Jan–Feb ice falls)","zh-TW":"上午至下午（11月賞楓、1至2月賞冰瀑最精彩）","zh-CN":"上午至下午（11月赏枫、1至2月赏冰瀑最精彩）","ko":"오전~오후(11월 단풍·1~2월 빙폭)"},"stay":{"ja":"1.5〜2時間","en":"1.5–2 hrs","zh-TW":"1.5〜2小時","zh-CN":"1.5〜2小时","ko":"1.5~2시간"},"walkImpractical":true,"accessNote":{"ja":"袋田駅から茨城交通バス約10分「滝本」下車、徒歩約10分","en":"About 10 min by bus from Fukuroda Station to Takimoto, then 10-min walk","zh-TW":"從袋田站搭公車約10分鐘至瀧本下車，再步行約10分鐘","zh-CN":"从袋田站乘巴士约10分钟至泷本下车，再步行约10分钟","ko":"후쿠로다역에서 버스 약 10분 '다키모토' 하차 후 도보 약 10분"}},"kusatsu_onsen":{"url":"https://www.kusatsu-onsen.ne.jp/","hours":{"ja":"湯畑散策・ライトアップ終日自由（熱乃湯の湯もみショーは1日複数回開催）","en":"Yubatake open 24 hours with nightly illumination (Yumomi stirring shows held daily at Netsunoyu)","zh-TW":"湯畑與夜間點燈全天開放（熱乃湯揉湯秀每日定時演出）","zh-CN":"汤畑与夜间点灯全天开放（热乃汤揉汤秀每日定时演出）","ko":"유바타케 산책·야간 조명 상시 개방(네쓰노유 유모미 공연 매일 진행)"},"highlights":{"ja":"伝統の湯もみと踊りショー、西の河原露天風呂、湯畑周辺の足湯と温泉まんじゅう食べ歩きが定番。","en":"Watch the traditional yumomi water-stirring performance, soak at Sainokawara open-air bath, and enjoy onsen manju.","zh-TW":"必看熱乃湯傳統揉湯舞表演、泡西之河原超大露天風呂，夜晚穿著浴衣在點燈湯畑周邊散步。","zh-CN":"必看热乃汤传统揉汤舞表演、泡西之河原超大露天风吕，夜晚穿着浴衣在点灯汤畑周边散步。","ko":"전통 유모미 공연과 사이노카와라 노천탕, 유바타케 야간 조명 산책과 온천 만주가 필수 코스다."},"bestTime":{"ja":"夕方〜夜（湯畑の幻想的なライトアップ）","en":"Dusk through night for illuminated steam","zh-TW":"傍晚至夜間（湯畑點燈與蒸氣最夢幻）","zh-CN":"傍晚至夜间（汤畑点灯与蒸汽最梦幻）","ko":"저녁~밤(유바타케 야간 조명)"},"stay":{"ja":"半日〜1泊","en":"Half day to 1 night","zh-TW":"半日〜1晚","zh-CN":"半日〜1晚","ko":"반나절~1박"},"walkImpractical":true,"accessNote":{"ja":"長野原草津口駅からJRバスで約25分、草津温泉バスターミナル下車徒歩5分（新宿から直行高速バスあり）","en":"About 25 min by JR Bus from Naganohara-Kusatsuguchi Station (direct highway buses also run from Shinjuku)","zh-TW":"從長野原草津口站搭路線巴士約25分鐘至草津溫泉巴士總站步行5分鐘（新宿亦有直達高速巴士）","zh-CN":"从长野原草津口站乘路线巴士约25分钟至草津温泉巴士总站步行5分钟（新宿亦有直达高速巴士）","ko":"나가노하라구사쓰구치역에서 버스 약 25분(신주쿠 직행 고속버스도 운행)"}},"ikaho_onsen":{"url":"https://www.ikaho-kankou.com/","hours":{"ja":"石段街散策自由（石段の湯・河鹿橋・ロープウェイ等は概ね9:00–17:00/20:00）","en":"Stone steps open anytime (public baths & ropeway typically 9:00–17:00/20:00)","zh-TW":"石段街全天開放散步（石段之湯與纜車約 9:00–17:00/20:00）","zh-CN":"石段街全天开放散步（石段之汤与缆车约 9:00–17:00/20:00）","ko":"돌계단 거리 상시 산책 가능(공중목욕탕·로프웨이 약 9:00–17:00/20:00)"},"highlights":{"ja":"365段の頂上にある伊香保神社と、さらに奥の朱色の河鹿橋・伊香保露天風呂まで歩くのが王道。","en":"Climb all 365 steps to Ikaho Shrine, then continue to crimson Kajika Bridge and the forest open-air bath.","zh-TW":"一路逛上365階參拜伊香保神社，再步行至朱紅河鹿橋賞楓並體驗源泉湧出的伊香保露天風呂。","zh-CN":"一路逛上365级参拜伊香保神社，再步行至朱红河鹿桥赏枫并体验源泉涌出的伊香保露天风吕。","ko":"365계단 정상의 이카호 신사까지 오른 뒤 붉은 가지카 다리와 노천탕까지 산책하는 코스가 인기다."},"bestTime":{"ja":"午後〜夜","en":"Afternoon to evening","zh-TW":"下午至夜間","zh-CN":"下午至夜间","ko":"오후~밤"},"stay":{"ja":"3時間〜1泊","en":"3 hrs to 1 night","zh-TW":"3小時〜1晚","zh-CN":"3小时〜1晚","ko":"3시간~1박"},"walkImpractical":true,"accessNote":{"ja":"渋川駅から関越交通バス伊香保温泉行き約25分","en":"About 25 min by Kan-Etsu bus from Shibukawa Station to Ikaho Onsen","zh-TW":"從澀川站搭關越交通公車往伊香保溫泉約25分鐘","zh-CN":"从涩川站乘关越交通巴士往伊香保温泉约25分钟","ko":"시부카와역에서 이카호 온천행 버스 약 25분"}},"tomioka_silk_mill":{"url":"https://www.tomioka-silk.jp/","hours":{"ja":"9:00–17:00（最終入場16:30、年末12/29–31休）","en":"9:00–17:00 (last entry 16:30; closed Dec 29–31)","zh-TW":"9:00–17:00（最後入場16:30，12月29日至31日休館）","zh-CN":"9:00–17:00（最后入场16:30，12月29日至31日闭馆）","ko":"9:00–17:00(최종 입장 16:30, 12/29–31 휴관)"},"highlights":{"ja":"長さ約140mの国宝・繰糸所や西置繭所の展示、上州富岡駅からのレトロな門前町散策が見どころ。","en":"Explore the 140m National Treasure reeling mill, interactive silk exhibits, and retro merchant streets nearby.","zh-TW":"參觀全長約140公尺的國寶繰絲所與西置繭所展覽，並漫步上州富岡站周邊的懷舊商店街。","zh-CN":"参观全长约140米的国宝缫丝所与西置茧所展览，并漫步上州富冈站周边的怀旧商店街。","ko":"길이 약 140m의 국보 제사장과 전시관, 조슈토미오카역 주변 옛 거리를 함께 둘러볼 수 있다."},"bestTime":{"ja":"午前〜午後","en":"Morning to afternoon","zh-TW":"上午至下午","zh-CN":"上午至下午","ko":"오전~오후"},"stay":{"ja":"1.5〜2時間","en":"1.5–2 hrs","zh-TW":"1.5〜2小時","zh-CN":"1.5〜2小时","ko":"1.5~2시간"},"walkMin":10},"atami_onsen_castle":{"url":"https://www.ataminews.gr.jp/","hours":{"ja":"熱海城 9:00–17:00（最終入場16:30・年中無休）、温泉街店舗は概ね10:00–18:00","en":"Atami Castle 9:00–17:00 (last entry 16:30, daily); arcade shops ~10:00–18:00","zh-TW":"熱海城 9:00–17:00（最後入場16:30，全年無休）；溫泉商店街約 10:00–18:00","zh-CN":"热海城 9:00–17:00（最后入场16:30，全年无休）；温泉商店街约 10:00–18:00","ko":"아타미성 9:00–17:00(연중무휴), 상점가 약 10:00–18:00"},"highlights":{"ja":"熱海プリンや海鮮食べ歩き、サンビーチ、熱海城360度パノラマ天守と足湯、通年開催の海上花火大会が魅力。","en":"Enjoy Atami pudding and seafood in the station arcades, Sun Beach, Atami Castle's 360-degree view and footbath.","zh-TW":"品嚐人氣熱海布丁與海鮮丼，漫步陽光沙灘，搭纜車上熱海城泡絕景足湯，夜晚還有定期海上煙火。","zh-CN":"品尝人气热海布丁与海鲜丼，漫步阳光沙滩，乘缆车上热海城泡绝景足汤，夜晚还有定期海上烟花。","ko":"아타미 푸딩과 해산물 먹거리, 선비치 산책, 아타미성 360도 전망대와 족욕탕, 해상 불꽃축제가 매력적이다."},"bestTime":{"ja":"午前〜夕方（海上花火開催日の夜も人気）","en":"Morning to evening (or fireworks nights)","zh-TW":"上午至傍晚（海上煙火施放日夜晚更熱鬧）","zh-CN":"上午至傍晚（海上烟花燃放日夜晚更热闹）","ko":"오전~저녁(해상 불꽃축제 야간 추천)"},"stay":{"ja":"3〜5時間","en":"3–5 hrs","zh-TW":"3〜5小時","zh-CN":"3〜5小时","ko":"3~5시간"},"walkMin":1,"accessNote":{"ja":"熱海駅前から仲見世・平和通り商店街徒歩1分。熱海城へは湯〜遊〜バス約15分またはロープウェイ利用","en":"Station arcades are 1 min from Atami Station; Atami Castle is ~15 min by Yu-Yu-Bus or via ropeway","zh-TW":"熱海站前步行1分鐘即達商店街；前往熱海城可搭周遊巴士約15分鐘或搭空中纜車","zh-CN":"热海站前步行1分钟即达商店街；前往热海城可乘周游巴士约15分钟或乘空中缆车","ko":"아타미역 앞 상점가 도보 1분, 아타미성은 유유 버스 약 15분 또는 로프웨이 이용"}},"karuizawa_ginza_kumoba":{"url":"https://karuizawa-kankokyokai.jp/","hours":{"ja":"雲場池は終日散策自由、旧軽井沢銀座の店舗は概ね9:30/10:00–17:00/18:00（冬季休業店舗あり）","en":"Kumoba Pond open 24 hours; Old Ginza shops ~9:30/10:00–17:00/18:00 (some close in winter)","zh-TW":"雲場池全天開放散步；舊輕井澤銀座店舖約 9:30/10:00–17:00/18:00（冬季部分店舖公休）","zh-CN":"云场池全天开放散步；旧轻井泽银座店铺约 9:30/10:00–17:00/18:00（冬季部分店铺休息）","ko":"구모바 연못 상시 개방, 구 긴자 상점 약 9:30/10:00–17:00/18:00(동절기 일부 휴무)"},"highlights":{"ja":"レンタサイクルで雲場池の新緑や紅葉、聖パウロカトリック教会、老舗パン屋・ジャム店を巡るのが定番。","en":"Rent a bike to glide past Kumoba Pond's reflections, St. Paul's Church, and artisan bakeries and jam shops.","zh-TW":"推薦在輕井澤站租借單車，串聯水面倒映紅葉新綠的雲場池、聖保羅教堂與舊銀座特色咖啡館。","zh-CN":"推荐在轻井泽站租借单车，串联水面倒映红叶新绿的云场池、圣保罗教堂与旧银座特色咖啡馆。","ko":"자전거를 대여해 구모바 연못의 신록·단풍과 성 바오로 성당, 전통 빵집·잼 가게를 둘러보는 코스가 최고다."},"bestTime":{"ja":"午前〜午後（夏は避暑、10月中旬〜11月上旬は紅葉）","en":"Morning to afternoon (cool summers; peak foliage mid-Oct–early Nov)","zh-TW":"上午至下午（夏季避暑涼爽，10月中旬至11月上旬賞楓絕佳）","zh-CN":"上午至下午（夏季避暑凉爽，10月中旬至11月上旬赏枫绝佳）","ko":"오전~오후(여름 피서·10월 중순~11월 초 단풍)"},"stay":{"ja":"3〜4時間","en":"3–4 hrs","zh-TW":"3〜4小時","zh-CN":"3〜4小时","ko":"3~4시간"},"walkImpractical":true,"accessNote":{"ja":"北陸新幹線・軽井沢駅から雲場池まで徒歩約15〜20分（在来線ルート検索は横川駅まで・横川駅から路線バス約34分）","en":"15–20 min walk or bike ride from Karuizawa Station via Hokuriku Shinkansen (local rail routing ends at Yokokawa Station; transfer to bus ~34 min)","zh-TW":"搭北陸新幹線至輕井澤站步行或騎車約15至20分鐘（一般鐵道路線規劃僅至橫川站，可轉乘路線巴士約34分鐘）","zh-CN":"乘北陆新干线至轻井泽站步行或骑车约15至20分钟（普通铁路路线规划仅至横川站，可换乘路线巴士约34分钟）","ko":"호쿠리쿠 신칸센 가루이자와역에서 도보·자전거 약 15~20분(일반 철도 경로 검색은 요코카와역까지이며 버스로 약 34분 환승)"}}};
  var TOURIST_SPOTS = [
    { id: "skytree", name: "東京スカイツリー", nameEn: "Tokyo Skytree", cat: "ランドマーク / Landmark", lat: 35.71006, lng: 139.81070, near: "押上", nearEn: "Oshiage", desc: "高さ634mの電波塔。展望デッキから関東一円を一望できる東京東部のシンボル。", descEn: "634m broadcasting tower with panoramic decks overlooking Tokyo and Kanto.", showMobile: true , names: {"ja": "東京スカイツリー（東京ソラマチ）", "en": "TOKYO SKYTREE & TOKYO Solamachi", "zh-TW": "東京晴空塔（東京晴空街道）", "zh-CN": "东京晴空塔（东京晴空街道）", "ko": "도쿄 스카이트리(도쿄 소라마치)"}, descs: {"ja": "高さ634m、自立式電波塔として世界一。天望デッキ350m・天望回廊450mから富士山まで望める。", "en": "World's tallest freestanding broadcasting tower (634m) with decks at 350m and 450m; Mt. Fuji visible on clear days.", "zh-TW": "高634m，世界最高的自立式電波塔，可從350m展望台與450m迴廊遠眺富士山。", "zh-CN": "高634米，世界最高的自立式电视塔，可从350米展望台与450米回廊远眺富士山。", "ko": "높이 634m, 자립식 전파탑으로는 세계 최고. 350m·450m 전망대에서 후지산까지 보인다."} },
    { id: "sensoji", name: "浅草寺", nameEn: "Senso-ji Temple", cat: "歴史・文化 / Heritage", lat: 35.71476, lng: 139.79665, near: "浅草", nearEn: "Asakusa", desc: "雷門と仲見世通りで知られる都内最古の寺院。下町散策と水上バスの拠点。", descEn: "Tokyo's oldest Buddhist temple, famous for Kaminarimon Gate and Nakamise Street.", showMobile: false , names: {"ja": "浅草寺・仲見世通り", "en": "Senso-ji Temple & Nakamise", "zh-TW": "淺草寺、仲見世商店街", "zh-CN": "浅草寺、仲见世商店街", "ko": "센소지 · 나카미세도리"}, descs: {"ja": "雷門と約250mの仲見世通りが続く、628年創建と伝わる東京最古の寺院。", "en": "Tokyo's oldest temple (founded 628), fronted by the Kaminarimon gate and 250m Nakamise shopping street.", "zh-TW": "東京最古老的寺院（相傳建於628年），雷門與約250m的仲見世商店街相連。", "zh-CN": "东京最古老的寺院（相传建于628年），雷门与约250米的仲见世商店街相连。", "ko": "가미나리몬과 약 250m의 나카미세 거리가 이어지는, 628년 창건으로 전해지는 도쿄에서 가장 오래된 절."} },
    { id: "tokyotower", name: "東京タワー", nameEn: "Tokyo Tower", cat: "ランドマーク / Landmark", lat: 35.65858, lng: 139.74543, near: "赤羽橋", nearEn: "Akabanebashi", desc: "港区芝公園にそびえる紅白の総合電波塔。夜景スポットとして人気。", descEn: "Iconic red-and-white 333m tower in Shiba Park, popular for night views.", showMobile: true , names: {"ja": "東京タワー", "en": "Tokyo Tower", "zh-TW": "東京鐵塔", "zh-CN": "东京铁塔", "ko": "도쿄 타워"}, descs: {"ja": "港区芝公園にそびえる紅白の総合電波塔。夜景スポットとして人気。", "en": "Iconic red-and-white 333m tower in Shiba Park, popular for night views.", "zh-TW": "聳立於港區芝公園的紅白電波塔，是熱門夜景景點。", "zh-CN": "耸立于港区芝公园的红白电视塔，是热门夜景景点。", "ko": "미나토구 시바 공원에 솟은 빨강·흰색 전파탑. 야경 명소로 인기."} },
    { id: "shibuya", name: "渋谷スクランブル交差点", nameEn: "Shibuya Scramble Crossing", cat: "シティ / City Hub", lat: 35.65948, lng: 139.70056, near: "渋谷", nearEn: "Shibuya", desc: "世界最大級のスクランブル交差点と展望施設SHIBUYA SKYが集まる繁華街。", descEn: "World-famous multi-way pedestrian crossing next to Shibuya Sky and shopping hubs.", showMobile: true , names: {"ja": "渋谷スクランブル交差点", "en": "Shibuya Scramble Crossing", "zh-TW": "澀谷十字路口", "zh-CN": "涩谷十字路口", "ko": "시부야 스크램블 교차로"}, descs: {"ja": "世界最大級のスクランブル交差点と展望施設SHIBUYA SKYが集まる繁華街。", "en": "World-famous multi-way pedestrian crossing next to Shibuya Sky and shopping hubs.", "zh-TW": "世界數一數二的十字路口，與展望設施SHIBUYA SKY所在的繁華街區。", "zh-CN": "世界数一数二的十字路口，与观景设施SHIBUYA SKY所在的繁华街区。", "ko": "세계 최대급 스크램블 교차로와 전망 시설 SHIBUYA SKY가 모인 번화가."} },
    { id: "gyoen", name: "新宿御苑", nameEn: "Shinjuku Gyoen", cat: "自然・公園 / Park", lat: 35.68518, lng: 139.71005, near: "新宿御苑前", nearEn: "Shinjuku-gyoemmae", desc: "日本庭園・イギリス風景式庭園が広がる都会のオアシス。桜と紅葉の名所。", descEn: "Spacious national garden blending Japanese, English, and French landscapes.", showMobile: false , names: {"ja": "新宿御苑", "en": "Shinjuku Gyoen National Garden", "zh-TW": "新宿御苑", "zh-CN": "新宿御苑", "ko": "신주쿠교엔"}, descs: {"ja": "日本庭園・イギリス風景式庭園が広がる都会のオアシス。桜と紅葉の名所。", "en": "Spacious national garden blending Japanese, English, and French landscapes.", "zh-TW": "融合日式庭園與英式風景庭園的都市綠洲，是賞櫻與賞楓名所。", "zh-CN": "融合日式庭园与英式风景庭园的都市绿洲，是赏樱与赏枫名所。", "ko": "일본 정원과 영국식 풍경 정원이 펼쳐진 도심 속 오아시스. 벚꽃과 단풍 명소."} },
    { id: "imperial", name: "皇居・東京駅", nameEn: "Imperial Palace & Tokyo Sta.", cat: "歴史・拠点 / Historic Hub", lat: 35.68124, lng: 139.76712, near: "東京", nearEn: "Tokyo", desc: "赤レンガ駅舎の丸の内駅舎と皇居外苑・東御苑を結ぶ東京の玄関口。", descEn: "Historic red-brick Marunouchi station facade gateway to the Imperial Palace grounds.", showMobile: false , names: {"ja": "皇居・東京駅丸の内駅舎", "en": "Imperial Palace & Tokyo Station Marunouchi", "zh-TW": "皇居・東京車站丸之內站舍", "zh-CN": "皇居・东京站丸之内站舍", "ko": "고쿄 · 도쿄역 마루노우치 역사"}, descs: {"ja": "赤レンガの東京駅丸の内駅舎と、江戸城跡に広がる皇居・皇居外苑を結ぶ東京の玄関口。", "en": "Gateway linking the red-brick Tokyo Station Marunouchi Building with the Imperial Palace and its outer gardens on the former Edo Castle site.", "zh-TW": "連結紅磚東京車站丸之內站舍與江戶城舊址上的皇居、皇居外苑的東京門戶。", "zh-CN": "连接红砖东京站丸之内站舍与江户城旧址上的皇居、皇居外苑的东京门户。", "ko": "붉은 벽돌의 도쿄역 마루노우치 역사와 에도성 터의 고쿄·고쿄 가이엔을 잇는 도쿄의 관문."} },
    { id: "odaiba", name: "お台場・東京ビッグサイト", nameEn: "Odaiba & Tokyo Big Sight", cat: "ベイエリア / Bay Area", lat: 35.62980, lng: 139.79425, near: "国際展示場", nearEn: "Kokusai-Tenjijo", desc: "りんかい線・ゆりかもめでアクセスできる臨海副都心。展示会や海辺の夜景スポット。", descEn: "Waterfront district for major exhibitions, seaside parks, and Tokyo Bay views.", showMobile: true , names: {"ja": "お台場・東京ビッグサイト", "en": "Odaiba & Tokyo Big Sight", "zh-TW": "台場・東京國際展示場", "zh-CN": "台场・东京国际展示场", "ko": "오다이바 · 도쿄 빅사이트"}, descs: {"ja": "りんかい線・ゆりかもめでアクセスできる臨海副都心。展示会や海辺の夜景スポット。", "en": "Waterfront district for major exhibitions, seaside parks, and Tokyo Bay views.", "zh-TW": "可搭乘臨海線、百合鷗號前往的臨海副都心，是展覽會與海濱夜景景點。", "zh-CN": "可乘坐临海线、百合海鸥号前往的临海副都心，是展览会与海滨夜景景点。", "ko": "린카이선·유리카모메로 갈 수 있는 임해 부도심. 전시회와 바닷가 야경 명소."} },
    { id: "ueno", name: "上野公園", nameEn: "Ueno Park", cat: "文化・美術館 / Culture", lat: 35.71406, lng: 139.77409, near: "上野", nearEn: "Ueno", desc: "東京国立博物館・国立西洋美術館・上野動物園が集まる文化エリア。", descEn: "Cultural park home to Tokyo National Museum, art museums, and Ueno Zoo.", showMobile: false , names: {"ja": "上野公園", "en": "Ueno Park", "zh-TW": "上野公園", "zh-CN": "上野公园", "ko": "우에노 공원"}, descs: {"ja": "東京国立博物館・国立西洋美術館・上野動物園が集まる文化エリア。", "en": "Cultural park home to Tokyo National Museum, art museums, and Ueno Zoo.", "zh-TW": "匯集東京國立博物館、國立西洋美術館與上野動物園的文化園區。", "zh-CN": "汇集东京国立博物馆、国立西洋美术馆与上野动物园的文化园区。", "ko": "도쿄국립박물관, 국립서양미술관, 우에노 동물원이 모인 문화 공원."} },
    { id: "meiji", name: "明治神宮", nameEn: "Meiji Jingu Shrine", cat: "歴史・自然 / Shrine", lat: 35.67640, lng: 139.69933, near: "原宿", nearEn: "Harajuku", desc: "約70万平方メートルの杜に囲まれた神社。原宿・表参道エリアに隣接。", descEn: "Tranquil Shinto shrine set inside a forested park right beside Harajuku.", showMobile: false , names: {"ja": "明治神宮", "en": "Meiji Jingu Shrine", "zh-TW": "明治神宮", "zh-CN": "明治神宫", "ko": "메이지 신궁"}, descs: {"ja": "約70万平方メートルの杜に囲まれた神社。原宿・表参道エリアに隣接。", "en": "Tranquil Shinto shrine set inside a forested park right beside Harajuku.", "zh-TW": "被約70萬平方公尺森林環繞的神社，鄰近原宿、表參道。", "zh-CN": "被约70万平方米森林环绕的神社，邻近原宿、表参道。", "ko": "약 70만 제곱미터의 숲에 둘러싸인 신사. 하라주쿠·오모테산도와 인접."} },
    { id: "akiba", name: "秋葉原電気街", nameEn: "Akihabara Electric Town", cat: "カルチャー / Tech & Culture", lat: 35.69838, lng: 139.77307, near: "秋葉原", nearEn: "Akihabara", desc: "家電・電子パーツ・サブカルチャーの聖地。JR・メトロ・TXが交差する乗換拠点。", descEn: "Hub for electronics, retro gaming, and anime culture at a major rail junction.", showMobile: false , names: {"ja": "秋葉原電気街", "en": "Akihabara Electric Town", "zh-TW": "秋葉原電器街", "zh-CN": "秋叶原电器街", "ko": "아키하바라 전자상가"}, descs: {"ja": "家電・電子パーツ・サブカルチャーの聖地。JR・メトロ・TXが交差する乗換拠点。", "en": "Hub for electronics, retro gaming, and anime culture at a major rail junction.", "zh-TW": "家電、電子零件與次文化聖地，JR、地鐵、筑波快線交會的轉乘樞紐。", "zh-CN": "家电、电子零件与二次元文化圣地，JR、地铁、筑波快线交会的换乘枢纽。", "ko": "가전·전자부품·서브컬처의 성지. JR·지하철·TX가 교차하는 환승 거점."} },
    { id: "haneda", name: "羽田空港", nameEn: "Haneda Airport", cat: "空港・ハブ / Airport", lat: 35.54939, lng: 139.77984, near: "羽田空港第１・第２ターミナル", nearEn: "Haneda Airport T1 & T2", desc: "東京の空の玄関口。京急線・東京モノレールで都心へ直結（ODPT航空API連携予定）。", descEn: "Tokyo's closest international airport, linked by Keikyu & Monorail (ODPT Flight API ready).", showMobile: true , names: {"ja": "羽田空港", "en": "Haneda Airport", "zh-TW": "羽田機場", "zh-CN": "羽田机场", "ko": "하네다 공항"}, descs: {"ja": "東京の空の玄関口。京急線・東京モノレールで都心へ直結。", "en": "Tokyo's closest international airport, linked directly to the city center by Keikyu and the Tokyo Monorail.", "zh-TW": "東京的空中門戶，可搭京急線、東京單軌電車直達市中心。", "zh-CN": "东京的空中门户，可乘京急线、东京单轨电车直达市中心。", "ko": "도쿄의 하늘 관문. 게이큐선·도쿄 모노레일로 도심과 직결."} },
    { id: "kappabashi", name: "かっぱ橋道具街", nameEn: "Kappabashi Dougu Street", cat: "シティ / City Hub", lat: 35.71675, lng: 139.78915, near: "田原町", nearEn: "Tawaramachi", desc: "包丁・鍋・食器・食品サンプルなど料理道具の専門店が約800m続く問屋街。日曜・祝日は休みの店が多い。", descEn: "About 800m of shops selling kitchen tools: knives, pots, tableware and realistic food samples. Many shops close Sundays and holidays.", showMobile: false, names: {"ja": "かっぱ橋道具街", "en": "Kappabashi Dougu Street", "zh-TW": "合羽橋道具街", "zh-CN": "合羽桥道具街", "ko": "갓파바시 도구 거리"}, descs: {"ja": "包丁・鍋・食器・食品サンプルなど料理道具の専門店が約800m続く問屋街。日曜・祝日は休みの店が多い。", "en": "About 800m of shops selling kitchen tools: knives, pots, tableware and realistic food samples. Many shops close Sundays and holidays.", "zh-TW": "販售菜刀、鍋具、餐具與食品模型等料理道具的專門店綿延約800m。週日與國定假日許多店家休息。", "zh-CN": "销售菜刀、锅具、餐具与食品模型等料理道具的专门店绵延约800米。周日与法定节假日许多店铺休息。", "ko": "칼·냄비·식기·식품 샘플 등 요리 도구 전문점이 약 800m 이어지는 거리. 일요일·공휴일에는 쉬는 가게가 많다."} },
    { id: "edotokyo_museum", name: "東京都江戸東京博物館", nameEn: "Edo-Tokyo Museum", cat: "文化・美術館 / Culture", lat: 35.69639, lng: 139.79608, near: "両国", nearEn: "Ryogoku", desc: "両国にある、江戸から東京への歴史と暮らしを実物大の復元で紹介する博物館。", descEn: "Museum in Ryogoku presenting Edo-to-Tokyo history and daily life through life-size reconstructions.", showMobile: false, names: {"ja": "東京都江戸東京博物館", "en": "Edo-Tokyo Museum", "zh-TW": "東京都江戶東京博物館", "zh-CN": "东京都江户东京博物馆", "ko": "도쿄도 에도도쿄박물관"}, descs: {"ja": "両国にある、江戸から東京への歴史と暮らしを実物大の復元で紹介する博物館。", "en": "Museum in Ryogoku presenting Edo-to-Tokyo history and daily life through life-size reconstructions.", "zh-TW": "位於兩國，以實物大小的復原展示介紹江戶到東京的歷史與生活的博物館。", "zh-CN": "位于两国，以实物大小的复原展示介绍江户到东京的历史与生活的博物馆。", "ko": "료고쿠에 있는, 에도에서 도쿄로의 역사와 생활을 실물 크기 복원으로 소개하는 박물관."} },
    { id: "ueno_zoo", name: "上野動物園", nameEn: "Ueno Zoological Gardens", cat: "自然・公園 / Park", lat: 35.7175, lng: 139.77139, near: "上野", nearEn: "Ueno", desc: "1882年開園の日本最古の動物園。ジャイアントパンダで知られる。", descEn: "Japan's oldest zoo, opened in 1882 and famous for its giant pandas.", showMobile: false, names: {"ja": "上野動物園", "en": "Ueno Zoological Gardens", "zh-TW": "上野動物園", "zh-CN": "上野动物园", "ko": "우에노 동물원"}, descs: {"ja": "1882年開園の日本最古の動物園。ジャイアントパンダで知られる。", "en": "Japan's oldest zoo, opened in 1882 and famous for its giant pandas.", "zh-TW": "1882年開園，日本最古老的動物園，以大貓熊聞名。", "zh-CN": "1882年开园，日本最古老的动物园，以大熊猫闻名。", "ko": "1882년 개원한 일본 최고(최고)의 동물원. 자이언트판다로 유명하다."} },
    { id: "ameyoko", name: "アメ横商店街", nameEn: "Ameyoko Shopping Street", cat: "シティ / City Hub", lat: 35.71006, lng: 139.77454, near: "上野", nearEn: "Ueno", desc: "上野〜御徒町の高架下に飲食・衣料・乾物の店がひしめく活気ある市場通り。", descEn: "Lively market street under the tracks between Ueno and Okachimachi, packed with food, clothing and dry-goods stalls.", showMobile: false, names: {"ja": "アメ横商店街", "en": "Ameyoko Shopping Street", "zh-TW": "阿美橫丁商店街", "zh-CN": "阿美横丁商店街", "ko": "아메요코 상점가"}, descs: {"ja": "上野〜御徒町の高架下に飲食・衣料・乾物の店がひしめく活気ある市場通り。", "en": "Lively market street under the tracks between Ueno and Okachimachi, packed with food, clothing and dry-goods stalls.", "zh-TW": "位於上野至御徒町高架橋下，餐飲、服飾、乾貨店林立的熱鬧市場街。", "zh-CN": "位于上野至御徒町高架桥下，餐饮、服饰、干货店林立的热闹市场街。", "ko": "우에노~오카치마치 고가 아래에 음식·의류·건어물 가게가 빽빽한 활기찬 시장 거리."} },
    { id: "yanaka_ginza", name: "谷中銀座商店街", nameEn: "Yanaka Ginza Shopping Street", cat: "歴史・文化 / Heritage", lat: 35.72766, lng: 139.76531, near: "千駄木", nearEn: "Sendagi", desc: "夕やけだんだんの階段から見下ろす、昔ながらの下町情緒が残る商店街。谷根千散策の中心。", descEn: "Retro downtown shopping street seen from the Yuyake Dandan steps; heart of the Yanaka-Nezu-Sendagi area.", showMobile: false, names: {"ja": "谷中銀座商店街", "en": "Yanaka Ginza Shopping Street", "zh-TW": "谷中銀座商店街", "zh-CN": "谷中银座商店街", "ko": "야나카 긴자 상점가"}, descs: {"ja": "夕やけだんだんの階段から見下ろす、昔ながらの下町情緒が残る商店街。谷根千散策の中心。", "en": "Retro downtown shopping street seen from the Yuyake Dandan steps; heart of the Yanaka-Nezu-Sendagi area.", "zh-TW": "從夕陽階梯俯瞰，保留昔日下町風情的商店街，是谷根千散步的核心。", "zh-CN": "从夕阳阶梯俯瞰，保留昔日下町风情的商店街，是谷根千散步的核心。", "ko": "유야케단단 계단에서 내려다보는, 옛 서민 정취가 남은 상점가. 야네센 산책의 중심."} },
    { id: "ginza", name: "銀座", nameEn: "Ginza", cat: "シティ / City Hub", lat: 35.67136, lng: 139.76562, near: "銀座", nearEn: "Ginza", desc: "老舗百貨店とブランド旗艦店が並ぶ日本を代表するショッピング街。週末は中央通りが歩行者天国に。", descEn: "Japan's signature shopping district of department stores and brand flagships; Chuo-dori becomes a pedestrian zone on weekends.", showMobile: false, names: {"ja": "銀座", "en": "Ginza", "zh-TW": "銀座", "zh-CN": "银座", "ko": "긴자"}, descs: {"ja": "老舗百貨店とブランド旗艦店が並ぶ日本を代表するショッピング街。週末は中央通りが歩行者天国に。", "en": "Japan's signature shopping district of department stores and brand flagships; Chuo-dori becomes a pedestrian zone on weekends.", "zh-TW": "老字號百貨與品牌旗艦店林立的日本代表性購物區，週末中央通為行人徒步區。", "zh-CN": "老字号百货与品牌旗舰店林立的日本代表性购物区，周末中央通为步行街。", "ko": "전통 백화점과 브랜드 플래그십이 늘어선 일본 대표 쇼핑가. 주말에는 주오도리가 보행자 천국이 된다."} },
    { id: "kabukiza", name: "歌舞伎座", nameEn: "Kabukiza Theatre", cat: "歴史・文化 / Heritage", lat: 35.66953, lng: 139.768, near: "東銀座", nearEn: "Higashi-ginza", desc: "銀座にある歌舞伎の殿堂。通し観劇のほか、一幕だけ観られる「一幕見」席もある。", descEn: "Kabuki's premier theatre in Ginza, with full programs and single-act 'hitomaku-mi' seats.", showMobile: false, names: {"ja": "歌舞伎座", "en": "Kabukiza Theatre", "zh-TW": "歌舞伎座", "zh-CN": "歌舞伎座", "ko": "가부키자"}, descs: {"ja": "銀座にある歌舞伎の殿堂。通し観劇のほか、一幕だけ観られる「一幕見」席もある。", "en": "Kabuki's premier theatre in Ginza, with full programs and single-act 'hitomaku-mi' seats.", "zh-TW": "位於銀座的歌舞伎殿堂，除全本觀賞外，也有只看一幕的「一幕見」座位。", "zh-CN": "位于银座的歌舞伎殿堂，除全本观赏外，也有只看一幕的“一幕见”座位。", "ko": "긴자에 있는 가부키의 전당. 전체 관람 외에 한 막만 보는 '히토마쿠미' 좌석도 있다."} },
    { id: "tsukiji_outer", name: "築地場外市場", nameEn: "Tsukiji Outer Market", cat: "シティ / City Hub", lat: 35.66538, lng: 139.77047, near: "築地市場", nearEn: "Tsukijishijo", desc: "海鮮丼や卵焼き、包丁などの店が約400軒並ぶ、食べ歩きに人気の市場。", descEn: "Popular food-walk market with about 400 shops selling seafood bowls, tamagoyaki and kitchen knives.", showMobile: false, names: {"ja": "築地場外市場", "en": "Tsukiji Outer Market", "zh-TW": "築地場外市場", "zh-CN": "筑地场外市场", "ko": "쓰키지 장외시장"}, descs: {"ja": "海鮮丼や卵焼き、包丁などの店が約400軒並ぶ、食べ歩きに人気の市場。", "en": "Popular food-walk market with about 400 shops selling seafood bowls, tamagoyaki and kitchen knives.", "zh-TW": "約400家海鮮丼、玉子燒、菜刀等店家林立，是邊走邊吃的人氣市場。", "zh-CN": "约400家海鲜盖饭、玉子烧、菜刀等店铺林立，是边走边吃的人气市场。", "ko": "해산물 덮밥, 달걀말이, 식칼 등 약 400개 가게가 늘어선 먹거리 명소 시장."} },
    { id: "senkyaku_banrai", name: "豊洲 千客万来", nameEn: "Toyosu Senkyaku Banrai", cat: "ベイエリア / Bay Area", lat: 35.64561, lng: 139.78367, near: "市場前", nearEn: "Shijō-mae", desc: "豊洲市場に隣接する、江戸の街並みを再現した飲食・物販と温浴の複合施設。", descEn: "Edo-style dining, shopping and hot-spring complex next to Toyosu Market.", showMobile: false, names: {"ja": "豊洲 千客万来", "en": "Toyosu Senkyaku Banrai", "zh-TW": "豐洲 千客萬來", "zh-CN": "丰洲 千客万来", "ko": "도요스 센캬쿠반라이"}, descs: {"ja": "豊洲市場に隣接する、江戸の街並みを再現した飲食・物販と温浴の複合施設。", "en": "Edo-style dining, shopping and hot-spring complex next to Toyosu Market.", "zh-TW": "毗鄰豐洲市場，重現江戶街景的餐飲、購物與溫浴複合設施。", "zh-CN": "毗邻丰洲市场，重现江户街景的餐饮、购物与温泉复合设施。", "ko": "도요스 시장에 인접한, 에도 거리 풍경을 재현한 음식·쇼핑·온욕 복합시설."} },
    { id: "teamlab_planets", name: "チームラボ プラネッツ TOKYO DMM", nameEn: "teamLab Planets TOKYO DMM", cat: "ベイエリア / Bay Area", lat: 35.6492, lng: 139.7897, near: "新豊洲", nearEn: "Shin-Toyosu", desc: "水に浸かりながら歩く、身体ごと没入するチームラボのアート空間（新豊洲）。", descEn: "Immersive teamLab art space in Shin-Toyosu where visitors wade barefoot through water.", showMobile: false, names: {"ja": "チームラボ プラネッツ TOKYO DMM", "en": "teamLab Planets TOKYO DMM", "zh-TW": "teamLab Planets TOKYO DMM", "zh-CN": "teamLab Planets TOKYO DMM", "ko": "팀랩 플래닛 도쿄 DMM"}, descs: {"ja": "水に浸かりながら歩く、身体ごと没入するチームラボのアート空間（新豊洲）。", "en": "Immersive teamLab art space in Shin-Toyosu where visitors wade barefoot through water.", "zh-TW": "在新豐洲，可赤腳涉水行走、全身沉浸其中的teamLab藝術空間。", "zh-CN": "在新丰洲，可赤脚涉水行走、全身沉浸其中的teamLab艺术空间。", "ko": "맨발로 물속을 걸으며 온몸으로 몰입하는 신토요스의 팀랩 아트 공간."} },
    { id: "odaiba_marine_park", name: "お台場海浜公園", nameEn: "Odaiba Marine Park", cat: "ベイエリア / Bay Area", lat: 35.63081, lng: 139.77661, near: "お台場海浜公園", nearEn: "Odaiba-kaihinkōen", desc: "レインボーブリッジと自由の女神像を望む人工ビーチ。夜景スポットとしても人気。", descEn: "Artificial beach facing Rainbow Bridge and the Statue of Liberty replica; popular at night.", showMobile: false, names: {"ja": "お台場海浜公園", "en": "Odaiba Marine Park", "zh-TW": "台場海濱公園", "zh-CN": "台场海滨公园", "ko": "오다이바 해변공원"}, descs: {"ja": "レインボーブリッジと自由の女神像を望む人工ビーチ。夜景スポットとしても人気。", "en": "Artificial beach facing Rainbow Bridge and the Statue of Liberty replica; popular at night.", "zh-TW": "可眺望彩虹大橋與自由女神像的人工海灘，也是熱門夜景景點。", "zh-CN": "可眺望彩虹大桥与自由女神像的人工海滩，也是热门夜景景点。", "ko": "레인보우 브리지와 자유의 여신상을 바라보는 인공 해변. 야경 명소로도 인기."} },
    { id: "shibuya_sky", name: "SHIBUYA SKY", nameEn: "SHIBUYA SKY", cat: "ランドマーク / Landmark", lat: 35.65828, lng: 139.70161, near: "渋谷", nearEn: "Shibuya", desc: "渋谷スクランブルスクエア屋上・地上約229mの屋外展望施設。渋谷の夜景と夕焼けを一望。", descEn: "Open-air rooftop observatory about 229m up atop Shibuya Scramble Square, with sunset and night views.", showMobile: false, names: {"ja": "SHIBUYA SKY", "en": "SHIBUYA SKY", "zh-TW": "SHIBUYA SKY", "zh-CN": "SHIBUYA SKY", "ko": "SHIBUYA SKY"}, descs: {"ja": "渋谷スクランブルスクエア屋上・地上約229mの屋外展望施設。渋谷の夜景と夕焼けを一望。", "en": "Open-air rooftop observatory about 229m up atop Shibuya Scramble Square, with sunset and night views.", "zh-TW": "位於澀谷Scramble Square屋頂、地上約229m的露天展望台，可一覽澀谷夕陽與夜景。", "zh-CN": "位于涩谷Scramble Square屋顶、地上约229米的露天观景台，可一览涩谷夕阳与夜景。", "ko": "시부야 스크램블 스퀘어 옥상, 지상 약 229m의 야외 전망 시설. 시부야 노을과 야경을 한눈에."} },
    { id: "takeshita", name: "竹下通り", nameEn: "Takeshita Street", cat: "カルチャー / Tech & Culture", lat: 35.67125, lng: 139.70481, near: "原宿", nearEn: "Harajuku", desc: "原宿駅前から続く約350mの若者カルチャーの通り。クレープや古着、雑貨店が並ぶ。", descEn: "About 350m youth-culture street from Harajuku Station lined with crepe stands, vintage clothes and boutiques.", showMobile: false, names: {"ja": "竹下通り", "en": "Takeshita Street", "zh-TW": "竹下通", "zh-CN": "竹下通", "ko": "다케시타도리"}, descs: {"ja": "原宿駅前から続く約350mの若者カルチャーの通り。クレープや古着、雑貨店が並ぶ。", "en": "About 350m youth-culture street from Harajuku Station lined with crepe stands, vintage clothes and boutiques.", "zh-TW": "從原宿站前延伸約350m的年輕人文化街道，可麗餅、古著與雜貨店林立。", "zh-CN": "从原宿站前延伸约350米的年轻人文化街道，可丽饼、古着与杂货店林立。", "ko": "하라주쿠역 앞에서 이어지는 약 350m의 젊은이 문화 거리. 크레이프, 구제 의류, 잡화점이 늘어서 있다."} },
    { id: "omotesando", name: "表参道", nameEn: "Omotesando", cat: "シティ / City Hub", lat: 35.66725, lng: 139.70874, near: "表参道", nearEn: "Omote-sando", desc: "ケヤキ並木とブランドショップ、表参道ヒルズが並ぶ洗練された大通り。", descEn: "Stylish avenue lined with zelkova trees, brand boutiques and Omotesando Hills.", showMobile: false, names: {"ja": "表参道", "en": "Omotesando", "zh-TW": "表參道", "zh-CN": "表参道", "ko": "오모테산도"}, descs: {"ja": "ケヤキ並木とブランドショップ、表参道ヒルズが並ぶ洗練された大通り。", "en": "Stylish avenue lined with zelkova trees, brand boutiques and Omotesando Hills.", "zh-TW": "櫸木林蔭與品牌商店、表參道之丘林立的時尚大道。", "zh-CN": "榉木林荫与品牌商店、表参道Hills林立的时尚大道。", "ko": "느티나무 가로수와 브랜드 숍, 오모테산도 힐스가 늘어선 세련된 거리."} },
    { id: "tocho_observatory", name: "東京都庁展望室", nameEn: "Tokyo Metropolitan Government Building Observatories", cat: "ランドマーク / Landmark", lat: 35.68951, lng: 139.69171, near: "都庁前", nearEn: "Tochomae", desc: "第一本庁舎45階・高さ202mの展望室。入場無料で新宿の高層ビル群を見渡せる。", descEn: "Free observation decks on the 45th floor (202m) of the TMG Building No. 1, overlooking Shinjuku's skyscrapers.", showMobile: false, names: {"ja": "東京都庁展望室", "en": "Tokyo Metropolitan Government Building Observatories", "zh-TW": "東京都廳展望室", "zh-CN": "东京都厅展望室", "ko": "도쿄도청 전망실"}, descs: {"ja": "第一本庁舎45階・高さ202mの展望室。入場無料で新宿の高層ビル群を見渡せる。", "en": "Free observation decks on the 45th floor (202m) of the TMG Building No. 1, overlooking Shinjuku's skyscrapers.", "zh-TW": "第一本廳舍45樓、高202m的展望室，免費入場，可俯瞰新宿高樓群。", "zh-CN": "第一本厅舍45层、高202米的展望室，免费入场，可俯瞰新宿高楼群。", "ko": "제1본청사 45층, 높이 202m의 전망실. 무료로 신주쿠 고층 빌딩군을 내려다볼 수 있다."} },
    { id: "kabukicho", name: "歌舞伎町", nameEn: "Kabukicho", cat: "シティ / City Hub", lat: 35.69545, lng: 139.70256, near: "西武新宿", nearEn: "Seibu-Shinjuku", desc: "新宿駅東口の一大歓楽街。ゴジラヘッドやネオン、映画館・飲食店が集まる夜の繁華街。", descEn: "Shinjuku's big entertainment district east of the station, known for the Godzilla head, neon, cinemas and restaurants.", showMobile: false, names: {"ja": "歌舞伎町", "en": "Kabukicho", "zh-TW": "歌舞伎町", "zh-CN": "歌舞伎町", "ko": "가부키초"}, descs: {"ja": "新宿駅東口の一大歓楽街。ゴジラヘッドやネオン、映画館・飲食店が集まる夜の繁華街。", "en": "Shinjuku's big entertainment district east of the station, known for the Godzilla head, neon, cinemas and restaurants.", "zh-TW": "新宿站東口的大型娛樂區，以哥吉拉頭像、霓虹燈、電影院與餐廳聞名的夜晚鬧區。", "zh-CN": "新宿站东口的大型娱乐区，以哥斯拉头像、霓虹灯、电影院与餐厅闻名的夜晚闹区。", "ko": "신주쿠역 동쪽의 대형 유흥가. 고질라 머리와 네온, 영화관·음식점이 모인 밤의 번화가."} },
    { id: "roppongi_hills", name: "六本木ヒルズ・東京シティビュー", nameEn: "Roppongi Hills & Tokyo City View", cat: "ランドマーク / Landmark", lat: 35.66056, lng: 139.72917, near: "六本木", nearEn: "Roppongi", desc: "森タワー52階・高さ約250mの展望台「東京シティビュー」。東京タワーや富士山を望む。", descEn: "Tokyo City View observatory on the 52nd floor (~250m) of Mori Tower, with views of Tokyo Tower and Mt. Fuji.", showMobile: false, names: {"ja": "六本木ヒルズ・東京シティビュー", "en": "Roppongi Hills & Tokyo City View", "zh-TW": "六本木之丘、Tokyo City View", "zh-CN": "六本木Hills、Tokyo City View", "ko": "롯폰기 힐즈 · 도쿄 시티뷰"}, descs: {"ja": "森タワー52階・高さ約250mの展望台「東京シティビュー」。東京タワーや富士山を望む。", "en": "Tokyo City View observatory on the 52nd floor (~250m) of Mori Tower, with views of Tokyo Tower and Mt. Fuji.", "zh-TW": "森大樓52樓、高約250m的展望台「Tokyo City View」，可眺望東京鐵塔與富士山。", "zh-CN": "森大厦52层、高约250米的展望台“Tokyo City View”，可眺望东京铁塔与富士山。", "ko": "모리 타워 52층, 높이 약 250m의 전망대 '도쿄 시티뷰'. 도쿄 타워와 후지산을 조망."} },
    { id: "nact", name: "国立新美術館", nameEn: "The National Art Center, Tokyo", cat: "文化・美術館 / Culture", lat: 35.66528, lng: 139.72634, near: "乃木坂", nearEn: "Nogizaka", desc: "収蔵品を持たず企画展を中心に開催する美術館。黒川紀章設計の波打つガラスの外観が特徴。", descEn: "Museum without a permanent collection, focused on exhibitions; known for Kisho Kurokawa's undulating glass facade.", showMobile: false, names: {"ja": "国立新美術館", "en": "The National Art Center, Tokyo", "zh-TW": "國立新美術館", "zh-CN": "国立新美术馆", "ko": "국립신미술관"}, descs: {"ja": "収蔵品を持たず企画展を中心に開催する美術館。黒川紀章設計の波打つガラスの外観が特徴。", "en": "Museum without a permanent collection, focused on exhibitions; known for Kisho Kurokawa's undulating glass facade.", "zh-TW": "沒有館藏、以企劃展為主的美術館，以黑川紀章設計的波浪玻璃外觀為特色。", "zh-CN": "没有馆藏、以企划展为主的美术馆，以黑川纪章设计的波浪玻璃外观为特色。", "ko": "소장품 없이 기획전 중심으로 운영하는 미술관. 구로카와 기쇼가 설계한 물결치는 유리 외관이 특징."} },
    { id: "azabudai_hills", name: "麻布台ヒルズ（チームラボボーダレス）", nameEn: "Azabudai Hills & teamLab Borderless", cat: "シティ / City Hub", lat: 35.66088, lng: 139.74066, near: "神谷町", nearEn: "Kamiyacho", desc: "2023年開業の大型複合施設。館内にチームラボボーダレスがあり、神谷町駅直結。", descEn: "Large complex opened in 2023, home to teamLab Borderless and directly connected to Kamiyacho Station.", showMobile: false, names: {"ja": "麻布台ヒルズ（チームラボボーダレス）", "en": "Azabudai Hills & teamLab Borderless", "zh-TW": "麻布台之丘（teamLab Borderless）", "zh-CN": "麻布台Hills（teamLab Borderless）", "ko": "아자부다이 힐즈(팀랩 보더리스)"}, descs: {"ja": "2023年開業の大型複合施設。館内にチームラボボーダレスがあり、神谷町駅直結。", "en": "Large complex opened in 2023, home to teamLab Borderless and directly connected to Kamiyacho Station.", "zh-TW": "2023年開業的大型複合設施，館內有teamLab Borderless，與神谷町站直通。", "zh-CN": "2023年开业的大型复合设施，馆内有teamLab Borderless，与神谷町站直通。", "ko": "2023년 개업한 대형 복합시설. 내부에 팀랩 보더리스가 있으며 가미야초역과 직결."} },
    { id: "takanawa_gateway_city", name: "TAKANAWA GATEWAY CITY", nameEn: "TAKANAWA GATEWAY CITY", cat: "シティ / City Hub", lat: 35.63552, lng: 139.74068, near: "高輪ゲートウェイ", nearEn: "Takanawa Gateway", desc: "高輪ゲートウェイ駅直結の新しい複合まちづくり。商業・文化施設やイベント空間が集まる。", descEn: "New mixed-use development directly connected to Takanawa Gateway Station, with shops, culture venues and event spaces.", showMobile: false, names: {"ja": "TAKANAWA GATEWAY CITY", "en": "TAKANAWA GATEWAY CITY", "zh-TW": "TAKANAWA GATEWAY CITY", "zh-CN": "TAKANAWA GATEWAY CITY", "ko": "TAKANAWA GATEWAY CITY"}, descs: {"ja": "高輪ゲートウェイ駅直結の新しい複合まちづくり。商業・文化施設やイベント空間が集まる。", "en": "New mixed-use development directly connected to Takanawa Gateway Station, with shops, culture venues and event spaces.", "zh-TW": "與高輪閘門站直通的新複合開發區，匯集商業、文化設施與活動空間。", "zh-CN": "与高轮Gateway站直通的新复合开发区，汇集商业、文化设施与活动空间。", "ko": "다카나와 게이트웨이역과 직결된 새로운 복합 개발 지구. 상업·문화 시설과 이벤트 공간이 모여 있다."} },
    { id: "sunshine_city", name: "サンシャインシティ", nameEn: "Sunshine City", cat: "シティ / City Hub", lat: 35.72917, lng: 139.71806, near: "東池袋", nearEn: "Higashi-ikebukuro", desc: "池袋東口の大型複合施設。水族館、展望台、プラネタリウム、ポケモンセンターなどが入る。", descEn: "Large Ikebukuro complex with an aquarium, observatory, planetarium and Pokémon Center.", showMobile: false, names: {"ja": "サンシャインシティ", "en": "Sunshine City", "zh-TW": "池袋太陽城", "zh-CN": "池袋太阳城", "ko": "선샤인시티"}, descs: {"ja": "池袋東口の大型複合施設。水族館、展望台、プラネタリウム、ポケモンセンターなどが入る。", "en": "Large Ikebukuro complex with an aquarium, observatory, planetarium and Pokémon Center.", "zh-TW": "池袋東口的大型複合設施，內有水族館、展望台、天文館與寶可夢中心等。", "zh-CN": "池袋东口的大型复合设施，内有水族馆、展望台、天文馆与宝可梦中心等。", "ko": "이케부쿠로 동쪽의 대형 복합시설. 수족관, 전망대, 플라네타리움, 포켓몬센터 등이 있다."} },
    { id: "tokyo_dome_city", name: "東京ドームシティ", nameEn: "Tokyo Dome City", cat: "シティ / City Hub", lat: 35.7056, lng: 139.752, near: "後楽園", nearEn: "Korakuen", desc: "東京ドーム、遊園地、温泉施設が集まる水道橋の複合レジャーエリア。", descEn: "Leisure complex at Suidobashi with Tokyo Dome, an amusement park and a spa.", showMobile: false, names: {"ja": "東京ドームシティ", "en": "Tokyo Dome City", "zh-TW": "東京巨蛋城", "zh-CN": "东京巨蛋城", "ko": "도쿄 돔 시티"}, descs: {"ja": "東京ドーム、遊園地、温泉施設が集まる水道橋の複合レジャーエリア。", "en": "Leisure complex at Suidobashi with Tokyo Dome, an amusement park and a spa.", "zh-TW": "匯集東京巨蛋、遊樂園與溫泉設施的水道橋複合休閒區。", "zh-CN": "汇集东京巨蛋、游乐园与温泉设施的水道桥复合休闲区。", "ko": "도쿄 돔, 놀이공원, 온천 시설이 모인 스이도바시의 복합 레저 구역."} },
    { id: "ghibli_inokashira", name: "三鷹の森ジブリ美術館・井の頭公園", nameEn: "Ghibli Museum, Mitaka & Inokashira Park", cat: "文化・美術館 / Culture", lat: 35.69623, lng: 139.57043, near: "吉祥寺", nearEn: "Kichijōji", desc: "井の頭公園の中にあるジブリ作品の美術館。日時指定の事前予約制（三鷹駅から徒歩約15分）。", descEn: "Studio Ghibli museum inside Inokashira Park; advance dated tickets required (about 15 min walk from Mitaka Sta.).", showMobile: false, names: {"ja": "三鷹の森ジブリ美術館・井の頭公園", "en": "Ghibli Museum, Mitaka & Inokashira Park", "zh-TW": "三鷹之森吉卜力美術館、井之頭公園", "zh-CN": "三鹰之森吉卜力美术馆、井之头公园", "ko": "미타카의 숲 지브리 미술관 · 이노카시라 공원"}, descs: {"ja": "井の頭公園の中にあるジブリ作品の美術館。日時指定の事前予約制（三鷹駅から徒歩約15分）。", "en": "Studio Ghibli museum inside Inokashira Park; advance dated tickets required (about 15 min walk from Mitaka Sta.).", "zh-TW": "位於井之頭公園內的吉卜力作品美術館，需事先預約指定日期時段（從三鷹站步行約15分）。", "zh-CN": "位于井之头公园内的吉卜力作品美术馆，需事先预约指定日期时段（从三鹰站步行约15分钟）。", "ko": "이노카시라 공원 안에 있는 지브리 작품 미술관. 날짜 지정 사전 예약제(미타카역에서 도보 약 15분)."} },
    { id: "wb_studio_tour", name: "ワーナー ブラザース スタジオツアー東京", nameEn: "Warner Bros. Studio Tour Tokyo – The Making of Harry Potter", cat: "カルチャー / Tech & Culture", lat: 35.74562, lng: 139.64574, near: "豊島園", nearEn: "Toshimaen", desc: "ハリー・ポッター映画のセットや小道具を歩く屋内型ツアー施設。豊島園駅から徒歩約2分。", descEn: "Indoor walk-through tour of Harry Potter film sets and props, about 2 min walk from Toshimaen Station.", showMobile: false, names: {"ja": "ワーナー ブラザース スタジオツアー東京", "en": "Warner Bros. Studio Tour Tokyo – The Making of Harry Potter", "zh-TW": "華納兄弟哈利波特影城・東京", "zh-CN": "华纳兄弟哈利波特影城·东京", "ko": "워너 브라더스 스튜디오 투어 도쿄"}, descs: {"ja": "ハリー・ポッター映画のセットや小道具を歩く屋内型ツアー施設。豊島園駅から徒歩約2分。", "en": "Indoor walk-through tour of Harry Potter film sets and props, about 2 min walk from Toshimaen Station.", "zh-TW": "可漫步參觀哈利波特電影場景與道具的室內巡禮設施，從豐島園站步行約2分。", "zh-CN": "可漫步参观哈利波特电影场景与道具的室内巡礼设施，从丰岛园站步行约2分钟。", "ko": "해리 포터 영화 세트와 소품을 걸어 보는 실내 투어 시설. 도시마엔역에서 도보 약 2분."} },
    { id: "mt_takao", name: "高尾山", nameEn: "Mt. Takao", cat: "自然・公園 / Park", lat: 35.62528, lng: 139.24361, near: "高尾山口", nearEn: "Takaosanguchi", desc: "標高599m、都心から約1時間で登れる人気の山。ケーブルカーやリフト、山頂からの眺めが楽しめる。", descEn: "Popular 599m mountain about an hour from central Tokyo, with a cable car, chair lift and summit views.", showMobile: false, names: {"ja": "高尾山", "en": "Mt. Takao", "zh-TW": "高尾山", "zh-CN": "高尾山", "ko": "다카오산"}, descs: {"ja": "標高599m、都心から約1時間で登れる人気の山。ケーブルカーやリフト、山頂からの眺めが楽しめる。", "en": "Popular 599m mountain about an hour from central Tokyo, with a cable car, chair lift and summit views.", "zh-TW": "標高599m，從市中心約1小時可抵達的人氣山岳，可搭纜車、吊椅並欣賞山頂景色。", "zh-CN": "海拔599米，从市中心约1小时可到达的人气山岳，可乘缆车、吊椅并欣赏山顶景色。", "ko": "해발 599m, 도심에서 약 1시간이면 오를 수 있는 인기 산. 케이블카와 리프트, 정상 전망을 즐길 수 있다."} },
    { id: "pokepark_kanto", name: "ポケパーク カントー", nameEn: "PokéPark KANTO", cat: "カルチャー / Tech & Culture", lat: 35.62575, lng: 139.52043, near: "京王よみうりランド", nearEn: "Keiō-yomiuri-land", desc: "2026年2月、よみうりランド内に開業したポケモンの屋外常設施設。チケットは事前販売のみ。", descEn: "Permanent outdoor Pokémon attraction inside Yomiuriland, opened February 2026; advance tickets only.", showMobile: false, names: {"ja": "ポケパーク カントー", "en": "PokéPark KANTO", "zh-TW": "PokéPark KANTO", "zh-CN": "PokéPark KANTO", "ko": "포케파크 칸토"}, descs: {"ja": "2026年2月、よみうりランド内に開業したポケモンの屋外常設施設。チケットは事前販売のみ。", "en": "Permanent outdoor Pokémon attraction inside Yomiuriland, opened February 2026; advance tickets only.", "zh-TW": "2026年2月於讀賣樂園內開幕的寶可夢戶外常設設施，門票僅限事先販售。", "zh-CN": "2026年2月于读卖乐园内开幕的宝可梦户外常设设施，门票仅限事先销售。", "ko": "2026년 2월 요미우리랜드 안에 문을 연 포켓몬 야외 상설 시설. 티켓은 사전 판매만."} },
    { id: "meguro_river", name: "目黒川桜並木", nameEn: "Meguro River Cherry Blossoms", cat: "自然・公園 / Park", lat: 35.64593, lng: 139.69858, near: "中目黒", nearEn: "Naka-meguro", desc: "中目黒を流れる目黒川沿い約800本の桜並木。春のライトアップで知られる。", descEn: "About 800 cherry trees line the Meguro River in Naka-Meguro.", showMobile: false, hours: "河川沿い遊歩道：常時開放・無公休（桜ライトアップ期間中17:00–20:00）", url: "https://www.meguro-kanko.com/", names: {"ja": "目黒川桜並木（中目黒）", "en": "Meguro River Cherry Blossoms (Naka-Meguro)", "zh-TW": "目黑川櫻花並木（中目黑）", "zh-CN": "目黑川樱花并木（中目黑）", "ko": "메구로강 벚꽃길(나카메구로)"}, descs: {"ja": "中目黒を流れる目黒川沿いに約800本のソメイヨシノが咲く、都内屈指の花見スポット。", "en": "One of Tokyo's top hanami spots, with about 800 cherry trees along the Meguro River.", "zh-TW": "中目黑的目黑川沿岸約800棵染井吉野櫻盛開，是東京數一數二的賞櫻名所。", "zh-CN": "中目黑的目黑川沿岸约800棵染井吉野樱盛开，是东京数一数二的赏樱名所。", "ko": "메구로강을 따라 약 800그루의 벚꽃이 피는 도쿄 대표 꽃놀이 명소."} },
    { id: "gotokuji", name: "豪徳寺", nameEn: "Gotokuji Temple", cat: "歴史・文化 / Heritage", lat: 35.64878, lng: 139.64742, near: "宮の坂", nearEn: "Miyanoshaka", desc: "招き猫発祥の地と伝わる世田谷の禅寺。", descEn: "Setagaya Zen temple said to be the birthplace of the maneki-neko.", showMobile: false, hours: "境内6:00–17:00、寺務所8:00–15:00、固定公休なし", url: "https://gotokuji.jp/", names: {"ja": "豪徳寺", "en": "Gotokuji Temple", "zh-TW": "豪德寺", "zh-CN": "豪德寺", "ko": "고토쿠지"}, descs: {"ja": "招き猫発祥の地と伝わり、無数の白い招福猫児が奉納される世田谷の禅寺。", "en": "A Zen temple in Setagaya, said to be the birthplace of the maneki-neko.", "zh-TW": "相傳為招財貓發源地的世田谷禪寺，境內供奉無數白色招福貓。", "zh-CN": "相传为招财猫发源地的世田谷禅寺，境内供奉无数白色招福猫。", "ko": "마네키네코의 발상지로 전해지는 세타가야의 선종 사찰."} },
    { id: "shinagawa_shrine", name: "品川神社", nameEn: "Shinagawa Shrine", cat: "歴史・自然 / Shrine", lat: 35.61847, lng: 139.73964, near: "新馬場", nearEn: "Shinbamba", desc: "東京十社の一社。双龍鳥居と富士塚「品川富士」がある。", descEn: "One of the Tokyo Ten Shrines, with a twin-dragon torii.", showMobile: false, hours: "社務所受付9:00–17:00、年中無休", url: "https://shinagawajinja.tokyo/", names: {"ja": "品川神社", "en": "Shinagawa Shrine", "zh-TW": "品川神社", "zh-CN": "品川神社", "ko": "시나가와 신사"}, descs: {"ja": "東京十社の一社で、双龍鳥居と富士塚「品川富士」が見どころ。", "en": "One of the Tokyo Ten Shrines, known for its twin-dragon torii gate.", "zh-TW": "東京十社之一，以雙龍鳥居與富士塚「品川富士」聞名。", "zh-CN": "东京十社之一，以双龙鸟居与富士冢“品川富士”闻名。", "ko": "도쿄 십사 중 하나로 쌍룡 도리이가 볼거리."} },
    { id: "nakano_broadway", name: "中野ブロードウェイ", nameEn: "Nakano Broadway", cat: "カルチャー / Tech & Culture", lat: 35.70917, lng: 139.66556, near: "中野", nearEn: "Nakano", desc: "まんだらけなどサブカルチャー専門店が集まる複合商業ビル。", descEn: "Nakano complex packed with subculture shops such as Mandarake.", showMobile: false, hours: "目安10:00–20:00（店舗により異なる）、2月第3水曜は全館休業", url: "https://nakano-broadway.com/", names: {"ja": "中野ブロードウェイ", "en": "Nakano Broadway", "zh-TW": "中野百老匯", "zh-CN": "中野百老汇", "ko": "나카노 브로드웨이"}, descs: {"ja": "まんだらけをはじめ漫画・フィギュアなどサブカル専門店が集まるビル。", "en": "A maze-like complex of manga, figure and subculture shops.", "zh-TW": "以MANDARAKE為首，漫畫、公仔等次文化專門店聚集的大樓。", "zh-CN": "以MANDARAKE为首，漫画、手办等二次元专门店聚集的大楼。", "ko": "만다라케를 비롯한 서브컬처 전문점이 모인 건물."} },
    { id: "koenji_junjo", name: "高円寺純情商店街", nameEn: "Koenji Junjo Shotengai", cat: "シティ / City Hub", lat: 35.70528, lng: 139.65111, near: "高円寺", nearEn: "Koenji", desc: "高円寺駅北口のアーケード商店街。古着と下町グルメの街。", descEn: "Arcade shopping street at Koenji Station north exit.", showMobile: false, hours: "店舗により異なる（概ね10:00–22:00）、統一公休なし", url: "https://www.kouenji.or.jp/", names: {"ja": "高円寺純情商店街", "en": "Koenji Junjo Shopping Street", "zh-TW": "高圓寺純情商店街", "zh-CN": "高圆寺纯情商店街", "ko": "고엔지 준조 상점가"}, descs: {"ja": "高円寺駅北口のアーケード商店街。古着店と飲食店が並ぶ。", "en": "Arcade street at Koenji Station north exit, lined with vintage and food shops.", "zh-TW": "位於高圓寺站北口的商店街，古著店與餐飲店林立。", "zh-CN": "位于高圆寺站北口的商店街，古着店与餐饮店林立。", "ko": "고엔지역 북쪽 출구의 아케이드 상점가."} },
    { id: "asukayama_park", name: "飛鳥山公園", nameEn: "Asukayama Park", cat: "自然・公園 / Park", lat: 35.75056, lng: 139.73889, near: "王子", nearEn: "Oji", desc: "江戸時代からの桜の名所。日本最初の公園の一つ。", descEn: "Historic cherry-blossom park in Oji.", showMobile: false, hours: "常時開園・年中無休（園内施設は別時間）", url: "https://www.city.kita.lg.jp/parks/asukayamapark/index.html", names: {"ja": "飛鳥山公園", "en": "Asukayama Park", "zh-TW": "飛鳥山公園", "zh-CN": "飞鸟山公园", "ko": "아스카야마 공원"}, descs: {"ja": "徳川吉宗が桜を植えた江戸以来の花見の名所。", "en": "An Edo-era cherry-blossom spot planted under Tokugawa Yoshimune.", "zh-TW": "德川吉宗植櫻的江戶時代賞櫻名所。", "zh-CN": "德川吉宗植樱的江户时代赏樱名所。", "ko": "에도 시대부터의 꽃놀이 명소."} },
    { id: "arakawa_yuen", name: "あらかわ遊園", nameEn: "Arakawa Yuen", cat: "ランドマーク / Landmark", lat: 35.75349, lng: 139.75802, near: "荒川遊園地前", nearEn: "Arakawa-yuenchimae", desc: "23区唯一の公営遊園地。観覧車とどうぶつ広場。", descEn: "The only ward-run amusement park in the 23 wards.", showMobile: false, hours: "9:00–17:00（夜間開園日は20:00まで）、火曜休園（祝日の場合は翌日）、12/29–1/1休園", url: "https://www.city.arakawa.tokyo.jp/yuuen/index.html", names: {"ja": "あらかわ遊園", "en": "Arakawa Yuen", "zh-TW": "荒川遊園", "zh-CN": "荒川游园", "ko": "아라카와 유엔"}, descs: {"ja": "荒川区営で23区唯一の公営遊園地。40mの観覧車が人気。", "en": "The only public amusement park in the 23 wards, with a 40m Ferris wheel.", "zh-TW": "荒川區營、23區唯一的公營遊樂園，以40m摩天輪受歡迎。", "zh-CN": "荒川区营、23区唯一的公营游乐园，以40米摩天轮受欢迎。", "ko": "23구 유일의 공영 놀이공원."} },
    { id: "tokyo_daibutsu", name: "東京大仏（乗蓮寺）", nameEn: "Tokyo Daibutsu (Jorenji)", cat: "歴史・文化 / Heritage", lat: 35.78181, lng: 139.64411, near: "下赤塚", nearEn: "Shimo-Akatsuka", desc: "板橋・乗蓮寺にある高さ約13mの青銅阿弥陀如来坐像。", descEn: "A roughly 13m bronze seated Amida Buddha in Itabashi.", showMobile: false, hours: "9:00開門・15:45最終入門・16:00閉門、固定公休なし", url: "https://www.tokyo-daibutsu.com/", names: {"ja": "東京大仏（乗蓮寺）", "en": "Tokyo Daibutsu (Jorenji Temple)", "zh-TW": "東京大佛（乘蓮寺）", "zh-CN": "东京大佛（乘莲寺）", "ko": "도쿄 대불(조렌지)"}, descs: {"ja": "1977年に開眼した高さ約13mの青銅製阿弥陀如来坐像。", "en": "A 13m bronze seated Amida Buddha consecrated in 1977.", "zh-TW": "1977年開眼、高約13m的青銅阿彌陀如來坐像。", "zh-CN": "1977年开眼、高约13米的青铜阿弥陀如来坐像。", "ko": "높이 약 13m의 청동 아미타여래 좌상."} },
    { id: "nishiarai_daishi", name: "西新井大師（總持寺）", nameEn: "Nishiarai Daishi (Sojiji)", cat: "歴史・文化 / Heritage", lat: 35.78014, lng: 139.78000, near: "大師前", nearEn: "Daishimae", desc: "関東厄除け三大師の一つ。毎日お護摩が行われる。", descEn: "One of the Kanto Three Daishi temples, with daily goma prayers.", showMobile: false, hours: "境内6:00–20:00・本堂8:00–18:00", url: "https://www.nishiaraidaishi.or.jp/", names: {"ja": "西新井大師（總持寺）", "en": "Nishiarai Daishi (Sojiji Temple)", "zh-TW": "西新井大師（總持寺）", "zh-CN": "西新井大师（总持寺）", "ko": "니시아라이 다이시(소지지)"}, descs: {"ja": "関東厄除け三大師の一つで、毎日お護摩祈願が行われる。", "en": "One of the Kanto Three Daishi, with goma fire prayers daily.", "zh-TW": "關東厄除三大師之一，每日舉行護摩祈願。", "zh-CN": "关东厄除三大师之一，每日举行护摩祈愿。", "ko": "간토 액막이 삼대사 중 하나."} },
    { id: "shibamata_taishakuten", name: "柴又帝釈天（題経寺）", nameEn: "Shibamata Taishakuten (Daikyoji)", cat: "歴史・文化 / Heritage", lat: 35.75840, lng: 139.87820, near: "柴又", nearEn: "Shibamata", desc: "寅さんの街・柴又の帝釈天。彫刻ギャラリーが名物。", descEn: "Temple in Shibamata, famed for its carving gallery.", showMobile: false, hours: "開門5:00–20:00、彫刻ギャラリー9:00–16:00（16:30閉館）", url: "https://www.taishakuten.com/", names: {"ja": "柴又帝釈天（題経寺）", "en": "Shibamata Taishakuten (Daikyoji Temple)", "zh-TW": "柴又帝釋天（題經寺）", "zh-CN": "柴又帝释天（题经寺）", "ko": "시바마타 다이샤쿠텐(다이쿄지)"}, descs: {"ja": "映画『男はつらいよ』の舞台・柴又にある日蓮宗の寺。", "en": "A Nichiren temple in Shibamata, setting of the Tora-san films.", "zh-TW": "位於電影《男人真命苦》舞台柴又的日蓮宗寺院。", "zh-CN": "位于电影《男人真命苦》舞台柴又的日莲宗寺院。", "ko": "영화 '남자는 괴로워'의 무대 시바마타의 사찰."} },
    { id: "kasai_rinkai_park", name: "葛西臨海公園", nameEn: "Kasai Rinkai Park", cat: "自然・公園 / Park", lat: 35.64201, lng: 139.86031, near: "葛西臨海公園", nearEn: "Kasai-rinkai-koen", desc: "東京湾に面した都立公園。水族園と117mの大観覧車。", descEn: "Bayside park with an aquarium and a 117m Ferris wheel.", showMobile: false, hours: "常時開園（各施設は定休日あり）", url: "https://www.tokyo-park.or.jp/park/kasairinkai/", names: {"ja": "葛西臨海公園", "en": "Kasai Rinkai Park", "zh-TW": "葛西臨海公園", "zh-CN": "葛西临海公园", "ko": "가사이 임해공원"}, descs: {"ja": "葛西臨海水族園とダイヤと花の大観覧車がある都立公園。", "en": "Home to Tokyo Sea Life Park and the 117m Diamond and Flower Ferris Wheel.", "zh-TW": "設有葛西臨海水族園與117m鑽石花大摩天輪。", "zh-CN": "设有葛西临海水族园与117米钻石花大摩天轮。", "ko": "수족원과 117m 대관람차가 있는 공원."} },
    { id: "shakujii_park", name: "石神井公園", nameEn: "Shakujii Park", cat: "自然・公園 / Park", lat: 35.73889, lng: 139.59750, near: "石神井公園", nearEn: "Shakujii-koen", desc: "石神井池と三宝寺池の二つの池を中心とした練馬の都立公園。", descEn: "Nerima park around Shakujii and Sanpoji ponds.", showMobile: false, hours: "常時開園・年中無休（園内施設は別時間）", url: "https://www.tokyo-park.or.jp/park/format/index006.html", names: {"ja": "石神井公園", "en": "Shakujii Park", "zh-TW": "石神井公園", "zh-CN": "石神井公园", "ko": "샤쿠지이 공원"}, descs: {"ja": "ボートの石神井池と三宝寺池、二つの池を巡る公園。", "en": "A green Nerima park around two ponds.", "zh-TW": "環繞石神井池與三寶寺池的練馬綠意公園。", "zh-CN": "环绕石神井池与三宝寺池的练马绿意公园。", "ko": "두 연못을 둘러싼 네리마의 공원."} },
    { id: "shimokitazawa", name: "下北沢", nameEn: "Shimokitazawa", cat: "シティ / City Hub", lat: 35.66168, lng: 139.66899, near: "下北沢", nearEn: "Shimo-Kitazawa", desc: "古着、ライブハウス、小劇場、カフェが路地に集まる、若者文化とサブカルチャーの街。線路跡地の新しい商業施設も加わった。", descEn: "A neighborhood of vintage shops, live music venues, small theaters and cafés, known for youth and alternative culture, with new complexes on the former railway land.", showMobile: false, names: {"ja": "下北沢", "en": "Shimokitazawa", "zh-TW": "下北澤", "zh-CN": "下北泽", "ko": "시모키타자와"}, descs: {"ja": "古着、ライブハウス、小劇場、カフェが路地に集まる、若者文化とサブカルチャーの街。線路跡地の新しい商業施設も加わった。", "en": "A neighborhood of vintage shops, live music venues, small theaters and cafés, known for youth and alternative culture, with new complexes on the former railway land.", "zh-TW": "古著店、Live House、小劇場與咖啡店聚集在巷弄間，是年輕人文化與次文化的街區，鐵路舊址上也多了新的商業設施。", "zh-CN": "古着店、Live House、小剧场与咖啡店聚集在巷弄间，是年轻人文化与亚文化的街区，铁路旧址上也多了新的商业设施。", "ko": "빈티지 숍, 라이브 하우스, 소극장, 카페가 골목에 모인 젊은 문화와 서브컬처의 거리. 옛 철길 부지에 새 상업 시설도 들어섰다."} },
    { id: "kagurazaka", name: "神楽坂", nameEn: "Kagurazaka", cat: "シティ / City Hub", lat: 35.70174, lng: 139.73931, near: "牛込神楽坂", nearEn: "Ushigome-kagurazaka", desc: "石畳の路地と黒塀が残る、かつての花街。和食の名店とフレンチなど各国料理の店が坂と横丁に並ぶ。", descEn: "A former geisha district that keeps its cobbled alleys and black wooden walls, lined with renowned Japanese restaurants and French and other international dining.", showMobile: false, names: {"ja": "神楽坂", "en": "Kagurazaka", "zh-TW": "神樂坂", "zh-CN": "神乐坂", "ko": "가구라자카"}, descs: {"ja": "石畳の路地と黒塀が残る、かつての花街。和食の名店とフレンチなど各国料理の店が坂と横丁に並ぶ。", "en": "A former geisha district that keeps its cobbled alleys and black wooden walls, lined with renowned Japanese restaurants and French and other international dining.", "zh-TW": "保留石板巷弄與黑色木板牆的昔日花街，坡道與橫巷兩旁有知名和食店，以及法式等各國料理餐廳。", "zh-CN": "保留石板巷弄与黑色木板墙的昔日花街，坡道与横巷两旁有知名和食店，以及法式等各国料理餐厅。", "ko": "돌길 골목과 검은 담장이 남아 있는 옛 하나마치. 언덕과 골목에 이름난 일식집과 프렌치 등 각국 요리점이 늘어서 있다."} },
    { id: "jimbocho", name: "神保町 古書店街", nameEn: "Jimbocho Book Town", cat: "カルチャー / Tech & Culture", lat: 35.69715, lng: 139.75774, near: "神保町", nearEn: "Jimbocho", desc: "古書店、専門書店、出版社が集まる世界有数の本の街。カレーの名店が多いことでも知られる。", descEn: "One of the world's great book districts, packed with secondhand and specialist bookshops and publishers, and also famous for its curry restaurants.", showMobile: false, names: {"ja": "神保町 古書店街", "en": "Jimbocho Book Town", "zh-TW": "神保町古書店街", "zh-CN": "神保町古书店街", "ko": "진보초 헌책방 거리"}, descs: {"ja": "古書店、専門書店、出版社が集まる世界有数の本の街。カレーの名店が多いことでも知られる。", "en": "One of the world's great book districts, packed with secondhand and specialist bookshops and publishers, and also famous for its curry restaurants.", "zh-TW": "古書店、專門書店與出版社聚集，是世界知名的書籍街區，也以眾多咖哩名店聞名。", "zh-CN": "古书店、专门书店与出版社聚集，是世界知名的书籍街区，也以众多咖喱名店闻名。", "ko": "헌책방, 전문 서점, 출판사가 모인 세계적으로 손꼽히는 책의 거리. 카레 맛집이 많은 것으로도 유명하다."} },
    { id: "rikugien", name: "六義園", nameEn: "Rikugien Gardens", cat: "自然・公園 / Park", lat: 35.7334, lng: 139.7463, near: "駒込", nearEn: "Komagome", desc: "五代将軍徳川綱吉の時代に造られた、池を中心に和歌の情景を表した回遊式の大名庭園。", descEn: "A strolling daimyo garden built in the era of the fifth shogun Tokugawa Tsunayoshi, laid out around a pond to evoke scenes from classical waka poetry.", showMobile: false, names: {"ja": "六義園", "en": "Rikugien Gardens", "zh-TW": "六義園", "zh-CN": "六义园", "ko": "리쿠기엔"}, descs: {"ja": "五代将軍徳川綱吉の時代に造られた、池を中心に和歌の情景を表した回遊式の大名庭園。", "en": "A strolling daimyo garden built in the era of the fifth shogun Tokugawa Tsunayoshi, laid out around a pond to evoke scenes from classical waka poetry.", "zh-TW": "五代將軍德川綱吉時代建造的迴遊式大名庭園，以池塘為中心呈現和歌中的情景。", "zh-CN": "五代将军德川纲吉时代建造的回游式大名庭园，以池塘为中心呈现和歌中的情景。", "ko": "5대 쇼군 도쿠가와 쓰나요시 시대에 조성된 다이묘 정원으로, 연못을 중심으로 와카의 정경을 표현한 회유식 정원이다."} },
    { id: "kiyosumi_teien", name: "清澄庭園", nameEn: "Kiyosumi Gardens", cat: "自然・公園 / Park", lat: 35.67998, lng: 139.79779, near: "清澄白河", nearEn: "Kiyosumi-shirakawa", desc: "大きな池の周りに全国から集めた名石を配した、明治の実業家・岩崎彌太郎ゆかりの回遊式庭園。", descEn: "A strolling garden linked to Meiji entrepreneur Iwasaki Yataro, with famous stones gathered from across Japan set around a large pond.", showMobile: false, names: {"ja": "清澄庭園", "en": "Kiyosumi Gardens", "zh-TW": "清澄庭園", "zh-CN": "清澄庭园", "ko": "기요스미 정원"}, descs: {"ja": "大きな池の周りに全国から集めた名石を配した、明治の実業家・岩崎彌太郎ゆかりの回遊式庭園。", "en": "A strolling garden linked to Meiji entrepreneur Iwasaki Yataro, with famous stones gathered from across Japan set around a large pond.", "zh-TW": "與明治實業家岩崎彌太郎有淵源的迴遊式庭園，大池塘周圍配置了從全國各地收集的名石。", "zh-CN": "与明治实业家岩崎弥太郎有渊源的回游式庭园，大池塘周围配置了从全国各地收集的名石。", "ko": "메이지 시대 실업가 이와사키 야타로와 인연이 있는 회유식 정원으로, 큰 연못 둘레에 전국에서 모은 명석이 배치되어 있다."} },
    { id: "hamarikyu", name: "浜離宮恩賜庭園", nameEn: "Hama-rikyu Gardens", cat: "自然・公園 / Park", lat: 35.66018, lng: 139.76382, near: "汐留", nearEn: "Shiodome", desc: "徳川将軍家の別邸だった潮入りの庭園。海水が出入りする池と、高層ビルを背にした松林の対比が魅力。", descEn: "A tidal garden that was once a villa of the Tokugawa shoguns, where a seawater pond meets pine groves backed by skyscrapers.", showMobile: false, names: {"ja": "浜離宮恩賜庭園", "en": "Hama-rikyu Gardens", "zh-TW": "濱離宮恩賜庭園", "zh-CN": "滨离宫恩赐庭园", "ko": "하마리큐 은사정원"}, descs: {"ja": "徳川将軍家の別邸だった潮入りの庭園。海水が出入りする池と、高層ビルを背にした松林の対比が魅力。", "en": "A tidal garden that was once a villa of the Tokugawa shoguns, where a seawater pond meets pine groves backed by skyscrapers.", "zh-TW": "曾是德川將軍家別邸的潮入庭園，海水進出的池塘與高樓為背景的松林形成迷人對比。", "zh-CN": "曾是德川将军家别邸的潮入庭园，海水进出的池塘与高楼为背景的松林形成迷人对比。", "ko": "도쿠가와 쇼군가의 별저였던 조수 정원. 바닷물이 드나드는 연못과 고층 빌딩을 배경으로 한 소나무 숲의 대비가 매력이다."} },
    { id: "zojoji", name: "増上寺", nameEn: "Zojo-ji Temple", cat: "歴史・文化 / Heritage", lat: 35.65728, lng: 139.74834, near: "芝公園", nearEn: "Shibakoen", desc: "徳川将軍家の菩提寺で、東京タワーを背に立つ大殿と、戦火を免れた重要文化財の三解脱門が見どころ。", descEn: "The family temple of the Tokugawa shoguns, known for its main hall backed by Tokyo Tower and the Sangedatsu-mon gate, an Important Cultural Property that survived the war.", showMobile: false, names: {"ja": "増上寺", "en": "Zojo-ji Temple", "zh-TW": "增上寺", "zh-CN": "增上寺", "ko": "조조지"}, descs: {"ja": "徳川将軍家の菩提寺で、東京タワーを背に立つ大殿と、戦火を免れた重要文化財の三解脱門が見どころ。", "en": "The family temple of the Tokugawa shoguns, known for its main hall backed by Tokyo Tower and the Sangedatsu-mon gate, an Important Cultural Property that survived the war.", "zh-TW": "德川將軍家的菩提寺，以東京鐵塔為背景的大殿，以及躲過戰火、被列為重要文化財的三解脫門是看點。", "zh-CN": "德川将军家的菩提寺，以东京铁塔为背景的大殿，以及躲过战火、被列为重要文化财的三解脱门是看点。", "ko": "도쿠가와 쇼군가의 보리사. 도쿄 타워를 배경으로 선 대전과 전화(전화)를 면한 중요문화재 산게다쓰몬이 볼거리."} },
    { id: "kanda_myojin", name: "神田明神", nameEn: "Kanda Myojin Shrine", cat: "歴史・自然 / Shrine", lat: 35.70194, lng: 139.76774, near: "御茶ノ水", nearEn: "Ochanomizu", desc: "約1300年の歴史を持つ江戸総鎮守。朱塗りの社殿と、2年に一度の神田祭で知られる。", descEn: "The guardian shrine of old Edo, with about 1,300 years of history, known for its vermilion halls and the Kanda Festival held every two years.", showMobile: false, names: {"ja": "神田明神", "en": "Kanda Myojin Shrine", "zh-TW": "神田明神", "zh-CN": "神田明神", "ko": "간다묘진"}, descs: {"ja": "約1300年の歴史を持つ江戸総鎮守。朱塗りの社殿と、2年に一度の神田祭で知られる。", "en": "The guardian shrine of old Edo, with about 1,300 years of history, known for its vermilion halls and the Kanda Festival held every two years.", "zh-TW": "擁有約1300年歷史的江戶總鎮守，以朱紅色社殿與每兩年一次的神田祭聞名。", "zh-CN": "拥有约1300年历史的江户总镇守，以朱红色社殿与每两年一次的神田祭闻名。", "ko": "약 1300년 역사를 지닌 에도의 총진수. 붉은 사당과 2년에 한 번 열리는 간다 마쓰리로 알려져 있다."} },
    { id: "nezu_jinja", name: "根津神社", nameEn: "Nezu Shrine", cat: "歴史・自然 / Shrine", lat: 35.71997, lng: 139.76066, near: "東大前", nearEn: "Todaimae", desc: "東京十社の一つで、権現造の社殿は重要文化財。4月中旬〜5月上旬のつつじまつりと千本鳥居で知られる。", descEn: "One of the Tokyo Ten Shrines, with gongen-style halls designated Important Cultural Properties, famous for its azalea festival from mid-April to early May and its row of torii gates.", showMobile: false, names: {"ja": "根津神社", "en": "Nezu Shrine", "zh-TW": "根津神社", "zh-CN": "根津神社", "ko": "네즈 신사"}, descs: {"ja": "東京十社の一つで、権現造の社殿は重要文化財。4月中旬〜5月上旬のつつじまつりと千本鳥居で知られる。", "en": "One of the Tokyo Ten Shrines, with gongen-style halls designated Important Cultural Properties, famous for its azalea festival from mid-April to early May and its row of torii gates.", "zh-TW": "東京十社之一，權現造社殿為重要文化財，以4月中旬至5月上旬的杜鵑花祭與千本鳥居聞名。", "zh-CN": "东京十社之一，权现造社殿为重要文化财，以4月中旬至5月上旬的杜鹃花节与千本鸟居闻名。", "ko": "도쿄 십사의 하나로, 곤겐즈쿠리 사당은 중요문화재. 4월 중순~5월 초의 철쭉 축제와 센본 도리이로 유명하다."} },
    { id: "nihonbashi", name: "日本橋", nameEn: "Nihonbashi", cat: "歴史・拠点 / Historic Hub", lat: 35.68407, lng: 139.7745, near: "日本橋", nearEn: "Nihombashi", desc: "江戸時代に五街道の起点となった日本橋と、老舗百貨店や銀行が並ぶ歴史ある商業地区。", descEn: "The historic bridge that marked the starting point of the five highways in the Edo period, in a long-established commercial district of department stores and banks.", showMobile: false, names: {"ja": "日本橋", "en": "Nihonbashi", "zh-TW": "日本橋", "zh-CN": "日本桥", "ko": "니혼바시"}, descs: {"ja": "江戸時代に五街道の起点となった日本橋と、老舗百貨店や銀行が並ぶ歴史ある商業地区。", "en": "The historic bridge that marked the starting point of the five highways in the Edo period, in a long-established commercial district of department stores and banks.", "zh-TW": "江戶時代五街道起點的日本橋，以及老字號百貨公司與銀行林立的歷史商業區。", "zh-CN": "江户时代五街道起点的日本桥，以及老字号百货公司与银行林立的历史商业区。", "ko": "에도 시대에 오카이도의 기점이 된 니혼바시 다리와, 노포 백화점과 은행이 늘어선 역사 깊은 상업 지구."} },
    { id: "sugamo_jizo", name: "巣鴨地蔵通り商店街", nameEn: "Sugamo Jizo-dori Shopping Street", cat: "シティ / City Hub", lat: 35.737, lng: 139.734, near: "巣鴨", nearEn: "Sugamo", desc: "とげぬき地蔵尊（高岩寺）へ続く約800mの商店街。「おばあちゃんの原宿」と呼ばれ、縁日は毎月4日・14日・24日。", descEn: "An 800 m shopping street leading to Togenuki Jizo (Kogan-ji), nicknamed “Harajuku for grandmas,” with fair days on the 4th, 14th and 24th of each month.", showMobile: false, names: {"ja": "巣鴨地蔵通り商店街", "en": "Sugamo Jizo-dori Shopping Street", "zh-TW": "巢鴨地藏通商店街", "zh-CN": "巢鸭地藏通商店街", "ko": "스가모 지조도리 상점가"}, descs: {"ja": "とげぬき地蔵尊（高岩寺）へ続く約800mの商店街。「おばあちゃんの原宿」と呼ばれ、縁日は毎月4日・14日・24日。", "en": "An 800 m shopping street leading to Togenuki Jizo (Kogan-ji), nicknamed “Harajuku for grandmas,” with fair days on the 4th, 14th and 24th of each month.", "zh-TW": "通往拔刺地藏尊（高岩寺）約800m的商店街，被稱為「老太太的原宿」，每月4日、14日、24日有廟會。", "zh-CN": "通往拔刺地藏尊（高岩寺）约800米的商店街，被称为“老奶奶的原宿”，每月4日、14日、24日有庙会。", "ko": "도게누키 지조(고간지)로 이어지는 약 800m의 상점가. '할머니들의 하라주쿠'라 불리며, 매달 4일·14일·24일에 연일(연일)이 열린다."} },
    { id: "daikanyama", name: "代官山", nameEn: "Daikanyama", cat: "シティ / City Hub", lat: 35.64926, lng: 139.69983, near: "代官山", nearEn: "Daikan-yama", desc: "低層の建物と緑の並木が続く落ち着いた街。代官山T-SITEやヒルサイドテラスなど、書店・カフェ・セレクトショップが集まる。", descEn: "A relaxed, low-rise neighborhood of leafy streets, home to Daikanyama T-Site, Hillside Terrace, bookshops, cafés and select shops.", showMobile: false, names: {"ja": "代官山", "en": "Daikanyama", "zh-TW": "代官山", "zh-CN": "代官山", "ko": "다이칸야마"}, descs: {"ja": "低層の建物と緑の並木が続く落ち着いた街。代官山T-SITEやヒルサイドテラスなど、書店・カフェ・セレクトショップが集まる。", "en": "A relaxed, low-rise neighborhood of leafy streets, home to Daikanyama T-Site, Hillside Terrace, bookshops, cafés and select shops.", "zh-TW": "低樓層建築與綠蔭行道樹相連的悠閒街區，聚集了代官山T-SITE、Hillside Terrace，以及書店、咖啡店與選物店。", "zh-CN": "低层建筑与绿荫行道树相连的悠闲街区，聚集了代官山T-SITE、Hillside Terrace，以及书店、咖啡店与买手店。", "ko": "저층 건물과 가로수가 이어지는 차분한 거리. 다이칸야마 T-SITE와 힐사이드 테라스 등 서점, 카페, 셀렉트 숍이 모여 있다."} },
    { id: "kawagoe_kurazukuri", name: "川越 蔵造りの町並み", nameEn: "Kawagoe Kurazukuri Street (Little Edo)", cat: "歴史・文化 / Heritage", lat: 35.92348, lng: 139.48334, near: "本川越", nearEn: "Hon-Kawagoe", desc: "「小江戸」と呼ばれる川越の一番街。黒漆喰の重厚な蔵造りの商家が並び、シンボルの時の鐘が立つ。", descEn: "Ichibangai Street in Kawagoe, nicknamed “Little Edo,” lined with heavy black-plastered kurazukuri merchant houses and marked by the symbolic Toki no Kane bell tower.", showMobile: false, names: {"ja": "川越 蔵造りの町並み", "en": "Kawagoe Kurazukuri Street (Little Edo)", "zh-TW": "川越小江戶 藏造老街", "zh-CN": "川越小江户 藏造老街", "ko": "가와고에 구라즈쿠리 거리"}, descs: {"ja": "「小江戸」と呼ばれる川越の一番街。黒漆喰の重厚な蔵造りの商家が並び、シンボルの時の鐘が立つ。", "en": "Ichibangai Street in Kawagoe, nicknamed “Little Edo,” lined with heavy black-plastered kurazukuri merchant houses and marked by the symbolic Toki no Kane bell tower.", "zh-TW": "被稱為「小江戶」的川越一番街，黑色灰泥的厚重藏造商家並列，街上聳立著象徵地標「時之鐘」。", "zh-CN": "被称为“小江户”的川越一番街，黑色灰泥的厚重藏造商家并列，街上耸立着象征地标“时之钟”。", "ko": "'작은 에도'라 불리는 가와고에 이치방가이 거리. 검은 회벽의 묵직한 구라즈쿠리 상가가 늘어서 있고, 상징인 도키노카네 종이 서 있다."} },
    { id: "kamakura_daibutsu", name: "鎌倉大仏（高徳院）", nameEn: "Great Buddha of Kamakura (Kotoku-in)", cat: "歴史・文化 / Heritage", lat: 35.3165, lng: 139.53573, near: "長谷", nearEn: "Hase", desc: "高徳院にある高さ約11mの青銅の阿弥陀如来坐像。かつては大仏殿に覆われていたが、今は露座となっている。", descEn: "A bronze seated Amida Buddha about 11 m tall at Kotoku-in. It once stood inside a great hall but is now outdoors.", showMobile: false, names: {"ja": "鎌倉大仏（高徳院）", "en": "Great Buddha of Kamakura (Kotoku-in)", "zh-TW": "鎌倉大佛（高德院）", "zh-CN": "镰仓大佛（高德院）", "ko": "가마쿠라 대불(고토쿠인)"}, descs: {"ja": "高徳院にある高さ約11mの青銅の阿弥陀如来坐像。かつては大仏殿に覆われていたが、今は露座となっている。", "en": "A bronze seated Amida Buddha about 11 m tall at Kotoku-in. It once stood inside a great hall but is now outdoors.", "zh-TW": "位於高德院、高約11m的青銅阿彌陀如來坐像；過去曾有大佛殿覆蓋，如今露天而坐。", "zh-CN": "位于高德院、高约11米的青铜阿弥陀如来坐像；过去曾有大佛殿覆盖，如今露天而坐。", "ko": "고토쿠인에 있는 높이 약 11m의 청동 아미타여래 좌상. 과거에는 대불전에 덮여 있었으나 지금은 야외에 앉아 있다."} },
    { id: "hase_dera", name: "鎌倉 長谷寺", nameEn: "Hase-dera Temple (Kamakura)", cat: "歴史・文化 / Heritage", lat: 35.31227, lng: 139.53331, near: "長谷", nearEn: "Hase", desc: "木造十一面観音像で知られる長谷の寺。斜面の境内から由比ヶ浜と相模湾を見渡せる。", descEn: "A temple in Hase known for its wooden eleven-headed Kannon, with hillside grounds overlooking Yuigahama beach and Sagami Bay.", showMobile: false, names: {"ja": "鎌倉 長谷寺", "en": "Hase-dera Temple (Kamakura)", "zh-TW": "鎌倉長谷寺", "zh-CN": "镰仓长谷寺", "ko": "가마쿠라 하세데라"}, descs: {"ja": "木造十一面観音像で知られる長谷の寺。斜面の境内から由比ヶ浜と相模湾を見渡せる。", "en": "A temple in Hase known for its wooden eleven-headed Kannon, with hillside grounds overlooking Yuigahama beach and Sagami Bay.", "zh-TW": "以木造十一面觀音像聞名的長谷寺院，從山坡上的境內可眺望由比濱與相模灣。", "zh-CN": "以木制十一面观音像闻名的长谷寺院，从山坡上的境内可眺望由比滨与相模湾。", "ko": "목조 십일면관음상으로 알려진 하세의 절. 비탈의 경내에서 유이가하마와 사가미만을 내려다볼 수 있다."} },
    { id: "tsurugaoka_hachimangu", name: "鶴岡八幡宮", nameEn: "Tsurugaoka Hachimangu", cat: "歴史・自然 / Shrine", lat: 35.32518, lng: 139.55618, near: "鎌倉", nearEn: "Kamakura", desc: "鎌倉のシンボル的な神社。鎌倉駅から続く参道・段葛の先に、石段の上の本宮が立つ。", descEn: "Kamakura's landmark shrine, with its main hall standing above stone steps at the end of the Dankazura approach from Kamakura Station.", showMobile: false, names: {"ja": "鶴岡八幡宮", "en": "Tsurugaoka Hachimangu", "zh-TW": "鶴岡八幡宮", "zh-CN": "鹤冈八幡宫", "ko": "쓰루가오카 하치만구"}, descs: {"ja": "鎌倉のシンボル的な神社。鎌倉駅から続く参道・段葛の先に、石段の上の本宮が立つ。", "en": "Kamakura's landmark shrine, with its main hall standing above stone steps at the end of the Dankazura approach from Kamakura Station.", "zh-TW": "鎌倉的象徵神社，從鎌倉站延伸的參道「段葛」盡頭，本宮矗立在石階之上。", "zh-CN": "镰仓的象征神社，从镰仓站延伸的参道“段葛”尽头，本宫矗立在石阶之上。", "ko": "가마쿠라의 상징적인 신사. 가마쿠라역에서 이어지는 참배길 단카즈라 끝에 돌계단 위의 본궁이 서 있다."} },
    { id: "enoshima", name: "江の島", nameEn: "Enoshima", cat: "ベイエリア / Bay Area", lat: 35.29976, lng: 139.47848, near: "片瀬江ノ島", nearEn: "Katase-Enoshima", desc: "相模湾に浮かぶ小さな島。参道の土産店、江島神社、展望灯台シーキャンドル、岩屋洞窟がある。", descEn: "A small island in Sagami Bay with souvenir shops along the approach, Enoshima Shrine, the Sea Candle observation lighthouse and the Iwaya Caves.", showMobile: false, names: {"ja": "江の島", "en": "Enoshima", "zh-TW": "江之島", "zh-CN": "江之岛", "ko": "에노시마"}, descs: {"ja": "相模湾に浮かぶ小さな島。参道の土産店、江島神社、展望灯台シーキャンドル、岩屋洞窟がある。", "en": "A small island in Sagami Bay with souvenir shops along the approach, Enoshima Shrine, the Sea Candle observation lighthouse and the Iwaya Caves.", "zh-TW": "位於相模灣的小島，有參道上的土產店、江島神社、展望燈塔Sea Candle與岩屋洞窟。", "zh-CN": "位于相模湾的小岛，有参道上的特产店、江岛神社、展望灯塔Sea Candle与岩屋洞窟。", "ko": "사가미만에 떠 있는 작은 섬. 참배길의 기념품 가게, 에노시마 신사, 전망 등대 시 캔들, 이와야 동굴이 있다."} },
    { id: "yokohama_akarenga", name: "横浜赤レンガ倉庫", nameEn: "Yokohama Red Brick Warehouse", cat: "ベイエリア / Bay Area", lat: 35.4524, lng: 139.64292, near: "日本大通り", nearEn: "Nihon-Odori", desc: "明治・大正期の赤レンガ造りの保税倉庫を活用した、ショップ、レストラン、イベントスペースの複合施設。", descEn: "Former bonded warehouses of red brick from the Meiji and Taisho eras, now a complex of shops, restaurants and event spaces.", showMobile: false, names: {"ja": "横浜赤レンガ倉庫", "en": "Yokohama Red Brick Warehouse", "zh-TW": "橫濱紅磚倉庫", "zh-CN": "横滨红砖仓库", "ko": "요코하마 아카렌가 창고"}, descs: {"ja": "明治・大正期の赤レンガ造りの保税倉庫を活用した、ショップ、レストラン、イベントスペースの複合施設。", "en": "Former bonded warehouses of red brick from the Meiji and Taisho eras, now a complex of shops, restaurants and event spaces.", "zh-TW": "活用明治、大正時期紅磚保稅倉庫的複合設施，內有商店、餐廳與活動空間。", "zh-CN": "活用明治、大正时期红砖保税仓库的复合设施，内有商店、餐厅与活动空间。", "ko": "메이지·다이쇼 시대의 붉은 벽돌 보세 창고를 활용한 숍, 레스토랑, 이벤트 공간의 복합 시설."} },
    { id: "yokohama_chinatown", name: "横浜中華街", nameEn: "Yokohama Chinatown", cat: "シティ / City Hub", lat: 35.44308, lng: 139.6441, near: "日本大通り", nearEn: "Nihon-Odori", desc: "日本最大級の中華街。色鮮やかな牌楼（門）と、中華料理店や食べ歩きグルメの店が軒を連ねる。", descEn: "One of Japan's largest Chinatowns, with colorful paifang gates and rows of Chinese restaurants and street-food stalls.", showMobile: false, names: {"ja": "横浜中華街", "en": "Yokohama Chinatown", "zh-TW": "橫濱中華街", "zh-CN": "横滨中华街", "ko": "요코하마 차이나타운"}, descs: {"ja": "日本最大級の中華街。色鮮やかな牌楼（門）と、中華料理店や食べ歩きグルメの店が軒を連ねる。", "en": "One of Japan's largest Chinatowns, with colorful paifang gates and rows of Chinese restaurants and street-food stalls.", "zh-TW": "日本最大級的中華街，色彩鮮豔的牌樓與中華料理店、邊走邊吃的美食店林立。", "zh-CN": "日本最大级别的中华街，色彩鲜艳的牌楼与中华料理店、边走边吃的美食店林立。", "ko": "일본 최대급의 차이나타운. 화려한 패루(문)와 중화요리점, 길거리 음식점이 늘어서 있다."} },
    { id: "minatomirai", name: "横浜みなとみらい", nameEn: "Yokohama Minato Mirai", cat: "ベイエリア / Bay Area", lat: 35.45539, lng: 139.63677, near: "みなとみらい", nearEn: "Minatomirai", desc: "観覧車コスモクロック21、横浜ランドマークタワー、帆船日本丸などが集まる横浜のウォーターフロント。", descEn: "Yokohama's waterfront, home to the Cosmo Clock 21 Ferris wheel, Yokohama Landmark Tower and the sailing ship Nippon Maru.", showMobile: false, names: {"ja": "横浜みなとみらい", "en": "Yokohama Minato Mirai", "zh-TW": "橫濱港未來", "zh-CN": "横滨港未来", "ko": "요코하마 미나토미라이"}, descs: {"ja": "観覧車コスモクロック21、横浜ランドマークタワー、帆船日本丸などが集まる横浜のウォーターフロント。", "en": "Yokohama's waterfront, home to the Cosmo Clock 21 Ferris wheel, Yokohama Landmark Tower and the sailing ship Nippon Maru.", "zh-TW": "聚集了摩天輪Cosmo Clock 21、橫濱地標塔、帆船日本丸等的橫濱海濱區。", "zh-CN": "聚集了摩天轮Cosmo Clock 21、横滨地标塔、帆船日本丸等的横滨海滨区。", "ko": "관람차 코스모 클록 21, 요코하마 랜드마크 타워, 범선 닛폰마루 등이 모인 요코하마의 워터프런트."} },
    { id: "nikko_toshogu", name: "日光東照宮", nameEn: "Nikko Toshogu", cat: "歴史・自然 / Shrine", lat: 36.75764, lng: 139.59911, near: "東武日光", nearEn: "Tobu-nikko", desc: "徳川家康をまつる神社。極彩色の彫刻で飾られた陽明門や「見ざる・言わざる・聞かざる」の三猿で知られ、世界遺産「日光の社寺」の一部。", descEn: "The shrine dedicated to Tokugawa Ieyasu, famous for the richly carved Yomeimon gate and the Three Wise Monkeys, and part of the World Heritage “Shrines and Temples of Nikko.”", showMobile: false, names: {"ja": "日光東照宮", "en": "Nikko Toshogu", "zh-TW": "日光東照宮", "zh-CN": "日光东照宫", "ko": "닛코 도쇼구"}, descs: {"ja": "徳川家康をまつる神社。極彩色の彫刻で飾られた陽明門や「見ざる・言わざる・聞かざる」の三猿で知られ、世界遺産「日光の社寺」の一部。", "en": "The shrine dedicated to Tokugawa Ieyasu, famous for the richly carved Yomeimon gate and the Three Wise Monkeys, and part of the World Heritage “Shrines and Temples of Nikko.”", "zh-TW": "祭祀德川家康的神社，以彩繪雕刻裝飾的陽明門與「非禮勿視、非禮勿言、非禮勿聽」三猿聞名，是世界遺產「日光的社寺」的一部分。", "zh-CN": "祭祀德川家康的神社，以彩绘雕刻装饰的阳明门与“非礼勿视、非礼勿言、非礼勿听”三猿闻名，是世界遗产“日光的社寺”的一部分。", "ko": "도쿠가와 이에야스를 모신 신사. 화려한 조각으로 장식된 요메이몬과 '보지 않고 말하지 않고 듣지 않는' 삼원으로 유명하며, 세계유산 '닛코의 신사와 사원'의 일부."} },
    { id: "hakone_jinja", name: "箱根神社", nameEn: "Hakone Shrine", cat: "歴史・自然 / Shrine", lat: 35.20397, lng: 139.02558, near: "小涌谷", nearEn: "Kowakidani", desc: "芦ノ湖畔、杉並木の参道の先にある古社。湖に立つ平和の鳥居と、九頭龍神社で知られる。", descEn: "An ancient shrine on the shore of Lake Ashi at the end of a cedar-lined approach, known for the Peace Torii standing in the lake and for Kuzuryu Shrine.", showMobile: false, names: {"ja": "箱根神社", "en": "Hakone Shrine", "zh-TW": "箱根神社", "zh-CN": "箱根神社", "ko": "하코네 신사"}, descs: {"ja": "芦ノ湖畔、杉並木の参道の先にある古社。湖に立つ平和の鳥居と、九頭龍神社で知られる。", "en": "An ancient shrine on the shore of Lake Ashi at the end of a cedar-lined approach, known for the Peace Torii standing in the lake and for Kuzuryu Shrine.", "zh-TW": "位於蘆之湖畔、杉木參道盡頭的古老神社，以立於湖中的和平鳥居與九頭龍神社聞名。", "zh-CN": "位于芦之湖畔、杉木参道尽头的古老神社，以立于湖中的和平鸟居与九头龙神社闻名。", "ko": "아시노코 호숫가, 삼나무 참배길 끝에 있는 오래된 신사. 호수에 선 평화의 도리이와 구즈류 신사로 알려져 있다."} },
    { id: "owakudani", name: "大涌谷", nameEn: "Owakudani", cat: "自然・公園 / Park", lat: 35.24192, lng: 139.02067, near: "強羅", nearEn: "Gora", desc: "箱根火山の噴気地帯。白い噴煙が上がる荒々しい谷と、名物の黒たまごで知られる。", descEn: "A volcanic steam zone of Hakone volcano, known for its rugged valley of white fumaroles and its famous black eggs.", showMobile: false, names: {"ja": "大涌谷", "en": "Owakudani", "zh-TW": "大涌谷", "zh-CN": "大涌谷", "ko": "오와쿠다니"}, descs: {"ja": "箱根火山の噴気地帯。白い噴煙が上がる荒々しい谷と、名物の黒たまごで知られる。", "en": "A volcanic steam zone of Hakone volcano, known for its rugged valley of white fumaroles and its famous black eggs.", "zh-TW": "箱根火山的噴氣地帶，以冒出白色噴煙的荒涼山谷與名物黑雞蛋聞名。", "zh-CN": "箱根火山的喷气地带，以冒出白色喷烟的荒凉山谷与名物黑鸡蛋闻名。", "ko": "하코네 화산의 분기 지대. 흰 분연이 오르는 거친 계곡과 명물 검은 달걀로 알려져 있다."} },
    { id: "naritasan", name: "成田山新勝寺", nameEn: "Naritasan Shinshoji Temple", cat: "歴史・文化 / Heritage", lat: 35.78633, lng: 140.31722, near: "成田", nearEn: "Narita", desc: "940年創建と伝わる真言宗智山派の大本山。駅から続く表参道にはうなぎ店や土産店が並ぶ。", descEn: "Head temple of the Chisan branch of Shingon Buddhism, said to have been founded in 940, reached by an approach lined with eel restaurants and souvenir shops.", showMobile: false, names: {"ja": "成田山新勝寺", "en": "Naritasan Shinshoji Temple", "zh-TW": "成田山新勝寺", "zh-CN": "成田山新胜寺", "ko": "나리타산 신쇼지"}, descs: {"ja": "940年創建と伝わる真言宗智山派の大本山。駅から続く表参道にはうなぎ店や土産店が並ぶ。", "en": "Head temple of the Chisan branch of Shingon Buddhism, said to have been founded in 940, reached by an approach lined with eel restaurants and souvenir shops.", "zh-TW": "相傳創建於940年的真言宗智山派大本山，從車站延伸的表參道兩旁有鰻魚店與土產店。", "zh-CN": "相传创建于940年的真言宗智山派大本山，从车站延伸的表参道两旁有鳗鱼店与特产店。", "ko": "940년 창건으로 전해지는 진언종 지산파의 대본산. 역에서 이어지는 오모테산도에 장어집과 기념품 가게가 늘어서 있다."} },
    { id: "yoyogi_park", name: "代々木公園", nameEn: "Yoyogi Park", cat: "自然・公園 / Park", lat: 35.67198, lng: 139.69769, near: "原宿", nearEn: "Harajuku", desc: "原宿・渋谷に隣接する都立公園。広い芝生と森があり、週末はイベントやストリートパフォーマンスでにぎわう。", descEn: "A metropolitan park next to Harajuku and Shibuya, with broad lawns and woods, lively with events and street performances on weekends.", showMobile: false, names: {"ja": "代々木公園", "en": "Yoyogi Park", "zh-TW": "代代木公園", "zh-CN": "代代木公园", "ko": "요요기 공원"}, descs: {"ja": "原宿・渋谷に隣接する都立公園。広い芝生と森があり、週末はイベントやストリートパフォーマンスでにぎわう。", "en": "A metropolitan park next to Harajuku and Shibuya, with broad lawns and woods, lively with events and street performances on weekends.", "zh-TW": "鄰近原宿、澀谷的都立公園，有寬闊草坪與森林，週末有各種活動與街頭表演，十分熱鬧。", "zh-CN": "邻近原宿、涩谷的都立公园，有宽阔草坪与森林，周末有各种活动与街头表演，十分热闹。", "ko": "하라주쿠·시부야에 인접한 도립 공원. 넓은 잔디밭과 숲이 있고, 주말에는 이벤트와 거리 공연으로 붐빈다."} },
    { id: "outlet_kisarazu", name: "三井アウトレットパーク 木更津", nameEn: "Mitsui Outlet Park Kisarazu", cat: "アウトレット / Outlet", lat: 35.43528, lng: 139.935, near: "袖ケ浦", nearEn: "Sodegaura", desc: "東京湾アクアライン近く、約300店舗以上が集まる日本最大級のリゾート型アウトレットモール。", descEn: "One of Japan's largest resort-style outlet malls near the Tokyo Bay Aqua-Line with over 300 stores.", showMobile: true, names: {"ja":"三井アウトレットパーク 木更津","en":"Mitsui Outlet Park Kisarazu","zh-TW":"三井暢貨園區 木更津","zh-CN":"三井奥特莱斯购物城 木更津","ko":"미쓰이 아울렛 파크 기사라즈"}, descs: {"ja":"東京湾アクアライン近く、約300店舗以上が集まる日本最大級のリゾート型アウトレットモール。","en":"One of Japan's largest resort-style outlet malls near the Tokyo Bay Aqua-Line with over 300 stores.","zh-TW":"鄰近東京灣跨海公路，匯集超過 300 間店舖的日本最大規模度假型暢貨中心。","zh-CN":"邻近东京湾跨海公路，汇聚超过 300 家店铺的日本最大规模度假型奥特莱斯。","ko":"도쿄만 아쿠아라인 인근에 300여 개 매장이 모인 일본 최대급 리조트형 아울렛 몰."} },
    { id: "outlet_makuhari", name: "三井アウトレットパーク 幕張", nameEn: "Mitsui Outlet Park Makuhari", cat: "アウトレット / Outlet", lat: 35.64689, lng: 140.04108, near: "海浜幕張", nearEn: "Kaihin-Makuhari", desc: "海浜幕張駅南口からすぐの駅前型アウトレット。幕張メッセや東京駅方面からの立ち寄りに便利。", descEn: "Station-front outlet mall right outside Kaihin-Makuhari Station South Exit, ideal for a quick stop from Tokyo.", showMobile: false, names: {"ja":"三井アウトレットパーク 幕張","en":"Mitsui Outlet Park Makuhari","zh-TW":"三井暢貨園區 幕張","zh-CN":"三井奥特莱斯购物城 幕张","ko":"미쓰이 아울렛 파크 마쿠하리"}, descs: {"ja":"海浜幕張駅南口からすぐの駅前型アウトレット。幕張メッセや東京駅方面からの立ち寄りに便利。","en":"Station-front outlet mall right outside Kaihin-Makuhari Station South Exit, ideal for a quick stop from Tokyo.","zh-TW":"位於海濱幕張站南口正前方的車站型暢貨中心，從東京市區或幕張展覽館順遊都相當方便。","zh-CN":"位于海滨幕张站南口正前方的车站型奥特莱斯，从东京市区或幕张展览馆顺游都很方便。","ko":"가이힌마쿠하리역 남쪽 출구 바로 앞의 역세권 아울렛. 도쿄 도심이나 마쿠하리 멧세에서 들르기 좋다."} },
    { id: "outlet_shisui", name: "酒々井プレミアム・アウトレット", nameEn: "Shisui Premium Outlets", cat: "アウトレット / Outlet", lat: 35.71192, lng: 140.29269, near: "酒々井", nearEn: "Shisui", desc: "成田空港から車で約15分のアメリカン・アールデコ調アウトレット。約220店舗が並ぶ。", descEn: "American Art Deco-style outlet mall with ~220 stores, just 15 minutes from Narita Airport.", showMobile: false, names: {"ja":"酒々井プレミアム・アウトレット","en":"Shisui Premium Outlets","zh-TW":"酒酒井暢貨中心","zh-CN":"酒酒井奥特莱斯","ko":"시스이 프리미엄 아울렛"}, descs: {"ja":"成田空港から車で約15分のアメリカン・アールデコ調アウトレット。約220店舗が並ぶ。","en":"American Art Deco-style outlet mall with ~220 stores, just 15 minutes from Narita Airport.","zh-TW":"距離成田機場約15分鐘車程的美式裝飾藝術風格暢貨中心，匯集約220間品牌店舖。","zh-CN":"距离成田机场约15分钟车程的美式装饰艺术风格奥特莱斯，汇聚约220家品牌店铺。","ko":"나리타 공항에서 차로 약 15분 거리의 아메리칸 아르데코풍 아울렛. 약 220개 매장이 모여 있다."} },
    { id: "outlet_iruma", name: "三井アウトレットパーク 入間", nameEn: "Mitsui Outlet Park Iruma", cat: "アウトレット / Outlet", lat: 35.81022, lng: 139.38053, near: "入間市", nearEn: "Irumashi", desc: "埼玉県入間市にある約200店舗の大型アウトレット。西武池袋線沿線や川越・秩父方面との組み合わせに人気。", descEn: "Large 200-store outlet mall in Iruma, Saitama, easy to pair with Kawagoe or Chichibu along the Seibu line.", showMobile: false, names: {"ja":"三井アウトレットパーク 入間","en":"Mitsui Outlet Park Iruma","zh-TW":"三井暢貨園區 入間","zh-CN":"三井奥特莱斯购物城 入间","ko":"미쓰이 아울렛 파크 이루마"}, descs: {"ja":"埼玉県入間市にある約200店舗の大型アウトレット。西武池袋線沿線や川越・秩父方面との組み合わせに人気。","en":"Large 200-store outlet mall in Iruma, Saitama, easy to pair with Kawagoe or Chichibu along the Seibu line.","zh-TW":"位於埼玉縣入間市、擁有約200間店舖的大型暢貨園區，適合搭配川越或飯能一日遊。","zh-CN":"位于埼玉县入间市、拥有约200家店铺的大型奥特莱斯，适合搭配川越或饭能一日游。","ko":"사이타마현 이루마시에 위치한 약 200개 매장 규모의 대형 아울렛. 가와고에·한노 여행과 묶기 좋다."} },
    { id: "outlet_yokohama_bayside", name: "三井アウトレットパーク 横浜ベイサイド", nameEn: "Mitsui Outlet Park Yokohama Bayside", cat: "アウトレット / Outlet", lat: 35.3795, lng: 139.64639, near: "鳥浜", nearEn: "Torihama", desc: "アジア最大級のマリーナを望む海辺のアウトレット。シーサイドライン鳥浜駅から徒歩約5分。", descEn: "Waterfront outlet mall overlooking one of Asia's largest marinas, a 5-min walk from Torihama Station.", showMobile: false, names: {"ja":"三井アウトレットパーク 横浜ベイサイド","en":"Mitsui Outlet Park Yokohama Bayside","zh-TW":"三井暢貨園區 橫濱港灣","zh-CN":"三井奥特莱斯购物城 横滨港湾","ko":"미쓰이 아울렛 파크 요코하마 베이사이드"}, descs: {"ja":"アジア最大級のマリーナを望む海辺のアウトレット。シーサイドライン鳥浜駅から徒歩約5分。","en":"Waterfront outlet mall overlooking one of Asia's largest marinas, a 5-min walk from Torihama Station.","zh-TW":"面朝亞洲最大級遊艇碼頭的海景暢貨中心，從橫濱海岸線鳥濱站步行約5分鐘即達。","zh-CN":"面朝亚洲最大级游艇码头的海景奥特莱斯，从横滨海岸线鸟滨站步行约5分钟即达。","ko":"아시아 최대급 마리나를 바라보는 해변 아울렛. 시사이드라인 도리하마역에서 도보 약 5분 거리."} },
    { id: "outlet_tama_minamiosawa", name: "三井アウトレットパーク 多摩南大沢", nameEn: "Mitsui Outlet Park Tama Minami-Osawa", cat: "アウトレット / Outlet", lat: 35.615, lng: 139.37822, near: "南大沢", nearEn: "Minami-Osawa", desc: "南仏プロヴァンス風の街並みが特徴の駅前アウトレット。京王相模原線・南大沢駅から徒歩約2分。", descEn: "Provence-themed station-front outlet mall in Hachioji, just a 2-min walk from Minami-Osawa Station.", showMobile: false, names: {"ja":"三井アウトレットパーク 多摩南大沢","en":"Mitsui Outlet Park Tama Minami-Osawa","zh-TW":"三井暢貨園區 多摩南大澤","zh-CN":"三井奥特莱斯购物城 多摩南大泽","ko":"미쓰이 아울렛 파크 다마 미나미오사와"}, descs: {"ja":"南仏プロヴァンス風の街並みが特徴の駅前アウトレット。京王相模原線・南大沢駅から徒歩約2分。","en":"Provence-themed station-front outlet mall in Hachioji, just a 2-min walk from Minami-Osawa Station.","zh-TW":"位於東京八王子、以南法普羅旺斯街景為主題的車站型暢貨園區，南大澤站步行約2分鐘。","zh-CN":"位于东京八王子、以南法普罗旺斯街景为主题的车站型奥特莱斯，南大泽站步行约2分钟。","ko":"남프랑스 프로방스풍 거리로 꾸며진 도쿄 하치오지의 역세권 아울렛. 미나미오사와역에서 도보 약 2분."} },
    { id: "outlet_fukaya_hanazono", name: "ふかや花園プレミアム・アウトレット", nameEn: "Fukaya-Hanazono Premium Outlets", cat: "アウトレット / Outlet", lat: 36.13306, lng: 139.24875, near: "ふかや花園", nearEn: "Fukaya-Hanazono", desc: "2022年開業の新しいアウトレットモール。秩父鉄道ふかや花園駅から徒歩約3分、地元グルメやアートも充実。", descEn: "Modern outlet mall opened in 2022, a 3-min walk from Fukaya-Hanazono Station with local dining and art.", showMobile: false, names: {"ja":"ふかや花園プレミアム・アウトレット","en":"Fukaya-Hanazono Premium Outlets","zh-TW":"深谷花園暢貨中心","zh-CN":"深谷花园奥特莱斯","ko":"후카야 하나조노 프리미엄 아울렛"}, descs: {"ja":"2022年開業の新しいアウトレットモール。秩父鉄道ふかや花園駅から徒歩約3分、地元グルメやアートも充実。","en":"Modern outlet mall opened in 2022, a 3-min walk from Fukaya-Hanazono Station with local dining and art.","zh-TW":"2022年開幕的新世代暢貨中心，秩父鐵道深谷花園站步行約3分鐘，結合埼玉在地美食與親子設施。","zh-CN":"2022年开业的新世代奥特莱斯，秩父铁道深谷花园站步行约3分钟，结合埼玉在地美食与亲子设施。","ko":"2022년 개장한 최신 아울렛 몰. 지치부 철도 후카야 하나조노역에서 도보 약 3분 거리로 지역 먹거리와 예술 공간이 풍부하다."} },
    { id: "outlet_sano", name: "佐野プレミアム・アウトレット", nameEn: "Sano Premium Outlets", cat: "アウトレット / Outlet", lat: 36.29303, lng: 139.60487, near: "佐野", nearEn: "Sano", desc: "アメリカ東海岸の街並みを再現した栃木県佐野市の大型アウトレット。約180店舗が集結。", descEn: "US East Coast-inspired outlet mall in Sano, Tochigi with ~180 stores, close to Ashikaga Flower Park.", showMobile: false, names: {"ja":"佐野プレミアム・アウトレット","en":"Sano Premium Outlets","zh-TW":"佐野暢貨中心","zh-CN":"佐野奥特莱斯","ko":"사노 프리미엄 아울렛"}, descs: {"ja":"アメリカ東海岸の街並みを再現した栃木県佐野市の大型アウトレット。約180店舗が集結。","en":"US East Coast-inspired outlet mall in Sano, Tochigi with ~180 stores, close to Ashikaga Flower Park.","zh-TW":"重現美國東岸街景的栃木縣大型暢貨中心，約有180間店舖，可順遊足利花卉公園。","zh-CN":"重现美国东岸街景的栃木县大型奥特莱斯，约有180家店铺，可顺游足利花卉公园。","ko":"미국 동부 해안 거리를 재현한 도치기현 사노시의 대형 아울렛. 약 180개 매장이 입점해 있다."} },
    { id: "outlet_gotemba", name: "御殿場プレミアム・アウトレット", nameEn: "Gotemba Premium Outlets", cat: "アウトレット / Outlet", lat: 35.30833, lng: 138.96389, near: "御殿場", nearEn: "Gotemba", desc: "雄大な富士山を望む日本最大級のアウトレットモール。約290店舗に加え日帰り温泉やホテルも併設。", descEn: "Japan's flagship outlet mall with dramatic Mt. Fuji views, ~290 stores, an onsen bathhouse and hotel.", showMobile: true, names: {"ja":"御殿場プレミアム・アウトレット","en":"Gotemba Premium Outlets","zh-TW":"御殿場暢貨中心","zh-CN":"御殿场奥特莱斯","ko":"고텐바 프리미엄 아울렛"}, descs: {"ja":"雄大な富士山を望む日本最大級のアウトレットモール。約290店舗に加え日帰り温泉やホテルも併設。","en":"Japan's flagship outlet mall with dramatic Mt. Fuji views, ~290 stores, an onsen bathhouse and hotel.","zh-TW":"可遠眺壯麗富士山的日本最大級暢貨中心，匯集約290間品牌店舖並附設日歸溫泉。","zh-CN":"可远眺壮丽富士山的日本最大级奥特莱斯，汇聚约290家品牌店铺并附设日归温泉。","ko":"웅장한 후지산을 바라보는 일본 최대급 아울렛 몰. 약 290개 매장과 당일치기 온천·호텔을 함께 갖추고 있다."} },
    { id: "outlet_karuizawa", name: "軽井沢・プリンスショッピングプラザ", nameEn: "Karuizawa Prince Shopping Plaza", cat: "アウトレット / Outlet", lat: 36.34083, lng: 138.63194, near: "横川", nearEn: "Yokokawa", desc: "軽井沢駅南口に広がる広大な芝生と池を囲むリゾートアウトレット。約240店舗が集まる。", descEn: "Expansive lakeside resort outlet mall right outside Karuizawa Station South Exit with ~240 stores.", showMobile: true, names: {"ja":"軽井沢・プリンスショッピングプラザ","en":"Karuizawa Prince Shopping Plaza","zh-TW":"輕井澤王子購物廣場","zh-CN":"轻井泽王子购物广场","ko":"가루이자와 프린스 쇼핑 플라자"}, descs: {"ja":"軽井沢駅南口に広がる広大な芝生と池を囲むリゾートアウトレット。約240店舗が集まる。","en":"Expansive lakeside resort outlet mall right outside Karuizawa Station South Exit with ~240 stores.","zh-TW":"座落於輕井澤站南口、環繞大片草坪與水池的度假型暢貨購物廣場，匯集約240間店舖。","zh-CN":"坐落于轻井泽站南口、环绕大片草坪与水池的度假型奥特莱斯购物广场，汇聚约240家店铺。","ko":"가루이자와역 남쪽 출구 앞 드넓은 잔디밭과 연못을 둘러싼 리조트형 아울렛. 약 240개 매장이 있다."} },
    { id: "tokyo_disneyland", name: "東京ディズニーランド", nameEn: "Tokyo Disneyland", cat: "テーマパーク / Theme Park", lat: 35.63278, lng: 139.88056, near: "舞浜", nearEn: "Maihama", desc: "シンデレラ城を中心に7つのテーマランドが広がる日本を代表する夢と魔法のテーマパーク。", descEn: "Japan's iconic fairytale theme park centered on Cinderella Castle with seven themed lands and parades.", showMobile: true, names: {"ja":"東京ディズニーランド","en":"Tokyo Disneyland","zh-TW":"東京迪士尼樂園","zh-CN":"东京迪士尼乐园","ko":"도쿄 디즈니랜드"}, descs: {"ja":"シンデレラ城を中心に7つのテーマランドが広がる日本を代表する夢と魔法のテーマパーク。","en":"Japan's iconic fairytale theme park centered on Cinderella Castle with seven themed lands and parades.","zh-TW":"以仙履奇緣城堡為核心、擁有七大主題園區與精彩遊行的日本最具代表性夢幻主題樂園。","zh-CN":"以灰姑娘城堡为核心、拥有七大主题园区与精彩游行的日本最具代表性梦幻主题乐园。","ko":"신데렐라 성을 중심으로 7개의 테마 랜드와 퍼레이드가 펼쳐지는 일본 대표 테마파크."} },
    { id: "tokyo_disneysea", name: "東京ディズニーシー", nameEn: "Tokyo DisneySea", cat: "テーマパーク / Theme Park", lat: 35.62667, lng: 139.88806, near: "舞浜", nearEn: "Maihama", desc: "海の物語と伝説をテーマにした世界唯一のディズニーパーク。ファンタジースプリングスも話題。", descEn: "The world's only nautical-themed Disney park, featuring Mount Prometheus and Fantasy Springs.", showMobile: true, names: {"ja":"東京ディズニーシー","en":"Tokyo DisneySea","zh-TW":"東京迪士尼海洋","zh-CN":"东京迪士尼海洋","ko":"도쿄 디즈니씨"}, descs: {"ja":"海の物語と伝説をテーマにした世界唯一のディズニーパーク。ファンタジースプリングスも話題。","en":"The world's only nautical-themed Disney park, featuring Mount Prometheus and Fantasy Springs.","zh-TW":"全球唯一以海洋傳說與冒險為主題的迪士尼樂園，夢幻泉鄉新園區更是必訪焦點。","zh-CN":"全球唯一以海洋传说与冒险为主题的迪士尼乐园，梦幻泉乡新园区更是必访焦点。","ko":"바다의 이야기와 모험을 테마로 한 세계 유일의 디즈니 파크. 판타지 스프링스 구역도 큰 인기."} },
    { id: "sanrio_puroland", name: "サンリオピューロランド", nameEn: "Sanrio Puroland", cat: "テーマパーク / Theme Park", lat: 35.62461, lng: 139.42914, near: "多摩センター", nearEn: "Tama-Center", desc: "ハローキティやマイメロディたちに会える全天候型の屋内テーマパーク。雨の日でも安心。", descEn: "All-weather indoor theme park starring Hello Kitty, My Melody and Cinnamoroll in Tama City.", showMobile: false, names: {"ja":"サンリオピューロランド","en":"Sanrio Puroland","zh-TW":"三麗鷗彩虹樂園","zh-CN":"三丽鸥彩虹乐园","ko":"산리오 퓨로랜드"}, descs: {"ja":"ハローキティやマイメロディたちに会える全天候型の屋内テーマパーク。雨の日でも安心。","en":"All-weather indoor theme park starring Hello Kitty, My Melody and Cinnamoroll in Tama City.","zh-TW":"能與凱蒂貓、美樂蒂、大耳狗近距離互動的全室內主題樂園，雨天或寒冬也能盡興遊玩。","zh-CN":"能与凯蒂猫、美乐蒂、大耳狗近距离互动的全室内主题乐园，雨天或寒冬也能尽兴游玩。","ko":"헬로키티, 마이멜로디, 시나모롤을 만날 수 있는 전천후 실내 테마파크. 비 오는 날에도 쾌적하다."} },
    { id: "hakkeijima_sea_paradise", name: "横浜・八景島シーパラダイス", nameEn: "Yokohama Hakkeijima Sea Paradise", cat: "テーマパーク / Theme Park", lat: 35.33606, lng: 139.64458, near: "八景島", nearEn: "Hakkeijima", desc: "日本最大級の水族館と海上コースターなど遊園地が一体になった横浜の複合レジャーアイランド。", descEn: "Yokohama's waterfront island resort combining one of Japan's largest aquariums with seaside rides.", showMobile: false, names: {"ja":"横浜・八景島シーパラダイス","en":"Yokohama Hakkeijima Sea Paradise","zh-TW":"橫濱八景島海島樂園","zh-CN":"横滨八景岛海岛乐园","ko":"요코하마 핫케이지마 시파라다이스"}, descs: {"ja":"日本最大級の水族館と海上コースターなど遊園地が一体になった横浜の複合レジャーアイランド。","en":"Yokohama's waterfront island resort combining one of Japan's largest aquariums with seaside rides.","zh-TW":"結合日本最大級水族館與海上雲霄飛車等遊樂設施的橫濱海島型複合主題樂園。","zh-CN":"结合日本最大级水族馆与海上过山车等游乐设施的横滨海岛型复合主题乐园。","ko":"일본 최대급 수족관과 해상 롤러코스터 등 놀이공원이 어우러진 요코하마의 복합 레저 아일랜드."} },
    { id: "moominvalley_park", name: "ムーミンバレーパーク", nameEn: "Moominvalley Park", cat: "テーマパーク / Theme Park", lat: 35.8725, lng: 139.32933, near: "飯能", nearEn: "Hanno", desc: "埼玉県飯能市・宮沢湖畔に広がる北欧の世界観を再現したムーミンのテーマパーク。", descEn: "Nordic-inspired Moomin theme park nestled along scenic Lake Miyazawa in Hanno, Saitama.", showMobile: false, names: {"ja":"ムーミンバレーパーク","en":"Moominvalley Park","zh-TW":"嚕嚕米主題公園","zh-CN":"姆明主题公园","ko":"무민밸리 파크"}, descs: {"ja":"埼玉県飯能市・宮沢湖畔に広がる北欧の世界観を再現したムーミンのテーマパーク。","en":"Nordic-inspired Moomin theme park nestled along scenic Lake Miyazawa in Hanno, Saitama.","zh-TW":"座落於埼玉縣飯能市宮澤湖畔，完整重現北歐森林與嚕嚕米故事世界的主題公園。","zh-CN":"坐落于埼玉县饭能市宫泽湖畔，完整重现北欧森林与姆明故事世界的主题公园。","ko":"사이타마현 한노시 미야자와 호숫가에 펼쳐진 북유럽 감성의 무민 테마파크."} },
    { id: "fuji_q_highland", name: "富士急ハイランド", nameEn: "Fuji-Q Highland", cat: "テーマパーク / Theme Park", lat: 35.48764, lng: 138.77917, near: "富士急ハイランド", nearEn: "Fujikyu-Highland", desc: "富士山の麓に広がる絶叫マシンの聖地。世界クラスのコースターやトーマスランドを併設。", descEn: "Thrill-ride capital at the base of Mt. Fuji, famed for record-breaking coasters and Thomas Land.", showMobile: true, names: {"ja":"富士急ハイランド","en":"Fuji-Q Highland","zh-TW":"富士急樂園","zh-CN":"富士急乐园","ko":"후지큐 하이랜드"}, descs: {"ja":"富士山の麓に広がる絶叫マシンの聖地。世界クラスのコースターやトーマスランドを併設。","en":"Thrill-ride capital at the base of Mt. Fuji, famed for record-breaking coasters and Thomas Land.","zh-TW":"座落於富士山腳下的絕叫系雲霄飛車聖地，入園免費，並設有湯瑪士小火車樂園。","zh-CN":"坐落于富士山脚下的绝叫系过山车圣地，入园免费，并设有托马斯小火车乐园。","ko":"후지산 기슭에 펼쳐진 스릴 놀이기구의 성지. 세계급 롤러코스터와 토마스 랜드를 함께 운영한다."} },
    { id: "kamogawa_seaworld", name: "鴨川シーワールド", nameEn: "Kamogawa Sea World", cat: "テーマパーク / Theme Park", lat: 35.11614, lng: 140.12058, near: "安房鴨川", nearEn: "Awa-Kamogawa", desc: "太平洋を望む房総半島の名門水族館。日本有数のダイナミックなシャチのパフォーマンスで有名。", descEn: "Renowned Pacific-coast marine park on the Boso Peninsula, famous for its dynamic orca performances.", showMobile: false, names: {"ja":"鴨川シーワールド","en":"Kamogawa Sea World","zh-TW":"鴨川海洋世界","zh-CN":"鸭川海洋世界","ko":"가모가와 씨월드"}, descs: {"ja":"太平洋を望む房総半島の名門水族館。日本有数のダイナミックなシャチのパフォーマンスで有名。","en":"Renowned Pacific-coast marine park on the Boso Peninsula, famous for its dynamic orca performances.","zh-TW":"面向太平洋的千葉房總半島人氣海洋水族館，以震撼力十足的虎鯨表演聞名全日本。","zh-CN":"面向太平洋的千叶房总半岛人气海洋水族馆，以震撼力十足的虎鲸表演闻名全日本。","ko":"태평양을 마주한 보소 반도의 명문 수족관. 박진감 넘치는 범고래 공연으로 전국적으로 유명하다."} },
    { id: "kawaguchiko_ropeway", name: "河口湖・富士山パノラマロープウェイ", nameEn: "Lake Kawaguchi & Mt. Fuji Panoramic Ropeway", cat: "自然・公園 / Park", lat: 35.50378, lng: 138.77441, near: "河口湖", nearEn: "Kawaguchiko", desc: "富士五湖を代表する景勝地・河口湖と、標高1,075mの天上山展望台へ登るパノラマロープウェイ。", descEn: "Iconic Fuji Five Lakes shoreline and scenic ropeway climbing to Mt. Tenjo's 1,075m Mt. Fuji viewpoint.", showMobile: true, names: {"ja":"河口湖・富士山パノラマロープウェイ","en":"Lake Kawaguchi & Mt. Fuji Panoramic Ropeway","zh-TW":"河口湖·富士山全景纜車","zh-CN":"河口湖·富士山全景缆车","ko":"가와구치코 · 후지산 파노라마 로프웨이"}, descs: {"ja":"富士五湖を代表する景勝地・河口湖と、標高1,075mの天上山展望台へ登るパノラマロープウェイ。","en":"Iconic Fuji Five Lakes shoreline and scenic ropeway climbing to Mt. Tenjo's 1,075m Mt. Fuji viewpoint.","zh-TW":"富士五湖最具代表性的河口湖畔，搭乘纜車直上標高1,075公尺天上山展望台飽覽富士山與湖景。","zh-CN":"富士五湖最具代表性的河口湖畔，搭乘缆车直上海拔1,075米天上山展望台饱览富士山与湖景。","ko":"후지 5호의 대표 명소 가와구치코와 해발 1,075m 덴조산 전망대로 오르는 파노라마 로프웨이."} },
    { id: "arakurayama_sengen", name: "新倉山浅間公園・忠霊塔", nameEn: "Arakurayama Sengen Park & Chureito Pagoda", cat: "歴史・自然 / Shrine", lat: 35.50119, lng: 138.80139, near: "下吉田", nearEn: "Shimoyoshida", desc: "五重塔（忠霊塔）と富士山、春の桜や秋の紅葉を一望できる世界的に有名な絶景スポット。", descEn: "World-famous viewpoint framing the five-story Chureito Pagoda with Mt. Fuji, cherry blossoms and autumn foliage.", showMobile: true, names: {"ja":"新倉山浅間公園・忠霊塔","en":"Arakurayama Sengen Park & Chureito Pagoda","zh-TW":"新倉山淺間公園·忠靈塔","zh-CN":"新仓山浅间公园·忠灵塔","ko":"아라쿠라야마 센겐 공원 · 추레이토"}, descs: {"ja":"五重塔（忠霊塔）と富士山、春の桜や秋の紅葉を一望できる世界的に有名な絶景スポット。","en":"World-famous viewpoint framing the five-story Chureito Pagoda with Mt. Fuji, cherry blossoms and autumn foliage.","zh-TW":"能將朱紅五重塔忠靈塔、壯麗富士山與四季櫻花紅葉同框收錄的世界級人氣攝影地標。","zh-CN":"能将朱红五重塔忠灵塔、壮丽富士山与四季樱花红叶同框收录的世界级人气摄影地标。","ko":"오층탑 추레이토와 후지산, 봄 벚꽃과 가을 단풍을 한눈에 담는 세계적 절경 명소."} },
    { id: "oshino_hakkai", name: "忍野八海", nameEn: "Oshino Hakkai", cat: "自然・公園 / Park", lat: 35.45944, lng: 138.83167, near: "富士山", nearEn: "Mt. Fuji", desc: "富士山の伏流水が湧き出す8つの澄んだ湧水池。世界遺産富士山の構成資産で茅葺き民家と富士山が調和する。", descEn: "Eight crystal-clear spring ponds fed by Mt. Fuji snowmelt, a World Heritage site framed by thatched houses.", showMobile: false, names: {"ja":"忍野八海","en":"Oshino Hakkai","zh-TW":"忍野八海","zh-CN":"忍野八海","ko":"오시노 핫카이"}, descs: {"ja":"富士山の伏流水が湧き出す8つの澄んだ湧水池。世界遺産富士山の構成資産で茅葺き民家と富士山が調和する。","en":"Eight crystal-clear spring ponds fed by Mt. Fuji snowmelt, a World Heritage site framed by thatched houses.","zh-TW":"富士山雪水湧出的八座清澈泉池，為世界文化遺產構成資產，茅草屋與富士山相映成畫。","zh-CN":"富士山雪水涌出的八座清澈泉池，为世界文化遗产构成资产，茅草屋与富士山相映成画。","ko":"후지산 복류수가 솟아나는 8개의 맑은 용수 연못. 세계유산 후지산의 구성 자산으로 초가집과 어우러진다."} },
    { id: "mt_fuji_5th_station", name: "富士山五合目（富士スバルライン）", nameEn: "Mt. Fuji 5th Station (Fuji Subaru Line)", cat: "自然・公園 / Park", lat: 35.39449, lng: 138.73301, near: "河口湖", nearEn: "Kawaguchiko", desc: "標高2,305m、車でアクセスできる富士登山の拠点。雲海と富士山頂を間近に望む絶景スポット。", descEn: "The 2,305m road-accessible gateway to Mt. Fuji, offering close-up summit views above the clouds.", showMobile: true, names: {"ja":"富士山五合目（富士スバルライン）","en":"Mt. Fuji 5th Station (Fuji Subaru Line)","zh-TW":"富士山五合目（富士斯巴魯線）","zh-CN":"富士山五合目（富士斯巴鲁线）","ko":"후지산 5합목(후지 스바루 라인)"}, descs: {"ja":"標高2,305m、車でアクセスできる富士登山の拠点。雲海と富士山頂を間近に望む絶景スポット。","en":"The 2,305m road-accessible gateway to Mt. Fuji, offering close-up summit views above the clouds.","zh-TW":"標高2,305公尺、搭巴士即可抵達的富士登山入口，近距離仰望山頂與壯闊雲海。","zh-CN":"海拔2,305米、乘巴士即可抵达的富士登山入口，近距离仰望山顶与壮阔云海。","ko":"해발 2,305m, 버스로 닿을 수 있는 후지산 등산 거점. 구름 위에서 정상과 운해를 가까이 조망한다."} },
    { id: "cupnoodles_museum", name: "カップヌードルミュージアム 横浜", nameEn: "Cupnoodles Museum Yokohama", cat: "文化・美術館 / Culture", lat: 35.45547, lng: 139.63886, near: "みなとみらい", nearEn: "Minatomirai", desc: "インスタントラーメンの歴史を楽しく学べる体験型ミュージアム。オリジナルカップヌードル作りが大人気。", descEn: "Interactive museum dedicated to instant ramen history, famous for designing your own custom cup noodles.", showMobile: false, names: {"ja":"カップヌードルミュージアム 横浜","en":"Cupnoodles Museum Yokohama","zh-TW":"橫濱杯麵博物館","zh-CN":"横滨杯面博物馆","ko":"컵누들 뮤지엄 요코하마"}, descs: {"ja":"インスタントラーメンの歴史を楽しく学べる体験型ミュージアム。オリジナルカップヌードル作りが大人気。","en":"Interactive museum dedicated to instant ramen history, famous for designing your own custom cup noodles.","zh-TW":"以泡麵發明歷史為主題的體驗型博物館，親手彩繪並自由配料製作專屬杯麵最受歡迎。","zh-CN":"以方便面发明历史为主题的体验型博物馆，亲手彩绘并自由配料制作专属杯面最受欢迎。","ko":"인스턴트 라면의 역사를 체험하는 박물관. 나만의 오리지널 컵누들 만들기 체험이 큰 인기."} },
    { id: "yamashita_park", name: "山下公園", nameEn: "Yamashita Park", cat: "自然・公園 / Park", lat: 35.44578, lng: 139.64975, near: "元町・中華街", nearEn: "Motomachi-Chukagai", desc: "横浜港沿いに約750m続く日本初の臨海公園。氷川丸や横浜ベイブリッジを望む定番の散策スポット。", descEn: "Yokohama's iconic 750m waterfront park overlooking the historic ocean liner Hikawa Maru and Bay Bridge.", showMobile: false, names: {"ja":"山下公園","en":"Yamashita Park","zh-TW":"山下公園","zh-CN":"山下公园","ko":"야마시타 공원"}, descs: {"ja":"横浜港沿いに約750m続く日本初の臨海公園。氷川丸や横浜ベイブリッジを望む定番の散策スポット。","en":"Yokohama's iconic 750m waterfront park overlooking the historic ocean liner Hikawa Maru and Bay Bridge.","zh-TW":"沿橫濱港延伸約750公尺的臨海公園，可欣賞冰川丸郵輪、玫瑰花園與橫濱海灣大橋。","zh-CN":"沿横滨港延伸约750米的临海公园，可欣赏冰川丸邮轮、玫瑰花园与横滨海湾大桥。","ko":"요코하마항을 따라 약 750m 이어진 해변 공원. 히카와마루와 요코하마 베이브리지를 조망한다."} },
    { id: "yokohama_landmark_tower", name: "横浜ランドマークタワー展望フロア", nameEn: "Yokohama Landmark Tower Sky Garden", cat: "ランドマーク / Landmark", lat: 35.45459, lng: 139.63147, near: "みなとみらい", nearEn: "Minatomirai", desc: "高さ296mの横浜の象徴。69階展望フロアから360度のみなとみらい夜景と富士山を一望できる。", descEn: "Yokohama's 296m landmark skyscraper with a 69th-floor 360-degree observatory overlooking the bay and Mt. Fuji.", showMobile: false, names: {"ja":"横浜ランドマークタワー展望フロア","en":"Yokohama Landmark Tower Sky Garden","zh-TW":"橫濱地標塔展望台","zh-CN":"横滨地标塔展望台","ko":"요코하마 랜드마크 타워 전망대"}, descs: {"ja":"高さ296mの横浜の象徴。69階展望フロアから360度のみなとみらい夜景と富士山を一望できる。","en":"Yokohama's 296m landmark skyscraper with a 69th-floor 360-degree observatory overlooking the bay and Mt. Fuji.","zh-TW":"高296公尺的橫濱代表性摩天大樓，69樓空中花園展望台可360度飽覽港未來夜景與富士山。","zh-CN":"高296米的横滨代表性摩天大楼，69楼空中花园展望台可360度饱览港未来夜景与富士山。","ko":"높이 296m의 요코하마 상징 빌딩. 69층 전망대에서 360도 항구 야경과 후지산을 감상한다."} },
    { id: "kamakura_kokomae", name: "鎌倉高校前駅 踏切", nameEn: "Kamakura-Kokomae Railroad Crossing", cat: "ランドマーク / Landmark", lat: 35.30669, lng: 139.50056, near: "鎌倉高校前", nearEn: "Kamakura-Kokomae", desc: "相模湾と江ノ電が交差するアニメ聖地として世界的に人気の海辺の踏切スポット。", descEn: "World-famous seaside railway crossing where the green Enoden train passes against a sparkling Sagami Bay backdrop.", showMobile: true, names: {"ja":"鎌倉高校前駅 踏切","en":"Kamakura-Kokomae Railroad Crossing","zh-TW":"鎌倉高校前平交道","zh-CN":"镰仓高校前平交道","ko":"가마쿠라코코마에 건널목"}, descs: {"ja":"相模湾と江ノ電が交差するアニメ聖地として世界的に人気の海辺の踏切スポット。","en":"World-famous seaside railway crossing where the green Enoden train passes against a sparkling Sagami Bay backdrop.","zh-TW":"江之電與湘南海岸相模灣同框的經典動畫聖地平交道，晴天時還能遠眺江之島與富士山。","zh-CN":"江之电与湘南海岸相模湾同框的经典动画圣地平交道，晴天时还能远眺江之岛与富士山。","ko":"사가미만 바다를 배경으로 에노덴 전차가 지나는 세계적 애니메이션 성지 건널목."} },
    { id: "komachi_dori", name: "鎌倉 小町通り", nameEn: "Kamakura Komachi-dori Street", cat: "シティ / City Hub", lat: 35.31915, lng: 139.55075, near: "鎌倉", nearEn: "Kamakura", desc: "鎌倉駅東口から鶴岡八幡宮へ続く約360mの賑やかな商店街。抹茶スイーツやしらす丼の食べ歩きが定番。", descEn: "Lively 360m pedestrian shopping street linking Kamakura Station to Tsurugaoka Hachimangu, packed with local snacks.", showMobile: false, names: {"ja":"鎌倉 小町通り","en":"Kamakura Komachi-dori Street","zh-TW":"鎌倉小町通","zh-CN":"镰仓小町通","ko":"가마쿠라 고마치도리"}, descs: {"ja":"鎌倉駅東口から鶴岡八幡宮へ続く約360mの賑やかな商店街。抹茶スイーツやしらす丼の食べ歩きが定番。","en":"Lively 360m pedestrian shopping street linking Kamakura Station to Tsurugaoka Hachimangu, packed with local snacks.","zh-TW":"從鎌倉站東口延伸至鶴岡八幡宮約360公尺的人氣商店街，匯集吻仔魚丼、抹茶甜點與工藝小店。","zh-CN":"从镰仓站东口延伸至鹤冈八幡宫约360米的人气商店街，汇聚吻仔鱼丼、抹茶甜点与工艺小店。","ko":"가마쿠라역 동쪽 출구에서 쓰루가오카 하치만구로 이어지는 약 360m 상점가. 먹거리와 기념품 가게가 가득하다."} },
    { id: "lake_ashi_pirate_ship", name: "芦ノ湖・箱根海賊船", nameEn: "Lake Ashi & Hakone Sightseeing Cruise", cat: "自然・公園 / Park", lat: 35.20972, lng: 139.00444, near: "箱根湯本", nearEn: "Hakone-Yumoto", desc: "富士山と箱根神社の平和の鳥居を湖上から望む箱根観光のハイライト。桃源台・元箱根・箱根町を結ぶ。", descEn: "Scenic caldera lake cruise connecting Togendai, Moto-Hakone and Hakonemachi with Mt. Fuji and red torii views.", showMobile: true, names: {"ja":"芦ノ湖・箱根海賊船","en":"Lake Ashi & Hakone Sightseeing Cruise","zh-TW":"蘆之湖·箱根海賊船","zh-CN":"芦之湖·箱根海贼船","ko":"아시노코 · 하코네 해적선"}, descs: {"ja":"富士山と箱根神社の平和の鳥居を湖上から望む箱根観光のハイライト。桃源台・元箱根・箱根町を結ぶ。","en":"Scenic caldera lake cruise connecting Togendai, Moto-Hakone and Hakonemachi with Mt. Fuji and red torii views.","zh-TW":"箱根經典必訪的火山口湖，搭乘華麗海賊觀光船穿梭桃源台與元箱根，遠眺富士山與水上鳥居。","zh-CN":"箱根经典必访的火山口湖，搭乘华丽海贼观光船穿梭桃源台与元箱根，远眺富士山与水上鸟居。","ko":"후지산과 하코네 신사 붉은 도리이를 호수 위에서 감상하는 하코네 대표 유람선 코스."} },
    { id: "hakone_open_air_museum", name: "彫刻の森美術館", nameEn: "Hakone Open-Air Museum", cat: "文化・美術館 / Culture", lat: 35.24472, lng: 139.05151, near: "彫刻の森", nearEn: "Chokokunomori", desc: "箱根の山々を背景に約120点の近現代彫刻が点在する日本初の野外美術館。ピカソ館やステンドグラスの塔が名物。", descEn: "Japan's first open-air art museum with ~120 sculptures set against Hakone's mountains, plus a Picasso Pavilion.", showMobile: false, names: {"ja":"彫刻の森美術館","en":"Hakone Open-Air Museum","zh-TW":"箱根雕刻之森美術館","zh-CN":"箱根雕刻之森美术馆","ko":"하코네 조각의 숲 미술관"}, descs: {"ja":"箱根の山々を背景に約120点の近現代彫刻が点在する日本初の野外美術館。ピカソ館やステンドグラスの塔が名物。","en":"Japan's first open-air art museum with ~120 sculptures set against Hakone's mountains, plus a Picasso Pavilion.","zh-TW":"日本首座戶外美術館，在箱根群山環抱的綠地上展出約120件雕刻作品、畢卡索館與彩繪玻璃塔。","zh-CN":"日本首座户外美术馆，在箱根群山环抱的绿地上展出约120件雕刻作品、毕加索馆与彩绘玻璃塔。","ko":"하코네 산자락을 배경으로 120여 점의 조각이 펼쳐진 일본 최초의 야외 미술관. 피카소관과 스테인드글라스 탑이 명물."} },
    { id: "odawara_castle", name: "小田原城", nameEn: "Odawara Castle", cat: "歴史・文化 / Heritage", lat: 35.25083, lng: 139.15361, near: "小田原", nearEn: "Odawara", desc: "戦国大名・北条氏の本拠として難攻不落を誇った名城。天守閣最上階から相模湾を一望でき桜の名所でもある。", descEn: "Historic fortress of the Hojo clan with a reconstructed keep overlooking Sagami Bay and renowned cherry blossoms.", showMobile: false, names: {"ja":"小田原城","en":"Odawara Castle","zh-TW":"小田原城","zh-CN":"小田原城","ko":"오다와라성"}, descs: {"ja":"戦国大名・北条氏の本拠として難攻不落を誇った名城。天守閣最上階から相模湾を一望でき桜の名所でもある。","en":"Historic fortress of the Hojo clan with a reconstructed keep overlooking Sagami Bay and renowned cherry blossoms.","zh-TW":"戰國名門北條氏的居城，白色天守閣最頂層可眺望相模灣與房總半島，亦是關東知名賞櫻名所。","zh-CN":"战国名门北条氏的居城，白色天守阁最顶层可眺望相模湾与房总半岛，亦是关东知名赏樱名所。","ko":"전국시대 호조 가문의 난공불락 거성. 천수각 최상층에서 사가미만이 한눈에 펼쳐지며 벚꽃 명소로도 유명하다."} },
    { id: "nokogiriyama_nihonji", name: "鋸山・日本寺", nameEn: "Mt. Nokogiri & Nihon-ji Temple", cat: "歴史・自然 / Shrine", lat: 35.16028, lng: 139.84056, near: "浜金谷", nearEn: "Hamakanaya", desc: "断崖絶壁の「地獄のぞき」と日本最大級の磨崖仏で知られる房総半島の絶景山岳寺院。", descEn: "Dramatic cliffside mountain temple on the Boso Peninsula famed for the Jigoku Nozoki ledge and giant stone Buddha.", showMobile: false, names: {"ja":"鋸山・日本寺","en":"Mt. Nokogiri & Nihon-ji Temple","zh-TW":"鋸山·日本寺","zh-CN":"锯山·日本寺","ko":"노코기리야마 · 니혼지"}, descs: {"ja":"断崖絶壁の「地獄のぞき」と日本最大級の磨崖仏で知られる房総半島の絶景山岳寺院。","en":"Dramatic cliffside mountain temple on the Boso Peninsula famed for the Jigoku Nozoki ledge and giant stone Buddha.","zh-TW":"房總半島著名的絕景山岳寺院，以懸空峭壁「窺視地獄」、百尺觀音與日本最大級石刻大佛聞名。","zh-CN":"房总半岛著名的绝景山岳寺院，以悬空峭壁「窥视地狱」、百尺观音与日本最大级石刻大佛闻名。","ko":"깎아지른 절벽 전망대 '지옥 엿보기'와 일본 최대급 마애불로 유명한 보소 반도의 산악 사찰."} },
    { id: "mother_farm", name: "マザー牧場", nameEn: "Mother Farm", cat: "自然・公園 / Park", lat: 35.24603, lng: 139.93483, near: "君津", nearEn: "Kimitsu", desc: "鹿野山に広がる250ヘクタールの観光牧場。菜の花やネモフィラの花畑と羊の大行進が人気。", descEn: "250-hectare hillside tourist farm on Mt. Kano famous for seasonal flower fields, sheep parades and soft-serve ice cream.", showMobile: false, names: {"ja":"マザー牧場","en":"Mother Farm","zh-TW":"母親牧場","zh-CN":"母亲牧场","ko":"마더 목장"}, descs: {"ja":"鹿野山に広がる250ヘクタールの観光牧場。菜の花やネモフィラの花畑と羊の大行進が人気。","en":"250-hectare hillside tourist farm on Mt. Kano famous for seasonal flower fields, sheep parades and soft-serve ice cream.","zh-TW":"座落於千葉鹿野山的250公頃超大型觀光牧場，以四季花海、綿羊大遊行與濃郁霜淇淋聞名。","zh-CN":"坐落于千叶鹿野山的250公顷超大型观光牧场，以四季花海、绵羊大游行与浓郁霜淇淋闻名。","ko":"가노산에 펼쳐진 250헥타르 규모의 관광 목장. 유채꽃밭과 양 떼 대행진, 소프트아이스크림이 인기다."} },
    { id: "sawara_historic_district", name: "佐原の町並み（水郷佐原）", nameEn: "Sawara Historic Canal District", cat: "歴史・文化 / Heritage", lat: 35.88821, lng: 140.4978, near: "佐原", nearEn: "Sawara", desc: "小野川沿いに江戸〜明治期の商家が立ち並ぶ「北総の小江戸」。舟めぐりや伊能忠敬旧宅が名所。", descEn: "Preserved Edo-era canal town along the Ono River known as Little Edo of Chiba, famous for boat rides.", showMobile: false, names: {"ja":"佐原の町並み（水郷佐原）","en":"Sawara Historic Canal District","zh-TW":"佐原老街（水鄉佐原）","zh-CN":"佐原老街（水乡佐原）","ko":"사와라 옛 거리(수향 사와라)"}, descs: {"ja":"小野川沿いに江戸〜明治期の商家が立ち並ぶ「北総の小江戸」。舟めぐりや伊能忠敬旧宅が名所。","en":"Preserved Edo-era canal town along the Ono River known as Little Edo of Chiba, famous for boat rides.","zh-TW":"小野川兩岸林立江戶至明治時期木造商家的「北總小江戶」，搭小舟遊運河與訪伊能忠敬故居最愜意。","zh-CN":"小野川两岸林立江户至明治时期木造商家的「北总小江户」，乘小舟游运河与访伊能忠敬故居最惬意。","ko":"오노가와 강변에 에도~메이지 시대 상가가 늘어선 '지바의 작은 에도'. 뱃놀이와 이노 다다타카 옛집이 명소다."} },
    { id: "inubosaki_choshi", name: "銚子・犬吠埼灯台", nameEn: "Choshi & Inubosaki Lighthouse", cat: "ランドマーク / Landmark", lat: 35.70778, lng: 140.86861, near: "犬吠", nearEn: "Inubo", desc: "関東最東端の岬に立つ白亜の西洋式灯台。太平洋の水平線と日本で最も早い初日の出の名所。", descEn: "Historic white brick lighthouse at Kanto's easternmost cape, overlooking sweeping Pacific Ocean horizons.", showMobile: false, names: {"ja":"銚子・犬吠埼灯台","en":"Choshi & Inubosaki Lighthouse","zh-TW":"銚子·犬吠埼燈塔","zh-CN":"铫子·犬吠埼灯塔","ko":"조시 · 이누보사키 등대"}, descs: {"ja":"関東最東端の岬に立つ白亜の西洋式灯台。太平洋の水平線と日本で最も早い初日の出の名所。","en":"Historic white brick lighthouse at Kanto's easternmost cape, overlooking sweeping Pacific Ocean horizons.","zh-TW":"矗立於關東最東端海岬的百年純白磚造燈塔，坐擁壯闊太平洋海景，亦可搭乘復古銚子電鐵造訪。","zh-CN":"矗立于关东最东端海岬的百年纯白砖造灯塔，坐拥壮阔太平洋海景，亦可搭乘复古铫子电铁造访。","ko":"간토 최동단 곶에 선 하얀 벽돌 등대. 탁 트인 태평양 수평선과 일출 명소로 유명하다."} },
    { id: "railway_museum_omiya", name: "鉄道博物館（大宮）", nameEn: "The Railway Museum (Omiya)", cat: "文化・美術館 / Culture", lat: 35.9206, lng: 139.6183, near: "鉄道博物館", nearEn: "Tetsudo-Hakubutsukan", desc: "蒸気機関車から新幹線まで約40両の実物車両を展示する日本屈指の鉄道ミュージアム。運転体験も充実。", descEn: "One of Japan's premier rail museums displaying ~40 real trains from steam locomotives to Shinkansen.", showMobile: true, names: {"ja":"鉄道博物館（大宮）","en":"The Railway Museum (Omiya)","zh-TW":"鐵道博物館（大宮）","zh-CN":"铁道博物馆（大宫）","ko":"철도박물관(오미야)"}, descs: {"ja":"蒸気機関車から新幹線まで約40両の実物車両を展示する日本屈指の鉄道ミュージアム。運転体験も充実。","en":"One of Japan's premier rail museums displaying ~40 real trains from steam locomotives to Shinkansen.","zh-TW":"展示蒸汽火車至新幹線約40輛實車的日本頂級鐵道博物館，館內大型鐵道模型與駕駛模擬器極受歡迎。","zh-CN":"展示蒸汽火车至新干线约40辆实车的日本顶级铁道博物馆，馆内大型铁道模型与驾驶模拟器极受欢迎。","ko":"증기기관차부터 신칸센까지 약 40량의 실물 열차를 전시하는 일본 대표 철도박물관. 운전 시뮬레이터도 인기다."} },
    { id: "nagatoro_gorge", name: "長瀞渓谷・岩畳", nameEn: "Nagatoro Gorge & Iwadatami Rocks", cat: "自然・公園 / Park", lat: 36.09178, lng: 139.117, near: "長瀞", nearEn: "Nagatoro", desc: "荒川の清流と国指定名勝「岩畳」が織りなす秩父・長瀞の渓谷美。スリル満点のラインくだりが名物。", descEn: "Scenic river gorge in Saitama famed for its layered Iwadatami rock formations and traditional wooden boat rides.", showMobile: false, names: {"ja":"長瀞渓谷・岩畳","en":"Nagatoro Gorge & Iwadatami Rocks","zh-TW":"長瀞溪谷·岩疊","zh-CN":"长瀞溪谷·岩叠","ko":"나가토로 계곡 · 이와다타미"}, descs: {"ja":"荒川の清流と国指定名勝「岩畳」が織りなす秩父・長瀞の渓谷美。スリル満点のラインくだりが名物。","en":"Scenic river gorge in Saitama famed for its layered Iwadatami rock formations and traditional wooden boat rides.","zh-TW":"荒川清流與國家名勝「岩疊」地形交織的壯麗溪谷，搭木船順流而下泛舟與秋日賞楓是必體驗亮點。","zh-CN":"荒川清流与国家名胜「岩叠」地形交织的壮丽溪谷，乘木船顺流而下泛舟与秋日赏枫是必体验亮点。","ko":"아라카와 강과 천연기념물 '이와다타미' 암반이 어우러진 계곡 명소. 전통 목선 뱃놀이가 대표 체험이다."} },
    { id: "mitsumine_shrine", name: "秩父・三峯神社", nameEn: "Mitsumine Shrine (Chichibu)", cat: "歴史・自然 / Shrine", lat: 35.92543, lng: 138.9304, near: "西武秩父", nearEn: "Seibu-Chichibu", desc: "標高約1,100mの霊山に鎮座する関東屈指のパワースポット。珍しい三ツ鳥居と極彩色の社殿が荘厳。", descEn: "Mystical mountain shrine at 1,100m elevation in Chichibu, renowned for its rare triple torii gate and ornate carvings.", showMobile: false, names: {"ja":"秩父・三峯神社","en":"Mitsumine Shrine (Chichibu)","zh-TW":"秩父·三峯神社","zh-CN":"秩父·三峰神社","ko":"지치부 · 미쓰미네 신사"}, descs: {"ja":"標高約1,100mの霊山に鎮座する関東屈指のパワースポット。珍しい三ツ鳥居と極彩色の社殿が荘厳。","en":"Mystical mountain shrine at 1,100m elevation in Chichibu, renowned for its rare triple torii gate and ornate carvings.","zh-TW":"座落於標高約1,100公尺深山雲海中的關東頂級能量神社，罕見三連鳥居與狼雕像守護著莊嚴社殿。","zh-CN":"坐落于海拔约1,100米深山云海中的关东顶级能量神社，罕见三连鸟居与狼雕像守护着庄严社殿。","ko":"해발 약 1,100m 산속에 자리한 간토 대표 영험 신사. 희귀한 삼중 도리이와 화려한 조각 사당이 장엄하다."} },
    { id: "lake_chuzenji_kegon", name: "中禅寺湖・華厳の滝", nameEn: "Lake Chuzenji & Kegon Falls", cat: "自然・公園 / Park", lat: 36.73792, lng: 139.50197, near: "東武日光", nearEn: "Tobu-Nikko", desc: "標高1,269mの奥日光・中禅寺湖と、落差97mを誇る日本三名瀑のひとつ華厳の滝。", descEn: "High-altitude Lake Chuzenji (1,269m) and 97m-tall Kegon Falls, one of Japan's three most famous waterfalls.", showMobile: true, names: {"ja":"中禅寺湖・華厳の滝","en":"Lake Chuzenji & Kegon Falls","zh-TW":"中禪寺湖·華嚴瀑布","zh-CN":"中禅寺湖·华严瀑布","ko":"주젠지호 · 게곤 폭포"}, descs: {"ja":"標高1,269mの奥日光・中禅寺湖と、落差97mを誇る日本三名瀑のひとつ華厳の滝。","en":"High-altitude Lake Chuzenji (1,269m) and 97m-tall Kegon Falls, one of Japan's three most famous waterfalls.","zh-TW":"標高1,269公尺的奧日光避暑名湖中禪寺湖，與落差97公尺的日本三大名瀑之一華嚴瀑布。","zh-CN":"海拔1,269米的奥日光避暑名湖中禅寺湖，与落差97米的日本三大名瀑之一华严瀑布。","ko":"해발 1,269m 오쿠닛코의 주젠지호와 낙차 97m를 자랑하는 일본 3대 명폭 게곤 폭포."} },
    { id: "kinugawa_onsen", name: "鬼怒川温泉", nameEn: "Kinugawa Onsen", cat: "温泉・リゾート / Onsen & Resort", lat: 36.8247, lng: 139.7164, near: "鬼怒川温泉", nearEn: "Kinugawa-Onsen", desc: "鬼怒川渓谷沿いに大型旅館や露天風呂が立ち並ぶ関東有数の温泉郷。日光観光の宿泊拠点としても定番。", descEn: "Major hot-spring resort lining the scenic Kinugawa River gorge, a classic overnight base for Nikko sightseeing.", showMobile: false, names: {"ja":"鬼怒川温泉","en":"Kinugawa Onsen","zh-TW":"鬼怒川溫泉","zh-CN":"鬼怒川温泉","ko":"기누가와 온천"}, descs: {"ja":"鬼怒川渓谷沿いに大型旅館や露天風呂が立ち並ぶ関東有数の温泉郷。日光観光の宿泊拠点としても定番。","en":"Major hot-spring resort lining the scenic Kinugawa River gorge, a classic overnight base for Nikko sightseeing.","zh-TW":"沿鬼怒川溪谷林立大型溫泉旅館與露天風呂的關東名湯，從淺草搭特急直達，適合搭配日光旅遊。","zh-CN":"沿鬼怒川溪谷林立大型温泉旅馆与露天风吕的关东名汤，从浅草乘特快直达，适合搭配日光旅游。","ko":"기누가와 계곡을 따라 온천 료칸이 늘어선 간토 대표 온천지. 닛코 여행의 숙박 거점으로 인기다."} },
    { id: "ashikaga_flower_park", name: "あしかがフラワーパーク", nameEn: "Ashikaga Flower Park", cat: "自然・公園 / Park", lat: 36.315, lng: 139.52203, near: "あしかがフラワーパーク", nearEn: "Ashikaga Flower Park", desc: "樹齢160年を超える大藤棚と、日本三大イルミネーションに選ばれる冬の光の花の庭で世界的に有名。", descEn: "World-renowned flower park famed for its 160-year-old giant wisteria trellises and dazzling winter illuminations.", showMobile: true, names: {"ja":"あしかがフラワーパーク","en":"Ashikaga Flower Park","zh-TW":"足利花卉公園","zh-CN":"足利花卉公园","ko":"아시카가 플라워 파크"}, descs: {"ja":"樹齢160年を超える大藤棚と、日本三大イルミネーションに選ばれる冬の光の花の庭で世界的に有名。","en":"World-renowned flower park famed for its 160-year-old giant wisteria trellises and dazzling winter illuminations.","zh-TW":"以樹齡超過160年的奇蹟大紫藤花架與日本三大燈飾「光之花庭園」享譽國際的四季花卉樂園。","zh-CN":"以树龄超过160年的奇迹大紫藤花架与日本三大灯饰「光之花庭园」享誉国际的四季花卉乐园。","ko":"수령 160년이 넘는 대형 등나무와 일본 3대 일루미네이션으로 꼽히는 겨울 빛의 정원으로 세계적 명성을 지닌 공원."} },
    { id: "hitachi_seaside_park", name: "国営ひたち海浜公園", nameEn: "Hitachi Seaside Park", cat: "自然・公園 / Park", lat: 36.40056, lng: 140.59139, near: "勝田", nearEn: "Katsuta", desc: "春の青いネモフィラと秋の真っ赤なコキアがみはらしの丘を埋め尽くす茨城の絶景海浜公園。", descEn: "Vast coastal park in Ibaraki famous for hills carpeted in blue nemophila in spring and crimson kochia in autumn.", showMobile: true, names: {"ja":"国営ひたち海浜公園","en":"Hitachi Seaside Park","zh-TW":"國營常陸海濱公園","zh-CN":"国营常陆海滨公园","ko":"국영 히타치 해변공원"}, descs: {"ja":"春の青いネモフィラと秋の真っ赤なコキアがみはらしの丘を埋め尽くす茨城の絶景海浜公園。","en":"Vast coastal park in Ibaraki famous for hills carpeted in blue nemophila in spring and crimson kochia in autumn.","zh-TW":"春季滿山粉蝶花藍海、秋季火紅掃帚草鋪滿見晴之丘的茨城代表性絕景海濱公園。","zh-CN":"春季满山粉蝶花蓝海、秋季火红扫帚草铺满见晴之丘的茨城代表性绝景海滨公园。","ko":"봄의 푸른 네모필라와 가을의 붉은 코키아가 언덕을 뒤덮는 이바라키 대표 해변공원."} },
    { id: "mito_kairakuen", name: "水戸 偕楽園", nameEn: "Kairaku-en Garden (Mito)", cat: "自然・公園 / Park", lat: 36.37306, lng: 140.45621, near: "水戸", nearEn: "Mito", desc: "兼六園・後楽園と並ぶ日本三名園のひとつ。約100品種3,000本の梅が咲き誇る早春の梅まつりが名物。", descEn: "One of Japan's Three Great Gardens, famed for 3,000 plum trees across 100 varieties blooming every early spring.", showMobile: false, names: {"ja":"水戸 偕楽園","en":"Kairaku-en Garden (Mito)","zh-TW":"水戶偕樂園","zh-CN":"水户偕乐园","ko":"미토 가이라쿠엔"}, descs: {"ja":"兼六園・後楽園と並ぶ日本三名園のひとつ。約100品種3,000本の梅が咲き誇る早春の梅まつりが名物。","en":"One of Japan's Three Great Gardens, famed for 3,000 plum trees across 100 varieties blooming every early spring.","zh-TW":"與兼六園、後樂園齊名的日本三大名園之一，園內種植約百種3,000株梅樹，早春梅花祭盛大典雅。","zh-CN":"与兼六园、后乐园齐名的日本三大名园之一，园内种植约百种3,000株梅树，早春梅花节盛大典雅。","ko":"일본 3대 명원 중 하나. 약 100품종 3,000그루의 매화가 만개하는 이른 봄 매화 축제가 유명하다."} },
    { id: "oarai_isosaki_shrine", name: "大洗磯前神社（神磯の鳥居）", nameEn: "Oarai Isosaki Shrine (Kamiiso Torii)", cat: "歴史・自然 / Shrine", lat: 36.31583, lng: 140.58744, near: "大洗", nearEn: "Oarai", desc: "太平洋の荒波が打ち寄せる岩礁に立つ「神磯の鳥居」で知られる絶景の古社。日の出スポットとして名高い。", descEn: "Ancient coastal shrine famed for its dramatic Kamiiso Torii gate perched on surf-swept Pacific rocks.", showMobile: false, names: {"ja":"大洗磯前神社（神磯の鳥居）","en":"Oarai Isosaki Shrine (Kamiiso Torii)","zh-TW":"大洗磯前神社（神磯鳥居）","zh-CN":"大洗矶前神社（神矶鸟居）","ko":"오아라이 이소사키 신사(가미이소 도리이)"}, descs: {"ja":"太平洋の荒波が打ち寄せる岩礁に立つ「神磯の鳥居」で知られる絶景の古社。日の出スポットとして名高い。","en":"Ancient coastal shrine famed for its dramatic Kamiiso Torii gate perched on surf-swept Pacific rocks.","zh-TW":"以矗立於太平洋激浪礁岩上的「神磯鳥居」聞名的絕景古社，日出與海浪交織的畫面極具神聖感。","zh-CN":"以矗立于太平洋激浪礁岩上的「神矶鸟居」闻名的绝景古社，日出与海浪交织的画面极具神圣感。","ko":"태평양 거친 파도가 치는 암초 위에 선 '가미이소 도리이'로 유명한 해안 고사. 일출 명소로 손꼽힌다."} },
    { id: "fukuroda_falls", name: "袋田の滝", nameEn: "Fukuroda Falls", cat: "自然・公園 / Park", lat: 36.76419, lng: 140.40736, near: "袋田", nearEn: "Fukuroda", desc: "高さ120m・幅73mの4段に落ちる日本三名瀑のひとつ。四季ごとに表情を変え冬は氷瀑にもなる。", descEn: "One of Japan's Three Great Waterfalls, cascading 120m down four rocky tiers and freezing dramatically in winter.", showMobile: false, names: {"ja":"袋田の滝","en":"Fukuroda Falls","zh-TW":"袋田瀑布","zh-CN":"袋田瀑布","ko":"후쿠로다 폭포"}, descs: {"ja":"高さ120m・幅73mの4段に落ちる日本三名瀑のひとつ。四季ごとに表情を変え冬は氷瀑にもなる。","en":"One of Japan's Three Great Waterfalls, cascading 120m down four rocky tiers and freezing dramatically in winter.","zh-TW":"高120公尺、寬73公尺分四段奔流而下的日本三大名瀑之一，四季景緻皆美，嚴冬更會化為壯觀冰瀑。","zh-CN":"高120米、宽73米分四段奔流而下的日本三大名瀑之一，四季景致皆美，严冬更会化为壮观冰瀑。","ko":"높이 120m·폭 73m의 4단 암벽을 타고 떨어지는 일본 3대 명폭 중 하나. 겨울철 빙폭으로도 유명하다."} },
    { id: "kusatsu_onsen", name: "草津温泉・湯畑", nameEn: "Kusatsu Onsen & Yubatake", cat: "温泉・リゾート / Onsen & Resort", lat: 36.62281, lng: 138.59664, near: "長野原草津口", nearEn: "Naganohara-Kusatsuguchi", desc: "自然湧出量日本一を誇る日本三名泉のひとつ。湯けむり立ち込める温泉街中心の「湯畑」が象徴。", descEn: "One of Japan's Three Great Hot Springs, centered around the steaming wooden Yubatake hot-water field.", showMobile: true, names: {"ja":"草津温泉・湯畑","en":"Kusatsu Onsen & Yubatake","zh-TW":"草津溫泉·湯畑","zh-CN":"草津温泉·汤畑","ko":"구사쓰 온천 · 유바타케"}, descs: {"ja":"自然湧出量日本一を誇る日本三名泉のひとつ。湯けむり立ち込める温泉街中心の「湯畑」が象徴。","en":"One of Japan's Three Great Hot Springs, centered around the steaming wooden Yubatake hot-water field.","zh-TW":"自然湧出量居全日本之冠的日本三大名泉，溫泉街中心蒸氣瀰漫的「湯畑」與夜間點燈最具魅力。","zh-CN":"自然涌出量居全日本之冠的日本三大名泉，温泉街中心蒸汽弥漫的「汤畑」与夜间点灯最具魅力。","ko":"자연 용출량 일본 1위를 자랑하는 일본 3대 명천. 김이 피어오르는 중심부 '유바타케'가 상징이다."} },
    { id: "ikaho_onsen", name: "伊香保温泉・石段街", nameEn: "Ikaho Onsen Stone Steps", cat: "温泉・リゾート / Onsen & Resort", lat: 36.4975, lng: 138.91778, near: "渋川", nearEn: "Shibukawa", desc: "365段の石段に沿って温泉宿や射的場・土産店が並ぶ群馬の名湯。茶褐色の「黄金の湯」が名物。", descEn: "Atmospheric Gunma hot-spring town built along 365 stone steps lined with inns, retro games and iron-rich waters.", showMobile: false, names: {"ja":"伊香保温泉・石段街","en":"Ikaho Onsen Stone Steps","zh-TW":"伊香保溫泉·石段街","zh-CN":"伊香保温泉·石段街","ko":"이카호 온천 · 돌계단 거리"}, descs: {"ja":"365段の石段に沿って温泉宿や射的場・土産店が並ぶ群馬の名湯。茶褐色の「黄金の湯」が名物。","en":"Atmospheric Gunma hot-spring town built along 365 stone steps lined with inns, retro games and iron-rich waters.","zh-TW":"沿著365階石階梯依山而建的復古溫泉街，以茶褐色「黃金之湯」、射擊遊戲攤與溫泉饅頭聞名。","zh-CN":"沿着365级石阶梯依山而建的复古温泉街，以茶褐色「黄金之汤」、射击游戏摊与温泉馒头闻名。","ko":"365개의 돌계단을 따라 료칸과 사격장, 기념품 가게가 이어진 군마의 명탕. 황갈색 '황금의 탕'이 명물이다."} },
    { id: "tomioka_silk_mill", name: "富岡製糸場", nameEn: "Tomioka Silk Mill", cat: "歴史・文化 / Heritage", lat: 36.25528, lng: 138.88778, near: "上州富岡", nearEn: "Joshu-Tomioka", desc: "1872年設立、日本の近代化を支えた世界文化遺産。木骨煉瓦造の繰糸所や繭倉庫が当時の姿のまま残る。", descEn: "UNESCO World Heritage silk-reeling factory from 1872 with remarkably preserved timber-framed brick halls.", showMobile: false, names: {"ja":"富岡製糸場","en":"Tomioka Silk Mill","zh-TW":"富岡製絲廠","zh-CN":"富冈制丝厂","ko":"도미오카 제사장"}, descs: {"ja":"1872年設立、日本の近代化を支えた世界文化遺産。木骨煉瓦造の繰糸所や繭倉庫が当時の姿のまま残る。","en":"UNESCO World Heritage silk-reeling factory from 1872 with remarkably preserved timber-framed brick halls.","zh-TW":"建於1872年、見證日本近代工業起飛的世界文化遺產，木骨紅磚繰絲所與繭倉庫保存極為完整。","zh-CN":"建于1872年、见证日本近代工业起飞的世界文化遗产，木骨红砖缫丝所与茧仓库保存极为完整。","ko":"1872년 설립되어 일본 근대화를 이끈 세계문화유산. 목골 벽돌 구조의 제사장과 누에고치 창고가 원형 그대로 남아 있다."} },
    { id: "atami_onsen_castle", name: "熱海温泉街・熱海城", nameEn: "Atami Onsen & Atami Castle", cat: "温泉・リゾート / Onsen & Resort", lat: 35.08639, lng: 139.07867, near: "熱海", nearEn: "Atami", desc: "東京から新幹線で約45分の海辺の温泉リゾート。駅前の商店街グルメと錦ヶ浦の高台に立つ熱海城が人気。", descEn: "Seaside hot-spring resort ~45 min from Tokyo by Shinkansen, featuring lively station arcades and clifftop Atami Castle.", showMobile: true, names: {"ja":"熱海温泉街・熱海城","en":"Atami Onsen & Atami Castle","zh-TW":"熱海溫泉街·熱海城","zh-CN":"热海温泉街·热海城","ko":"아타미 온천가 · 아타미성"}, descs: {"ja":"東京から新幹線で約45分の海辺の温泉リゾート。駅前の商店街グルメと錦ヶ浦の高台に立つ熱海城が人気。","en":"Seaside hot-spring resort ~45 min from Tokyo by Shinkansen, featuring lively station arcades and clifftop Atami Castle.","zh-TW":"距東京搭新幹線約45分鐘的海濱溫泉勝地，站前商店街美食雲集，錦浦高台上的熱海城俯瞰相模灣。","zh-CN":"距东京乘新干线约45分钟的海滨温泉胜地，站前商店街美食云集，锦浦高台上的热海城俯瞰相模湾。","ko":"도쿄에서 신칸센으로 약 45분 거리의 해변 온천 휴양지. 역 앞 상점가 먹거리와 절벽 위 아타미성이 인기다."} },
    { id: "karuizawa_ginza_kumoba", name: "旧軽井沢銀座・雲場池", nameEn: "Old Karuizawa Ginza & Kumoba Pond", cat: "自然・公園 / Park", lat: 36.35167, lng: 138.62694, near: "横川", nearEn: "Yokokawa", desc: "日本屈指の高原避暑地・軽井沢の定番散策エリア。老舗ベーカリーが並ぶ旧軽銀座と水鏡の雲場池が美しい。", descEn: "Classic highland resort stroll pairing historic bakeries on Old Karuizawa Ginza with mirror-like Kumoba Pond.", showMobile: true, names: {"ja":"旧軽井沢銀座・雲場池","en":"Old Karuizawa Ginza & Kumoba Pond","zh-TW":"輕井澤舊銀座·雲場池","zh-CN":"轻井泽旧银座·云场池","ko":"구 가루이자와 긴자 · 구모바 연못"}, descs: {"ja":"日本屈指の高原避暑地・軽井沢の定番散策エリア。老舗ベーカリーが並ぶ旧軽銀座と水鏡の雲場池が美しい。","en":"Classic highland resort stroll pairing historic bakeries on Old Karuizawa Ginza with mirror-like Kumoba Pond.","zh-TW":"日本最具代表性的高原避暑勝地，逛遍百年麵包店與果醬老舖林立的舊銀座通，再騎單車漫遊絕美雲場池。","zh-CN":"日本最具代表性的高原避暑胜地，逛遍百年面包店与果酱老铺林立的旧银座通，再骑单车漫游绝美云场池。","ko":"일본 대표 고원 휴양지 가루이자와의 핵심 산책 코스. 노포 베이커리 거리와 거울 같은 구모바 연못이 아름답다."} }
  ];

  // Official verified Tokyo Tourist Information Centers (GO TOKYO / JNTO Certified TICs)
  var TOURIST_INFO_CENTERS = {
    skytree: {
      name: "東京ソラマチ 1階 インフォメーションカウンター",
      nameEn: "Tokyo Solamachi 1F Information Counter",
      access: "押上駅・とうきょうスカイツリー駅直結 / Direct from Oshiage Sta.",
      hours: "平日 10:00-21:00 / 土日祝 9:30-21:00",
      services: "英語常勤・館内＆周辺観光案内 / English staff, area info",
      source: "JNTO認定TIC",
      lat: 35.71015, lng: 139.81240, near: "押上", nearEn: "Oshiage"
    },
    sensoji: {
      name: "浅草文化観光センター",
      nameEn: "Asakusa Culture Tourist Information Center",
      access: "雷門前（浅草駅 徒歩1〜2分） / Across Kaminarimon",
      hours: "9:00-20:00（年中無休）",
      services: "日英中韓対応・外貨両替・車いす貸出・授乳室・充電 / EN/ZH/KO, exchange, wheelchair",
      source: "JNTO認定TIC",
      lat: 35.71072, lng: 139.79660, near: "浅草", nearEn: "Asakusa"
    },
    tokyotower: {
      name: "東京タワー 1階総合インフォメーション",
      nameEn: "Tokyo Tower 1F Information Counter",
      access: "芝公園4-2-8（赤羽橋駅 徒歩5分） / 5 min from Akabanebashi Sta.",
      hours: "9:00-22:30（年中無休）",
      services: "英語（中韓シフト対応）・車いす貸出・バリアフリー / EN, wheelchair rental",
      source: "JNTO認定TIC",
      lat: 35.65858, lng: 139.74543, near: "赤羽橋", nearEn: "Akabanebashi"
    },
    shibuya: {
      name: "SHIBU HACHI BOX（渋谷観光案内所）",
      nameEn: "SHIBU HACHI BOX Tourist Info",
      access: "道玄坂2-1（渋谷駅ハチ公前 徒歩2分） / 2 min from Hachiko Exit",
      hours: "10:00-20:00（12/29-1/3休）",
      services: "英語常勤・車いすスロープ・街歩き＆ツアー案内 / EN staff, barrier-free ramp",
      source: "JNTO認定TIC",
      lat: 35.65902, lng: 139.70062, near: "渋谷", nearEn: "Shibuya"
    },
    gyoen: {
      name: "東京観光情報センター バスタ新宿",
      nameEn: "Tokyo Tourist Info Center (Busta Shinjuku 3F)",
      access: "バスタ新宿3階（新宿駅南口直結） / Shinjuku South Exit",
      hours: "6:30-21:00（年中無休）",
      services: "日英中韓・手荷物預かり/宅配・両替・交通券・車いす/ベビーカー貸出・無料Wi-Fi",
      source: "東京都公式",
      lat: 35.68846, lng: 139.70080, near: "新宿", nearEn: "Shinjuku"
    },
    imperial: {
      name: "TIC TOKYO（丸の内） / 東京観光情報センター 八重洲",
      nameEn: "TIC TOKYO (Marunouchi) & Tokyo TIC Yaesu",
      access: "丸の内トラストタワーN館1F（東京駅徒歩1分）・八重洲TOFROM BF",
      hours: "丸の内 10:00-19:00 / 八重洲 6:30-21:00",
      services: "日英中韓仏対応・外貨両替・Wi-Fiレンタル・無料Wi-Fi / EN/ZH/KO/FR, exchange",
      source: "JNTO / 東京都",
      lat: 35.68265, lng: 139.76955, near: "東京", nearEn: "Tokyo"
    },
    odaiba: {
      name: "お台場SKYツーリストインフォメーション",
      nameEn: "Odaiba SKY Tourist Information",
      access: "りんかい線 東京テレポート駅前広場 徒歩1分 / Tokyo Teleport Sta.",
      hours: "10:00-18:00（火・金・年末年始休）",
      services: "英語常勤・中国語対応・ベイエリア観光案内 / EN staff, bay area guidance",
      source: "JNTO認定TIC",
      lat: 35.62735, lng: 139.77915, near: "東京テレポート", nearEn: "Tokyo Teleport"
    },
    ueno: {
      name: "東京観光情報センター 京成上野",
      nameEn: "Tokyo Tourist Info Center (Keisei Ueno)",
      access: "京成上野駅改札口前（上野公園1-60） / Keisei Ueno Sta. Gate",
      hours: "9:30-18:30（年中無休）",
      services: "日英中韓対応・無料Wi-Fi・都内/全国観光＆交通アクセス案内 / EN/ZH/KO, Wi-Fi",
      source: "東京都公式",
      lat: 35.71165, lng: 139.77380, near: "上野", nearEn: "Ueno"
    },
    meiji: {
      name: "H.I.S. 原宿ツーリストインフォメーションセンター",
      nameEn: "H.I.S. Harajuku Tourist Information Center",
      access: "JR原宿駅 竹下口 徒歩1分（神宮前1-19-11 1F） / 1 min from Harajuku Sta.",
      hours: "10:00-18:00（12/31-1/1休）",
      services: "日英中・台湾語・広東語対応・手荷物一時預かり（有料）・両替・SIM/Wi-Fi・充電",
      source: "JNTO認定TIC",
      lat: 35.67140, lng: 139.70370, near: "原宿", nearEn: "Harajuku"
    },
    akiba: {
      name: "秋葉原駅前インフォメーション",
      nameEn: "Akihabara Ekimae Information",
      access: "JR秋葉原駅 徒歩1分（ソフマップAKIBA駅前館1F） / 1 min from JR Akihabara",
      hours: "12:00-17:00（年中無休）",
      services: "英語常勤・中韓翻訳・Tokyo Subway Ticket販売・SIM販売 / Subway Ticket & SIM",
      source: "JNTO認定TIC",
      lat: 35.69870, lng: 139.77205, near: "秋葉原", nearEn: "Akihabara"
    },
    haneda: {
      name: "東京観光情報センター 羽田空港",
      nameEn: "Tokyo Tourist Info Center (Haneda Airport T3)",
      access: "羽田空港第3ターミナル2階 到着ロビー / Haneda Airport T3 2F",
      hours: "24時間営業（年中無休） / Open 24/7",
      services: "日英中韓対応・無料Wi-Fi・都内アクセス＆宿泊・観光案内 / 24h EN/ZH/KO, Wi-Fi",
      source: "東京都公式",
      lat: 35.54460, lng: 139.76790, near: "羽田空港第３ターミナル", nearEn: "Haneda Airport T3"
    }
  };

  // ---------- Verified suitcase locker & luggage storage tips (official sources only) ----------
  // Sources checked 2026-12-19: JREメディア (JR東日本), グランスタ公式, GO TOKYO, 佐川急便手ぶらサービス,
  // マルチエキューブ (JR東日本スマートロジスティクス), 東急電鉄公式, 東京都交通局, 東京ソラマチ公式,
  // りんかい線公式, 羽田空港旅客ターミナル公式. No prices, locker counts or live availability are shown.
  var LOCKER_AVAIL_JA = "空き状況は現地・公式案内で確認";
  var LOCKER_AVAIL_EN = "Check availability on-site";
  var LUGGAGE_STORAGE = {
    tokyo: { st: "東京", stEn: "Tokyo", items: [
      { ja: "改札内 地下1階 グランスタ付近：大型（L）コインロッカーあり", en: "Inside gates, B1 near Gransta: large (L) coin lockers", big: true },
      { ja: "有人預かり：改札内 B1 グランスタ内クロークサービス／改札外 1F JR東日本トラベルサービスセンター クローク", en: "Staffed storage: Gransta cloak (inside gates, B1) / JR East Travel Service Center cloak (outside gates, 1F)", staffed: true }
    ], src: "JREメディア・グランスタ公式" },
    shinjuku: { st: "新宿", stEn: "Shinjuku", items: [
      { ja: "2F 改札内 南改札付近／1F 改札外 東口：大型（L）コインロッカーあり", en: "2F inside South Gate / 1F outside East Exit: large (L) coin lockers", big: true },
      { ja: "2F 改札外 新南改札 Suicaペンギン広場付近（バスタ新宿直結）：大型（L）あり", en: "2F outside New South Gate, Suica Penguin Square (connected to Busta Shinjuku): large (L)", big: true },
      { ja: "有人預かり：バスタ新宿3階 東京観光情報センター内 佐川急便サービスセンター", en: "Staffed storage: Sagawa service counter inside Tokyo Tourist Info Center, Busta Shinjuku 3F", staffed: true }
    ], src: "JREメディア・佐川急便・GO TOKYO" },
    shibuya: { st: "渋谷", stEn: "Shibuya", items: [
      { ja: "JR 改札内 ハチ公口 1・2番線行きエスカレーター付近：大型（L）コインロッカー", en: "JR inside Hachiko Gate, escalators to Platforms 1–2: large (L) coin lockers", big: true },
      { ja: "東急 B1F SHIBUYA109入口前／B2F ロッカー取扱所周辺：大型・特大型コインロッカー", en: "Tokyu B1F in front of SHIBUYA109 entrance / B2F around the locker office: large & extra-large lockers", big: true }
    ], src: "マルチエキューブ・東急電鉄公式" },
    ikebukuro: { st: "池袋", stEn: "Ikebukuro", items: [
      { ja: "改札内 中央1改札・南改札内：大型（L）コインロッカー", en: "Inside Central Gate 1 / South Gate: large (L) coin lockers", big: true },
      { ja: "改札外 東口（北）パルコ前（いけふくろう付近 階段裏ロッカールーム）：大型（L）あり", en: "Outside East Exit (north) by PARCO, locker room behind stairs near Ikefukuro owl: large (L)", big: true }
    ], src: "JREメディア" },
    shinagawa: { st: "品川", stEn: "Shinagawa", items: [
      { ja: "改札内 中央 化粧室通路：大型（L）コインロッカー（マルチエキューブ）", en: "Inside gates, central restroom corridor: large (L) coin lockers (Multi-Ecube)", big: true },
      { ja: "改札内が満杯の場合：港南口のタクシー乗り場沿いのコインロッカー", en: "If inside lockers are full: coin lockers along the Konan Exit taxi stand" }
    ], src: "マルチエキューブ・JREメディア" },
    takanawa: { st: "高輪ゲートウェイ", stEn: "Takanawa Gateway", items: [
      { ja: "改札外 THE LINKPILLAR 1 NORTH／SOUTH：大型（L）コインロッカー（マルチエキューブ）", en: "Outside gates, THE LINKPILLAR 1 NORTH / SOUTH: large (L) coin lockers (Multi-Ecube)", big: true }
    ], src: "マルチエキューブ（JR東日本スマートロジスティクス）" },
    ueno: { st: "上野", stEn: "Ueno", items: [
      { ja: "JR上野 改札内 公園口南北通路（公園改札を入って右）／不忍改札内通路：大型（L）あり", en: "JR Ueno inside Park Gate passage (turn right after the gate) / inside Shinobazu Gate passage: large (L)", big: true },
      { ja: "京成上野：改札口から京成上野駐車場へ向かう途中にコインロッカー", en: "Keisei Ueno: coin lockers on the way from the gate to the Keisei Ueno parking area" }
    ], src: "JREメディア" },
    asakusa: { st: "浅草", stEn: "Asakusa", items: [
      { ja: "都営浅草線 浅草駅 B1階 改札外コンコース（銀座線・雷門方面改札付近）：大型コインロッカー", en: "Toei Asakusa Line Asakusa Sta., B1 concourse outside gates (near Ginza Line / Kaminarimon gate): large lockers", big: true },
      { ja: "同 B1階 改札外コンコース（A2出口付近・駅務室横）にもコインロッカー", en: "Also on B1 outside-gate concourse near Exit A2 and beside the station office" }
    ], src: "東京都交通局" },
    akihabara: { st: "秋葉原", stEn: "Akihabara", items: [
      { ja: "改札外 電気街改札 東西通路ロッカールーム内：大型（L）コインロッカー", en: "Outside Electric Town Gate, locker room in the east-west passage: large (L) coin lockers", big: true },
      { ja: "改札内 2F 電気街口行きエスカレーター付近：大型（L）あり", en: "Inside gates, 2F near escalators to the Electric Town exit: large (L)", big: true }
    ], src: "マルチエキューブ" },
    oshiage: { st: "押上", stEn: "Oshiage", items: [
      { ja: "有人預かり：東京ソラマチ 1F 7番地 佐川急便 宅配便・手荷物一時預かり所（押上駅直結）", en: "Staffed storage: Sagawa luggage storage & delivery counter, Tokyo Solamachi 1F (direct from Oshiage Sta.)", staffed: true, big: true },
      { ja: "東京ソラマチ館内各所にコインロッカー（特大サイズあり）", en: "Coin lockers throughout Tokyo Solamachi (extra-large size available)", big: true }
    ], src: "東京ソラマチ公式・佐川急便" },
    haneda: { st: "羽田空港", stEn: "Haneda Airport", items: [
      { ja: "第3ターミナル 2F 到着ロビー／3F 出発ロビー：有人 手荷物一時預かり所（24時間）", en: "Terminal 3: staffed baggage storage on 2F arrivals & 3F departures lobbies (24h)", staffed: true, big: true },
      { ja: "第3ターミナル コインロッカー：2F 到着ロビー、3F 出発ロビー（南は特大あり）", en: "Terminal 3 coin lockers: 2F arrivals lobby, 3F departures lobby (south side has extra-large)", big: true },
      { ja: "第1ターミナル B1F ロビー（南）／第2ターミナル B1F ロビー（北）：手荷物一時預り所", en: "Terminal 1 B1F lobby (south) / Terminal 2 B1F lobby (north): baggage storage counters", staffed: true }
    ], src: "羽田空港旅客ターミナル公式" },
    harajuku: { st: "原宿・明治神宮前", stEn: "Harajuku / Meiji-jingumae", items: [
      { ja: "JR原宿駅 改札内 表参道改札方面通路／表参道改札外 東口エスカレーター脇：大サイズあり", en: "JR Harajuku inside gates toward Omotesando Gate / outside Omotesando Gate by east escalator: large size", big: true },
      { ja: "東京メトロ明治神宮前〈原宿〉駅 改札外 B1F 3番出口付近：大・特大サイズあり", en: "Tokyo Metro Meiji-jingumae <Harajuku> B1F outside gates near Exit 3: large & extra-large", big: true }
    ], src: "JREメディア" },
    kokusai: { st: "国際展示場", stEn: "Kokusai-Tenjijo", items: [
      { ja: "りんかい線 国際展示場駅 改札外側：大サイズコインロッカー", en: "Rinkai Line Kokusai-Tenjijo Sta., outside gates: large coin lockers", big: true },
      { ja: "りんかい線 東京テレポート駅 改札内側・改札外側：大サイズあり", en: "Rinkai Line Tokyo Teleport Sta., inside & outside gates: large size", big: true }
    ], src: "りんかい線公式" },
    teleport: { st: "東京テレポート", stEn: "Tokyo Teleport", items: [
      { ja: "りんかい線 東京テレポート駅 改札内側・改札外側：大サイズコインロッカー", en: "Rinkai Line Tokyo Teleport Sta., inside & outside gates: large coin lockers", big: true }
    ], src: "りんかい線公式" },
    akabanebashi: { st: "赤羽橋", stEn: "Akabanebashi", items: [
      { ja: "都営大江戸線 赤羽橋駅 B1階 改札外コンコース（赤羽橋口方）：大型コインロッカー", en: "Toei Oedo Line Akabanebashi Sta., B1 concourse outside gates (Akabanebashi exit side): large lockers", big: true }
    ], src: "東京都交通局" }
  };
  var LOCKER_STATION_KEYS = {
    "東京": "tokyo", "新宿": "shinjuku", "渋谷": "shibuya", "池袋": "ikebukuro", "品川": "shinagawa",
    "高輪ゲートウェイ": "takanawa", "上野": "ueno", "京成上野": "ueno", "浅草": "asakusa", "秋葉原": "akihabara",
    "押上": "oshiage", "押上〈スカイツリー前〉": "oshiage", "押上(スカイツリー前)": "oshiage",
    "羽田空港第１・第２ターミナル": "haneda", "羽田空港第３ターミナル": "haneda",
    "羽田空港第1ターミナル": "haneda", "羽田空港第2ターミナル": "haneda", "羽田空港第3ターミナル": "haneda",
    "原宿": "harajuku", "明治神宮前〈原宿〉": "harajuku",
    "国際展示場": "kokusai", "東京テレポート": "teleport", "お台場海浜公園": "teleport",
    "赤羽橋": "akabanebashi"
  };
  // Spot nearest stations without their own verified entry -> nearest verified hub (labelled as such)
  var SPOT_LOCKER_FALLBACK = {
    gyoen: { key: "shinjuku", note: "最寄り駅 新宿御苑前の最寄り確認済み拠点：新宿駅・バスタ新宿", noteEn: "Nearest verified hub to Shinjuku-gyoemmae: Shinjuku Sta. / Busta Shinjuku" }
  };

  function lockerForStation(name) {
    if (!name) return null;
    var k = LOCKER_STATION_KEYS[name];
    return k ? LUGGAGE_STORAGE[k] : null;
  }

  function lockerItemsHtml(info, limit, single) {
    var items = limit ? info.items.slice(0, limit) : info.items;
    return '<ul class="lk-list">' + items.map(function (it) {
      if (single) return '<li><span class="lk-ja">📍 ' + escHtml(lockerItemText(it)) + '</span></li>';
      return '<li><span class="lk-ja">📍 ' + it.ja + '</span><span class="lk-en">' + it.en + '</span></li>';
    }).join("") + '</ul>';
  }

  function lockerPillsHtml(info, single) {
    var big = info.items.some(function (it) { return it.big; });
    var staffed = info.items.some(function (it) { return it.staffed; });
    if (single) {
      return (big ? '<span class="lk-pill">🧳 ' + escHtml(t("lockerSuitcase")) + '</span>' : '') +
        (staffed ? '<span class="lk-pill staffed">👤 ' + escHtml(t("lockerStaffed")) + '</span>' : '');
    }
    return (big ? '<span class="lk-pill">🧳 スーツケース対応 / Suitcase OK</span>' : '') +
      (staffed ? '<span class="lk-pill staffed">👤 有人預かり / Staffed</span>' : '');
  }

  function buildLockerTip(info, stationName, roleJa, roleEn) {
    var d = document.createElement("div");
    d.className = "locker-tip";
    d.dataset.lk = Object.keys(LUGGAGE_STORAGE).filter(function (k) { return LUGGAGE_STORAGE[k] === info; })[0] || info.st;
    // T-63: "Arrival" (到着駅) was falling through to roleOrigin, so the destination locker was labelled as the origin.
    var roleKey = roleEn === "Transfer" ? "roleXfer" : roleEn === "Via" ? "roleVia" : (roleEn === "Destination" || roleEn === "Arrival") ? "roleDest" : "roleOrigin";
    var roleLbl = t(roleKey) || roleJa;
    d.innerHTML =
      '<div class="lk-head"><span class="lk-title">🧳 ' + escHtml(t("lockerTitle")) + '</span><span class="lk-role">' + escHtml(roleLbl) + '・' + escHtml(trSt(stationName, info.stEn)) + '</span></div>' +
      lockerItemsHtml(info, 2, true) +
      '<div class="lk-foot">' + lockerPillsHtml(info, true) + '<span class="lk-avail">' + escHtml(t("lockerAvail")) + '</span></div>';
    return d;
  }

  // Render segments and insert locker tips right under transfer / destination legs
  function appendSegmentsWithLockers(stepsEl, route) {
    var segments = route && route.segments ? route.segments : route;
    if (!segments || !segments.length) return;
    var shown = {};
    // Stations passed through (incl. intermediate stops) in travel order
    var passed = [];
    if (route && route.path && state.graph) {
      route.path.forEach(function (ni) {
        var n = state.graph.nodes[ni];
        if (n && passed[passed.length - 1] !== n.name) passed.push(n.name);
      });
    }
    var cursor = 0;
    // De-duplicate across chained legs (quest / stopover) already rendered in this panel
    Array.prototype.forEach.call(stepsEl.querySelectorAll(".locker-tip"), function (t) {
      if (t.dataset.lk) shown[t.dataset.lk] = true;
    });
    function emit(name, ja, en) {
      var key = LOCKER_STATION_KEYS[name];
      if (!key || shown[key]) return;
      shown[key] = true;
      stepsEl.appendChild(buildLockerTip(LUGGAGE_STORAGE[key], name, ja, en));
    }
    segments.forEach(function (seg, i) {
      var prevRail = null, nextRail = null;
      for (var pi = i - 1; pi >= 0; pi--) { if (segments[pi].type === "rail") { prevRail = segments[pi]; break; } }
      for (var ni2 = i + 1; ni2 < segments.length; ni2++) { if (segments[ni2].type === "rail") { nextRail = segments[ni2]; break; } }
      appendSegmentStep(stepsEl, seg, { prevRail: prevRail, nextRail: nextRail });
      var next = segments[i + 1];
      var isLast = i === segments.length - 1;
      if (seg.type === "xfer") {
        emit(seg.fromName, "乗換駅", "Transfer");
        if (seg.toName !== seg.fromName) emit(seg.toName, "乗換駅", "Transfer");
        return;
      }
      // advance cursor to this segment's start
      var sIdx = passed.indexOf(seg.fromName, cursor);
      if (sIdx >= 0) cursor = sIdx;
      var eIdx = passed.indexOf(seg.toName, cursor);
      var within = eIdx >= 0 ? passed.slice(cursor, eIdx + 1) : [seg.fromName, seg.toName];
      if (eIdx >= 0) cursor = eIdx;
      // Trailing walk to the destination station (e.g. 大手町 → 東京) is trimmed from segments
      if (isLast && eIdx >= 0 && eIdx < passed.length - 1) within = within.concat(passed.slice(eIdx + 1));
      within.forEach(function (nm, k) {
        var atEnd = k === within.length - 1;
        // T-63: the first station of the trip is the origin (出発駅), not a via station.
        var atOrigin = i === 0 && k === 0 && !(atEnd && isLast) && state.origin && nm === state.origin.name;
        if (atEnd && isLast) emit(nm, "到着駅", "Arrival");
        else if (atOrigin) emit(nm, "出発駅", "Origin");
        else if (atEnd && next) emit(nm, next.type === "xfer" || next.line !== seg.line ? "乗換駅" : "経由駅", next.type === "xfer" || next.line !== seg.line ? "Transfer" : "Via");
        else if (k === 0 && i > 0) emit(nm, "乗換駅", "Transfer");
        else emit(nm, "経由駅", "Via");
      });
    });
  }


  var LOCKER_SRC = {
    "JREメディア・グランスタ公式": { ja: "JREメディア・グランスタ公式", en: "JRE Media, Gransta official", "zh-TW": "JRE Media、Gransta 官方", "zh-CN": "JRE Media、Gransta 官方", ko: "JRE 미디어, 그란스타 공식" },
    "JREメディア・佐川急便・GO TOKYO": { ja: "JREメディア・佐川急便・GO TOKYO", en: "JRE Media, Sagawa Express, GO TOKYO", "zh-TW": "JRE Media、佐川急便、GO TOKYO", "zh-CN": "JRE Media、佐川急便、GO TOKYO", ko: "JRE 미디어, 사가와 익스프레스, GO TOKYO" },
    "マルチエキューブ・東急電鉄公式": { ja: "マルチエキューブ・東急電鉄公式", en: "Multi-cube, Tokyu Railways official", "zh-TW": "Multi-cube、東急電鐵官方", "zh-CN": "Multi-cube、东急电铁官方", ko: "멀티 큐브, 도큐 전철 공식" },
    "JREメディア": { ja: "JREメディア", en: "JRE Media", "zh-TW": "JRE Media", "zh-CN": "JRE Media", ko: "JRE 미디어" },
    "マルチエキューブ・JREメディア": { ja: "マルチエキューブ・JREメディア", en: "Multi-cube, JRE Media", "zh-TW": "Multi-cube、JRE Media", "zh-CN": "Multi-cube、JRE Media", ko: "멀티 큐브, JRE 미디어" },
    "マルチエキューブ（JR東日本スマートロジスティクス）": { ja: "マルチエキューブ（JR東日本スマートロジスティクス）", en: "Multi-cube (JR East Smart Logistics)", "zh-TW": "Multi-cube（JR東日本智慧物流）", "zh-CN": "Multi-cube（JR东日本智慧物流）", ko: "멀티 큐브(JR 동일본 스마트 로지스틱스)" },
    "東京都交通局": { ja: "東京都交通局", en: "Tokyo Metropolitan Bureau of Transportation", "zh-TW": "東京都交通局", "zh-CN": "东京都交通局", ko: "도쿄도 교통국" },
    "マルチエキューブ": { ja: "マルチエキューブ", en: "Multi-cube", "zh-TW": "Multi-cube", "zh-CN": "Multi-cube", ko: "멀티 큐브" },
    "東京ソラマチ公式・佐川急便": { ja: "東京ソラマチ公式・佐川急便", en: "Tokyo Solamachi official, Sagawa Express", "zh-TW": "東京晴空街道官方、佐川急便", "zh-CN": "东京晴空街道官方、佐川急便", ko: "도쿄 소라마치 공식, 사가와 익스프레스" },
    "羽田空港旅客ターミナル公式": { ja: "羽田空港旅客ターミナル公式", en: "Haneda Airport passenger terminal official", "zh-TW": "羽田機場旅客航廈官方", "zh-CN": "羽田机场旅客航站楼官方", ko: "하네다공항 여객터미널 공식" },
    "りんかい線公式": { ja: "りんかい線公式", en: "Rinkai Line official", "zh-TW": "臨海線官方", "zh-CN": "临海线官方", ko: "린카이선 공식" }
  };
  function lockerSrcText(src) {
    var m = LOCKER_SRC[src];
    if (m) return m[currentLang] || m.ja;
    return phraseI18n(src || "");
  }

  function renderSpotLocker(spotId, nearName) {
    var el = $("spotLocker");
    if (!el) return;
    var info = lockerForStation(nearName);
    var fb = SPOT_LOCKER_FALLBACK[spotId];
    var note = "";
    if (!info && fb) { info = LUGGAGE_STORAGE[fb.key]; note = '<div class="lk-note">' + escHtml(t("lockerFallback")) + '</div>'; }
    if (!info) { el.hidden = true; el.innerHTML = ""; return; }
    el.innerHTML =
      '<div class="lk-head"><span class="lk-title">🧳 ' + escHtml(t("lockerTitle")) + '</span></div>' +
      '<div class="lk-sub">' + escHtml(stationLabelFor(info.st, info.stEn)) + '</div>' +
      note +
      lockerItemsHtml(info, null, true) +
      '<div class="lk-foot">' + lockerPillsHtml(info, true) + '<span class="lk-avail">' + escHtml(t("lockerAvail")) + '</span></div>' +
      '<div class="lk-src">' + escHtml(t("srcLabel")) + ': ' + escHtml(lockerSrcText(info.src)) + '</div>';
    el.hidden = false;
  }

  function drawerLockerCardHtml(roleKey, stationName) {
    var info = lockerForStation(stationName);
    var roleLbl = t(roleKey);
    var stDisp = trSt(stationName, info && info.stEn);
    if (!info) {
      return '<div class="dlk-card empty"><div class="dlk-head"><span class="lk-role">' + escHtml(roleLbl) + '・' + escHtml(stDisp) + '</span></div>' +
        '<div class="dlk-empty">' + escHtml(t("lockerNone")) + '</div></div>';
    }
    return '<div class="dlk-card"><div class="dlk-head"><span class="lk-role">' + escHtml(roleLbl) + '・' + escHtml(stDisp) + '</span>' +
      lockerPillsHtml(info, true) + '</div>' +
      lockerItemsHtml(info, 0, true) +
      '<div class="lk-foot"><span class="lk-avail">' + escHtml(t("lockerAvail")) + '</span><span class="lk-src">' + escHtml(t("srcLabel")) + ': ' + escHtml(lockerSrcText(info.src)) + '</span></div></div>';
  }

  function renderDrawerLockers() {
    var sel = window.DKT && window.DKT.getSel ? window.DKT.getSel() : null;
    var boardSt = sel && sel.st ? sel.st : null;
    var b = $("boardLocker");
    if (b) {
      if (boardSt) {
        b.innerHTML = '<div class="dlk-sec-head"><span>🧳 ' + escHtml(t("lockerTitle")) + '</span></div>' +
          drawerLockerCardHtml("roleBoard", boardSt);
        b.hidden = false;
      } else b.hidden = true;
    }
    var a = $("altLocker");
    if (a) {
      var html = '<div class="dlk-sec-head"><span>🧳 ' + escHtml(t("lockerTitle")) + '</span></div>';
      var seen = {};
      [["roleOrigin", state.origin && state.origin.name], ["roleDest", state.dest && state.dest.name]].forEach(function (pair) {
        if (!pair[1] || seen[pair[1]]) return;
        seen[pair[1]] = true;
        html += drawerLockerCardHtml(pair[0], pair[1]);
      });
      a.innerHTML = html;
      a.hidden = false;
    }
  }


  var HUB_STATIONS = ["東京", "新宿", "渋谷", "池袋", "品川", "新橋", "国際展示場", "上野", "浅草", "秋葉原", "羽田空港第１・第２ターミナル"];

  var QUEST_I18N = {
    classic: { "zh-TW": ["經典王道巡遊", "淺草・晴空塔・東京鐵塔一線巡遊的定番觀光路線。"], "zh-CN": ["经典王道巡游", "浅草・晴空塔・东京塔一线巡游的经典观光路线。"], ko: ["클래식 하이라이트 순회", "아사쿠사·스카이트리·도쿄타워를 잇는 정석 관광 루프."] },
    shrine: { "zh-TW": ["神社・公園巡遊", "都心神社庭園與美術館的療癒散步路線。"], "zh-CN": ["神社・公园巡游", "神社与绿意公园的治愈路线。"], ko: ["신사·공원 순회", "신사와 녹음 공원을 도는 힐링 루프."] },
    neon: { "zh-TW": ["次文化＆夜景巡遊", "秋葉原到澀谷再到臨海副都心夜景的城市路線。"], "zh-CN": ["二次元＆夜景巡游", "动漫街区与东京夜景路线。"], ko: ["서브컬처＆야경 순회", "애니메이션 거리와 도쿄 야경 루프."] }
  };
  function questTitle(q) { var m = QUEST_I18N[q.id]; return currentLang === "ja" ? q.title : (m && m[currentLang] ? m[currentLang][0] : (q.titleEn || q.title)); }
  function questSub(q) { var m = QUEST_I18N[q.id]; return currentLang === "ja" ? q.sub : (m && m[currentLang] ? m[currentLang][1] : (q.subEn || q.sub)); }
  var ROUTE_COLORS = ["#00f0ff", "#e843ff", "#00ff9d"];
  var GTFS_PATHWAYS_HUBS = {
    "東京": true, "新宿": true, "池袋": true, "渋谷": true, "品川": true, "高輪ゲートウェイ": true
  };

  var TOURIST_QUESTS = {
    classic: {
      id: "classic",
      icon: "🗼",
      title: "王道ハイライト周遊",
      titleEn: "Classic Tokyo Highlights",
      sub: "下町・展望タワー・東京夜景を1本で巡る定番観光ループ。",
      subEn: "Iconic temple-to-tower loop connecting Asakusa, Skytree, and Tokyo Tower.",
      spots: ["sensoji", "skytree", "tokyotower"]
    },
    shrine: {
      id: "shrine",
      icon: "🌿",
      title: "神社・公園リラックス回遊",
      titleEn: "Shrines & Parks Oasis",
      sub: "都心の杜と庭園・美術館をゆったり巡る癒やしの街歩きルート。",
      subEn: "Green urban sanctuaries from Meiji Jingu to Shinjuku Gyoen and Ueno Park.",
      spots: ["meiji", "gyoen", "ueno"]
    },
    neon: {
      id: "neon",
      icon: "⚡",
      title: "サブカル＆夜景ネオン回遊",
      titleEn: "Pop Culture & Neon Night",
      sub: "秋葉原から渋谷、そして臨海副都心の夜景へ繋ぐ極限シティコース。",
      subEn: "Electric town, Shibuya Scramble, and Tokyo Bay waterfront night views.",
      spots: ["akiba", "shibuya", "odaiba"]
    }
  };

  function spotById(id) {
    for (var i = 0; i < TOURIST_SPOTS.length; i++) {
      if (TOURIST_SPOTS[i].id === id) return TOURIST_SPOTS[i];
    }
    return null;
  }

  var ROUTE_COLORS_QUEST = ["#00f0ff", "#e843ff", "#00ff9d"];

  var MODE_META = {
    fastest: { label: "最速", badge: "おすすめ・時短" },
    fewest: { label: "乗換少", badge: "最少乗換" },
    lesswalk: { label: "徒歩少", badge: "スーツケース・徒歩少" }
  };

  var state = {
    index: null,
    coords: null,
    map: null,
    mapReady: false,
    graph: null,
    origin: { name: "羽田空港第3ターミナル", op: "TokyoMonorail", line: "羽田空港線" },
    dest: { name: "東京", op: "JR-East", line: "山手線" },
    mode: "fastest",
    routes: [],
    activeIdx: 0,
    activeQuest: null,
    stopover: null,
    simDelayLine: null,
    bypassRoute: null,
    tilt3d: true,
    showSpots: false,
    showTics: false,
    pickerTarget: null,
    calloutMarkers: [],
    beaconMarkers: [],
    spotMarkers: [],
    ticMarkers: [],
    kantoTics: null,
    pathwaysData: null,
    ticLayersReady: false,
    ticHandlersBound: false,
    trainCorridors: [],
    animFrame: null,
    odpt: {
      proxy: "https://odpt-challenge-proxy.shinka543-odpt.workers.dev",
      coordByOpSt: {},
      trainMap: {},
      trainsCount: 0,
      trainsMatched: 0,
      trainsDelayed: 0,
      trainsUpdatedAt: null,
      trainsOk: false,
      statusItems: [],
      statusUpdatedAt: null,
      statusOk: false,
      flights: null,
      flightsOk: false,
      pollStarted: false,
      hybrid: {
        loaded: false,
        ops: [],
        stCoords: [],
        pats: [],
        patDur: [],
        cal: null,
        activeRuns: [],
        activeCount: 0,
        lastBuildMs: 0
      }
    }
  };

  function hav(lat1, lng1, lat2, lng2) {
    var R = 6371000, r = Math.PI / 180;
    var dLat = (lat2 - lat1) * r, dLng = (lng2 - lng1) * r;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  function updateClock() {
    var d = new Date(Date.now() + 9 * 3600000);
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    if ($("hudClock")) $("hudClock").textContent = p(d.getUTCHours()) + ":" + p(d.getUTCMinutes()) + ":" + p(d.getUTCSeconds()) + " JST";
  }

  // ---------- Build Transit Graph & GeoJSON from real data/index.json + data/coords.json ----------
  function buildGraph(index, coords) {
    var nodes = []; // { idx, id, name, op, opName, line, lineColor, rws, lat, lng, major }
    var byName = {};
    var byKey = {};
    var railFeatures = [];
    var stationFeatures = [];
    var allStationFeatures = [];
    var stationDotSeen = {};
    var corridors = [];

    index.operators.forEach(function (op) {
      op.lines.forEach(function (ln) {
        var lineCoords = [];
        var lineNodeIdxs = [];
        ln.stations.forEach(function (st) {
          var c = null, pickedId = null;
          for (var i = 0; i < st.ids.length; i++) {
            if (coords[st.ids[i]]) { c = coords[st.ids[i]]; pickedId = st.ids[i]; break; }
          }
          if (!c) return;
          var idx = nodes.length;
          var node = {
            idx: idx, id: pickedId, name: st.n, op: op.id, opName: op.name,
            line: ln.name, lineColor: ln.color || "#38bdf8", rws: ln.rws || [],
            lat: c[0], lng: c[1], major: !!op.major, edges: []
          };
          nodes.push(node);
          lineNodeIdxs.push(idx);
          lineCoords.push([c[1], c[0]]);
          if (!byName[st.n]) byName[st.n] = [];
          byName[st.n].push(idx);
          byKey[op.id + "|" + ln.name + "|" + st.n] = idx;

          allStationFeatures.push({
            type: "Feature",
            properties: { name: st.n, line: ln.name, op: op.id },
            geometry: { type: "Point", coordinates: [c[1], c[0]] }
          });
          // T-74: every Kanto station gets a tappable dot (was limited to major
          // operators inside the central Tokyo box, so 1,409 stations such as
          // YRP野比 / 海の公園南口 had nothing to tap below zoom 11.5).
          // Same-name platforms within ~10 m are drawn once to keep it light.
          var dotKey = st.n + "|" + c[0].toFixed(4) + "|" + c[1].toFixed(4);
          if (!stationDotSeen[dotKey]) {
            stationDotSeen[dotKey] = 1;
            var dotCore = !!(op.major && c[0] > 35.48 && c[0] < 35.88 && c[1] > 139.42 && c[1] < 139.98);
            stationFeatures.push({
              type: "Feature",
              properties: { name: st.n, line: ln.name, op: op.id, color: ln.color || "#38bdf8", core: dotCore ? 1 : 0 },
              geometry: { type: "Point", coordinates: [c[1], c[0]] }
            });
          }
        });

        // Connect consecutive stations along the line
        var speedMpm = (op.id === "JR-East" || op.id === "TWR" || op.id === "MIR") ? 720 : 580; // meters/min
        for (var k = 0; k < lineNodeIdxs.length - 1; k++) {
          var a = nodes[lineNodeIdxs[k]], b = nodes[lineNodeIdxs[k + 1]];
          var dist = hav(a.lat, a.lng, b.lat, b.lng);
          if (dist > 35000) continue; // sanity guard
          var mins = Math.max(1.2, dist / speedMpm + 0.65);
          a.edges.push({ to: b.idx, type: "rail", dist: dist, mins: mins });
          b.edges.push({ to: a.idx, type: "rail", dist: dist, mins: mins });
        }
        // Close Yamanote loop
        if (ln.name === "山手線" && lineNodeIdxs.length > 5) {
          var f = nodes[lineNodeIdxs[0]], l = nodes[lineNodeIdxs[lineNodeIdxs.length - 1]];
          var ld = hav(f.lat, f.lng, l.lat, l.lng);
          if (ld < 3500) {
            var lm = Math.max(1.5, ld / speedMpm + 0.65);
            f.edges.push({ to: l.idx, type: "rail", dist: ld, mins: lm });
            l.edges.push({ to: f.idx, type: "rail", dist: ld, mins: lm });
            lineCoords.push([f.lng, f.lat]);
          }
        }

        if (lineCoords.length >= 2) {
          var neonBg = op.major ? (ln.name.indexOf("山手") >= 0 ? "#00ff9d" : (op.id === "TokyoMetro" ? "#38bdf8" : (op.id === "Toei" ? "#c084fc" : "#2563eb"))) : "#1e3a8a";
          railFeatures.push({
            type: "Feature",
            properties: { op: op.id, line: ln.name, major: op.major ? 1 : 0, color: neonBg },
            geometry: { type: "LineString", coordinates: lineCoords }
          });
          // Keep select iconic central corridors for ambient glowing trains
          if (op.major && (ln.name === "山手線" || ln.name === "中央線快速" || ln.name === "銀座線" || ln.name === "丸ノ内線" || ln.name === "新宿線" || ln.name === "りんかい線" || ln.name === "東西線")) {
            corridors.push({ coords: lineCoords, color: neonBg });
          }
        }
      });
    });

    // Build spatial grid (~500m cells) to connect transfer edges within 450m
    var cellMap = {};
    var cellKey = function (la, ln) { return Math.floor(la * 200) + "_" + Math.floor(ln * 160); };
    nodes.forEach(function (n) {
      var ck = cellKey(n.lat, n.lng);
      if (!cellMap[ck]) cellMap[ck] = [];
      cellMap[ck].push(n.idx);
    });

    nodes.forEach(function (n) {
      var r0 = Math.floor(n.lat * 200), c0 = Math.floor(n.lng * 160);
      for (var dr = -1; dr <= 1; dr++) {
        for (var dc = -1; dc <= 1; dc++) {
          var bucket = cellMap[(r0 + dr) + "_" + (c0 + dc)];
          if (!bucket) continue;
          for (var i = 0; i < bucket.length; i++) {
            var m = nodes[bucket[i]];
            if (m.idx === n.idx) continue;
            if (m.op === n.op && m.line === n.line) continue;
            var d = hav(n.lat, n.lng, m.lat, m.lng);
            if (d <= 450 || (m.name === n.name && d <= 650)) {
              var walkMin = Math.max(2.0, d / 75 + (m.op === n.op ? 1.5 : 3.0));
              n.edges.push({ to: m.idx, type: "xfer", dist: Math.round(d), mins: walkMin, opChange: m.op !== n.op });
            }
          }
        }
      }
    });

    return {
      nodes: nodes,
      byName: byName,
      byKey: byKey,
      railGeo: { type: "FeatureCollection", features: railFeatures },
      stationGeo: { type: "FeatureCollection", features: stationFeatures },
      allStationGeo: { type: "FeatureCollection", features: allStationFeatures },
      corridors: corridors
    };
  }

  // Min-heap for fast Dijkstra over 2,567 nodes
  function runDijkstra(graph, startIdxs, goalSet, profile, edgePenalty) {
    var N = graph.nodes.length;
    var dist = new Float64Array(N);
    var prev = new Int32Array(N);
    var prevEdge = new Array(N);
    for (var i = 0; i < N; i++) { dist[i] = 1e18; prev[i] = -1; }

    var heap = [];
    function push(c, u) {
      heap.push([c, u]);
      var idx = heap.length - 1;
      while (idx > 0) {
        var p = (idx - 1) >> 1;
        if (heap[p][0] <= heap[idx][0]) break;
        var tmp = heap[p]; heap[p] = heap[idx]; heap[idx] = tmp; idx = p;
      }
    }
    function pop() {
      var top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        var idx = 0, len = heap.length;
        while (true) {
          var l = idx * 2 + 1, r = l + 1, s = idx;
          if (l < len && heap[l][0] < heap[s][0]) s = l;
          if (r < len && heap[r][0] < heap[s][0]) s = r;
          if (s === idx) break;
          var t = heap[s]; heap[s] = heap[idx]; heap[idx] = t; idx = s;
        }
      }
      return top;
    }

    startIdxs.forEach(function (s) { dist[s] = 0; push(0, s); });

    var bestGoal = -1;
    while (heap.length) {
      var cur = pop(), d = cur[0], u = cur[1];
      if (d > dist[u]) continue;
      if (goalSet[u]) { bestGoal = u; break; }
      var node = graph.nodes[u];
      var edges = node.edges;
      for (var k = 0; k < edges.length; k++) {
        var e = edges[k];
        var w = e.mins;
        if (e.type === "xfer") {
          if (profile === "fastest") w = e.mins + 3.5;
          else if (profile === "cheapest") w = e.mins + (e.opChange ? 22 : 4);
          else if (profile === "fewest") w = e.mins + 20;
          else if (profile === "lesswalk") w = e.mins + e.dist * 0.08 + 2.5;
        } else {
          if (edgePenalty && edgePenalty[u + "_" + e.to]) w *= edgePenalty[u + "_" + e.to];
        }
        var nd = d + w;
        if (nd < dist[e.to]) {
          dist[e.to] = nd;
          prev[e.to] = u;
          prevEdge[e.to] = e;
          push(nd, e.to);
        }
      }
    }

    if (bestGoal < 0) return null;
    var path = [], edgesUsed = [];
    var curNode = bestGoal;
    while (curNode >= 0) {
      path.push(curNode);
      if (prevEdge[curNode]) edgesUsed.push(prevEdge[curNode]);
      curNode = prev[curNode];
    }
    path.reverse();
    edgesUsed.reverse();
    return summarizeRoute(graph, path, edgesUsed, profile);
  }

  function summarizeRoute(graph, path, edgesUsed, profile) {
    var segments = [];
    var curSeg = null;
    var totalMin = 0, walkM = 0, transfers = 0;
    var ops = {};

    for (var i = 0; i < edgesUsed.length; i++) {
      var u = graph.nodes[path[i]], v = graph.nodes[path[i + 1]], e = edgesUsed[i];
      totalMin += e.mins;
      if (e.type === "rail") {
        ops[u.op] = true;
        if (!curSeg || curSeg.type !== "rail" || curSeg.op !== u.op || curSeg.line !== u.line) {
          curSeg = {
            type: "rail", op: u.op, opName: u.opName, line: u.line, lineColor: u.lineColor,
            rws: u.rws, fromName: u.name, toName: v.name, fromId: u.id, toId: v.id, stops: 1, mins: e.mins,
            stations: [u.name], coords: [[u.lng, u.lat], [v.lng, v.lat]]
          };
          segments.push(curSeg);
        } else {
          curSeg.toName = v.name;
          curSeg.toId = v.id;
          curSeg.mins += e.mins;
          curSeg.stops++;
          curSeg.stations.push(v.name);
          curSeg.coords.push([v.lng, v.lat]);
        }
      } else {
        walkM += e.dist;
        // Only count as a real transfer if surrounded by rail legs
        segments.push({
          type: "xfer", fromName: u.name, toName: v.name, dist: e.dist, mins: e.mins,
          coords: [[u.lng, u.lat], [v.lng, v.lat]]
        });
        curSeg = null;
      }
    }

    // Trim leading/trailing pure-walk transfers if origin/dest had multiple station nodes
    while (segments.length && segments[0].type === "xfer") { walkM -= segments[0].dist; segments.shift(); }
    while (segments.length && segments[segments.length - 1].type === "xfer") { walkM -= segments[segments.length - 1].dist; segments.pop(); }
    transfers = segments.filter(function (s) { return s.type === "xfer"; }).length;

    var fullCoords = [];
    segments.forEach(function (s) {
      s.coords.forEach(function (pt) {
        if (!fullCoords.length || fullCoords[fullCoords.length - 1][0] !== pt[0] || fullCoords[fullCoords.length - 1][1] !== pt[1]) {
          fullCoords.push(pt);
        }
      });
    });

    var lineSig = segments.filter(function (s) { return s.type === "rail"; }).map(function (s) { return s.op + ":" + s.line; }).join(">");
    var railLegs = segments.filter(function (s) { return s.type === "rail"; });
    return {
      profile: profile,
      sig: lineSig,
      estMin: Math.max(2, Math.round(totalMin)),
      transfers: transfers,
      walkM: Math.max(0, Math.round(walkM)),
      opCount: Object.keys(ops).length,
      segments: segments,
      railLegs: railLegs,
      fullCoords: fullCoords,
      path: path
    };
  }

  function runLegBetween(fromName, toName, profile, edgePenalty) {
    var g = state.graph;
    if (!g || fromName === toName) return null;
    var sNodes = g.byName[fromName] || [];
    var dNodes = g.byName[toName] || [];
    if (!sNodes.length || !dNodes.length) return null;
    var goalSet = {};
    dNodes.forEach(function (idx) { goalSet[idx] = true; });
    return runDijkstra(g, sNodes, goalSet, profile || state.mode, edgePenalty || null);
  }

  function computeQuestRoutes(quest) {
    var spots = quest.spots.map(spotById).filter(Boolean);
    var legs = [];
    for (var i = 0; i < spots.length - 1; i++) {
      var r = runLegBetween(spots[i].near, spots[i + 1].near, state.mode, null);
      if (r && r.fullCoords.length >= 2) {
        r.color = ROUTE_COLORS_QUEST[i % ROUTE_COLORS_QUEST.length];
        r.badge = "区間" + (i + 1) + "：" + spotName(spots[i]).slice(0, currentLang === "en" ? 12 : 6) + "→";
        r.questLegIdx = i;
        r.fromSpot = spots[i];
        r.toSpot = spots[i + 1];
        r.calloutCoord = r.fullCoords[Math.floor(r.fullCoords.length * 0.5)];
        legs.push(r);
      }
    }
    return legs;
  }

  function computeStopoverRoutes(spot) {
    var r1 = runLegBetween(state.origin.name, spot.near, state.mode, null);
    var r2 = runLegBetween(spot.near, state.dest.name, state.mode, null);
    var legs = [];
    if (r1 && r1.fullCoords.length >= 2) {
      r1.color = "#00f0ff";
      r1.badge = "① 寄り道へ";
      r1.calloutCoord = r1.fullCoords[Math.floor(r1.fullCoords.length * 0.5)];
      legs.push(r1);
    }
    if (r2 && r2.fullCoords.length >= 2) {
      r2.color = "#ffd166";
      r2.badge = "② 目的地へ";
      r2.calloutCoord = r2.fullCoords[Math.floor(r2.fullCoords.length * 0.5)];
      legs.push(r2);
    }
    return legs;
  }

  function findEnRouteStopovers(route) {
    if (!route || !route.fullCoords || route.fullCoords.length < 2) return [];
    var hits = [];
    TOURIST_SPOTS.forEach(function (spot) {
      if (spot.near === state.origin.name || spot.near === state.dest.name) return;
      if (state.stopover && state.stopover.id === spot.id) return;
      var minD = 1e9;
      for (var i = 0; i < route.fullCoords.length; i++) {
        var pt = route.fullCoords[i];
        var d = hav(spot.lat, spot.lng, pt[1], pt[0]);
        if (d < minD) minD = d;
      }
      if (minD <= 2600) {
        hits.push({ spot: spot, dist: Math.round(minD) });
      }
    });
    hits.sort(function (a, b) { return a.dist - b.dist; });
    return hits.slice(0, 2);
  }

  function computeBypassRoute(avoidOp, avoidLine) {
    var g = state.graph;
    if (!g || !avoidOp || !avoidLine) return null;
    var pen = {};
    for (var u = 0; u < g.nodes.length; u++) {
      var nu = g.nodes[u];
      if (nu.op !== avoidOp || nu.line !== avoidLine) continue;
      var adj = nu.edges || [];
      for (var j = 0; j < adj.length; j++) {
        var v = adj[j].to;
        if (g.nodes[v].op === avoidOp && g.nodes[v].line === avoidLine) {
          pen[u + "_" + v] = 500;
        }
      }
    }
    var r = runLegBetween(state.origin.name, state.dest.name, "fastest", pen);
    if (!r) return null;
    // Check if it actually avoided the line
    var stillUses = r.railLegs.some(function (l) { return l.op === avoidOp && l.line === avoidLine; });
    if (stillUses) return null;
    r.color = "#00ff9d";
    r.badge = "迂回ルート";
    r.calloutCoord = r.fullCoords[Math.floor(r.fullCoords.length * 0.5)];
    return r;
  }

  function assignRouteBadges(found) {
    if (!found || !found.length) return;
    var badgeByProfile = { fastest: t("badgeFastest"), fewest: t("badgeFewest"), lesswalk: t("badgeMinWalk") };
    var seen = {};
    found.forEach(function (r, idx) {
      // T-56: keep the profile colour even when only the selected route is
      // returned (idx is then 0); colour was assigned on the full list.
      if (!r.color) r.color = ROUTE_COLORS[idx % ROUTE_COLORS.length];
      var base = badgeByProfile[r.profile] || t("badgeAlt");
      // Same corridor as an earlier profile -> say so. The flag survives
      // language switches, when only the selected route remains to re-badge.
      if (seen[r.sig]) r.sameRoute = true;
      r.badge = r.sameRoute ? base + "・" + t("badgeSameRoute") : base;
      seen[r.sig] = true;
    });
  }

  // ---------- T-63: suspended-line awareness for route recommendations ----------
  function isSuspendedStatusText(st, txt) {
    return rail.suspended({ status: st || "", text: txt || "" });
  }
  function suspendedLinesForRoute(r) {
    var out = [], seen = {};
    if (!r || !r.railLegs) return out;
    var items = odptStatusItems();
    r.railLegs.forEach(function (leg) {
      var key = leg.op + "|" + leg.line;
      if (seen[key]) return;
      var hit = false;
      if (state.simDelayLine && state.simDelayLine.op === leg.op && state.simDelayLine.line === leg.line) hit = true;
      var rws = leg.rws || [];
      if (!hit) {
        for (var j = 0; j < items.length && !hit; j++) {
          var o = items[j];
          if (!o || !o.rw) continue;
          var rwKey = rail.railway(o.rw);
          if (!rail.has(rws, rwKey)) continue;
          var st = (o.status && (o.status.ja || o.status.en)) || (typeof o.status === "string" ? o.status : "");
          var txt = (o.text && (o.text.ja || o.text.en)) || (typeof o.text === "string" ? o.text : "");
          if (rail.suspended(o)) hit = true;
        }
      }
      if (!hit) {
        var live = window.DKT && window.DKT.getLive ? window.DKT.getLive() : null;
        if (live && live.info) {
          var routeInfos = rail.expand(live.info, railIndex(), false);
          for (var i = 0; i < routeInfos.length && !hit; i++) {
            var x = routeInfos[i];
            if (!x || !x.railway || !rail.has(rws, x.railway)) continue;
            var lst = (x.status && x.status.ja) || x.label || "";
            var ltxt = (x.text && x.text.ja) || "";
            if (rail.suspended(x)) hit = true;
          }
        }
      }
      if (hit) { seen[key] = true; out.push({ op: leg.op, line: leg.line }); }
    });
    return out;
  }
  function annotateSuspensions(list) {
    (list || []).forEach(function (r) { r.suspendedLines = suspendedLinesForRoute(r); });
  }
  // Prefer an unaffected candidate when the selected profile's route uses a suspended line.
  function preferUnaffectedRoute(found, selected) {
    annotateSuspensions(found);
    state.suspAlt = null;
    if (!selected || !selected.suspendedLines || !selected.suspendedLines.length) return selected;
    var alt = null;
    for (var i = 0; i < found.length; i++) {
      var c = found[i];
      if (c !== selected && (!c.suspendedLines || !c.suspendedLines.length)) { alt = c; break; }
    }
    if (!alt) {
      // try a bypass avoiding the first suspended line
      var sl = selected.suspendedLines[0];
      var byp = computeBypassRoute(sl.op, sl.line);
      if (byp) {
        annotateSuspensions([byp]);
        if (!byp.suspendedLines.length) { byp.badge = t("suspAltBadge"); alt = byp; }
      }
    }
    if (alt) {
      alt.suspReplaced = selected.suspendedLines;
      state.suspAlt = alt;
      return alt;
    }
    return selected;
  }

  function computeCandidateRoutes() {
    if (state.activeQuest) {
      return computeQuestRoutes(state.activeQuest);
    }
    if (state.stopover) {
      return computeStopoverRoutes(state.stopover);
    }
    var g = state.graph;
    if (!g) return [];
    var sNodes = g.byName[state.origin.name] || [];
    var dNodes = g.byName[state.dest.name] || [];
    if (!sNodes.length || !dNodes.length || state.origin.name === state.dest.name) return [];

    var goalSet = {};
    dNodes.forEach(function (idx) { goalSet[idx] = true; });

    // T-56: compute all three profiles (最速/乗換少/徒歩少) so a same-corridor
    // result can be badged 同じルート, but return only the selected tab's
    // route: the left column shows a single card whose content, detail list
    // and map line switch with the tab. The other cards are removed, not hidden.
    var order = ["fastest", "fewest", "lesswalk"];
    var found = [];
    var seenSig = {};

    order.forEach(function (prof) {
      var r = runDijkstra(g, sNodes, goalSet, prof, null);
      if (r && r.fullCoords.length >= 2) {
        r.profile = prof;
        seenSig[r.sig] = true;
        found.push(r);
      }
    });

    // If fewer than 3 distinct corridors, perturb edges from route 0 to surface genuine alternatives
    var tries = 0;
    while (found.length < 3 && found.length > 0 && tries < 3) {
      tries++;
      var pen = {};
      found.forEach(function (fr) {
        for (var i = 0; i < fr.path.length - 1; i++) {
          pen[fr.path[i] + "_" + fr.path[i + 1]] = 1.75 + tries * 0.35;
        }
      });
      var alt = runDijkstra(g, sNodes, goalSet, tries === 1 ? "fewest" : "lesswalk", pen);
      if (alt && alt.fullCoords.length >= 2 && !seenSig[alt.sig] && alt.estMin <= found[0].estMin * 1.45) {
        seenSig[alt.sig] = true;
        alt.profile = tries === 1 ? "fewest" : "lesswalk";
        found.push(alt);
      } else break;
    }

    // Badge/colour on the full profile-ordered list first, so the selected
    // route keeps its profile badge (最短・おすすめ / 最少乗換 / 徒歩最小),
    // its profile colour, and the 同じルート suffix when applicable.
    found = found.slice(0, 3);
    assignRouteBadges(found);

    // T-56: single card — keep only the selected tab's route (default 最速).
    // Fall back to the first route if that profile produced nothing.
    var selected = null;
    for (var si = 0; si < found.length; si++) {
      if (found[si].profile === state.mode) { selected = found[si]; break; }
    }
    selected = preferUnaffectedRoute(found, selected || found[0] || null);
    found = selected ? [selected] : found.slice(0, 1);

    // Pick well-separated callout points on each route so floating HUD cards never collide
    var pickedPts = [];
    found.forEach(function (r, idx) {
      var pts = r.fullCoords;
      var bestPt = pts[Math.floor(pts.length * (idx === 0 ? 0.48 : (idx === 1 ? 0.32 : 0.68)))];
      var bestScore = -1;
      var iMin = Math.max(1, Math.floor(pts.length * 0.22)), iMax = Math.min(pts.length - 2, Math.ceil(pts.length * 0.78)); for (var i = iMin; i <= iMax; i++) {
        var pt = pts[i];
        var minD = 1e9;
        pickedPts.forEach(function (p) {
          var d = hav(pt[1], pt[0], p[1], p[0]);
          if (d < minD) minD = d;
        });
        // Prefer points near middle 25%-75% of the route
        var frac = i / (pts.length - 1);
        var centerBonus = 1 - Math.abs(frac - 0.5) * 1.1;
        var score = (pickedPts.length ? minD : 1000) * (0.6 + centerBonus);
        if (score > bestScore) { bestScore = score; bestPt = pt; }
      }
      r.calloutCoord = bestPt;
      pickedPts.push(bestPt);
    });

    return found;
  }

  // ---------- Live Disruption Helper (real ODPT TrainInformation + live service feed + Yahoo) ----------
  function isNormalStatusText(st, txt) {
    return rail.tier({ status: st || "", text: txt || "" }) === "normal";
  }

  function odptAbnormalItems() {
    var items = odptStatusItems();
    var out = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it) continue;
      var stJa = (it.status && (it.status.ja || it.status.en)) || (typeof it.status === "string" ? it.status : "");
      var txJa = (it.text && (it.text.ja || it.text.en)) || (typeof it.text === "string" ? it.text : "");
      if (rail.tier(it) === "normal") continue;
      out.push({
        op: (it.op || "").replace("odpt.Operator:", ""),
        rw: rail.railway(it.rw),
        status: stJa || "運行情報あり",
        text: txJa || stJa
      });
    }
    return out;
  }

  function lineDisruption(rws) {
    if (!rws || !rws.length) return null;
    var odptItems = odptStatusItems();
    for (var j = 0; j < odptItems.length; j++) {
      var o = odptItems[j];
      if (!o || !o.rw) continue;
      var rwKey = rail.railway(o.rw);
      if (rail.has(rws, rwKey)) {
        var st = (o.status && (o.status.ja || o.status.en)) || (typeof o.status === "string" ? o.status : "");
        var txt = (o.text && (o.text.ja || o.text.en)) || (typeof o.text === "string" ? o.text : "");
        if (rail.tier(o) === "normal") continue;
        return { label: st || "遅延・運行情報", text: txt, source: "ODPT" };
      }
    }
    var live = window.DKT && window.DKT.getLive ? window.DKT.getLive() : null;
    if (!live || !live.info || !live.info.length) return null;
    var liveInfos = rail.expand(live.info, railIndex(), false);
    for (var i = 0; i < liveInfos.length; i++) {
      var x = liveInfos[i];
      if (!x || !x.railway) continue;
      if (rail.has(rws, x.railway)) {
        var ltxt = rail.loc(x.text);
        var lst = rail.loc(x.status) || x.label || "";
        if (rail.tier(x) === "normal") continue;
        return { label: x.label || lst || "運行情報あり", text: ltxt, source: "DKT" };
      }
    }
    return null;
  }

  // T-51: per-train delay shown on the departure board for the selected station/line.
  // TrainInformation can say 平常運転 while individual trains run 2-4 min late;
  // the button/banner must not contradict the board.
  function boardDelayForSel() {
    var dkt = window.DKT;
    if (!dkt || !dkt.getBoardState || !dkt.getSel) return 0;
    var bs = dkt.getBoardState(), sel = dkt.getSel();
    if (!bs || !sel || bs.maxDelay == null) return 0;
    if (bs.op !== sel.op || bs.line !== sel.line || bs.st !== sel.st) return 0;
    return bs.maxDelay >= 1 ? bs.maxDelay : 0;
  }

  function updateLiveStatusBadge() {
    var dkt = window.DKT;
    var sel = dkt && dkt.getSel ? dkt.getSel() : null;
    var l = sel && sel.lineObj;
    var live = dkt && dkt.getLive ? dkt.getLive() : null;
    var dot = $("liveDot"), txt = $("livePillText");
    if (!dot || !txt) return;
    var cls, label;
    if ((!live || !live.at) && !state.odpt.statusOk) {
      cls = "live-dot ok"; label = "確認中";
    } else {
      var alert = l ? lineDisruption(l.rws) : null;
      var bDelay = boardDelayForSel();
      if (alert) { cls = "live-dot warn"; label = alert.label.slice(0, 6); }
      else if (bDelay) { cls = "live-dot warn"; label = t("statusDelayMin", { m: bDelay }); }
      else { cls = "live-dot ok"; label = t("statusNormal"); }
    }
    // T-52: this runs on every live/board event; skip DOM writes when unchanged
    if (dot.className !== cls) dot.className = cls;
    if (txt.textContent !== label) txt.textContent = label;
  }

  // ---------- MapLibre 3D Neon Map Setup ----------
  function webglAvailable() {
    try {
      if (!window.WebGLRenderingContext) return false;
      var c = document.createElement("canvas");
      return !!(c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl"));
    } catch (e) { return false; }
  }

  function initMap() {
    if (!window.maplibregl || !webglAvailable()) {
      window.DKT_MAP_FAIL = "webgl";
      window.dispatchEvent(new CustomEvent("dkt-map-fail", { detail: { reason: "webgl" } }));
      return;
    }
    var isMobileGpu = (window.matchMedia && window.matchMedia("(max-width: 899px), (pointer: coarse)").matches) || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent || "");
    state.isMobileGpu = isMobileGpu;
    var map;
    try {
      map = new maplibregl.Map({
      container: "map",
      style: "https://tiles.openfreemap.org/styles/dark",
      center: [139.705, 35.698],
      zoom: 11.4,
      pitch: 56,
      bearing: -16,
      pixelRatio: Math.min(window.devicePixelRatio || 1, isMobileGpu ? 1.75 : 2),
      maxTileCacheSize: isMobileGpu ? 28 : 120,
      antialias: !isMobileGpu,
      maxPitch: 68
      });
    } catch (e) {
      window.DKT_MAP_FAIL = "webgl";
      window.dispatchEvent(new CustomEvent("dkt-map-fail", { detail: { reason: "webgl" } }));
      return;
    }

    state.map = map;
    window._dktMap = map;
    bindCompassMap(map);
    // T-71: dynamic metric scale bar (bottom-right, left of the OSM chip)
    try { map.addControl(new maplibregl.ScaleControl({ maxWidth: (window.innerWidth < 900 ? 80 : 110), unit: "metric" }), "bottom-right"); } catch (e) {}

    map.on("load", function () {
      state.mapReady = true;
      try {
        var layers = map.getStyle().layers || [];
        layers.forEach(function (ly) {
          if (ly.type === "background") map.setPaintProperty(ly.id, "background-color", "#040814");
          if (ly.id.indexOf("water") >= 0 && ly.type === "fill") map.setPaintProperty(ly.id, "fill-color", "#06152d");
          if (ly.type === "symbol") map.setLayoutProperty(ly.id, "visibility", "none");
        });
        if (map.getSource("openmaptiles")) {
          map.addLayer({
            id: "cyber-3d-buildings",
            source: "openmaptiles",
            "source-layer": "building",
            type: "fill-extrusion",
            minzoom: isMobileGpu ? 13 : 11.5,
            paint: {
              "fill-extrusion-color": "#0d1f42",
              "fill-extrusion-height": ["coalesce", ["get", "render_height"], 14],
              "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
              "fill-extrusion-opacity": 0.72
            }
          });
        }
      } catch (e) {}
      setupMapLayers();
      renderTouristSpots();
      renderTicMarkers();
      recalcAndRender(true);
      setupHanedaRadarLayer(map);
      setupAirportMarkers(map);
      map.on("movestart", function () { state.mapMoving = true; });
      map.on("moveend", function () { state.mapMoving = false; });
      map.once("render", function () { if (window.DKT_HIDE_SPLASH) window.DKT_HIDE_SPLASH(); });
      setTimeout(function () { if (window.DKT_HIDE_SPLASH) window.DKT_HIDE_SPLASH(); }, 450);
      requestAnimationFrame(function () {
        setTimeout(function () {
          startOdptPolling();
          loadPathwaysData();
        }, 400);
      });
      if (window.DKT_LASTMILE && window.DKT_LASTMILE.init) {
        window.DKT_LASTMILE.init(map, function () {
          if (gps && gps.on && gps.pos) return { lat: gps.pos.lat, lng: gps.pos.lng, kind: "gps" };
          if (state.graph && state.origin && state.graph.byName[state.origin.name]) {
            var on = state.graph.nodes[state.graph.byName[state.origin.name][0]];
            if (on) return { lat: on.lat, lng: on.lng, kind: "origin" };
          }
          var c = map.getCenter();
          return { lat: c.lat, lng: c.lng, kind: "center" };
        });
      }
      map.on("moveend", scheduleSpotDeclutter);
      map.on("zoomend", scheduleSpotDeclutter);
      startTrainAnimation();
      setupTapInteractions(map);
    });
  }

  function setupMapLayers() {
    var map = state.map, g = state.graph;
    if (!map || !g) return;

    map.addSource("rail-bg", { type: "geojson", data: g.railGeo });
    map.addSource("station-bg", { type: "geojson", data: g.stationGeo });
    map.addSource("station-all-src", { type: "geojson", data: g.allStationGeo || g.stationGeo });
    map.addSource("routes-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addSource("route-nodes-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addSource("trains-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });

    // Background Tokyo rail network (subtle neon circuit board)
    map.addLayer({
      id: "rail-bg-glow",
      type: "line",
      source: "rail-bg",
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": ["get", "color"],
        "line-width": ["case", ["==", ["get", "major"], 1], 5.5, 2.5],
        "line-blur": 4,
        "line-opacity": ["case", ["==", ["get", "major"], 1], 0.24, 0.1]
      }
    });
    map.addLayer({
      id: "rail-bg-core",
      type: "line",
      source: "rail-bg",
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": ["get", "color"],
        "line-width": ["case", ["==", ["get", "major"], 1], 1.4, 0.7],
        "line-opacity": ["case", ["==", ["get", "major"], 1], 0.42, 0.18]
      }
    });
    map.addLayer({
      id: "station-bg-dots",
      type: "circle",
      source: "station-bg",
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"],
          10, ["case", ["==", ["get", "core"], 0], 1.0, 1.4],
          14, ["case", ["==", ["get", "core"], 0], 2.4, 3.2]],
        "circle-color": "#7fd8ff",
        "circle-opacity": ["case", ["==", ["get", "core"], 0], 0.32, 0.42],
        "circle-blur": 0.3
      }
    });

    // Multi-layer NEON GLOW for candidate routes
    map.addLayer({
      id: "routes-outer-glow",
      type: "line",
      source: "routes-src",
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": ["get", "color"],
        "line-width": ["case", ["==", ["get", "active"], 1], 20, 12],
        "line-blur": 11,
        "line-opacity": ["case", ["==", ["get", "active"], 1], 0.58, 0.28]
      }
    });
    map.addLayer({
      id: "routes-mid-glow",
      type: "line",
      source: "routes-src",
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": ["get", "color"],
        "line-width": ["case", ["==", ["get", "active"], 1], 8.5, 5],
        "line-blur": 3,
        "line-opacity": ["case", ["==", ["get", "active"], 1], 0.88, 0.52]
      }
    });
    map.addLayer({
      id: "routes-core",
      type: "line",
      source: "routes-src",
      layout: { "line-join": "round", "line-cap": "round" },
      paint: {
        "line-color": "#f4fdff",
        "line-width": ["case", ["==", ["get", "active"], 1], 2.8, 1.6],
        "line-opacity": ["case", ["==", ["get", "active"], 1], 0.96, 0.65]
      }
    });

    // Glowing station nodes on candidate routes
    map.addLayer({
      id: "route-nodes-halo",
      type: "circle",
      source: "route-nodes-src",
      paint: {
        "circle-radius": ["case", ["==", ["get", "xfer"], 1], 10, 6],
        "circle-color": ["get", "color"],
        "circle-blur": 0.65,
        "circle-opacity": 0.72
      }
    });
    map.addLayer({
      id: "route-nodes-core",
      type: "circle",
      source: "route-nodes-src",
      paint: {
        "circle-radius": ["case", ["==", ["get", "xfer"], 1], 4.2, 2.5],
        "circle-color": "#ffffff",
        "circle-stroke-width": 1.6,
        "circle-stroke-color": ["get", "color"]
      }
    });

    // Hybrid trains: Live ODPT (solid bright neon core) + Timetable-based (translucent neon ring)
    map.addLayer({
      id: "trains-glow",
      type: "circle",
      source: "trains-src",
      paint: {
        "circle-radius": [
          "+",
          ["case",
            ["==", ["get", "delayed"], 1], 11,
            ["==", ["get", "live"], 0], 6.8,
            ["==", ["get", "moving"], 1], 8.5,
            6.5
          ],
          ["*", ["coalesce", ["get", "pulse"], 0], 3.0]
        ],
        "circle-color": ["get", "color"],
        "circle-blur": 0.85,
        "circle-opacity": ["case", ["==", ["get", "delayed"], 1], 0.9, ["==", ["get", "live"], 1], 0.74, 0.46]
      }
    });
    map.addLayer({
      id: "trains-core",
      type: "circle",
      source: "trains-src",
      paint: {
        "circle-radius": ["case", ["==", ["get", "delayed"], 1], 3.8, ["==", ["get", "live"], 0], 2.5, ["==", ["get", "moving"], 1], 3.0, 2.5],
        "circle-color": ["case", ["==", ["get", "delayed"], 1], "#fff6cc", ["==", ["get", "live"], 1], "#ffffff", "#0b1736"],
        "circle-stroke-width": ["case", ["==", ["get", "live"], 1], 1.1, 1.6],
        "circle-stroke-color": ["get", "color"],
        "circle-opacity": ["case", ["==", ["get", "live"], 1], 0.98, 0.88]
      }
    });

    // T-59 (replaces T-58): tap a station on the map -> floating LED small
    // panel for that station/line; the big board drawer opens only from the
    // panel's 詳細 button, so browsing stations does not mean repeatedly
    // opening/closing the drawer. Tapping another station just swaps the
    // panel content; tapping empty map closes it. GPS approach uses the
    // same panel (auto), so the two do not fight.
    // Guards: zoom >= 11 (below that station dots are too dense to tap
    // reliably), and clicks that hit another interactive layer (bus stop,
    // toilet, TIC, bike, plane) belong to that layer's own handler.
    if (!map._dktStationTapBound) {
      map._dktStationTapBound = true;
      var OTHER_LAYERS = ["toei-buses-squares", "toei-busstop-icons", "toilet-points",
        "toilet-clusters", "toilet-cluster-count", "tic-points", "tic-clusters",
        "tic-cluster-count", "bike-points", "bike-clusters", "bike-cluster-count",
        "haneda-planes-layer", "conv-points", "airport-bus-stops",
        "airport-terminals-layer", "airport-terminals-labels",
        "kanto-busstop-icons", "mh-card-points"];
      var STATION_LAYERS = ["station-mini-labels", "station-mini-icons",
        "route-nodes-core", "station-bg-dots"];
      map.on("click", function (e) {
        // Station icons tappable only at 600m scale or closer (zoom >= 13.5).
        if (map.getZoom() < 13.5) return;
        var tol = 14; // px touch tolerance around the tap point
        var box = [[e.point.x - tol, e.point.y - tol], [e.point.x + tol, e.point.y + tol]];
        var others = OTHER_LAYERS.filter(function (id) { return map.getLayer(id) && vehicleLayerTapEnabled(map, id); });
        if (others.length && map.queryRenderedFeatures(box, { layers: others }).length) return;
        // T-74: only the train dot itself (tight ~7px box) takes priority; the
        // wide trains-glow halo no longer swallows taps on a nearby station.
        if (map.getLayer("trains-core") && map.getZoom() >= TRAIN_TAP_MIN_ZOOM) {
          var tTol = 7;
          var tBox = [[e.point.x - tTol, e.point.y - tTol], [e.point.x + tTol, e.point.y + tTol]];
          if (map.queryRenderedFeatures(tBox, { layers: ["trains-core"] }).length) return;
        }
        var layers = STATION_LAYERS.filter(function (id) { return map.getLayer(id); });
        if (!layers.length) return;
        var feats = map.queryRenderedFeatures(box, { layers: layers });
        var best = null, bestD = Infinity;
        feats.forEach(function (f) {
          var p = f.properties || {};
          if (!p.name || !f.geometry || f.geometry.type !== "Point") return;
          var pt = map.project(f.geometry.coordinates);
          var d = Math.hypot(pt.x - e.point.x, pt.y - e.point.y);
          // Prefer features that carry op/line (exact platform) on ties.
          if (p.op && p.line) d -= 2;
          if (d < bestD) { bestD = d; best = p; }
        });
        if (!best) {
          // T-59: tap on empty map closes the small panel (and suppresses
          // GPS auto re-open for that station until the user moves away).
          if (mapBoardStation) { dismissedAutoBoardStationKey = mapBoardStation.key; hideMapBoard(); }
          return;
        }
        var name = best.name, op = best.op || null, line = best.line || null;
        if (!op || !line) {
          // Merged hub icon/label: pick the planned route's line if this
          // station is on it, else the first hub option for the name.
          var opts = hubLineOptions(name);
          var planned = plannedLegForHub(opts);
          var chosen = planned || opts.filter(function (o) { return o.st === name; })[0] || opts[0];
          if (chosen) { name = chosen.st; op = chosen.op; line = chosen.line; }
        }
        showMapBoard({ name: name, op: op, line: line }, false);
      });
    }
  }


  // ---------- Tourist spot localization (5 languages) & label declutter ----------
  var SPOT_CATS = {
    "ランドマーク / Landmark": { ja: "ランドマーク", en: "Landmark", "zh-TW": "地標", "zh-CN": "地标", ko: "랜드마크" },
    "歴史・文化 / Heritage": { ja: "歴史・文化", en: "Heritage", "zh-TW": "歷史・文化", "zh-CN": "历史・文化", ko: "역사·문화" },
    "シティ / City Hub": { ja: "シティ", en: "City Hub", "zh-TW": "城市街區", "zh-CN": "城市街区", ko: "시티" },
    "自然・公園 / Park": { ja: "自然・公園", en: "Park & Nature", "zh-TW": "自然・公園", "zh-CN": "自然・公园", ko: "자연·공원" },
    "歴史・拠点 / Historic Hub": { ja: "歴史・拠点", en: "Historic Hub", "zh-TW": "歷史・交通樞紐", "zh-CN": "历史・交通枢纽", ko: "역사·거점" },
    "ベイエリア / Bay Area": { ja: "ベイエリア", en: "Bay Area", "zh-TW": "灣岸地區", "zh-CN": "湾岸地区", ko: "베이 에어리어" },
    "文化・美術館 / Culture": { ja: "文化・美術館", en: "Culture & Museums", "zh-TW": "文化・美術館", "zh-CN": "文化・美术馆", ko: "문화·미술관" },
    "歴史・自然 / Shrine": { ja: "歴史・自然", en: "Shrine & Nature", "zh-TW": "歷史・自然", "zh-CN": "历史・自然", ko: "역사·자연" },
    "カルチャー / Tech & Culture": { ja: "カルチャー", en: "Tech & Culture", "zh-TW": "次文化", "zh-CN": "二次元文化", ko: "컬처" },
    "空港・ハブ / Airport": { ja: "空港・ハブ", en: "Airport", "zh-TW": "機場", "zh-CN": "机场", ko: "공항" },
    "アウトレット / Outlet": { ja: "アウトレット", en: "Outlet", "zh-TW": "暢貨中心", "zh-CN": "奥特莱斯", ko: "아울렛" },
    "テーマパーク / Theme Park": { ja: "テーマパーク", en: "Theme Park", "zh-TW": "主題樂園", "zh-CN": "主题乐园", ko: "테마파크" },
    "温泉・リゾート / Onsen & Resort": { ja: "温泉・リゾート", en: "Onsen & Resort", "zh-TW": "溫泉·度假區", "zh-CN": "温泉·度假区", ko: "온천·리조트" }
  };
  function spotName(spot) {
    if (!spot) return "";
    if (spot.names && spot.names[currentLang]) return sepDot(spot.names[currentLang]);
    return currentLang === "en" && spot.nameEn ? spot.nameEn : (spot.name || spot.nameEn || "");
  }
  function spotSubName(spot) {
    return "";
  }
  function spotDesc(spot) {
    if (!spot) return "";
    if (spot.descs && spot.descs[currentLang]) return sepDot(spot.descs[currentLang]);
    return currentLang !== "ja" && spot.descEn ? spot.descEn : (spot.desc || "");
  }
  function spotCat(spot) {
    var c = spot && spot.cat ? spot.cat : "";
    var m = SPOT_CATS[c];
    return m ? (m[currentLang] || m.ja) : c;
  }
  function spotNearLabel(spot) {
    if (!spot) return "";
    return trSt(spot.near, spot.nearEn);
  }

  // Single-language rule for detail cards: show only the language selected in the switcher.
  var LOCKER_ST_LABEL = {
    "原宿・明治神宮前": { en: "Harajuku / Meiji-jingumae", "zh-TW": "原宿／明治神宮前", "zh-CN": "原宿／明治神宫前", ko: "하라주쿠 / 메이지진구마에" },
    "羽田空港": { en: "Haneda Airport", "zh-TW": "羽田機場", "zh-CN": "羽田机场", ko: "하네다 공항" },
    "袖ケ浦": {"en":"Sodegaura","zh-TW":"袖浦","zh-CN":"袖浦","ko":"소데가우라"},
    "海浜幕張": {"en":"Kaihin-Makuhari","zh-TW":"海濱幕張","zh-CN":"海滨幕张","ko":"가이힌마쿠하리"},
    "酒々井": {"en":"Shisui","zh-TW":"酒酒井","zh-CN":"酒酒井","ko":"시스이"},
    "入間市": {"en":"Irumashi","zh-TW":"入間市","zh-CN":"入间市","ko":"이루마시"},
    "鳥浜": {"en":"Torihama","zh-TW":"鳥濱","zh-CN":"鸟滨","ko":"도리하마"},
    "南大沢": {"en":"Minami-Osawa","zh-TW":"南大澤","zh-CN":"南大泽","ko":"미나미오사와"},
    "ふかや花園": {"en":"Fukaya-Hanazono","zh-TW":"深谷花園","zh-CN":"深谷花园","ko":"후카야 하나조노"},
    "佐野": {"en":"Sano","zh-TW":"佐野","zh-CN":"佐野","ko":"사노"},
    "御殿場": {"en":"Gotemba","zh-TW":"御殿場","zh-CN":"御殿场","ko":"고텐바"},
    "横川": {"en":"Yokokawa","zh-TW":"橫川","zh-CN":"横川","ko":"요코카와"},
    "舞浜": {"en":"Maihama","zh-TW":"舞濱","zh-CN":"舞滨","ko":"마이하마"},
    "多摩センター": {"en":"Tama-Center","zh-TW":"多摩中心","zh-CN":"多摩中心","ko":"다마센터"},
    "八景島": {"en":"Hakkeijima","zh-TW":"八景島","zh-CN":"八景岛","ko":"핫케이지마"},
    "飯能": {"en":"Hanno","zh-TW":"飯能","zh-CN":"饭能","ko":"한노"},
    "富士急ハイランド": {"en":"Fujikyu-Highland","zh-TW":"富士急樂園","zh-CN":"富士急乐园","ko":"후지큐 하이랜드"},
    "安房鴨川": {"en":"Awa-Kamogawa","zh-TW":"安房鴨川","zh-CN":"安房鸭川","ko":"아와카모가와"},
    "河口湖": {"en":"Kawaguchiko","zh-TW":"河口湖","zh-CN":"河口湖","ko":"가와구치코"},
    "下吉田": {"en":"Shimoyoshida","zh-TW":"下吉田","zh-CN":"下吉田","ko":"시모요시다"},
    "富士山": {"en":"Mt. Fuji","zh-TW":"富士山","zh-CN":"富士山","ko":"후지산"},
    "みなとみらい": {"en":"Minatomirai","zh-TW":"港未來","zh-CN":"港未来","ko":"미나토미라이"},
    "元町·中華街": {"en":"Motomachi-Chukagai","zh-TW":"元町・中華街","zh-CN":"元町·中华街","ko":"모토마치·주카가이"},
    "鎌倉高校前": {"en":"Kamakura-Kokomae","zh-TW":"鎌倉高校前","zh-CN":"镰仓高校前","ko":"가마쿠라코코마에"},
    "鎌倉": {"en":"Kamakura","zh-TW":"鎌倉","zh-CN":"镰仓","ko":"가마쿠라"},
    "箱根湯本": {"en":"Hakone-Yumoto","zh-TW":"箱根湯本","zh-CN":"箱根汤本","ko":"하코네유모토"},
    "彫刻の森": {"en":"Chokokunomori","zh-TW":"雕刻之森","zh-CN":"雕刻之森","ko":"조각의 숲"},
    "小田原": {"en":"Odawara","zh-TW":"小田原","zh-CN":"小田原","ko":"오다와라"},
    "浜金谷": {"en":"Hamakanaya","zh-TW":"濱金谷","zh-CN":"滨金谷","ko":"하마카나야"},
    "君津": {"en":"Kimitsu","zh-TW":"君津","zh-CN":"君津","ko":"기미쓰"},
    "佐原": {"en":"Sawara","zh-TW":"佐原","zh-CN":"佐原","ko":"사와라"},
    "犬吠": {"en":"Inubo","zh-TW":"犬吠","zh-CN":"犬吠","ko":"이누보"},
    "鉄道博物館": {"en":"Tetsudo-Hakubutsukan","zh-TW":"鐵道博物館","zh-CN":"铁道博物馆","ko":"철도박물관"},
    "長瀞": {"en":"Nagatoro","zh-TW":"長瀞","zh-CN":"长瀞","ko":"나가토로"},
    "西武秩父": {"en":"Seibu-Chichibu","zh-TW":"西武秩父","zh-CN":"西武秩父","ko":"세이부치치부"},
    "東武日光": {"en":"Tobu-Nikko","zh-TW":"東武日光","zh-CN":"东武日光","ko":"도부닛코"},
    "鬼怒川温泉": {"en":"Kinugawa-Onsen","zh-TW":"鬼怒川溫泉","zh-CN":"鬼怒川温泉","ko":"기누가와 온천"},
    "あしかがフラワーパーク": {"en":"Ashikaga Flower Park","zh-TW":"足利花卉公園","zh-CN":"足利花卉公园","ko":"아시카가 플라워 파크"},
    "勝田": {"en":"Katsuta","zh-TW":"勝田","zh-CN":"胜田","ko":"가쓰타"},
    "水戸": {"en":"Mito","zh-TW":"水戶","zh-CN":"水户","ko":"미토"},
    "大洗": {"en":"Oarai","zh-TW":"大洗","zh-CN":"大洗","ko":"오아라이"},
    "袋田": {"en":"Fukuroda","zh-TW":"袋田","zh-CN":"袋田","ko":"후쿠로다"},
    "長野原草津口": {"en":"Naganohara-Kusatsuguchi","zh-TW":"長野原草津口","zh-CN":"长野原草津口","ko":"나가노하라구사쓰구치"},
    "渋川": {"en":"Shibukawa","zh-TW":"澀川","zh-CN":"涩川","ko":"시부카와"},
    "上州富岡": {"en":"Joshu-Tomioka","zh-TW":"上州富岡","zh-CN":"上州富冈","ko":"조슈토미오카"},
    "熱海": {"en":"Atami","zh-TW":"熱海","zh-CN":"热海","ko":"아타미"}
  };
  function stationLabelFor(jaName, enName) {
    var m = LOCKER_ST_LABEL[jaName];
    if (m && currentLang !== "ja") return m[currentLang] || m.en;
    return sepDot(trSt(jaName, enName));
  }
  var TIC_I18N = null;
  function ticLoc(tic, field) {
    if (!tic || !TIC_I18N || !tic.id) return "";
    var rec = TIC_I18N[tic.id];
    if (!rec || !rec[field]) return "";
    return rec[field][currentLang] || "";
  }
  function sepDot(text) {
    var s = String(text || "");
    if (currentLang === "ja") return s;
    return s.replace(/\u30fb/g, "\u00b7").replace(/・/g, "·");
  }
  function ticName(tic) {
    if (!tic) return "";
    var loc = ticLoc(tic, "name");
    if (loc) return sepDot(loc);
    return currentLang === "en" && tic.nameEn ? tic.nameEn : (tic.name || tic.nameEn || "");
  }
  function ticPref(tic) {
    if (!tic) return "";
    return trPref(tic.pref || tic.prefEn || "");
  }
  function ticCatLabel(tic) {
    var c = (tic && (tic.cat || tic.source)) || "";
    if (/Category 1/.test(c)) return t("ticCat1");
    if (/Category 2/.test(c)) return t("ticCat2");
    if (/Category 3/.test(c)) return t("ticCat3");
    if (/パートナー/.test(c)) return t("ticCatP");
    return c;
  }
  // Addresses are stored as "日本語住所 / English address".
  function ticAddr(tic) {
    var loc = ticLoc(tic, "addr");
    if (loc) return sepDot(loc);
    var a = (tic && tic.addr) || "";
    var i = a.indexOf(" / ");
    if (i < 0) return phraseI18n(a);
    return currentLang === "en" ? a.slice(i + 3).trim() : phraseI18n(a.slice(0, i).trim());
  }
  function ticAccess(tic) {
    if (!tic) return "";
    var loc = ticLoc(tic, "access");
    if (loc) return sepDot(loc);
    if (currentLang === "en") return tic.accessEn || ticLocalizeAccessJa(tic.access || "");
    return ticLocalizeAccessJa(tic.access || tic.accessEn || "");
  }
  var SVC_LANG_EN = {
    "フランス語": "French", "ドイツ語": "German", "イタリア語": "Italian", "スペイン語": "Spanish",
    "ポルトガル語": "Portuguese", "ロシア語": "Russian", "タイ語": "Thai", "ベトナム語": "Vietnamese",
    "インドネシア語": "Indonesian", "タガログ語": "Tagalog", "マレー語": "Malay", "オランダ語": "Dutch",
    "クメール語": "Khmer", "台湾語": "Taiwanese", "広東語": "Cantonese"
  };
  function ticServices(tic) {
    if (!tic) return "";
    var out;
    if (currentLang === "en" && tic.servicesEn) {
      out = tic.servicesEn;
      Object.keys(SVC_LANG_EN).forEach(function (k) { out = out.split(k).join(SVC_LANG_EN[k]); });
      out = out.replace(/\s*\/\s*/g, ", ");
    } else {
      out = trSvc(tic.services || "");
    }
    return sepDot(out);
  }
  // Hours contain "（休業日 / Closed: ...）"; keep one language and localize the closed label.
  // #47: TIC hours/access are stored in mixed English/Japanese. Convert the
  // common vocabulary so each language shows a single-language text.
  var TIC_HOURS_WORDS = [
    ["year-end and new year holidays", { ja: "年末年始", "zh-TW": "年末年初", "zh-CN": "年末年初", ko: "연말연시" }],
    ["year-end & new year season", { ja: "年末年始", "zh-TW": "年末年初", "zh-CN": "年末年初", ko: "연말연시" }],
    ["year-end/ new year holidays", { ja: "年末年始", "zh-TW": "年末年初", "zh-CN": "年末年初", ko: "연말연시" }],
    ["year end holidays", { ja: "年末休暇", "zh-TW": "年末假期", "zh-CN": "年末假期", ko: "연말 휴일" }],
    ["new year's holidays", { ja: "正月休み", "zh-TW": "新年假期", "zh-CN": "新年假期", ko: "새해 휴일" }],
    ["new year holidays", { ja: "正月休み", "zh-TW": "新年假期", "zh-CN": "新年假期", ko: "새해 휴일" }],
    ["new year's day", { ja: "元日", "zh-TW": "元旦", "zh-CN": "元旦", ko: "1월 1일" }],
    ["new years day", { ja: "元日", "zh-TW": "元旦", "zh-CN": "元旦", ko: "1월 1일" }],
    ["new year season", { ja: "正月期間", "zh-TW": "新年期間", "zh-CN": "新年期间", ko: "새해 기간" }],
    ["saturdays, sundays and public holidays", { ja: "土日・祝日", "zh-TW": "週六、週日及祝日", "zh-CN": "周六、周日及节假日", ko: "토·일요일 및 공휴일" }],
    ["saturday, sunday and public holidays", { ja: "土日・祝日", "zh-TW": "週六、週日及祝日", "zh-CN": "周六、周日及节假日", ko: "토·일요일 및 공휴일" }],
    ["weekends and public holidays", { ja: "土日・祝日", "zh-TW": "週末及祝日", "zh-CN": "周末及节假日", ko: "주말 및 공휴일" }],
    ["open all year round", { ja: "年中無休", "zh-TW": "全年無休", "zh-CN": "全年无休", ko: "연중무휴" }],
    ["seven days a week", { ja: "毎日", "zh-TW": "每天", "zh-CN": "每天", ko: "매일" }],
    ["open 24 hours", { ja: "24時間", "zh-TW": "24小時", "zh-CN": "24小时", ko: "24시간" }],
    ["24 hours", { ja: "24時間", "zh-TW": "24小時", "zh-CN": "24小时", ko: "24시간" }],
    ["24hours", { ja: "24時間", "zh-TW": "24小時", "zh-CN": "24小时", ko: "24시간" }],
    ["24h", { ja: "24時間", "zh-TW": "24小時", "zh-CN": "24小时", ko: "24시간" }],
    ["every day", { ja: "毎日", "zh-TW": "每天", "zh-CN": "每天", ko: "매일" }],
    ["public holidays", { ja: "祝日", "zh-TW": "祝日", "zh-CN": "节假日", ko: "공휴일" }],
    ["national holidays", { ja: "祝日", "zh-TW": "祝日", "zh-CN": "节假日", ko: "공휴일" }],
    ["national holiday", { ja: "祝日", "zh-TW": "祝日", "zh-CN": "节假日", ko: "공휴일" }],
    ["public holiday", { ja: "祝日", "zh-TW": "祝日", "zh-CN": "节假日", ko: "공휴일" }],
    ["tourist information", { ja: "観光案内", "zh-TW": "旅遊服務", "zh-CN": "旅游咨询", ko: "관광 안내" }],
    ["irregular holidays", { ja: "不定休", "zh-TW": "不定休", "zh-CN": "不定期休息", ko: "부정기 휴무" }],
    ["irregular", { ja: "不定休", "zh-TW": "不定休", "zh-CN": "不定期", ko: "부정기" }],
    ["weekdays", { ja: "平日", "zh-TW": "平日", "zh-CN": "平日", ko: "평일" }],
    ["weekday", { ja: "平日", "zh-TW": "平日", "zh-CN": "平日", ko: "평일" }],
    ["weekends", { ja: "週末", "zh-TW": "週末", "zh-CN": "周末", ko: "주말" }],
    ["weekend", { ja: "週末", "zh-TW": "週末", "zh-CN": "周末", ko: "주말" }],
    ["saturdays", { ja: "土曜", "zh-TW": "週六", "zh-CN": "周六", ko: "토요일" }],
    ["saturday", { ja: "土曜", "zh-TW": "週六", "zh-CN": "周六", ko: "토요일" }],
    ["sundays", { ja: "日曜", "zh-TW": "週日", "zh-CN": "周日", ko: "일요일" }],
    ["sunday", { ja: "日曜", "zh-TW": "週日", "zh-CN": "周日", ko: "일요일" }],
    ["mondays", { ja: "月曜", "zh-TW": "週一", "zh-CN": "周一", ko: "월요일" }],
    ["monday", { ja: "月曜", "zh-TW": "週一", "zh-CN": "周一", ko: "월요일" }],
    ["tuesdays", { ja: "火曜", "zh-TW": "週二", "zh-CN": "周二", ko: "화요일" }],
    ["tuesday", { ja: "火曜", "zh-TW": "週二", "zh-CN": "周二", ko: "화요일" }],
    ["wednesdays", { ja: "水曜", "zh-TW": "週三", "zh-CN": "周三", ko: "수요일" }],
    ["wednesday", { ja: "水曜", "zh-TW": "週三", "zh-CN": "周三", ko: "수요일" }],
    ["thursdays", { ja: "木曜", "zh-TW": "週四", "zh-CN": "周四", ko: "목요일" }],
    ["thursday", { ja: "木曜", "zh-TW": "週四", "zh-CN": "周四", ko: "목요일" }],
    ["fridays", { ja: "金曜", "zh-TW": "週五", "zh-CN": "周五", ko: "금요일" }],
    ["friday", { ja: "金曜", "zh-TW": "週五", "zh-CN": "周五", ko: "금요일" }],
    ["holidays", { ja: "祝日", "zh-TW": "假日", "zh-CN": "节假日", ko: "공휴일" }],
    ["holiday", { ja: "祝日", "zh-TW": "假日", "zh-CN": "节假日", ko: "공휴일" }],
    ["january", { ja: "1月", "zh-TW": "1月", "zh-CN": "1月", ko: "1월" }],
    ["february", { ja: "2月", "zh-TW": "2月", "zh-CN": "2月", ko: "2월" }],
    ["march", { ja: "3月", "zh-TW": "3月", "zh-CN": "3月", ko: "3월" }],
    ["april", { ja: "4月", "zh-TW": "4月", "zh-CN": "4月", ko: "4월" }],
    ["june", { ja: "6月", "zh-TW": "6月", "zh-CN": "6月", ko: "6월" }],
    ["july", { ja: "7月", "zh-TW": "7月", "zh-CN": "7月", ko: "7월" }],
    ["september", { ja: "9月", "zh-TW": "9月", "zh-CN": "9月", ko: "9월" }],
    ["october", { ja: "10月", "zh-TW": "10月", "zh-CN": "10月", ko: "10월" }],
    ["november", { ja: "11月", "zh-TW": "11月", "zh-CN": "11月", ko: "11월" }],
    ["december", { ja: "12月", "zh-TW": "12月", "zh-CN": "12月", ko: "12월" }],
    ["closed", { ja: "休み", "zh-TW": "休息", "zh-CN": "休息", ko: "휴무" }],
    ["except", { ja: "を除く", "zh-TW": "除外", "zh-CN": "除外", ko: "제외" }],
    ["during", { ja: "期間中", "zh-TW": "期間", "zh-CN": "期间", ko: "기간 중" }],
    ["from", { ja: "から", "zh-TW": "起", "zh-CN": "起", ko: "부터" }],
    ["as well as", { ja: "および", "zh-TW": "以及", "zh-CN": "以及", ko: "및" }],
    ["and", { ja: "・", "zh-TW": "及", "zh-CN": "及", ko: "및" }],
    ["on", { ja: "", "zh-TW": "", "zh-CN": "", ko: "" }],
    ["the", { ja: "", "zh-TW": "", "zh-CN": "", ko: "" }]
  ];
  var TIC_MONTH_ABBR = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  var TIC_DOW_ABBR = { mon: "monday", tue: "tuesday", wed: "wednesday", thu: "thursday", fri: "friday", sat: "saturday", sun: "sunday" };
  function ticLocalizeEnglish(text) {
    var l = currentLang;
    if (l === "en" || !text) return text;
    var out = String(text);
    out = out.replace(/\b(\d{1,2})(st|nd|rd|th)\b/gi, "$1");
    out = out.replace(/(\d{1,2})\s?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b\.?/gi, function (m0, d, m) {
      var n = TIC_MONTH_ABBR[m.toLowerCase()];
      return l === "ko" ? n + "월 " + d + "일" : n + "月" + d + "日";
    });
    out = out.replace(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?(?=\s*\d)/gi, function (m0, m) {
      var n = TIC_MONTH_ABBR[m.toLowerCase()];
      return l === "ko" ? n + "월 " : n + "月";
    });
    out = out.replace(/\b(mon|tue|wed|thu|fri|sat|sun)\b/gi, function (m0, m) { return TIC_DOW_ABBR[m.toLowerCase()]; });
    TIC_HOURS_WORDS.forEach(function (pair) {
      var re = new RegExp("(^|[^A-Za-z])" + pair[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![A-Za-z])", "gi");
      var v = pair[1][l];
      if (v == null) return;
      out = out.replace(re, function (m0, pre) { return pre + v; });
    });
    return out.replace(/\s{2,}/g, " ").trim();
  }
  var TIC_ACCESS_WORDS = [
    ["徒歩約", { "zh-TW": "步行約", "zh-CN": "步行约", ko: "도보 약 ", en: "about " }],
    ["徒歩", { "zh-TW": "步行", "zh-CN": "步行", ko: "도보 ", en: "walk " }],
    ["直結", { "zh-TW": "直通", "zh-CN": "直通", ko: "직결", en: "directly connected" }],
    ["改札", { "zh-TW": "剪票口", "zh-CN": "检票口", ko: "개찰구", en: "ticket gate" }],
    ["出口", { "zh-TW": "出口", "zh-CN": "出口", ko: "출구", en: "exit" }],
    ["下車", { "zh-TW": "下車", "zh-CN": "下车", ko: "하차", en: "get off" }],
    ["構内", { "zh-TW": "站內", "zh-CN": "站内", ko: "구내", en: "inside the station" }],
    ["地下鉄", { "zh-TW": "地下鐵", "zh-CN": "地铁", ko: "지하철", en: "subway" }],
    ["東京メトロ", { "zh-TW": "東京Metro", "zh-CN": "东京Metro", ko: "도쿄메트로", en: "Tokyo Metro" }],
    ["から", { "zh-TW": "起", "zh-CN": "起", ko: "에서 ", en: "from " }],
    ["より", { "zh-TW": "起", "zh-CN": "起", ko: "에서 ", en: "from " }],
    ["または", { "zh-TW": "或", "zh-CN": "或", ko: "또는", en: "or" }],
    ["すぐに", { "zh-TW": "即達", "zh-CN": "即达", ko: "바로", en: "right away" }],
    ["すぐ", { "zh-TW": "即達", "zh-CN": "即达", ko: "바로", en: "right by" }],
    ["にあります", { "zh-TW": "內", "zh-CN": "内", ko: "에 있음", en: "located" }],
    ["分", { ko: "분" }],
    ["ともに", { "zh-TW": "皆", "zh-CN": "均", ko: "모두", en: "both" }]
  ];
  function ticLocalizeAccessJa(text) {
    var l = currentLang;
    if (l === "ja" || !text) return text;
    var out = String(text);
    TIC_ACCESS_WORDS.forEach(function (pair) {
      var v = pair[1][l];
      if (v != null) out = out.split(pair[0]).join(v);
    });
    return phraseI18n(out);
  }
  function ticHours(tic) {
    var loc = ticLoc(tic, "hours");
    if (loc) return sepDot(loc);
    var h = (tic && tic.hours) || "";
    if (currentLang === "en") {
      h = h.replace(/休業日\s*\/\s*Closed\s*[:：]?/g, "Closed:");
    } else {
      h = h.replace(/（\s*休業日\s*\/\s*Closed\s*[:：]?\s*/g, "（" + t("ticClosed") + "：");
      h = h.replace(/休業日\s*\/\s*Closed\s*[:：]?/g, t("ticClosed") + "：");
    }
    h = phraseI18n(h);
    return currentLang === "en" ? h : ticLocalizeEnglish(h);
  }
  function lockerItemText(it) {
    var txt = trLk(it.ja, it.en);
    if (currentLang !== "ja" && /[\u3040-\u30fa\u30fc-\u30ff]/.test(txt) && it.en) txt = it.en;
    return sepDot(txt);
  }
  // Phrase-level translation for address / hours / access free text (proper nouns kept)
  var PHRASE_I18N = [
    ["年末年始", { en: "New Year holidays", "zh-TW": "年末年初", "zh-CN": "年末年初", ko: "연말연시" }],
    ["ただし、", { en: "Note: ", "zh-TW": "但", "zh-CN": "但", ko: "단, " }],
    ["ただし", { en: "Note: ", "zh-TW": "但", "zh-CN": "但", ko: "단 " }],
    ["はお休みです", { en: " closed", "zh-TW": "休息", "zh-CN": "休息", ko: " 휴무" }],
    ["お休みです", { en: "closed", "zh-TW": "休息", "zh-CN": "休息", ko: "휴무" }],
    ["休業日", { en: "Closed", "zh-TW": "休息日", "zh-CN": "休息日", ko: "휴무일" }],
    ["休館日", { en: "Closed", "zh-TW": "休館日", "zh-CN": "闭馆日", ko: "휴관일" }],
    ["定休日", { en: "Closed", "zh-TW": "公休日", "zh-CN": "公休日", ko: "정기 휴무" }],
    ["年中無休", { en: "open daily", "zh-TW": "全年無休", "zh-CN": "全年无休", ko: "연중무휴" }],
    ["固定公休なし", { en: "no fixed closing day", "zh-TW": "無固定公休", "zh-CN": "无固定公休", ko: "고정 휴무 없음" }],
    ["統一公休なし", { en: "no fixed closing day", "zh-TW": "無統一公休", "zh-CN": "无统一公休", ko: "고정 휴무 없음" }],
    ["公休なし", { en: "no closing day", "zh-TW": "無公休", "zh-CN": "无公休", ko: "휴무 없음" }],
    ["常時開放", { en: "always open", "zh-TW": "常時開放", "zh-CN": "全天开放", ko: "상시 개방" }],
    ["常時開園", { en: "always open", "zh-TW": "常時開園", "zh-CN": "全天开园", ko: "상시 개원" }],
    ["店舗により異なる", { en: "varies by shop", "zh-TW": "依店舖而定", "zh-CN": "依店铺而定", ko: "점포마다 다름" }],
    ["店舖各自", { en: "varies by shop", "zh-TW": "店舖各自", "zh-CN": "店铺各自", ko: "점포마다 다름" }],
    ["店舗各自", { en: "varies by shop", "zh-TW": "店舖各自", "zh-CN": "店铺各自", ko: "점포마다 다름" }],
    ["施設各自", { en: "varies by facility", "zh-TW": "設施各自", "zh-CN": "设施各自", ko: "시설마다 다름" }],
    ["平日", { en: "Weekdays", "zh-TW": "平日", "zh-CN": "平日", ko: "평일" }],
    ["土日祝", { en: "Weekends/holidays", "zh-TW": "週六日・祝日", "zh-CN": "周六日・节假日", ko: "주말·공휴일" }],
    ["土曜", { en: "Sat", "zh-TW": "週六", "zh-CN": "周六", ko: "토요일" }],
    ["日曜", { en: "Sun", "zh-TW": "週日", "zh-CN": "周日", ko: "일요일" }],
    ["月曜", { en: "Mon", "zh-TW": "週一", "zh-CN": "周一", ko: "월요일" }],
    ["火曜", { en: "Tue", "zh-TW": "週二", "zh-CN": "周二", ko: "화요일" }],
    ["水曜", { en: "Wed", "zh-TW": "週三", "zh-CN": "周三", ko: "수요일" }],
    ["木曜", { en: "Thu", "zh-TW": "週四", "zh-CN": "周四", ko: "목요일" }],
    ["金曜", { en: "Fri", "zh-TW": "週五", "zh-CN": "周五", ko: "금요일" }],
    ["祝日", { en: "holidays", "zh-TW": "祝日", "zh-CN": "节假日", ko: "공휴일" }],
    ["徒歩", { en: "walk", "zh-TW": "步行", "zh-CN": "步行", ko: "도보" }],
    ["すぐ", { en: "right by", "zh-TW": "即達", "zh-CN": "即达", ko: "바로 앞" }],
    ["観光案内所", { en: "Tourist Information Center", "zh-TW": "觀光服務處", "zh-CN": "旅游咨询处", ko: "관광안내소" }],
    ["案内所", { en: "Information Center", "zh-TW": "服務處", "zh-CN": "咨询处", ko: "안내소" }],
    ["東京都", { en: "Tokyo", "zh-TW": "東京都", "zh-CN": "东京都", ko: "도쿄도" }],
    ["神奈川県", { en: "Kanagawa", "zh-TW": "神奈川縣", "zh-CN": "神奈川县", ko: "가나가와현" }],
    ["千葉県", { en: "Chiba", "zh-TW": "千葉縣", "zh-CN": "千叶县", ko: "지바현" }],
    ["埼玉県", { en: "Saitama", "zh-TW": "埼玉縣", "zh-CN": "埼玉县", ko: "사이타마현" }],
    ["茨城県", { en: "Ibaraki", "zh-TW": "茨城縣", "zh-CN": "茨城县", ko: "이바라키현" }],
    ["栃木県", { en: "Tochigi", "zh-TW": "櫪木縣", "zh-CN": "栃木县", ko: "도치기현" }],
    ["群馬県", { en: "Gunma", "zh-TW": "群馬縣", "zh-CN": "群马县", ko: "군마현" }],
    ["練馬区", { en: "Nerima Ward", "zh-TW": "練馬區", "zh-CN": "练马区", ko: "네리마구" }],
    ["練馬", { en: "Nerima", "zh-TW": "練馬", "zh-CN": "练马", ko: "네리마" }],
    ["ねりま", { en: "Nerima ", "zh-TW": "練馬", "zh-CN": "练马", ko: "네리마 " }],
    ["丁目", { en: "-chome", "zh-TW": "丁目", "zh-CN": "丁目", ko: "초메" }],
    ["番地", { en: "", "zh-TW": "番地", "zh-CN": "番地", ko: "번지" }],
    ["階", { en: "F", "zh-TW": "樓", "zh-CN": "楼", ko: "층" }],
    ["駅", { en: " Sta.", "zh-TW": "站", "zh-CN": "站", ko: "역" }],
    ["区", { en: " Ward", "zh-TW": "區", "zh-CN": "区", ko: "구" }],
    ["市", { en: " City", "zh-TW": "市", "zh-CN": "市", ko: "시" }],
    ["町", { en: "-cho", "zh-TW": "町", "zh-CN": "町", ko: "초" }],
    ["公式", { en: "official", "zh-TW": "官方", "zh-CN": "官方", ko: "공식" }]
  ];
  function phraseI18n(text) {
    var out = String(text || "");
    if (currentLang === "ja" || !out) return out;
    PHRASE_I18N.forEach(function (pair) {
      var v = pair[1][currentLang];
      if (v != null) out = out.split(pair[0]).join(v);
    });
    return out;
  }

  // Greedy screen-space declutter: hide labels that would overlap an already placed label.
  // Marker DOM transforms are updated during MapLibre's render pass, which can land
  // after moveend/zoomend; defer measuring until the next frame so boxes are current.
  var spotDeclutterQueued = false;
  function scheduleSpotDeclutter() {
    if (spotDeclutterQueued) return;
    spotDeclutterQueued = true;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        spotDeclutterQueued = false;
        declutterSpotLabels();
      });
    });
    setTimeout(declutterSpotLabels, 120);
  }

  function declutterSpotLabels() {
    if (!state.map || !state.spotMarkers || !state.spotMarkers.length) return;
    var mobile = window.innerWidth <= 480;
    var zoom = state.map.getZoom();
    var cont = state.map.getContainer();
    if (cont) cont.classList.toggle("spots-zoomed", zoom >= 13.0); // T-71: diamonds from ~zoom13
    var mapRect = cont.getBoundingClientRect();
    var items = state.spotMarkers.map(function (m) {
      var el = m.getElement();
      el.classList.remove("label-hidden");
      var ll = m.getLngLat();
      // Use geographic projection (pitch-aware) instead of DOM rects: marker DOM transforms
      // can lag behind jumpTo/zoom changes, which made stale boxes overlap.
      var pt = state.map.project([ll.lng, ll.lat]);
      var pill = el.querySelector(".spot-pill");
      var w = pill ? pill.offsetWidth : 0;
      if (!w && pill) w = Math.max(28, (pill.textContent || "").length * (mobile ? 11.5 : 12.5) + 14);
      var gemHalf = 10;
      return {
        el: el, pill: pill, pri: el.classList.contains("show-label") ? 0 : 1,
        gem: { left: pt.x - gemHalf, right: pt.x + gemHalf, top: pt.y - gemHalf, bottom: pt.y + gemHalf },
        box: { left: pt.x + 9, right: pt.x + 9 + w, top: pt.y - 13, bottom: pt.y + 13 },
        w: w, px: pt.x + mapRect.left, py: pt.y + mapRect.top
      };
    }).sort(function (a, b) { return a.pri - b.pri; });
    var placed = [];
    function overlaps(a, b, pad) {
      return !(a.right + pad < b.left || a.left - pad > b.right || a.bottom + pad < b.top || a.top - pad > b.bottom);
    }
    items.forEach(function (it, idx) {
      if (!it.pill) return;
      var eligible = zoom >= 13.0;
      if (!eligible) return;
      var box = it.box;
      var hit = placed.some(function (q) { return overlaps(box, q, 2); });
      if (!hit) hit = items.some(function (o, j) { return j !== idx && overlaps(box, o.gem, 1); });
      if (hit) it.el.classList.add("label-hidden");
      else placed.push(box);
    });
  }

  // ---------- Tourist Spots on Map ----------
  var OUTLET_LABEL = { ja: "🛍️ アウトレット", en: "🛍️ Outlet", "zh-TW": "🛍️ Outlet", "zh-CN": "🛍️ 奥特莱斯", ko: "🛍️ 아울렛" };
  function visibleTouristSpots() {
    if (!state.outletOnly) return TOURIST_SPOTS;
    return TOURIST_SPOTS.filter(function (sp) { return sp.cat === "アウトレット / Outlet"; });
  }
  function syncOutletBtn() {
    var b = $("btnOutlet"); if (!b) return;
    b.textContent = OUTLET_LABEL[currentLang] || OUTLET_LABEL.ja;
    b.classList.toggle("on", !!state.outletOnly);
    b.setAttribute("aria-pressed", state.outletOnly ? "true" : "false");
  }

  function renderTouristSpots() {
    state.spotMarkers.forEach(function (m) { m.remove(); });
    state.spotMarkers = [];
    if (!state.mapReady || !state.showSpots) return;

    visibleTouristSpots().forEach(function (spot) {
      var el = document.createElement("div");
      el.className = "spot-pin" + (spot.showMobile ? " show-label" : "");
      el.setAttribute("data-spot-id", spot.id);
      el.innerHTML = '<span class="spot-gem"></span><span class="spot-pill">' + escHtml(spotName(spot)) + '</span>';
      el.addEventListener("click", function (ev) {
        ev.stopPropagation();
        openSpotCard(spot);
      });
      var m = new maplibregl.Marker({ element: el, anchor: "left" })
        .setLngLat([spot.lng, spot.lat])
        .addTo(state.map);
      state.spotMarkers.push(m);
    });
    scheduleSpotDeclutter();
  }


  // ---------- Kanto Public Toilets (OSM, lazy-loaded) + Emergency Nearest-3 ----------
  var toilets = { on: false, panelOpen: false, items: null, loading: null, error: false, filter: "all", layersReady: false, popup: null, popupIdx: null, handlersBound: false };
  var TOILET_LAYERS = ["toilet-clusters", "toilet-cluster-count", "toilet-points"];
  var TOILET_FILTERS = [
    { key: "all", icon: "", label: "toiletAll" },
    { key: "w", icon: "♿", label: "toiletW" },
    { key: "b", icon: "👶", label: "toiletB" },
    { key: "f", icon: "🆓", label: "toiletF" },
    { key: "h", icon: "🕒", label: "toiletH" }
  ];

  function loadToilets() {
    if (toilets.items) return Promise.resolve(toilets.items);
    if (toilets.loading) return toilets.loading;
    toilets.loading = fetch("data/kanto-toilets.json?v=20261226a")
      .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
      .then(function (d) {
        var list = d && Array.isArray(d.items) ? d.items : [];
        toilets.items = list.filter(function (x) { return Array.isArray(x) && typeof x[0] === "number" && typeof x[1] === "number"; })
          .map(function (x, i) {
            var ex = (x[4] && typeof x[4] === "object") ? x[4] : null;
            return { idx: i, lng: x[0], lat: x[1], name: x[2] || "", flags: x[3] || "", loc: ex, lv: (ex && ex.lv) || "", gate: (ex && ex.g) || "" };
          });
        toilets.loading = null;
        return toilets.items;
      })
      .catch(function (err) { toilets.loading = null; toilets.error = true; throw err; });
    return toilets.loading;
  }

  function toiletMatches(tl) {
    return toilets.filter === "all" || (tl.flags || "").indexOf(toilets.filter) >= 0;
  }

  // T-69: single-language titles. Non-Japanese UIs never show a raw Japanese
  // name: use a stored localized name when present, a Latin-script name as-is,
  // otherwise the localized generic label (accessible variant when flagged).
  function toiletName(tl) {
    var nm = (tl && tl.name) || "";
    if (tl && tl.loc && tl.loc[currentLang]) return tl.loc[currentLang];
    if (currentLang === "ja") return nm || t("toiletFallback");
    if (nm && !/[\u3040-\u30ff\u3400-\u9fff\uff66-\uff9f]/.test(nm)) return nm;
    if (currentLang === "en" && tl && tl.loc && tl.loc.en && !/[\u3040-\u30ff\u3400-\u9fff]/.test(tl.loc.en)) return tl.loc.en;
    if (tl && (tl.flags || "").indexOf("w") >= 0) return t("toiletFallbackW");
    return t("toiletFallback");
  }

  function toiletRefPoint() {
    if (gps.on && gps.pos) return { lat: gps.pos.lat, lng: gps.pos.lng, gps: true };
    if (state.map) { var c = state.map.getCenter(); return { lat: c.lat, lng: c.lng, gps: false }; }
    return null;
  }

  function fmtToiletDist(m) {
    return m >= 1000 ? (m / 1000).toFixed(1) + "km" : Math.round(m) + "m";
  }

  function toiletDistLabel(m) {
    return t("toiletDist", { d: fmtToiletDist(m), n: Math.max(1, Math.round(m / 80)) });
  }

  function toiletBadgesHtml(tl) {
    var f = tl.flags || "";
    var out = [];
    if (f.indexOf("w") >= 0) out.push('<span class="tl-badge access">♿ ' + escHtml(t("toiletW")) + '</span>');
    if (f.indexOf("b") >= 0) out.push('<span class="tl-badge">👶 ' + escHtml(t("toiletB")) + '</span>');
    if (f.indexOf("f") >= 0) out.push('<span class="tl-badge">🆓 ' + escHtml(t("toiletF")) + '</span>');
    if (f.indexOf("p") >= 0) out.push('<span class="tl-badge paid">💴 ' + escHtml(t("toiletPaid")) + '</span>');
    if (f.indexOf("h") >= 0) out.push('<span class="tl-badge">🕒 ' + escHtml(t("toiletH")) + '</span>');
    if (tl.lv) out.push('<span class="tl-badge floor">🏢 ' + escHtml(tl.lv) + '</span>');
    if (tl.gate === "in" || tl.gate === "out") out.push('<span class="tl-badge gate">🚉 ' + escHtml(t(tl.gate === "in" ? "toiletGateIn" : "toiletGateOut")) + '</span>');
    return out.length ? '<div class="tl-badges">' + out.join("") + '</div>' : "";
  }

  function toiletPopupHtml(tl) {
    var ref = toiletRefPoint();
    var dist = ref ? hav(ref.lat, ref.lng, tl.lat, tl.lng) : null;
    return '<div class="toilet-pop">' +
      '<div class="tl-name' + ((tl.flags || "").indexOf("w") >= 0 ? " access" : "") + '">' + ((tl.flags || "").indexOf("w") >= 0 ? "♿" : "🚻") + ' ' + escHtml(toiletName(tl)) + '</div>' +
      (dist != null ? '<div class="tl-dist">' + escHtml(toiletDistLabel(dist)) + ' <small>' + escHtml(t(ref.gps ? "toiletRefGps" : "toiletRefMap")) + '</small></div>' : "") +
      toiletBadgesHtml(tl) +
      walkBtnHtml(tl.lat, tl.lng, toiletName(tl)) +
      '<div class="tl-src">© OpenStreetMap contributors (ODbL)</div>' +
      '</div>';
  }

  function createToiletIcon() {
    var size = 64;
    var c = document.createElement("canvas");
    c.width = size; c.height = size;
    var ctx = c.getContext("2d");
    ctx.beginPath();
    ctx.arc(32, 32, 27, 0, Math.PI * 2);
    ctx.fillStyle = "#06323a";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#2dd4bf";
    ctx.stroke();
    ctx.font = "30px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#e6fffb";
    ctx.fillText("🚻", 32, 34);
    return ctx.getImageData(0, 0, size, size);
  }

  // T-69: accessible (wheelchair) toilets get our own dark neon violet badge.
  function createAccessibleToiletIcon() {
    var size = 64;
    var c = document.createElement("canvas");
    c.width = size; c.height = size;
    var ctx = c.getContext("2d");
    var glow = ctx.createRadialGradient(32, 32, 18, 32, 32, 32);
    glow.addColorStop(0, "rgba(232,121,249,.55)");
    glow.addColorStop(1, "rgba(232,121,249,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
    ctx.beginPath();
    ctx.arc(32, 32, 25, 0, Math.PI * 2);
    ctx.fillStyle = "#0b1224";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#c084fc";
    ctx.shadowColor = "#e879f9";
    ctx.shadowBlur = 6;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.font = "bold 30px 'Apple Symbols','Segoe UI Symbol','Noto Sans Symbols 2','DejaVu Sans',sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f5d0fe";
    ctx.fillText("♿", 32, 34);
    return ctx.getImageData(0, 0, size, size);
  }

  function toiletGeoJson() {
    var items = (toilets.items || []).filter(toiletMatches);
    return {
      type: "FeatureCollection",
      features: items.map(function (tl) {
        return { type: "Feature", properties: { idx: tl.idx, w: (tl.flags || "").indexOf("w") >= 0 ? 1 : 0 }, geometry: { type: "Point", coordinates: [tl.lng, tl.lat] } };
      })
    };
  }

  function setupToiletLayers() {
    var map = state.map;
    if (!map || toilets.layersReady) return;
    map.addSource("kanto-toilets-src", { type: "geojson", data: toiletGeoJson(), cluster: true, clusterMaxZoom: 15, clusterRadius: 46 });
    map.addLayer({
      id: "toilet-clusters", type: "circle", source: "kanto-toilets-src", minzoom: 14.0, filter: ["has", "point_count"],
      paint: {
        "circle-color": ["step", ["get", "point_count"], "rgba(13,148,136,.88)", 50, "rgba(8,120,140,.9)", 200, "rgba(14,90,160,.92)"],
        "circle-radius": ["step", ["get", "point_count"], 14, 25, 18, 100, 23, 500, 28],
        "circle-stroke-width": 2, "circle-stroke-color": "#5eead4"
      }
    });
    map.addLayer({
      id: "toilet-cluster-count", type: "symbol", source: "kanto-toilets-src", minzoom: 14.0, filter: ["has", "point_count"],
      layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Regular"], "text-size": 12, "text-allow-overlap": true },
      paint: { "text-color": "#f0fffd", "text-halo-color": "#022c2a", "text-halo-width": 1 }
    });
    if (!map.hasImage("toilet-pin")) {
      try { map.addImage("toilet-pin", createToiletIcon(), { pixelRatio: 2 }); } catch (e) {}
    }
    if (!map.hasImage("toilet-pin-access")) {
      try { map.addImage("toilet-pin-access", createAccessibleToiletIcon(), { pixelRatio: 2 }); } catch (e) {}
    }
    map.addLayer({
      id: "toilet-points", type: "symbol", source: "kanto-toilets-src", minzoom: 14.0, filter: ["!", ["has", "point_count"]],
      layout: { "icon-image": ["case", ["==", ["get", "w"], 1], "toilet-pin-access", "toilet-pin"], "icon-size": ["interpolate", ["linear"], ["zoom"], 12, 0.55, 15, 0.8, 18, 1], "icon-allow-overlap": false, "icon-padding": 2 }
    });
    toilets.layersReady = true;
    keepToiletsBelowTransit();

    if (!toilets.handlersBound) {
      toilets.handlersBound = true;
      var onCluster = function (e) {
        var f = e.features && e.features[0];
        if (!f) return;
        var src = map.getSource("kanto-toilets-src");
        var coords = f.geometry.coordinates.slice();
        var go = function (zoom) { map.easeTo({ center: coords, zoom: Math.min(Math.max(zoom, map.getZoom() + 1) + 0.3, 18), duration: 600 }); };
        var fallback = function () { map.easeTo({ center: coords, zoom: Math.min(map.getZoom() + 2, 18), duration: 600 }); };
        try {
          var pr = src.getClusterExpansionZoom(f.properties.cluster_id);
          if (pr && typeof pr.then === "function") pr.then(go).catch(fallback);
          else src.getClusterExpansionZoom(f.properties.cluster_id, function (err, zoom) { if (err) fallback(); else go(zoom); });
        } catch (err) { fallback(); }
      };
      map.on("click", "toilet-clusters", onCluster);
      map.on("click", "toilet-cluster-count", onCluster);
      map.on("click", "toilet-points", function (e) {
        var f = e.features && e.features[0];
        if (!f) return;
        openToiletPopup(f.properties.idx);
      });
      ["toilet-clusters", "toilet-cluster-count", "toilet-points"].forEach(function (ly) {
        map.on("mouseenter", ly, function () { map.getCanvas().style.cursor = "pointer"; });
        map.on("mouseleave", ly, function () { map.getCanvas().style.cursor = ""; });
      });
      map.on("moveend", function () {
        if (!toilets.on) return;
        if (toilets.popup && toilets.popupIdx != null) {
          var tl = toiletByIdx(toilets.popupIdx);
          if (tl) toilets.popup.setHTML(toiletPopupHtml(tl));
        }
      });
    }
  }

  function toiletByIdx(idx) {
    if (!toilets.items) return null;
    for (var i = 0; i < toilets.items.length; i++) if (toilets.items[i].idx === idx) return toilets.items[i];
    return null;
  }

  function openToiletPopup(idx) {
    var tl = toiletByIdx(idx);
    if (!tl || !state.map) return;
    if (toilets.popup) { var old = toilets.popup; toilets.popup = null; old.remove(); }
    if ($("spotCard")) $("spotCard").hidden = true;
    toilets.popupIdx = idx;
    var pop = new maplibregl.Popup({ closeButton: true, maxWidth: "290px", offset: 16, className: "toilet-popup" + ((tl.flags || "").indexOf("w") >= 0 ? " toilet-popup-access" : "") })
      .setLngLat([tl.lng, tl.lat])
      .setHTML(toiletPopupHtml(tl))
      .addTo(state.map);
    toilets.popup = pop;
    pop.on("close", function () { if (toilets.popup === pop) { toilets.popup = null; toilets.popupIdx = null; } });
  }

  function setToiletVisibility() {
    var map = state.map;
    if (!map || !toilets.layersReady) return;
    TOILET_LAYERS.forEach(function (ly) {
      if (map.getLayer(ly)) map.setLayoutProperty(ly, "visibility", toilets.on ? "visible" : "none");
    });
  }

  function refreshToiletSource() {
    if (!state.map || !toilets.layersReady) return;
    var src = state.map.getSource("kanto-toilets-src");
    if (src) src.setData(toiletGeoJson());
  }

  function updateToiletButton() {
    var btn = $("btnNearToilet");
    if (!btn) return;
    btn.title = t("btnToilets");
    btn.setAttribute("aria-label", t("btnToilets"));
    btn.classList.toggle("on", toilets.on);
    btn.setAttribute("aria-pressed", toilets.on ? "true" : "false");
  }

  // T-69: no filter strip / nearest-3 panel. Side button is a simple
  // on/off toggle showing all toilets (zoom>=14, same as stores).
  function renderToiletFilters() {}
  function renderToiletNearest() {}

  function refreshToiletsLanguage() {
    updateToiletButton();
    var cb = $("btnConv");
    if (cb) { cb.title = t("convStore"); cb.setAttribute("aria-label", t("convStore")); }
    if (toilets.on && toilets.popup && toilets.popupIdx != null) {
      var tl = toiletByIdx(toilets.popupIdx);
      if (tl) toilets.popup.setHTML(toiletPopupHtml(tl));
    }
  }

  function setToiletsOn(on) {
    toilets.on = !!on;
    updateToiletButton();
    if (!toilets.on) {
      if (toilets.popup) { var pp = toilets.popup; toilets.popup = null; pp.remove(); }
      setToiletVisibility();
      return;
    }
    toilets.error = false;
    loadToilets().then(function () {
      // T-63: update the layer feedback count once toilet data arrives
      if (lfPill && !lfPill.hidden && lfLayer === "toilet") lfPill.querySelector(".lf-text").textContent = lfMessage("toilet", true);
      if (!state.map) return;
      setupToiletLayers();
      refreshToiletSource();
      setToiletVisibility();
      keepToiletsBelowTransit();
      updateToiletButton();
    }).catch(function () {});
  }

  function bindToiletUi() {
    var nb = $("btnNearToilet");
    if (nb) nb.addEventListener("click", function () { setToiletsOn(!toilets.on); if (window.DKT_LAYER_FEEDBACK) window.DKT_LAYER_FEEDBACK.show("toilet", toilets.on); });
    updateToiletButton();
  }


  // ---------- T-65 Convenience stores (OSM Overpass, viewport, zoom>=14) ----------
  // Icon size matches the bus-stop icons; brand shown by simplified colour
  // blocks + letter (no trademark artwork).
  var conv = { on: false, popup: null, loading: false, loaded: false, error: false, items: null, timer: null, bound: false };
  function convToast(msg) {
    var el = $("convToast");
    if (!el) {
      el = document.createElement("div"); el.id = "convToast"; el.className = "conv-toast";
      var shell = $("appShell") || document.body; shell.appendChild(el);
    }
    if (!msg) { el.hidden = true; return; }
    el.textContent = msg; el.hidden = false;
  }
  var CONV_BRANDS = [
    { key: "seven", re: /7-?eleven|セブン/i, letter: "7", bg: "#f26522", fg: "#ffffff", label: "7-ELEVEN" },
    { key: "family", re: /family ?mart|ファミリーマート/i, letter: "F", bg: "#009944", fg: "#ffffff", label: "FamilyMart" },
    { key: "lawson", re: /lawson|ローソン/i, letter: "L", bg: "#0068b7", fg: "#ffffff", label: "LAWSON" },
    { key: "ministop", re: /ministop|ミニストップ/i, letter: "M", bg: "#f5c400", fg: "#003399", label: "MINISTOP" },
    { key: "daily", re: /daily ?yamazaki|デイリーヤマザキ|ヤマザキ/i, letter: "D", bg: "#d22630", fg: "#ffffff", label: "Daily Yamazaki" },
    { key: "other", re: /./, letter: "", bg: "#5b6b82", fg: "#ffffff", label: "" }
  ];
  // T-73 (problem 26): typical chain hours when OSM has none, shown as
  // reference only (derived from the chain's recorded hours in stores.json
  // / chain standard; individual stores vary). Non-chain stores stay unknown.
  var SUPER_HOURS_REF = [
    [/まいばすけっと/, "7:00-23:00"], [/マルエツ/, "9:00-22:00"], [/業務スーパー/, "9:00-21:00"],
    [/Big-A|ビッグエー/i, "24h"], [/いなげや/, "9:30-21:30"], [/サミット/, "9:00-23:00"],
    [/西友|SEIYU/i, "24h"], [/オーケーストア|OKストア/, "8:30-21:30"], [/ライフ/, "9:30-22:00"],
    [/ヤオコー/, "9:00-21:45"], [/イトーヨーカドー/, "10:00-22:00"], [/成城石井/, "8:00-23:00"],
    [/マックスバリュ|イオン/, "8:00-23:00"], [/ベルク|ベルクス/, "9:00-24:00"], [/東急ストア/, "10:00-22:00"],
    [/肉のハナマサ/, "24h"], [/オオゼキ/, "10:00-21:00"], [/コモディイイダ/, "9:00-22:00"],
    [/食品館あおば/, "10:00-20:00"], [/アコレ/, "8:00-23:00"], [/ピーコック/, "9:00-23:00"],
    [/相鉄ローゼン/, "8:00-22:45"], [/東武ストア/, "10:00-22:00"], [/ジェーソン/, "10:00-23:00"],
    [/ロピア/, "10:00-21:00"], [/ダイエー/, "7:00-23:00"], [/カスミ/, "9:00-24:00"]
  ];
  function superHoursRef(name) {
    for (var i = 0; i < SUPER_HOURS_REF.length; i++) if (SUPER_HOURS_REF[i][0].test(name || "")) return SUPER_HOURS_REF[i][1];
    return "";
  }
  function convBrand(tags) {
    var hay = ((tags.brand || "") + " " + (tags.name || "") + " " + (tags.operator || ""));
    for (var i = 0; i < CONV_BRANDS.length; i++) if (CONV_BRANDS[i].re.test(hay)) return CONV_BRANDS[i];
    return CONV_BRANDS[CONV_BRANDS.length - 1];
  }
  function createConvIcon(b) {
    var size = 64, c = document.createElement("canvas");
    c.width = size; c.height = size;
    var ctx = c.getContext("2d");
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(6, 6, 52, 52, 12); else ctx.rect(6, 6, 52, 52);
    ctx.fillStyle = b.bg; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.stroke();
    ctx.fillStyle = b.fg;
    if (b.letter) {
      ctx.font = "bold 34px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(b.letter, 32, 35);
    } else {
      // #48: language-neutral storefront glyph for non-chain shops (no kanji)
      ctx.fillRect(17, 20, 30, 5);
      ctx.beginPath(); ctx.moveTo(15, 25); ctx.lineTo(49, 25); ctx.lineTo(46, 31); ctx.lineTo(18, 31); ctx.closePath(); ctx.fill();
      ctx.fillRect(19, 33, 26, 13);
      ctx.fillStyle = b.bg; ctx.fillRect(29, 37, 7, 9);
    }
    return ctx.getImageData(0, 0, size, size);
  }
  // Hank: convenience store / supermarket icons must never cover bus stop
  // icons or names (Toei, Kanto, Airport) or train station icons/labels.
  // All are WebGL symbol layers inserted before station-mini-labels, so the
  // one added last ends up on top; keep conv-points below the lowest of them.
  function keepConvBelowTransit() {
    var map = state.map || window._dktMap;
    if (!map || !map.getLayer || !map.getLayer("conv-points")) return;
    try {
      var order = map.getStyle().layers.map(function (l) { return l.id; });
      var convIdx = order.indexOf("conv-points");
      var lowest = null, lowestIdx = Infinity;
      ["toei-busstop-icons", "kanto-busstop-icons", "airport-bus-stops", "toei-buses-squares", "station-mini-icons", "station-mini-labels"].forEach(function (id) {
        var i = order.indexOf(id);
        if (i >= 0 && i < lowestIdx) { lowestIdx = i; lowest = id; }
      });
      if (lowest && convIdx > lowestIdx) map.moveLayer("conv-points", lowest);
    } catch (e) {}
  }
  // T-69: toilet icons/clusters stay below bus stop, station and airport icons.
  function keepToiletsBelowTransit() {
    var map = state.map || window._dktMap;
    if (!map || !map.getLayer || !map.getLayer("toilet-points")) return;
    try {
      var order = map.getStyle().layers.map(function (l) { return l.id; });
      var lowest = null, lowestIdx = Infinity;
      ["toei-busstop-icons", "kanto-busstop-icons", "airport-bus-stops", "toei-buses-squares", "station-mini-icons", "station-mini-labels", "airport-terminals-layer", "airport-terminals-labels"].forEach(function (id) {
        var i = order.indexOf(id);
        if (i >= 0 && i < lowestIdx) { lowestIdx = i; lowest = id; }
      });
      if (!lowest) return;
      TOILET_LAYERS.forEach(function (id) {
        var i = map.getStyle().layers.map(function (l) { return l.id; }).indexOf(id);
        var li = map.getStyle().layers.map(function (l) { return l.id; }).indexOf(lowest);
        if (i >= 0 && i > li) map.moveLayer(id, lowest);
      });
    } catch (e) {}
  }
  window.DKT_LAYER_ORDER = { keepConvBelowTransit: keepConvBelowTransit, keepToiletsBelowTransit: keepToiletsBelowTransit };

  function setupConvLayers() {
    var map = state.map;
    if (!map || conv.bound) return;
    conv.bound = true;
    CONV_BRANDS.forEach(function (b) {
      if (!map.hasImage("conv-" + b.key)) { try { map.addImage("conv-" + b.key, createConvIcon(b), { pixelRatio: 2 }); } catch (e) {} }
    });
    // T-65b: supermarkets share the layer/button but get a distinct cart icon
    if (!map.hasImage("conv-supermarket")) {
      try { map.addImage("conv-supermarket", createConvIcon({ letter: "🛒", bg: "#0e7c61", fg: "#ffffff" }), { pixelRatio: 2 }); } catch (e) {}
    }
    if (!map.getSource("conv-src")) map.addSource("conv-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    if (!map.getLayer("conv-points")) {
      var beforeLbl = map.getLayer("station-mini-labels") ? "station-mini-labels" : undefined;
      map.addLayer({
        id: "conv-points", type: "symbol", source: "conv-src", minzoom: 14.0,
        layout: {
          "icon-image": ["case", ["==", ["get", "kind"], "supermarket"], "conv-supermarket", ["concat", "conv-", ["get", "brand"]]],
          "icon-size": ["interpolate", ["linear"], ["zoom"], 14.0, 0.7, 16, 1.0],
          "icon-allow-overlap": false, "icon-padding": 3, visibility: "none"
        }
      }, beforeLbl);
      keepConvBelowTransit();
      map.on("click", "conv-points", function (e) {
        var f = e.features && e.features[0]; if (!f) return;
        openConvPopup(f.geometry.coordinates.slice(), f.properties || {});
      });
      map.on("moveend", function () {
        if (!conv.on) return;
        clearTimeout(conv.timer);
        conv.timer = setTimeout(renderConvStores, 250);
      });
    }
  }
  // T-68: prebuilt static data/stores.json (OSM, ODbL) instead of live
  // Overpass queries: one lazy download, viewport filtering locally,
  // capped icon count so the map stays smooth. Zoom>=14 to display.
  function loadConvStores() {
    if (conv.loaded || conv.loading) return;
    conv.loading = true; conv.error = false;
    if (conv.on) convToast(t("convLoading"));
    fetch("data/stores.json?v=20261225a")
      .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
      .then(function (d) {
        conv.loading = false; conv.loaded = true;
        conv.items = (d && d.stores) || [];
        convToast("");
        renderConvStores();
      })
      .catch(function () {
        conv.loading = false; conv.error = true;
        if (conv.on) convToast(t("convError"));
      });
  }
  // #48: unnamed OSM entries fall back to the chain name, else the category.
  function storeFallbackName(it) {
    var key = it[3] || "other";
    if (it[2] !== 1 && key !== "other") {
      for (var j = 0; j < CONV_BRANDS.length; j++) if (CONV_BRANDS[j].key === key && CONV_BRANDS[j].label) return CONV_BRANDS[j].label;
    }
    return it[2] === 1 ? t("superGeneric") : t("convGeneric");
  }
  // T-74: one rich convenience/supermarket popup for both the map icon and the nearby list.
  function openConvPopup(coords, pr) {
    var map = state.map;
    if (!map || !coords) return;
    pr = pr || {};
    var isSuper = pr.kind === "supermarket";
        var html = '<div class="toilet-pop"><div class="tl-name">' + (isSuper ? "🛒 " : "🏪 ") + escHtml(pr.name || pr.brandLabel || t(isSuper ? "supermarket" : "convStore")) + '</div>' +
          (isSuper ? '<div class="tl-dist">' + escHtml(t("supermarket")) + '</div>' : '') +
          (pr.brandLabel ? '<div class="tl-dist">' + escHtml(pr.brandLabel) + '</div>' : '') +
          (isSuper ? '<div class="tl-dist">🕒 ' + escHtml(pr.hours ? t("convHours") + ': ' + pr.hours : (superHoursRef(pr.name) ? t("convHoursRef", { h: superHoursRef(pr.name) }) : t("convHoursUnknown"))) + '</div>' : '') +
          walkBtnHtml(coords[1], coords[0], pr.name || pr.brandLabel || "") +
          '<div class="tl-src">© OpenStreetMap contributors (ODbL)</div></div>';
    if (conv.popup) conv.popup.remove();
    conv.popup = new maplibregl.Popup({ closeButton: true, maxWidth: "300px", className: "toilet-popup" })
      .setLngLat(coords.slice()).setHTML(html).addTo(map);
  }
  function convPropsFromItem(it) { // [lng, lat, kind(0=conv,1=super), brandKey, name, hours]
    var isSuper = it[2] === 1, br = null;
    for (var j = 0; j < CONV_BRANDS.length; j++) if (CONV_BRANDS[j].key === it[3]) { br = CONV_BRANDS[j]; break; }
    return { kind: isSuper ? "supermarket" : "convenience", brand: it[3] || "other",
      brandLabel: isSuper ? "" : (br ? br.label : ""), name: it[4] || storeFallbackName(it), hours: it[5] || "" };
  }

  function renderConvStores() {
    var map = state.map;
    if (!map || !conv.on) return;
    var src = map.getSource("conv-src");
    if (!src) return;
    if (map.getZoom() < 14) {
      src.setData({ type: "FeatureCollection", features: [] });
      convToast(t("convZoom"));
      return;
    }
    if (!conv.loaded) { loadConvStores(); return; }
    convToast("");
    var b = map.getBounds(), pad = 0.01;
    var sLat = b.getSouth() - pad, nLat = b.getNorth() + pad, wLng = b.getWest() - pad, eLng = b.getEast() + pad;
    var feats = [], CAP = 600;
    var items = conv.items || [];
    var cand = [];
    for (var i = 0; i < items.length; i++) {
      var it0 = items[i];
      if (it0[1] >= sLat && it0[1] <= nLat && it0[0] >= wLng && it0[0] <= eLng) cand.push(it0);
    }
    if (cand.length > CAP) { // keep nearest to map center, avoids arbitrary cut
      var c0 = map.getCenter();
      cand.sort(function (a, b2) {
        return ((a[0]-c0.lng)*(a[0]-c0.lng)+(a[1]-c0.lat)*(a[1]-c0.lat)) -
               ((b2[0]-c0.lng)*(b2[0]-c0.lng)+(b2[1]-c0.lat)*(b2[1]-c0.lat));
      });
      cand = cand.slice(0, CAP);
    }
    for (var i = 0; i < cand.length; i++) {
      var it = cand[i]; // [lng, lat, kind(0=conv,1=super), brandKey, name, hours]
      var isSuper = it[2] === 1;
      var br = null;
      for (var j = 0; j < CONV_BRANDS.length; j++) if (CONV_BRANDS[j].key === it[3]) { br = CONV_BRANDS[j]; break; }
      feats.push({ type: "Feature", geometry: { type: "Point", coordinates: [it[0], it[1]] },
        properties: { kind: isSuper ? "supermarket" : "convenience", brand: it[3] || "other",
          brandLabel: isSuper ? "" : (br ? br.label : ""), name: it[4] || storeFallbackName(it), hours: it[5] || "" } });
    }
    src.setData({ type: "FeatureCollection", features: feats });
  }
  function bindConvUi() {
    var btn = $("btnConv");
    if (!btn) return;
    btn.addEventListener("click", function () {
      conv.on = !conv.on;
      if (window.DKT_LAYER_FEEDBACK) setTimeout(function () { window.DKT_LAYER_FEEDBACK.show("conv", conv.on); }, 0);
      btn.classList.toggle("on", conv.on);
      btn.setAttribute("aria-pressed", conv.on ? "true" : "false");
      if (conv.on && state.map && state.map.getZoom() < 14) btn.title = t("convZoom");
      setupConvLayers();
      var map = state.map;
      if (map && map.getLayer("conv-points")) map.setLayoutProperty("conv-points", "visibility", conv.on ? "visible" : "none");
      keepConvBelowTransit();
      if (conv.on) { loadConvStores(); renderConvStores(); }
      else { convToast(""); if (conv.popup) { conv.popup.remove(); conv.popup = null; } }
    });
  }

  // ---------- T-65 Airport limousine bus stops (proxy GTFS, joint operators) ----------
  var airportBus = { loaded: false, popup: null };
  function loadAirportBusStops() {
    if (airportBus.loaded) return;
    airportBus.loaded = true;
    // T-67: prefer offline-prebuilt static data/airport-bus.json; otherwise
    // fetch one operator at a time from the proxy (all-at-once unzip hit
    // Cloudflare error 1102). A failed operator does not block the others.
    var fetchJson = function (url) {
      return fetch(url, { headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); });
    };
    // #46: data/airport-bus.json is not shipped; go straight to the proxy
    // (one operator at a time) so page load has no 404.
    var loadStops = Promise.resolve([])
      .then(function (stops) {
        if (stops.length || !state.odpt || !state.odpt.proxy) return stops;
        var ops = ["keio", "kanto", "seibu"], all = [];
        var seq = Promise.resolve();
        ops.forEach(function (op) {
          seq = seq.then(function () {
            return fetchJson(state.odpt.proxy + "/api/airport-bus?op=" + op)
              .then(function (d) { all = all.concat((d && d.stops) || []); })
              .catch(function () {});
          });
        });
        return seq.then(function () { return all; });
      });
    loadStops
      .then(function (stops) {
        if (!stops.length || !state.map) return;
        var map = state.map;
        var trySetup = function () {
          if (!state.mapReady) { setTimeout(trySetup, 1500); return; }
          if (!map.hasImage("airport-bus-icon")) {
            var size = 64, c = document.createElement("canvas"); c.width = size; c.height = size;
            var ctx = c.getContext("2d");
            ctx.beginPath(); ctx.arc(32, 32, 27, 0, Math.PI * 2);
            ctx.fillStyle = "#2a1a05"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#ffb020"; ctx.stroke();
            ctx.font = "30px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
            ctx.fillText("✈", 32, 34);
            try { map.addImage("airport-bus-icon", ctx.getImageData(0, 0, size, size), { pixelRatio: 2 }); } catch (e) {}
          }
          if (!map.getSource("airport-bus-src")) {
            map.addSource("airport-bus-src", { type: "geojson", data: { type: "FeatureCollection", features: stops.map(function (st, i) {
              return { type: "Feature", geometry: { type: "Point", coordinates: [st.lng, st.lat] },
                properties: { idx: i, name: st.name || "", operator: st.operator || "", deps: JSON.stringify(st.departures || []) } };
            }) } });
          }
          if (!map.getLayer("airport-bus-stops")) {
            var beforeLbl = map.getLayer("station-mini-labels") ? "station-mini-labels" : undefined;
            map.addLayer({ id: "airport-bus-stops", type: "symbol", source: "airport-bus-src", minzoom: 11,
              layout: { "icon-image": "airport-bus-icon",
                "icon-size": ["interpolate", ["linear"], ["zoom"], 11, 0.55, 14, 0.78, 16, 1.0],
                "icon-allow-overlap": false, "icon-padding": 3 } }, beforeLbl);
            keepConvBelowTransit();
            map.on("click", "airport-bus-stops", function (e) {
              var f = e.features && e.features[0]; if (!f) return;
              var pr = f.properties || {}, deps = [];
              try { deps = JSON.parse(pr.deps || "[]"); } catch (err) {}
              var now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Tokyo" }));
              var nowMin = now.getHours() * 60 + now.getMinutes();
              var next = deps.filter(function (x) { return x.min >= nowMin; }).slice(0, 5);
              var rows = next.length ? next.map(function (x) {
                return '<div><b>' + escHtml(x.time) + '</b> ' + escHtml(x.route || "") + ' ' + escHtml(x.destination || "") + '</div>';
              }).join("") : '<div>—</div>';
              var html = '<div class="toilet-pop"><div class="tl-name">✈🚌 ' + escHtml(t("airportBus")) + '</div>' +
                '<div class="tl-dist">' + escHtml(pr.name) + (pr.operator ? ' · ' + escHtml(pr.operator) : '') + '</div>' +
                '<div class="tl-dist">' + rows + '</div>' +
                '<div class="tl-src">' + escHtml(t("airportBusNote")) + ' (ODPT)</div></div>';
              if (airportBus.popup) airportBus.popup.remove();
              airportBus.popup = new maplibregl.Popup({ closeButton: true, maxWidth: "300px", className: "toilet-popup" })
                .setLngLat(f.geometry.coordinates.slice()).setHTML(html).addTo(map);
            });
          }
        };
        trySetup();
      })
      .catch(function () { /* no airport-bus data: layer simply absent */ });
  }

  // ---------- Kanto JNTO Tourist Information Centers (WebGL clustered) ----------
  var TIC_LAYERS = ["tic-clusters", "tic-cluster-count", "tic-points", "tic-point-label"];

  function escHtml(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function fallbackTicList() {
    return Object.keys(TOURIST_INFO_CENTERS).map(function (key) {
      var t = TOURIST_INFO_CENTERS[key];
      return {
        id: "tic-local-" + key, pref: "東京都", prefEn: "Tokyo", name: t.name, nameEn: t.nameEn,
        cat: t.source, catEn: "", lat: t.lat, lng: t.lng, station: t.near, stationEn: t.nearEn,
        hours: t.hours, access: t.access, services: t.services, source: t.source, existingKey: key
      };
    });
  }

  function ticList() {
    return state.kantoTics && state.kantoTics.length ? state.kantoTics : fallbackTicList();
  }

  function ticGeoJson() {
    return {
      type: "FeatureCollection",
      features: ticList().map(function (t, i) {
        return {
          type: "Feature",
          properties: { idx: i, name: t.name },
          geometry: { type: "Point", coordinates: [t.lng, t.lat] }
        };
      })
    };
  }

  function setupTicLayers() {
    var map = state.map;
    if (!map || state.ticLayersReady) return;
    map.addSource("kanto-tics-src", {
      type: "geojson",
      data: ticGeoJson(),
      cluster: true,
      clusterMaxZoom: 13,
      clusterRadius: 42
    });
    map.addLayer({
      id: "tic-clusters",
      minzoom: 14.0,
      type: "circle",
      source: "kanto-tics-src",
      filter: ["has", "point_count"],
      paint: {
        "circle-color": "rgba(6,28,58,.88)",
        "circle-radius": ["step", ["get", "point_count"], 15, 10, 19, 30, 24, 80, 29],
        "circle-stroke-width": 2.2,
        "circle-stroke-color": "#00f0ff",
        "circle-blur": 0.05
      }
    });
    map.addLayer({
      id: "tic-cluster-count",
      minzoom: 14.0,
      type: "symbol",
      source: "kanto-tics-src",
      filter: ["has", "point_count"],
      layout: {
        "text-field": ["get", "point_count_abbreviated"],
        "text-font": ["Noto Sans Regular"],
        "text-size": 12,
        "text-allow-overlap": true
      },
      paint: { "text-color": "#e9feff", "text-halo-color": "#03101f", "text-halo-width": 1 }
    });
    map.addLayer({
      id: "tic-points",
      minzoom: 14.0,
      type: "circle",
      source: "kanto-tics-src",
      filter: ["!", ["has", "point_count"]],
      paint: {
        "circle-radius": 8.5,
        "circle-color": "#06243a",
        "circle-stroke-width": 2,
        "circle-stroke-color": "#38d9ff",
        "circle-opacity": 0.96
      }
    });
    map.addLayer({
      id: "tic-point-label",
      minzoom: 14.0,
      type: "symbol",
      source: "kanto-tics-src",
      filter: ["!", ["has", "point_count"]],
      layout: {
        "text-field": "i",
        "text-font": ["Noto Sans Regular"],
        "text-size": 12,
        "text-allow-overlap": true,
        "text-ignore-placement": true
      },
      paint: { "text-color": "#9ef6ff" }
    });
    state.ticLayersReady = true;

    if (!state.ticHandlersBound) {
      state.ticHandlersBound = true;
      var onTicClusterClick = function (e) {
        var f = e.features && e.features[0];
        if (!f) return;
        var src = map.getSource("kanto-tics-src");
        var cid = f.properties.cluster_id;
        var coords = f.geometry.coordinates.slice();
        var go = function (zoom) { map.easeTo({ center: coords, zoom: Math.min(zoom, 17), duration: 600 }); };
        try {
          var p = src.getClusterExpansionZoom(cid);
          if (p && typeof p.then === "function") p.then(go).catch(function () {});
          else src.getClusterExpansionZoom(cid, function (err, zoom) { if (!err) go(zoom); });
        } catch (err) {}
      };
      map.on("click", "tic-points", function (e) {
        var f = e.features && e.features[0];
        if (!f) return;
        var t = ticList()[f.properties.idx];
        if (t) openTicCard(t, t.existingKey || null);
      });
      map.on("click", "tic-clusters", onTicClusterClick);
      map.on("click", "tic-cluster-count", onTicClusterClick);
      ["tic-clusters", "tic-cluster-count", "tic-points"].forEach(function (ly) {
        map.on("mouseenter", ly, function () { map.getCanvas().style.cursor = "pointer"; });
        map.on("mouseleave", ly, function () { map.getCanvas().style.cursor = ""; });
      });
    }
    setTicVisibility();
  }

  function setTicVisibility() {
    var map = state.map;
    if (!map || !state.ticLayersReady) return;
    TIC_LAYERS.forEach(function (ly) {
      if (map.getLayer(ly)) map.setLayoutProperty(ly, "visibility", state.showTics ? "visible" : "none");
    });
  }

  function updateTicButton() {
    var btn = $("btnTics");
    if (!btn) return;
    var n = state.kantoTics && state.kantoTics.length ? state.kantoTics.length : 0;
    var base = t("btnTics");
    btn.textContent = (state.showTics && n) ? base + " (" + n + ")" : base;
  }

  function renderTicMarkers() {
    state.ticMarkers.forEach(function (m) { m.remove(); });
    state.ticMarkers = [];
    if (!state.mapReady) return;
    if (!state.ticLayersReady) setupTicLayers();
    var src = state.map.getSource("kanto-tics-src");
    if (src) src.setData(ticGeoJson());
    setTicVisibility();
    updateTicButton();
  }

  function loadKantoTics() {
    if (state.kantoTics || state.kantoTicsLoading) return;
    state.kantoTicsLoading = true;
    loadPathwaysData(); fetch("data/tic-i18n.json?v=20261225p").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d) TIC_I18N = d; }).catch(function () {}).then(function () { return fetch("data/kanto-tics.json"); })
      .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
      .then(function (d) {
        var list = d && Array.isArray(d.centers) ? d.centers : (Array.isArray(d) ? d : []);
        list = list.filter(function (t) { return t && typeof t.lat === "number" && typeof t.lng === "number"; });
        if (!list.length) return;
        state.kantoTics = list;
        renderTicMarkers();
        if (state.routes.length) renderRoutePanel();
        if (!$("spotCard").hidden && state.openSpotId) {
          var sp = spotById(state.openSpotId);
          if (sp) openSpotCard(sp);
        }
      })
      .catch(function () {});
  }

  function stationNodeForTic(tic) {
    var g = state.graph;
    if (!g) return null;
    var cands = [];
    if (tic.station) {
      String(tic.station).split(/[・\/／]/).forEach(function (s) { cands.push(s.trim()); });
    }
    for (var i = 0; i < cands.length; i++) {
      var nm = cands[i];
      if (g.byName[nm] && g.byName[nm].length) return g.nodes[g.byName[nm][0]];
    }
    var best = null, bd = Infinity;
    for (var k = 0; k < g.nodes.length; k++) {
      var nd = g.nodes[k];
      var dd = hav(tic.lat, tic.lng, nd.lat, nd.lng);
      if (dd < bd) { bd = dd; best = nd; }
    }
    return best;
  }

  function nearestTicForSpot(spot) {
    var list = ticList();
    var best = null, bd = Infinity;
    for (var i = 0; i < list.length; i++) {
      var t = list[i];
      var d = hav(spot.lat, spot.lng, t.lat, t.lng);
      if (d < bd) { bd = d; best = t; }
    }
    return best ? { tic: best, dist: Math.round(bd) } : null;
  }

  function openTicCard(tic, spotKey) {
    $("spotCard").dataset.kind = "tic";
    $("spotCard").dataset.ticId = tic.id || "";
    delete $("spotCard").dataset.spotId;
    state.openSpotId = null;
    var catLabel = tic.cat || tic.source || "JNTO";
    state.openTic = { tic: tic, spotKey: spotKey };
    $("spotCat").textContent = ticPref(tic) + " ・ " + ticCatLabel(tic);
    $("spotName").textContent = ticName(tic);
    var desc = "<strong>" + escHtml(t("ticHours")) + ":</strong> " + escHtml(ticHours(tic));
    if (ticAccess(tic)) desc += "<br><strong>" + escHtml(t("ticAccess")) + ":</strong> " + escHtml(ticAccess(tic));
    if (tic.addr) desc += "<br><strong>" + escHtml(t("ticAddr")) + ":</strong> " + escHtml(ticAddr(tic));
    if (ticServices(tic)) desc += '<span class="spot-desc-en">' + escHtml(ticServices(tic)) + '</span>';
    $("spotDesc").innerHTML = desc;
    if ($("spotMeta")) { $("spotMeta").innerHTML = ""; $("spotMeta").hidden = true; }
    var nearNode = stationNodeForTic(tic);
    var nearName = nearNode ? nearNode.name : (tic.station || "");
    var nearEn = tic.stationEn && nearNode && tic.station === nearNode.name ? tic.stationEn : (nearNode && nearNode.name || "");
    var pwTag = GTFS_PATHWAYS_HUBS[nearName] ? ' <span class="pathways-badge">♿ ' + escHtml(t("pathwaysHub")) + '</span>' : "";
    var ticStationTxt = tic.station ? stationLabelFor(tic.station, tic.stationEn) : stationLabelFor(nearName, nearEn && nearEn !== nearName ? nearEn : "");
    $("spotNear").innerHTML = escHtml(t("spotNearest") + ": " + ticStationTxt) + pwTag +
      '<br><span class="stic-src">' + escHtml(t("srcLabel")) + ': ' + escHtml(tic.source || "JNTO TIC") + '</span>';
    if ($("spotTic")) $("spotTic").hidden = true;
    if ($("spotNearby")) $("spotNearby").hidden = true;
    if ($("spotLocker")) renderSpotLocker(null, nearName);

    $("spotViaBtn").textContent = t("spotVia");
    $("spotViaBtn").onclick = function () {
      if (!nearName) return;
      state.activeQuest = null;
      syncQuestChips();
      var linkedSpot = spotById(spotKey) || { id: "tic-" + tic.id, name: tic.name, nameEn: tic.nameEn, near: nearName, lat: tic.lat, lng: tic.lng };
      state.stopover = linkedSpot;
      $("spotCard").hidden = true;
      recalcAndRender(true);
    };
    setSpotWalkBtn(tic.lat, tic.lng, ticName(tic), function () { return ticName(tic); });
    $("spotCard").hidden = false;
  }

  function openSpotCard(spot) {
    if (lfDrawer && !lfDrawer.hidden) lfDrawer.hidden = true; // T-63b: keep list drawer from covering detail cards
    if (!state.kantoTics && !state.kantoTicsLoading) loadKantoTics();
    $("spotCard").dataset.kind = "spot";
    $("spotCard").dataset.spotId = spot.id || "";
    delete $("spotCard").dataset.ticId;
    state.openTic = null;
    $("spotCat").textContent = spotCat(spot);
    $("spotName").textContent = spotName(spot);
    $("spotDesc").textContent = spotDesc(spot);
    var sm = SPOT_META[spot.id] || {};
    var sHoursRaw = sm.hours || spot.hours || "";
    var sHours = (sHoursRaw && typeof sHoursRaw === "object") ? (sHoursRaw[currentLang] || sHoursRaw.ja || "") : sHoursRaw;
    var sUrl = sm.url || spot.url || "";
    var metaEl = $("spotMeta");
    if (metaEl) {
      function locText(v) {
        if (!v) return "";
        if (typeof v === "object") return v[currentLang] || v.ja || "";
        return String(v);
      }
      var hi = locText(sm.highlights);
      var bt = locText(sm.bestTime);
      var st = locText(sm.stay);
      var rows = "";
      if (hi) rows += '<div class="spot-fact spot-fact-hi"><span class="spot-fact-k">' + escHtml(t("spotHighlights")) + '</span><span class="spot-fact-v">' + escHtml(hi) + '</span></div>';
      if (bt) rows += '<div class="spot-fact"><span class="spot-fact-k">' + escHtml(t("spotBestTime")) + '</span><span class="spot-fact-v">' + escHtml(bt) + '</span></div>';
      if (st) rows += '<div class="spot-fact"><span class="spot-fact-k">' + escHtml(t("spotStay")) + '</span><span class="spot-fact-v">' + escHtml(st) + '</span></div>';
      if (sHours) rows += '<div class="spot-fact"><span class="spot-fact-k">🕒 ' + escHtml(t("spotHours")) + '</span><span class="spot-fact-v">' + escHtml(phraseI18n(sHours)) + '</span></div>';
      if (sUrl) rows += '<div class="spot-fact"><span class="spot-fact-k">🔗 ' + escHtml(t("spotOfficial")) + '</span><span class="spot-fact-v"><a href="' + escHtml(sUrl) + '" target="_blank" rel="noopener noreferrer">' + escHtml(t("spotOfficial")) + ' ↗</a></span></div>';
      metaEl.innerHTML = rows;
      metaEl.hidden = !rows;
    }
    var pwTag = GTFS_PATHWAYS_HUBS[spot.near] ? ' <span class="pathways-badge">♿ ' + escHtml(t("pathwaysHub")) + '</span>' : "";
    var walkTxt = "";
    if (typeof sm.walkMin === "number" && !sm.walkImpractical) {
      walkTxt = (currentLang === "ja" ? " ・ " : " · ") + t("spotWalk", { n: sm.walkMin });
    }
    var accessNote = "";
    if (sm.accessNote) {
      accessNote = (typeof sm.accessNote === "object") ? (sm.accessNote[currentLang] || sm.accessNote.ja || "") : String(sm.accessNote);
    }
    $("spotNear").innerHTML = escHtml(t("spotNearest") + ": " + stationLabelFor(spot.near, spot.nearEn) + walkTxt) + pwTag +
      (accessNote ? '<div class="spot-access-note"><span class="spot-fact-k">' + escHtml(t("spotAccess")) + '</span> ' + escHtml(accessNote) + '</div>' : "");

    // Show nearest verified JNTO Tourist Information Center across Kanto (観光案内所)
    state.openSpotId = spot.id;
    var ticEl = $("spotTic");
    var nt = nearestTicForSpot(spot);
    var tic = nt && nt.tic;
    if (ticEl) {
      if (tic) {
        var dStr = nt.dist >= 1000 ? (nt.dist / 1000).toFixed(1) + "km" : nt.dist + "m";
        ticEl.innerHTML =
          '<div class="stic-head"><span class="stic-tag">ℹ ' + escHtml(t("ticNearest")) + '</span><span class="stic-src">' + escHtml(ticPref(tic)) + (currentLang === "ja" ? ' ・ ' : ' · ') + escHtml(ticCatLabel(tic)) + '</span></div>' +
          '<div class="stic-name">' + escHtml(ticName(tic)) + '</div>' +
          '<div class="stic-meta">📏 ' + escHtml(t("ticStraight", { d: dStr })) + (tic.hours ? '<br>🕒 ' + escHtml(ticHours(tic)) : '') + (ticAccess(tic) ? '<br>📍 ' + escHtml(ticAccess(tic)) : '') + (ticServices(tic) ? '<br>🌐 ' + escHtml(ticServices(tic)) : '') + '</div>';
        ticEl.hidden = false;
      } else {
        ticEl.hidden = true;
      }
    }

    renderSpotLocker(spot.id, spot.near);

    // Auto-compute 3 closest walkable/roaming spots
    var nearby = TOURIST_SPOTS
      .filter(function (s) { return s.id !== spot.id; })
      .map(function (s) {
        var d = Math.round(hav(spot.lat, spot.lng, s.lat, s.lng));
        return { spot: s, dist: d, walkMin: Math.max(1, Math.round(d / 80)) };
      })
      .sort(function (a, b) { return a.dist - b.dist; })
      .slice(0, 3);

    var nbEl = $("spotNearby");
    if (nbEl) {
      nbEl.innerHTML = '<div class="sn-title">' + escHtml(t("spotNearby")) + '</div><div class="sn-list"></div>';
      var list = nbEl.querySelector(".sn-list");
      nearby.forEach(function (it) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "sn-btn";
        var distLabel = it.dist >= 1000 ? (it.dist / 1000).toFixed(1) + "km" : it.dist + "m";
        b.innerHTML = '<span>' + escHtml(spotName(it.spot)) + '</span><span class="sn-btn-dist">' + distLabel + '・' + escHtml(t("spotWalk", { n: it.walkMin })) + '</span>';
        b.addEventListener("click", function () {
          openSpotCard(it.spot);
          if (state.map) state.map.easeTo({ center: [it.spot.lng, it.spot.lat], duration: 450 });
        });
        list.appendChild(b);
      });
      nbEl.hidden = false;
    }

    $("spotViaBtn").textContent = t("spotVia");
    $("spotViaBtn").onclick = function () {
      state.activeQuest = null;
      syncQuestChips();
      state.stopover = spot;
      $("spotCard").hidden = true;
      recalcAndRender(true);
    };
    setSpotWalkBtn(spot.lat, spot.lng, spotName(spot), function () { return spotName(spot); });
    $("spotCard").hidden = false;
  }

  function syncQuestChips() {
    Array.prototype.forEach.call(document.querySelectorAll(".quest-chip"), function (btn) {
      var qid = btn.getAttribute("data-quest");
      btn.classList.toggle("on", !!(state.activeQuest && state.activeQuest.id === qid));
    });
  }

  // ---------- Render Routes, Beacons, Callouts & HUD Panels ----------
  var sampleRouteActive = true;
  var lastHudBottomH = "";
  function syncHudBottomHeight() {
    var hb = document.querySelector(".hud-bottom");
    if (!hb) return;
    var v = Math.round(hb.getBoundingClientRect().height) + "px";
    // T-52: called every 1.5s; setting a :root custom property invalidates
    // style for everything using it (route panel, T-50 board anchor) even
    // when the value is identical — only write on real change.
    if (v !== lastHudBottomH) {
      lastHudBottomH = v;
      document.documentElement.style.setProperty("--hud-bottom-h", v);
    }
  }
  window.addEventListener("resize", syncHudBottomHeight);
  setInterval(syncHudBottomHeight, 1500);
  setTimeout(syncHudBottomHeight, 0);

  function updateSampleTag() {
    var el = $("sampleRouteTag");
    if (!el) return;
    el.hidden = !sampleRouteActive;
    el.textContent = t("sampleTag");
  }
  function markRouteCustom() { sampleRouteActive = false; updateSampleTag(); }

  function badgeInk(c) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(c || ""));
    if (!m) return "#fff";
    var n = parseInt(m[1], 16);
    return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) > 160 ? "#111" : "#fff";
  }
  function mergeStationHits(list) {
    var map = {}, out = [];
    (list || []).forEach(function (e) {
      var k = e.st;
      if (!map[k]) { map[k] = { st: e.st, items: [] }; out.push(map[k]); }
      if (!map[k].items.some(function (x) { return x.op === e.op && x.line === e.line; })) map[k].items.push(e);
    });
    return out;
  }

  function recalcAndRender(fitView) {
    if (typeof walkState !== "undefined" && walkState && walkState.active) { syncWalkOdLabels(); return; }
    if (!state.graph) return;
    $("originLabel").textContent = trSt(state.origin.name);
    $("destLabel").textContent = trSt(state.dest.name);
    updateSampleTag();
    syncBoardToOrigin();

    state.routes = computeCandidateRoutes();
    state.activeIdx = 0;
    paintMapRoutes();
    renderRoutePanel();
    updateLiveStatusBadge();
    if (fitView) fitMapToRoutes();
  }

  function paintMapRoutes() {
    if (!state.mapReady) return;
    if (typeof walkState !== "undefined" && walkState && walkState.active) { clearTrainRouteDisplay(); return; }
    var routeFeatures = [];
    var nodeFeatures = [];

    var order = state.routes.map(function (_, i) { return i; }).sort(function (a, b) {
      return (a === state.activeIdx ? 1 : 0) - (b === state.activeIdx ? 1 : 0);
    });

    order.forEach(function (idx) {
      var r = state.routes[idx];
      var isAct = idx === state.activeIdx ? 1 : 0;
      routeFeatures.push({
        type: "Feature",
        properties: { idx: idx, color: r.color, active: isAct },
        geometry: { type: "LineString", coordinates: r.fullCoords }
      });
      r.segments.forEach(function (seg) {
        if (seg.type === "rail") {
          seg.coords.forEach(function (pt, pIdx) {
            var isEnd = pIdx === 0 || pIdx === seg.coords.length - 1;
            if (isAct || isEnd) {
              nodeFeatures.push({
                type: "Feature",
                properties: { color: r.color, xfer: isEnd ? 1 : 0, name: (seg.stations && seg.stations[pIdx]) || "" },
                geometry: { type: "Point", coordinates: pt }
              });
            }
          });
        }
      });
    });

    state.map.getSource("routes-src").setData({ type: "FeatureCollection", features: routeFeatures });
    state.map.getSource("route-nodes-src").setData({ type: "FeatureCollection", features: nodeFeatures });

    state.beaconMarkers.forEach(function (m) { m.remove(); });
    state.beaconMarkers = [];
    if (state.routes.length) {
      if (state.activeQuest) {
        var qSpots = state.activeQuest.spots.map(spotById).filter(Boolean);
        var qCols = ["#00f0ff", "#ffd166", "#e843ff"];
        qSpots.forEach(function (sp, idx) {
          addBeacon([sp.lng, sp.lat], (idx + 1) + ". " + spotName(sp), qCols[idx % qCols.length]);
        });
      } else if (state.stopover && state.routes.length >= 2) {
        addBeacon(state.routes[0].fullCoords[0], t("beaconOrigin", { st: trSt(state.origin.name) }), "#00f0ff", true);
        addBeacon([state.stopover.lng, state.stopover.lat], t("beaconVia", { st: spotName(state.stopover) }), "#ffd166", false);
        var lastLeg = state.routes[state.routes.length - 1];
        addBeacon(lastLeg.fullCoords[lastLeg.fullCoords.length - 1], t("beaconDest", { st: state.dest.name }), "#e843ff", false);
      } else {
        var r0 = state.routes[state.activeIdx] || state.routes[0];
        var startPt = r0.fullCoords[0], endPt = r0.fullCoords[r0.fullCoords.length - 1];
        addBeacon(startPt, t("beaconOrigin", { st: trSt(state.origin.name) }), "#00f0ff", true);
        addBeacon(endPt, t("beaconDest", { st: trSt(state.dest.name) }), "#e843ff", false);
      }
    }

    state.calloutMarkers.forEach(function (m) { m.remove(); });
    state.calloutMarkers = [];
    // Floating on-map route callout cards removed per user request (route lines, bottom summary & drawer stay).
    state.routes.forEach(function (r, idx) {
      return;
      var el = document.createElement("div");
      el.className = "map-callout" + (idx === state.activeIdx ? " active" : "");
      el.style.setProperty("--rc", r.color);
      el.innerHTML =
        '<div class="mc-box">' +
          '<span class="mc-badge">' + r.badge + '</span>' +
          '<span class="mc-meta">' + escHtml(t("calloutMeta", { m: r.estMin, n: r.transfers })) + '</span>' +
        '</div>' +
        '<div class="mc-stem"></div>' +
        '<div class="mc-dot"></div>';
      el.addEventListener("click", function (ev) {
        ev.stopPropagation();
        state.activeIdx = idx;
        paintMapRoutes();
        renderRoutePanel();
      });
      var m = new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat(r.calloutCoord)
        .addTo(state.map);
      state.calloutMarkers.push(m);
    });
  }

  function addBeacon(lngLat, label, color, isOrigin) {
    var el = document.createElement("div");
    el.className = "beacon-marker";
    el.style.setProperty("--bc", color);
    el.innerHTML = '<span class="beacon-label">' + label + '</span><span class="beacon-pad"><span class="beacon-core"></span></span>';
    if (isOrigin || label.indexOf("現在地：") === 0) {
      el.classList.add("beacon-origin");
      el.setAttribute("role", "button");
      el.setAttribute("title", t("legBoardBtn"));
      el.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var dist = null;
        if (gps.on && gps.pos && gps.nearest && gps.nearest.name === state.origin.name) dist = gps.nearest.dist;
        showMapBoard({ name: state.origin.name, op: state.origin.op, line: state.origin.line, dist: dist }, false);
      });
    }
    var m = new maplibregl.Marker({ element: el, anchor: "bottom" }).setLngLat(lngLat).addTo(state.map);
    state.beaconMarkers.push(m);
  }

  function fitMapToRoutes() {
    if (!state.mapReady || !state.routes.length) return;
    var b = new maplibregl.LngLatBounds();
    state.routes.forEach(function (r) { r.fullCoords.forEach(function (pt) { b.extend(pt); }); });
    var isDesktop = window.innerWidth >= 900;
    state.map.fitBounds(b, {
      padding: isDesktop ? { top: 125, bottom: 110, left: 452, right: 84 } : { top: 130, bottom: 225, left: 48, right: 48 },
      pitch: state.tilt3d ? 56 : 0,
      bearing: compassActive ? state.map.getBearing() : (state.tilt3d ? -16 : 0),
      duration: 750,
      maxZoom: 13.4
    });
  }

  function normalizeJrLineForPathways(lineName) {
    var s = String(lineName || "").replace(/^JR/, "").replace(/[（(][^）)]*[）)]/g, "").trim();
    if (/京浜東北|根岸/.test(s)) return "京浜東北線・根岸線";
    if (/埼京|川越/.test(s)) return "埼京線・川越線";
    if (/中央.*総武|総武.*各駅/.test(s)) return "中央・総武各駅停車";
    if (/中央線|中央快速/.test(s)) return "中央線快速";
    if (/総武快速/.test(s)) return "総武快速線";
    if (/常磐.*快速/.test(s)) return "常磐線快速";
    if (/湘南新宿/.test(s)) return "湘南新宿ライン";
    if (/山手/.test(s)) return "山手線";
    if (/東海道/.test(s)) return "東海道線";
    if (/横須賀/.test(s)) return "横須賀線";
    if (/京葉/.test(s)) return "京葉線";
    if (/宇都宮/.test(s)) return "宇都宮線";
    if (/高崎/.test(s)) return "高崎線";
    return s;
  }

  function lookupPathwaysTransfer(stName, prevRail, nextRail) {
    var pd = state.pathwaysData && state.pathwaysData.stations;
    if (!pd || !stName || !pd[stName]) return null;
    var st = pd[stName];
    var pair = null;
    if (prevRail && nextRail && st.pairs) {
      var la = normalizeJrLineForPathways(prevRail.line);
      var lb = normalizeJrLineForPathways(nextRail.line);
      if (la && lb && la !== lb) {
        var key = la < lb ? la + "|" + lb : lb + "|" + la;
        if (st.pairs[key]) pair = st.pairs[key];
      }
    }
    if (pair) {
      return {
        stName: stName, exact: true,
        sM: pair.sM != null ? pair.sM : st.stdAvgM,
        sT: pair.sT != null ? pair.sT : st.stdAvgMin,
        bM: pair.bM, bT: pair.bT,
        elevators: st.elevators, gates: st.gates, pathways: st.pathways
      };
    }
    return {
      stName: stName, exact: false,
      sM: st.stdAvgM, sT: st.stdAvgMin,
      bM: st.bfAvgM, bT: st.bfAvgMin,
      elevators: st.elevators, gates: st.gates, pathways: st.pathways
    };
  }

  function loadPathwaysData() {
    fetch("data/gtfs-pathways-6sta.json?v=20261225c")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || !d.stations) return;
        state.pathwaysData = d;
        if (state.routes && state.routes.length) renderRoutePanel();
        localizeDataPane();
      })
      .catch(function () {});
  }

  // Transparent transfer-time estimates (uses real ODPT GTFS-Pathways data for JR East 6 hubs when available)
  function transferEstimates(xfer, prevRail, nextRail) {
    var dist = Math.max(0, xfer.dist || 0);
    var sameStation = xfer.fromName === xfer.toName;
    var opChange = !!(prevRail && nextRail && prevRail.op !== nextRail.op);
    var hubName = GTFS_PATHWAYS_HUBS[xfer.fromName] ? xfer.fromName : (GTFS_PATHWAYS_HUBS[xfer.toName] ? xfer.toName : null);
    var pw = hubName ? lookupPathwaysTransfer(hubName, prevRail, nextRail) : null;
    if (pw && sameStation && !opChange) {
      var nMin = Math.max(1, pw.sT);
      var bMin = pw.bT != null ? Math.max(nMin, pw.bT) : (nMin + 2);
      return { normal: nMin, bf: bMin, pw: pw };
    }
    var normal = Math.max(1, Math.ceil(dist / 80)) + (sameStation ? 1 : 2) + (opChange ? 1 : 0);
    var bf = Math.max(normal + 2, Math.ceil(dist / 45) + (sameStation ? 3 : 5) + (opChange ? 1 : 0));
    return { normal: normal, bf: bf, pw: pw };
  }
  function routeTransferMinutes(route) {
    var segs = (route && route.segments) || [];
    var total = 0;
    segs.forEach(function (sg, i) {
      if (sg.type !== "xfer") return;
      total += transferEstimates(sg, segs[i - 1], segs[i + 1]).normal;
    });
    return total;
  }
  var expandedLegs = {};
  function legKeyOf(seg) { return [seg.op, seg.line, seg.fromName, seg.toName].join("|"); }
  function fmtDist(m) { return m >= 1000 ? (m / 1000).toFixed(1) + "km" : Math.round(m) + "m"; }

  function legStationList(seg) {
    var list = (seg.stations && seg.stations.length) ? seg.stations.slice() : [seg.fromName, seg.toName];
    var out = [];
    list.forEach(function (n) { if (out[out.length - 1] !== n) out.push(n); });
    return out;
  }

  function appendSegmentStep(stepsEl, seg, ctx) {
    ctx = ctx || {};
    if (seg.type === "rail") {
      var dis = lineDisruption(seg.rws);
      var div = document.createElement("div");
      div.className = "step-leg";
      div.style.setProperty("--lc", seg.lineColor || "#38bdf8");
      var hubNames = [];
      if (GTFS_PATHWAYS_HUBS[seg.fromName]) hubNames.push(seg.fromName);
      if (GTFS_PATHWAYS_HUBS[seg.toName] && hubNames.indexOf(seg.toName) < 0) hubNames.push(seg.toName);
      var pwRailBadge = hubNames.length
        ? '<div style="margin-top:4px"><span class="pathways-badge">' + escHtml(t("pathwaysBadge", { hubs: hubNames.map(function (h) { return trSt(h); }).join("・") })) + '</span></div>'
        : '';
      div.innerHTML =
        '<div class="step-line"><span>' + escHtml(trLn(seg.line, null, seg.op)) + '</span><span class="step-op">' + escHtml(trOp(seg.opName)) + '</span></div>' +
        '<div class="step-path">' + escHtml(trSt(seg.fromName)) + ' → ' + escHtml(trSt(seg.toName)) + escHtml(t("stopsUnit", { n: seg.stops })) + '</div>' +
        '<span class="step-status ' + (dis ? "warn" : "ok") + '">' + (dis ? "⚠ " + escHtml(trSvc(dis.label)) : escHtml(t("statusOk"))) + '</span>' +
        pwRailBadge;
      var boardBtn = document.createElement("button");
      boardBtn.type = "button";
      boardBtn.className = "leg-board-btn";
      boardBtn.setAttribute("data-st", seg.fromName);
      boardBtn.setAttribute("data-op", seg.op || "");
      boardBtn.setAttribute("data-line", seg.line || "");
      boardBtn.innerHTML = '<span>' + escHtml(t("legBoardBtn")) + '</span><span class="lbb-sub">' + escHtml(trSt(seg.fromName)) + ' ' + escHtml(trLn(seg.line, null, seg.op)) + '</span>';
      boardBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        openBoardingBoard(seg.fromName, seg.op, seg.line);
      });
      div.appendChild(boardBtn);

      var stations = legStationList(seg);
      var near = gpsNearOnRoute();
      if (near && near.legKey === legKeyOf(seg)) {
        var nb = document.createElement("div");
        nb.className = "gps-near-badge";
        nb.textContent = t("gpsNearHere", { st: trSt(near.name), d: fmtDist(near.dist) });
        div.appendChild(nb);
      }

      var key = legKeyOf(seg);
      var toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "leg-stops-toggle";
      var listEl = document.createElement("ol");
      listEl.className = "leg-stops";
      function paintStops() {
        var open = !!expandedLegs[key];
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.textContent = open ? t("hideStops") : t("showStops", { n: stations.length });
        listEl.hidden = !open;
        div.classList.toggle("expanded", open);
        div.setAttribute("aria-expanded", open ? "true" : "false");
      }
      stations.forEach(function (nm, k) {
        var li = document.createElement("li");
        li.className = "leg-stop" + (k === 0 ? " first" : "") + (k === stations.length - 1 ? " last" : "");
        var role = k === 0 ? '<span class="ls-role">' + escHtml(t("stopBoard")) + '</span>' : (k === stations.length - 1 ? '<span class="ls-role">' + escHtml(t("stopAlight")) + '</span>' : "");
        var here = (near && near.name === nm) ? '<span class="ls-here">' + escHtml(t("gpsNearShort", { d: fmtDist(near.dist) })) + '</span>' : "";
        li.innerHTML = '<span class="ls-dot" aria-hidden="true"></span><span class="ls-name">' + escHtml(trSt(nm)) + '</span>' + role + here;
        listEl.appendChild(li);
      });
      toggle.addEventListener("click", function (ev) {
        ev.stopPropagation();
        expandedLegs[key] = !expandedLegs[key];
        paintStops();
      });
      paintStops();
      div.appendChild(toggle);
      div.appendChild(listEl);
      // Whole leg card is tappable to expand / collapse the passed-stations list
      div.classList.add("leg-tappable");
      div.setAttribute("role", "button");
      div.setAttribute("tabindex", "0");
      div.setAttribute("aria-label", trLn(seg.line, null, seg.op) + " " + trSt(seg.fromName) + " → " + trSt(seg.toName) + " " + t("showStops", { n: stations.length }));
      div.addEventListener("click", function (ev) {
        if (ev.target.closest && ev.target.closest(".leg-board-btn")) return;
        expandedLegs[key] = !expandedLegs[key];
        paintStops();
      });
      div.addEventListener("keydown", function (ev) {
        if (ev.target !== div) return;
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          expandedLegs[key] = !expandedLegs[key];
          paintStops();
        }
      });
      stepsEl.appendChild(div);
    } else {
      var est = transferEstimates(seg, ctx.prevRail, ctx.nextRail);
      var pwHub = GTFS_PATHWAYS_HUBS[seg.fromName] ? seg.fromName : (GTFS_PATHWAYS_HUBS[seg.toName] ? seg.toName : null);
      var walkDist = (est.pw && seg.fromName === seg.toName && !(ctx.prevRail && ctx.nextRail && ctx.prevRail.op !== ctx.nextRail.op)) ? est.pw.sM : seg.dist;
      var pwHtml = "";
      if (est.pw) {
        var pwTxt = est.pw.bM != null
          ? t("pathwaysReal", { st: trSt(est.pw.stName), sm: est.pw.sM, stMin: est.pw.sT, bm: est.pw.bM, btMin: est.pw.bT, ev: est.pw.elevators, gt: est.pw.gates })
          : t("pathwaysRealNoBf", { st: trSt(est.pw.stName), sm: est.pw.sM, stMin: est.pw.sT, ev: est.pw.elevators, gt: est.pw.gates });
        pwHtml = '<span class="pathways-badge pathways-detail">' + escHtml(pwTxt) + '</span>';
      } else if (pwHub) {
        pwHtml = '<span class="pathways-badge">' + escHtml(t("pathwaysBadge", { hubs: trSt(pwHub) })) + '</span>';
      }
      var w = document.createElement("div");
      w.className = "step-walk";
      w.innerHTML =
        '<span>' + escHtml(t("xferWalk", { d: walkDist, a: trSt(seg.fromName), b: trSt(seg.toName) })) + '</span>' +
        '<span class="walk-normal-note">' + escHtml(t("xferNormal", { m: est.normal })) + '</span>' +
        '<span class="walk-bf-note">' + escHtml(t("xferBf", { m: est.bf })) + '</span>' +
        pwHtml;
      stepsEl.appendChild(w);
    }
  }

  function renderRoutePanel() {
    var cardsEl = $("routeCards"), stepsEl = $("routeSteps");
    var qBanner = $("questBanner"), sBanner = $("stopoverBanner"), radarEl = $("stopoverRadar");
    if (!cardsEl || !stepsEl) return;
    cardsEl.innerHTML = "";
    stepsEl.innerHTML = "";
    if (state.routes.length) {
      var originBoard = document.createElement("button");
      originBoard.type = "button";
      originBoard.id = "btnBoardOrigin";
      originBoard.className = "origin-board-btn";
      originBoard.innerHTML = '<span class="obb-main">' + escHtml(t("boardOriginMain")) + '</span><span class="obb-sub">' + escHtml(t("boardOriginSub", { st: trSt(state.origin.name) })) + '</span>';
      originBoard.addEventListener("click", function () { openBoardingBoard(state.origin.name, state.origin.op, state.origin.line); });
      stepsEl.appendChild(originBoard);
    }
    if (qBanner) qBanner.hidden = true;
    if (sBanner) sBanner.hidden = true;
    if (radarEl) { radarEl.innerHTML = ""; radarEl.hidden = true; }

    if (!state.routes.length && !state.graph) {
      cardsEl.innerHTML = '<div class="route-calc" style="font-size:13px;color:#8aa8c8;padding:8px">' + escHtml(t("calcRoute")) + '</div>';
      $("mobileRouteBadge").textContent = t("waiting");
      $("mobileRouteMain").textContent = t("calcRoute");
      setMobileRouteNote("");
      return;
    }
    if (!state.routes.length) {
      cardsEl.innerHTML = '<div style="font-size:13px;color:#8aa8c8;padding:8px">' + escHtml(t("sameStWarn")) + '</div>';
      $("mobileRouteBadge").textContent = t("waiting");
      $("mobileRouteMain").textContent = t("pickOriginDest");
      setMobileRouteNote("");
      return;
    }

    // --- Mode A: Curated Bilingual Sightseeing Quest ---
    if (state.activeQuest) {
      var q = state.activeQuest;
      var qSpots = q.spots.map(spotById).filter(Boolean);
      var totalMin = state.routes.reduce(function (acc, r) { return acc + r.estMin; }, 0);
      var totalWalk = state.routes.reduce(function (acc, r) { return acc + r.walkM; }, 0);
      if (qBanner) {
        qBanner.innerHTML =
          '<div class="qb-top">' +
            '<div class="qb-title">' + q.icon + ' ' + escHtml(questTitle(q)) + '</div>' +
            '<button type="button" id="btnExitQuest" class="qb-clear">' + escHtml(t("questExit")) + '</button>' +
          '</div>' +
          '<div class="qb-sub">' + escHtml(questSub(q)) + '</div>' +
          '<div class="qb-stats"><span>' + escHtml(t("totalApproxMin", { m: totalMin })) + '</span><span>' + escHtml(t("walkDist", { m: totalWalk })) + '</span></div>';
        qBanner.hidden = false;
        var exitBtn = $("btnExitQuest");
        if (exitBtn) exitBtn.onclick = function () {
          state.activeQuest = null;
          syncQuestChips();
          recalcAndRender(true);
        };
      }

      qSpots.forEach(function (sp, idx) {
        var sc = document.createElement("div");
        sc.className = "quest-stop-card";
        sc.innerHTML =
          '<div class="qsc-head"><span class="qsc-num">' + (idx + 1) + '</span><span>' + escHtml(spotName(sp)) + '（' + escHtml(t("questNear", { st: trSt(sp.near, sp.nearEn) })) + '）</span></div>' +
          (sp.near ? '<div class="qsc-en">' + escHtml(trSt(sp.near, sp.nearEn)) + '</div>' : "") +
          '<div class="qsc-desc">' + escHtml(spotDesc(sp)) + '</div>';
        stepsEl.appendChild(sc);
        var qInfo = lockerForStation(sp.near) || (SPOT_LOCKER_FALLBACK[sp.id] ? LUGGAGE_STORAGE[SPOT_LOCKER_FALLBACK[sp.id].key] : null);
        if (qInfo) {
          var qKey = Object.keys(LUGGAGE_STORAGE).filter(function (k) { return LUGGAGE_STORAGE[k] === qInfo; })[0];
          if (!stepsEl.querySelector('.locker-tip[data-lk="' + qKey + '"]')) {
            stepsEl.appendChild(buildLockerTip(qInfo, qInfo.st, "スポット最寄駅", "Nearest station"));
          }
        }
        if (state.routes[idx]) {
          appendSegmentsWithLockers(stepsEl, state.routes[idx]);
        }
      });

      $("mobileRouteBadge").textContent = q.icon + t("questLoopBadge");
      $("mobileRouteBadge").style.borderColor = "#ffd166";
      $("mobileRouteMain").textContent = t("questLoopMain", { title: questTitle(q), m: totalMin });
      $("mobileRouteFare").textContent = t("questLoopFare");
      setMobileRouteNote("");
      return;
    }

    // --- Mode B: Stopover Chained Route (Origin -> Stopover -> Dest) ---
    if (state.stopover) {
      var spv = state.stopover;
      var sumMin = state.routes.reduce(function (acc, r) { return acc + r.estMin; }, 0);
      var sumWalk = state.routes.reduce(function (acc, r) { return acc + r.walkM; }, 0);
      if (sBanner) {
        sBanner.innerHTML =
          '<div class="qb-top">' +
            '<div class="qb-title">★ ' + escHtml(t("spotVia").replace(/^\+\s*/, "")) + '：' + escHtml(spotName(spv)) + (spv.near ? '<span class="qb-title-en">' + escHtml(trSt(spv.near)) + '</span>' : "") + '</div>' +
            '<button type="button" id="btnExitStopover" class="qb-clear">' + escHtml(t("stopoverExit")) + '</button>' +
          '</div>' +
          '<div class="qb-stats"><span>' + escHtml(trSt(state.origin.name)) + ' → ' + escHtml(trSt(spv.near)) + ' → ' + escHtml(trSt(state.dest.name)) + '</span><span>' + escHtml(t("totalApproxMin", { m: sumMin })) + '</span></div>';
        sBanner.hidden = false;
        var exS = $("btnExitStopover");
        if (exS) exS.onclick = function () {
          state.stopover = null;
          recalcAndRender(true);
        };
      }
      state.routes.forEach(function (leg) {
        appendSegmentsWithLockers(stepsEl, leg);
      });
      $("mobileRouteBadge").textContent = t("stopoverBadge");
      $("mobileRouteBadge").style.borderColor = "#ffd166";
      $("mobileRouteMain").textContent = trSt(state.origin.name) + "→" + spotName(spv) + "→" + trSt(state.dest.name) + t("approxMinParen", { m: sumMin });
      $("mobileRouteFare").textContent = t("walkApproxM", { w: sumWalk });
      setMobileRouteNote("");
      return;
    }

    // --- Mode C: Standard A->B Candidate Routes ---
    if (state.mode === "lesswalk") {
      var hint = document.createElement("div");
      hint.className = "bf-hint-bar";
      hint.textContent = t("lesswalkHint");
      cardsEl.appendChild(hint);
    }

    state.routes.forEach(function (r, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rcard" + (idx === state.activeIdx ? " on" : "");
      btn.style.setProperty("--rc", r.color);
      btn.innerHTML =
        '<div class="rcard-top">' +
          '<span class="rcard-badge">' + r.badge + '</span>' +
          '<span class="rcard-time">' + escHtml(t("estMin", { m: r.estMin })) + '</span>' +
        '</div>' +
        '<small class="route-note">' + escHtml(t("timeNote")) + '</small>' +
        '<div class="rcard-meta">' +
          '<span>' + escHtml(r.transfers ? t("xferCountMin", { n: r.transfers, m: routeTransferMinutes(r) }) : t("xferCount", { n: 0 })) + '</span>' +
          '<span>' + escHtml(t("walkDist", { m: r.walkM })) + '</span>' +
          '<span>' + escHtml(t("opsCount", { n: r.opCount })) + '</span>' +
        '</div>';
      btn.addEventListener("click", function () {
        state.activeIdx = idx;
        paintMapRoutes();
        renderRoutePanel();
      });
      cardsEl.appendChild(btn);
    });

    // T-63: suspended-line warning + alternative notice
    (function () {
      var shown = state.routes[state.activeIdx] || state.routes[0];
      if (!shown) return;
      if (!shown.suspendedLines) annotateSuspensions([shown]);
      var box = document.createElement("div");
      box.id = "routeSuspNotice";
      if (shown.suspendedLines && shown.suspendedLines.length) {
        var names = shown.suspendedLines.map(function (l) { return trLn(l.line, null, l.op); }).join("・");
        box.className = "route-susp-notice bad";
        box.innerHTML = '<div class="rsn-title">' + escHtml(t("suspWarn", { line: names })) + '</div>' +
          '<div class="rsn-sub">' + escHtml(t("suspAllAffected")) + '</div>' +
          '<button type="button" class="rsn-btn" id="btnSuspAltTransit">' + escHtml(t("suspOpenAlt")) + '</button>';
        cardsEl.appendChild(box);
        var b = box.querySelector("#btnSuspAltTransit");
        if (b) b.onclick = function () { openDrawer("alt"); };
        var card = cardsEl.querySelector(".rcard");
        if (card) {
          card.classList.add("suspended");
          var top = card.querySelector(".rcard-top");
          if (top) { var bd = document.createElement("span"); bd.className = "rcard-susp-badge"; bd.textContent = t("suspBadge"); top.appendChild(bd); }
        }
      } else if (shown.suspReplaced && shown.suspReplaced.length) {
        var names2 = shown.suspReplaced.map(function (l) { return trLn(l.line, null, l.op); }).join("・");
        box.className = "route-susp-notice alt";
        box.innerHTML = '<div class="rsn-title">' + escHtml(t("suspAltNotice", { line: names2 })) + '</div>';
        cardsEl.appendChild(box);
      }
    })();

    var act = state.routes[state.activeIdx] || state.routes[0];
    appendSegmentsWithLockers(stepsEl, act);

    // En-route Stopover / Detour Radar
    if (radarEl) {
      var detours = findEnRouteStopovers(act);
      if (detours.length) {
        radarEl.innerHTML =
          '<div class="sr-head">' +
            '<span class="sr-title">' + escHtml(t("stopoverTitle")) + '</span>' +
            '<span class="sr-sub">' + escHtml(t("stopoverSub")) + '</span>' +
          '</div>';
        detours.forEach(function (it) {
          var row = document.createElement("div");
          row.className = "sr-item";
          row.setAttribute("role", "button");
          row.setAttribute("tabindex", "0");
          var dTxt = it.dist >= 1000 ? (it.dist / 1000).toFixed(1) + "km" : it.dist + "m";
          row.innerHTML =
            '<div class="sr-info">' +
              '<div class="sr-name">' + escHtml(spotName(it.spot)) + '<span class="sr-cue" aria-hidden="true">›</span></div>' +
              '<div class="sr-meta">' + escHtml(t("stopoverNear", { st: trSt(it.spot.near, it.spot.nearEn), d: dTxt })) + '</div>' +
            '</div>' +
            '<button type="button" class="sr-add-btn">' + escHtml(t("stopoverAdd")) + '</button>';
          row.addEventListener("click", function () {
            openSpotCard(it.spot);
          });
          row.addEventListener("keydown", function (ev) {
            if (ev.key === "Enter" || ev.key === " ") {
              ev.preventDefault();
              openSpotCard(it.spot);
            }
          });
          row.querySelector(".sr-add-btn").addEventListener("click", function (ev) {
            ev.stopPropagation();
            state.stopover = it.spot;
            recalcAndRender(true);
          });
          radarEl.appendChild(row);
        });
        radarEl.hidden = false;
      }
    }

    var lineSummary = act.railLegs.map(function (l) { return trLn(l.line, null, l.op); }).join(" → ");
    $("mobileRouteBadge").textContent = act.badge;
    $("mobileRouteBadge").style.borderColor = act.color;
    $("mobileRouteMain").textContent = t("mobileMain", { m: act.estMin, n: act.transfers, lines: lineSummary });
    $("mobileRouteFare").textContent = t("walkDist", { m: act.walkM });
    setMobileRouteNote(t("timeNote"));
    // T-63: surface suspension warning / alternative notice on the mobile route bar
    if (!act.suspendedLines) annotateSuspensions([act]);
    var mrb = $("mobileRouteBar");
    if (act.suspendedLines && act.suspendedLines.length) {
      $("mobileRouteBadge").textContent = t("suspBadge");
      $("mobileRouteBadge").style.borderColor = "#ff5a5f";
      setMobileRouteNote(t("suspWarn", { line: act.suspendedLines.map(function (l) { return trLn(l.line, null, l.op); }).join("・") }));
      if (mrb) mrb.classList.add("susp");
    } else {
      if (mrb) mrb.classList.remove("susp");
      if (act.suspReplaced && act.suspReplaced.length) setMobileRouteNote(t("suspAltNotice", { line: act.suspReplaced.map(function (l) { return trLn(l.line, null, l.op); }).join("・") }));
    }
  }

  function setMobileRouteNote(text) {
    var bar = $("mobileRouteBar");
    if (!bar) return;
    var note = $("mobileRouteNote");
    if (!text) {
      if (note) note.remove();
      return;
    }
    if (!note) {
      note = document.createElement("small");
      note.id = "mobileRouteNote";
      note.className = "route-note";
      bar.appendChild(note);
    }
    note.textContent = text;
  }

  // ---------- Live ODPT Client & Smooth Real-Train Motion ----------
  var ODPT_OP_COLORS = {
    "JR-East": "#00ff9d",
    "Tobu": "#38bdf8",
    "Keio": "#ec4899",
    "Keikyu": "#fb7185",
    "Seibu": "#00a0e9",
    "TokyoMetro": "#38bdf8",
    "Toei": "#10b981",
    "Tokyu": "#f43f5e",
    "Odakyu": "#60a5fa",
    "Keisei": "#818cf8",
    "Sotetsu": "#2563eb",
    "TWR": "#22d3ee",
    "Yurikamome": "#a78bfa",
    "MIR": "#f97316",
    "TokyoMonorail": "#38bdf8",
    "Minatomirai": "#06b6d4",
    // T-57: timetable-simulated operators (official MT3D/ODPT timetables)
    "TamaMonorail": "#ff6633",
    "SaitamaRailway": "#3b82f6",
    "ToyoRapid": "#3fb036",
    "Hokuso": "#00bdf2",
    "Shibayama": "#00a650",
    "JR-Central": "#f68b1e",
    "ChibaMonorail": "#5b6ee1",
    "ShonanMonorail": "#ff4d4d",
    "YokohamaSeaside": "#f68b1e",
    "SaitamaTransit": "#ffff00",
    "Yamaman": "#2f9d66",
    "KantoRailway": "#2c94b6",
    "Ryutetsu": "#c64f24",
    "Enoden": "#2e8b57",
    "OdakyuHakone": "#f15a22",
    "IzuHakone": "#4f86c6",
    "Izukyu": "#00bfff",
    "Fujikyu": "#3b85e0",
    "Chichibu": "#3b7dd8",
    "Kominato": "#d74f32",
    "Isumi": "#ffd400",
    "Choshi": "#d6336c",
    "KashimaRinkai": "#e54848",
    "Hitachinaka": "#e18831",
    "Moka": "#468935",
    "UtsunomiyaLightRail": "#fada00",
    "Jomo": "#51ba97",
    "Joshin": "#4f7fd6",
    "WataraseKeikoku": "#c2556a"
  };
  var ODPT_STATION_ALIASES = {
    "JR-East.Keiyo.KasaiRinkaiPark": "JR-East.Keiyo.KasaiRinkaikoen"
  };

  function buildCoordFallback(coords) {
    var m = {};
    if (!coords) return m;
    Object.keys(coords).forEach(function (k) {
      var parts = k.split(".");
      if (parts.length >= 3) {
        var key = parts[0] + "|" + parts[parts.length - 1];
        if (!m[key]) m[key] = coords[k];
      }
    });
    return m;
  }

  function resolveOdptStation(odptId) {
    if (!odptId || !state.coords) return null;
    var key = rail.train(odptId);
    var c = state.coords[key] || state.coords[ODPT_STATION_ALIASES[key]];
    if (!c) {
      var parts = key.split(".");
      if (parts.length >= 3) {
        c = state.odpt.coordByOpSt[parts[0] + "|" + parts[parts.length - 1]];
      }
    }
    return c ? [c[1], c[0]] : null; // [lng, lat]
  }

  // T-44: progress 0..1 with gentle ease-out; after reaching the end, keep creeping slowly
  // (never past the target) so a late poll does not leave the dot frozen.
  function trainProgress(rec, now) {
    if (!(rec.durMs > 0)) return 1;
    var raw = Math.max(0, (now - rec.startMs) / rec.durMs);
    var u = Math.min(1, raw);
    var e;
    if (rec.inTransit) {
      // quadratic ease-out blended with a little linear motion: keeps moving, slows near the end
      e = 0.35 * u + 0.65 * (1 - Math.pow(1 - u, 2));
    } else {
      e = 1 - Math.pow(1 - u, 3);
    }
    if (raw > 1 && rec.inTransit) {
      // creep: cover the remaining ~8% toward the next station over ~20s
      var creep = Math.min(1, (raw - 1) * rec.durMs / 20000);
      e = e + (1 - e) * 0.6 * creep;
    }
    return e;
  }

  function evalTrainPos(rec, now) {
    var t = trainProgress(rec, now);
    if (rec.path && rec.path.length > 1) {
      var total = rec.pathLen || 0;
      var want = t * total;
      var acc = 0;
      for (var k = 1; k < rec.path.length; k++) {
        var a = rec.path[k - 1], b = rec.path[k];
        var seg = hav(a[1], a[0], b[1], b[0]);
        if (acc + seg >= want || k === rec.path.length - 1) {
          var f = seg > 0 ? Math.max(0, Math.min(1, (want - acc) / seg)) : 1;
          return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
        }
        acc += seg;
      }
    }
    return [
      rec.startLng + (rec.targetLng - rec.startLng) * t,
      rec.startLat + (rec.targetLat - rec.startLat) * t
    ];
  }

  // T-44: station sequence of the railway (for following the track when from/to are not adjacent)
  var railSeqCache = null;
  function railSeqFor(rw) {
    if (!railSeqCache) {
      railSeqCache = {};
      try {
        if (state.index && state.index.operators) {
          state.index.operators.forEach(function (op) {
            op.lines.forEach(function (ln) {
              (ln.rws || []).forEach(function (raw) {
                var r = rail.railway(raw);
                var ids = ln.stations.map(function (st) { return st.ids && st.ids[0]; });
                (railSeqCache[r] || (railSeqCache[r] = [])).push(ids);
              });
            });
          });
        }
      } catch (e) {}
    }
    return railSeqCache[rail.railway(rw)] || [];
  }
  function coordOfStationId(id) {
    var c = id && state.coords ? (state.coords[id] || state.coords[ODPT_STATION_ALIASES[id]]) : null;
    return c ? [c[1], c[0]] : null;
  }
  // Returns intermediate path points [lng,lat] from A to B along the railway, or null if direct/unknown.
  function trackPathBetween(rw, fromId, toId) {
    if (!rw || !fromId || !toId) return null;
    var seqs = railSeqFor(rail.railway(rw));
    var f = rail.train(fromId), tt = rail.train(toId);
    for (var s = 0; s < seqs.length; s++) {
      var ids = seqs[s];
      var i = ids.indexOf(f), j = ids.indexOf(tt);
      if (i < 0 || j < 0) continue;
      var gap = Math.abs(j - i);
      if (gap <= 1) return null;
      if (gap > ids.length / 2) return null; // loop wrap: keep direct
      var pts = [];
      var step = j > i ? 1 : -1;
      for (var k = i; k !== j + step; k += step) {
        var c = coordOfStationId(ids[k]);
        if (!c) return null;
        pts.push(c);
      }
      return pts;
    }
    return null;
  }
  function pathLength(pts) {
    var L = 0;
    for (var k = 1; k < pts.length; k++) L += hav(pts[k - 1][1], pts[k - 1][0], pts[k][1], pts[k][0]);
    return L;
  }
  // point at fraction f (by distance) along polyline
  function pointAlong(pts, f) {
    var total = pathLength(pts);
    if (!(total > 0)) return pts[0];
    var want = Math.max(0, Math.min(1, f)) * total, acc = 0;
    for (var k = 1; k < pts.length; k++) {
      var a = pts[k - 1], b = pts[k];
      var seg = hav(a[1], a[0], b[1], b[0]);
      if (acc + seg >= want || k === pts.length - 1) {
        var q = seg > 0 ? Math.max(0, Math.min(1, (want - acc) / seg)) : 1;
        return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
      }
      acc += seg;
    }
    return pts[pts.length - 1];
  }
  // distance of the projection of p onto the polyline, as fraction of length
  function projectFraction(pts, p) {
    var total = pathLength(pts);
    if (!(total > 0)) return 0;
    var best = Infinity, bestAlong = 0, acc = 0;
    var kx = Math.cos(p[1] * Math.PI / 180);
    for (var k = 1; k < pts.length; k++) {
      var a = pts[k - 1], b = pts[k];
      var ax = a[0] * kx, ay = a[1], bx = b[0] * kx, by = b[1], px = p[0] * kx, py = p[1];
      var dx = bx - ax, dy = by - ay;
      var L2 = dx * dx + dy * dy;
      var q = L2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)) : 0;
      var cx = ax + dx * q, cy = ay + dy * q;
      var d = (px - cx) * (px - cx) + (py - cy) * (py - cy);
      var seg = hav(a[1], a[0], b[1], b[0]);
      if (d < best) { best = d; bestAlong = acc + seg * q; }
      acc += seg;
    }
    return bestAlong / total;
  }

  function odptClock(ms) {
    var d = new Date((ms || Date.now()) + 9 * 3600 * 1000);
    function p2(n) { return (n < 10 ? "0" : "") + n; }
    return p2(d.getUTCHours()) + ":" + p2(d.getUTCMinutes()) + ":" + p2(d.getUTCSeconds());
  }

  function updateOdptPill() {
    var pill = $("odptLivePill"), txt = $("odptLiveText");
    if (!pill || !txt) return;
    var hCnt = state.odpt.hybrid.activeCount || 0;
    var liveOk = !!state.odpt.trainsOk;
    var last = liveOk ? (state.odpt.lastLiveAt || 0) : (state.odpt.lastHybAt || 0);
    var stale = last && (Date.now() - last > 60000);
    var ts = odptClock(last || Date.now());
    if (liveOk) {
      txt.textContent = hCnt > 0
        ? t("liveRTHyb", { n: state.odpt.trainsMatched, h: hCnt, t: ts })
        : t("liveRT", { n: state.odpt.trainsMatched, t: ts });
      pill.className = "odpt-live-pill" + (stale ? " stale" : "");
    } else if (state.odpt.trainsFail > 0) {
      // T-55: live proxy unreachable -> say so, timetable estimate is not Live
      txt.textContent = t("odptOfflineEst") + (hCnt > 0 ? " · " + hCnt : "");
      pill.className = "odpt-live-pill offline";
      return;
    } else if (hCnt > 0) {
      txt.textContent = t("liveHyb", { h: hCnt, t: ts });
      pill.className = "odpt-live-pill" + (stale ? " stale" : "");
    } else if (!state.odpt.pollStarted) {
      txt.textContent = t("odptLoading");
      return;
    } else if (state.odpt.pollStarted) {
      pill.className = "odpt-live-pill offline";
      txt.textContent = t("odptOffline");
      return;
    } else {
      return;
    }
    if (stale) txt.textContent += " · ⚠ " + t("liveStale");
  }

  function fetchOdptTrains() {
    if (!state.coords) return;
    fetch(state.odpt.proxy + "/api/trains", { headers: { Accept: "application/json" } })
      .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
      .then(function (data) {
        if (!data || !Array.isArray(data.trains)) throw new Error("shape");
        var now = performance.now();
        var prevMap = state.odpt.trainMap || {};
        var nextMap = {};
        var matched = 0, delayed = 0;

        for (var i = 0; i < data.trains.length; i++) {
          var t = data.trains[i];
          if (!t || !t.id) continue;
          var fromPt = resolveOdptStation(t.from);
          // T-64: coordinate trains (Yokohama GTFS-RT) carry lat/lng instead
          // of station ids.
          if (!fromPt && typeof t.lat === "number" && typeof t.lng === "number") fromPt = [t.lng, t.lat];
          if (!fromPt) continue;
          matched++;
          var toPt = t.to ? resolveOdptStation(t.to) : null;
          var isDelayed = (typeof t.delay === "number" && t.delay > 0);
          if (isDelayed) delayed++;
          var opShort = (t.op || "").replace(/^odpt.Operator:/, "");
          if (!t.rw && opShort === "YokohamaMunicipal") {
            var yrw = rail.railway(t.routeId || t.route_id || "");
            if (yrw) t.rw = yrw;
          }
          var color = isDelayed ? "#ffb703" : (ODPT_OP_COLORS[opShort] || "#00f0ff");

          var prev = prevMap[t.id];
          var curPt = prev ? evalTrainPos(prev, now) : null;
          var startLng, startLat, targetLng, targetLat, durMs, inTransit, pathPts = null;

          var pathPts = null;
          if (toPt) {
            inTransit = true;
            targetLng = fromPt[0] + (toPt[0] - fromPt[0]) * 0.92;
            targetLat = fromPt[1] + (toPt[1] - fromPt[1]) * 0.92;
            var segJump = curPt ? hav(curPt[1], curPt[0], fromPt[1], fromPt[0]) : 999999;
            if (curPt && segJump < 12000) {
              startLng = curPt[0];
              startLat = curPt[1];
            } else {
              startLng = fromPt[0] + (toPt[0] - fromPt[0]) * 0.1;
              startLat = fromPt[1] + (toPt[1] - fromPt[1]) * 0.1;
            }
            durMs = 44000; // T-44: longer buffer than the 30s poll so late polls do not freeze the dot
            // T-44: follow the track polyline when the railway has stations between from and to
            var track = trackPathBetween(t.rw, t.from, t.to);
            if (track) {
              var full = [fromPt].concat(track.slice(1, -1)).concat([toPt]);
              var endPt = pointAlong(full, 0.92);
              var f0 = projectFraction(full, [startLng, startLat]);
              var startPt = pointAlong(full, Math.min(f0, 0.92));
              // build sub-path from startPt to endPt along the track
              var sub = [startPt];
              var total = pathLength(full), accL = 0;
              for (var q = 1; q < full.length - 1; q++) {
                accL += hav(full[q - 1][1], full[q - 1][0], full[q][1], full[q][0]);
                var fr = accL / total;
                if (fr > Math.min(f0, 0.92) && fr < 0.92) sub.push(full[q]);
              }
              sub.push(endPt);
              pathPts = sub;
              startLng = startPt[0]; startLat = startPt[1];
              targetLng = endPt[0]; targetLat = endPt[1];
            }
          } else {
            inTransit = false;
            targetLng = fromPt[0];
            targetLat = fromPt[1];
            var arrJump = curPt ? hav(curPt[1], curPt[0], fromPt[1], fromPt[0]) : 999999;
            if (curPt && arrJump < 8000 && arrJump > 15) {
              startLng = curPt[0];
              startLat = curPt[1];
              durMs = 4000;
            } else {
              startLng = fromPt[0];
              startLat = fromPt[1];
              durMs = 0;
            }
          }

          nextMap[t.id] = {
            id: t.id, op: opShort, rw: rail.railway(t.rw || t.routeId || t.route_id || ""), color: color, delayed: isDelayed ? 1 : 0,
            fromId: t.from || "", toId: t.to || "", delaySec: (typeof t.delay === "number" ? t.delay : null),
            inTransit: inTransit, startLng: startLng, startLat: startLat,
            targetLng: targetLng, targetLat: targetLat, startMs: now, durMs: durMs,
            phase: (i * 0.73) % (Math.PI * 2),
            path: pathPts, pathLen: pathPts ? pathLength(pathPts) : 0
          };
        }

        state.odpt.trainMap = nextMap;
        state.odpt.trainsCount = data.count || data.trains.length;
        state.odpt.trainsMatched = matched;
        state.odpt.trainsDelayed = delayed;
        state.odpt.trainsUpdatedAt = data.updatedAt || null;
        state.odpt.lastLiveAt = Date.now();
        state.odpt.trainsOk = true;
        state.odpt.trainsFail = 0;
        updateOdptPill();
        renderOdptDataCards();
      })
      .catch(function () {
        state.odpt.trainsFail = (state.odpt.trainsFail || 0) + 1;
        if (!state.odpt.trainsOk) updateOdptPill();
      });
  }

  function odptDelayByRailway() {
    var delayByRw = {};
    odptStatusItems().forEach(function (it) {
      if (rail.tier(it) === "normal") return;
      var txt = (rail.loc(it.status) + " " + rail.loc(it.text)).normalize("NFKC");
      var m = txt.match(/(\d+)\s*(?:〜|~|-|～)\s*(\d+)\s*分/) || txt.match(/(\d+)\s*分(?:程度)?(?:の)?遅/) || txt.match(/約\s*(\d+)\s*分/) || txt.match(/(\d+)\s*min(?:ute)?s?\s*delay/i);
      if (!m) return;
      var mins = Math.min(30, parseInt(m[2] || m[1], 10) || 0);
      var rw = rail.railway(it.rw);
      if (rw && mins > (delayByRw[rw] || 0)) delayByRw[rw] = mins;
    });
    return delayByRw;
  }

  var odptBoardCache = null;
  var emptyOdptBoardInfos = [];
  function odptBoardInfos() {
    var od = state.odpt;
    if (!od || !od.statusOk || !od.statusReceivedAt || Date.now() - od.statusReceivedAt > 20 * 60000) return emptyOdptBoardInfos;
    var items = odptStatusItems();
    if (odptBoardCache && odptBoardCache.items === items) return odptBoardCache.out;
    var out = [];
    items.forEach(function (it) {
      if (!it || !it.rw || rail.tier(it) === "normal") return;
      var rw = rail.railway(it.rw);
      function localized(v) { return typeof v === "string" ? { ja: v } : (v || {}); }
      out.push({
        operator: String(it.op || it["odpt:operator"] || "").replace(/^odpt\.Operator:/, "") || rw.split(".")[0],
        railway: rw, src: "odpt", status: localized(it.status), text: localized(it.text),
        suspended: !!it.suspended, partial: !!it.partial, ranges: it.ranges || [],
        operatorWide: !!it.operatorWide
      });
    });
    odptBoardCache = { items: items, out: out };
    return out;
  }

  var combinedServiceCache = null;
  function combinedServiceLive() {
    var live = mlbFreshLive();
    var extra = odptBoardInfos();
    if (!extra.length) return live;
    var base = live && live.info ? live.info : emptyOdptBoardInfos;
    var idx = railIndex();
    var c = combinedServiceCache;
    if (c && c.live === live && c.base === base && c.len === base.length && c.extra === extra && c.idx === idx) return c.value;
    var out = rail.expand(base, idx, false).slice();
    extra.forEach(function (e) {
      var et = rail.loc(e.text).replace(/[\s　。、，,.]/g, "");
      var dup = out.some(function (x) {
        if (!x || !rail.same(x.railway, e.railway)) return false;
        var xt = rail.loc(x.text).replace(/[\s　。、，,.]/g, "");
        return !!xt && !!et && (xt === et || xt.indexOf(et) >= 0 || et.indexOf(xt) >= 0) && rail.tier(x) === rail.tier(e);
      });
      if (!dup) out.push(e);
    });
    var value = Object.assign({}, live || {}, { info: out });
    combinedServiceCache = { live: live, base: base, len: base.length, extra: extra, idx: idx, value: value };
    return value;
  }

  function registerOdptBoardInfos() {
    if (window.DKT && window.DKT.setOdptInfoProvider) window.DKT.setOdptInfoProvider(odptBoardInfos);
  }

  function fetchOdptStatus() {
    fetch(state.odpt.proxy + "/api/status", { headers: { Accept: "application/json" } })
      .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
      .then(function (data) {
        if (!data || !Array.isArray(data.items)) throw new Error("shape");
        state.odpt.statusItems = data.items;
        // T-64: per-railway delay minutes parsed from service notices,
        // used to shift timetable-estimated positions behind schedule.
        // Freshness-gated: stale status must not leave a permanent shift.
        state.odpt.delayByRw = odptDelayByRailway();
        state.odpt.statusReceivedAt = Date.now();
        state.odpt.statusUpdatedAt = data.updatedAt || null;
        state.odpt.statusOk = true;
        registerOdptBoardInfos();
        refreshSuspendedTrains(true);
        if (window.DKT && window.DKT.refreshServiceInfo) window.DKT.refreshServiceInfo();
        if (mapBoardStation && $("mapLedBoard") && !$("mapLedBoard").hidden) renderMapBoardBody();
        updateLiveStatusBadge();
        renderOdptDataCards();
        renderOdptStatusSummary();
        if (!$("drawer").hidden && !$("paneAlt").hidden) renderAltMobility();
        // T-63: re-evaluate route recommendations when live service status changes
        var suspSig = odptStatusItems().filter(rail.suspended).map(function (o) { return rail.railway(o.rw) + ":" + rail.tier(o); }).sort().join(",");
        if (suspSig !== state.suspSig) {
          state.suspSig = suspSig;
          if (state.graph && !state.activeQuest && !state.stopover) recalcAndRender(false);
        }
      })
      .catch(function () {});
  }


  // ---------- Haneda Radar Airplane Icons (ODPT timetable-estimated trajectories) ----------
  var HANEDA_CORRIDORS = {
    arr: [
      // Runway 34L approach from SE Tokyo Bay
      [[139.965, 35.335], [139.855, 35.448], [139.796, 35.518], [139.781, 35.545]],
      // Runway 34R approach from E Tokyo Bay / Kisarazu
      [[140.025, 35.415], [139.905, 35.475], [139.825, 35.522], [139.794, 35.551]],
      // Runway 22 approach from NE / Chiba bayshore
      [[140.020, 35.695], [139.910, 35.625], [139.830, 35.580], [139.792, 35.558]],
      // Runway 23 approach from ENE Tokyo Bay
      [[140.055, 35.615], [139.940, 35.585], [139.845, 35.560], [139.798, 35.546]]
    ],
    dep: [
      // Runway 05 departure ENE over Tokyo Bay
      [[139.794, 35.541], [139.855, 35.560], [139.935, 35.595], [140.045, 35.645]],
      // Runway 34R departure NNE turning E over bay
      [[139.792, 35.554], [139.818, 35.605], [139.875, 35.650], [139.970, 35.685]],
      // Runway 16L departure SSE over Tokyo Bay
      [[139.793, 35.548], [139.832, 35.485], [139.895, 35.405], [139.985, 35.320]],
      // Runway 16R departure S over Tokyo Bay
      [[139.776, 35.544], [139.805, 35.475], [139.848, 35.395], [139.905, 35.305]]
    ]
  };
  // T-65 Narita corridors (centre 35.7647,140.3860; JAL/ANA only, see proxy)
  var NARITA_CORRIDORS = {
    arr: [
      [[140.620, 35.520], [140.500, 35.650], [140.415, 35.735], [140.390, 35.762]],
      [[140.150, 35.980], [140.280, 35.880], [140.360, 35.800], [140.384, 35.766]]
    ],
    dep: [
      [[140.392, 35.768], [140.500, 35.830], [140.640, 35.900], [140.780, 35.960]],
      [[140.388, 35.760], [140.300, 35.660], [140.210, 35.560], [140.120, 35.470]]
    ]
  };
  var planePopup = null;
  var planeTimer = null;

  function createRadarPlaneIcon(kind) {
    var sz = 64;
    var c = document.createElement("canvas");
    c.width = sz; c.height = sz;
    var ctx = c.getContext("2d");
    var fill = kind === "dep" ? "#ffd166" : "#5ce1e6";
    var glow = kind === "dep" ? "rgba(255,209,102,0.85)" : "rgba(92,225,230,0.85)";
    ctx.save();
    ctx.translate(sz / 2, sz / 2);
    // Crisp Flightradar24 / ATC top-down commercial jet silhouette pointing UP (0 deg = North)
    ctx.shadowColor = glow;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(0, -24);      // nose
    ctx.lineTo(3.2, -16);
    ctx.lineTo(3.6, -6);
    ctx.lineTo(23, 5);       // right wingtip
    ctx.lineTo(23, 9.5);
    ctx.lineTo(3.6, 3.8);
    ctx.lineTo(3.0, 14.5);
    ctx.lineTo(10.5, 20.5);  // right tailplane
    ctx.lineTo(10.5, 23.5);
    ctx.lineTo(2.4, 20.8);
    ctx.lineTo(0, 23.5);     // tailcone
    ctx.lineTo(-2.4, 20.8);
    ctx.lineTo(-10.5, 23.5); // left tailplane
    ctx.lineTo(-10.5, 20.5);
    ctx.lineTo(-3.0, 14.5);
    ctx.lineTo(-3.6, 3.8);
    ctx.lineTo(-23, 9.5);    // left wingtip
    ctx.lineTo(-23, 5);
    ctx.lineTo(-3.6, -6);
    ctx.lineTo(-3.2, -16);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2.0;
    ctx.strokeStyle = "#06101f";
    ctx.stroke();
    // Subtle fuselage highlight
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, 18);
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
    return ctx.getImageData(0, 0, sz, sz);
  }

  function parseHHMM(str) {
    if (!str) return null;
    var m = /^(\d{1,2}):(\d{2})/.exec(String(str).trim());
    if (!m) return null;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  }

  function hashStr(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return Math.abs(h);
  }

  function samplePolyline(pts, u) {
    u = Math.max(0, Math.min(1, u));
    var lens = [], total = 0;
    for (var i = 0; i < pts.length - 1; i++) {
      var d = hav(pts[i][1], pts[i][0], pts[i + 1][1], pts[i + 1][0]);
      lens.push(d); total += d;
    }
    if (total <= 0) return { lng: pts[0][0], lat: pts[0][1], bearing: 0 };
    var target = u * total, acc = 0;
    for (var j = 0; j < lens.length; j++) {
      if (acc + lens[j] >= target || j === lens.length - 1) {
        var frac = lens[j] > 0 ? Math.max(0, Math.min(1, (target - acc) / lens[j])) : 0;
        var a = pts[j], b = pts[j + 1];
        var lng = a[0] + (b[0] - a[0]) * frac;
        var lat = a[1] + (b[1] - a[1]) * frac;
        var dx = (b[0] - a[0]) * Math.cos(lat * Math.PI / 180);
        var dy = b[1] - a[1];
        var bearing = (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360;
        return { lng: lng, lat: lat, bearing: bearing };
      }
      acc += lens[j];
    }
    return { lng: pts[0][0], lat: pts[0][1], bearing: 0 };
  }

  function buildHanedaPlaneFeatures() {
    var fl = state.odpt.flights;
    if (!fl) return [];
    var nowJst = new Date(Date.now() + 9 * 3600000);
    var nowMin = nowJst.getUTCHours() * 60 + nowJst.getUTCMinutes() + nowJst.getUTCSeconds() / 60;

    function collect(minBefore, minAfter) {
      var feats = [];
      function addList(list, kind) {
        (list || []).forEach(function (f) {
          var tm = parseHHMM(f.actual || f.scheduled);
          if (tm === null) return;
          var diff = kind === "arr" ? (tm - nowMin) : (nowMin - tm);
          if (diff > 720) diff -= 1440;
          if (diff < -720) diff += 1440;
          if (diff < -minBefore || diff > minAfter) return;
          var home = f.airport === "NRT" ? "NRT" : "HND";
          var fn = (f.flights && f.flights[0]) || home;
          var corridors = (home === "NRT" ? NARITA_CORRIDORS : HANEDA_CORRIDORS)[kind];
          var corr = corridors[hashStr(fn) % corridors.length];
          // Progress along corridor: arrivals approach from 0 -> 1 as diff goes +minAfter -> 0;
          // departures climb from 0 -> 1 as diff goes 0 -> +minAfter
          var u;
          if (kind === "arr") {
            u = diff >= 0 ? (1 - diff / minAfter) * 0.94 + 0.04 : Math.min(0.99, 0.96 + (-diff / Math.max(1, minBefore)) * 0.03);
          } else {
            u = diff >= 0 ? 0.04 + (diff / minAfter) * 0.94 : Math.max(0.01, 0.04 - (-diff / Math.max(1, minBefore)) * 0.03);
          }
          var pt = samplePolyline(corr, u);
          feats.push({
            type: "Feature",
            geometry: { type: "Point", coordinates: [pt.lng, pt.lat] },
            properties: {
              kind: kind,
              homeAirport: home,
              flightNo: fn,
              airline: String(f.airline || "").replace(/^odpt\.Operator:/, ""),
              airport: shortAirport(kind === "arr" ? f.origin : f.destination),
              scheduled: f.scheduled || "--:--",
              actual: f.actual || "",
              aircraft: f.aircraft || "",
              status: String(f.status || "").replace(/^odpt\.FlightStatus:/, ""),
              terminal: String(f.terminal || "").replace(/^odpt\.AirportTerminal:(HND|NRT)\./, ""),
              bearing: Math.round(pt.bearing)
            }
          });
        });
      }
      addList(fl.arrivals, "arr");
      addList(fl.departures, "dep");
      return feats;
    }

    var feats = collect(12, 25);
    if (feats.length < 6) feats = collect(45, 45);
    return feats;
  }

  function updateHanedaRadarPlanes() {
    if (!state.map || !state.mapReady || document.hidden || state.mapMoving) return;
    var src = state.map.getSource("haneda-planes-src");
    if (!src) return;
    src.setData({ type: "FeatureCollection", features: buildHanedaPlaneFeatures() });
  }

  function setupHanedaRadarLayer(map) {
    if (!map.hasImage("radar-plane-dep")) map.addImage("radar-plane-dep", createRadarPlaneIcon("dep"), { pixelRatio: 2 });
    if (!map.hasImage("radar-plane-arr")) map.addImage("radar-plane-arr", createRadarPlaneIcon("arr"), { pixelRatio: 2 });
    if (!map.getSource("haneda-planes-src")) {
      map.addSource("haneda-planes-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    }
    if (!map.getLayer("haneda-planes-layer")) {
      map.addLayer({
        id: "haneda-planes-layer",
        type: "symbol",
        source: "haneda-planes-src",
        layout: {
          "icon-image": ["case", ["==", ["get", "kind"], "dep"], "radar-plane-dep", "radar-plane-arr"],
          "icon-rotate": ["get", "bearing"],
          "icon-rotation-alignment": "map",
          "icon-pitch-alignment": "map",
          "icon-allow-overlap": true,
          "icon-ignore-placement": true,
          "icon-size": ["interpolate", ["linear"], ["zoom"], 8, 0.58, 10, 0.82, 12, 1.05, 14, 1.28],
          "text-field": ["step", ["zoom"], "", 12, ["get", "flightNo"]],
          "text-font": ["Noto Sans Regular"],
          "text-size": 11,
          "text-offset": [0, 1.55],
          "text-anchor": "top",
          "text-allow-overlap": false,
          "text-ignore-placement": false,
          "text-optional": true
        },
        paint: {
          "text-color": ["case", ["==", ["get", "kind"], "dep"], "#ffe9a8", "#b8f7ff"],
          "text-halo-color": "#040814",
          "text-halo-width": 1.6
        }
      });
      map.on("mouseenter", "haneda-planes-layer", function () { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", "haneda-planes-layer", function () { map.getCanvas().style.cursor = ""; });
      map.on("click", "haneda-planes-layer", function (e) {
        var f = e.features && e.features[0];
        if (!f) return;
        if (e.originalEvent) { e.originalEvent._dktTapHandled = true; e.originalEvent._dktTapCardOpened = true; }
        if (planePopup) { planePopup.remove(); planePopup = null; }
        openFlightTapCard(f.properties || {}, f.geometry.coordinates.slice());
      });
    }
    updateHanedaRadarPlanes();
    if (planeTimer) clearInterval(planeTimer);
    planeTimer = setInterval(updateHanedaRadarPlanes, state.isMobileGpu ? 2500 : 1500);
  }

  function fetchOdptFlights() {
    fetch(state.odpt.proxy + "/api/flights", { headers: { Accept: "application/json" } })
      .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
      .then(function (data) {
        if (!data || typeof data.arrivalsCount !== "number") throw new Error("shape");
        state.odpt.flights = data;
        state.odpt.flightsOk = true;
        renderOdptDataCards();
        updateHanedaRadarPlanes();
        if (airportBoard.id) renderAirportBoard(false);
      })
      .catch(function () {});
  }

  function shortAirport(ap) {
    return (ap || "---").replace(/^odpt.Airport:/, "");
  }

  // T-45: classify ODPT train information: normal vs delay / suspension / notice
  function odptStatusKind(st, txt) {
    var tier = rail.tier({ status: st || "", text: txt || "" });
    if (tier === "normal") return "normal";
    if (tier === "section" || tier === "full") return "suspend";
    if (/遅延|遅れ/.test((st || "") + " " + (txt || ""))) return "delay";
    return "notice";
  }
  var rwNameCache = null;
  function railwayJaName(rw) {
    if (!rwNameCache) {
      rwNameCache = {};
      try {
        if (state.index && state.index.operators) {
          state.index.operators.forEach(function (op) {
            op.lines.forEach(function (ln) { (ln.rws || []).forEach(function (r) { if (!rwNameCache[r]) rwNameCache[r] = ln.name; }); });
          });
        }
      } catch (e) {}
    }
    return rwNameCache[rail.railway(rw)] || "";
  }
  function odptAllStatusItems() {
    var items = odptStatusItems();
    var out = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (!it) continue;
      var stJa = (it.status && (it.status.ja || it.status.en)) || (typeof it.status === "string" ? it.status : "");
      var txJa = (it.text && (it.text.ja || it.text.en)) || (typeof it.text === "string" ? it.text : "");
      var txEn = (it.text && it.text.en) || "";
      var rw = rail.railway(it.rw);
      out.push({ op: (it.op || "").replace("odpt.Operator:", ""), rw: rw, status: stJa, text: txJa, textEn: txEn, kind: odptStatusKind(stJa, txJa) });
    }
    return out;
  }
  var RW_JA_FALLBACK = { "JR-East.Tohoku": "東北本線" };
  function statusLineLabel(a) {
    var ja = railwayJaName(a.rw);
    if (!ja && a.rw && window.DKT_TR) {
      try {
        var dict = window.DKT_TR;
        var byId = dict.railwayNameById ? dict.railwayNameById(a.rw) : "";
        if (byId) ja = byId;
      } catch (e) {}
    }
    if (!ja && a.rw) {
      var DICT = window.__dktDict || null;
      if (DICT && DICT.railwaysById && DICT.railwaysById[a.rw]) ja = DICT.railwaysById[a.rw];
    }
    if (!ja && a.rw && RW_JA_FALLBACK[a.rw]) ja = RW_JA_FALLBACK[a.rw];
    if (!ja && a.text) {
      // lines outside our graph: JR notices start with the line name, e.g. 「釜石線は、…」 「１２月２０日の大湊線は、…」
      var m = String(a.text).match(/^(?:[０-９0-9]+月[０-９0-9]+日の)?([^、。は（(\s]{1,14}?線(?:（[^）]{1,10}）)?)/);
      if (m) ja = m[1];
    }
    if (ja) {
      var label = trLn(ja, a.rw, a.op);
      if (label) return label;
    }
    var opName = { "jre-is": "JR東日本", "JR-East": "JR東日本" }[a.op] || a.op;
    return opName ? trOp(opName) : "";
  }

  // T-48: Kanto-only + deduplicated delay list
  var NON_KANTO_RW = /^(JR-East\.(Senseki|SensekiTohoku|Senzan|RikuWest|RikuEast|Aterazawa|Ofunato|Yamada|Hanawa|Hachinohe|Tazawako|Oga|Uetsu|Tadami|BanetsuWest|BanetsuEast|Echigo|Hakushin|Yahiko|Iiyama|Kamaishi|Kitakami|Tsugaru|Ou|OuYamagata|Gono|Yonesaka|Kesennuma|Ishinomaki|Shinonoi|Oito|Koumi|ChuoTatsunoBranch|Shinetsu|GonoLine))$/;
  var NON_KANTO_NAME = /(東北本線|釜石線|仙石線|奥羽本線|羽越本線|磐越西線|磐越東線|只見線|左沢線|五能線|津軽線|陸羽東線|陸羽西線|北上線|田沢湖線|花輪線|山田線|大船渡線|気仙沼線|石巻線|八戸線|大湊線|米坂線|飯山線|篠ノ井線|大糸線|信越本線|越後線|弥彦線|白新線|仙山線|男鹿線|小海線)/;
  function isKantoStatusItem(a) {
    var rw = a.rw || "";
    if (NON_KANTO_RW.test(rw)) return false;
    if (rw === "JR-East.Tohoku") return false; // 東北本線 (listed as outside-Kanto by user)
    var inGraph = !!railwayJaName(rw);
    if (rw && !inGraph) return false; // not part of our Kanto network
    var label = statusLineLabel(a) || "";
    if (NON_KANTO_NAME.test(label) || NON_KANTO_NAME.test(a.text || "")) return false;
    if (!rw && !inGraph) return false;
    return true;
  }
  function dedupeStatusItems(list) {
    var order = { suspend: 0, delay: 1, notice: 2 };
    var map = {}, out = [];
    list.forEach(function (a) {
      var key = String(statusLineLabel(a) || a.rw || "").replace(/[\s\u3000]/g, "").replace(/[（(][^）)]*[）)]$/, "");
      if (!key) key = a.rw || a.text;
      if (map[key] === undefined) { map[key] = out.length; out.push(a); }
      else if (order[a.kind] < order[out[map[key]].kind]) { out[map[key]] = a; }
    });
    return out;
  }

  function renderOdptStatusSummary() {
    var box = $("odptStatusSummary");
    if (!box) return;
    if (!state.odpt.statusOk) { box.hidden = true; return; }
    var all = odptAllStatusItems();
    var kanto = all.filter(isKantoStatusItem);
    // Totals must use the same deduplicated line set as the abnormal list,
    // otherwise normal + abnormal != total (raw feed has duplicate lines).
    var dedupedAll = dedupeStatusItems(kanto);
    var abnorm = dedupeStatusItems(kanto.filter(function (a) { return a.kind !== "normal"; }));
    var normalCount = dedupedAll.length - abnorm.length;
    all = dedupedAll;
    box.hidden = false;
    if (abnorm.length) {
      box.className = "odpt-status-box warn";
      var order = { suspend: 0, delay: 1, notice: 2 };
      abnorm.sort(function (a, b) { return order[a.kind] - order[b.kind]; });
      // Split: lines on the current route first, everything else folded away.
      var routeLineNames = {};
      var actR = state.routes[state.activeIdx] || state.routes[0];
      if (actR && actR.railLegs) actR.railLegs.forEach(function (l) { if (l.line) routeLineNames[l.line] = true; });
      var selNow = window.DKT && window.DKT.getSel ? window.DKT.getSel() : null;
      if (selNow && selNow.line) routeLineNames[selNow.line] = true;
      if (state.simDelayLine && state.simDelayLine.line) routeLineNames[state.simDelayLine.line] = true;
      var relevant = abnorm.filter(function (a) { return !!routeLineNames[railwayJaName(a.rw)]; });
      var otherAbnorm = abnorm.filter(function (a) { return !routeLineNames[railwayJaName(a.rw)]; });
      function statusLi(a) {
        var badge = a.kind === "suspend" ? t("odptKindSuspend") : a.kind === "delay" ? t("odptKindDelay") : t("odptKindNotice");
        var detail = "";
        if (currentLang === "ja" && a.text) detail = '<span class="odpt-status-text">' + escHtml(a.text.slice(0, 90)) + '</span>';
        else if (currentLang === "en" && a.textEn) detail = '<span class="odpt-status-text">' + escHtml(a.textEn.slice(0, 140)) + '</span>';
        return '<li><span class="odpt-kind k-' + a.kind + '">' + escHtml(badge) + '</span> <strong>' + escHtml(statusLineLabel(a)) + '</strong>' + detail + '</li>';
      }
      var lis = relevant.map(statusLi).join("");
      var otherLis = otherAbnorm.map(statusLi).join("");
      box.innerHTML =
        '<div class="odpt-status-head"><span>' + escHtml(t("odptStatusHead")) + '</span><span>' + escHtml(t("odptStatusWarn", { n: abnorm.length, tot: all.length })) + '</span></div>' +
        '<div class="odpt-status-sub">' + escHtml(t("odptStatusNormalCount", { n: normalCount })) + '</div>' +
        (lis ? '<ul class="odpt-status-list">' + lis + '</ul>' : '<div class="odpt-status-sub">' + escHtml(boardDelayForSel() && selNow ? (trLn(selNow.line, null, selNow.op) + " " + t("statusDelayMin", { m: boardDelayForSel() })) : t("altRouteLinesOk")) + '</div>') +
        (otherLis ? '<details class="odpt-other"><summary>' + escHtml(t("altOtherLines", { n: otherAbnorm.length })) + '</summary><ul class="odpt-status-list">' + otherLis + '</ul></details>' : '');
    } else {
      box.className = "odpt-status-box";
      box.innerHTML =
        '<div class="odpt-status-head"><span>' + escHtml(t("odptStatusHead")) + '</span><span>' + escHtml(t("odptStatusOk", { tot: all.length })) + '</span></div>' +
        '<div>' + escHtml(t("odptStatusOkSub")) + '</div>';
    }
  }


  // ---- T-46 & #51: data tab localization (5 languages, up-to-date real counts) ----
  var DATA_I18N = {
    ja: ["データの掛け合わせ構成（マルチモーダル観光回遊）", "鉄道・歩行空間・代替モビリティ・5言語観光データを3D地図上で統合し、「旅の回遊性向上」と「突発的な交通空白（遅延）の観光リカバリー」を同時に実現します。",
      "稼働中", "関東鉄道路線網・2,567駅ルート探索", "最速・乗換少・スーツケース徒歩少の3プロファイルと、複数スポット周遊クエスト・途中下車ルートをリアルタイム計算。",
      "リアルタイム駅看板情報・運行状況", "ODPT由来のリアルタイム運行情報から平常運転／遅延を15秒ごとに駅小看板へ反映。仮想遅延テストは実運行と明確に分離。",
      "5言語観光スポット{n}選・JNTO観光案内所288拠点・マンホールカード366種", "関東{n}観光スポット（営業時間・公式サイト付）・3テーマ回遊ループ・途中下車提案に加え、JNTO認定観光案内所288拠点と関東マンホールカード366種を5言語で統合。",
      "LIVE / 6大駅統合済", "JR東日本6大駅 歩行空間ネットワーク・バリアフリー乗換", "ODPT Challenge 2026 公式 GTFS-Pathways（v20261208）を統合。東京・新宿・池袋・渋谷・品川・高輪ゲートウェイの64ホーム・6,989経路・エレベーター107基・改札61箇所から通常／車いす・スーツケース乗換距離と所要時間を実測算出。",
      "ODPT 接続中", "odpt:Train ＋ 実時刻表ハイブリッド", "リアルタイム在線列車 ＋ 時刻表ベース推定（全関東16社局）", "ODPT Challenge 2026 API（Cloudflare Worker プロキシ経由）から実在列車位置・運行状況を取得しています。",
      "羽田・成田空港リアルタイム発着便", "羽田（HND）・成田（NRT）空港の到着・出発フライト情報を取得しています。",
      "LIVE / 静的確認済", "都営バス・関東バス・シェアサイクル・コンビニ／スーパー17,719件", "都営バス（リアルタイム位置）・関東バス（リアルタイム時刻表）・docomo / HELLO CYCLING（GBFS）・関東コンビニ／スーパー17,719件・公衆トイレ・瑞穂町／川越市 GTFS-Flex を統合。",
      "多言語辞書・地図データ出典", "稼働中（LIVE）",
      "ハイブリッド稼働中：リアルタイム {n}列車（JR東日本・東武・京王・京急・都営）＋ 実時刻表ベース推定 {h}列車（西武・東京メトロ・東急・小田急・京成ほか11社局、遅延時は運行情報で補正）・運行情報{s}件。",
      "羽田（HND）・成田（NRT）リアルタイム発着情報：到着 {a}便 / 出発 {d}便（鉄道＋航空の連携）。", "次の到着便", "次の出発便"],
    en: ["Combined data architecture (multimodal sightseeing)", "Integrates rail, pedestrian space, alternative mobility and 5-language tourism data on a 3D map, improving trip circulation and helping recover sightseeing during sudden disruptions (delays).",
      "Active", "Kanto rail network · route search across 2,567 stations", "Computes routes in real time for 3 profiles (fastest, fewest transfers, least suitcase walking), multi-spot sightseeing quests and stopover routes.",
      "Live station board & service status", "Reflects normal service and delays from ODPT real-time feeds on the mini station board (refreshed every 15s). Simulated delay tests are clearly separated from real operations.",
      "{n} sightseeing spots · 288 JNTO TICs · 366 Kanto Manhole Cards", "Integrates {n} Kanto sightseeing spots (with opening hours & official links), 3 themed loops, stopover suggestions, 288 JNTO-certified Tourist Information Centers and 366 Kanto Manhole Cards across 5 languages.",
      "LIVE / 6 Hubs Integrated", "JR East 6-Hub Pedestrian Network & Barrier-Free Transfers", "Powered by official ODPT Challenge 2026 JR East GTFS-Pathways (v20261208) covering Tokyo, Shinjuku, Ikebukuro, Shibuya, Shinagawa & Takanawa Gateway: 64 platforms, 6,989 pathways, 107 elevators & 61 fare gates for real standard vs. elevator barrier-free transfer distances and times.",
      "ODPT connecting", "odpt:Train + real timetable hybrid", "Live trains + timetable-based estimates (16 Kanto operators)", "Fetching live train positions and service status from the ODPT Challenge 2026 API (via Cloudflare Worker proxy).",
      "Haneda & Narita live airport flights", "Fetching arrival and departure flight info for Haneda (HND) & Narita (NRT).",
      "LIVE / Static verified", "Toei Bus · Kanto Bus · Bike Share GBFS · 17,719 Stores", "Integrates Toei Bus live locations, Kanto Bus live timetables, docomo / HELLO CYCLING (GBFS), 17,719 Kanto convenience stores & supermarkets, public toilets and Mizuho / Kawagoe GTFS-Flex.",
      "Multilingual dictionary & map attributions", "Active (LIVE)",
      "Hybrid active: {n} live trains (JR East, Tobu, Keio, Keikyu, Toei) + {h} timetable-based estimates (Seibu, Tokyo Metro, Tokyu, Odakyu, Keisei & 11 more, delay-corrected) · {s} status items.",
      "Haneda (HND) & Narita (NRT) live flights: {a} arrivals / {d} departures (rail + air integration).", "Next arrivals", "Next departures"],
    "zh-TW": ["資料串接架構（多運具觀光回遊）", "在 3D 地圖上整合鐵路、站內步行空間、替代移動與五語觀光資料，同時實現「提升旅遊回遊性」與「突發延誤時的觀光備案」。",
      "運作中", "關東鐵路路網・2,567 站路線規劃", "即時計算最速、少轉乘、行李箱少步行三種模式，以及多景點主題回遊任務與順遊路線。",
      "即時車站小看板・運行狀況", "串接 ODPT 即時運行情報，每 15 秒更新車站小看板準點與延誤狀態；模擬延誤測試與實際運行明確區隔。",
      "五語 {n} 景點・JNTO 觀光服務處 288 處・關東人孔蓋卡 366 款", "整合關東 {n} 個主要景點（含五語營業時間與官網）、3 大主題回遊與順遊推薦、288 處 JNTO 認證觀光服務處及 366 款關東人孔蓋卡。",
      "LIVE / 6 大站實測已接入", "JR 東日本 6 大站步行空間網路・無障礙轉乘", "已接入 ODPT Challenge 2026 官方 JR 東日本 GTFS-Pathways（v20261208），涵蓋東京、新宿、池袋、澀谷、品川、高輪閘門 共 64 月台、6,989 條路徑、107 座電梯、61 處剪票口，實測計算一般與電梯無障礙轉乘距離與時間。",
      "ODPT 連線中", "odpt:Train ＋ 實際時刻表混合", "即時在線列車 ＋ 時刻表推算（關東全部 16 家業者）", "正從 ODPT Challenge 2026 API（經 Cloudflare Worker 代理）取得實際列車位置與營運狀況。",
      "羽田・成田機場即時起降航班", "正在取得羽田（HND）與成田（NRT）機場的即時抵達與出發航班資訊。",
      "LIVE / 靜態確認", "都營公車・關東公車・共享單車・便利商店／超市 17,719 筆", "整合都營公車即時動態、關東公車即時時刻表、docomo / HELLO CYCLING（GBFS）、關東便利商店／超市 17,719 筆、公廁與瑞穗町／川越市 GTFS-Flex。",
      "多語辭典・地圖資料出處", "運作中（LIVE）",
      "混合模式運作中：即時 {n} 班列車（JR 東日本、東武、京王、京急、都營）＋ 時刻表推算 {h} 班（西武、東京 Metro、東急、小田急、京成等 11 家業者，延誤時自動補正）・運行情報 {s} 筆。",
      "羽田（HND）・成田（NRT）即時航班：抵達 {a} 班 / 出發 {d} 班（鐵路＋航空整合）。", "接下來抵達", "接下來出發"],
    "zh-CN": ["数据串联架构（多运具观光回游）", "在 3D 地图上整合铁路、站内步行空间、替代出行与五语观光数据，同时实现「提升旅游回游性」与「突发延误时的观光恢复」。",
      "运行中", "关东铁路路网・2,567 站路线规划", "实时计算最快、少换乘、行李箱少步行三种模式，以及多景点主题回游任务与顺游路线。",
      "实时车站小看板・运行状况", "对接 ODPT 实时运行信息，每 15 秒更新车站小看板准点与延误状态；模拟延误测试与实际运行明确区隔。",
      "五语 {n} 景点・JNTO 旅游咨询处 288 处・关东井盖卡 366 款", "整合关东 {n} 个主要景点（含五语营业时间与官网）、3 大主题回游与顺游推荐、288 处 JNTO 认证旅游咨询处及 366 款关东井盖卡。",
      "LIVE / 6 大站实测已接入", "JR 东日本 6 大站步行空间网络・无障碍换乘", "已接入 ODPT Challenge 2026 官方 JR 东日本 GTFS-Pathways（v20261208），覆盖东京、新宿、池袋、涩谷、品川、高轮 Gateway 共 64 站台、6,989 条路径、107 座电梯、61 处闸机，实测计算普通与电梯无障碍换乘距离及时间。",
      "ODPT 连接中", "odpt:Train ＋ 实际时刻表混合", "实时在线列车 ＋ 时刻表推算（关东全部 16 家运营商）", "正从 ODPT Challenge 2026 API（经 Cloudflare Worker 代理）获取实际列车位置与运营状况。",
      "羽田・成田机场实时起降航班", "正在获取羽田（HND）与成田（NRT）机场的实时抵达与出发航班信息。",
      "LIVE / 静态确认", "都营公交・关东公交・共享单车・便利店／超市 17,719 条", "整合都营公交实时动态、关东公交实时时刻表、docomo / HELLO CYCLING（GBFS）、关东便利店／超市 17,719 条、公厕及瑞穗町／川越市 GTFS-Flex。",
      "多语词典・地图数据来源", "运行中（LIVE）",
      "混合模式运行中：实时 {n} 班列车（JR 东日本、东武、京王、京急、都营）＋ 时刻表推算 {h} 班（西武、东京 Metro、东急、小田急、京成等 11 家运营商，延误时自动校正）・运行信息 {s} 条。",
      "羽田（HND）・成田（NRT）实时航班：抵达 {a} 班 / 出发 {d} 班（铁路＋航空联动）。", "即将抵达", "即将出发"],
    ko: ["데이터 결합 구성(멀티모달 관광 순환)", "철도·역내 보행 공간·대체 모빌리티·5개 국어 관광 데이터를 3D 지도 위에 통합해 여행 순환성 향상과 돌발 지연 시 관광 복구를 동시에 구현합니다.",
      "가동 중", "간토 철도 노선망 · 2,567역 경로 탐색", "최단 시간·최소 환승·캐리어 최소 도보 3가지 모드와 다중 명소 순환 퀘스트·경유 경로를 실시간 계산합니다.",
      "실시간 역 전광판 · 운행 현황", "ODPT 실시간 운행 정보를 15초마다 미니 역 전광판에 반영합니다. 가상 지연 테스트는 실제 운행과 명확히 분리됩니다.",
      "5개 국어 {n}개 명소 · JNTO 관광안내소 288곳 · 간토 맨홀카드 366종", "간토 {n}개 주요 명소(영업시간·공식 링크 포함), 3가지 테마 순환, 경유 추천에 더해 JNTO 인증 관광안내소 288곳과 간토 맨홀카드 366종을 5개 국어로 통합했습니다.",
      "LIVE / 6대 역 실측 연동 완료", "JR 동일본 6대 역 보행 공간 네트워크 · 배리어프리 환승", "ODPT Challenge 2026 공식 JR 동일본 GTFS-Pathways(v20261208) 연동 완료. 도쿄·신주쿠·이케부쿠로·시부야·시나가와·다카나와 게이트웨이 64개 승강장, 6,989개 경로, 엘리베이터 107대, 개찰구 61곳을 기반으로 일반 및 엘리베이터 배리어프리 환승 거리·시간을 실측 산출합니다.",
      "ODPT 연결 중", "odpt:Train ＋ 실제 시간표 하이브리드", "실시간 운행 열차 ＋ 시간표 기반 추정(간토 16개 사업자)", "ODPT Challenge 2026 API(Cloudflare Worker 프록시 경유)에서 실제 열차 위치와 운행 상황을 가져오고 있습니다.",
      "하네다·나리타 공항 실시간 도착·출발 항공편", "하네다(HND)·나리타(NRT) 공항의 도착·출발 항공편 정보를 가져오고 있습니다.",
      "LIVE / 정적 확인 완료", "도영 버스 · 간토 버스 · 공유 자전거 · 편의점／마트 17,719곳", "도영 버스 실시간 위치, 간토 버스 실시간 시간표, docomo / HELLO CYCLING(GBFS), 간토 편의점·마트 17,719곳, 공중화장실, 미즈호정／가와고에시 GTFS-Flex를 통합했습니다.",
      "다국어 사전 · 지도 데이터 출처", "가동 중(LIVE)",
      "하이브리드 가동 중: 실시간 {n}열차(JR 동일본·도부·게이오·게이큐·도영) ＋ 실제 시간표 기반 추정 {h}열차(세이부·도쿄메트로·도큐·오다큐·게이세이 외 11개 사업자, 지연 시 보정) · 운행 정보 {s}건.",
      "하네다(HND)·나리타(NRT) 실시간 항공편: 도착 {a}편 / 출발 {d}편(철도＋항공 연계).", "다음 도착편", "다음 출발편"]
  };
  function dt(i, params) {
    var arr = DATA_I18N[currentLang] || DATA_I18N.ja;
    var str = arr[i] !== undefined ? arr[i] : DATA_I18N.ja[i];
    if (params) Object.keys(params).forEach(function (k) { str = str.split("{" + k + "}").join(String(params[k])); });
    return str;
  }
  function localizeDataPane() {
    var pane = $("paneData");
    if (!pane) return;
    var hero = pane.querySelector(".data-hero");
    if (hero) { hero.querySelector("h3").textContent = dt(0); hero.querySelector("p").textContent = dt(1); }
    var cards = pane.querySelectorAll(".data-grid > .data-card");
    var mapIdx = [[2, 3, 4], [2, 5, 6], [2, 7, 8], [9, 10, 11], [12, 14, 15], [12, 16, 17], [18, 19, 20], [null, 21, null]];
    var stdIdx = { 4: 13 };
    Array.prototype.forEach.call(cards, function (c, i) {
      var m = mapIdx[i]; if (!m) return;
      var badge = c.querySelector(".data-badge");
      var h4 = c.querySelector("h4"), p = c.querySelector("p");
      var live = (i === 4 && state.odpt.trainsOk) || (i === 5 && state.odpt.flightsOk);
      if (badge && live) badge.textContent = dt(22);
      else if (m[0] !== null && badge) badge.textContent = dt(m[0]);
      var std = c.querySelector(".data-std");
      if (std && stdIdx[i] !== undefined) std.textContent = dt(stdIdx[i]);
      var dpParams = (i === 2) ? { n: TOURIST_SPOTS.length } : null;
      if (h4) h4.textContent = dt(m[1], dpParams);
      if (p && m[2] !== null && !live) p.textContent = dt(m[2], dpParams);
    });
    renderOdptDataCards();
  }

  function renderOdptDataCards() {
    var tCard = $("odptDataTrainsCard"), tBadge = $("odptDataTrainsBadge"), tDesc = $("odptDataTrainsDesc");
    if (tCard && state.odpt.trainsOk) {
      tCard.className = "data-card active";
      if (tBadge) { tBadge.className = "data-badge ok"; tBadge.textContent = dt(22); }
      if (tDesc) {
        var hCnt2 = state.odpt.hybrid.activeCount || 0;
        tDesc.textContent = dt(23, { n: state.odpt.trainsMatched, h: hCnt2, s: state.odpt.statusItems.length });
      }
    }
    var fCard = $("odptFlightsCard"), fBadge = $("odptFlightsBadge"), fDesc = $("odptFlightsDesc"), fList = $("odptFlightsList");
    if (fCard && state.odpt.flightsOk && state.odpt.flights) {
      var fl = state.odpt.flights;
      fCard.className = "data-card active";
      if (fBadge) { fBadge.className = "data-badge ok"; fBadge.textContent = dt(22); }
      if (fDesc) {
        fDesc.textContent = dt(24, { a: fl.arrivalsCount, d: fl.departuresCount });
      }
      if (fList) {
        fList.hidden = false;
        fList.innerHTML =
          '<div class="hnd-col"><div class="hnd-col-title">' + escHtml(dt(25)) + '</div>' +
          (fl.arrivals || []).slice(0, 3).map(function (f) {
            return '<div class="hnd-row"><span class="hnd-fn">' + ((f.flights && f.flights[0]) || "---") + '</span><span class="hnd-ap">' + shortAirport(f.origin) + '→HND</span><span class="hnd-tm">' + (f.actual || f.scheduled || "--:--") + '</span></div>';
          }).join("") + '</div>' +
          '<div class="hnd-col"><div class="hnd-col-title">' + escHtml(dt(26)) + '</div>' +
          (fl.departures || []).slice(0, 3).map(function (f) {
            return '<div class="hnd-row"><span class="hnd-fn">' + ((f.flights && f.flights[0]) || "---") + '</span><span class="hnd-ap">HND→' + shortAirport(f.destination) + '</span><span class="hnd-tm">' + (f.actual || f.scheduled || "--:--") + '</span></div>';
          }).join("") + '</div>';
      }
    }
  }

  function jstTimeInfo() {
    var d = new Date(Date.now() + 9 * 3600 * 1000);
    var dow = d.getUTCDay();
    var minFloat = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60 + d.getUTCMilliseconds() / 60000;
    var cal = (dow === 0 || dow === 6) ? "SaturdayHoliday" : "Weekday";
    return { cal: cal, min: minFloat };
  }

  function hybridDelayMin(hb, patIdx) {
    if (!state.odpt.statusReceivedAt || Date.now() - state.odpt.statusReceivedAt > 180000) return 0;
    return (state.odpt.delayByRw || {})[rail.railway((hb.patRw || [])[patIdx])] || 0;
  }
  function liveRailwaysFresh() {
    if (!state.odpt.lastLiveAt || Date.now() - state.odpt.lastLiveAt > 90000) return null;
    var set = {};
    Object.keys(state.odpt.trainMap || {}).forEach(function (k) { var rw = rail.railway(state.odpt.trainMap[k].rw); if (rw) set[rw] = true; });
    return set;
  }

  // ---------- T-79: hide train dots on suspended railways and segments ----------
  // Same source, freshness and railway matching as the on-map station LED board.
  var trainSuspCache = null;
  var trainSuspLineCache = null;
  var trainSuspLineIndex = null;
  var paintTrainsNow = null;

  function trainSuspName(n) {
    return String(n || "").normalize("NFKC").replace(/[〈(][^〉)]*[〉)]/g, "").replace(/\s+/g, "").trim();
  }
  function trainSuspStationId(id) {
    var key = rail.train(id);
    return ODPT_STATION_ALIASES[key] || key;
  }
  function trainSuspLines(idx) {
    if (trainSuspLineCache && trainSuspLineIndex === idx) return trainSuspLineCache;
    var lines = Object.create(null), byName = Object.create(null), idNames = Object.create(null);
    if (idx && idx.operators) {
      idx.operators.forEach(function (o) {
        (o.lines || []).forEach(function (ln) {
          var stations = ln.stations || [];
          var ids = Object.create(null), names = Object.create(null);
          stations.forEach(function (st, i) {
            (st.ids || []).forEach(function (rawId) { var id = trainSuspStationId(rawId); ids[id] = i; if (!idNames[id]) idNames[id] = st.n; });
            var full = String(st.n || "").normalize("NFKC");
            var short = trainSuspName(st.n);
            [full, short].forEach(function (n) {
              if (!n) return;
              if (names[n] === undefined) names[n] = i;
            });
          });
          var entry = { ln: ln, stations: stations, ids: ids, names: names,
            nameList: Object.keys(names).sort(function (a, b) { return b.length - a.length; }) };
          (ln.rws || []).forEach(function (raw) { var rw = rail.railway(raw); if (!lines[rw]) lines[rw] = entry; });
        });
      });
    }
    Object.keys(idNames).forEach(function (id) { byName[trainSuspName(idNames[id])] = true; });
    trainSuspLineCache = { lines: lines, idNames: idNames };
    trainSuspLineIndex = idx;
    return trainSuspLineCache;
  }

  function trainSuspResolve(line, q, side, all) {
    if (q.fromName !== undefined || q.toName !== undefined) {
      var n = side === "from" ? q.fromName : q.toName;
      var full = String(n || "").normalize("NFKC");
      var short = trainSuspName(n);
      var candidates = [full, short, short.replace(/駅$/, "")];
      for (var c = 0; c < candidates.length; c++) {
        if (line.names[candidates[c]] !== undefined) return line.names[candidates[c]];
      }
      return -1;
    }
    var id = trainSuspStationId(side === "from" ? q.from : q.to);
    if (!id) return -1;
    if (line.ids[id] !== undefined) return line.ids[id];
    var known = all.idNames[id];
    if (known) {
      var k = line.names[trainSuspName(known)];
      if (k !== undefined) return k;
    }
    return -1;
  }

  function trainSuspStructuredRange(line, q, all) {
    var a = trainSuspResolve(line, q, "from", all);
    var b = trainSuspResolve(line, q, "to", all);
    // A structured range may continue onto a connecting railway: extend it to
    // the end of this line, as the large station board does.
    if ((a < 0) !== (b < 0) && q.from && q.to && line.stations.length) {
      var missing = trainSuspStationId(a < 0 ? q.from : q.to);
      if (all.idNames[missing]) {
        var other = a < 0 ? b : a, n = line.stations.length - 1;
        var end = other === 0 ? n : other === n ? 0 : ((n - other) <= other ? n : 0);
        if (a < 0) a = end; else b = end;
      }
    }
    if ((a < 0) !== (b < 0) && line.stations.length) {
      var otherEnd = a < 0 ? b : a;
      var missName = a < 0 ? q.fromName : q.toName;
      var missId = a < 0 ? q.from : q.to;
      var outer = trainSuspOuterEnd(line, otherEnd, String(missName || "").replace(/駅$/, ""), missId, all);
      if (a < 0) a = outer; else b = outer;
    }
    if (a < 0 || b < 0 || a === b) return null;
    return { lo: Math.min(a, b), hi: Math.max(a, b) };
  }

  function trainSuspParseText(line, text) {
    var out = [];
    var sentences = String(text || "").normalize("NFKC").split(/[。\n]/);
    sentences.forEach(function (sentence) {
      var sep = /[〜～~－\-–—―]/g;
      var found = [];
      var m;
      while ((m = sep.exec(sentence))) {
        var left = sentence.slice(0, m.index).replace(/\s+$/, "");
        var right = sentence.slice(m.index + m[0].length).replace(/^\s+/, "");
        var a = -1, b = -1, bLen = 0;
        var leftVariants = [left];
        if (/駅$/.test(left)) leftVariants.push(left.slice(0, -1).replace(/\s+$/, ""));
        for (var i = 0; i < line.nameList.length && a < 0; i++) {
          var name = line.nameList[i];
          for (var v = 0; v < leftVariants.length; v++) {
            var lv = leftVariants[v];
            if (lv.length >= name.length && lv.slice(lv.length - name.length) === name) {
              a = line.names[name];
              break;
            }
          }
        }
        for (var j = 0; j < line.nameList.length; j++) {
          var rn = line.nameList[j];
          if (right.indexOf(rn) === 0) { b = line.names[rn]; bLen = rn.length; break; }
        }
        if (a < 0 || b < 0 || a === b) continue;
        var end = sentence.length - right.length + bLen;
        if (sentence.charAt(end) === "駅") end++;
        if (sentence.charAt(end) === "間") end++;
        found.push({ lo: Math.min(a, b), hi: Math.max(a, b), start: m.index, end: end });
      }
      // Also accept "A駅からB駅まで" / "AからB間".
      var fromRe = /から/g;
      while ((m = fromRe.exec(sentence))) {
        var l2 = sentence.slice(0, m.index).replace(/\s+$/, "");
        var r2 = sentence.slice(m.index + 2).replace(/^\s+/, "");
        var a2 = -1, b2 = -1, len2 = 0;
        for (var p = 0; p < line.nameList.length && a2 < 0; p++) {
          var n2 = line.nameList[p];
          var l3 = l2.replace(/駅$/, "");
          if (l2.slice(-n2.length) === n2 || l3.slice(-n2.length) === n2) a2 = line.names[n2];
        }
        for (var r = 0; r < line.nameList.length; r++) {
          var n3 = line.nameList[r];
          if (r2.indexOf(n3) === 0) { b2 = line.names[n3]; len2 = n3.length; break; }
        }
        if (a2 < 0 || b2 < 0 || a2 === b2) continue;
        var e2 = sentence.length - r2.length + len2;
        if (sentence.charAt(e2) === "駅") e2++;
        if (sentence.slice(e2, e2 + 2) === "まで") e2 += 2;
        else if (sentence.charAt(e2) === "間") e2++;
        else continue;
        found.push({ lo: Math.min(a2, b2), hi: Math.max(a2, b2), start: m.index, end: e2 });
      }
      found.sort(function (x, y) { return x.start - y.start; });
      for (var f = found.length - 1; f >= 0; f--) {
        var item = found[f];
        var next = found[f + 1];
        var after = sentence.slice(item.end, next ? next.start : sentence.length);
        // A range joined to the following range ("A〜B間およびC〜D間で...")
        // shares the following range's description.
        if (next && /^\s*(?:および|及び|ならびに|並びに|と|や|、|,|・)\s*[^、。]*$/.test(after) &&
            !/影響|発生|運休|見合|運転|遅れ|遅延/.test(after)) {
          item.skip = next.skip;
        } else {
          var cause = after.search(/影響|発生|発生した|事故|点検|トラブル/);
          var susp = after.search(/見合|運休|休止/);
          var causeLink = /影響|ため|により|によって/.test(after);
          item.skip = false;
          if (cause >= 0 && causeLink && (susp < 0 || cause < susp)) item.skip = true;
          // Operating / resumed sections are not suspended sections.
          if (susp < 0 && /平常|通常|運転しています|運転をしています|運転しております|再開しました|再開しています|折り返し運転|折返し運転/.test(after)) item.skip = true;
          if (susp < 0 && /遅れ|遅延/.test(after)) item.skip = true;
        }
      }
      found.forEach(function (item) { if (!item.skip) out.push({ lo: item.lo, hi: item.hi }); });
    });
    return out;
  }

  // Find which end of a line continues toward a station that is not in this line's list.
  function trainSuspOuterEnd(line, known, missingName, missingId, all) {
    var n = line.stations.length - 1;
    if (n < 0) return -1;
    var missing = trainSuspName(missingName || "");
    if (missingId && all.idNames[trainSuspStationId(missingId)]) missing = trainSuspName(all.idNames[trainSuspStationId(missingId)]);
    var idx = trainSuspLineIndex;
    var opId = String((line.ln.rws || [""])[0]);
    opId = rail.railway(opId).split(".")[0];

    // Kominato's displayed line ends at 養老渓谷, before the connecting 上総中野.
    if (opId === "Kominato" && missing === "上総中野") return n;

    // Search connecting lines for the missing station and see which endpoint connects to them.
    if (idx && idx.operators && missing) {
      var candidates = [];
      idx.operators.forEach(function (o) {
        (o.lines || []).forEach(function (ln) {
          if (ln === line.ln) return;
          var names = (ln.stations || []).map(function (st) { return trainSuspName(st.n); });
          if (names.indexOf(missing) < 0) return;
          [0, n].forEach(function (end) {
            var en = trainSuspName(line.stations[end].n);
            if (names.indexOf(en) >= 0) candidates.push({ end: end, sameOp: o.id === opId });
          });
        });
      });
      var own = candidates.filter(function (c) { return c.sameOp; });
      if (own.length) return own[0].end;
      if (candidates.length) return candidates[0].end;
    }
    if (known === 0) return n;
    if (known === n) return 0;
    return (n - known) <= known ? n : 0;
  }

  function trainSuspTextRanges(line, text, all) {
    var local = line.nameList;
    if (!line.externalNames) {
      var ext = Object.create(null);
      Object.keys(all.idNames).forEach(function (id) {
        var n = trainSuspName(all.idNames[id]);
        if (n && line.names[n] === undefined) ext[n] = id;
      });
      line.externalNames = ext;
      line.externalList = Object.keys(ext).sort(function (a, b) { return b.length - a.length; });
    }
    var external = line.externalNames;
    var extList = line.externalList;
    var explicit = [], causal = [];

    function endpoint(str, left) {
      var best = null;
      function scan(list, isLocal) {
        for (var i = 0; i < list.length; i++) {
          var name = list[i];
          if (!name) continue;
          var variants = left ? [str, str.replace(/駅$/, "").replace(/\s+$/, "")] : [str];
          for (var v = 0; v < variants.length; v++) {
            var z = variants[v];
            var hit = left ? z.slice(-name.length) === name : z.indexOf(name) === 0;
            if (hit && (!best || name.length > best.name.length)) {
              best = { name: name, index: isLocal ? line.names[name] : -1, id: isLocal ? "" : external[name] };
            }
          }
        }
      }
      scan(local, true);
      if (!best) scan(extList, false);
      return best;
    }

    String(text || "").normalize("NFKC").split(/[。\n]/).forEach(function (sentence) {
      var re = /[〜～~－\-–—―]|から/g, m, found = [];
      while ((m = re.exec(sentence))) {
        var left = sentence.slice(0, m.index).replace(/\s+$/, "");
        var right = sentence.slice(m.index + m[0].length).replace(/^\s+/, "");
        var a = endpoint(left, true), b = endpoint(right, false);
        if (!a || !b) continue;
        var end = sentence.length - right.length + b.name.length;
        if (sentence.charAt(end) === "駅") end++;
        if (m[0] === "から") {
          if (sentence.slice(end, end + 2) === "まで") end += 2;
          else if (sentence.charAt(end) === "間") end++;
          else continue;
        } else if (sentence.charAt(end) === "間") end++;

        var ai = a.index, bi = b.index;
        if (ai < 0 && bi < 0) continue;
        if (ai < 0) ai = trainSuspOuterEnd(line, bi, a.name, a.id, all);
        if (bi < 0) bi = trainSuspOuterEnd(line, ai, b.name, b.id, all);
        if (ai < 0 || bi < 0 || ai === bi) continue;
        found.push({ lo: Math.min(ai, bi), hi: Math.max(ai, bi), start: m.index, end: end });
      }
      for (var f = found.length - 1; f >= 0; f--) {
        var item = found[f], next = found[f + 1];
        var after = sentence.slice(item.end, next ? next.start : sentence.length);
        if (next && /^\s*(?:および|及び|ならびに|並びに|と|や|、|,|・)\s*[^、。]*$/.test(after) &&
            !/影響|発生|運休|見合|運転|遅れ|遅延|休止|停止/.test(after)) {
          item.type = next.type;
          continue;
        }
        var halt = after.search(/見合|運休|休止|停止/);
        var cause = after.search(/影響|発生|事故|点検|トラブル/);
        if (cause >= 0 && /影響|ため|により|によって/.test(after) && (halt < 0 || cause < halt)) {
          item.type = halt >= 0 ? "causal" : "skip";
        } else if (halt >= 0) {
          item.type = /一部(?:の)?(?:列車|電車|便)/.test(after) && !/見合/.test(after) ? "skip" : "explicit";
        } else {
          item.type = "skip";
        }
      }
      found.forEach(function (item) {
        var r = { lo: item.lo, hi: item.hi };
        if (item.type === "explicit") explicit.push(r);
        else if (item.type === "causal") causal.push(r);
      });
    });
    return { explicit: explicit, causal: causal };
  }

  var trainSuspInfoCache = typeof WeakMap === "function" ? new WeakMap() : null;
  function trainSuspForInfo(line, x, all) {
    if (!trainSuspInfoCache || !x || typeof x !== "object") return computeTrainSuspForInfo(line, x, all);
    var key = rail.tier(x) + "|" + rail.loc(x.status) + "|" + rail.loc(x.text) + "|" + JSON.stringify(x.ranges || []);
    var byLine = trainSuspInfoCache.get(x);
    if (!byLine) { byLine = new WeakMap(); trainSuspInfoCache.set(x, byLine); }
    var cached = byLine.get(line);
    if (cached && cached.key === key) return cached.value;
    var value = computeTrainSuspForInfo(line, x, all);
    byLine.set(line, { key: key, value: value });
    return value;
  }
  function computeTrainSuspForInfo(line, x, all) {
    var tier = rail.tier(x);
    if (tier === "full") return { line: line, all: true, ranges: [] };
    if (tier !== "section") return { line: line, all: false, ranges: [] };
    var text = rail.loc(x.status) + "。" + rail.loc(x.text);
    var parsed = trainSuspTextRanges(line, text, all);
    if (parsed.explicit.length) return { line: line, all: false, ranges: parsed.explicit };

    // Isumi reports the incident section in the text, while its structured range
    // covers the entire line. Use the section stated in the notice in that case.
    var structured = [];
    (x.ranges || []).forEach(function (q) {
      if (!q || q.kind !== "suspended") return;
      var r = trainSuspStructuredRange(line, q, all);
      if (r) structured.push(r);
    });
    if (parsed.causal.length) return { line: line, all: false, ranges: parsed.causal };
    if (structured.length) return { line: line, all: false, ranges: structured };
    // A section notice whose endpoints cannot be resolved must not hide the whole line.
    return { line: line, all: false, ranges: [] };
  }

  rail.sectionRanges = function (ln, x) {
    var all = trainSuspLines(railIndex());
    var line = null;
    (ln.rws || []).some(function (rw) { line = all.lines[rail.railway(rw)]; return !!line; });
    if (!line) return [];
    return trainSuspForInfo(line, x, all).ranges.map(function (q) {
      return { fromName: line.stations[q.lo].n, toName: line.stations[q.hi].n, kind: "suspended" };
    });
  };

  function getTrainSuspensions() {
    var live = combinedServiceLive();
    var idx = state.index || (window.DKT && window.DKT.getIndex && window.DKT.getIndex());
    var info = live && live.info ? live.info : null;
    var c = trainSuspCache;
    if (c && c.live === live && c.info === info && c.idx === idx && c.len === (info ? info.length : 0)) return c;
    var byRw = Object.create(null), any = false;
    var all = trainSuspLines(idx);
    if (info && idx) {
      var suspended = rail.expand(info, idx, false).filter(mlbIsSuspendedInfo);
      if (suspended.length) {
        Object.keys(all.lines).forEach(function (rw) {
          var line = all.lines[rw];
          var rws = line.ln.rws || [];
          var list = [];
          suspended.forEach(function (x) {
            if (rail.has(rws, x.railway)) {
              var result = trainSuspForInfo(line, x, all);
              if (result.all || result.ranges.length) list.push(result);
            }
          });
          if (list.length) {
            byRw[rw] = { line: line, all: list.some(function (s) { return s.all; }), list: list };
            any = true;
          }
        });
      }
    }
    var sig = JSON.stringify(Object.keys(byRw).map(function (rw) {
      var s = byRw[rw];
      return [rw, s.all, s.list.map(function (q) { return q.ranges; })];
    }));
    trainSuspCache = { live: live, info: info, idx: idx, len: info ? info.length : 0, byRw: byRw, any: any, sig: sig };
    return trainSuspCache;
  }

  function trainSuspIndex(line, id, all) {
    id = trainSuspStationId(id);
    if (!id) return -1;
    if (line.ids[id] !== undefined) return line.ids[id];
    var n = all.idNames[id];
    if (n && line.names[trainSuspName(n)] !== undefined) return line.names[trainSuspName(n)];
    return -1;
  }

  function trainSuspSegmentHit(s, prevId, nextId) {
    if (!s) return false;
    if (s.all) return true;
    var line = s.line, all = trainSuspLineCache;
    var a = trainSuspIndex(line, prevId, all);
    var b = nextId ? trainSuspIndex(line, nextId, all) : -1;
    var last = line.stations.length - 1;
    var loop = (line.ln.rws || []).indexOf("JR-East.Yamanote") >= 0;
    for (var i = 0; i < s.list.length; i++) {
      var ranges = s.list[i].ranges;
      for (var j = 0; j < ranges.length; j++) {
        var lo = ranges[j].lo, hi = ranges[j].hi;
        if (a >= 0 && b >= 0 && a !== b) {
          if (loop && ((a === 0 && b === last) || (a === last && b === 0))) {
            // The closing edge between the first and last stations of the loop.
            if ((a > lo && a < hi) || (b > lo && b < hi)) return true;
            continue;
          }
          // Hide when the current track segment overlaps the suspended range.
          // Trains running up to a boundary from the operating side stay visible.
          if (Math.max(a, b) > lo && Math.min(a, b) < hi) return true;
        } else {
          var at = a >= 0 ? a : b;
          if (at < 0) continue;
          if (at > lo && at < hi) return true;
          if ((at === lo || at === hi) && (at === 0 || at === last)) return true;
        }
      }
    }
    return false;
  }

  function hybridTrainSuspended(run, susp) {
    susp = susp || getTrainSuspensions();
    if (!susp.any || !run) return false;
    var hb = state.odpt.hybrid;
    var rw = rail.railway((hb.patRw || [])[run[2]] || "");
    var s = susp.byRw[rw];
    if (!s) return false;
    if (s.all) return true;
    var seg = tapHybridSegment(run);
    var ids = hb.stIds || [];
    return trainSuspSegmentHit(s, ids[seg.prev], seg.next !== null && seg.next !== undefined ? ids[seg.next] : null);
  }

  function liveTrainSuspended(rec, susp) {
    susp = susp || getTrainSuspensions();
    if (!susp.any || !rec) return false;
    var rw = rail.railway(rec.rw || "");
    if (!rw && rec.fromId) rw = trainSuspStationId(rec.fromId).split(".").slice(0, 2).join(".");
    var s = susp.byRw[rw];
    if (!s) return false;
    if (s.all) return true;
    if (rec.fromId) return trainSuspSegmentHit(s, rec.fromId, rec.inTransit ? rec.toId : null);
    // Coordinate-only live trains: use the nearest station on the same railway.
    var pt = evalTrainPos(rec, performance.now()), best = -1, bestD = Infinity;
    s.line.stations.forEach(function (st, i) {
      var c = coordOfStationId((st.ids || [])[0]);
      if (!c) return;
      var d = hav(pt[1], pt[0], c[1], c[0]);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best < 0) return false;
    return s.list.some(function (q) {
      return q.ranges.some(function (r) { return best >= r.lo && best <= r.hi; });
    });
  }

  function trainTidSuspended(tid, susp) {
    if (!tid) return false;
    susp = susp || getTrainSuspensions();
    if (!susp.any) return false;
    if (tid.indexOf("h|") === 0) {
      var p = tid.split("|");
      var hb = state.odpt.hybrid;
      if (!hb.loaded || !hb.pats || !hb.pats[Number(p[3])]) return false;
      return hybridTrainSuspended([Number(p[1]), Number(p[2]), Number(p[3])], susp);
    }
    return liveTrainSuspended((state.odpt.trainMap || {})[tid.slice(2)], susp);
  }

  function closeSuspendedTrainCard(susp) {
    if (tapSel && tapSel.type === "train" && trainTidSuspended(tapSel.tid, susp)) closeTapCard();
  }

  var lastTrainSuspSig = "";
  function refreshSuspendedTrains(force) {
    if (force) trainSuspCache = null;
    var susp = getTrainSuspensions();
    var changed = susp.sig !== lastTrainSuspSig;
    lastTrainSuspSig = susp.sig;
    if (!changed && !force) return;
    if (state.odpt.hybrid.loaded) refreshActiveHybridRuns(performance.now());
    closeSuspendedTrainCard(susp);
    if (paintTrainsNow) paintTrainsNow(performance.now());
  }

  function refreshActiveHybridRuns(nowMs) {
    var hb = state.odpt.hybrid;
    if (!hb.loaded || !hb.cal) return;
    var ti = jstTimeInfo();
    var runs = hb.cal[ti.cal] || [];
    var nowMin = ti.min;
    var active = [];
    var liveRw = liveRailwaysFresh();
    var susp = getTrainSuspensions();
    for (var i = 0; i < runs.length; i++) {
      var runSusp = susp.any ? susp.byRw[rail.railway((hb.patRw || [])[runs[i][2]])] : null;
      if (runSusp && runSusp.all) continue;
      // T-64: railways with fresh live dots (e.g. Toei after proxy update)
      // drop their estimates; lines without live coverage keep estimates.
      if (liveRw && liveRw[rail.railway((hb.patRw || [])[runs[i][2]])]) continue;
      var r = runs[i]; // [opIdx, t0, patIdx]
      var t0 = r[1], dur = hb.patDur[r[2]];
      var m = nowMin;
      if (m < 180 && t0 >= 1200) m = nowMin + 1440; // post-midnight service
      var dly = hybridDelayMin(hb, r[2]);
      if (m >= t0 + dly && m <= t0 + dur + dly) {
        active.push(r);
      }
    }
    hb.activeRuns = active;
    hb.activeCount = active.length;
    hb.lastBuildMs = nowMs;
    state.odpt.lastHybAt = Date.now();
    updateOdptPill();
    renderOdptDataCards();
  }

  function evalHybridRunPos(run, nowMin, hb) {
    var pat = hb.pats[run[2]]; // [s0, dt1, s1, dt2, s2, ...]
    var t0 = run[1];
    var m = nowMin;
    if (m < 180 && t0 >= 1200) m = nowMin + 1440;
    var elapsed = m - t0;
    // T-64: delay-correct the estimate: position lags the timetable by the
    // railway's reported delay.
    elapsed = Math.max(0, elapsed - hybridDelayMin(hb, run[2]));
    var acc = 0;
    var prevSt = pat[0];
    for (var k = 1; k < pat.length; k += 2) {
      var dt = pat[k];
      var nextSt = pat[k + 1];
      if (elapsed <= acc + dt) {
        var cA = hb.stCoords[prevSt];
        var cB = hb.stCoords[nextSt];
        if (!cA) return null;
        if (!cB || dt <= 0) return { pt: cA, moving: 0 };
        var segElapsed = elapsed - acc;
        // Brief realistic station dwell (~12s) then smooth ease-in-out glide to next station
        var dwell = Math.min(0.2, dt * 0.18);
        if (segElapsed <= dwell) return { pt: cA, moving: 0 };
        var u = Math.max(0, Math.min(1, (segElapsed - dwell) / Math.max(0.05, dt - dwell)));
        var ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        return {
          pt: [cA[0] + (cB[0] - cA[0]) * ease, cA[1] + (cB[1] - cA[1]) * ease],
          moving: 1
        };
      }
      acc += dt;
      prevSt = nextSt;
    }
    var lastC = hb.stCoords[prevSt];
    return lastC ? { pt: lastC, moving: 0 } : null;
  }

  function loadHybridTimetables() {
    if (!state.coords) return;
    fetch("data/hybrid-trains.json?v=20261225g")
      .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
      .then(function (d) {
        if (!d || !Array.isArray(d.st) || !Array.isArray(d.p) || !d.c) return;
        var hb = state.odpt.hybrid;
        hb.ops = d.ops || [];
        hb.stIds = d.st;
        hb.stCoords = d.st.map(function (sid) {
          var c = state.coords[sid];
          return c ? [c[1], c[0]] : null;
        });
        hb.pats = d.p;
        hb.patDur = d.p.map(function (pat) {
          var tot = 0;
          for (var i = 1; i < pat.length; i += 2) tot += pat[i];
          return tot;
        });
        hb.patRw = d.p.map(function (pat) { var sid = rail.train(d.st[pat[0]] || ""); var parts = sid.split("."); return rail.railway(parts.slice(0, 2).join(".")); });
        var todayCal = jstTimeInfo().cal;
        var trimmedCal = {};
        trimmedCal[todayCal] = (d.c && d.c[todayCal]) || [];
        hb.cal = trimmedCal;
        hb.loaded = true;
        refreshActiveHybridRuns(performance.now());
      })
      .catch(function () {});
  }

  function startOdptPolling() {
    if (state.odpt.pollStarted) return;
    state.odpt.pollStarted = true;
    loadHybridTimetables();
    fetchOdptTrains();
    fetchOdptStatus();
    fetchOdptFlights();
    setInterval(fetchOdptTrains, 30000);
    setInterval(updateOdptPill, 10000);
    setInterval(fetchOdptStatus, 60000);
    setInterval(fetchOdptFlights, 120000);
    installForegroundRefresh();
  }

  // T-44: when returning to the page (app switch / unlock), refresh live data right away (3s cooldown)
  var lastForegroundRefresh = 0;
  function refreshOnForeground() {
    if (document.hidden) return;
    var now = Date.now();
    if (now - lastForegroundRefresh < 3000) return;
    lastForegroundRefresh = now;
    try { fetchOdptTrains(); } catch (e) {}
    try { fetchOdptStatus(); } catch (e) {}
    try { refreshActiveHybridRuns(performance.now()); } catch (e) {}
    try {
      if (window.DKT_LASTMILE && window.DKT_LASTMILE.refreshBuses) window.DKT_LASTMILE.refreshBuses();
    } catch (e) {}
  }
  function installForegroundRefresh() {
    if (installForegroundRefresh.done) return;
    installForegroundRefresh.done = true;
    document.addEventListener("visibilitychange", function () { if (!document.hidden) refreshOnForeground(); });
    window.addEventListener("pageshow", function () { refreshOnForeground(); });
    window.addEventListener("focus", function () { refreshOnForeground(); });
  }

  function startTrainAnimation() {
    if (state.animFrame) cancelAnimationFrame(state.animFrame);
    var lastPaint = 0;
    var hadFeats = false;
    var paintInterval = state.isMobileGpu ? 500 : 150;

    function paint(now) {
      if (state.mapReady && state.map) {
        lastPaint = now;
        var feats = [];
        var susp = getTrainSuspensions();
        closeSuspendedTrainCard(susp);
        var tSec = now / 1000;
        var b = null, w = -180, e = 180, s = -90, n = 90;
        try {
          b = state.map.getBounds();
          if (b) { w = b.getWest() - 0.08; e = b.getEast() + 0.08; s = b.getSouth() - 0.06; n = b.getNorth() + 0.06; }
        } catch (err) {}

        // 1) Real-timetable interpolated trains (Seibu, Tokyo Metro, Tokyu, Odakyu, Keisei, etc.)
        var hb = state.odpt.hybrid;
        if (hb.loaded) {
          if (now - hb.lastBuildMs > 15000) refreshActiveHybridRuns(now);
          var nowMin = jstTimeInfo().min;
          var runs = hb.activeRuns;
          for (var h = 0; h < runs.length; h++) {
            var run = runs[h];
            var opName = hb.ops[run[0]] || "";
            if (susp.any && hybridTrainSuspended(run, susp)) continue;
            var res = evalHybridRunPos(run, nowMin, hb);
            if (!res) continue;
            var px = res.pt[0], py = res.pt[1];
            if (px < w || px > e || py < s || py > n) continue;
            var col = ODPT_OP_COLORS[opName] || "#38bdf8";
            var hpulse = res.moving ? 0 : (0.5 + 0.5 * Math.sin(tSec * 2.2 + (h * 0.53)));
            feats.push({
              type: "Feature",
              properties: {
                color: col,
                live: 0,
                delayed: 0,
                moving: res.moving,
                pulse: hpulse,
                tid: "h|" + run[0] + "|" + run[1] + "|" + run[2]
              },
              geometry: { type: "Point", coordinates: res.pt }
            });
          }
        }

        // 2) Real-time ODPT live trains (JR-East, Tobu, Keio, Keikyu, Toei, Yokohama GTFS-RT) rendered on top
        if (state.odpt.trainsOk) {
          var mapObj = state.odpt.trainMap;
          var ids = Object.keys(mapObj);
          for (var i = 0; i < ids.length; i++) {
            var rec = mapObj[ids[i]];
            if (susp.any && liveTrainSuspended(rec, susp)) continue;
            var pt = evalTrainPos(rec, now);
            if (pt[0] < w || pt[0] > e || pt[1] < s || pt[1] > n) continue;
            var pulse = rec.inTransit ? 0 : (0.5 + 0.5 * Math.sin(tSec * 2.6 + rec.phase));
            feats.push({
              type: "Feature",
              properties: {
                color: rec.color,
                live: 1,
                delayed: rec.delayed,
                moving: rec.inTransit ? 1 : 0,
                pulse: pulse,
                tid: "l|" + rec.id
              },
              geometry: { type: "Point", coordinates: pt }
            });
          }
        }

        if (feats.length || hadFeats) {
          hadFeats = feats.length > 0;
          var src = state.map.getSource("trains-src");
          if (src) src.setData({ type: "FeatureCollection", features: feats });
        }
      }
    }
    paintTrainsNow = paint;
    function tick(now) {
      if (state.mapReady && !document.hidden && !state.mapMoving && state.map && now - lastPaint >= paintInterval) {
        // Also follow the board when its live data expires.
        if (getTrainSuspensions().sig !== lastTrainSuspSig) refreshSuspendedTrains(false);
        else paint(now);
      }
      state.animFrame = requestAnimationFrame(tick);
    }
    state.animFrame = requestAnimationFrame(tick);
  }

  // ---------- Alternative Mobility Tab ----------
  function fmtAltDist(m) {
    if (!isFinite(m)) return "";
    return m >= 1000 ? (m / 1000).toFixed(1) + " km" : Math.round(m) + " m";
  }

  function renderAltMobility() {
    var g = state.graph;
    if (!g) return;
    var originNodes = g.byName[state.origin.name] || [];
    // T-45: byName stores node indexes, not node objects (root cause of NaN distances)
    var ref = originNodes.length ? g.nodes[originNodes[0]] : null;
    if (ref && !(isFinite(ref.lat) && isFinite(ref.lng))) ref = null;
    $("altOriginRef").textContent = t("altRef", { st: trSt(state.origin.name) });

    var sel = window.DKT && window.DKT.getSel ? window.DKT.getSel() : null;
    var curAlert = sel && sel.lineObj ? lineDisruption(sel.lineObj.rws) : null;
    var banner = $("altBanner");
    renderOdptStatusSummary();
    var bDelay2 = boardDelayForSel();
    if (curAlert || bDelay2) {
      banner.className = "alt-banner warn";
      banner.innerHTML = "<strong>" + escHtml(t("altWarnHead", { line: trLn(sel.line, null, sel.op), label: curAlert ? curAlert.label : t("statusDelayMin", { m: bDelay2 }) })) + "</strong>" + (curAlert ? "<span class=\"alt-banner-sub\">" + escHtml(t("altWarnSub")) + "</span>" : "");
    } else {
      banner.className = "alt-banner";
      banner.innerHTML = "<strong>" + escHtml(t("altNormalHead")) + "</strong>";
    }
    var altSum = $("altDetailsSummary");
    if (altSum) altSum.textContent = t("altDetailsSummary");

    var actRoute = state.routes[state.activeIdx] || state.routes[0];
    var firstLeg = actRoute && actRoute.railLegs && actRoute.railLegs[0] ? actRoute.railLegs[0] : null;
    var simBar = $("simControlBar"), simBtn = $("btnSimToggle"), simNote = $("simNote");
    if (simBar && simBtn) {
      var isSim = !!state.simDelayLine;
      simBar.classList.toggle("active", isSim);
      simBtn.classList.toggle("on", isSim);
      if (isSim) {
        simBtn.textContent = t("simStop");
        if (simNote) simNote.textContent = t("simRunning", { line: trLn(state.simDelayLine.line, null, state.simDelayLine.op) });
      } else {
        simBtn.textContent = t("simStart");
        if (simNote) simNote.textContent = firstLeg
          ? t("simReady", { line: trLn(firstLeg.line, null, firstLeg.op) })
          : t("simNoRoute");
      }
      simBtn.onclick = function () {
        if (state.simDelayLine) {
          state.simDelayLine = null;
          state.bypassRoute = null;
        } else if (firstLeg) {
          state.simDelayLine = { op: firstLeg.op, line: firstLeg.line, opName: firstLeg.opName };
        }
        // T-63: simulated disruption also re-ranks route recommendations
        if (state.graph && !state.activeQuest && !state.stopover) recalcAndRender(false);
        renderAltMobility();
      };
    }

    var activeDisrupt = curAlert
      ? { op: sel.op, line: sel.line, isSim: false }
      : (state.simDelayLine ? { op: state.simDelayLine.op, line: state.simDelayLine.line, isSim: true } : null);

    var bypassEl = $("altBypassBox");
    var waitEl = $("altWaitSpots");
    if (bypassEl) { bypassEl.innerHTML = ""; bypassEl.hidden = true; }
    if (waitEl) { waitEl.innerHTML = ""; waitEl.hidden = true; }

    if (activeDisrupt && bypassEl) {
      var bypass = computeBypassRoute(activeDisrupt.op, activeDisrupt.line);
      state.bypassRoute = bypass;
      var modeTag = activeDisrupt.isSim ? t("bypassModeSim") : t("bypassModeLive");
      var disLineTr = trLn(activeDisrupt.line, null, activeDisrupt.op);
      if (bypass) {
        var bLines = bypass.railLegs.map(function (l) { return trLn(l.line, null, l.op); }).join(" → ");
        bypassEl.innerHTML =
          '<div class="ab-head"><h4>' + escHtml(t("bypassHead", { line: disLineTr })) + '</h4><span class="ab-pill">' + escHtml(modeTag) + '</span></div>' +
          '<div class="ab-body">' + escHtml(trSt(state.origin.name)) + ' → ' + escHtml(trSt(state.dest.name)) + '：<strong>' + escHtml(bLines) + '</strong><br>' +
          escHtml(t("bypassMeta", { m: bypass.estMin, t: bypass.transfers, w: bypass.walkM })) + '</div>' +
          '<button type="button" id="btnShowBypass" class="ab-btn">' + escHtml(t("bypassShowMap")) + '</button>';
        bypassEl.hidden = false;
        $("btnShowBypass").onclick = function () {
          state.activeQuest = null;
          state.stopover = null;
          syncQuestChips();
          state.routes = [bypass];
          state.activeIdx = 0;
          paintMapRoutes();
          renderRoutePanel();
          fitMapToRoutes();
          closeDrawer();
        };
      } else {
        bypassEl.innerHTML =
          '<div class="ab-head"><h4>' + escHtml(t("bypassSearchHead", { line: disLineTr })) + '</h4><span class="ab-pill">' + escHtml(modeTag) + '</span></div>' +
          '<div class="ab-body">' + escHtml(t("bypassNone")) + '</div>';
        bypassEl.hidden = false;
      }
    }

    if (activeDisrupt && waitEl && ref) {
      var nearSpots = TOURIST_SPOTS.map(function (s) {
        var d = Math.round(hav(ref.lat, ref.lng, s.lat, s.lng));
        return { spot: s, dist: d, walkMin: Math.max(1, Math.round(d / 80)) };
      }).sort(function (a, b) { return a.dist - b.dist; }).slice(0, 3);

      waitEl.innerHTML =
        '<div class="ab-head"><h4>' + escHtml(t("waitHead")) + '</h4><span class="ab-pill gold">' + escHtml(t("waitPill")) + '</span></div>' +
        '<div class="ab-body">' + escHtml(t("waitBody")) + '</div>' +
        '<div class="wait-spot-grid"></div>';
      var grid = waitEl.querySelector(".wait-spot-grid");
      nearSpots.forEach(function (it) {
        var c = document.createElement("button");
        c.type = "button";
        c.className = "wait-spot-card";
        var dStr = it.dist >= 1000 ? (it.dist / 1000).toFixed(1) + "km" : it.dist + "m";
        c.innerHTML =
          '<div class="wsc-nm">' + escHtml(spotName(it.spot)) + '</div>' +
          '<div class="wsc-meta">' + escHtml(t("waitMeta", { d: dStr, m: it.walkMin })) + '</div>';
        c.addEventListener("click", function () {
          closeDrawer();
          openSpotCard(it.spot);
          if (state.map) state.map.easeTo({ center: [it.spot.lng, it.spot.lat], duration: 500 });
        });
        grid.appendChild(c);
      });
      waitEl.hidden = false;
    }

    var listEl = $("altRailList");
    listEl.innerHTML = "";
    if (!ref) return;

    // T-45: real haversine distances from the reference station; other lines only;
    // same-name stations (the reference itself on another line) excluded.
    function collectNear(radius) {
      var best = {};
      g.nodes.forEach(function (n) {
        if (!n || !isFinite(n.lat) || !isFinite(n.lng)) return;
        if (n.op === ref.op && n.line === ref.line) return;
        if (n.name === ref.name) return;
        var d = hav(ref.lat, ref.lng, n.lat, n.lng);
        if (!isFinite(d) || d > radius) return;
        var key = n.name; // merge same station across lines
        if (!best[key] || d < best[key].dist) best[key] = { node: n, dist: Math.round(d), lines: best[key] ? best[key].lines : [] };
        var tag = n.op + "|" + n.line;
        if (best[key].lines.indexOf(tag) < 0) best[key].lines.push(tag);
      });
      return Object.keys(best).map(function (k) { return best[k]; }).sort(function (a, b) { return a.dist - b.dist; }).slice(0, 8);
    }
    var radiusUsed = 1500;
    var items = collectNear(1500);
    if (!items.length) { radiusUsed = 3000; items = collectNear(3000); }
    var headEl = document.querySelector(".alt-section .alt-sec-head h3");
    if (headEl) headEl.textContent = t("altNearHead", { r: radiusUsed >= 1000 ? (radiusUsed / 1000).toFixed(1) + "km" : radiusUsed + "m" });

    if (!items.length) {
      listEl.innerHTML = '<div style="font-size:12px;color:#8aa8c8">' + escHtml(t("altNoRail", { r: (typeof radiusUsed !== "undefined" && radiusUsed >= 1000) ? (radiusUsed / 1000).toFixed(1) + "km" : "3.0km" })) + '</div>';
      if (window.DKT_LASTMILE && window.DKT_LASTMILE.onAltOpened) window.DKT_LASTMILE.onAltOpened();
      return;
    }

    items.forEach(function (it) {
      var n = it.node;
      var dis = lineDisruption(n.rws);
      var walkMin = Math.max(1, Math.round(it.dist / 80));
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "alt-rail-card";
      btn.style.setProperty("--lc", n.lineColor || "#38bdf8");
      btn.innerHTML =
        '<div class="alt-rail-top"><strong>' + escHtml(trSt(n.name)) + '</strong><span class="alt-rail-dist">' + escHtml(t("altWalk", { d: fmtAltDist(it.dist), m: walkMin })) + '</span></div>' +
        '<div class="alt-rail-sub">' + escHtml(trOp(n.opName)) + ' ・ ' + escHtml(trLn(n.line, null, n.op)) + '</div>' +
        '<div><span class="step-status ' + (dis ? "warn" : "ok") + '">' + (dis ? "⚠ " + escHtml(trSvc(dis.label)) : escHtml(t("statusOk"))) + '</span></div>';
      btn.addEventListener("click", function () {
        if (window.DKT && window.DKT.pickStation) {
          window.DKT.pickStation({ op: n.op, line: n.line, st: n.name });
        }
        state.origin = { name: n.name, op: n.op, line: n.line };
        markRouteCustom();
        recalcAndRender(true);
        openDrawer("board");
      });
      listEl.appendChild(btn);
    });
  }

  // ---------- Station Picker Modal ----------
  function openPicker(target) {
    state.pickerTarget = target;
    $("pickerTitle").textContent = target === "origin" ? t("pickerOriginTitle") : t("pickerDestTitle");
    $("pickerInput").value = "";
    $("pickerGpsStatus").hidden = true;
    $("pickerResults").innerHTML = "";
    $("pickerQuick").hidden = false;
    renderPickerQuick();
    $("pickerModal").hidden = false;
    setTimeout(function () { $("pickerInput").focus(); }, 50);
  }

  function closePicker() { $("pickerModal").hidden = true; }

  function applyStationPick(name, entry) {
    state.activeQuest = null;
    state.stopover = null;
    state.simDelayLine = null;
    syncQuestChips();
    if (state.pickerTarget === "origin") {
      state.origin = { name: name, op: entry && entry.op, line: entry && entry.line };
      markRouteCustom();
      if (entry && window.DKT && window.DKT.pickStation) window.DKT.pickStation(entry);
    } else {
      state.dest = { name: name, op: entry && entry.op, line: entry && entry.line };
      markRouteCustom();
    }
    closePicker();
    recalcAndRender(true);
  }

  function renderPickerQuick() {
    var dkt = window.DKT;
    var favs = dkt && dkt.getFavorites ? dkt.getFavorites() : [];
    var hists = dkt && dkt.getHistory ? dkt.getHistory() : [];

    $("pqFavWrap").hidden = !favs.length;
    $("pqFav").innerHTML = "";
    favs.forEach(function (e) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "pq-chip"; b.textContent = trSt(e.st) + "（" + trLn(e.line, null, e.op) + "）";
      b.onclick = function () { applyStationPick(e.st, e); };
      $("pqFav").appendChild(b);
    });

    $("pqHistWrap").hidden = !hists.length;
    $("pqHist").innerHTML = "";
    hists.forEach(function (e) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "pq-chip"; b.textContent = trSt(e.st);
      b.onclick = function () { applyStationPick(e.st, e); };
      $("pqHist").appendChild(b);
    });

    $("pqHubs").innerHTML = "";
    HUB_STATIONS.forEach(function (name) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "pq-chip"; b.textContent = trSt(name);
      b.onclick = function () {
        var hits = dkt && dkt.searchStations ? dkt.searchStations(name) : [];
        applyStationPick(name, hits[0] || null);
      };
      $("pqHubs").appendChild(b);
    });
  }

  function locateNearestStation(forPicker) {
    if (!navigator.geolocation || !state.graph) {
      if (forPicker) { $("pickerGpsStatus").textContent = t("gpsUnsupported"); $("pickerGpsStatus").hidden = false; }
      return;
    }
    if (forPicker) { $("pickerGpsStatus").textContent = t("pickerGpsSearching"); $("pickerGpsStatus").hidden = false; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      closeGpsHelpCard();
      var lat = pos.coords.latitude, lng = pos.coords.longitude;
      var best = null, bestD = 1e9;
      state.graph.nodes.forEach(function (n) {
        var d = hav(lat, lng, n.lat, n.lng);
        if (d < bestD) { bestD = d; best = n; }
      });
      if (best) {
        if (forPicker) {
          applyStationPick(best.name, { op: best.op, line: best.line, st: best.name });
        } else {
          state.origin = { name: best.name, op: best.op, line: best.line };
          markRouteCustom();
          if (window.DKT && window.DKT.pickStation) window.DKT.pickStation({ op: best.op, line: best.line, st: best.name });
          recalcAndRender(true);
        }
      }
    }, function (err) {
      if (forPicker) { $("pickerGpsStatus").textContent = t("pickerGpsFail"); $("pickerGpsStatus").hidden = false; }
      if (err && err.code === 1) showGpsHelpCard();
    }, { enableHighAccuracy: true, timeout: 9000 });
  }


  // ---------- Real-time GPS tracking (GPS時時定位) ----------
  var gps = { on: false, follow: false, pillSuppressed: false, watchId: null, pos: null, marker: null, nearest: null, msg: "", programmatic: false };


  function nearestStationTo(lat, lng) {
    if (!state.graph) return null;
    var best = null, bestD = Infinity;
    state.graph.nodes.forEach(function (n) {
      var d = hav(lat, lng, n.lat, n.lng);
      if (d < bestD) { bestD = d; best = n; }
    });
    return best ? { name: best.name, op: best.op, line: best.line, dist: bestD } : null;
  }

  // Closest station on the active route to the live GPS position
  function gpsNearOnRoute() {
    if (!gps.on || !gps.pos || !state.graph || !state.routes.length) return null;
    var act = state.routes[state.activeIdx] || state.routes[0];
    if (!act || !act.segments) return null;
    var best = null;
    act.segments.forEach(function (seg) {
      if (seg.type !== "rail") return;
      var names = (seg.stations && seg.stations.length) ? seg.stations : [seg.fromName, seg.toName];
      names.forEach(function (nm) {
        (state.graph.byName[nm] || []).forEach(function (ni) {
          var n = state.graph.nodes[ni];
          var d = hav(gps.pos.lat, gps.pos.lng, n.lat, n.lng);
          if (!best || d < best.dist) best = { name: nm, dist: d, legKey: [seg.op, seg.line, seg.fromName, seg.toName].join("|") };
        });
      });
    });
    return best;
  }

  function accuracyPolygon(lng, lat, r) {
    var pts = [], n = 64;
    var dLat = r / 111320, dLng = r / (111320 * Math.cos(lat * Math.PI / 180));
    for (var i = 0; i <= n; i++) {
      var a = (i / n) * Math.PI * 2;
      pts.push([lng + Math.cos(a) * dLng, lat + Math.sin(a) * dLat]);
    }
    return { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [pts] } };
  }

  function ensureGpsPill() {
    var pill = $("gpsLivePill");
    if (pill) return pill;
    pill = document.createElement("div");
    pill.id = "gpsLivePill";
    pill.className = "gps-live-pill";
    pill.hidden = true;
    pill.setAttribute("role", "status");
    pill.setAttribute("aria-live", "polite");
    pill.innerHTML = '<span id="gpsLiveText" class="glp-text"></span>' +
      '<button type="button" id="gpsSetOrigin" class="glp-btn">' + escHtml(t("gpsSetOrigin")) + '</button>' +
      '<button type="button" id="gpsShowBoard" class="glp-btn glp-board">' + escHtml(t("gpsShowBoard")) + '</button>' +
      '<button type="button" id="gpsFollowBtn" class="glp-btn" hidden>' + escHtml(t("gpsResume")) + '</button>' +
      '<button type="button" id="gpsStopBtn" class="glp-btn glp-stop">' + escHtml(t("gpsStop")) + '</button>';
    var host = document.querySelector(".hud-top") || document.body;
    host.parentNode.insertBefore(pill, host.nextSibling);
    $("gpsSetOrigin").addEventListener("click", function () {
      if (!gps.nearest) return;
      var n = gps.nearest;
      state.origin = { name: n.name, op: n.op, line: n.line };
      markRouteCustom();
      suppressOriginFromBoard = true;
      try { if (window.DKT && window.DKT.pickStation) window.DKT.pickStation({ op: n.op, line: n.line, st: n.name }); }
      finally { suppressOriginFromBoard = false; }
      recalcAndRender(true);
      gps.msg = t("gpsOriginSet", { st: n.name });
      updateGpsUi();
    });
    $("gpsShowBoard").addEventListener("click", function () {
      if (gps.nearest) showMapBoard(gps.nearest, false);
    });
    $("gpsFollowBtn").addEventListener("click", function () { resumeGpsFollow(); });
    $("gpsStopBtn").addEventListener("click", function () { stopGpsTracking(); });
    return pill;
  }

  function updateGpsUi() {
    var pill = ensureGpsPill();
    ["btnOriginGps", "btnRecenter"].forEach(function (id) {
      var btn = $(id);
      if (!btn) return;
      btn.classList.toggle("gps-on", gps.on && gps.follow);
      btn.classList.toggle("gps-paused", gps.on && !gps.follow);
      btn.setAttribute("aria-pressed", gps.on ? "true" : "false");
    });
    var btn = null;
    if (btn) {
      btn.classList.toggle("gps-on", gps.on && gps.follow);
      btn.classList.toggle("gps-paused", gps.on && !gps.follow);
      btn.setAttribute("aria-pressed", gps.on ? "true" : "false");
      btn.title = !gps.on ? "GPS時時定位を開始" : (gps.follow ? "GPS追跡 ON（追従中）・タップでGPS終了" : "GPS追跡中（追従一時停止）・タップで現在地へ戻る");
    }
    if (gps.pillSuppressed) { pill.hidden = true; return; }
    if (!gps.on && !gps.msg) { pill.hidden = true; return; }
    pill.hidden = false;
    pill.classList.toggle("paused", gps.on && !gps.follow);
    pill.classList.toggle("error", !gps.on && !!gps.msg);
    var txt;
    if (!gps.on) txt = "📍 " + gps.msg;
    else if (!gps.pos) txt = "📍 " + t("gpsLocating");
    else {
      var st = gps.follow ? t("gpsTracking") : t("gpsPaused");
      txt = "📍 " + st + (gps.nearest ? " · " + t("gpsNearest", { st: trSt(gps.nearest.name), d: fmtDist(gps.nearest.dist) }) : "");
      if (gps.msg) txt += " · " + gps.msg;
    }
    $("gpsLiveText").textContent = txt;
    $("gpsSetOrigin").hidden = !(gps.on && gps.nearest);
    $("gpsShowBoard").hidden = !(gps.on && gps.nearest);
    $("gpsFollowBtn").hidden = !(gps.on && !gps.follow && gps.pos);
    $("gpsStopBtn").hidden = !gps.on;
  }

  function drawGpsPosition() {
    if (!state.map || !state.mapReady || !gps.pos) return;
    var map = state.map;
    var lngLat = [gps.pos.lng, gps.pos.lat];
    if (!gps.marker) {
      var el = document.createElement("div");
      el.className = "gps-user-dot";
      el.innerHTML = '<span class="gps-user-pulse"></span><span class="gps-user-core"></span>';
      gps.marker = new maplibregl.Marker({ element: el }).setLngLat(lngLat).addTo(map);
    } else {
      gps.marker.setLngLat(lngLat);
    }
    var data = accuracyPolygon(gps.pos.lng, gps.pos.lat, Math.max(5, gps.pos.acc || 20));
    if (map.getSource("gps-accuracy")) {
      map.getSource("gps-accuracy").setData(data);
    } else {
      map.addSource("gps-accuracy", { type: "geojson", data: data });
      map.addLayer({ id: "gps-accuracy-fill", type: "fill", source: "gps-accuracy", paint: { "fill-color": "#2f8cff", "fill-opacity": 0.16 } });
      map.addLayer({ id: "gps-accuracy-line", type: "line", source: "gps-accuracy", paint: { "line-color": "#4aa3ff", "line-opacity": 0.55, "line-width": 1.2 } });
    }
  }

  function clearGpsDrawing() {
    if (gps.marker) { gps.marker.remove(); gps.marker = null; }
    var map = state.map;
    if (!map) return;
    ["gps-accuracy-fill", "gps-accuracy-line"].forEach(function (id) { if (map.getLayer(id)) map.removeLayer(id); });
    if (map.getSource("gps-accuracy")) map.removeSource("gps-accuracy");
  }

  function onGpsPosition(pos) {
    if (!gps.on) return;
    closeGpsHelpCard();
    gps.pos = { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy || 0 };
    if (toilets.on) renderToiletNearest();
    gps.nearest = nearestStationTo(gps.pos.lat, gps.pos.lng);
    gps.msg = "";
    drawGpsPosition();
    if (gps.follow && state.map) {
      gps.programmatic = true;
      state.map.easeTo({ center: [gps.pos.lng, gps.pos.lat], zoom: Math.max(state.map.getZoom(), 14.5), duration: 700 });
      setTimeout(function () { gps.programmatic = false; }, 800);
    }
    updateGpsUi();
    renderRoutePanel();
    maybeAutoShowApproachBoard();
  }


  // ---------- Floating on-map 2-train LED departure board ----------
  var mapBoardStation = null; // { key, name, op, line, dist, auto }
  var mapBoardTimer = null;
  var stFileCache = {};

  function ensureMapBoard() {
    var el = $("mapLedBoard");
    if (el) return el;
    el = document.createElement("section");
    el.id = "mapLedBoard";
    el.className = "map-led-board";
    el.hidden = true;
    el.setAttribute("aria-label", "駅接近 LED発車案内");
    el.innerHTML = '<div class="mlb-head"><span id="mlbTitle" class="mlb-title"></span>' +
      '<button type="button" id="mlbSetOrigin" class="mlb-btn">' + escHtml(t("gpsSetOrigin")) + '</button>' +
      '<button type="button" id="mlbSetDest" class="mlb-btn">' + escHtml(t("setDestBtn")) + '</button>' +
      '<button type="button" id="mlbDetail" class="mlb-btn">' + escHtml(t("mlbDetail")) + '</button>' +
      '<button type="button" id="mlbClose" class="mlb-btn mlb-close" aria-label="' + escHtml(({ja:"閉じる",en:"Close","zh-TW":"關閉","zh-CN":"关闭",ko:"닫기"}[currentLang]||"閉じる")) + '"' + '>×</button></div>' +
      '<div id="mlbLines" class="mlb-lines" role="tablist" aria-label="' + escHtml(({ja:"路線切替",en:"Switch line","zh-TW":"切換路線","zh-CN":"切换线路",ko:"노선 전환"}[currentLang]||"路線切替")) + '" hidden></div>' +
      '<div id="mlbBody" class="mlb-body"></div>';
    ($("map").parentNode || document.body).appendChild(el);
    $("mlbClose").addEventListener("click", function () {
      if (mapBoardStation) dismissedAutoBoardStationKey = mapBoardStation.key;
      hideMapBoard();
    });
    // T-74 (problem 30): station small board gets 出発に設定 / 目的地に設定
    // instead of ここまでいく, so it is not confused with the origin/dest
    // fields below. Destination = same as ここまでいく (GPS auto + calc).
    $("mlbSetOrigin").addEventListener("click", function () {
      if (!mapBoardStation) return;
      var m = mapBoardStation, rawSt = m.boardSt || m.name;
      state.origin = { name: rawSt, op: m.op, line: m.line };
      markRouteCustom();
      suppressOriginFromBoard = true;
      try { if (window.DKT && window.DKT.pickStation) window.DKT.pickStation({ op: m.op, line: m.line, st: rawSt }); }
      finally { suppressOriginFromBoard = false; }
      hideMapBoard();
      recalcAndRender(true);
    });
    $("mlbSetDest").addEventListener("click", function () {
      if (!mapBoardStation) return;
      var rawSt = mapBoardStation.boardSt || mapBoardStation.name;
      // #42: destination only — fill the destination field and recalc the train
      // route. Never jumps into walking mode.
      state.activeQuest = null;
      state.stopover = null;
      state.simDelayLine = null;
      syncQuestChips();
      state.dest = { name: rawSt, op: mapBoardStation.op, line: mapBoardStation.line };
      markRouteCustom();
      if (typeof walkState !== "undefined" && walkState && walkState.active) clearWalkingRoute();
      hideMapBoard();
      recalcAndRender(true);
    });
    $("mlbDetail").addEventListener("click", function () {
      if (!mapBoardStation) return;
      var m = mapBoardStation;
      hideMapBoard();
      openBoardingBoard(m.boardSt || m.name, m.op, m.line);
    });
    return el;
  }

  function hideMapBoard() {
    var el = $("mapLedBoard");
    var wasVisible = !!(el && !el.hidden);
    if (el) el.hidden = true;
    // T-50/T-52: re-place the attribution chip right away via a dedicated
    // event. Dispatching window "resize" also forced MapLibre canvas resize
    // + tile redraw and every other resize listener, for a chip move.
    if (wasVisible) window.dispatchEvent(new Event("dkt:attrib"));
    mapBoardStation = null;
    if (mapBoardTimer) { clearInterval(mapBoardTimer); mapBoardTimer = null; }
  }

  function updateMapBoardHeader(n) {
    if (!mapBoardStation) return;
    if (n && n.dist !== undefined && n.dist !== null) mapBoardStation.dist = n.dist;
    var t = $("mlbTitle");
    if (!t) return;
    var d = mapBoardStation.dist;
    var hName = mapBoardStation.boardSt || mapBoardStation.name;
    var parens = currentLang === "en" ? ["(", ")"] : ["（", "）"];
    t.innerHTML = '<span class="station-title-main">📍 ' + escHtml(trSt(hName)) + '</span>' +
      (mapBoardStation.line ? '<span class="station-title-sub">' + escHtml(parens[0] + trLn(mapBoardStation.line, null, mapBoardStation.op) + parens[1]) + '</span>' : '') +
      (d !== undefined && d !== null ? '<span class="station-title-sub">' + escHtml(fmtDist(d)) + '</span>' : '');
  }


  // ---------- Multi-line hub line switcher for the floating board ----------
  function stationCoordByName(name) {
    var ids = (state.graph && state.graph.byName[name]) || [];
    if (!ids.length) return null;
    var n = state.graph.nodes[ids[0]];
    return { lat: n.lat, lng: n.lng };
  }

  function hubLineOptions(name) {
    var idx = state.index || (window.DKT && window.DKT.getIndex && window.DKT.getIndex());
    if (!idx || !state.graph) return [];
    var base = stationCoordByName(name);
    var names = {};
    names[name] = true;
    if (base) {
      state.graph.nodes.forEach(function (nd) {
        if (names[nd.name]) return;
        if (hav(base.lat, base.lng, nd.lat, nd.lng) <= 200) names[nd.name] = true; // co-located transfer stations (e.g. 武蔵溝ノ口 ↔ 溝の口 ≈179m)
      });
    }
    var out = [], seen = {};
    idx.operators.forEach(function (o) {
      o.lines.forEach(function (ln) {
        ln.stations.forEach(function (st) {
          if (!names[st.n]) return;
          var k = o.id + "|" + ln.name;
          if (seen[k]) return;
          seen[k] = true;
          out.push({ op: o.id, opName: o.name, line: ln.name, color: ln.color || "#38bdf8", st: st.n, ids: st.ids || [] });
        });
      });
    });
    // Same station name first, then co-located names
    out.sort(function (a, b) { return (a.st === name ? 0 : 1) - (b.st === name ? 0 : 1); });
    return out;
  }

  function plannedLegForHub(options) {
    if (!state.routes || !state.routes.length) return null;
    var act = state.routes[state.activeIdx] || state.routes[0];
    var legs = (act && act.railLegs) || [];
    for (var i = 0; i < legs.length; i++) {
      for (var j = 0; j < options.length; j++) {
        var o = options[j];
        if (legs[i].fromName === o.st && legs[i].op === o.op && legs[i].line === o.line) return o;
      }
    }
    // Fallback: leg departing from the station on a matching line name
    for (var a = 0; a < legs.length; a++) {
      for (var b = 0; b < options.length; b++) {
        if (legs[a].fromName === options[b].st && legs[a].line === options[b].line) return options[b];
      }
    }
    return null;
  }

  function renderMapBoardLines() {
    var m = mapBoardStation;
    var strip = $("mlbLines");
    if (!m || !strip) return;
    var opts = m.options || [];
    if (opts.length < 2) { strip.hidden = true; strip.innerHTML = ""; return; }
    strip.hidden = false;
    strip.innerHTML = "";
    opts.forEach(function (o, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "mlb-line-pill" + (i === m.lineIdx ? " on" : "");
      b.style.setProperty("--lc", o.color);
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", i === m.lineIdx ? "true" : "false");
      b.setAttribute("data-line", o.line);
      var planned = m.plannedKey && m.plannedKey === (o.op + "|" + o.line);
      b.innerHTML = '<span class="mlp-sw" aria-hidden="true"></span><span>' + escHtml(trLn(o.line, null, o.op)) + '</span>' +
        (o.st !== m.name ? '<span class="mlp-st">' + escHtml(trSt(o.st)) + '</span>' : '') +
        (planned ? '<span class="mlp-plan" title="利用路線">★</span>' : '');
      b.addEventListener("click", function (ev) {
        ev.stopPropagation();
        if (!mapBoardStation || mapBoardStation.lineIdx === i) return;
        mapBoardStation.lineIdx = i;
        mapBoardStation.op = o.op;
        mapBoardStation.line = o.line;
        mapBoardStation.boardSt = o.st;
        renderMapBoardLines();
        updateMapBoardHeader();
        renderMapBoardBody();
      });
      strip.appendChild(b);
    });
    var on = strip.querySelector(".mlb-line-pill.on");
    if (on && on.scrollIntoView) on.scrollIntoView({ inline: "nearest", block: "nearest" });
  }

  function closeLayerListDrawer() {
    if (lfDrawer && !lfDrawer.hidden) lfDrawer.hidden = true;
  }

  function showMapBoard(n, auto) {
    if (!n || !n.name) return;
    if (!auto) closeLayerListDrawer(); // T-74: tapping a station collapses the nearby list
    var e = resolveBoardEntry(n.name, n.op, n.line) || { op: n.op, line: n.line, st: n.name };
    ensureMapBoard();
    var options = hubLineOptions(n.name);
    var planned = plannedLegForHub(options);
    var lineIdx = 0;
    if (planned) lineIdx = options.indexOf(planned);
    else {
      for (var oi = 0; oi < options.length; oi++) {
        if (options[oi].op === e.op && options[oi].line === e.line && options[oi].st === n.name) { lineIdx = oi; break; }
      }
    }
    var chosen = options[lineIdx] || { op: e.op, line: e.line, st: n.name };
    mapBoardStation = { key: approachKey({ name: n.name, op: n.op, line: n.line }), name: n.name, op: chosen.op, line: chosen.line, boardSt: chosen.st,
      options: options, lineIdx: lineIdx, plannedKey: planned ? planned.op + "|" + planned.line : null, dist: n.dist, auto: !!auto };
    if (!auto) dismissedAutoBoardStationKey = null;
    syncHudBottomHeight();
    $("mapLedBoard").hidden = false;
    // T-50/T-52: board bottom is anchored to --hud-bottom-h (refreshed above);
    // lift the attribution chip above the board at once via dkt:attrib —
    // a synthetic window "resize" would also resize/redraw the MapLibre canvas.
    window.dispatchEvent(new Event("dkt:attrib"));
    updateMapBoardHeader(n);
    renderMapBoardLines();
    renderMapBoardBody();
    if (mapBoardTimer) clearInterval(mapBoardTimer);
    mapBoardTimer = setInterval(renderMapBoardBody, 15000);
  }

  function jstParts() {
    var d = new Date(Date.now() + 9 * 3600000);
    return { dow: d.getUTCDay(), mon: d.getUTCMonth(), day: d.getUTCDate(), mins: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  function calKeysFor(c) {
    if (c === "Weekday") return ["Weekday"];
    if (c === "Saturday") return ["SaturdayHoliday", "Saturday"];
    return ["SaturdayHoliday", "Holiday"];
  }

  // T-59: per-train delay (minutes) from app.js live data, same rules as
  // the big board: stale (>20min) live data ignored, far next-day rows 0.
  function mlbDelayOf(r, nowMins) {
    if (r.next && r.m - nowMins > 180) return 0;
    var live = window.DKT && window.DKT.getLive && window.DKT.getLive();
    if (!live || !live.at || live.err || Date.now() - live.at > 20 * 60000) return 0;
    if (live.delayAt !== undefined && (!live.delayAt || Date.now() - live.delayAt > 20 * 60000)) return 0;
    var v = rail.delay(live.delays || {}, r);
    return v ? Math.floor(v / 60000) : 0;
  }

  // #49: service information for the mini board's line (same live source and
  // staleness rule as the delay minutes).
  function mlbFreshLive() {
    var live = window.DKT && window.DKT.getLive && window.DKT.getLive();
    if (!live || !live.at || live.err || Date.now() - live.at > 20 * 60000 || !live.info || !live.info.length) return null;
    return live;
  }
  function mlbLineInfos(m) {
    var live = combinedServiceLive();
    if (!live) return [];
    var idx = railIndex();
    var rws = [];
    if (idx) idx.operators.forEach(function (o) {
      if (o.id !== m.op) return;
      o.lines.forEach(function (ln) { if (ln.name === m.line) rws = ln.rws || []; });
    });
    if (!rws.length) return [];
    return rail.expand(live.info, idx, false).filter(function (x) {
      return x && rail.has(rws, x.railway) && rail.tier(x) !== "normal";
    });
  }
  // Per-train status when there is no per-train delay in minutes.
  // Full suspensions cancel the train; section suspensions affect only that section.
  function mlbIsSuspendedInfo(x) {
    return rail.suspended(x);
  }
  function mlbSectionAffects(x, r, m) {
    if (!m) return true;
    var all = trainSuspLines(railIndex());
    var line = all.lines[rail.railway(x.railway)];
    if (!line) return true;
    var result = trainSuspForInfo(line, x, all);
    if (result.all) return true;
    var current = line.names[trainSuspName(m.boardSt || m.name)];
    var dest = line.names[trainSuspName(r && r.dest)];
    if (current === undefined) return false;
    return result.ranges.some(function (q) {
      if (current > q.lo && current < q.hi) return true;
      if (dest === undefined || dest === current) return false;
      return Math.max(current, dest) > q.lo && Math.min(current, dest) < q.hi;
    });
  }
  function mlbServiceStatus(r, infos, m) {
    if (!infos || !infos.length) return null;
    var delay = false, info = false;
    for (var i = 0; i < infos.length; i++) {
      var x = infos[i];
      var tier = rail.tier(x);
      if (tier === "normal") continue;
      var all = rail.loc(x.status) + " " + rail.loc(x.text);
      if (tier === "full") return { kind: "cancel", text: t("mlbCanceled") };
      if (tier === "section") {
        if (mlbSectionAffects(x, r, m || mapBoardStation)) return { kind: "cancel", text: t("mlbCanceled") };
        info = true;
        continue;
      }
      if (/遅延|遅れ/.test(all)) delay = true; else info = true;
    }
    if (delay) return { kind: "delay", text: t("mlbDelayed") };
    if (info) return { kind: "info", text: t("mlbInfo") };
    return null;
  }

  function upcomingFromFiles(files) {
    var jp = jstParts();
    var today = (jp.dow === 0 || jp.dow === 6 || (jp.mon === 11 && jp.day >= 30) || (jp.mon === 0 && jp.day <= 3)) ? (jp.dow === 6 ? "Saturday" : "Holiday") : "Weekday";
    var groups = {}, order = [];
    files.forEach(function (file) {
      if (!file || !file.s || !file.c) return;
      var S = file.s;
      [[today, 0, false], [null, 1440, true]].forEach(function (spec) {
        var keys;
        if (spec[2]) {
          var t2 = new Date(Date.now() + 9 * 3600000 + 86400000);
          var dw = t2.getUTCDay();
          keys = calKeysFor((dw === 0 || dw === 6) ? (dw === 6 ? "Saturday" : "Holiday") : "Weekday");
        } else keys = calKeysFor(today);
        keys.forEach(function (k) {
          (file.c[k] || []).forEach(function (r) {
            var dir = S[r[5]];
            if (!groups[dir]) { groups[dir] = []; order.push(dir); }
            groups[dir].push({ m: r[0] + spec[1], type: S[r[1]], name: S[r[2]], dest: String(S[r[3]] || "").replace(/[〈(（][^〉)）]*[〉)）]/g, ""), t: S[r[6]], pt: S[r[7]], next: spec[2] });
          });
        });
      });
    });
    var DIR_ORDER = ["Inbound", "Outbound", "OuterLoop", "InnerLoop", "Northbound", "Southbound", "Eastbound", "Westbound"];
    order.sort(function (a, b) { var ia = DIR_ORDER.indexOf(a), ib = DIR_ORDER.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    return order.map(function (dir) {
      // T-59: keep/sort by delay-adjusted time so a delayed train does not
      // vanish at its scheduled minute and ordering matches displayed times.
      var rows = groups[dir].filter(function (r) { return r.m + mlbDelayOf(r, jp.mins) >= jp.mins; })
        .sort(function (a, b) { return (a.m + mlbDelayOf(a, jp.mins)) - (b.m + mlbDelayOf(b, jp.mins)); });
      var seen = {}, uniq = [];
      rows.forEach(function (r) { var k = r.m + "|" + r.dest; if (!seen[k]) { seen[k] = 1; uniq.push(r); } });
      return { dir: dir, rows: uniq.slice(0, 2) };
    });
  }

  function fmtHM(m) {
    var x = m % 1440, h = Math.floor(x / 60), mm = x % 60;
    return (m >= 1440 ? t("nextDayPrefix") : "") + (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm;
  }

  function renderMapBoardBody() {
    var m = mapBoardStation;
    if (!m) return;
    var idx = state.index || (window.DKT && window.DKT.getIndex && window.DKT.getIndex());
    var ids = [];
    if (idx) idx.operators.forEach(function (o) {
      if (o.id !== m.op) return;
      o.lines.forEach(function (ln) {
        if (ln.name !== m.line) return;
        ln.stations.forEach(function (st) { if (st.n === (m.boardSt || m.name)) ids = st.ids || []; });
      });
    });
    var body = $("mlbBody");
    if (!ids.length) { body.innerHTML = '<div class="mlb-empty">' + escHtml(t("mlbNoData")) + '</div>'; return; }
    Promise.all(ids.map(function (id) {
      if (!stFileCache[id]) stFileCache[id] = fetch("data/st/" + id + ".json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(function (e) { delete stFileCache[id]; throw e; });
      return stFileCache[id];
    })).then(function (files) {
      if (mapBoardStation !== m) return;
      var dirs = upcomingFromFiles(files);
      if (!dirs.length) { body.innerHTML = '<div class="mlb-empty">' + escHtml(t("mlbNoData")) + '</div>'; return; }
      body.innerHTML = dirs.map(function (g) {
        var counts = {};
        g.rows.forEach(function (r) { counts[r.dest] = (counts[r.dest] || 0) + 1; });
        var head = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; })[0] || g.dir;
        var nowMins = jstParts().mins;
        var lineInfos = mlbLineInfos(m);
        var typeUnits = function (s) {
          var n = 0;
          Array.from(String(s || "")).forEach(function (ch) { n += ch.charCodeAt(0) <= 255 ? 0.85 : 1; });
          return n;
        };
        var maxType = 2;
        g.rows.forEach(function (r) {
          var u = typeUnits(trTy(r.name || r.type || ""));
          if (u <= 6.5 && u > maxType) maxType = u;
        });
        var typeW = Math.ceil(maxType * 12.5 + 2);
        var rows = g.rows.length ? g.rows.map(function (r, i) {
          // Option B: separate, fixed departure-time and status columns.
          // Delayed trains show the delay-adjusted expected time (same as the big board).
          var dm = mlbDelayOf(r, nowMins);
          var st = dm >= 1 ? { kind: "delay", text: t("mlbDelayMin", { m: dm }) } : mlbServiceStatus(r, lineInfos, m);
          var kind = st ? st.kind : "";
          var shownM = kind === "delay" && dm >= 1 ? r.m + dm : r.m;
          var timeHtml = (shownM >= 1440 ? '<small class="mlb-nextday">' + escHtml(String(t("nextDayPrefix")).trim()) + '</small>' : '') +
            '<span class="mlb-clock">' + escHtml(fmtHM(shownM % 1440)) + '</span>';
          var timeCls = "mlb-time" + (kind === "delay" ? " is-delay" : kind === "cancel" ? " is-cancel" : kind === "info" ? " is-info" : "");
          var typeText = trTy(r.name || r.type || "");
          var longType = typeUnits(typeText) > 6.5;
          return '<div class="mlb-row' + (kind ? " has-status st-" + kind : "") + (longType ? " long-type" : "") + '"><span class="mlb-meta"><span class="mlb-seq">' + escHtml(i === 0 ? t("mlbFirst") : t("mlbSecond")) + '</span><span class="mlb-type">' + escHtml(typeText) +
            '</span></span><span class="mlb-dest' + (kind === "cancel" ? " is-cancel" : "") + '">' + escHtml(trDest(r.dest)) + '</span>' +
            '<span class="' + timeCls + '">' + timeHtml + '</span>' +
            '<span class="mlb-status-cell">' +
            (st ? '<span class="mlb-stat is-' + kind + '">' + escHtml(st.text) + '</span>' : '<span class="mlb-dash">—</span>') +
            '</span></div>';
        }).join("") : '<div class="mlb-empty">' + escHtml(t("mlbEnded")) + '</div>';
        var dirTitle = trDir(head);
        if (dirTitle === head && !/(方面|ゆき|bound|方向|방면)$/.test(head)) dirTitle = trSt(head) + t("mlbDirSuffix");
        var colLabels = ({
          ja: ["行き先", "発車時刻", "運行状況"],
          en: ["Destination", "Departs", "Status"],
          "zh-TW": ["目的地", "發車時間", "運行狀況"],
          "zh-CN": ["目的地", "发车时间", "运行状况"],
          ko: ["행선지", "출발 시각", "운행 상황"]
        })[currentLang] || ["行き先", "発車時刻", "運行状況"];
        var colHead = g.rows.length ? '<div class="mlb-cols"><span class="mlb-col-dest">' + escHtml(colLabels[0]) + '</span><span class="mlb-col-time">' + escHtml(colLabels[1]) + '</span><span class="mlb-col-status">' + escHtml(colLabels[2]) + '</span></div>' : '';
        return '<div class="mlb-dir" style="--mlb-type-w:' + typeW + 'px"><div class="mlb-dirhead">' + escHtml(dirTitle) + '</div>' + colHead + rows + '</div>';
      }).join("");
      // Measure translated train types in the actual font so desktop columns
      // never let a type run into the destination.
      Array.prototype.forEach.call(body.querySelectorAll(".mlb-dir"), function (dir) {
        var max = 25;
        Array.prototype.forEach.call(dir.querySelectorAll(".mlb-row"), function (row) {
          var type = row.querySelector(".mlb-type");
          var cs = getComputedStyle(type);
          var canvas = document.createElement("canvas");
          var ctx = canvas.getContext("2d");
          if (!ctx) return;
          ctx.font = "700 12.5px " + cs.fontFamily;
          var spacing = parseFloat(cs.letterSpacing) || 0;
          var width = Math.ceil(ctx.measureText(type.textContent).width + spacing * Array.from(type.textContent).length + 3);
          var long = width > 84;
          row.classList.toggle("long-type", long);
          if (!long && width > max) max = width;
        });
        dir.style.setProperty("--mlb-type-w", max + "px");
      });
    }).catch(function () {
      if (mapBoardStation === m) body.innerHTML = '<div class="mlb-empty">' + escHtml(t("mlbLoadErr")) + '</div>';
    });
  }

  // ---------- GPS approach → floating on-map LED board (within 80m) ----------
  var dismissedAutoBoardStationKey = null;
  var autoBoardStationKey = null;

  function approachKey(n) { return n.name + "|" + (n.op || "") + "|" + (n.line || ""); }

  function showApproachIndicator(n) {
    var el = $("gpsApproachNote");
    if (!el) {
      el = document.createElement("div");
      el.id = "gpsApproachNote";
      el.className = "gps-approach-note";
      var tb = document.querySelector("#paneBoard .titlebar");
      if (tb) tb.parentNode.insertBefore(el, tb);
    }
    el.hidden = !n;
    if (n) el.textContent = t("approachNote", { st: trSt(n.name), d: fmtDist(n.dist) });
  }

  function maybeAutoShowApproachBoard() {
    if (typeof walkState !== "undefined" && walkState && walkState.active) return; // T-74: GPS auto-start must not reopen board over walk card
    if (!gps.on || !gps.pos || !gps.nearest) return;
    var n = gps.nearest;
    var key = approachKey(n);
    // Reset the dismissal once the user is > 120m from the dismissed station (or nears a different station within 80m)
    if (dismissedAutoBoardStationKey && dismissedAutoBoardStationKey !== key) {
      var dn = dismissedAutoBoardStationKey.split("|")[0];
      var dd = Infinity;
      (state.graph.byName[dn] || []).forEach(function (ni) {
        var nd = state.graph.nodes[ni];
        dd = Math.min(dd, hav(gps.pos.lat, gps.pos.lng, nd.lat, nd.lng));
      });
      if (dd > 120 || n.dist <= 80) dismissedAutoBoardStationKey = null;
    } else if (dismissedAutoBoardStationKey === key) {
      if (n.dist > 120) dismissedAutoBoardStationKey = null;
    }
    if (n.dist > 80) {
      // Left the station: hide the GPS-triggered floating board
      if (mapBoardStation && mapBoardStation.auto) hideMapBoard();
      return;
    }
    if (dismissedAutoBoardStationKey === key) return;
    if (mapBoardStation && mapBoardStation.key === key) { updateMapBoardHeader(n); return; }
    showMapBoard(n, true);
  }

  function noteBoardClosedByUser() {
    if (!$("drawer").hidden && gps.on && gps.nearest && gps.nearest.dist <= 80 && $("tabBoard") && $("tabBoard").classList.contains("on")) {
      dismissedAutoBoardStationKey = approachKey(gps.nearest);
    }
    autoBoardStationKey = null;
    showApproachIndicator(null);
  }

  // ---------- Location permission help ----------
  var GPS_HELP_TEXT = {
    ja: {
      title: "位置情報を有効にする",
      desc: "このサイトでは位置情報の使用がブロックされています。",
      ios: [
        "アドレスバー左側のアイコンをタップし、「ウェブサイトの設定」を開きます。",
        "「位置情報」を「確認」または「許可」に変更します。",
        "下の「再試行」をタップするか、ページを再読み込みします。"
      ],
      chrome: [
        "アドレスバー左側の設定アイコンをクリックします。",
        "「サイトの設定」を開き、「位置情報」を「許可」にします。",
        "ページを再読み込みして、◎をタップします。"
      ],
      retry: "再試行", close: "閉じる"
    },
    en: {
      title: "Enable location access",
      desc: "Location access is blocked for this website.",
      ios: [
        "Tap the icon on the left of the address bar, then open Website Settings.",
        "Change Location to \"Ask\" or \"Allow\".",
        "Tap Retry below, or reload the page."
      ],
      chrome: [
        "Click the settings icon on the left of the address bar.",
        "Open Site settings and set Location to \"Allow\".",
        "Reload the page and tap ◎."
      ],
      retry: "Retry", close: "Close"
    },
    "zh-TW": {
      title: "開啟定位功能",
      desc: "此網站的定位權限已被封鎖。",
      ios: [
        "點一下網址列左側的圖示，然後開啟「網站設定」。",
        "將「位置」改為「詢問」或「允許」。",
        "點一下下方的「重試」，或重新載入頁面。"
      ],
      chrome: [
        "點選網址列左側的設定圖示。",
        "開啟「網站設定」，將「位置」設為「允許」。",
        "重新載入頁面，然後點選 ◎。"
      ],
      retry: "重試", close: "關閉"
    },
    "zh-CN": {
      title: "开启定位功能",
      desc: "此网站的定位权限已被阻止。",
      ios: [
        "点击地址栏左侧的图标，然后打开“网站设置”。",
        "将“位置”改为“询问”或“允许”。",
        "点击下方的“重试”，或重新加载页面。"
      ],
      chrome: [
        "点击地址栏左侧的设置图标。",
        "打开“网站设置”，将“位置”设为“允许”。",
        "重新加载页面，然后点击 ◎。"
      ],
      retry: "重试", close: "关闭"
    },
    ko: {
      title: "위치 기능 켜기",
      desc: "이 사이트의 위치 권한이 차단되어 있습니다.",
      ios: [
        "주소 표시줄 왼쪽의 아이콘을 탭한 다음 「웹사이트 설정」을 엽니다.",
        "「위치」를 「확인」 또는 「허용」으로 변경합니다.",
        "아래의 「다시 시도」를 탭하거나 페이지를 새로고침합니다."
      ],
      chrome: [
        "주소 표시줄 왼쪽의 설정 아이콘을 클릭합니다.",
        "「사이트 설정」을 열고 「위치」를 「허용」으로 설정합니다.",
        "페이지를 새로고침한 다음 ◎를 탭합니다."
      ],
      retry: "다시 시도", close: "닫기"
    }
  };
  var gpsPermissionPending = false;
  var gpsPermissionSeq = 0;
  var gpsPendingFollow = true;
  var gpsHelpReturnFocus = null;

  function renderGpsHelpCard() {
    var card = $("gpsHelpCard");
    if (!card) return;
    var lang = GPS_HELP_TEXT[currentLang] ? currentLang : "ja";
    var L = GPS_HELP_TEXT[lang];
    var ua = navigator.userAgent || "";
    var ios = /iPhone|iPad|iPod/i.test(ua) ||
      (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
    card.lang = lang;
    card.setAttribute("data-platform", ios ? "ios" : "chrome");
    $("gpsHelpTitle").textContent = L.title;
    $("gpsHelpDesc").textContent = L.desc;
    var list = $("gpsHelpSteps");
    list.textContent = "";
    (ios ? L.ios : L.chrome).forEach(function (step) {
      var li = document.createElement("li");
      step.split(/(「[^」]+」|“[^”]+”)/).forEach(function (part) {
        if (!part) return;
        if (/^(「[^」]+」|“[^”]+”)$/.test(part)) {
          var label = document.createElement("span");
          label.className = "gps-help-label";
          label.textContent = part;
          li.appendChild(label);
        } else {
          li.appendChild(document.createTextNode(part));
        }
      });
      list.appendChild(li);
    });
    $("gpsHelpRetry").textContent = L.retry;
    ["gpsHelpClose", "gpsHelpGrab"].forEach(function (id) {
      $(id).setAttribute("aria-label", L.close);
      $(id).setAttribute("title", L.close);
    });
  }

  function closeGpsHelpCard() {
    var overlay = $("gpsHelpOverlay");
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    $("gpsHelpCard").hidden = true;
    var prev = gpsHelpReturnFocus;
    gpsHelpReturnFocus = null;
    if (prev && prev.isConnected && typeof prev.focus === "function") {
      try { prev.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function showGpsHelpCard() {
    var overlay = $("gpsHelpOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "gpsHelpOverlay";
      overlay.hidden = true;
      overlay.innerHTML =
        '<section id="gpsHelpCard" role="dialog" aria-modal="true" aria-labelledby="gpsHelpTitle" aria-describedby="gpsHelpDesc" tabindex="-1" hidden>' +
          '<button type="button" id="gpsHelpGrab" class="gps-help-grab"><span></span></button>' +
          '<div class="gps-help-head"><h2 id="gpsHelpTitle"></h2>' +
            '<button type="button" id="gpsHelpClose" class="gps-help-close">×</button></div>' +
          '<p id="gpsHelpDesc"></p>' +
          '<ol id="gpsHelpSteps"></ol>' +
          '<button type="button" id="gpsHelpRetry" class="gps-help-retry"></button>' +
        '</section>';
      document.body.appendChild(overlay);
      $("gpsHelpGrab").addEventListener("click", closeGpsHelpCard);
      $("gpsHelpClose").addEventListener("click", closeGpsHelpCard);
      $("gpsHelpRetry").addEventListener("click", function () {
        closeGpsHelpCard();
        startGpsTracking();
      });
      var downOutside = false;
      overlay.addEventListener("pointerdown", function (ev) { downOutside = ev.target === overlay; });
      overlay.addEventListener("click", function (ev) {
        if (ev.target === overlay && downOutside) closeGpsHelpCard();
        downOutside = false;
        ev.stopPropagation();
      });
      window.addEventListener("keydown", function (ev) {
        if (overlay.hidden) return;
        if (ev.key === "Escape") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          closeGpsHelpCard();
        } else if (ev.key === "Tab") {
          var focusable = [$("gpsHelpGrab"), $("gpsHelpClose"), $("gpsHelpRetry")];
          var idx = focusable.indexOf(document.activeElement);
          ev.preventDefault();
          var next = ev.shiftKey ? (idx <= 0 ? focusable.length - 1 : idx - 1) : (idx + 1) % focusable.length;
          focusable[next].focus({ preventScroll: true });
        }
      }, true);
    }
    renderGpsHelpCard();
    if (overlay.hidden) gpsHelpReturnFocus = document.activeElement;
    overlay.hidden = false;
    $("gpsHelpCard").hidden = false;
    try { $("gpsHelpCard").focus({ preventScroll: true }); } catch (e) {}
  }

  function cancelPendingGpsPermission() {
    if (gpsPermissionPending) {
      gpsPermissionPending = false;
      gpsPermissionSeq++;
    }
  }

  function onGpsError(err) {
    var code = err && err.code;
    var msg = code === 1 ? t("gpsDenied") : code === 3 ? t("gpsTimeout") : t("gpsErr");
    if (code === 1 || !gps.pos) {
      stopGpsTracking(true);
      gps.msg = msg;
    } else {
      gps.msg = msg;
    }
    updateGpsUi();
    if (code === 1) showGpsHelpCard();
  }

  function startGpsTracking() {
    if (!navigator.geolocation) {
      gps.msg = t("gpsUnsupported");
      updateGpsUi();
      return;
    }
    if (gpsPermissionPending) return;

    var hasPermissions = false;
    try {
      hasPermissions = !!(navigator.permissions && navigator.permissions.query);
    } catch (e) {}
    if (!hasPermissions) {
      beginGpsTracking(true);
      return;
    }

    gpsPermissionPending = true;
    gpsPendingFollow = true;
    var seq = ++gpsPermissionSeq;
    var settled = false;
    function finish(permission) {
      if (settled) return;
      settled = true;
      if (seq !== gpsPermissionSeq) return;
      gpsPermissionPending = false;
      if (permission === "denied") {
        if (gps.on || gps.watchId !== null) stopGpsTracking(true);
        gps.on = false;
        gps.follow = false;
        gps.msg = t("gpsDenied");
        updateGpsUi();
        showGpsHelpCard();
        return;
      }
      beginGpsTracking(gpsPendingFollow);
    }
    try {
      Promise.resolve(navigator.permissions.query({ name: "geolocation" })).then(
        function (res) { finish(res && res.state); },
        function () { finish(null); }
      );
    } catch (e) {
      finish(null);
    }
  }

  function beginGpsTracking(follow) {
    gps.on = true; gps.follow = follow; gps.msg = "";
    ensureGpsMapEvents();
    updateGpsUi();
    var ended = false;
    try {
      var id = navigator.geolocation.watchPosition(onGpsPosition, function (err) {
        onGpsError(err);
        if (!gps.on) ended = true;
      }, { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 });
      if (ended) {
        try { navigator.geolocation.clearWatch(id); } catch (e) {}
        gps.watchId = null;
      } else {
        gps.watchId = id;
      }
    } catch (e) {
      if (e && e.code === 1 && e.name === "GeolocationPositionError") {
        onGpsError(e);
      } else {
        gps.on = false; gps.msg = "位置情報を開始できませんでした。";
        updateGpsUi();
      }
    }
  }

  function stopGpsTracking(keepMsg) {
    cancelPendingGpsPermission();
    if (gps.watchId !== null && navigator.geolocation) {
      try { navigator.geolocation.clearWatch(gps.watchId); } catch (e) {}
    }
    gps.watchId = null; gps.on = false; gps.follow = false; gps.pos = null; gps.nearest = null;
    dismissedAutoBoardStationKey = null; autoBoardStationKey = null;
    if (!keepMsg) gps.msg = "";
    clearGpsDrawing();
    if (mapBoardStation && mapBoardStation.auto) hideMapBoard();
    updateGpsUi();
    renderRoutePanel();
  }

  function resumeGpsFollow() {
    if (!gps.on) return;
    gps.follow = true;
    if (gps.pos && state.map) {
      gps.programmatic = true;
      state.map.easeTo({ center: [gps.pos.lng, gps.pos.lat], zoom: Math.max(state.map.getZoom(), 14.5), duration: 600 });
      setTimeout(function () { gps.programmatic = false; }, 700);
    }
    updateGpsUi();
  }

  function onLocateButton() {
    // T-74: GPS and vehicle tap cards are mutually exclusive — close train/flight/bus card,
    // stop its auto-follow and clear line highlight / ARR flight dashed path.
    if (tapSel || (tapCard && !tapCard.hidden)) closeTapCard();
    if (gpsPermissionPending) stopGpsTracking();
    else if (!gps.on) startGpsTracking();
    else if (!gps.follow) resumeGpsFollow();
    else stopGpsTracking();
  }

  var gpsMapEventsBound = false;
  function ensureGpsMapEvents() {
    if (gpsMapEventsBound || !state.map) return;
    gpsMapEventsBound = true;
    ["dragstart", "rotatestart", "pitchstart"].forEach(function (evName) {
      state.map.on(evName, function (e) {
        if (gps.on && gps.follow && e && e.originalEvent) { gps.follow = false; updateGpsUi(); }
      });
    });
    state.map.on("wheel", function (e) {
      if (gps.on && gps.follow && e && e.originalEvent) { gps.follow = false; updateGpsUi(); }
    });
  }

  // ---------- Boarding station → 駅看板情報 (LED departure board) ----------
  var boardSyncKey = "";
  var suppressOriginFromBoard = false;

  function resolveBoardEntry(name, op, line) {
    var idx = state.index || (window.DKT && window.DKT.getIndex && window.DKT.getIndex());
    if (!idx || !name) return null;
    function find(useOp, useLine) {
      var hit = null;
      idx.operators.forEach(function (o) {
        if (hit || (useOp && o.id !== useOp)) return;
        o.lines.forEach(function (ln) {
          if (hit || (useLine && ln.name !== useLine)) return;
          if (ln.stations.some(function (st) { return st.n === name; })) hit = { op: o.id, line: ln.name, st: name };
        });
      });
      return hit;
    }
    return find(op, line) || find(op, null) || find(null, null);
  }

  function selectBoardStation(name, op, line) {
    var e = resolveBoardEntry(name, op, line);
    if (!e || !window.DKT || !window.DKT.pickStation) return false;
    var cur = window.DKT.getSel ? window.DKT.getSel() : null;
    boardSyncKey = state.origin.name + "|" + (state.origin.op || "") + "|" + (state.origin.line || "");
    if (cur && cur.op === e.op && cur.line === e.line && cur.st === e.st) return true;
    // Viewing a transfer station's board must not change the route origin (現在地)
    suppressOriginFromBoard = true;
    try { window.DKT.pickStation(e); } finally { suppressOriginFromBoard = false; }
    return true;
  }

  function syncBoardToOrigin() {
    var key = state.origin.name + "|" + (state.origin.op || "") + "|" + (state.origin.line || "");
    if (key === boardSyncKey) return;
    boardSyncKey = key;
    selectBoardStation(state.origin.name, state.origin.op, state.origin.line);
  }

  function openBoardingBoard(name, op, line) {
    selectBoardStation(name, op, line);
    if (window.innerWidth < 900) {
      var rp = $("routePanel");
      if (rp) rp.classList.remove("open");
    }
    openDrawer("board");
    var body = document.querySelector("#drawer .drawer-body");
    if (body) body.scrollTop = 0;
  }

  // ---------- Slide-up Drawer ----------
  function openDrawer(tab) {
    $("drawerBackdrop").hidden = false;
    $("drawer").hidden = false;
    switchDrawerTab(tab || "board");
  }
  function closeDrawer() {
    noteBoardClosedByUser();
    $("drawerBackdrop").hidden = true;
    $("drawer").hidden = true;
  }
  function switchDrawerTab(tab) {
    var isBoard = tab === "board";
    var isAlt = tab === "alt";
    var isData = tab === "data";
    $("tabBoard").classList.toggle("on", isBoard);
    $("tabAlt").classList.toggle("on", isAlt);
    if ($("tabData")) $("tabData").classList.toggle("on", isData);
    $("tabBoard").setAttribute("aria-selected", isBoard ? "true" : "false");
    $("tabAlt").setAttribute("aria-selected", isAlt ? "true" : "false");
    if ($("tabData")) $("tabData").setAttribute("aria-selected", isData ? "true" : "false");
    $("paneBoard").hidden = !isBoard;
    $("paneAlt").hidden = !isAlt;
    if ($("paneData")) $("paneData").hidden = !isData;
    if (isAlt) { renderAltMobility(); if (window.DKT_LASTMILE && window.DKT_LASTMILE.onAltOpened) window.DKT_LASTMILE.onAltOpened(); }
    renderDrawerLockers();
  }
  (function watchBoardStation() {
    var el = $("stname");
    if (!el || !window.MutationObserver) return;
    new MutationObserver(function () { if ($("boardLocker")) renderDrawerLockers(); }).observe(el, { childList: true, characterData: true, subtree: true });
  })();


  // ---------- T-72 Walking mode (example layout: blue dots, red pin,
  // white origin, time label, small bottom bar; OSRM foot / OSM) ----------
  var walkState = { seq: 0, active: false, origin: null, dest: null, result: null, busStop: null, markers: [], timeEl: null, combo: null, comboMode: "pure", sheetOpen: false };
  // T-53: every ここまでいく button gets a side-by-side 📋 copy-coordinates
  // button (button only; the coordinate digits are never shown in the popup).
  function copyCoordBtnHtml(lat, lng) {
    return '<button type="button" class="copy-coord-btn" data-copy-lat="' + lat + '" data-copy-lng="' + lng +
      '" aria-label="' + escHtml(t("copyCoord")) + '">' + escHtml(t("copyCoord")) + '</button>';
  }
  function copyTextSafe(str) {
    function fallback() {
      var ok = false;
      var ta = document.createElement("textarea");
      ta.value = str;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.left = "-9999px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      try {
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, 99999);
        ok = document.execCommand("copy");
      } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext !== false) {
      return navigator.clipboard.writeText(str).then(function () { return true; }, function () { return fallback(); });
    }
    return Promise.resolve(fallback());
  }
  function flashCopied(b) {
    b.classList.add("copied");
    b.textContent = t("copyCoordDone");
    clearTimeout(b._copyTimer);
    b._copyTimer = setTimeout(function () {
      b.classList.remove("copied");
      b.textContent = t("copyCoord");
    }, 1800);
  }
  function copyCoordsFromBtn(b) {
    var lat = parseFloat(b.getAttribute("data-copy-lat"));
    var lng = parseFloat(b.getAttribute("data-copy-lng"));
    if (!isFinite(lat) || !isFinite(lng)) return;
    var str = lat.toFixed(5) + ", " + lng.toFixed(5);
    Promise.resolve(copyTextSafe(str)).then(function (ok) { if (ok !== false) flashCopied(b); });
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest(".copy-coord-btn") : null;
    if (!b) return;
    ev.stopPropagation();
    ev.preventDefault();
    copyCoordsFromBtn(b);
  }, true);
  window.DKT_COPY = {
    btnHtml: copyCoordBtnHtml,
    rowHtml: function (walkHtml, lat, lng) {
      return '<div class="pop-act-row">' + walkHtml + copyCoordBtnHtml(lat, lng) + '</div>';
    }
  };

  function walkBtnHtml(lat, lng, name) {
    return '<div class="pop-act-row"><button type="button" class="walk-btn" data-walk-lat="' + lat + '" data-walk-lng="' + lng +
      '" data-walk-name="' + escHtml(name || "") + '">' + escHtml(t("walkBtn")) + '</button>' +
      copyCoordBtnHtml(lat, lng) + '</div>';
  }
  function setSpotWalkBtn(lat, lng, name, nameFn) {
    var b = $("spotWalkBtn");
    if (!b) return;
    b.textContent = t("walkBtn");
    b.onclick = function () { showWalkingRoute(lat, lng, name, nameFn); };
    var cb = $("spotCopyBtn");
    if (cb) {
      cb.setAttribute("data-copy-lat", lat);
      cb.setAttribute("data-copy-lng", lng);
      if (!cb.classList.contains("copied")) cb.textContent = t("copyCoord");
      cb.setAttribute("aria-label", t("copyCoord"));
    }
  }
  // T-64: keep --walk-card-clear = distance from the viewport bottom to the
  // top of the walking card, so the mini station board stacks above it.
  function syncWalkCardClear() {
    var el = $("walkCard");
    var px = 0;
    if (el && !el.hidden && walkState.active) {
      var r = el.getBoundingClientRect();
      if (r.height > 0) px = Math.max(0, Math.round(window.innerHeight - r.top));
    }
    document.documentElement.style.setProperty("--walk-card-clear", px + "px");
  }
  function ensureWalkCard() {
    var el = $("walkCard");
    if (el) return el;
    el = document.createElement("section");
    el.id = "walkCard"; el.className = "walk-card"; el.hidden = true;
    if (window.ResizeObserver) { try { new ResizeObserver(function () { syncWalkCardClear(); }).observe(el); } catch (e) {} }
    el.setAttribute("role", "status");
    ($("appShell") || document.body).appendChild(el);
    return el;
  }
  function walkDestName() {
    if (!walkState.dest) return "";
    return (walkState.dest.nameFn ? walkState.dest.nameFn() : walkState.dest.name) || "";
  }
  function walkOriginName() {
    if (!walkState.origin) return "";
    return walkState.origin.gps ? t("walkCurrent") : trSt(walkState.origin.station || "");
  }
  function syncWalkOdLabels() {
    if ($("originLabel")) $("originLabel").textContent = walkOriginName();
    if ($("destLabel")) $("destLabel").textContent = walkDestName();
  }
  function clearTrainRouteDisplay() {
    var map = state.map;
    if (map) {
      ["routes-src", "route-nodes-src"].forEach(function (id) {
        var src = map.getSource(id);
        if (src) src.setData({ type: "FeatureCollection", features: [] });
      });
    }
    (state.beaconMarkers || []).forEach(function (m) { m.remove(); });
    state.beaconMarkers = [];
    (state.calloutMarkers || []).forEach(function (m) { m.remove(); });
    state.calloutMarkers = [];
  }
  function closeAllMapPopups() {
    // T-73 (problem 24): every popup closes when walking starts, not just
    // the station board (store/toilet/bus popups stayed open before).
    [typeof conv !== "undefined" && conv, typeof toilets !== "undefined" && toilets,
     typeof airportBus !== "undefined" && airportBus].forEach(function (o) {
      if (o && o.popup) { try { o.popup.remove(); } catch (e) {} o.popup = null; }
    });
    document.querySelectorAll(".maplibregl-popup").forEach(function (el) { el.remove(); });
  }
  function enterWalkMode() {
    walkState.active = true;
    closeAllMapPopups();
    document.body.classList.add("walk-mode");
    clearTrainRouteDisplay();
    if ($("routePanel")) $("routePanel").classList.remove("open");
    if ($("spotCard")) $("spotCard").hidden = true;
    if ($("drawer")) $("drawer").hidden = true;
    if ($("drawerBackdrop")) $("drawerBackdrop").hidden = true;
    if ($("mapLedBoard")) $("mapLedBoard").hidden = true;
    syncWalkOdLabels();
    setTimeout(syncHudBottomHeight, 0);
  }
  function clearWalkingRoute() {
    var wasActive = walkState.active;
    walkState.seq++;
    walkState.active = false;
    walkState.origin = null; walkState.dest = null; walkState.result = null; walkState.busStop = null; walkState.combo = null; walkState.comboMode = "pure"; walkState.busLeg = null; walkState.sheetOpen = false;
    walkState.markers.forEach(function (m) { m.remove(); });
    walkState.markers = []; walkState.timeEl = null;
    document.body.classList.remove("walk-mode");
    var el = $("walkCard"); if (el) { el.hidden = true; el.classList.remove("is-expanded"); }
    syncWalkCardClear();
    var map = state.map;
    if (map && map.getSource("walk-src")) {
      map.getSource("walk-src").setData({ type: "FeatureCollection", features: [] });
    }
    setTimeout(syncHudBottomHeight, 0);
    if (wasActive && state.graph) recalcAndRender(false);
  }
  function walkOrigin() {
    if (gps.on && gps.pos) return { lat: gps.pos.lat, lng: gps.pos.lng, gps: true };
    var c = stationCoordByName(state.origin && state.origin.name);
    if (c) return { lat: c.lat, lng: c.lng, gps: false, station: state.origin.name };
    return null;
  }
  function setupWalkLayers() {
    var map = state.map;
    if (!map) return;
    if (!map.getSource("walk-src")) map.addSource("walk-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    if (!map.getLayer("walk-line-casing")) {
      map.addLayer({ id: "walk-line-casing", type: "line", source: "walk-src", filter: ["all", ["==", ["get", "kind"], "line"], ["!=", ["get", "est"], 1]],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#ffffff", "line-width": 8.5, "line-opacity": 0.75 } });
    }
    if (!map.getLayer("walk-line")) {
      // Blue dots: zero-length dash + round caps, like the example.
      map.addLayer({ id: "walk-line-est", type: "line", source: "walk-src",
        filter: ["all", ["==", ["get", "kind"], "line"], ["==", ["get", "est"], 1]],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#94a3b8", "line-width": 3.5, "line-opacity": 0.85, "line-dasharray": [1.6, 1.6] } });
      map.addLayer({ id: "walk-line", type: "line", source: "walk-src",
        filter: ["all", ["==", ["get", "kind"], "line"], ["!=", ["get", "est"], 1]],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": "#2563eb", "line-width": 7,
          "line-opacity": ["case", ["==", ["get", "est"], 1], 0.75, 1],
          "line-dasharray": [0, 1.7] } });
    }
    if (!map.getLayer("walk-points")) {
      map.addLayer({ id: "walk-points", type: "circle", source: "walk-src", filter: ["==", ["get", "kind"], "point"],
        paint: { "circle-radius": ["get", "r"], "circle-color": ["get", "color"],
          "circle-stroke-width": 2.5, "circle-stroke-color": ["get", "stroke"] } });
    }
    if (!map.getLayer("walk-transit-line")) {
      map.addLayer({ id: "walk-transit-line", type: "line", source: "walk-src", filter: ["==", ["get", "kind"], "rail"],
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": ["get", "color"], "line-width": 6, "line-opacity": 0.95 } });
    }
    ["walk-line-casing", "walk-line-est", "walk-line", "walk-transit-line", "walk-points"].forEach(function (id) {
      if (map.getLayer(id)) map.moveLayer(id);
    });
  }
  function fmtWalkDist(m) {
    if (m >= 1000) return t("walkUnitKm", { km: (m / 1000).toFixed(1) });
    return t("walkUnitM", { m: Math.max(10, Math.round(m / 10) * 10) });
  }
  function walkMinutes(dist) { return Math.max(1, Math.round(dist / 70)); }
  function fmtClock(ts) {
    var d = new Date(ts);
    return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  }
  function renderWalkBar() {
    // T-55: never re-show a card the user already closed (stale async redraw).
    if (!walkState.active) return;
    var el = ensureWalkCard();
    var res = walkState.result;
    var names = walkOriginName() + " → " + walkDestName();
    var html;
    if (!res) {
      el.classList.remove("walk-sheet", "is-expanded");
      html = '<div class="walk-main">' + escHtml(t("walkLoading")) + '</div>' +
        '<div class="walk-sub">' + escHtml(names) + '</div>' +
        '<button type="button" class="walk-close" aria-label="' + escHtml(({ja:"閉じる",en:"Close","zh-TW":"關閉","zh-CN":"关闭",ko:"닫기"}[currentLang]||"閉じる")) + '"' + '>×</button>';
    } else {
      // T-54: thin default summary bar + expandable scrollable detail drawer.
      var sub = names + " · " + t("walkArrive", { time: fmtClock(res.arriveAt) });
      if (res.est) sub += " · " + t("walkEst");
      var open = !!walkState.sheetOpen;
      el.classList.add("walk-sheet");
      el.classList.toggle("is-expanded", open);
      var parts = walkComboParts();
      html = '<div class="walk-grab" aria-hidden="true"></div>' +
        '<div class="walk-head">' +
          '<div class="walk-head-txt">' +
            '<div class="walk-main">' + escHtml(t("walkBar", { n: res.minutes, d: fmtWalkDist(res.dist) })) + '</div>' +
            '<div class="walk-sub">' + escHtml(sub) + '</div>' +
          '</div>' +
          '<button type="button" class="walk-sheet-toggle" aria-expanded="' + (open ? "true" : "false") + '">' +
            escHtml(open ? t("walkSheetCollapse") : t("walkSheetDetails")) + '</button>' +
          '<button type="button" class="walk-close" aria-label="' + escHtml(({ja:"閉じる",en:"Close","zh-TW":"關閉","zh-CN":"关闭",ko:"닫기"}[currentLang]||"閉じる")) + '"' + '>×</button>' +
        '</div>' +
        parts.pills +
        '<div class="walk-brief"><span class="walk-brief-txt">' + escHtml(walkBriefText()) + '</span>' +
          '<span class="walk-brief-bus"' + (walkState.busStop ? "" : " hidden") + '>🚌 ' + escHtml(t("walkSheetBusNear")) + '</span></div>' +
        '<div class="walk-detail-body">' +
          (res.est ? '<div class="walk-note">⚠ ' + escHtml(t("walkEst")) +
            ' <button type="button" class="walk-bus-btn walk-retry-btn">' + escHtml(t("walkRetry")) + '</button></div>' : '') +
          (!walkState.origin.gps ? '<div class="walk-note">' + escHtml(t("walkNoGps")) + '</div>' : '') +
          parts.detail +
          '<div class="walk-bus" hidden></div>' +
          '<div class="walk-src">' + escHtml(t("walkSrc")) + '</div>' +
        '</div>';
    }
    var keepScroll = 0;
    var oldBody = el.querySelector(".walk-detail-body");
    if (oldBody) keepScroll = oldBody.scrollTop;
    var oldPills = el.querySelector(".walk-combo-btns");
    var keepX = oldPills ? oldPills.scrollLeft : 0;
    el.innerHTML = html;
    el.hidden = false;
    el.querySelector(".walk-close").addEventListener("click", clearWalkingRoute);
    var tg = el.querySelector(".walk-sheet-toggle");
    if (tg) tg.addEventListener("click", function (ev) { ev.stopPropagation(); setWalkSheet(!walkState.sheetOpen); });
    var head = el.querySelector(".walk-head");
    if (head) head.addEventListener("click", function (ev) {
      if (ev.target.closest && ev.target.closest("button")) return;
      setWalkSheet(!walkState.sheetOpen);
    });
    var grab = el.querySelector(".walk-grab");
    if (grab) grab.addEventListener("click", function () { setWalkSheet(!walkState.sheetOpen); });
    var body = el.querySelector(".walk-detail-body");
    if (body && keepScroll) body.scrollTop = keepScroll;
    var pills = el.querySelector(".walk-combo-btns");
    if (pills && keepX) pills.scrollLeft = keepX;
    var retryBtn = el.querySelector(".walk-retry-btn");
    if (retryBtn) retryBtn.addEventListener("click", function () {
      if (walkState.dest) beginWalkingRoute(walkState.dest.lat, walkState.dest.lng, walkState.dest.name, walkState.dest.nameFn);
    });
    el.querySelectorAll(".walk-combo-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        walkState.comboMode = b.getAttribute("data-combo");
        Array.prototype.forEach.call(document.querySelectorAll(".mode-tab[data-mode]"), function (tb) {
          tb.classList.toggle("on", tb.getAttribute("data-mode") === walkState.comboMode);
        });
        drawWalkCombo(); renderWalkBar();
      });
    });
    el.querySelectorAll(".walk-board-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        openBoardingBoard(b.getAttribute("data-board-st"), b.getAttribute("data-board-op"), b.getAttribute("data-board-line"));
      });
    });
    if (walkState.timeEl && res && !walkState.combo) walkState.timeEl.textContent = t("walkMinLabel", { n: res.minutes });
    if (res && walkState.busStop) fillWalkBusHint();
    syncWalkCardClear();
  }
  function setWalkSheet(open) {
    walkState.sheetOpen = !!open;
    var el = $("walkCard");
    if (!el || !el.classList.contains("walk-sheet")) return;
    el.classList.toggle("is-expanded", walkState.sheetOpen);
    var tg = el.querySelector(".walk-sheet-toggle");
    if (tg) {
      tg.textContent = walkState.sheetOpen ? t("walkSheetCollapse") : t("walkSheetDetails");
      tg.setAttribute("aria-expanded", walkState.sheetOpen ? "true" : "false");
    }
    var body = el.querySelector(".walk-detail-body");
    if (body && walkState.sheetOpen) body.scrollTop = 0;
    syncWalkCardClear();
    setTimeout(syncWalkCardClear, 240);
  }
  // One-line summary of the currently selected option (collapsed footer).
  function walkBriefText() {
    var c = walkState.combo, res = walkState.result;
    if (!res) return "";
    if (walkState.comboMode === "bus" && walkState.busLeg) {
      var bl = walkState.busLeg;
      return "🚌 " + [walkBusOpName(bl.op), bl.route].filter(Boolean).join(" ") + " · " +
        walkBusStopName(bl.fromJa, bl.fromEn, bl.fromName) + " → " + walkBusStopName(bl.toJa, bl.toEn, bl.toName) +
        " · " + t("walkMinLabel", { n: bl.total });
    }
    var opt = c && c.opts[walkState.comboMode];
    if (!opt) return "🚶 " + t("walkPure") + " · " + t("walkMinLabel", { n: res.minutes }) + " · " + fmtWalkDist(res.dist);
    var lines = opt.route.segments.filter(function (x) { return x.type === "rail"; })
      .map(function (seg) { return trLn(seg.line, null, seg.op); });
    var xfers = Math.max(0, lines.length - 1);
    return "🚃 " + lines.join(" → ") + "（" + t("walkXfers", { n: xfers }) + "）· " + t("walkMinLabel", { n: opt.total });
  }
  // #47: bus stop names follow the active language (no English fallback in zh/ko).
  function walkBusStopName(ja, en, fallback) {
    if (!ja && !en) return fallback || "";
    if (currentLang === "ja") return ja || en || fallback || "";
    if (window.DKT_TR && window.DKT_TR.trStation && ja) {
      var tr = window.DKT_TR.trStation(ja, en || "");
      if (tr && tr !== ja && !(currentLang !== "en" && en && tr === en)) return tr;
    }
    if (currentLang === "en") return en || ja || fallback || "";
    return ja || fallback || "";
  }
  function walkBusOpName(op) {
    if (op === "toei" || op === "都営バス") return t("busOpToei");
    if (op === "kanto" || op === "関東バス") return t("busOpKanto");
    return op || "";
  }
  function fillWalkBusHint() {
    var bs = walkState.busStop;
    var el = $("walkCard"), slot = el && el.querySelector(".walk-bus");
    if (!bs || !slot) return;
    slot.innerHTML = escHtml(t("walkBusHint", { name: walkBusStopName(bs.ja, bs.en, bs.name), d: fmtDist(bs.dist) })) +
      ' <button type="button" class="walk-bus-btn">' + escHtml(t("walkBusBtn")) + '</button>';
    slot.hidden = false;
    var bb = el.querySelector(".walk-brief-bus");
    if (bb) bb.hidden = false;
    slot.querySelector(".walk-bus-btn").addEventListener("click", function () {
      if (window.DKT_LASTMILE && window.DKT_LASTMILE.setBusLayer) window.DKT_LASTMILE.setBusLayer(true);
      state.map.easeTo({ center: [bs.lng, bs.lat], zoom: Math.max(state.map.getZoom(), 15.5), duration: 600 });
    });
  }
  function walkMidCoord(coords) {
    var total = 0, segs = [];
    for (var i = 1; i < coords.length; i++) {
      var d = hav(coords[i - 1][1], coords[i - 1][0], coords[i][1], coords[i][0]);
      segs.push(d); total += d;
    }
    var half = total / 2, acc = 0;
    for (var j = 0; j < segs.length; j++) {
      if (acc + segs[j] >= half) {
        var f = segs[j] ? (half - acc) / segs[j] : 0;
        return [coords[j][0] + (coords[j + 1][0] - coords[j][0]) * f,
                coords[j][1] + (coords[j + 1][1] - coords[j][1]) * f];
      }
      acc += segs[j];
    }
    return coords[Math.floor(coords.length / 2)];
  }

  // T-73 (problems 23+25): walk >15 min -> insert transit. Feasible version:
  // walk to nearest station, rail route (existing graph, fastest/fewest/
  // lesswalk profiles), walk from arrival station. Bus combinations are not
  // searched (per-stop timetables only) - nearby-stop hint stays. Times are
  // timetable-based estimates; walk legs use straight distance x1.25.
  function computeWalkCombo(origin, destLat, destLng, pureMinutes) {
    if (!state.graph || pureMinutes <= 15) return null;
    var A = nearestStationTo(origin.lat, origin.lng);
    var B = nearestStationTo(destLat, destLng);
    if (!A || !B || A.name === B.name) return null;
    var aC = stationCoordByName(A.name), bC = stationCoordByName(B.name);
    if (!aC || !bC) return null;
    var walkA = hav(origin.lat, origin.lng, aC.lat, aC.lng) * 1.25;
    var walkB = hav(bC.lat, bC.lng, destLat, destLng) * 1.25;
    if (walkA + walkB > 4000) return null;
    var opts = {};
    ["fastest", "fewest", "lesswalk"].forEach(function (profile) {
      var r = runLegBetween(A.name, B.name, profile, null);
      if (!r || !r.railLegs.length) return;
      var total = walkMinutes(walkA) + walkMinutes(walkB) + r.estMin + 4; // +wait
      opts[profile] = { route: r, total: total, walkM: Math.round(walkA + walkB + (r.walkM || 0)) };
    });
    if (!Object.keys(opts).length) return null;
    return { A: A, B: B, aC: aC, bC: bC, walkA: walkA, walkB: walkB, opts: opts };
  }
  function drawWalkCombo() {
    var map = state.map, c = walkState.combo, res = walkState.result;
    if (!map || !c || !res) return;
    var opt = c.opts[walkState.comboMode];
    var feats = [];
    if (walkState.comboMode === "bus" && walkState.busLeg) {
      var bl2 = walkState.busLeg, oo = walkState.origin, dd = walkState.dest;
      feats.push({ type: "Feature", properties: { kind: "line", est: 1 }, geometry: { type: "LineString", coordinates: [[oo.lng, oo.lat], [bl2.fromLng, bl2.fromLat]] } });
      feats.push({ type: "Feature", properties: { kind: "rail", color: "#f59e0b" }, geometry: { type: "LineString", coordinates: [[bl2.fromLng, bl2.fromLat], [bl2.toLng, bl2.toLat]] } });
      feats.push({ type: "Feature", properties: { kind: "line", est: 1 }, geometry: { type: "LineString", coordinates: [[bl2.toLng, bl2.toLat], [dd.lng, dd.lat]] } });
      feats.push({ type: "Feature", properties: { kind: "point", color: "#ffffff", stroke: "#334155", r: 8 }, geometry: { type: "Point", coordinates: [oo.lng, oo.lat] } });
      var src2 = map.getSource("walk-src"); if (src2) src2.setData({ type: "FeatureCollection", features: feats });
      if (walkState.timeEl) walkState.timeEl.textContent = t("walkMinLabel", { n: bl2.total });
      return;
    }
    if (!opt) { // pure walk
      feats.push({ type: "Feature", properties: { kind: "line", est: res.est ? 1 : 0 },
        geometry: { type: "LineString", coordinates: res.coords } });
    } else {
      var o = walkState.origin, d = walkState.dest;
      feats.push({ type: "Feature", properties: { kind: "line", est: c.legA ? 0 : 1 },
        geometry: { type: "LineString", coordinates: c.legA || [[o.lng, o.lat], [c.aC.lng, c.aC.lat]] } });
      opt.route.segments.forEach(function (seg) {
        if (seg.type === "rail") feats.push({ type: "Feature",
          properties: { kind: "rail", color: seg.lineColor || "#38bdf8" },
          geometry: { type: "LineString", coordinates: seg.coords } });
        else feats.push({ type: "Feature", properties: { kind: "line", est: 1 },
          geometry: { type: "LineString", coordinates: seg.coords } });
      });
      feats.push({ type: "Feature", properties: { kind: "line", est: c.legB ? 0 : 1 },
        geometry: { type: "LineString", coordinates: c.legB || [[c.bC.lng, c.bC.lat], [d.lng, d.lat]] } });
    }
    feats.push({ type: "Feature", properties: { kind: "point", color: "#ffffff", stroke: "#334155", r: 8 },
      geometry: { type: "Point", coordinates: [walkState.origin.lng, walkState.origin.lat] } });
    var src = map.getSource("walk-src");
    if (src) src.setData({ type: "FeatureCollection", features: feats });
    if (walkState.timeEl) {
      var mins = opt ? opt.total : res.minutes;
      walkState.timeEl.textContent = t("walkMinLabel", { n: mins });
    }
  }
  function walkComboParts() {
    var c = walkState.combo, res = walkState.result;
    if (!c || !res) return { pills: "", detail: "" };
    var labels = { fastest: t("badgeFastest"), fewest: t("badgeFewest"), lesswalk: t("badgeMinWalk") };
    var pills = '<div class="walk-combo-btns">';
    pills += '<button type="button" class="walk-combo-btn' + (walkState.comboMode === "pure" ? " on" : "") +
      '" data-combo="pure">' + escHtml(t("walkPure")) + " " + escHtml(t("walkMinLabel", { n: res.minutes })) + "</button>";
    ["fastest", "fewest", "lesswalk"].forEach(function (p) {
      if (!c.opts[p]) return;
      pills += '<button type="button" class="walk-combo-btn' + (walkState.comboMode === p ? " on" : "") +
        '" data-combo="' + p + '">' + escHtml(labels[p]) + " " + escHtml(t("walkMinLabel", { n: c.opts[p].total })) + "</button>";
    });
    if (walkState.busLeg) {
      pills += '<button type="button" class="walk-combo-btn' + (walkState.comboMode === "bus" ? " on" : "") +
        '" data-combo="bus">' + escHtml(t("walkBusOpt")) + " " + escHtml(t("walkMinLabel", { n: walkState.busLeg.total })) + "</button>";
    }
    pills += "</div>";
    var html = '<div class="walk-combo"><div class="walk-combo-head">' + escHtml(t("walkCombo")) + '</div>';
    var opt = c.opts[walkState.comboMode];
    if (walkState.comboMode === "bus" && walkState.busLeg) {
      var bl = walkState.busLeg;
      html += '<div class="walk-combo-legs">' +
        '<div class="walk-combo-leg">🚶 ' + escHtml(walkOriginName() + " → " + bl.fromName + " · " + fmtWalkDist(bl.walkA) + " · " + t("walkMinLabel", { n: walkMinutes(bl.walkA) })) + '</div>' +
        '<div class="walk-combo-leg">' + escHtml(t("walkBusLeg", { op: walkBusOpName(bl.op), route: bl.route, dest: bl.dest, from: walkBusStopName(bl.fromJa, bl.fromEn, bl.fromName), time: bl.time, to: walkBusStopName(bl.toJa, bl.toEn, bl.toName) })) +
        " · " + escHtml(t("walkMinLabel", { n: bl.rideMin })) + '</div>' +
        '<div class="walk-combo-leg">🚶 ' + escHtml(bl.toName + " → " + walkDestName() + " · " + fmtWalkDist(bl.walkB) + " · " + t("walkMinLabel", { n: walkMinutes(bl.walkB) })) + '</div></div>' +
        '<div class="walk-note">' + escHtml(t("walkBusEst")) + '</div>';
    } else if (opt) {
      // T-76 (problem 38): detailed route card like ルート詳細 — summary,
      // per-leg line/operator/board->alight/stops/minutes, board entry.
      var xfers = Math.max(0, opt.route.segments.filter(function (x) { return x.type === "rail"; }).length - 1);
      html += '<div class="walk-detail-head">' + escHtml(t("walkDetail")) + " · " +
        escHtml(t("walkMinLabel", { n: opt.total })) + " · " + escHtml(t("walkXfers", { n: xfers })) +
        " · 🚶" + escHtml(fmtWalkDist(opt.walkM)) + '</div>';
      var legs = [];
      legs.push('<div class="walk-combo-leg">🚶 ' + escHtml(walkOriginName() + " → " + trSt(c.A.name) + " · " +
        fmtWalkDist(c.walkA) + " · " + t("walkMinLabel", { n: walkMinutes(c.walkA) })) + '</div>');
      opt.route.segments.forEach(function (seg) {
        if (seg.type === "rail") {
          legs.push('<div class="walk-combo-leg walk-leg-rail"><b>' + escHtml(trLn(seg.line, null, seg.op)) + '</b> <span class="walk-leg-op">' +
            escHtml(trOp(seg.opName || "")) + '</span><br>' +
            escHtml(trSt(seg.fromName) + " → " + trSt(seg.toName) + t("stopsUnit", { n: seg.stops }) +
            " · " + t("walkMinLabel", { n: Math.max(1, Math.round(seg.mins || 0)) })) +
            ' <button type="button" class="walk-bus-btn walk-board-btn" data-board-st="' + escHtml(seg.fromName) +
            '" data-board-op="' + escHtml(seg.op || "") + '" data-board-line="' + escHtml(seg.line || "") + '">' +
            escHtml(t("walkBoardBtn")) + '</button></div>');
        } else {
          legs.push('<div class="walk-combo-leg">' + escHtml(t("xferWalk", { d: Math.round(seg.dist), a: trSt(seg.fromName), b: trSt(seg.toName) }) +
            " · " + t("walkMinLabel", { n: Math.max(1, Math.round(seg.mins || 0)) })) + '</div>');
        }
      });
      legs.push('<div class="walk-combo-leg">🚶 ' + escHtml(trSt(c.B.name) + " → " + walkDestName() + " · " +
        fmtWalkDist(c.walkB) + " · " + t("walkMinLabel", { n: walkMinutes(c.walkB) })) + '</div>');
      html += '<div class="walk-combo-legs">' + legs.join("") + "</div>";
    }
    html += '<div class="walk-note">' + escHtml(t("walkComboNote")) + "</div></div>";
    return { pills: pills, detail: html };
  }
  function showWalkingRoute(destLat, destLng, destName, destNameFn) {
    var map = state.map;
    if (!map) return;
    // T-74 (problem 28): ここまでいく auto-starts GPS first, then calculates
    // from the current position. Wait up to 8s for a fix; on denial/timeout
    // fall back to the origin station (previous behaviour, note shown).
    if (!(gps.on && gps.pos)) {
      var seq0 = ++walkState.seq;
      walkState.dest = { lat: destLat, lng: destLng, name: destName || "", nameFn: destNameFn || null };
      walkState.origin = walkOrigin();
      walkState.result = null; walkState.busStop = null; walkState.combo = null; walkState.comboMode = "pure";
      walkState.markers.forEach(function (m) { m.remove(); });
      walkState.markers = []; walkState.timeEl = null;
      enterWalkMode(); setupWalkLayers();
      var el0 = ensureWalkCard();
      el0.innerHTML = '<div class="walk-main">📍 ' + escHtml(t("gpsLocating")) + '</div>' +
        '<div class="walk-sub">' + escHtml(walkDestName()) + '</div>' +
        '<button type="button" class="walk-close" aria-label="' + escHtml(({ja:"閉じる",en:"Close","zh-TW":"關閉","zh-CN":"关闭",ko:"닫기"}[currentLang]||"閉じる")) + '"' + '>×</button>';
      el0.hidden = false;
      el0.querySelector(".walk-close").addEventListener("click", clearWalkingRoute);
      if (!gps.on) startGpsTracking();
      if (gpsPermissionPending) gpsPendingFollow = false;
      gps.follow = false; updateGpsUi(); // route view wins over follow-centering
      var waited = 0;
      var iv = setInterval(function () {
        if (seq0 !== walkState.seq) { clearInterval(iv); return; }
        waited += 400;
        if (gps.on && gps.pos) {
          clearInterval(iv);
          beginWalkingRoute(destLat, destLng, destName, destNameFn);
        } else if ((!gps.on && !gpsPermissionPending) || waited >= 8000) {
          clearInterval(iv);
          beginWalkingRoute(destLat, destLng, destName, destNameFn);
        }
      }, 400);
      return;
    }
    beginWalkingRoute(destLat, destLng, destName, destNameFn);
  }
  // T-75 (problem 35): real OSRM geometry with retry+timeout. Straight-line
  // fallback is only an estimate (grey dashed + note + retry), never blue dots.
  function fetchWalkRoute(oLat, oLng, dLat, dLng, attempt) {
    var url = "https://routing.openstreetmap.de/routed-foot/route/v1/driving/" +
      oLng + "," + oLat + ";" + dLng + "," + dLat + "?overview=full&geometries=geojson";
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, 9000) : null;
    return fetch(url, ctl ? { signal: ctl.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
      .then(function (d) {
        var rt = d && d.routes && d.routes[0];
        if (!rt || !rt.geometry || !rt.geometry.coordinates || rt.geometry.coordinates.length < 2) throw new Error("no_route");
        return { coords: rt.geometry.coordinates, dist: rt.distance, est: false };
      })
      .catch(function (e) {
        if ((attempt || 0) < 1) return fetchWalkRoute(oLat, oLng, dLat, dLng, (attempt || 0) + 1);
        throw e;
      })
      .then(function (r) { if (timer) clearTimeout(timer); return r; },
            function (e) { if (timer) clearTimeout(timer); throw e; });
  }
  function beginWalkingRoute(destLat, destLng, destName, destNameFn) {
    var map = state.map;
    if (!map) return;
    var origin = walkOrigin();
    var seq = ++walkState.seq;
    walkState.origin = origin;
    walkState.dest = { lat: destLat, lng: destLng, name: destName || "", nameFn: destNameFn || null };
    walkState.result = null; walkState.busStop = null; walkState.sheetOpen = false;
    walkState.markers.forEach(function (m) { m.remove(); });
    walkState.markers = []; walkState.timeEl = null;
    if (!origin) {
      var el = ensureWalkCard();
      el.innerHTML = '<div class="walk-main">🚶 ' + escHtml(t("walkTitle")) + '</div><div class="walk-sub">' +
        escHtml(t("walkNoGps")) + '</div><button type="button" class="walk-close" aria-label="' + escHtml(({ja:"閉じる",en:"Close","zh-TW":"關閉","zh-CN":"关闭",ko:"닫기"}[currentLang]||"閉じる")) + '"' + '>×</button>';
      el.hidden = false;
      el.querySelector(".walk-close").addEventListener("click", clearWalkingRoute);
      return;
    }
    enterWalkMode();
    setupWalkLayers();
    renderWalkBar();
    var straight = function () {
      var d = hav(origin.lat, origin.lng, destLat, destLng);
      return { coords: [[origin.lng, origin.lat], [destLng, destLat]], dist: d, est: true };
    };
    fetchWalkRoute(origin.lat, origin.lng, destLat, destLng)
      .catch(function () { return straight(); })
      .then(function (res) {
        if (seq !== walkState.seq) return;
        res.minutes = walkMinutes(res.dist);
        res.arriveAt = Date.now() + res.minutes * 60000;
        walkState.result = res;
        var feats = [
          { type: "Feature", properties: { kind: "line", est: res.est ? 1 : 0 },
            geometry: { type: "LineString", coordinates: res.coords } },
          { type: "Feature", properties: { kind: "point", color: "#ffffff", stroke: "#334155", r: 8 },
            geometry: { type: "Point", coordinates: [origin.lng, origin.lat] } },
          { type: "Feature", properties: { kind: "point", color: "#1f2937", stroke: "#ffffff", r: 4 },
            geometry: { type: "Point", coordinates: [destLng, destLat] } }
        ];
        var src = map.getSource("walk-src");
        if (src) src.setData({ type: "FeatureCollection", features: feats });
        var pinEl = document.createElement("div");
        pinEl.className = "walk-pin";
        pinEl.innerHTML = "<span></span>";
        walkState.markers.push(new maplibregl.Marker({ element: pinEl, anchor: "bottom" })
          .setLngLat([destLng, destLat]).addTo(map));
        var timeEl = document.createElement("div");
        timeEl.className = "walk-time-label";
        timeEl.textContent = t("walkMinLabel", { n: res.minutes });
        walkState.timeEl = timeEl;
        walkState.markers.push(new maplibregl.Marker({ element: timeEl, anchor: "center", offset: [0, -20] })
          .setLngLat(walkMidCoord(res.coords)).addTo(map));
        walkState.combo = computeWalkCombo(origin, destLat, destLng, res.minutes);
        if (walkState.combo) {
          var comboRef = walkState.combo;
          fetchWalkRoute(origin.lat, origin.lng, comboRef.aC.lat, comboRef.aC.lng)
            .then(function (r) { comboRef.legA = r.coords; if (seq === walkState.seq) drawWalkCombo(); }).catch(function () {});
          fetchWalkRoute(comboRef.bC.lat, comboRef.bC.lng, destLat, destLng)
            .then(function (r) { comboRef.legB = r.coords; if (seq === walkState.seq) drawWalkCombo(); }).catch(function () {});
        }
        walkState.busLeg = null;
        if (res.minutes > 15 && window.DKT_LASTMILE && window.DKT_LASTMILE.busLeg) {
          window.DKT_LASTMILE.busLeg(origin.lat, origin.lng, destLat, destLng).then(function (bl) {
            if (seq !== walkState.seq || !bl) return;
            walkState.busLeg = bl;
            if (!walkState.combo) { // bus-only combo shell so card shows
              walkState.combo = { opts: {}, A: { name: "" }, B: { name: "" }, walkA: 0, walkB: 0, aC: origin, bC: { lat: destLat, lng: destLng } };
            }
            renderWalkBar();
          }).catch(function () {});
        }
        if (walkState.combo && walkState.combo.opts.fastest &&
            walkState.combo.opts.fastest.total < res.minutes) {
          walkState.comboMode = "fastest";
          drawWalkCombo();
        }
        var b = new maplibregl.LngLatBounds();
        res.coords.forEach(function (c) { b.extend(c); });
        if (walkState.combo) { b.extend([walkState.combo.aC.lng, walkState.combo.aC.lat]); b.extend([walkState.combo.bC.lng, walkState.combo.bC.lat]); }
        map.fitBounds(b, { padding: { top: 150, bottom: 190, left: 50, right: 50 }, maxZoom: 16.5, duration: 700 });
        renderWalkBar();
        // Bus hint only for longer walks (>1km), per user rule.
        if (res.dist > 1000 && window.DKT_LASTMILE && window.DKT_LASTMILE.nearestBusStop) {
          window.DKT_LASTMILE.nearestBusStop(destLat, destLng).then(function (bs) {
            if (seq !== walkState.seq || !bs || bs.dist > 400) return;
            walkState.busStop = bs;
            fillWalkBusHint();
          }).catch(function () {});
        }
      });
  }
  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest(".walk-btn") : null;
    if (!b) return;
    showWalkingRoute(parseFloat(b.getAttribute("data-walk-lat")), parseFloat(b.getAttribute("data-walk-lng")), b.getAttribute("data-walk-name") || "");
  });

  // T-71 (problem 19): tapping a top/side button hides the floating train
  // small board, like the language button already did, so it never covers
  // the controls or their menus on phones.
  document.addEventListener("click", function (ev) {
    if (!mapBoardStation) return;
    var el = ev.target;
    if (!el || !el.closest) return;
    if (el.closest("#mapLedBoard")) return;
    if (el.closest(".hud-top, .map-tools")) {
      dismissedAutoBoardStationKey = mapBoardStation.key;
      hideMapBoard();
    }
  }, true);

  // ---------- Wire UI Events ----------
  function bindEvents() {
    Array.prototype.forEach.call(document.querySelectorAll(".mode-tab[data-mode]"), function (btn) {
      btn.addEventListener("click", function () {
        // T-75 (problem 36): one route card — in walk mode the top
        // fastest/fewest/lesswalk tabs switch the same card's combo.
        if (typeof walkState !== "undefined" && walkState.active && walkState.combo) {
          walkState.comboMode = btn.getAttribute("data-mode");
          Array.prototype.forEach.call(document.querySelectorAll(".mode-tab[data-mode]"), function (b) {
            b.classList.toggle("on", b === btn);
          });
          drawWalkCombo(); renderWalkBar();
          return;
        }
        state.mode = btn.getAttribute("data-mode");
        Array.prototype.forEach.call(document.querySelectorAll(".mode-tab[data-mode]"), function (b) {
          b.classList.toggle("on", b === btn);
        });
        recalcAndRender(false);
      });
    });

    $("btnSpots").addEventListener("click", function () {
      state.showSpots = !state.showSpots;
      $("btnSpots").classList.toggle("on", state.showSpots);
      $("btnSpots").setAttribute("aria-pressed", state.showSpots ? "true" : "false");
      if (!state.showSpots) { $("spotCard").hidden = true; state.outletOnly = false; syncOutletBtn(); }
      if ($("questRibbon")) $("questRibbon").hidden = !state.showSpots;
      renderTouristSpots();
      if (window.DKT_LAYER_FEEDBACK) window.DKT_LAYER_FEEDBACK.show("spots", state.showSpots);
    });
    if ($("btnOutlet")) {
      $("btnOutlet").addEventListener("click", function () {
        state.outletOnly = !state.outletOnly;
        syncOutletBtn();
        renderTouristSpots();
        if (window.DKT_LAYER_FEEDBACK) window.DKT_LAYER_FEEDBACK.show("spots", state.showSpots);
        if (lfDrawer && !lfDrawer.hidden && lfDrawer.dataset.layer === "spots") lfOpenList("spots");
      });
    }
    if ($("btnTics")) {
      $("btnTics").addEventListener("click", function () {
        state.showTics = !state.showTics;
        $("btnTics").classList.toggle("on", state.showTics);
        $("btnTics").setAttribute("aria-pressed", state.showTics ? "true" : "false");
        if (state.showTics && !state.kantoTics) loadKantoTics();
        renderTicMarkers();
        if (window.DKT_LAYER_FEEDBACK) window.DKT_LAYER_FEEDBACK.show("tics", state.showTics);
      });
    }
    $("spotClose").addEventListener("click", function () { $("spotCard").hidden = true; });
    bindToiletUi();
    bindConvUi();
    loadAirportBusStops();

    // Top-right ◎ shares the same live GPS tracking as the bottom-left crosshair
    $("btnRecenter").addEventListener("click", function () { onLocateButton(); });
    $("btnRecenter").setAttribute("title", "GPS時時定位 / 現在地を追跡");
    $("btnRecenter").setAttribute("aria-label", "GPS時時定位");

    // 5-Language Switcher below 3D button
    var btnLang = $("btnLang"), langMenu = $("langMenu");
    if (btnLang && langMenu) {
      btnLang.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var open = langMenu.hidden;
        // T-53: the menu lives inside .map-tools (z-index:18) while the mobile
        // route panel is z-index:35, so an open panel covered all but the
        // first language option. Close the panel first; the menu then sits
        // next to the language button with nothing over it.
        if (open) {
          var rp = $("routePanel"); if (rp && window.innerWidth < 900) rp.classList.remove("open");
          // T-61: also close the floating station panel — it overlaps the
          // menu's lower options on phones. Mark it dismissed so GPS
          // proximity does not immediately reopen it under the menu.
          if (mapBoardStation) { dismissedAutoBoardStationKey = mapBoardStation.key; hideMapBoard(); }
        }
        langMenu.hidden = !open;
        btnLang.setAttribute("aria-expanded", open ? "true" : "false");
      });
      Array.prototype.forEach.call(langMenu.querySelectorAll(".lang-opt"), function (opt) {
        opt.addEventListener("click", function (ev) {
          ev.stopPropagation();
          langMenu.hidden = true;
          btnLang.setAttribute("aria-expanded", "false");
          applyLanguage(opt.getAttribute("data-lang"));
        });
      });
      document.addEventListener("click", function (ev) {
        if (!langMenu.hidden && !langMenu.contains(ev.target) && ev.target !== btnLang) {
          langMenu.hidden = true;
          btnLang.setAttribute("aria-expanded", "false");
        }
      });
    }
    applyLanguage(currentLang);

    $("btnTilt").addEventListener("click", function () {
      if (compassSupported) { cycleMobileView(); return; }
      state.tilt3d = !state.tilt3d;
      $("btnTilt").classList.toggle("on", state.tilt3d);
      $("btnTilt").textContent = state.tilt3d ? "3D" : "2D";
      if (state.map) state.map.easeTo({ pitch: state.tilt3d ? 56 : 0, bearing: state.tilt3d ? -16 : 0, duration: 500 });
    });

    if ($("sampleRouteTag")) $("sampleRouteTag").addEventListener("click", function () { openPicker("origin"); });
    updateSampleTag();
    var desktopRouteMq = window.matchMedia("(min-width:900px)");
    function isDesktopRoute() { return desktopRouteMq.matches; }
    $("mobileRouteBar").addEventListener("click", function () { $("routePanel").classList.toggle("open"); });
    $("routePanelClose").addEventListener("click", function (ev) {
      ev.stopPropagation();
      var rp = $("routePanel");
      if (isDesktopRoute()) {
        // T-71: close the expanded desktop panel back to the compact bar;
        // closing the compact bar hides it until a route mode is selected.
        if (rp.classList.contains("open")) { rp.classList.remove("open", "expanded"); }
        else rp.classList.add("t71-dismissed");
        return;
      }
      rp.classList.remove("open");
    });
    Array.prototype.forEach.call(document.querySelectorAll(".mode-tab[data-mode]"), function (b) {
      b.addEventListener("click", function () { $("routePanel").classList.remove("t71-dismissed"); });
    });
    (function () {
      var grip = $("routePanelGrip"), panel = $("routePanel");
      if (!grip || !panel) return;
      var y0 = null, moved = false, lastUpMs = 0;
      var summary = $("routeDesktopSummary");
      function syncSummary() {
        var main = $("mobileRouteMain");
        var txt = main ? main.textContent : "";
        txt = txt.split("｜")[0].split("|")[0].trim();
        if (summary && summary.textContent !== txt) summary.textContent = txt;
        grip.setAttribute("aria-expanded", panel.classList.contains("open") ? "true" : "false");
      }
      if (window.MutationObserver) {
        var mm = $("mobileRouteMain");
        if (mm) new MutationObserver(syncSummary).observe(mm, { childList: true, characterData: true, subtree: true });
        new MutationObserver(syncSummary).observe(panel, { attributes: true, attributeFilter: ["class"] });
      }
      syncSummary();
      var head = panel.querySelector(".panel-head");
      if (head) head.addEventListener("click", function (ev) {
        if (!isDesktopRoute()) return;
        if (ev.target.closest && ev.target.closest("button")) return;
        panel.classList.toggle("open");
        if (!panel.classList.contains("open")) panel.classList.remove("expanded");
        panel.scrollTop = 0;
      });
      function collapsePanel() {
        if (isDesktopRoute() && !panel.classList.contains("open")) {
          panel.classList.add("open");
          panel.scrollTop = 0;
          return;
        }
        panel.classList.remove("expanded");
        panel.classList.remove("open");
        panel.scrollTop = 0;
      }
      grip.addEventListener("pointerdown", function (ev) { y0 = ev.clientY; moved = false; try { grip.setPointerCapture(ev.pointerId); } catch (e) {} });
      grip.addEventListener("pointermove", function (ev) {
        if (y0 === null) return;
        var dy = ev.clientY - y0;
        if (isDesktopRoute()) {
          if (dy < -24) { panel.classList.add("open"); moved = true; y0 = null; }
          else if (dy > 24) { panel.classList.remove("open", "expanded"); moved = true; y0 = null; }
          return;
        }
        if (dy < -24) { panel.classList.add("expanded"); moved = true; y0 = null; }
        else if (dy > 24) { moved = true; y0 = null; if (panel.classList.contains("expanded")) panel.classList.remove("expanded"); else panel.classList.remove("open"); }
      });
      grip.addEventListener("pointerup", function () {
        if (y0 !== null && !moved) {
          lastUpMs = Date.now();
          collapsePanel();
        }
        y0 = null;
      });
      grip.addEventListener("pointercancel", function () { y0 = null; });
      grip.addEventListener("click", function () {
        if (Date.now() - lastUpMs < 400 || moved) return;
        collapsePanel();
      });
      grip.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); collapsePanel(); }
      });
    })();

    $("btnOrigin").addEventListener("click", function () { openPicker("origin"); });
    $("btnDest").addEventListener("click", function () { openPicker("dest"); });
    $("btnOriginGps").addEventListener("click", function () { onLocateButton(); });
    $("btnSwap").addEventListener("click", function () {
      var tmp = state.origin; state.origin = state.dest; state.dest = tmp;
      markRouteCustom();
      recalcAndRender(true);
    });

    $("pickerClose").addEventListener("click", closePicker);
    $("pickerModal").addEventListener("click", function (ev) { if (ev.target === $("pickerModal")) closePicker(); });
    $("pickerGpsBtn").addEventListener("click", function () { locateNearestStation(true); });
    $("pickerInput").addEventListener("input", function () {
      var q = this.value.trim();
      var ul = $("pickerResults");
      ul.innerHTML = "";
      $("pickerQuick").hidden = !!q;
      if (!q || !window.DKT || !window.DKT.searchStations) return;
      var hits = mergeStationHits(window.DKT.searchStations(q)).slice(0, 35);
      if (!hits.length) {
        ul.innerHTML = '<li style="padding:10px;font-size:12px;color:#8aa8c8">' + escHtml(t("searchNone")) + '</li>';
        return;
      }
      hits.forEach(function (g) {
        var e = g.items[0];
        var li = document.createElement("li");
        li.className = "picker-item search-merged";
        li.style.setProperty("--lc", e.color || "#00f0ff");
        var nm = trSt(g.st);
        li.innerHTML = '<span class="picker-sw"></span><div class="picker-col"><div class="picker-nm">' + escHtml(nm) + '</div><div class="search-badges">' +
          g.items.map(function (x) {
            var ink = badgeInk(x.color);
            return '<span class="search-badge" style="--bc:' + escHtml(x.color || "#446") + ';--bi:' + ink + '">' + escHtml(trOp(x.opName) + " " + trLn(x.line, null, x.op)) + '</span>';
          }).join("") + '</div></div>';
        li.onclick = function () { applyStationPick(e.st, e); };
        ul.appendChild(li);
      });
    });

        $("btnBoard").addEventListener("click", function () { openBoardingBoard(state.origin.name, state.origin.op, state.origin.line); });
    $("btnAlt").addEventListener("click", function () { openDrawer("alt"); });
    $("drawerClose").addEventListener("click", closeDrawer);
    $("drawerBackdrop").addEventListener("click", closeDrawer);
    if ($("drawerHandle")) {
      $("drawerHandle").addEventListener("click", closeDrawer);
      $("drawerHandle").addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); closeDrawer(); }
      });
    }
    $("tabBoard").addEventListener("click", function () { switchDrawerTab("board"); });
    $("tabAlt").addEventListener("click", function () { switchDrawerTab("alt"); });
    if ($("tabData")) $("tabData").addEventListener("click", function () { switchDrawerTab("data"); });
    Array.prototype.forEach.call(document.querySelectorAll(".quest-chip"), function (btn) {
      btn.addEventListener("click", function () {
        var qid = btn.getAttribute("data-quest");
        if (state.activeQuest && state.activeQuest.id === qid) {
          state.activeQuest = null;
        } else if (TOURIST_QUESTS[qid]) {
          state.activeQuest = TOURIST_QUESTS[qid];
          state.stopover = null;
        }
        syncQuestChips();
        recalcAndRender(true);
      });
    });

    window.addEventListener("dkt:select", function (ev) {
      var s = ev.detail && ev.detail.sel;
      if (s && s.st && s.st !== state.origin.name && !suppressOriginFromBoard) {
        state.origin = { name: s.st, op: s.op, line: s.line };
        markRouteCustom();
        if (state.graph) recalcAndRender(true);
      }
      updateLiveStatusBadge();
    });
    window.addEventListener("dkt:live", function () {
      refreshSuspendedTrains(true);
      if (mapBoardStation && $("mapLedBoard") && !$("mapLedBoard").hidden) renderMapBoardBody();
      updateLiveStatusBadge();
      if (state.routes.length) renderRoutePanel();
      if (!$("drawer").hidden && !$("paneAlt").hidden) renderAltMobility();
    });
    // T-51: board redraws (live refresh / station or line switch) republish delay state
    window.addEventListener("dkt:boardstate", function () {
      updateLiveStatusBadge();
      if (!$("drawer").hidden && !$("paneAlt").hidden) renderAltMobility();
    });
  }

  // T-48b: keep right-side controls and GPS banner just below the top HUD stack
  function syncHudStackBottom() {
    var top = document.querySelector(".hud-top");
    if (!top) return;
    var bottom = top.getBoundingClientRect().bottom;
    var rib = $("questRibbon");
    if (rib && !rib.hidden) bottom = Math.max(bottom, rib.getBoundingClientRect().bottom);
    var v = Math.round(bottom) + "px";
    if (v !== syncHudStackBottom._v) { // T-52: avoid :root style invalidation on no-op writes
      syncHudStackBottom._v = v;
      document.documentElement.style.setProperty("--hud-stack-bottom", v);
    }
  }
  window.addEventListener("resize", syncHudStackBottom);
  document.addEventListener("click", function () { setTimeout(syncHudStackBottom, 0); setTimeout(syncHudStackBottom, 350); }, true);
  if (window.ResizeObserver) {
    var hudTopEl = document.querySelector(".hud-top");
    if (hudTopEl) new ResizeObserver(syncHudStackBottom).observe(hudTopEl);
  }
  setTimeout(syncHudStackBottom, 0); setTimeout(syncHudStackBottom, 1200);

  // T-48: single-row toolbar horizontal scroll cue
  function setupModesScrollCue() {
    var nav = $("hudModes"), wrap = $("hudModesWrap"), btn = $("modesScrollNext");
    if (!nav || !wrap || !btn) return;
    function upd() {
      var more = nav.scrollWidth - nav.clientWidth - nav.scrollLeft > 4;
      wrap.classList.toggle("can-scroll", more);
    }
    nav.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    btn.addEventListener("click", function () { nav.scrollBy({ left: Math.max(120, nav.clientWidth * 0.6), behavior: "smooth" }); setTimeout(upd, 400); });
    if (window.MutationObserver) new MutationObserver(upd).observe(nav, { childList: true, subtree: true, characterData: true });
    setTimeout(upd, 300); setTimeout(upd, 1500);
  }

  // ---------- Boot ----------
  updateClock();
  setInterval(updateClock, 1000);
  bindEvents();
  setupModesScrollCue();

  function bootWithIndex(idx) {
    if (state.index) return;
    state.index = idx;
    registerOdptBoardInfos();
    if (state.odpt.statusOk) state.odpt.delayByRw = odptDelayByRailway();
    var sel = window.DKT && window.DKT.getSel ? window.DKT.getSel() : null;
    if (sel && sel.st) {
      state.origin = { name: sel.st, op: sel.op, line: sel.line };
      if (state.origin.name === "東京") state.dest = { name: "新宿", op: "JR-East", line: "山手線" };
    }
    var coordsP = (window.DKT && window.DKT.loadCoords) ? window.DKT.loadCoords() : fetch("data/coords.json").then(function (r) { return r.json(); });
    coordsP.then(function (coords) {
      state.coords = coords;
      state.odpt.coordByOpSt = buildCoordFallback(coords);
      state.graph = buildGraph(idx, coords);
      try { recalcAndRender(false); } catch (e) {}
      initMap();
      setTimeout(function () { if (!state.odpt.pollStarted) startOdptPolling(); }, 4500);
    });
  }

  if (window.DKT && window.DKT.getIndex && window.DKT.getIndex()) {
    bootWithIndex(window.DKT.getIndex());
  } else {
    window.addEventListener("dkt:ready", function (ev) {
      if (ev.detail && ev.detail.index) bootWithIndex(ev.detail.index);
    });
  }
  // ---------- T-58: Haneda & Narita terminal markers with live flight board ----------
  // Replaces the removed Haneda transit sightseeing loop. Each airport has one
  // clickable marker per passenger terminal, placed on the OSM terminal
  // building centre. The markers are DOM markers, so they always paint above
  // the canvas rail / store / plane layers (and above route beacons).
  var AIRPORT_MARKS = [
    { id: "HND1", ap: "HND", term: "1", lat: 35.54919, lng: 139.78312 },
    { id: "HND2", ap: "HND", term: "2", lat: 35.55219, lng: 139.78938 },
    { id: "HND3", ap: "HND", term: "3", lat: 35.54627, lng: 139.76904 },
    { id: "NRT1", ap: "NRT", term: "1", lat: 35.76309, lng: 140.38641 },
    { id: "NRT2", ap: "NRT", term: "2", lat: 35.77291, lng: 140.38924 },
    { id: "NRT3", ap: "NRT", term: "3", lat: 35.77836, lng: 140.38497 }
  ];
  var airportMarkers = [];
  var airportBoard = { id: null, tab: "arr", closedByUser: false };

  function airportMarkById(id) {
    for (var i = 0; i < AIRPORT_MARKS.length; i++) if (AIRPORT_MARKS[i].id === id) return AIRPORT_MARKS[i];
    return null;
  }
  function airportMarkName(ap) {
    return t(ap === "NRT" ? "afpNrt" : "afpHnd");
  }
  function terminalShortName(m) {
    return t(m.ap === "NRT" ? "afpNrtShort" : "afpHndShort") + "T" + m.term;
  }
  function terminalFullName(m) {
    return airportMarkName(m.ap) + " " + t("afpTerm" + m.term);
  }
  function flightTerminalNo(f) {
    var m = /Terminal\s*([123])/.exec(String(f.terminal || ""));
    return m ? m[1] : "";
  }
  function flightHomeAirport(f) {
    return f.airport === "NRT" ? "NRT" : "HND";
  }

  // T-62: the 6 terminal markers are native MapLibre symbol layers that reuse
  // the station icon sprite style (32px canvas, rounded dark badge, sky-blue
  // outline) and the exact station icon-size / label text-size zoom curves,
  // so they grow and shrink in lockstep with station icons and stay pinned
  // to the terminal coordinates at every zoom.
  var airportLayerReady = false;
  var airportHitTargets = [];
  function airportIconPx(z) {
    // Mirrors icon-size ["interpolate", linear, zoom, 11.5, 0.6, 12.8, 0.72, 15, 0.96]; sprite is 32px @2x = 16 CSS px.
    var k;
    if (z <= 11.5) k = 0.6;
    else if (z <= 12.8) k = 0.6 + (z - 11.5) / 1.3 * 0.12;
    else if (z <= 15) k = 0.72 + (z - 12.8) / 2.2 * 0.24;
    else k = 0.96;
    return 16 * k;
  }
  function syncAirportHitTargets(map) {
    var z = map.getZoom();
    var px = Math.max(22, Math.round(airportIconPx(z) + 8));
    airportHitTargets.forEach(function (h) {
      h.el.style.width = px + "px";
      h.el.style.height = px + "px";
      h.el.style.display = z < 11.5 ? "none" : "block";
      var m = airportMarkById(h.id);
      if (m) h.el.setAttribute("aria-label", terminalFullName(m) + " · " + t("afpLive"));
    });
  }
  function createAirportTerminalIcon() {
    var s = 32, c = document.createElement("canvas");
    c.width = s; c.height = s;
    var ctx = c.getContext("2d");
    // Same badge as createMiniStationIcon (lastmile.js)
    ctx.beginPath();
    ctx.roundRect(4, 4, 24, 24, 6);
    ctx.fillStyle = "rgba(8, 22, 42, 0.92)";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#38bdf8";
    ctx.stroke();
    // Airplane silhouette (top view, nose up) in the station glyph colours
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.moveTo(16, 7.2);
    ctx.bezierCurveTo(17.3, 7.2, 17.6, 8.6, 17.6, 10.2);
    ctx.lineTo(17.6, 13.1);
    ctx.lineTo(24.6, 17.2);
    ctx.lineTo(24.6, 18.9);
    ctx.lineTo(17.6, 16.8);
    ctx.lineTo(17.6, 20.6);
    ctx.lineTo(20.3, 22.6);
    ctx.lineTo(20.3, 23.8);
    ctx.lineTo(16, 22.8);
    ctx.lineTo(11.7, 23.8);
    ctx.lineTo(11.7, 22.6);
    ctx.lineTo(14.4, 20.6);
    ctx.lineTo(14.4, 16.8);
    ctx.lineTo(7.4, 18.9);
    ctx.lineTo(7.4, 17.2);
    ctx.lineTo(14.4, 13.1);
    ctx.lineTo(14.4, 10.2);
    ctx.bezierCurveTo(14.4, 8.6, 14.7, 7.2, 16, 7.2);
    ctx.closePath();
    ctx.fill();
    return ctx.getImageData(0, 0, s, s);
  }
  function airportTerminalFeatures() {
    return {
      type: "FeatureCollection",
      features: AIRPORT_MARKS.map(function (m) {
        return { type: "Feature", properties: { id: m.id, label: terminalShortName(m), name: terminalFullName(m) },
          geometry: { type: "Point", coordinates: [m.lng, m.lat] } };
      })
    };
  }
  function raiseAirportLayers(map) {
    try {
      var order = map.getStyle().layers.map(function (l) { return l.id; });
      var n = order.length;
      var ii = order.indexOf("airport-terminals-layer"), li = order.indexOf("airport-terminals-labels");
      if (ii < 0 || li < 0) return;
      if (ii === n - 2 && li === n - 1) return;
      map.moveLayer("airport-terminals-layer");
      map.moveLayer("airport-terminals-labels");
    } catch (e) {}
  }
  function setupAirportMarkers(map) {
    if (!map || airportLayerReady) return;
    airportLayerReady = true;
    if (!map.hasImage("airport-terminal-icon")) {
      try { map.addImage("airport-terminal-icon", createAirportTerminalIcon(), { pixelRatio: 2 }); } catch (e) {}
    }
    if (!map.getSource("airport-terminals-src")) {
      map.addSource("airport-terminals-src", { type: "geojson", data: airportTerminalFeatures() });
    }
    if (!map.getLayer("airport-terminals-layer")) {
      map.addLayer({
        id: "airport-terminals-layer",
        type: "symbol",
        source: "airport-terminals-src",
        minzoom: 11.5,
        layout: {
          "icon-image": "airport-terminal-icon",
          "icon-size": ["interpolate", ["linear"], ["zoom"], 11.5, 0.6, 12.8, 0.72, 15, 0.96],
          "icon-allow-overlap": true,
          "icon-ignore-placement": true,
          "icon-padding": 1
        },
        paint: {
          "icon-opacity": ["interpolate", ["linear"], ["zoom"], 11.5, 0.7, 14, 0.95]
        }
      });
    }
    if (!map.getLayer("airport-terminals-labels")) {
      map.addLayer({
        id: "airport-terminals-labels",
        type: "symbol",
        source: "airport-terminals-src",
        minzoom: 12.2,
        layout: {
          "text-field": ["get", "label"],
          "text-font": ["Noto Sans Regular"],
          "text-size": ["interpolate", ["linear"], ["zoom"], 12.2, 10.5, 12.8, 11, 15, 12.5],
          "text-anchor": "bottom",
          "text-offset": [0, -0.9],
          "text-allow-overlap": true,
          "text-ignore-placement": true,
          "text-padding": 2,
          "text-max-width": 9,
          "text-pitch-alignment": "viewport",
          "text-rotation-alignment": "viewport"
        },
        paint: {
          "text-color": "#e8f4ff",
          "text-halo-color": "#050a18",
          "text-halo-width": 1.8,
          "text-halo-blur": 0.4
        }
      });
    }
    ["airport-terminals-layer", "airport-terminals-labels"].forEach(function (id) {
      map.on("click", id, function (e) {
        var f = e.features && e.features[0];
        if (!f || !f.properties || !f.properties.id) return;
        if (e.originalEvent) e.originalEvent._dktAirportTap = true;
        openAirportBoard(f.properties.id);
      });
      map.on("mouseenter", id, function () { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", id, function () { map.getCanvas().style.cursor = ""; });
    });
    // DOM route beacons (e.g. the origin beacon at 羽田空港第3ターミナル) sit
    // above the canvas and would swallow taps on a terminal underneath, so each
    // terminal also gets an invisible DOM hit target pinned to the same
    // coordinate, sized to the rendered icon and stacked above the beacons.
    AIRPORT_MARKS.forEach(function (ap) {
      var el = document.createElement("button");
      el.type = "button";
      el.className = "airport-hit";
      el.setAttribute("data-terminal", ap.id);
      el.addEventListener("click", function (ev) {
        ev.stopPropagation();
        ev.preventDefault();
        openAirportBoard(ap.id);
      });
      var mk = new maplibregl.Marker({ element: el, anchor: "center" }).setLngLat([ap.lng, ap.lat]).addTo(map);
      airportHitTargets.push({ id: ap.id, el: el, marker: mk });
    });
    map.on("zoom", function () { syncAirportHitTargets(map); });
    syncAirportHitTargets(map);
    raiseAirportLayers(map);
    // Layers added later (stations, bike share, buses) would otherwise cover
    // the terminals; re-raise whenever the style changes or the view settles.
    ["styledata", "idle", "moveend", "zoomend"].forEach(function (ev) {
      map.on(ev, function () { raiseAirportLayers(map); });
    });
    airportMarkers = AIRPORT_MARKS.slice();
  }

  function refreshAirportMarkers() {
    var map = state.map;
    if (!map || !airportLayerReady) return;
    var src = map.getSource("airport-terminals-src");
    if (src) src.setData(airportTerminalFeatures());
    syncAirportHitTargets(map);
  }

  function ensureAirportPanel() {
    var el = $("airportFlightPanel");
    if (el) return el;
    el = document.createElement("section");
    el.id = "airportFlightPanel";
    el.className = "airport-flight-panel";
    el.hidden = true;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "false");
    (document.getElementById("map") && document.getElementById("map").parentNode || document.body).appendChild(el);
    el.addEventListener("click", function (ev) {
      var c = ev.target && ev.target.closest ? ev.target.closest(".afp-close") : null;
      if (c) {
        ev.stopPropagation();
        closeAirportBoard();
        return;
      }
      var tab = ev.target && ev.target.closest ? ev.target.closest("[data-afp-tab]") : null;
      if (tab) {
        ev.stopPropagation();
        airportBoard.tab = tab.getAttribute("data-afp-tab") === "dep" ? "dep" : "arr";
        renderAirportBoard(true);
      }
    });
    return el;
  }

  function positionAirportPanel(el) {
    var top = 8;
    var heads = [document.querySelector(".hud-top")];
    heads.forEach(function (h) {
      if (!h) return;
      Array.prototype.forEach.call(h.children, function (ch) {
        if (ch.hidden) return;
        var r = ch.getBoundingClientRect();
        if (r.height > 0 && r.bottom > top) top = r.bottom;
      });
    });
    var bottomEl = document.querySelector(".hud-bottom");
    var bottom = 8;
    if (bottomEl) {
      var br = bottomEl.getBoundingClientRect();
      if (br.height > 0) bottom = Math.max(8, window.innerHeight - br.top + 8);
    }
    var walk = $("walkCard");
    if (walk && !walk.hidden) {
      var wr = walk.getBoundingClientRect();
      if (wr.height > 0) bottom = Math.max(bottom, window.innerHeight - wr.top + 8);
    }
    el.style.top = Math.round(top + 8) + "px";
    el.style.bottom = Math.round(bottom) + "px";
  }

  function openAirportBoard(id) {
    if (!airportMarkById(id)) return;
    airportBoard.id = id;
    airportBoard.tab = "arr";
    airportBoard.closedByUser = false;
    var el = ensureAirportPanel();
    el.hidden = false;
    renderAirportBoard(true);
    refreshAirportMarkers();
    if (!state.odpt.flights) fetchOdptFlights();
  }

  function closeAirportBoard() {
    airportBoard.id = null;
    airportBoard.closedByUser = true;
    var el = $("airportFlightPanel");
    if (el) el.hidden = true;
    refreshAirportMarkers();
  }

  function airportFlightMinutes(f) {
    var m = parseHHMM(f.scheduled || f.actual);
    return m === null ? 9999 : m;
  }

  // Only flights whose feed terminal matches this terminal. Flights with no
  // terminal in the feed are never guessed onto a terminal.
  function airportBoardRows(mark, kind) {
    var fl = state.odpt.flights;
    if (!fl) return [];
    var list = (kind === "dep" ? fl.departures : fl.arrivals) || [];
    var seen = {};
    return list.filter(function (f) {
      if (!(flightHomeAirport(f) === mark.ap && flightTerminalNo(f) === mark.term)) return false;
      var key = [((f.flights && f.flights[0]) || ""), f.scheduled || "", f.origin || "", f.destination || "", f.terminal || ""].join("|");
      if (seen[key]) return false;
      seen[key] = true;
      return true;
    }).slice().sort(function (a, b) { return airportFlightMinutes(a) - airportFlightMinutes(b); });
  }

  function airportUnassignedCount(mark, kind) {
    var fl = state.odpt.flights;
    if (!fl) return 0;
    var list = (kind === "dep" ? fl.departures : fl.arrivals) || [];
    return list.filter(function (f) {
      return flightHomeAirport(f) === mark.ap && !flightTerminalNo(f);
    }).length;
  }

  var AFP_AP_KO = { NGO: "나고야(주부)", NGS: "나가사키" };
  function afpAirportName(code) {
    if (currentLang === "ko" && AFP_AP_KO[code]) return AFP_AP_KO[code];
    return trAp(code);
  }

  function airportRowHtml(f, mark, kind) {
    var home = airportMarkName(mark.ap);
    var other = afpAirportName(shortAirport(kind === "dep" ? f.destination : f.origin)) || "---";
    var route = kind === "dep" ? (home + " → " + other) : (other + " → " + home);
    var fn = (f.flights && f.flights[0]) || "---";
    var airline = f.airline ? trAl(String(f.airline).replace(/^odpt\.Operator:/, "")) : "";
    var status = f.status ? trFs(String(f.status).replace(/^odpt\.FlightStatus:/, "")) : "";
    var sched = f.scheduled || "--:--";
    var actual = f.actual && f.actual !== f.scheduled ? f.actual : "";
    var cancelled = /Cancelled/.test(String(f.status || ""));
    return '<li class="afp-row' + (cancelled ? " cancelled" : "") + '">' +
      '<div class="afp-row-top">' +
        '<span class="afp-fn">' + escHtml(fn) + '</span>' +
        (airline ? '<span class="afp-al">' + escHtml(airline) + '</span>' : '') +
      '</div>' +
      '<div class="afp-route">' + escHtml(route) + '</div>' +
      '<div class="afp-row-bot">' +
        '<span class="afp-time"><span class="afp-tl">' + escHtml(t("afpSched")) + '</span> ' + escHtml(sched) + '</span>' +
        (actual ? '<span class="afp-time afp-act"><span class="afp-tl">' + escHtml(t("afpEst")) + '</span> ' + escHtml(actual) + '</span>' : '') +
        (status ? '<span class="afp-status">' + escHtml(status) + '</span>' : '') +
      '</div>' +
    '</li>';
  }

  function renderAirportBoard(scrollToNow) {
    var mark = airportMarkById(airportBoard.id);
    if (!mark || airportBoard.closedByUser) return;
    var el = ensureAirportPanel();
    if (el.hidden) return;
    var prevList = el.querySelector(".afp-list");
    var prevScroll = prevList ? prevList.scrollTop : 0;
    var kind = airportBoard.tab;
    var arr = airportBoardRows(mark, "arr");
    var dep = airportBoardRows(mark, "dep");
    var rows = kind === "dep" ? dep : arr;
    var unA = airportUnassignedCount(mark, "arr");
    var unD = airportUnassignedCount(mark, "dep");
    var fl = state.odpt.flights;
    var upd = "";
    if (fl && fl.updatedAt) {
      var d = new Date(fl.updatedAt);
      if (!isNaN(d.getTime())) {
        var j = new Date(d.getTime() + 9 * 3600000);
        upd = t("afpUpdated", { t: ("0" + j.getUTCHours()).slice(-2) + ":" + ("0" + j.getUTCMinutes()).slice(-2) });
      }
    }
    var name = terminalFullName(mark);
    el.setAttribute("data-terminal", mark.id);
    el.setAttribute("aria-label", name + " " + t("afpLive"));
    el.innerHTML =
      '<div class="afp-head">' +
        '<div class="afp-head-txt">' +
          '<div class="afp-title"><span aria-hidden="true">✈️</span> ' + escHtml(name) + '</div>' +
          '<div class="afp-sub">' + escHtml(t("afpLive")) + (upd ? ' · ' + escHtml(upd) : '') + '</div>' +
        '</div>' +
        '<button type="button" class="afp-close" aria-label="' + escHtml(t("afpClose")) + '">×</button>' +
      '</div>' +
      '<div class="afp-actions">' + walkBtnHtml(mark.lat, mark.lng, name) + '</div>' +
      '<div class="afp-counts">' + escHtml(t("hndCounts", { a: arr.length, d: dep.length })) + '</div>' +
      '<div class="afp-tabs" role="tablist">' +
        '<button type="button" role="tab" class="afp-tab' + (kind === "arr" ? " on" : "") + '" data-afp-tab="arr" aria-selected="' + (kind === "arr") + '">' + escHtml(t("hndArr")) + ' <b>' + arr.length + '</b></button>' +
        '<button type="button" role="tab" class="afp-tab' + (kind === "dep" ? " on" : "") + '" data-afp-tab="dep" aria-selected="' + (kind === "dep") + '">' + escHtml(t("hndDep")) + ' <b>' + dep.length + '</b></button>' +
      '</div>' +
      (mark.ap === "NRT" ? '<div class="afp-note">' + escHtml(t("nrtNote")) + '</div>' : '') +
      (fl && (unA || unD) ? '<div class="afp-note afp-note-unassigned">' + escHtml(t("afpUnassigned", { a: unA, d: unD })) + '</div>' : '') +
      '<ul class="afp-list">' +
        (!fl ? '<li class="afp-empty">' + escHtml(t("hndLoading")) + '</li>'
          : (rows.length ? rows.map(function (f) { return airportRowHtml(f, mark, kind); }).join("")
            : '<li class="afp-empty">' + escHtml(t("afpNoTerminal")) + '</li>')) +
      '</ul>';
    positionAirportPanel(el);
    var listEl = el.querySelector(".afp-list");
    if (listEl) {
      if (scrollToNow && rows.length) {
        var nowJ = new Date(Date.now() + 9 * 3600000);
        var nowMin = nowJ.getUTCHours() * 60 + nowJ.getUTCMinutes();
        var idx = 0;
        for (var i = 0; i < rows.length; i++) {
          if (airportFlightMinutes(rows[i]) >= nowMin - 30) { idx = i; break; }
        }
        var target = listEl.children[idx];
        if (target) listEl.scrollTop = Math.max(0, target.offsetTop - listEl.offsetTop);
      } else {
        listEl.scrollTop = prevScroll;
      }
    }
  }

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && airportBoard.id) closeAirportBoard();
  });
  // Starting a walking route from the board closes it so the walk card is visible.
  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("#airportFlightPanel .walk-btn") : null;
    if (b && airportBoard.id) closeAirportBoard();
  });
  window.addEventListener("resize", function () {
    var el = $("airportFlightPanel");
    if (el && !el.hidden) positionAirportPanel(el);
  });


  // ---------- T-63: layer toggle feedback pill + nearby list drawer ----------
  var LF = {
    ja: { list: "一覧", close: "閉じる", empty: "近くに該当する場所がありません", loading: "読み込み中…",
      convOn: "🏪 コンビニ：近くに{n}件", convZoom: "🏪 コンビニ：オン（拡大で表示）", convOff: "🏪 コンビニ：オフにしました",
      toiletOn: "🚻 トイレ：オン（関東{n}か所）", toiletOff: "🚻 トイレ：オフにしました",
      busOn: "🚌 バス：リアルタイムバスと停留所を表示", busOff: "🚌 バス：オフにしました",
      bikeOn: "🚲 シェアサイクル：近くに{n}か所", bikeOff: "🚲 シェアサイクル：オフにしました",
      spotsOn: "★ 観光スポット：{n}か所を表示", spotsOff: "★ 観光スポット：オフにしました",
      ticsOn: "ℹ 観光案内所：{n}か所を表示", ticsOff: "ℹ 観光案内所：オフにしました",
      convTitle: "近くのコンビニ", toiletTitle: "近くのトイレ", busTitle: "近くのバス停", bikeTitle: "近くのシェアサイクル", spotsTitle: "近くの観光スポット", ticsTitle: "近くの観光案内所",
      toiletGeneric: "トイレ", convGeneric: "コンビニ", busGeneric: "バス停", bikeGeneric: "シェアサイクルポート" },
    en: { list: "List", close: "Close", empty: "No matching places nearby", loading: "Loading…",
      convOn: "🏪 Stores: {n} nearby shown", convZoom: "🏪 Stores: on (zoom in to see)", convOff: "🏪 Stores: turned off",
      toiletOn: "🚻 Toilets: on ({n} in Kanto)", toiletOff: "🚻 Toilets: turned off",
      busOn: "🚌 Buses: live buses and stops shown", busOff: "🚌 Buses: turned off",
      bikeOn: "🚲 Bike share: {n} ports nearby", bikeOff: "🚲 Bike share: turned off",
      spotsOn: "★ Sightseeing spots: showing {n} spots", spotsOff: "★ Sightseeing spots: turned off",
      ticsOn: "ℹ Info centers: showing {n}", ticsOff: "ℹ Info centers: turned off",
      convTitle: "Nearby convenience stores", toiletTitle: "Nearby toilets", busTitle: "Nearby bus stops", bikeTitle: "Nearby bike share ports", spotsTitle: "Nearby sightseeing spots", ticsTitle: "Nearby tourist information centers",
      toiletGeneric: "Toilet", convGeneric: "Convenience store", busGeneric: "Bus stop", bikeGeneric: "Bike share port" },
    "zh-TW": { list: "清單", close: "關閉", empty: "附近沒有符合的地點", loading: "載入中…",
      convOn: "🏪 便利商店：附近顯示 {n} 家", convZoom: "🏪 便利商店：已開啟（放大到 14 以上顯示）", convOff: "🏪 便利商店：已關閉",
      toiletOn: "🚻 廁所：已開啟（關東 {n} 處）", toiletOff: "🚻 廁所：已關閉",
      busOn: "🚌 公車：顯示即時公車與站牌", busOff: "🚌 公車：已關閉",
      bikeOn: "🚲 共享單車：附近 {n} 個借還站", bikeOff: "🚲 共享單車：已關閉",
      spotsOn: "★ 觀光景點：已顯示 {n} 個景點", spotsOff: "★ 觀光景點：已關閉",
      ticsOn: "ℹ 觀光服務處：已顯示 {n} 處", ticsOff: "ℹ 觀光服務處：已關閉",
      convTitle: "附近的便利商店", toiletTitle: "附近的廁所", busTitle: "附近的公車站", bikeTitle: "附近的共享單車借還站", spotsTitle: "附近的觀光景點", ticsTitle: "附近的觀光服務處",
      toiletGeneric: "廁所", convGeneric: "便利商店", busGeneric: "公車站", bikeGeneric: "共享單車借還站" },
    "zh-CN": { list: "列表", close: "关闭", empty: "附近没有符合的地点", loading: "加载中…",
      convOn: "🏪 便利店：附近显示 {n} 家", convZoom: "🏪 便利店：已开启（放大到 14 以上显示）", convOff: "🏪 便利店：已关闭",
      toiletOn: "🚻 厕所：已开启（关东 {n} 处）", toiletOff: "🚻 厕所：已关闭",
      busOn: "🚌 公交：显示实时公交与站点", busOff: "🚌 公交：已关闭",
      bikeOn: "🚲 共享单车：附近 {n} 个站点", bikeOff: "🚲 共享单车：已关闭",
      spotsOn: "★ 观光景点：已显示 {n} 个景点", spotsOff: "★ 观光景点：已关闭",
      ticsOn: "ℹ 旅游咨询处：已显示 {n} 处", ticsOff: "ℹ 旅游咨询处：已关闭",
      convTitle: "附近的便利店", toiletTitle: "附近的厕所", busTitle: "附近的公交站", bikeTitle: "附近的共享单车站点", spotsTitle: "附近的观光景点", ticsTitle: "附近的旅游咨询处",
      toiletGeneric: "厕所", convGeneric: "便利店", busGeneric: "公交站", bikeGeneric: "共享单车站点" },
    ko: { list: "목록", close: "닫기", empty: "근처에 해당하는 장소가 없습니다", loading: "불러오는 중…",
      convOn: "🏪 편의점: 근처 {n}곳 표시", convZoom: "🏪 편의점: 켜짐(줌 14 이상에서 표시)", convOff: "🏪 편의점: 껐습니다",
      toiletOn: "🚻 화장실: 켜짐(간토 {n}곳)", toiletOff: "🚻 화장실: 껐습니다",
      busOn: "🚌 버스: 실시간 버스와 정류장 표시", busOff: "🚌 버스: 껐습니다",
      bikeOn: "🚲 공유 자전거: 근처 {n}곳", bikeOff: "🚲 공유 자전거: 껐습니다",
      spotsOn: "★ 관광 명소: {n}곳 표시", spotsOff: "★ 관광 명소: 껐습니다",
      ticsOn: "ℹ 관광안내소: {n}곳 표시", ticsOff: "ℹ 관광안내소: 껐습니다",
      convTitle: "근처 편의점", toiletTitle: "근처 화장실", busTitle: "근처 버스 정류장", bikeTitle: "근처 공유 자전거", spotsTitle: "근처 관광 명소", ticsTitle: "근처 관광안내소",
      toiletGeneric: "화장실", convGeneric: "편의점", busGeneric: "버스 정류장", bikeGeneric: "공유 자전거 대여소" }
  };
  function lfT(k, params) {
    var d = LF[currentLang] || LF.ja;
    var s = d[k] !== undefined ? d[k] : LF.ja[k];
    if (params) Object.keys(params).forEach(function (p) { s = s.split("{" + p + "}").join(params[p]); });
    return s;
  }
  var lfPill = null, lfTimer = null, lfLayer = null, lfDrawer = null;
  function lfEnsurePill() {
    if (lfPill) return lfPill;
    lfPill = document.createElement("div");
    lfPill.id = "layerFeedback";
    lfPill.className = "layer-feedback";
    lfPill.hidden = true;
    lfPill.setAttribute("role", "status");
    lfPill.innerHTML = '<span class="lf-text"></span><button type="button" class="lf-list"></button><button type="button" class="lf-close">✕</button>';
    ($("appShell") || document.body).appendChild(lfPill);
    lfPill.querySelector(".lf-close").addEventListener("click", function () { lfPill.hidden = true; });
    lfPill.querySelector(".lf-list").addEventListener("click", function () { if (lfLayer) lfOpenList(lfLayer); });
    return lfPill;
  }
  function lfCenter() {
    if (state.map) { var c = state.map.getCenter(); return { lat: c.lat, lng: c.lng }; }
    return { lat: 35.698, lng: 139.705 };
  }
  function lfFmtDist(m) { return m >= 1000 ? (m / 1000).toFixed(1) + " km" : Math.round(m) + " m"; }
  function lfNearest(items, n) {
    var c = lfCenter();
    return items.map(function (it) { it.d = hav(c.lat, c.lng, it.lat, it.lng); return it; })
      .sort(function (a, b) { return a.d - b.d; }).slice(0, n || 10);
  }
  function lfBrandLabel(key) {
    for (var j = 0; j < CONV_BRANDS.length; j++) if (CONV_BRANDS[j].key === key && CONV_BRANDS[j].label) return CONV_BRANDS[j].label;
    return "";
  }
  // returns {items:[{name,lat,lng,open}], total, pending}
  function lfCollect(layer) {
    var out = { items: [], total: 0, pending: false };
    if (layer === "conv") {
      if (!conv.items) { out.pending = true; loadConvStores(); return out; }
      conv.items.forEach(function (s) {
        if (s[2] === 1) return; // supermarkets listed separately on map; keep list to convenience stores
        var nm = currentLang === "ja" && s[4] ? s[4] : (lfBrandLabel(s[3]) || (currentLang === "ja" ? s[4] : "") || lfT("convGeneric"));
        if (currentLang !== "ja" && !lfBrandLabel(s[3]) && s[4] && /^[\x20-\x7e]+$/.test(s[4])) nm = s[4];
        out.items.push({ name: nm, lng: s[0], lat: s[1], raw: s });
      });
      out.total = out.items.length;
    } else if (layer === "toilet") {
      if (!toilets.items) { out.pending = true; loadToilets().catch(function () {}); return out; }
      toilets.items.forEach(function (tl) {
        out.items.push({ name: toiletName(tl), lng: tl.lng, lat: tl.lat, idx: tl.idx, tl: tl });
      });
      out.total = toilets.items.length;
    } else if (layer === "spots") {
      var visibleSpots = visibleTouristSpots();
      visibleSpots.forEach(function (sp) { out.items.push({ name: spotName(sp), lng: sp.lng, lat: sp.lat, spot: sp }); });
      out.total = visibleSpots.length;
    } else if (layer === "tics") {
      var tl2 = ticList() || [];
      tl2.forEach(function (tc) { out.items.push({ name: ticName(tc), lng: tc.lng, lat: tc.lat, tic: tc }); });
      out.total = tl2.length;
      if (!tl2.length) out.pending = true;
    } else if (layer === "bike" || layer === "bus") {
      var lm = window.DKT_LASTMILE && window.DKT_LASTMILE.layerItems ? window.DKT_LASTMILE.layerItems(layer) : null;
      if (!lm) { out.pending = true; return out; }
      out.items = lm; out.total = lm.length;
      if (!lm.length) out.pending = true;
    }
    return out;
  }
  function lfMessage(layer, on) {
    if (!on && layer === "manhole") return ({ ja: "🕳️ マンホールカード：オフにしました", en: "🕳️ Manhole Cards: turned off", "zh-TW": "🕳️ 人孔蓋卡：已關閉", "zh-CN": "🕳️ 井盖卡：已关闭", ko: "🕳️ 맨홀 카드: 꺼짐" })[currentLang] || "🕳️ マンホールカード：オフにしました";
    if (!on) return lfT(layer + "Off");
    var c = lfCollect(layer);
    if (layer === "conv") {
      if (state.map && state.map.getZoom() < 14) return lfT("convZoom");
      if (c.pending) return lfT("convOn", { n: "…" });
      return lfT("convOn", { n: lfNearest(c.items.slice(), 1e9).filter(function (x) { return x.d <= 1500; }).length });
    }
    if (layer === "toilet") return lfT("toiletOn", { n: c.pending ? "…" : c.total.toLocaleString() });
    if (layer === "bus") return lfT("busOn");
    if (layer === "bike") {
      if (c.pending) return lfT("bikeOn", { n: "…" });
      return lfT("bikeOn", { n: lfNearest(c.items.slice(), 1e9).filter(function (x) { return x.d <= 1500; }).length });
    }
    if (layer === "spots") return lfT("spotsOn", { n: visibleTouristSpots().length });
    if (layer === "tics") return lfT("ticsOn", { n: c.total || 288 });
    if (layer === "manhole") return ({ ja: "🕳️ マンホールカード", en: "🕳️ Manhole Cards", "zh-TW": "🕳️ 人孔蓋卡", "zh-CN": "🕳️ 井盖卡", ko: "🕳️ 맨홀 카드" })[currentLang] || "🕳️ マンホールカード";
    return "";
  }
  function lfPlace() {
    if (!lfPill) return;
    var bottom = 0;
    var ribbon = document.getElementById("questRibbon");
    var modes = document.getElementById("hudModesWrap") || document.getElementById("hudModes");
    var ref = (ribbon && !ribbon.hidden && ribbon.getBoundingClientRect().height > 0) ? ribbon : modes;
    if (ref) bottom = ref.getBoundingClientRect().bottom;
    if (!bottom) { var ht = document.querySelector(".hud-top"); if (ht) bottom = ht.getBoundingClientRect().bottom; }
    lfPill.style.top = Math.round(bottom + 6) + "px";
    // T-65: unified top stack decides the final row (below the manhole row, above GPS)
    if (window.DKT_TOP_LAYOUT) window.DKT_TOP_LAYOUT();
    var reserve = 8;
    var tools = document.querySelector(".map-tools");
    if (tools && getComputedStyle(tools).display !== "none") {
      var tr = tools.getBoundingClientRect();
      if (tr.width > 0 && tr.left < window.innerWidth) reserve = Math.max(8, Math.round(window.innerWidth - tr.left + 6));
    }
    lfPill.style.right = reserve + "px";
    lfPill.style.maxWidth = "calc(100vw - " + (reserve + 8) + "px)";
  }

  function lfShow(layer, on) {
    lfEnsurePill();
    lfLayer = on ? layer : null;
    lfPill.dataset.layer = layer;
    lfPill.dataset.on = on ? "1" : "0";
    lfPill.querySelector(".lf-text").textContent = lfMessage(layer, on);
    var lb = lfPill.querySelector(".lf-list");
    lb.textContent = lfT("list");
    lb.hidden = !on;
    lfPill.querySelector(".lf-close").setAttribute("aria-label", lfT("close"));
    lfPill.hidden = false;
    lfPlace();
    if (lfTimer) clearTimeout(lfTimer);
    lfTimer = null;
    // T-71: while any layer is on, its status + list pill stays visible until the
    // user closes it (x) or turns the layer off (it used to auto-hide after 3.5s).
    if (!on) lfTimer = setTimeout(function () { if (lfPill) lfPill.hidden = true; }, 3500);
    // T-71: no separate list button for tourist information centers.
    if (layer === "tics") lb.hidden = true;
    if (!on && lfDrawer && !lfDrawer.hidden && lfDrawer.dataset.layer === layer) lfDrawer.hidden = true;
    if (on) {
      // refresh counts once async data arrives
      var tries = 0;
      var iv = setInterval(function () {
        tries++;
        if (!lfPill || lfPill.hidden || lfLayer !== layer || tries > 20) { clearInterval(iv); return; }
        var c = lfCollect(layer);
        if (!c.pending) { lfPill.querySelector(".lf-text").textContent = lfMessage(layer, true); lfPlace(); clearInterval(iv); }
      }, 500);
    }
  }
  function lfEnsureDrawer() {
    if (lfDrawer) return lfDrawer;
    lfDrawer = document.createElement("div");
    lfDrawer.id = "layerListDrawer";
    lfDrawer.className = "layer-list-drawer";
    lfDrawer.hidden = true;
    lfDrawer.innerHTML = '<button type="button" class="sheet-grab lld-grab"><span></span></button><div class="lld-head"><span class="lld-title"></span><button type="button" class="lld-close">✕</button></div><div class="lld-body"></div>';
    ($("appShell") || document.body).appendChild(lfDrawer);
    lfDrawer.querySelector(".lld-close").addEventListener("click", function () { lfDrawer.hidden = true; });
    lfDrawer.querySelector(".lld-grab").addEventListener("click", function () { lfDrawer.hidden = true; });
    return lfDrawer;
  }
  function lfOpenItem(layer, it) {
    if (!state.map) return;
    var z = Math.max(state.map.getZoom(), layer === "spots" || layer === "tics" ? 14 : 15.5);
    state.map.flyTo({ center: [it.lng, it.lat], zoom: z, speed: 1.6 });
    setTimeout(function () {
      try {
        if (layer === "toilet" && it.idx != null) openToiletPopup(it.idx);
        else if (layer === "spots" && it.spot) openSpotCard(it.spot);
        else if (layer === "tics" && it.tic) openTicCard(it.tic, it.tic.existingKey || null);
        else if (layer === "bike" && window.DKT_LASTMILE && window.DKT_LASTMILE.openBike) window.DKT_LASTMILE.openBike(it.raw);
        else if (layer === "bus" && window.DKT_LASTMILE && window.DKT_LASTMILE.openBusStop) window.DKT_LASTMILE.openBusStop(it);
        else if (layer === "conv" && it.raw) {
          openConvPopup([it.raw[0], it.raw[1]], convPropsFromItem(it.raw));
        }
      } catch (e) {}
    }, 900);
  }
  // T-69: compact neon badges in the nearby toilets list
  function toiletListBadgesHtml(tl) {
    var f = tl.flags || "";
    var out = [];
    if (f.indexOf("w") >= 0) out.push('<i class="lld-tb access" title="' + escHtml(t("toiletW")) + '">♿</i>');
    if (f.indexOf("b") >= 0) out.push('<i class="lld-tb" title="' + escHtml(t("toiletB")) + '">👶</i>');
    if (tl.lv) out.push('<i class="lld-tb floor">' + escHtml(tl.lv) + '</i>');
    if (tl.gate === "in" || tl.gate === "out") out.push('<i class="lld-tb gate">' + escHtml(t(tl.gate === "in" ? "toiletGateIn" : "toiletGateOut")) + '</i>');
    return out.length ? '<span class="lld-tbadges">' + out.join("") + '</span>' : "";
  }

  function lfOpenList(layer) {
    if (layer === "manhole") { if (window.DKT_PHOTOS && window.DKT_PHOTOS.openBrowser) window.DKT_PHOTOS.openBrowser(); return; }
    lfEnsureDrawer();
    lfDrawer.dataset.layer = layer;
    lfDrawer.querySelector(".lld-title").textContent = lfT(layer + "Title");
    lfDrawer.querySelector(".lld-close").setAttribute("aria-label", lfT("close"));
    lfDrawer.querySelector(".lld-grab").setAttribute("aria-label", lfT("close"));
    var body = lfDrawer.querySelector(".lld-body");
    var c = lfCollect(layer);
    body.innerHTML = "";
    if (c.pending) body.innerHTML = '<div class="lld-empty">' + escHtml(lfT("loading")) + '</div>';
    else {
      var near = lfNearest(c.items, 10);
      if (!near.length) body.innerHTML = '<div class="lld-empty">' + escHtml(lfT("empty")) + '</div>';
      near.forEach(function (it) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "lld-item";
        b.innerHTML = '<span class="lld-name">' + escHtml(it.name) + (layer === "toilet" && it.tl ? toiletListBadgesHtml(it.tl) : "") + '</span><span class="lld-dist">' + escHtml(lfFmtDist(it.d)) + '</span>';
        b.addEventListener("click", function () { lfDrawer.hidden = true; lfOpenItem(layer, it); });
        body.appendChild(b);
      });
    }
    lfDrawer.hidden = false;
    if (lfTimer) clearTimeout(lfTimer);
    if (c.pending) setTimeout(function () { if (lfDrawer && !lfDrawer.hidden && lfDrawer.dataset.layer === layer) lfOpenList(layer); }, 800);
  }
  window.addEventListener("resize", function () { if (lfPill && !lfPill.hidden) lfPlace(); });
  window.DKT_LAYER_FEEDBACK = { show: lfShow, place: lfPlace };

  // T-71: status pills placement outside the top button rows.
  function t71PlaceStatusPills(lf, toast) {
    var desktop = window.innerWidth >= 900;
    var quest = document.getElementById("questRibbon");
    var questShown = quest && !quest.hidden && getComputedStyle(quest).display !== "none";
    var pills = [lf, toast].filter(function (el) { return el && !el.hidden && getComputedStyle(el).display !== "none"; });
    [lf, toast].forEach(function (el) { if (el && pills.indexOf(el) < 0) el.classList.remove("t71-side"); });
    if (!pills.length) return;
    if (desktop) {
      var lb = document.getElementById("legendBtn");
      var y = lb ? lb.getBoundingClientRect().top + 1 : 150;
      var first = true;
      pills.forEach(function (el) {
        el.classList.add("t71-side");
        el.style.setProperty("left", (first && lb ? Math.round(lb.getBoundingClientRect().right + 8) : 16) + "px", "important");
        if (!first) el.style.setProperty("left", "16px", "important");
        first = false;
        el.style.setProperty("right", "auto", "important");
        el.style.setProperty("top", Math.round(y) + "px", "important");
        el.style.setProperty("max-width", "340px", "important");
        y = el.getBoundingClientRect().bottom + 6;
      });
      return;
    }
    // mobile: at most 2 button rows. If the sightseeing row is hidden, the pill
    // may use row 2 (default stacking). Otherwise dock pills above the bottom HUD.
    if (!questShown) {
      pills.forEach(function (el) {
        el.classList.remove("t71-side");
        el.style.removeProperty("left");
        el.style.removeProperty("max-width");
      });
      return;
    }
    var hb = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hud-bottom-h")) || 240;
    var yb = window.innerHeight - hb - 8;
    // sit above the legend button / OSM chip row so nothing overlaps
    var lgb = document.getElementById("legendBtn");
    if (lgb && getComputedStyle(lgb).visibility !== "hidden") {
      var lr = lgb.getBoundingClientRect();
      if (lr.height > 0) yb = Math.min(yb, lr.top - 6);
    }
    var oc = document.getElementById("osmAttrib");
    if (oc) { var orr = oc.getBoundingClientRect(); if (orr.height > 0) yb = Math.min(yb, orr.top - 6); }
    pills.slice().reverse().forEach(function (el) {
      el.classList.add("t71-side");
      var h = el.getBoundingClientRect().height || 28;
      yb -= h;
      el.style.setProperty("left", "8px", "important");
      el.style.setProperty("right", "auto", "important");
      el.style.setProperty("top", Math.round(yb) + "px", "important");
      el.style.setProperty("max-width", "calc(100vw - 64px)", "important");
      yb -= 6;
    });
  }

  // T-65: stack every top floating bar vertically with no overlap.
  // Order below .hud-top (title / modes / tourism ribbon / manhole row):
  //   layer feedback pill -> GPS tracking panel -> store toast.
  // Each visible bar sits 6px under the previous visible bar.
  (function setupTopHudLayout() {
    var GAP = 6;
    var busy = false;
    function shown(el) {
      if (!el || el.hidden) return false;
      var cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return false;
      var r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }
    function setTop(el, v) {
      var px = Math.round(v) + "px";
      if (el.style.getPropertyValue("top") !== px || el.style.getPropertyPriority("top") !== "important") {
        el.style.setProperty("top", px, "important");
      }
    }
    function layoutTopHud() {
      if (busy) return;
      busy = true;
      try {
        var top = document.querySelector(".hud-top");
        if (!top) return;
        var cursor = top.getBoundingClientRect().bottom;
        var lf = document.getElementById("layerFeedback");
        var gps = document.getElementById("gpsLivePill");
        var toast = document.getElementById("convToast");
        if (shown(lf)) {
          setTop(lf, cursor + GAP);
          cursor = lf.getBoundingClientRect().bottom;
        }
        if (shown(gps)) {
          setTop(gps, cursor + GAP);
          cursor = gps.getBoundingClientRect().bottom;
        } else if (gps && gps.style.getPropertyPriority("top") === "important") {
          gps.style.removeProperty("top");
        }
        if (shown(toast)) {
          setTop(toast, cursor + GAP);
        }
        // T-71: keep the top button area within 1 row (desktop) / 2 rows (mobile):
        // status pills (layer feedback, store toast) leave the top stack.
        t71PlaceStatusPills(lf, toast);
        // Right-side tools follow the GPS panel top when it is shown, else the HUD bottom.
        var tools = document.querySelector(".map-tools");
        if (tools) {
          var toolsTop = shown(gps) ? gps.getBoundingClientRect().top : top.getBoundingClientRect().bottom + 7;
          setTop(tools, toolsTop);
        }
      } finally { busy = false; }
    }
    window.DKT_TOP_LAYOUT = layoutTopHud;
    var scheduled = false;
    function schedule() {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(function () { scheduled = false; layoutTopHud(); });
    }
    if (window.MutationObserver) {
      var mo = new MutationObserver(schedule);
      var htEl = document.querySelector(".hud-top");
      if (htEl) mo.observe(htEl, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "class"] });
      ["layerFeedback", "gpsLivePill", "convToast"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) mo.observe(el, { attributes: true, attributeFilter: ["hidden", "class"] });
      });
    }
    if (window.ResizeObserver) {
      var ht = document.querySelector(".hud-top");
      if (ht) new ResizeObserver(schedule).observe(ht);
    }
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    schedule();
    setTimeout(layoutTopHud, 600);
    setTimeout(layoutTopHud, 1600);
  })();
  // ---------- T-72: train dot / airplane tap interactions ----------
  // Everything here is on-demand: handlers run only on click, and the follow /
  // refresh timers exist only while a mini card is open.
  var TAP_I18N = {
    ja: { tapTrain: "列車情報", tapFlight: "フライト情報", tapNext: "次の駅", tapAt: "停車駅", tapToward: "{st}方面", tapFrom: "前の駅", tapOnTime: "定刻", tapDelay: "遅延 +{m}分", tapDelayLine: "路線遅延 約{m}分", tapLive: "リアルタイム", tapEst: "時刻表推算", tapFollow: "列車を追従", tapFollowing: "追従中（地図操作で解除）", tapClose: "閉じる", tapCollapse: "縮小・展開" },
    en: { tapTrain: "Train info", tapFlight: "Flight info", tapNext: "Next station", tapAt: "At station", tapToward: "Toward {st}", tapFrom: "Previous station", tapOnTime: "On time", tapDelay: "Delayed +{m} min", tapDelayLine: "Line delay ~{m} min", tapLive: "Live", tapEst: "Timetable estimate", tapFollow: "Follow train", tapFollowing: "Following (move map to stop)", tapClose: "Close", tapCollapse: "Collapse or expand" },
    "zh-TW": { tapTrain: "列車資訊", tapFlight: "航班資訊", tapNext: "下一站", tapAt: "停靠站", tapToward: "往{st}方向", tapFrom: "前一站", tapOnTime: "準點", tapDelay: "誤點 +{m} 分", tapDelayLine: "路線誤點約 {m} 分", tapLive: "即時資料", tapEst: "時刻表推算", tapFollow: "鏡頭跟隨", tapFollowing: "跟隨中（操作地圖即解除）", tapClose: "關閉", tapCollapse: "縮小或展開" },
    "zh-CN": { tapTrain: "列车信息", tapFlight: "航班信息", tapNext: "下一站", tapAt: "停靠站", tapToward: "往{st}方向", tapFrom: "前一站", tapOnTime: "准点", tapDelay: "晚点 +{m} 分", tapDelayLine: "线路晚点约 {m} 分", tapLive: "实时数据", tapEst: "时刻表推算", tapFollow: "镜头跟随", tapFollowing: "跟随中（操作地图即解除）", tapClose: "关闭", tapCollapse: "缩小或展开" },
    ko: { tapTrain: "열차 정보", tapFlight: "항공편 정보", tapNext: "다음 역", tapAt: "정차역", tapToward: "{st} 방면", tapFrom: "이전 역", tapOnTime: "정시", tapDelay: "지연 +{m}분", tapDelayLine: "노선 지연 약 {m}분", tapLive: "실시간", tapEst: "시간표 추정", tapFollow: "열차 따라가기", tapFollowing: "따라가는 중(지도 조작 시 해제)", tapClose: "닫기", tapCollapse: "접기 또는 펼치기" }
  };
  function tt(key, params) {
    var d = TAP_I18N[currentLang] || TAP_I18N.ja;
    var str = d[key] !== undefined ? d[key] : TAP_I18N.ja[key];
    if (params) Object.keys(params).forEach(function (k) { str = str.split("{" + k + "}").join(String(params[k])); });
    return str;
  }

  var tapCard = null;          // DOM element
  var tapSel = null;           // { type: "train", tid } | { type: "flight", key, props, coord } | { type: "bus", key, props, coord }
  var tapFollow = false;
  var tapFollowTimer = null;
  var tapRefreshTimer = null;
  var tapCollapsed = false;
  var tapStationNames = null;
  var tapRwLines = null;

  function tapBuildIndexes() {
    if (tapStationNames || !state.index || !state.index.operators) return;
    tapStationNames = {};
    tapRwLines = {};
    state.index.operators.forEach(function (op) {
      (op.lines || []).forEach(function (ln) {
        (ln.rws || []).forEach(function (raw) { var r = rail.railway(raw); if (!tapRwLines[r]) tapRwLines[r] = { op: op.id, line: ln.name, color: ln.color || "" }; });
        (ln.stations || []).forEach(function (st) {
          (st.ids || []).forEach(function (id) { if (!tapStationNames[id]) tapStationNames[id] = st.n; });
        });
      });
    });
  }
  function tapStationName(id) {
    if (!id) return "";
    tapBuildIndexes();
    var key = String(id).replace(/^odpt\.Station:/, "");
    var n = tapStationNames && (tapStationNames[key] || tapStationNames[ODPT_STATION_ALIASES[key]]);
    return n ? trSt(n) : "";
  }
  function tapLineForRw(rw) {
    tapBuildIndexes();
    if (!rw || !tapRwLines) return null;
    return tapRwLines[rail.railway(rw)] || null;
  }

  // ---- resolve the tapped train from its feature id ----
  function tapFindHybridRun(tid) {
    var hb = state.odpt.hybrid;
    var parts = tid.split("|");
    var runs = hb.activeRuns || [];
    for (var i = 0; i < runs.length; i++) {
      var r = runs[i];
      if (String(r[0]) === parts[1] && String(r[1]) === parts[2] && String(r[2]) === parts[3]) return r;
    }
    return null;
  }
  function tapHybridSegment(run) {
    var hb = state.odpt.hybrid;
    var pat = hb.pats[run[2]];
    var m = jstTimeInfo().min;
    var t0 = run[1];
    if (m < 180 && t0 >= 1200) m += 1440;
    var elapsed = Math.max(0, m - t0 - hybridDelayMin(hb, run[2]));
    var acc = 0, prevSt = pat[0];
    for (var k = 1; k < pat.length; k += 2) {
      var dt = pat[k], nextSt = pat[k + 1];
      if (elapsed <= acc + dt) {
        var dwell = Math.min(0.2, dt * 0.18);
        // T-74: timetable arrival at the next station = departure t0 + minutes up to segment end.
        return { prev: prevSt, next: nextSt, atStation: (elapsed - acc) <= dwell, arrMin: t0 + acc + dt };
      }
      acc += dt;
      prevSt = nextSt;
    }
    return { prev: prevSt, next: null, atStation: true };
  }
  // ---- T-76: live trains show the same next-station arrival time as estimated trains ----
  var tapLiveHybridIndex = null;
  var tapLiveStationData = Object.create(null);

  function tapNormStation(id) {
    var key = rail.train(id);
    return ODPT_STATION_ALIASES[key] || key;
  }
  function tapLiveDiff(a, b) {
    var d = (((a - b) % 1440) + 1440) % 1440;
    return d >= 720 ? d - 1440 : d;
  }
  function tapLiveChooser(nowMin, delay) {
    var best = null;
    return {
      add: function (scheduled, exact) {
        if (typeof scheduled !== "number" || !isFinite(scheduled)) return;
        var adjusted = scheduled + delay;
        var diff = tapLiveDiff(adjusted, nowMin);
        if (diff < -2 || diff > 12) return;
        var rank = (exact ? 0 : 1000) + (diff >= -1 ? 0 : 100) + Math.abs(diff);
        if (!best || rank < best.rank) best = { rank: rank, time: ((adjusted % 1440) + 1440) % 1440 };
      },
      value: function () { return best ? best.time : null; }
    };
  }
  function tapGetLiveHybridIndex(hb, runs) {
    if (tapLiveHybridIndex && tapLiveHybridIndex.pats === hb.pats && tapLiveHybridIndex.runs === runs) return tapLiveHybridIndex;
    var byPat = [], arrivals = Object.create(null);
    for (var i = 0; i < runs.length; i++) {
      var pi = runs[i][2];
      (byPat[pi] || (byPat[pi] = [])).push(runs[i]);
    }
    var names = hb.stIds.map(tapNormStation);
    for (var p = 0; p < hb.pats.length; p++) {
      if (!byPat[p]) continue;
      var pat = hb.pats[p], acc = 0;
      for (var k = 1; k < pat.length; k += 2) {
        acc += pat[k];
        var id = names[pat[k + 1]];
        if (!id) continue;
        (arrivals[id] || (arrivals[id] = [])).push([p, k + 1, acc]);
      }
    }
    tapLiveHybridIndex = { pats: hb.pats, runs: runs, byPat: byPat, arrivals: arrivals, names: names };
    return tapLiveHybridIndex;
  }
  function tapLiveStationFile(id) {
    if (!id) return null;
    var entry = tapLiveStationData[id];
    if (entry) {
      if (!entry.failed || Date.now() - entry.failed < 60000) return entry.file || null;
    }
    entry = tapLiveStationData[id] = { file: null, failed: 0 };
    if (!stFileCache[id]) {
      stFileCache[id] = fetch("data/st/" + encodeURIComponent(id) + ".json")
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .catch(function (e) { delete stFileCache[id]; throw e; });
    }
    var current = entry;
    stFileCache[id].then(function (file) {
      current.file = file;
    }, function () {
      current.failed = Date.now();
    }).then(function () {
      if (!tapSel || tapSel.type !== "train" || !tapCard || tapCard.hidden || tapSel.tid.indexOf("h|") === 0) return;
      var rec = (state.odpt.trainMap || {})[tapSel.tid.slice(2)];
      if (rec && (tapNormStation(rec.toId) === id || tapNormStation(rec.fromId) === id)) renderTrainTapCard();
    });
    return null;
  }
  function tapLiveStationRows(file, nowMin) {
    if (!file || !file.s || !file.c) return [];
    var S = file.s, out = [];
    function calAt(offset) {
      var d = new Date(Date.now() + 9 * 3600000 + offset * 86400000);
      var dw = d.getUTCDay(), mon = d.getUTCMonth(), day = d.getUTCDate();
      if (dw === 6) return "Saturday";
      if (dw === 0 || (mon === 11 && day >= 30) || (mon === 0 && day <= 3)) return "Holiday";
      return "Weekday";
    }
    var offsets = [0];
    if (nowMin < 180) offsets.push(-1);
    if (nowMin >= 1420) offsets.push(1);
    offsets.forEach(function (off) {
      calKeysFor(calAt(off)).forEach(function (key) {
        (file.c[key] || []).forEach(function (r) {
          if (!r || typeof r[0] !== "number") return;
          var m = r[0] + off * 1440;
          if (m < nowMin - 180 || m > nowMin + 180) return;
          out.push({ m: m, dir: S[r[5]] || "", dest: String(S[r[3]] || ""), destEn: String(S[r[4]] || ""),
            t: S[r[6]] || "", pt: S[r[7]] || "" });
        });
      });
    });
    return out;
  }
  function tapLiveBoardArrival(rec, from, to, rw, nowMin, delay) {
    var toFile = tapLiveStationFile(to);
    var fromFile = from ? tapLiveStationFile(from) : null;
    if (!toFile) return null;
    // Delayed trains may have been scheduled well before now.
    var rows = tapLiveStationRows(toFile, nowMin - delay);
    var prev = tapLiveStationRows(fromFile, nowMin - delay);
    var liveIds = [rail.train(rec.id || "")];
    if (rec.trainNumber) liveIds.push(rail.train(rw + "." + rec.trainNumber));
    var prevByTrain = Object.create(null);
    prev.forEach(function (r) {
      if (r.t) (prevByTrain[r.t] || (prevByTrain[r.t] = [])).push(r);
    });

    var directions = Object.create(null), reverseDirections = Object.create(null);
    rows.forEach(function (r) {
      var ps = r.t && prevByTrain[r.t];
      if (!ps) return;
      ps.forEach(function (p) {
        var travel = r.m - p.m;
        if (travel >= 0 && travel <= 45) directions[r.dir] = true;
        else if (travel < 0 && travel >= -45) reverseDirections[r.dir] = true;
      });
    });
    var hasDirection = Object.keys(directions).length > 0;

    // If the two stations do not share train identifiers, infer direction from the line order.
    var line = null, fromPos = -1, toPos = -1;
    var idx = state.index || (window.DKT && window.DKT.getIndex && window.DKT.getIndex());
    if (!hasDirection && idx && from) {
      idx.operators.forEach(function (o) {
        (o.lines || []).forEach(function (ln) {
          if (line || !rail.has(ln.rws || [], rw)) return;
          var a = -1, b = -1;
          (ln.stations || []).forEach(function (st, i) {
            (st.ids || []).forEach(function (id) {
              id = tapNormStation(id);
              if (id === from) a = i;
              if (id === to) b = i;
            });
          });
          if (a >= 0 && b >= 0 && a !== b) { line = ln; fromPos = a; toPos = b; }
        });
      });
    }
    function destinationMatches(r) {
      if (!line) return false;
      var pos = -1;
      line.stations.forEach(function (st, i) {
        if (st.n === r.dest.replace(/[〈(（][^〉)）]*[〉)）]/g, "") || (r.destEn && st.en === r.destEn)) pos = i;
      });
      if (pos < 0) return false;
      return toPos > fromPos ? pos >= toPos : pos <= toPos;
    }

    var chooser = tapLiveChooser(nowMin, delay);
    rows.forEach(function (r) {
      var trainRw = rail.railway(rail.train(r.t || "").split(".").slice(0, 2).join("."));
      var toRw = rail.railway(rail.train(to).split(".").slice(0, 2).join("."));
      rw = rail.railway(rw);
      if (rw && rw !== toRw && trainRw && trainRw !== rw) return;
      var exact = (r.t && liveIds.indexOf(rail.train(r.t)) >= 0) || (r.pt && liveIds.indexOf(rail.train(r.pt)) >= 0);
      var matched = hasDirection ? !!directions[r.dir] : (line ? destinationMatches(r) : !from);
      if (exact && hasDirection && !directions[r.dir] && reverseDirections[r.dir]) exact = false;
      if (exact || matched) chooser.add(r.m, !!exact);
    });
    return chooser.value();
  }
  function tapLiveNextArrival(rec) {
    if (!rec || !rec.inTransit || !rec.toId) return null;
    var from = tapNormStation(rec.fromId), to = tapNormStation(rec.toId);
    var rw = rail.railway(rec.rw || "");
    if (!rw) rw = rail.railway(rail.train(to).split(".").slice(0, 2).join("."));
    var ti = jstTimeInfo();
    var delay = Math.round((rec.delaySec || 0) / 60);
    var hb = state.odpt.hybrid;
    if (hb && hb.loaded && hb.cal && hb.pats && hb.stIds) {
      var runs = hb.cal[ti.cal] || [];
      var ix = tapGetLiveHybridIndex(hb, runs);
      var entries = ix.arrivals[to] || [];
      var exact = tapLiveChooser(ti.min, delay), ordered = tapLiveChooser(ti.min, delay);
      for (var i = 0; i < entries.length; i++) {
        var e = entries[i], p = e[0], at = e[1], pat = hb.pats[p];
        var patRw = (hb.patRw || [])[p] || "";
        if (!rail.same(patRw, rw)) continue;
        var chooser = null;
        if (!from || ix.names[pat[at - 2]] === from) chooser = exact;
        else {
          for (var j = at - 4; j >= 0; j -= 2) {
            if (ix.names[pat[j]] === from) { chooser = ordered; break; }
          }
        }
        if (!chooser) continue;
        var list = ix.byPat[p] || [];
        for (var n = 0; n < list.length; n++) chooser.add(list[n][1] + e[2], false);
      }
      var result = exact.value();
      if (result === null) result = ordered.value();
      if (result !== null) return result;
    }
    return tapLiveBoardArrival(rec, from, to, rw, ti.min, delay);
  }

  function tapTrainInfo(tid) {
    if (!tid) return null;
    if (trainTidSuspended(tid)) return null;
    var hb = state.odpt.hybrid;
    if (tid.indexOf("h|") === 0) {
      var run = tapFindHybridRun(tid);
      if (!run) return null;
      var opName = hb.ops[run[0]] || "";
      var rw = (hb.patRw || [])[run[2]] || "";
      var seg = tapHybridSegment(run);
      var ids = hb.stIds || [];
      var pos = evalHybridRunPos(run, jstTimeInfo().min, hb);
      var li = tapLineForRw(rw);
      var dly = hybridDelayMin(hb, run[2]);
      var statusFresh = !!(state.odpt.statusReceivedAt && Date.now() - state.odpt.statusReceivedAt <= 180000);
      return {
        tid: tid, kind: "hyb", op: opName, rw: rw, line: li,
        color: (li && li.color) || ODPT_OP_COLORS[opName] || "#38bdf8",
        prevName: tapStationName(ids[seg.prev]),
        nextName: seg.next !== null && seg.next !== undefined ? tapStationName(ids[seg.next]) : "",
        atStation: seg.atStation,
        nextArrMin: (typeof seg.arrMin === "number" && seg.next !== null && seg.next !== undefined) ? seg.arrMin + (dly > 0 ? dly : 0) : null,
        delayMin: dly > 0 ? dly : 0,
        statusKnown: statusFresh,
        pt: pos ? pos.pt : null
      };
    }
    var rec = (state.odpt.trainMap || {})[tid.slice(2)];
    if (!rec) return null;
    var li2 = tapLineForRw(rec.rw);
    var opForLine = li2 ? li2.op : rec.op;
    return {
      tid: tid, kind: "live", op: rec.op, rw: rec.rw, line: li2, opForLine: opForLine,
      color: (li2 && li2.color) || ODPT_OP_COLORS[rec.op] || rec.color || "#00f0ff",
      prevName: tapStationName(rec.fromId),
      nextName: rec.inTransit ? tapStationName(rec.toId) : "",
      atStation: !rec.inTransit,
      nextArrMin: tapLiveNextArrival(rec),
      delaySec: rec.delaySec,
      statusKnown: typeof rec.delaySec === "number",
      pt: evalTrainPos(rec, performance.now()),
      yokohama: rec.op === "YokohamaMunicipal"
    };
  }

  // ---- ripple ----
  function showTapRipple(lngLat, color) {
    var map = state.map;
    if (!map || !lngLat) return;
    var pt = map.project(lngLat);
    var host = map.getCanvasContainer();
    var el = document.createElement("div");
    el.className = "tap-radar-ripple";
    if (color) el.style.setProperty("--tap-ripple", color);
    el.style.left = pt.x + "px";
    el.style.top = pt.y + "px";
    host.appendChild(el);
    var done = function () { if (el.parentNode) el.parentNode.removeChild(el); };
    el.addEventListener("animationend", done);
    setTimeout(done, 900);
  }

  // ---- highlight layers (created lazily on first tap) ----
  function tapEnsureLayers() {
    var map = state.map;
    if (!map || !state.graph) return;
    if (!map.getSource("tap-line-hl-src")) {
      map.addSource("tap-line-hl-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      var before = map.getLayer("routes-outer-glow") ? "routes-outer-glow" : (map.getLayer("trains-glow") ? "trains-glow" : undefined);
      map.addLayer({ id: "tap-line-hl-glow", type: "line", source: "tap-line-hl-src",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": ["get", "color"], "line-width": 18, "line-blur": 6, "line-opacity": 0.9 } }, before);
      map.addLayer({ id: "tap-line-hl-core", type: "line", source: "tap-line-hl-src",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": ["get", "color"], "line-width": 4.2, "line-opacity": 1 } }, before);
    }
    if (!map.getSource("tap-flight-path-src")) {
      map.addSource("tap-flight-path-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      var beforeP = map.getLayer("haneda-planes-layer") ? "haneda-planes-layer" : undefined;
      map.addLayer({ id: "tap-flight-path-glow", type: "line", source: "tap-flight-path-src",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": "#5ce1e6", "line-width": 6, "line-blur": 4, "line-opacity": 0.28 } }, beforeP);
      map.addLayer({ id: "tap-flight-path", type: "line", source: "tap-flight-path-src",
        layout: { "line-join": "round", "line-cap": "butt" },
        paint: { "line-color": "#9ff6ff", "line-width": 1.8, "line-opacity": 0.85, "line-dasharray": [2, 2.2] } }, beforeP);
    }
  }
  function tapSetLineHighlight(info) {
    var map = state.map;
    tapEnsureLayers();
    var src = map.getSource("tap-line-hl-src");
    if (!src) return;
    var feats = [];
    var rail = (state.graph && state.graph.railGeo && state.graph.railGeo.features) || [];
    if (info && info.line) {
      rail.forEach(function (f) {
        var p = f.properties || {};
        if (p.op === info.line.op && p.line === info.line.line) feats.push(f);
      });
    } else if (info && info.pt) {
      // Railway id unknown (e.g. Yokohama GTFS-RT): highlight the nearest line of the same operator.
      var best = null, bestD = Infinity;
      rail.forEach(function (f) {
        var p = f.properties || {};
        if (info.op && p.op !== info.op) return;
        var c = f.geometry && f.geometry.coordinates;
        if (!c) return;
        for (var i = 0; i < c.length; i++) {
          var d = hav(info.pt[1], info.pt[0], c[i][1], c[i][0]);
          if (d < bestD) { bestD = d; best = f; }
        }
      });
      if (best && bestD < 1500) {
        var bp = best.properties || {};
        rail.forEach(function (f) { var p = f.properties || {}; if (p.op === bp.op && p.line === bp.line) feats.push(f); });
        info.nearLine = { op: bp.op, line: bp.line, color: bp.color };
      }
    }
    src.setData({ type: "FeatureCollection", features: feats.map(function (f) {
      return { type: "Feature", properties: { color: info.color || "#00f0ff" }, geometry: f.geometry };
    }) });
  }
  function tapClearLineHighlight() {
    var src = state.map && state.map.getSource("tap-line-hl-src");
    if (src) src.setData({ type: "FeatureCollection", features: [] });
  }

  // ---- flight path ----
  function tapFlightKey(p) {
    return [p.flightNo || "", p.kind || "", p.scheduled || "", p.homeAirport || ""].join("|");
  }
  function tapAirportCoord(code, terminal) {
    var marks = AIRPORT_MARKS.filter(function (m) { return m.ap === code; });
    if (!marks.length) return null;
    var tn = /(\d)/.exec(String(terminal || ""));
    if (tn) {
      for (var i = 0; i < marks.length; i++) if (marks[i].term === tn[1]) return [marks[i].lng, marks[i].lat];
    }
    var lng = 0, lat = 0;
    marks.forEach(function (m) { lng += m.lng; lat += m.lat; });
    return [lng / marks.length, lat / marks.length];
  }
  function tapUpdateFlightPath() {
    var map = state.map;
    if (!map || !tapSel || tapSel.type !== "flight") return;
    if (tapSel.props && tapSel.props.kind === "dep") { tapClearFlightPath(); return; }
    tapEnsureLayers();
    var src = map.getSource("tap-flight-path-src");
    if (!src) return;
    var ps = map.getSource("haneda-planes-src");
    var coord = tapSel.coord;
    try {
      var data = ps && ps._data;
      if (data && data.features) {
        for (var i = 0; i < data.features.length; i++) {
          if (tapFlightKey(data.features[i].properties || {}) === tapSel.key) { coord = data.features[i].geometry.coordinates; break; }
        }
      }
    } catch (e) {}
    tapSel.coord = coord;
    var p = tapSel.props;
    var ap = tapAirportCoord(p.homeAirport === "NRT" ? "NRT" : "HND", p.terminal);
    if (!ap || !coord) return;
    src.setData({ type: "FeatureCollection", features: [{ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [coord, ap] } }] });
  }
  function tapClearFlightPath() {
    var src = state.map && state.map.getSource("tap-flight-path-src");
    if (src) src.setData({ type: "FeatureCollection", features: [] });
  }

  // ---- card ----
  function tapEnsureCard() {
    if (tapCard) return tapCard;
    var el = document.createElement("div");
    el.id = "tapMiniCard";
    el.className = "tap-mini-card";
    el.setAttribute("role", "dialog");
    el.hidden = true;
    (document.querySelector(".app") || document.body).appendChild(el);
    el.addEventListener("click", function (ev) {
      var tg = ev.target;
      if (tg.closest && (tg.closest(".tap-close") || tg.closest(".tap-grab"))) { closeTapCard(); return; }
    });
    tapCard = el;
    return el;
  }
  function tapRow(label, value, cls, prefixHtml) {
    if (!value) return "";
    return '<div class="tap-row' + (cls ? " " + cls : "") + '"><span class="tap-k">' + escHtml(label) + '</span><span class="tap-v">' + (prefixHtml || "") + escHtml(value) + '</span></div>';
  }
  // T-74/T-76: next-station arrival from the timetable, adjusted for live delay.
  function tapArrLabel(min) {
    if (typeof min !== "number" || !isFinite(min)) return "";
    var m = Math.round(min) % 1440;
    if (m < 0) m += 1440;
    var hh = Math.floor(m / 60), mm = m % 60;
    var hm = (hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm;
    var lang = TAP_I18N[currentLang] ? currentLang : "ja";
    if (lang === "en") return "Arr " + hm;
    if (lang === "zh-TW") return hm + "抵";
    if (lang === "zh-CN") return hm + "到";
    if (lang === "ko") return hm + "착";
    return hm + "着";
  }
  function renderTrainTapCard() {
    var el = tapEnsureCard();
    if (tapSel && tapSel.type === "train" && trainTidSuspended(tapSel.tid)) { closeTapCard(); return; }
    var info = tapSel && tapSel.type === "train" ? tapTrainInfo(tapSel.tid) : null;
    if (!info) { if (tapSel && tapSel.lastInfo) info = tapSel.lastInfo; else { closeTapCard(); return; } }
    else tapSel.lastInfo = info;
    var lineName = info.line ? trLn(info.line.line, null, info.line.op) : (info.nearLine ? trLn(info.nearLine.line, null, info.nearLine.op) : "");
    var dir = (!info.atStation && info.nextName) ? tt("tapToward", { st: info.nextName }) : "";
    var status = "", statusCls = "";
    if (info.kind === "live" && info.statusKnown) {
      if (info.delaySec > 0) { status = tt("tapDelay", { m: Math.max(1, Math.round(info.delaySec / 60)) }); statusCls = "late"; }
      else { status = tt("tapOnTime"); statusCls = "ontime"; }
    } else if (info.kind === "hyb" && info.statusKnown) {
      if (info.delayMin > 0) { status = tt("tapDelayLine", { m: info.delayMin }); statusCls = "late"; }
      else { status = tt("tapOnTime"); statusCls = "ontime"; }
    }
    el.className = "tap-mini-card train" + (tapCollapsed ? " minimized" : "");
    el.style.setProperty("--tap-accent", info.color || "#00f0ff");
    el.innerHTML =
      '<button type="button" class="tap-grab" aria-label="' + escHtml(tt("tapCollapse")) + '"><span></span></button>' +
      '<button type="button" class="tap-close" aria-label="' + escHtml(tt("tapClose")) + '">✕</button>' +
      '<div class="tap-head">' +
        (lineName ? '<span class="tap-line-badge">' + escHtml(lineName) + '</span>' : '') +
        '<span class="tap-kind ' + info.kind + '">' + escHtml(info.kind === "live" ? tt("tapLive") : tt("tapEst")) + '</span>' +
      '</div>' +
      '<div class="tap-body">' +
        (dir ? '<div class="tap-dir">' + escHtml(dir) + '</div>' : '') +
        (info.atStation ? tapRow(tt("tapAt"), info.prevName) : tapRow(tt("tapFrom"), info.prevName) + tapRow(tt("tapNext"), info.nextName, "", (function () {
          var a = (info.kind === "hyb" || info.kind === "live") && typeof info.nextArrMin === "number" ? tapArrLabel(info.nextArrMin) : "";
          return a ? '<span class="tap-arr">' + escHtml(a) + '</span>' : "";
        })())) +
        (status ? '<div class="tap-status ' + statusCls + '">' + escHtml(status) + '</div>' : '') +
      '</div>';
    el.hidden = false;
  }
  function renderFlightTapCard() {
    var el = tapEnsureCard();
    if (!tapSel || tapSel.type !== "flight") return;
    var p = tapSel.props;
    var isDep = p.kind === "dep";
    var homeCode = p.homeAirport === "NRT" ? "NRT" : "HND";
    var hndLbl = trAp(homeCode);
    var otherAp = p.airport && p.airport !== "---" ? trAp(p.airport) : "";
    var routeTxt = otherAp ? (isDep ? (hndLbl + " → " + otherAp) : (otherAp + " → " + hndLbl)) : hndLbl;
    el.className = "tap-mini-card flight" + (tapCollapsed ? " minimized" : "");
    el.style.setProperty("--tap-accent", isDep ? "#ffd166" : "#5ce1e6");
    el.innerHTML =
      '<button type="button" class="tap-grab" aria-label="' + escHtml(tt("tapCollapse")) + '"><span></span></button>' +
      '<button type="button" class="tap-close" aria-label="' + escHtml(tt("tapClose")) + '">✕</button>' +
      '<div class="tap-head">' +
        '<span class="tap-line-badge flight ' + (isDep ? "dep" : "arr") + '">' + escHtml(isDep ? t("planeDep") : t("planeArr")) + '</span>' +
        '<strong class="tap-fn">✈ ' + escHtml(p.flightNo || "") + '</strong>' +
        (p.airline ? '<span class="tap-kind">' + escHtml(trAl(p.airline)) + '</span>' : '') +
      '</div>' +
      '<div class="tap-body">' +
        '<div class="tap-dir">' + escHtml(routeTxt) + (p.terminal ? ' · ' + escHtml(p.terminal) : '') + '</div>' +
        tapRow(t("planeSched"), (p.scheduled && p.scheduled !== "--:--" ? p.scheduled : "") + (p.actual && p.actual !== p.scheduled ? (p.scheduled && p.scheduled !== "--:--" ? " → " : "") + p.actual : "")) +
        tapRow(t("planeAircraft"), p.aircraft) +
        tapRow(t("planeStatus"), p.status ? trFs(p.status) : "") +
      '</div>';
    el.hidden = false;
  }
  function renderBusTapCard() {
    var el = tapEnsureCard();
    if (!tapSel || tapSel.type !== "bus") return;
    var p = tapSel.props || {};
    el.className = "tap-mini-card bus" + (tapCollapsed ? " minimized" : "");
    el.style.setProperty("--tap-accent", "#ffb703");
    el.innerHTML =
      '<button type="button" class="tap-grab" aria-label="' + escHtml(tt("tapClose")) + '"><span></span></button>' +
      '<button type="button" class="tap-close" aria-label="' + escHtml(tt("tapClose")) + '">✕</button>' +
      '<div class="tap-head">' +
        '<span class="tap-line-badge bus">■ ' + escHtml(p.route || p.title || "BUS") + '</span>' +
        (p.busNo ? '<span class="tap-kind">' + escHtml(p.busNo) + '</span>' : '') +
      '</div>' +
      '<div class="tap-body">' +
        (p.termLabel ? '<div class="tap-dir">' + escHtml(tt("tapToward", { st: p.termLabel })) + '</div>' : '') +
        tapRow(p.fromLbl || tt("tapFrom"), p.fromLabel) +
      '</div>';
    el.hidden = false;
  }
  function refreshTapCardLang() {
    if (!tapSel || !tapCard || tapCard.hidden) return;
    if (tapSel.type === "train") renderTrainTapCard();
    else if (tapSel.type === "bus") renderBusTapCard();
    else renderFlightTapCard();
  }

  // ---- lightweight auto-follow (every ~1.9s, never per-frame; stops on user map move without closing card) ----
  function tapCurrentCoord() {
    var map = state.map;
    if (!map || !tapSel) return null;
    if (tapSel.type === "train") {
      var info = tapTrainInfo(tapSel.tid);
      return info && info.pt ? info.pt : null;
    }
    if (tapSel.type === "flight") {
      var ps = map.getSource("haneda-planes-src");
      try {
        var pdata = ps && ps._data;
        if (pdata && pdata.features) {
          for (var i = 0; i < pdata.features.length; i++) {
            if (tapFlightKey(pdata.features[i].properties || {}) === tapSel.key) {
              tapSel.coord = pdata.features[i].geometry.coordinates;
              return tapSel.coord;
            }
          }
        }
      } catch (e) {}
      return tapSel.coord || null;
    }
    if (tapSel.type === "bus") {
      var bs = map.getSource("toei-buses-src");
      try {
        var bdata = bs && bs._data;
        if (bdata && bdata.features) {
          for (var j = 0; j < bdata.features.length; j++) {
            var bp = bdata.features[j].properties || {};
            if (((bp.route || "") + "|" + (bp.busNo || "")) === tapSel.key) {
              tapSel.coord = bdata.features[j].geometry.coordinates;
              return tapSel.coord;
            }
          }
        }
      } catch (e) {}
      return tapSel.coord || null;
    }
    return null;
  }
  function tapFollowStep(first) {
    if (!tapFollow || !tapSel || !state.map || document.hidden) return;
    var pt = tapCurrentCoord();
    if (!pt) return;
    try {
      state.map.easeTo({
        center: pt,
        duration: first ? 650 : 1200,
        easing: function (x) { return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
      });
    } catch (e) {}
  }
  function tapStartFollow() {
    if (compassActive || compassPending) stopCompass(false);
    if (tapFollowTimer) { clearInterval(tapFollowTimer); tapFollowTimer = null; }
    tapFollow = true;
    tapFollowStep(true);
    tapFollowTimer = setInterval(function () { tapFollowStep(false); }, 1900);
  }
  function tapStopFollow() {
    tapFollow = false;
    if (tapFollowTimer) { clearInterval(tapFollowTimer); tapFollowTimer = null; }
  }

  // T-74: tapping a train / live bus / airplane stops GPS live tracking and hides its pill,
  // so GPS follow does not fight the vehicle auto-follow.
  function stopGpsForVehicleTap() {
    if (typeof cancelPendingGpsPermission === "function") cancelPendingGpsPermission();
    if (typeof gps !== "undefined" && gps && gps.on) stopGpsTracking();
    var pill = $("gpsLivePill");
    if (pill) pill.hidden = true;
  }

  function openTrainTapCard(tid, lngLat) {
    if (!state.map || state.map.getZoom() < TRAIN_TAP_MIN_ZOOM) return;
    if (trainTidSuspended(tid)) return;
    closeLayerListDrawer();
    stopGpsForVehicleTap();
    closeTapCard(true);
    tapSel = { type: "train", tid: tid };
    tapCollapsed = false;
    showTapRipple(lngLat, "#7df9ff");
    var info = tapTrainInfo(tid);
    if (!info) { tapSel = null; return; }
    tapSetLineHighlight(info);
    renderTrainTapCard();
    tapStartFollow();
    if (tapRefreshTimer) clearInterval(tapRefreshTimer);
    tapRefreshTimer = setInterval(function () {
      if (tapSel && tapSel.type === "train") renderTrainTapCard();
    }, 5000);
  }
  function openFlightTapCard(props, lngLat) {
    closeLayerListDrawer();
    stopGpsForVehicleTap();
    closeTapCard(true);
    tapSel = { type: "flight", key: tapFlightKey(props), props: props, coord: lngLat };
    tapCollapsed = false;
    var isDep = props.kind === "dep";
    showTapRipple(lngLat, isDep ? "#ffd166" : "#5ce1e6");
    if (isDep) {
      tapClearFlightPath();
    } else {
      tapUpdateFlightPath();
      if (tapRefreshTimer) clearInterval(tapRefreshTimer);
      tapRefreshTimer = setInterval(function () {
        if (!document.hidden && !state.mapMoving) tapUpdateFlightPath();
      }, state.isMobileGpu ? 2500 : 1500);
    }
    renderFlightTapCard();
    tapStartFollow();
  }
  function openBusTapCard(props, lngLat) {
    if (!state.map || state.map.getZoom() < BUS_TAP_MIN_ZOOM) return;
    closeLayerListDrawer();
    stopGpsForVehicleTap();
    closeTapCard(true);
    tapSel = { type: "bus", key: (props && props.busKey) || "", props: props || {}, coord: lngLat };
    tapCollapsed = false;
    showTapRipple(lngLat, "#ffb703");
    renderBusTapCard();
    tapStartFollow();
  }
  function closeTapCard() {
    tapStopFollow();
    if (tapRefreshTimer) { clearInterval(tapRefreshTimer); tapRefreshTimer = null; }
    tapSel = null;
    tapCollapsed = false;
    if (tapCard) { tapCard.hidden = true; tapCard.classList.remove("minimized"); }
    tapClearLineHighlight();
    tapClearFlightPath();
  }

  function setupTapInteractions(map) {
    if (!map || map._dktTapBound) return;
    map._dktTapBound = true;
    // T-74: 清單一律點擊圖示縮起來 — tapping ANY map icon collapses the nearby list drawer.
    var LIST_ICON_LAYERS = [
      "station-bg-dots", "station-mini-icons", "station-mini-labels", "route-nodes-core",
      "station-all-layer", "station-bg-layer", "station-labels-layer",
      "toei-buses-squares", "toei-busstop-icons", "kanto-busstop-icons", "airport-bus-stops",
      "toilet-points", "toilet-clusters", "toilet-cluster-count",
      "tic-points", "tic-clusters", "tic-cluster-count",
      "bike-points", "bike-clusters", "bike-cluster-count", "gbfs-bikes-layer", "gbfs-clusters",
      "conv-points", "mh-card-points", "haneda-planes-layer", "trains-core",
      "airport-terminals-layer", "airport-terminals-labels"
    ];
    map.on("click", function (e) {
      if (!lfDrawer || lfDrawer.hidden || !e.point) return;
      var tol = 14;
      var box = [[e.point.x - tol, e.point.y - tol], [e.point.x + tol, e.point.y + tol]];
      var layers = LIST_ICON_LAYERS.filter(function (id) { return map.getLayer(id) && vehicleLayerTapEnabled(map, id); });
      if (!layers.length) return;
      var hit = [];
      try { hit = map.queryRenderedFeatures(box, { layers: layers }); } catch (err) { hit = []; }
      if (hit.length) closeLayerListDrawer();
    });
    document.addEventListener("click", function (ev) {
      if (!lfDrawer || lfDrawer.hidden) return;
      var tg = ev.target;
      if (tg && tg.closest && tg.closest(".spot-pin, .airport-hit, .beacon-marker, .maplibregl-marker")) closeLayerListDrawer();
    }, true);
    // T-73: tapping any DOM map marker (spot, station, airport terminal, etc.) closes the train/flight mini-card.
    document.addEventListener("click", function (ev) {
      if (!tapSel || !tapCard || tapCard.hidden) return;
      var tg = ev.target;
      if (!tg || !tg.closest) return;
      if (tg.closest("#tapMiniCard")) return;
      if (tg.closest(".maplibregl-marker, .spot-marker, .airport-hit, .maplibregl-popup")) {
        closeTapCard();
      }
    }, true);
    map.on("click", function (e) {
      if (e.originalEvent && e.originalEvent._dktTapCardOpened) return;
      if (e.originalEvent && e.originalEvent._dktTapHandled) {
        if (tapSel) closeTapCard();
        return;
      }
      var tol = 12;
      var box = [[e.point.x - tol, e.point.y - tol], [e.point.x + tol, e.point.y + tol]];
      var planes = ["haneda-planes-layer"].filter(function (id) { return map.getLayer(id); });
      if (planes.length && map.queryRenderedFeatures(box, { layers: planes }).length) return; // plane layer handler
      // If another interactive icon layer (station, TIC, toilet, store, bus, bike, manhole) was tapped, close mini-card and let it handle.
      var otherLayers = [
        "station-all-layer", "station-bg-layer", "station-labels-layer", "station-mini-icons", "station-mini-labels",
        "tic-points", "mh-card-points", "toilet-points", "toilet-clusters",
        "conv-points", "airport-bus-stops", "airport-terminals-layer",
        "kanto-busstop-icons", "toei-busstop-icons",
        "gbfs-bikes-layer", "gbfs-clusters"
      ].filter(function (id) { return map.getLayer(id); });
      if (otherLayers.length) {
        var hitOther = [];
        try { hitOther = map.queryRenderedFeatures(box, { layers: otherLayers }); } catch (err) { hitOther = []; }
        if (hitOther.length) { if (tapSel) closeTapCard(); return; }
      }
      if (map.getZoom() < TRAIN_TAP_MIN_ZOOM) { if (tapSel) closeTapCard(); return; }
      var layers = ["trains-core", "trains-glow"].filter(function (id) { return map.getLayer(id); });
      if (!layers.length) { if (tapSel) closeTapCard(); return; }
      // T-74: a tap near a station dot that is not on the train dot itself
      // belongs to the station (the glow halo must not steal it).
      if (map.getZoom() >= 13.5) {
        var stLayers = ["station-bg-dots", "station-mini-icons", "station-mini-labels", "route-nodes-core"].filter(function (id) { return map.getLayer(id); });
        var stHit = [];
        if (stLayers.length) { try { stHit = map.queryRenderedFeatures(box, { layers: stLayers }); } catch (err) { stHit = []; } }
        if (stHit.length) {
          var coreHit = [];
          if (map.getLayer("trains-core")) {
            var cTol = 7;
            var cBox = [[e.point.x - cTol, e.point.y - cTol], [e.point.x + cTol, e.point.y + cTol]];
            try { coreHit = map.queryRenderedFeatures(cBox, { layers: ["trains-core"] }); } catch (err) { coreHit = []; }
          }
          if (!coreHit.length) { if (tapSel) closeTapCard(); return; }
        }
      }
      var feats = [];
      try { feats = map.queryRenderedFeatures(box, { layers: layers }); } catch (err) { feats = []; }
      var best = null, bestD = Infinity;
      feats.forEach(function (f) {
        if (!f.properties || !f.properties.tid || !f.geometry || f.geometry.type !== "Point") return;
        var pt = map.project(f.geometry.coordinates);
        var d = Math.hypot(pt.x - e.point.x, pt.y - e.point.y);
        if (f.properties.live === 1) d -= 1;
        if (d < bestD) { bestD = d; best = f; }
      });
      if (!best) { if (tapSel) closeTapCard(); return; }
      if (e.originalEvent) { e.originalEvent._dktTapHandled = true; e.originalEvent._dktTapCardOpened = true; }
      openTrainTapCard(best.properties.tid, best.geometry.coordinates.slice());
    });
    // T-73: user map interaction stops auto-follow WITHOUT closing the mini-card.
    var stopFollowOnUserMove = function (ev) {
      if (tapFollow && ev && ev.originalEvent) tapStopFollow();
    };
    map.on("dragstart", stopFollowOnUserMove);
    map.on("zoomstart", stopFollowOnUserMove);
    map.on("rotatestart", stopFollowOnUserMove);
    map.on("pitchstart", stopFollowOnUserMove);
    window.DKT_TAP = {
      map: map,
      openBus: openBusTapCard,
      state: function () { return { sel: tapSel ? tapSel.type : null, tid: tapSel && tapSel.tid, key: tapSel && tapSel.key, follow: tapFollow, followTimer: !!tapFollowTimer }; },
      busPoints: function () {
        var out = [];
        if (!map.getLayer("toei-buses-squares")) return out;
        map.queryRenderedFeatures({ layers: ["toei-buses-squares"] }).forEach(function (f) {
          var pt = map.project(f.geometry.coordinates);
          out.push({ key: ((f.properties && f.properties.route) || "") + "|" + ((f.properties && f.properties.busNo) || ""), x: pt.x, y: pt.y, p: f.properties });
        });
        return out;
      },
      trainPoints: function () {
        var out = [];
        var src = map.getSource("trains-src");
        var data = src && src._data;
        ((data && data.features) || []).forEach(function (f) {
          var pt = map.project(f.geometry.coordinates);
          out.push({ tid: f.properties.tid, live: f.properties.live, x: pt.x, y: pt.y });
        });
        return out;
      },
      planePoints: function () {
        var out = [];
        if (!map.getLayer("haneda-planes-layer")) return out;
        map.queryRenderedFeatures({ layers: ["haneda-planes-layer"] }).forEach(function (f) {
          var pt = map.project(f.geometry.coordinates);
          out.push({ key: tapFlightKey(f.properties || {}), x: pt.x, y: pt.y, p: f.properties });
        });
        return out;
      }
    };
  }

  renderCompassViewButton();

  window.DKT_HUD = {
    openBoard: function () { openBoardingBoard(state.origin.name, state.origin.op, state.origin.line); }
  };
})();
