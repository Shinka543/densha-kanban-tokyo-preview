"use strict";
(function () {
  var REPO = "Shinka543/densha-kanban-tokyo";
  var TID_URL = "https://mini-tokyo.appspot.com/tid";
  var INFO_URL = "https://mini-tokyo.appspot.com/traininfo";
  var FALLBACK_URL = "https://raw.githubusercontent.com/" + REPO + "/status/status.json";
  var LIVE_EVERY = 60000; // ブラウザから直接取りに行く間隔
  var YAHOO_MAX_AGE = 60 * 60000; // status.json の Yahoo!路線情報がこれより古いときは使わない
  var ROWS = 2; // 先発 + 次発のみ表示
  var BOARD_UI = {
    ja: { searchNone: "一致する駅がありません", searchMore: "ほか {n} 件。駅名や会社名を追加して絞り込んでください。", searchLines: "路線をタップして選択", cdMin: "あと {n} 分", cdDue: "まもなく", majorGrp: "首都圏の主要会社", otherGrp: "その他", colType: "種別", colDest: "行先", colTime: "時分", colNote: "お知らせ", ended: "本日の運転は終了しました", noData: "この駅の時刻表データがありません", loadErr: "時刻表データを読み込めませんでした", nextDay: "翌", normal: "平常運転", wd: "平日ダイヤ", sat: "土休日ダイヤ（土曜）", hol: "土休日ダイヤ", manual: "（手動切替）", late: "（前日ダイヤの深夜列車）", schedNote: "発車時刻は遅れを加えた見込み時刻", delayData: "遅延データ {t}・{src}", delayOld: "古いため列車ごとの遅れは表示していません", delayErr: "リアルタイムデータを一時的に取得できません・遅れ情報なし・時刻表の予定時刻で表示", srcDirect: "リアルタイム運行情報・直接取得", srcDirectNone: "リアルタイム運行情報・直接取得・運行情報なし", srcActions: "GitHub Actions 経由・5分ごと", delayMin: "約{m}分遅れ", toCut: "{s}まで", histEmpty: "まだ履歴がありません", favEmpty: "よく使う駅を登録すると、ここに表示されます（最大4件）", favAdd: "よく使う登録", favAdded: "登録済み", moreLines: "　ほか{n}路線", del: "削除", delHist: "{s}を履歴から削除", delFav: "{s}を常用駅から削除", favMax: "常用駅は最大4件です。×で削除してから登録してください。", histNone: "履歴はまだありません。駅を選ぶと、ここに最大8件まで残ります。", nearAcc: "現在地の精度：±{m}m", nearAccLow: "（精度が低いため、実際の最寄り駅と異なる場合があります）", nearNone: "1km以内に駅がありません", nearStraight: "直線距離です（徒歩の道のりとは異なります）。", nearLoading: "取得中…", nearNoGeo: "この端末・ブラウザでは位置情報を利用できません。", nearDenied: "位置情報の利用が許可されていません。ブラウザ／端末の設定で許可してください。", nearTimeout: "位置情報の取得がタイムアウトしました。もう一度お試しください。", nearFail: "現在地を取得できませんでした。電波の良い場所でもう一度お試しください。", nearCoordFail: "駅の位置データを読み込めませんでした。", dataFail: "データを読み込めませんでした。ページを再読み込みしてください。" },
    en: { searchNone: "No matching stations", searchMore: "{n} more. Add a station or operator name to narrow results.", searchLines: "Tap a line to choose", cdMin: "in {n} min", cdDue: "Due", majorGrp: "Major Kanto Operators", otherGrp: "Others", colType: "Type", colDest: "Destination", colTime: "Time", colNote: "Notice", ended: "Service has ended for today", noData: "No timetable data for this station", loadErr: "Failed to load timetable data", nextDay: "+1 ", normal: "Normal Service", wd: "Weekday Timetable", sat: "Weekend Timetable (Sat)", hol: "Weekend/Holiday Timetable", manual: " (Manual)", late: " (Late-night service)", schedNote: "Times include delay (expected)", delayData: "Delay data {t} · {src}", delayOld: "Per-train delays hidden because the data is old", delayErr: "Real-time data temporarily unavailable · no delay info · showing scheduled times", srcDirect: "Real-time service info, direct", srcDirectNone: "Real-time service info, direct, no notices", srcActions: "Via GitHub Actions, every 5 min", delayMin: "~{m}m delay", toCut: "To {s}", histEmpty: "No history yet", favEmpty: "Register favorite stations to show them here (max 4)", favAdd: "Add favorite", favAdded: "Registered", moreLines: " +{n} lines", del: "Delete", delHist: "Remove {s} from history", delFav: "Remove {s} from favorites", favMax: "You can save up to 4 favorite stations. Remove one with × before adding another.", histNone: "No history yet. Stations you choose appear here, up to 8.", nearAcc: "Location accuracy: ±{m} m", nearAccLow: " (accuracy is low, so this may not be the nearest station)", nearNone: "No stations within 1 km", nearStraight: "Distances are straight-line distances, not walking distances.", nearLoading: "Locating…", nearNoGeo: "This device or browser cannot use location.", nearDenied: "Location access is not allowed. Allow it in the browser or device settings.", nearTimeout: "Location request timed out. Please try again.", nearFail: "Could not get your location. Try again where the signal is better.", nearCoordFail: "Could not load station location data.", dataFail: "Could not load data. Please reload the page." },
    "zh-TW": { searchNone: "找不到符合的車站", searchMore: "還有 {n} 筆，請加上站名或公司名稱縮小範圍。", searchLines: "點選路線以切換", cdMin: "還有 {n} 分", cdDue: "即將發車", majorGrp: "首都圈主要鐵道", otherGrp: "其他", colType: "車種", colDest: "開往", colTime: "時間", colNote: "備註", ended: "本日班次已結束", noData: "此站無時刻表資料", loadErr: "無法載入時刻表資料", nextDay: "次日 ", normal: "正常行駛", wd: "平日時刻表", sat: "假日時刻表（週六）", hol: "假日時刻表", manual: "（手動切換）", late: "（前日深夜班次）", schedNote: "發車時間為含延誤之預計時間", delayData: "延誤資料 {t}・{src}", delayOld: "資料過舊，未顯示各列車延誤", delayErr: "暫時無法取得即時資料・無延誤資訊・以時刻表預定時間顯示", srcDirect: "即時運行資訊・直接取得", srcDirectNone: "即時運行資訊・直接取得・無運行資訊", srcActions: "經 GitHub Actions・每5分鐘", delayMin: "誤點約{m}分", toCut: "僅至{s}", histEmpty: "尚無歷史紀錄", favEmpty: "登錄常用車站後會顯示在這裡（最多4個）", favAdd: "登錄常用", favAdded: "已登錄", moreLines: "　另有{n}條路線", del: "刪除", delHist: "從歷史紀錄刪除{s}", delFav: "從常用車站刪除{s}", favMax: "常用車站最多4個，請先按×刪除後再登錄。", histNone: "尚無歷史紀錄。選擇車站後，這裡最多保留8筆。", nearAcc: "目前位置精度：±{m}m", nearAccLow: "（精度較低，可能與實際最近車站不同）", nearNone: "1公里內沒有車站", nearStraight: "此為直線距離（與步行路程不同）。", nearLoading: "取得中…", nearNoGeo: "此裝置或瀏覽器無法使用定位。", nearDenied: "未允許使用定位。請在瀏覽器或裝置設定中允許。", nearTimeout: "定位逾時，請再試一次。", nearFail: "無法取得目前位置。請到訊號較佳的地方再試一次。", nearCoordFail: "無法載入車站位置資料。", dataFail: "無法載入資料，請重新載入頁面。" },
    "zh-CN": { searchNone: "未找到匹配的车站", searchMore: "还有 {n} 条，请加上站名或公司名称缩小范围。", searchLines: "点击线路以切换", cdMin: "还有 {n} 分", cdDue: "即将发车", majorGrp: "首都圈主要铁道", otherGrp: "其他", colType: "车种", colDest: "开往", colTime: "时间", colNote: "备注", ended: "本日班次已结束", noData: "此站无时刻表数据", loadErr: "无法加载时刻表数据", nextDay: "次日 ", normal: "正常运行", wd: "平日时刻表", sat: "节假日时刻表（周六）", hol: "节假日时刻表", manual: "（手动切换）", late: "（前日深夜班次）", schedNote: "发车时间为含晚点之预计时间", delayData: "晚点数据 {t}・{src}", delayOld: "数据过旧，未显示各列车晚点", delayErr: "暂时无法获取实时数据・无晚点信息・按时刻表计划时间显示", srcDirect: "实时运行信息・直接获取", srcDirectNone: "实时运行信息・直接获取・无运行信息", srcActions: "经 GitHub Actions・每5分钟", delayMin: "晚点约{m}分", toCut: "仅至{s}", histEmpty: "暂无历史记录", favEmpty: "登录常用车站后会显示在这里（最多4个）", favAdd: "登录常用", favAdded: "已登录", moreLines: "　另有{n}条线路", del: "删除", delHist: "从历史记录删除{s}", delFav: "从常用车站删除{s}", favMax: "常用车站最多4个，请先按×删除后再添加。", histNone: "尚无历史记录。选择车站后，这里最多保留8条。", nearAcc: "当前位置精度：±{m}m", nearAccLow: "（精度较低，可能与实际最近车站不同）", nearNone: "1公里内没有车站", nearStraight: "此为直线距离（与步行路程不同）。", nearLoading: "获取中…", nearNoGeo: "此设备或浏览器无法使用定位。", nearDenied: "未允许使用定位。请在浏览器或设备设置中允许。", nearTimeout: "定位超时，请再试一次。", nearFail: "无法获取当前位置。请到信号较好的地方再试一次。", nearCoordFail: "无法加载车站位置数据。", dataFail: "无法加载数据，请重新加载页面。" },
    ko: { searchNone: "일치하는 역이 없습니다", searchMore: "외 {n}건. 역명이나 회사명을 추가해 좁혀 주세요.", searchLines: "노선을 탭하여 선택", cdMin: "{n}분 후", cdDue: "곧 출발", majorGrp: "수도권 주요 철도", otherGrp: "기타", colType: "종별", colDest: "행선지", colTime: "시각", colNote: "안내", ended: "오늘 운행이 종료되었습니다", noData: "이 역의 시간표 데이터가 없습니다", loadErr: "시간표 데이터를 불러올 수 없습니다", nextDay: "익일 ", normal: "정상 운행", wd: "평일 시간표", sat: "주말·휴일 시간표(토)", hol: "주말·휴일 시간표", manual: " (수동)", late: " (심야 열차)", schedNote: "출발 시각은 지연을 더한 예상 시각입니다", delayData: "지연 데이터 {t} · {src}", delayOld: "데이터가 오래되어 열차 운행 지연을 표시하지 않습니다", delayErr: "실시간 데이터를 일시적으로 가져올 수 없음 · 지연 정보 없음 · 시간표 예정 시각으로 표시", srcDirect: "실시간 운행 정보 · 직접 취득", srcDirectNone: "실시간 운행 정보 · 직접 취득 · 운행 정보 없음", srcActions: "GitHub Actions 경유 · 5분마다", delayMin: "약 {m}분 지연", toCut: "{s}까지", histEmpty: "아직 기록이 없습니다", favEmpty: "자주 쓰는 역을 등록하면 여기에 표시됩니다(최대 4개)", favAdd: "자주 쓰는 역 등록", favAdded: "등록됨", moreLines: " 외 {n}개 노선", del: "삭제", delHist: "기록에서 {s} 삭제", delFav: "즐겨찾기에서 {s} 삭제", favMax: "즐겨찾는 역은 최대 4개입니다. ×로 삭제한 뒤 등록해 주세요.", histNone: "아직 기록이 없습니다. 역을 선택하면 여기에 최대 8개까지 남습니다.", nearAcc: "현재 위치 정확도: ±{m}m", nearAccLow: "(정확도가 낮아 실제 가까운 역과 다를 수 있습니다)", nearNone: "1km 이내에 역이 없습니다", nearStraight: "직선거리입니다(도보 경로와는 다릅니다).", nearLoading: "확인 중…", nearNoGeo: "이 기기 또는 브라우저에서는 위치 정보를 사용할 수 없습니다.", nearDenied: "위치 정보 사용이 허용되지 않았습니다. 브라우저 또는 기기 설정에서 허용해 주세요.", nearTimeout: "위치 정보 요청이 시간 초과되었습니다. 다시 시도해 주세요.", nearFail: "현재 위치를 가져오지 못했습니다. 신호가 좋은 곳에서 다시 시도해 주세요.", nearCoordFail: "역 위치 데이터를 불러오지 못했습니다.", dataFail: "데이터를 불러오지 못했습니다. 페이지를 새로고침해 주세요." }
  };
  function bLang() { return (window.DKT_TR && window.DKT_TR.getLang) ? window.DKT_TR.getLang() : "ja"; }
  function bt(k, p) { var d = BOARD_UI[bLang()] || BOARD_UI.ja; var s = d[k] || BOARD_UI.ja[k] || k; if (p) Object.keys(p).forEach(function (x) { s = s.split("{" + x + "}").join(String(p[x])); }); return s; }
  function bTrSt(n, en) { return (window.DKT_TR && window.DKT_TR.trStation) ? window.DKT_TR.trStation(n, en) : n; }
  function bTrLn(n, op) { return (window.DKT_TR && window.DKT_TR.trLine) ? window.DKT_TR.trLine(n, null, op) : n; }
  function bTrOp(n) { return (window.DKT_TR && window.DKT_TR.trOperator) ? window.DKT_TR.trOperator(n) : n; }
  function bTrTy(n) { return (window.DKT_TR && window.DKT_TR.trTrainType) ? window.DKT_TR.trTrainType(n) : n; }
  function bTrDir(n, id) { return (window.DKT_TR && window.DKT_TR.trDirection) ? window.DKT_TR.trDirection(n, id) : n; }
  function bTrDest(n, en) { return (window.DKT_TR && window.DKT_TR.trDest) ? window.DKT_TR.trDest(n, en) : bTrSt(n, en); }
  function bTrSvc(n) { return (window.DKT_TR && window.DKT_TR.trServiceLabel) ? window.DKT_TR.trServiceLabel(n) : n; }
  var JST = 9 * 3600000;
  var DOW = ["日", "月", "火", "水", "木", "金", "土"];
  // #47: board date follows the selected language (single-language UI).
  var DOW_I18N = {
    en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    "zh-TW": ["週日", "週一", "週二", "週三", "週四", "週五", "週六"],
    "zh-CN": ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
    ko: ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"]
  };
  var MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function boardDateText(d) {
    var y = d.getUTCFullYear(), mo = d.getUTCMonth() + 1, da = d.getUTCDate(), w = d.getUTCDay();
    var l = bLang();
    if (l === "en") return DOW_I18N.en[w] + ", " + MON_EN[mo - 1] + " " + da + ", " + y;
    if (l === "ko") return y + "년 " + mo + "월 " + da + "일 " + DOW_I18N.ko[w];
    if (l === "zh-TW" || l === "zh-CN") return y + "年" + mo + "月" + da + "日（" + DOW_I18N[l][w] + "）";
    return y + "年" + mo + "月" + da + "日（" + DOW[w] + "）";
  }
  function liveSrcText(src) {
    src = String(src || "");
    if (src.indexOf("GitHub Actions") >= 0) return bt("srcActions");
    if (src.indexOf("運行情報なし") >= 0) return bt("srcDirectNone");
    if (src) return bt("srcDirect");
    return "";
  }
  var HOLIDAYS = {
    "2026-01-01": "元日", "2026-01-12": "成人の日", "2026-02-11": "建国記念の日", "2026-02-23": "天皇誕生日",
    "2026-03-20": "春分の日", "2026-04-29": "昭和の日", "2026-05-03": "憲法記念日", "2026-05-04": "みどりの日",
    "2026-05-05": "こどもの日", "2026-05-06": "休日（振替）", "2026-07-20": "海の日", "2026-08-11": "山の日",
    "2026-09-21": "敬老の日", "2026-09-22": "国民の休日", "2026-09-23": "秋分の日", "2026-10-12": "スポーツの日",
    "2026-11-03": "文化の日", "2026-11-23": "勤労感謝の日",
    "2027-01-01": "元日", "2027-01-11": "成人の日", "2027-02-11": "建国記念の日", "2027-02-23": "天皇誕生日",
    "2027-03-21": "春分の日", "2027-03-22": "休日（振替）", "2027-04-29": "昭和の日", "2027-05-03": "憲法記念日",
    "2027-05-04": "みどりの日", "2027-05-05": "こどもの日", "2027-07-19": "海の日", "2027-08-11": "山の日",
    "2027-09-20": "敬老の日", "2027-09-23": "秋分の日", "2027-10-11": "スポーツの日", "2027-11-03": "文化の日",
    "2027-11-23": "勤労感謝の日"
  };
  var DIR_ORDER = ["Inbound", "Outbound", "OuterLoop", "InnerLoop", "Northbound", "Southbound", "Eastbound", "Westbound"];

  var $ = function (id) { return document.getElementById(id); };
  var INDEX = null, cache = {}, mode = "auto", PLAT = {};
  var sel = { op: null, line: null, st: null };
  var live = { delays: {}, info: [], at: 0, src: "", err: "" };
  // T-51: max per-train delay among departures shown on the board, shared with map-hud
  // so the board button / alt banner cannot say 平常運転 while the board shows 遅れ.
  var boardState = null, boardStateSig = "";
  var lastSig = "", lastHtml = "", lastFoot = "";

  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function dateKey(ms) { var d = new Date(ms + JST); return d.getUTCFullYear() + "-" + p2(d.getUTCMonth() + 1) + "-" + p2(d.getUTCDate()); }
  function hm(ms) { var d = new Date(ms + JST); return p2(d.getUTCHours()) + ":" + p2(d.getUTCMinutes()); }
  // 運行日の種別（日曜・祝日・12/30〜1/3 は休日）
  function calOf(noonMs) {
    var d = new Date(noonMs + JST), dow = d.getUTCDay(), m = d.getUTCMonth(), day = d.getUTCDate();
    if (dow === 0 || HOLIDAYS[dateKey(noonMs)] || (m === 11 && day >= 30) || (m === 0 && day <= 3)) return "Holiday";
    if (dow === 6) return "Saturday";
    return "Weekday";
  }
  function calKeys(c) {
    if (c === "Weekday") return ["Weekday"];
    if (c === "Saturday") return ["SaturdayHoliday", "Saturday"];
    return ["SaturdayHoliday", "Holiday"];
  }

  function getJSON(url, opt) {
    return fetch(url, opt || {}).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }

  // ---------- selection ----------
  function opObj() { return INDEX.operators.filter(function (o) { return o.id === sel.op; })[0] || INDEX.operators[0]; }
  function lineObj() { var o = opObj(); return o.lines.filter(function (l) { return l.name === sel.line; })[0] || o.lines[0]; }
  function stObj() { var l = lineObj(); return l.stations.filter(function (s) { return s.n === sel.st; })[0] || l.stations[0]; }

  function fillSelect(el, items, value) {
    el.innerHTML = "";
    items.forEach(function (it) {
      if (it.group) {
        var g = document.createElement("optgroup"); g.label = it.group;
        it.items.forEach(function (x) { g.appendChild(opt(x)); });
        el.appendChild(g);
      } else el.appendChild(opt(it));
    });
    el.value = value;
    function opt(x) { var o = document.createElement("option"); o.value = x.value; o.textContent = x.label; return o; }
  }

  var favLastSel = "";
  function syncSelects() {
    var majors = INDEX.operators.filter(function (o) { return o.major; }), others = INDEX.operators.filter(function (o) { return !o.major; });
    var o = opObj(); sel.op = o.id;
    fillSelect($("op"), [
      { group: bt("majorGrp"), items: majors.map(function (x) { return { value: x.id, label: bTrOp(x.name) }; }) },
      { group: bt("otherGrp"), items: others.map(function (x) { return { value: x.id, label: bTrOp(x.name) }; }) }
    ], o.id);
    var l = lineObj(); sel.line = l.name;
    fillSelect($("line"), o.lines.map(function (x) { return { value: x.name, label: bTrLn(x.name, o.id) }; }), l.name);
    var s = stObj(); sel.st = s.n;
    fillSelect($("st"), (l.rev ? l.stations.slice().reverse() : l.stations).map(function (x) { return { value: x.n, label: bTrSt(x.n, x.en) }; }), s.n);
    saveSel(sel);
    var k = sel.op + "/" + sel.line + "/" + sel.st;
    if (favLastSel && k !== favLastSel) favNotice = "";
    favLastSel = k;
    if ($("favchips")) favRender();
    try { window.dispatchEvent(new CustomEvent("dkt:select", { detail: { sel: sel, op: o, line: l, st: s } })); } catch (e) {}
  }

  function saveSel(v) {
    var s = JSON.stringify(v);
    try { localStorage.setItem("dkt-sel", s); } catch (e) {}
    try { document.cookie = "dkt_sel=" + encodeURIComponent(s) + ";max-age=31536000;path=/;SameSite=Lax"; } catch (e) {}
  }

  function loadSavedSel() {
    try {
      var raw = localStorage.getItem("dkt-sel");
      if (raw) { var p = JSON.parse(raw); if (p && p.op) return p; }
    } catch (e) {}
    try {
      var m = document.cookie.match(/(?:^|;\s*)dkt_sel=([^;]+)/);
      if (m) { var c = JSON.parse(decodeURIComponent(m[1])); if (c && c.op) return c; }
    } catch (e) {}
    return null;
  }

  function readHash() {
    var h = location.hash.replace(/^#/, "");
    if (!h) return false;
    var p = h.split("/").map(function (x) { try { return decodeURIComponent(x); } catch (e) { return x; } });
    sel.op = p[0] || null; sel.line = p[1] || null; sel.st = p[2] || null;
    return true;
  }

  function loadStation() {
    var s = stObj();
    return Promise.all(s.ids.map(function (id) {
      if (cache[id]) return cache[id];
      cache[id] = getJSON("data/st/" + id + ".json").catch(function (e) { delete cache[id]; throw e; });
      return cache[id];
    }));
  }

  // Shared live-service classification and railway matching for both boards and the map.
  var rail = (function () {
    function loc(v) {
      if (!v) return "";
      if (typeof v === "string") return v;
      return String(v.ja || v.en || "");
    }
    function norm(s) { return String(s || "").normalize("NFKC"); }
    function railway(id) {
      var s = String(id == null ? "" : id).trim().replace(/^odpt\.Railway:/, "");
      if (!s) return "";
      if (s === "Seibu.Chichibu") return "Seibu.SeibuChichibu";
      if (s === "Seibu.ChichibuBranch") return "Seibu.SeibuChichibuBranch";
      // Yokohama GTFS uses different route ids for each direction (bn01-32 / bn32-01).
      var g = s.replace(/^YokohamaMunicipal\./, "");
      if (/^bn\d+(?:[-_]\d+)*$/i.test(g)) return "YokohamaMunicipal.Blue";
      if (/^gn\d+(?:[-_]\d+)*$/i.test(g)) return "YokohamaMunicipal.Green";
      return s;
    }
    function train(id) {
      var s = String(id == null ? "" : id).trim().replace(/^odpt\.(?:Train|Station|Railway):/, "");
      if (!s) return "";
      var p = s.split(".");
      if (p.length === 1) return railway(s);
      if (p[0] === "YokohamaMunicipal" && /^[bg]n\d/i.test(p[1])) {
        return [railway(p[1])].concat(p.slice(2)).join(".");
      }
      if (/^[bg]n\d+(?:[-_]\d+)*$/i.test(p[0])) {
        return [railway(p[0])].concat(p.slice(1)).join(".");
      }
      var rw = p[0] + "." + p[1], c = railway(rw);
      return c === rw ? s : c + "." + p.slice(2).join(".");
    }
    function has(rws, id) {
      var c = railway(id);
      if (!c || !rws) return false;
      for (var i = 0; i < rws.length; i++) if (railway(rws[i]) === c) return true;
      return false;
    }
    function same(a, b) {
      var c = railway(a);
      return !!c && c === railway(b);
    }
    function delay(map, r) {
      map = map || {};
      var v = r.t ? map[train(r.t)] : undefined;
      if (v === undefined && r.t) v = map[r.t];
      if (v === undefined && r.pt) v = map[train(r.pt)];
      if (v === undefined && r.pt) v = map[r.pt];
      return v;
    }
    function normalizeDelays(map) {
      var out = {};
      Object.keys(map || {}).forEach(function (k) {
        var c = train(k);
        if (out[c] === undefined || (!out[c] && map[k])) out[c] = map[k];
      });
      return out;
    }

    var SEP = /[〜～~－\-–—―]/;
    function stationName(n) {
      return norm(n).replace(/[〈(][^〉)]*[〉)]/g, "").replace(/\s+/g, "").trim();
    }

    // Remove statements that describe no disruption, a resolved disruption, or only a possibility.
    function activeClause(c) {
      var s = c;
      // Through-service interruptions do not stop trains on the line itself.
      s = s.replace(/(?:相互)?直通(?:運転|運行|列車)?[^、。]{0,12}?(?:中止|見合わせ|見合せ|見合わせ|運休|休止|停止)(?:しています|しております|します|となります|中)?/g, " 直通変更 ");
      // Negations.
      s = s.replace(/(?:運転|運行)?(?:の)?(?:遅れ|遅延|運休|運転見合わせ|見合わせ)(?:(?:や|・|と|、|および|及び)(?:遅れ|遅延|運休|運転見合わせ))*\s*(?:など|等)?\s*(?:は|が|も)?\s*(?:ありません|ございません|ない|なし|発生していません|出ていません)/g, " ");
      // Hypothetical notices.
      s = s.replace(/(?:運転|運行)?(?:を|の)?(?:見合わせ|見合せ|運休|休止|停止)(?:る|る場合|となる|する|します)?(?:場合|可能性|恐れ|おそれ)[^、。]*/g, " ");
      // Resolved suspensions.
      s = s.replace(/(?:運転|運行)?(?:を|の)?(?:見合わせて|見合せて|見合わせ|運休|休止|停止)(?:して)?(?:いました|おりました|いた)(?:が)?/g, " ");
      s = s.replace(/(?:運転|運行)?(?:見合わせ|運休|休止|停止)(?:は|を|が)?(?:解除|終了)(?:されました|しました|しました)/g, " ");
      return s;
    }

    var HALT = /見合(?:わ)?せ|見合(?:わ)?せて|運転(?:を)?見合|運行(?:を)?見合|運転(?:を)?休止|運行(?:を)?休止|運行(?:を)?停止|運転(?:を)?停止|\bsuspended\b|\bsuspension\b/i;
    var CANCEL = /運休|運転(?:を)?取り?やめ/;
    var PARTIAL = /一部|遅れ|遅延|本数を減ら|減便|運転変更|直通変更|直通.*中止|間引き/;
    var PARTIAL_CANCEL = /一部[^。]{0,20}(?:運休|見合|休止|停止)|(?:運休|見合わせ)[^。]{0,8}一部|(?:遅れ|遅延)\s*(?:や|・|と|、|,|\/|および|及び|または|もしくは)\s*(?:一部)?運休|運休\s*(?:や|・|と|、|,|\/|および|及び)\s*(?:遅れ|遅延)/;

    function hasStationRange(s) {
      // Exclude time ranges such as 20:10頃〜21:30頃.
      var t = norm(s).replace(/(?:始発|終電|\d{1,2}(?::\d{2}|時(?:\d{1,2}分)?)?)頃?\s*[〜～~－\-–—―]\s*(?:始発|終電|\d{1,2}(?::\d{2}|時(?:\d{1,2}分)?)?)頃?/g, " ");
      return /[^\d\s、。][^\s、。]*?\s*[〜～~－\-–—―]\s*[^\d\s、。]/.test(t) || /駅?から[^、。]+(?:駅)?(?:まで|間)/.test(t);
    }

    function clauses(s) {
      return norm(s).split(/[。\n;；]|ですが[、,]?|ますが[、,]?|ましたが[、,]?|しかし|ただし|一方[、,]?/).filter(function (x) { return x.trim(); });
    }

    function classify(x) {
      if (!x) return "normal";
      var st = norm(loc(x.status)), tx = norm(loc(x.text));
      var label = norm(x.label || "");
      var ranges = Array.isArray(x.ranges) ? x.ranges : [];
      var structured = ranges.some(function (q) { return q && q.kind === "suspended"; });
      var body = st && tx && st !== tx ? st + "。" + tx : (tx || st);
      // Remove completed suspensions before splitting contrastive clauses.
      body = body.replace(/(?:運転|運行)?(?:を|の)?(?:見合わせて|見合せて)(?:いました|おりました)|(?:運転|運行)?(?:を|の)?(?:運休|休止|停止)(?:して)?(?:いました|おりました)/g, " ");
      var cs = clauses(body);
      var full = false, section = false, halt = false, active = false;
      var cleanedAll = [];

      cs.forEach(function (original) {
        var c = activeClause(original);
        cleanedAll.push(c);
        var h = HALT.test(c), cancel = CANCEL.test(c);
        var partialCancel = PARTIAL_CANCEL.test(c) || (!!x.partial && !h);
        // A partial cancellation can still accompany an explicit halt.
        var explicitFull = /終日運休|全列車(?:が|を|の)?(?:運休|運転見合わせ)|すべての列車(?:が|を)?運休|全線[^。]{0,20}(?:見合|運休|休止|停止)/.test(c);
        if (h || cancel) {
          if (explicitFull) {
            // "全線で一部列車が運休" describes partial cancellations across the line.
            if (partialCancel && !h && !/終日運休|全列車/.test(c)) {
              active = true;
            } else if (/一部[^。]{0,12}(?:見合)/.test(c) && !/全線[^。]{0,8}(?:運転)?(?:を)?見合/.test(c)) {
              active = true;
            } else {
              full = true;
            }
          } else if (h) {
            if (/一部[^。]{0,16}(?:見合|休止|停止)/.test(c) && !/一部区間/.test(c)) {
              active = true;
            } else if (hasStationRange(c) || structured) {
              section = true;
            } else {
              halt = true;
            }
          } else if (cancel) {
            if (partialCancel || x.partial || /遅れ|遅延/.test(c)) active = true;
            else if (hasStationRange(c) || structured) section = true;
            else halt = true;
          }
        }
      });

      if (full) return "full";
      if (section) return "section";
      if (halt) {
        // The range may be stated in a separate sentence.
        var allClean = cleanedAll.join("。");
        if (structured) return "section";
        return "full";
      }

      var clean = cleanedAll.join("。");
      var partialText = /遅れ|遅延|一部|本数を減ら|減便|運転変更|直通変更|直通.*中止/.test(clean);
      if (structured && !partialText && !x.partial) return "section";
      if (structured && /見合|休止|停止/.test(clean)) return "section";

      // Yahoo supplies a preclassified label; use it only when the text itself is inconclusive.
      if (x.src === "yahoo" && (label === "運転見合わせ" || label === "運休") && !x.partial) {
        var resolved = /再開しました|再開しています|平常|通常通り|通常どおり/.test(body);
        if (!partialText && !resolved) return (structured || hasStationRange(body)) ? "section" : "full";
      }
      if (x.suspended && !partialText) {
        if (structured || hasStationRange(clean)) return "section";
        return "full";
      }

      var combined = (st + " " + tx + " " + label).trim();
      if (!combined) return "normal";

      var normalRe = /平常(?:通り|どおり|通りに)?(?:運転|運行)?|平常通り|平常どおり|通常(?:通り|どおり)(?:運転|運行)?|通常運転|通常運行|お知らせはありません|(?:運行情報|お知らせ)(?:は)?(?:ありません|ございません)|(?:遅れ|遅延)(?:は|が)?(?:ありません|ございません)|Normal operation|Operation normal|operating on schedule|no delays/ig;
      var normal = normalRe.test(combined);
      if (normal) {
        var rest = clean.replace(normalRe, " ");
        // Remove generic status labels that accompany a normal message.
        rest = rest.replace(/運行情報あり|運行情報|運転状況|その他/g, " ");
        if (!/遅れ|遅延|運休|見合|休止|停止|本数を減ら|減便|運転変更|直通変更|直通.*中止|ダイヤ乱れ|間隔|delay|disrupt|cancel/i.test(rest)) return "normal";
      }
      // A notice consisting only of a completed resumption is normal.
      if (/再開しました|再開しています/.test(body) && !/遅れ|遅延|運休|見合|休止|停止|本数を減ら|減便|運転変更|直通変更|直通.*中止|ダイヤ乱れ/.test(clean)) return "normal";
      return "partial";
    }

    var cache = typeof WeakMap === "function" ? new WeakMap() : null;
    function tier(x) {
      if (!x || typeof x !== "object") return classify(x);
      var key = [loc(x.status), loc(x.text), x.label || "", x.src || "", !!x.suspended, !!x.partial,
        (Array.isArray(x.ranges) ? x.ranges : []).map(function (q) { return q ? q.kind : ""; }).join(",")].join("\u0001");
      if (cache) {
        var c = cache.get(x);
        if (c && c.key === key) return c.tier;
        var t = classify(x);
        cache.set(x, { key: key, tier: t });
        return t;
      }
      return classify(x);
    }
    function suspended(x) {
      var t = tier(x);
      return t === "section" || t === "full";
    }

    var prefixes = {
      "JR-East": ["JR東日本", "JR"], "JR-Central": ["JR東海", "JR"], TokyoMetro: ["東京メトロ", "メトロ"],
      Toei: ["都営地下鉄", "都営"], Seibu: ["西武鉄道", "西武"], Tobu: ["東武鉄道", "東武"],
      Keio: ["京王電鉄", "京王"], Odakyu: ["小田急電鉄", "小田急"], Tokyu: ["東急電鉄", "東急"],
      Keikyu: ["京急電鉄", "京急"], Keisei: ["京成電鉄", "京成"], Sotetsu: ["相模鉄道", "相鉄"],
      YokohamaMunicipal: ["横浜市営地下鉄", "横浜市営"]
    };

    function lineNames(op, ln) {
      var name = norm(ln.name).replace(/\(.*\)$/, "");
      var out = [name];
      var ps = prefixes[op.id] || [];
      ps.forEach(function (p) {
        if (name.indexOf(p) === 0 && name.length > p.length) out.push(name.slice(p.length));
      });
      return out.filter(function (n, i) { return n && out.indexOf(n) === i; });
    }

    function operatorOf(x) {
      var op = x.operator || x.op || x["odpt:operator"] || "";
      return String(op).replace(/^odpt\.Operator:/, "");
    }

    function findOperator(idx, op) {
      if (!idx || !idx.operators) return null;
      for (var i = 0; i < idx.operators.length; i++) if (idx.operators[i].id === op) return idx.operators[i];
      return null;
    }

    function stationSet(ln) {
      var set = Object.create(null);
      (ln.stations || []).forEach(function (s) {
        set[norm(s.n)] = true;
        set[stationName(s.n)] = true;
      });
      return set;
    }

    // Extract station-range endpoints by looking for known station names on either side.
    function textRanges(op, text) {
      var names = Object.create(null);
      (op.lines || []).forEach(function (ln) {
        (ln.stations || []).forEach(function (s) {
          [norm(s.n), stationName(s.n)].forEach(function (n) { if (n) names[n] = stationName(s.n); });
        });
      });
      var list = Object.keys(names).sort(function (a, b) { return b.length - a.length; });
      var out = [], re = /[〜～~－\-–—―]|から/g, m;
      text = norm(text);
      while ((m = re.exec(text))) {
        var left = text.slice(0, m.index).replace(/\s+$/, "").replace(/駅$/, "").replace(/\s+$/, "");
        var right = text.slice(m.index + m[0].length).replace(/^\s+/, "");
        var a = "", b = "";
        for (var i = 0; i < list.length; i++) {
          var n = list[i];
          if (!a && left.slice(-n.length) === n) a = names[n];
          if (!b && right.indexOf(n) === 0) b = names[n];
          if (a && b) break;
        }
        if (a || b) out.push({ a: a, b: b });
      }
      return out;
    }

    function linesForRange(op, a, b) {
      var lines = op.lines || [];
      var sets = lines.map(stationSet);
      var direct = [];
      lines.forEach(function (ln, i) {
        if (a && b && sets[i][a] && sets[i][b]) direct.push(ln);
      });
      if (direct.length) return direct;
      if (!a || !b) {
        var one = a || b;
        return lines.filter(function (ln, i) { return one && sets[i][one]; });
      }
      // A range can span connecting lines of the same operator.
      var queue = [], seen = {};
      lines.forEach(function (ln, i) { if (sets[i][a]) { queue.push([i]); seen[i] = true; } });
      while (queue.length) {
        var path = queue.shift(), last = path[path.length - 1];
        if (sets[last][b]) return path.map(function (i) { return lines[i]; });
        for (var j = 0; j < lines.length; j++) {
          if (seen[j]) continue;
          var connected = Object.keys(sets[last]).some(function (n) { return sets[j][n]; });
          if (connected) { seen[j] = true; queue.push(path.concat([j])); }
        }
      }
      return lines.filter(function (ln, i) { return sets[i][a] || sets[i][b]; });
    }

    function mentionedLines(idx, op, text) {
      var lines = op.lines || [], found = [];
      var candidates = [];
      lines.forEach(function (ln) {
        lineNames(op, ln).forEach(function (n) { candidates.push({ n: n, ln: ln }); });
      });
      candidates.sort(function (a, b) { return b.n.length - a.n.length; });
      var s = norm(text);
      var used = new Array(s.length).fill(false);
      candidates.forEach(function (c) {
        var pos = 0, at;
        while ((at = s.indexOf(c.n, pos)) >= 0) {
          pos = at + c.n.length;
          var overlap = false;
          for (var k = at; k < pos; k++) if (used[k]) overlap = true;
          if (overlap) continue;
          var before = s.slice(0, at), after = s.slice(pos);
          var foreign = false;
          Object.keys(prefixes).forEach(function (other) {
            if (other === op.id) return;
            prefixes[other].forEach(function (p) {
              if ((prefixes[op.id] || []).indexOf(p) >= 0) return;
              if (before.slice(-p.length) === p) foreign = true;
            });
          });
          for (var k2 = at; k2 < pos; k2++) used[k2] = true;
          if (foreign) continue;
          // Another line mentioned only as a through-service partner.
          if (/^(?:線)?との直通/.test(after)) continue;
          if (found.indexOf(c.ln) < 0) found.push(c.ln);
        }
      });
      return found;
    }

    function targetsFor(idx, op, text) {
      var named = mentionedLines(idx, op, text);
      if (named.length) return named;
      var found = [];
      textRanges(op, text).forEach(function (q) {
        linesForRange(op, q.a, q.b).forEach(function (ln) { if (found.indexOf(ln) < 0) found.push(ln); });
      });
      if (found.length) return found;
      // Single stations explicitly written with 駅.
      var s = norm(text);
      (op.lines || []).forEach(function (ln) {
        var hit = (ln.stations || []).some(function (st) {
          var n = stationName(st.n);
          return n && s.indexOf(n + "駅") >= 0;
        });
        if (hit) found.push(ln);
      });
      return found;
    }

    function expandOperator(x, idx, isOdpt) {
      var opId = operatorOf(x), op = findOperator(idx, opId);
      if (!op) return [];
      var text = norm(loc(x.text)), status = norm(loc(x.status));
      var t = tier(x);
      var assignments = [];
      function assign(ln, content) {
        for (var i = 0; i < assignments.length; i++) {
          if (assignments[i].ln === ln) {
            if (content && assignments[i].parts.indexOf(content) < 0) assignments[i].parts.push(content);
            return;
          }
        }
        assignments.push({ ln: ln, parts: content ? [content] : [] });
      }

      var specific = false;
      if (t !== "normal") {
        var sentences = text.split(/[。\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
        var supplementary = [];
        sentences.forEach(function (sentence) {
          if (/振替輸送|代行輸送/.test(sentence) && !/遅れ|遅延|運休|見合|休止|停止/.test(sentence)) {
            supplementary.push(sentence);
            return;
          }
          // The location of the cause is not necessarily the affected line.
          var relevant = sentence;
          var cause = sentence.match(/^.*?(?:の影響で|の影響により|の影響を受けて|のため)(.*)$/);
          if (cause && cause[1] && /遅れ|遅延|運休|見合|休止|停止|変更|中止|減/.test(cause[1])) {
            // Keep the prefix if it names the affected line itself before describing the cause.
            var prefix = sentence.slice(0, sentence.length - cause[1].length);
            var subject = prefix.match(/^([^、]{1,20}?(?:線|ライン))(?:は|では|で)、?/);
            relevant = cause[1];
            if (subject && mentionedLines(idx, op, subject[1]).length) relevant = subject[1] + " " + relevant;
          }
          var targets = targetsFor(idx, op, relevant);
          if (targets.length) {
            specific = true;
            targets.forEach(function (ln) { assign(ln, sentence); });
          } else supplementary.push(sentence);
        });
        if (specific) {
          // Remove lines mentioned only as operating normally, when other lines are disrupted.
          assignments.forEach(function (a) {
            supplementary.forEach(function (s) { if (a.parts.indexOf(s) < 0) a.parts.push(s); });
          });
          var disrupted = assignments.filter(function (a) {
            return a.parts.some(function (p) {
              return tier({ text: p }) !== "normal";
            });
          });
          if (disrupted.length) assignments = disrupted;
        }
      }
      if (!specific) {
        (op.lines || []).forEach(function (ln) { assign(ln, ""); });
      }
      var out = [];
      assignments.forEach(function (a) {
        (a.ln.rws || []).forEach(function (rw) {
          var copy = Object.assign({}, x);
          copy.operatorWide = true;
          if (isOdpt) copy.rw = railway(rw);
          else copy.railway = railway(rw);
          if (specific && a.parts.length && a.parts.join("。") !== text.replace(/。$/, "")) {
            var joined = a.parts.join("。") + "。";
            copy.text = typeof x.text === "object" && x.text ? Object.assign({}, x.text, { ja: joined }) : joined;
          }
          out.push(copy);
        });
      });
      return out;
    }

    var expandCache = typeof WeakMap === "function" ? new WeakMap() : null;
    function expand(items, idx, isOdpt) {
      if (!Array.isArray(items)) return [];
      var cached = expandCache && expandCache.get(items);
      var signature = items.map(function (x) {
        if (!x) return "";
        return [x.railway || "", x.rw || "", x.operator || "", x.op || "", loc(x.status), loc(x.text), x.label || "", !!x.suspended, !!x.partial].join("\u0001");
      }).join("\u0002");
      if (cached && cached.idx === idx && cached.len === items.length && cached.isOdpt === !!isOdpt && cached.signature === signature) return cached.out;
      var out = [];
      items.forEach(function (x) {
        if (!x) return;
        var raw = isOdpt ? (x.rw || x["odpt:railway"] || "") : (x.railway || x["odpt:railway"] || "");
        if (Array.isArray(raw) && raw.length) {
          raw.forEach(function (r) {
            var c = Object.assign({}, x);
            if (isOdpt) c.rw = railway(r); else c.railway = railway(r);
            out.push(c);
          });
        } else if (raw && !Array.isArray(raw)) {
          var c = railway(raw);
          if (c === raw) out.push(x);
          else {
            var copy = Object.assign({}, x);
            if (isOdpt) copy.rw = c; else copy.railway = c;
            out.push(copy);
          }
        } else {
          var expanded = expandOperator(x, idx, isOdpt);
          if (expanded.length) out.push.apply(out, expanded);
          else if (isOdpt) out.push(x);
        }
      });
      if (expandCache) expandCache.set(items, { idx: idx, len: items.length, isOdpt: !!isOdpt, signature: signature, out: out });
      return out;
    }

    return {
      railway: railway, train: train, has: has, same: same, delay: delay,
      normalizeDelays: normalizeDelays, tier: tier, suspended: suspended,
      expand: expand, loc: loc, hasStationRange: hasStationRange
    };
  })();
  window.DKT_RAIL = rail;

  // ---------- live data ----------
  function compactTid(list) {
    var m = {};
    (list || []).forEach(function (x) { if (x && x.id && x.delay) m[rail.train(x.id)] = x.delay; });
    return m;
  }
  function retry(url, n) {
    return getJSON(url).catch(function (e) {
      if (n <= 0) throw e;
      return new Promise(function (r) { setTimeout(r, 1500); }).then(function () { return retry(url, n - 1); });
    });
  }
  function fetchFallback() {
    return getJSON(FALLBACK_URL + "?t=" + Math.floor(Date.now() / 60000));
  }
  // Yahoo!路線情報（GitHub Actions が status.json に保存したもの）を、看板が使う運行情報の形にそろえる。
  // 1路線が複数の railway にまたがるときは railway ごとに1件ずつ作る。
  function yahooItems(y, now) {
    var out = [];
    if (!y || !y.items) return out;
    var at = Date.parse(y.fetchedAt) || 0;
    if (!at || now - at > YAHOO_MAX_AGE) return out;
    y.items.forEach(function (it) {
      var sev = it.label === "運転見合わせ" || it.label === "運休";
      (it.railways || []).forEach(function (rw) {
        out.push({
          operator: rail.railway(rw).split(".")[0], railway: rail.railway(rw), src: "yahoo", label: it.label, partial: !!it.partial,
          status: { ja: it.status || "" }, text: { ja: it.text || "" }, suspended: false, postedAt: it.postedAt || "", resumeAt: it.resumeAt || "",
          ranges: (it.sections || []).map(function (q) { return { fromName: q.fromName, toName: q.toName, kind: sev ? "suspended" : "delay" }; })
        });
      });
    });
    return out;
  }
  function normText(s) { return String(s || "").replace(/[\s　。、，,.]/g, ""); }
  // リアルタイム運行情報と Yahoo!路線情報の運行情報を路線ごとにあわせる（どちらか一方にしかない情報も落とさない）。
  // 同じ路線に同じ内容（本文が同じ）があれば1件にまとめ、内容が違えば両方残す（原因が別のことがある）。
  function mergeInfo(mt, yh) {
    var out = (mt || []).slice();
    (yh || []).forEach(function (y) {
      var yt = normText(y.text && y.text.ja);
      var dup = out.some(function (m) {
        if (!m || !rail.same(m.railway, y.railway)) return false;
        var mx = normText(m.text && m.text.ja);
        return !!(mx && yt && (mx === yt || mx.indexOf(yt) >= 0 || yt.indexOf(mx) >= 0));
      });
      if (!dup) out.push(y);
    });
    return out;
  }
  function withYahoo(v, fb) {
    var y = fb && fb.yahoo, now = Date.now(), yi = yahooItems(y, now);
    v.info = mergeInfo(v.info, yi);
    if (y && y.items && Date.parse(y.fetchedAt) && now - Date.parse(y.fetchedAt) <= YAHOO_MAX_AGE) {
      v.src += "＋Yahoo!路線情報 " + hm(Date.parse(y.fetchedAt));
    }
    return v;
  }
  // リアルタイム配信元はときどき 503 を返す（CORS ヘッダなし）ので、1回リトライしてから GitHub Actions 版に切り替える。
  // status.json（リアルタイム運行情報の控え＋Yahoo!路線情報）は毎回読み、運行情報をあわせる。
  var liveFetching = false;
  function fetchLive() {
    if (liveFetching) return; // 前回の取得が終わるまでは重ねて取りに行かない（古い応答が新しい表示を上書きしないため）
    liveFetching = true;
    $("refresh").disabled = true;
    var infoP = retry(INFO_URL, 1).then(function (v) { return Array.isArray(v) ? v : null; }).catch(function () { return null; });
    var fbP = fetchFallback().catch(function () { return null; });
    var tidP = retry(TID_URL, 1).then(function (v) { return Array.isArray(v) ? v : null; }).catch(function () { return null; });
    // Each direct feed is independent: a failed delay feed must not discard fresh service notices.
    return Promise.all([tidP, infoP, fbP])
      .then(function (a) {
        var tid = a[0], info = a[1], fb = a[2];
        if (tid) {
          var v = { delays: compactTid(tid), at: Date.now(), err: "" };
          if (info) { v.info = info; v.src = "リアルタイム運行情報（直接取得）"; }
          else if (fb) { v.info = fb.info || []; v.src = "リアルタイム運行情報（直接取得）"; }
          else { v.info = []; v.src = "リアルタイム運行情報（直接取得・運行情報なし）"; }
          return withYahoo(v, fb);
        }
        if (info) {
          var fbAt = fb ? (Date.parse(fb.fetchedAt) || 0) : 0;
          var freshDelays = fbAt && Date.now() - fbAt <= 20 * 60000;
          return withYahoo({
            delays: freshDelays ? rail.normalizeDelays(fb.delays || {}) : {},
            info: info, at: Date.now(), delayAt: freshDelays ? fbAt : 0,
            src: "リアルタイム運行情報（直接取得）", err: ""
          }, fb);
        }
        if (!fb) throw new Error("no data");
        return withYahoo({ delays: rail.normalizeDelays(fb.delays || {}), info: fb.info || [], at: Date.parse(fb.fetchedAt) || 0, src: "GitHub Actions 経由（5分ごと）", err: "" }, fb);
      })
      .then(function (v) { live = v; }, function () { live.err = "リアルタイムデータを一時的に取得できません"; })
      .then(function () { liveFetching = false; $("refresh").disabled = false; render(true); try { window.dispatchEvent(new CustomEvent("dkt:live", { detail: { live: live } })); } catch (e) {} });
  }

  var odptInfoProvider = null;
  function boardInfos() {
    var base = rail.expand(live.info || [], INDEX, false);
    var extra = odptInfoProvider ? odptInfoProvider() : [];
    if (!extra.length) return base;
    return mergeInfo(base, extra);
  }

  // ---------- board ----------
  function render(force) {
    if (!INDEX) return;
    var now = Date.now();
    var local = now + JST;
    var d = new Date(local);
    $("clock").textContent = boardDateText(d) + " " +
      p2(d.getUTCHours()) + ":" + p2(d.getUTCMinutes()) + ":" + p2(d.getUTCSeconds()) + " JST";
    var sig = sel.op + sel.line + sel.st + mode + Math.floor(now / 15000) + live.at + live.err;
    if (!force && sig === lastSig) return;
    lastSig = sig;
    var o = opObj(), l = lineObj(), s = stObj();
    var titleParens = bLang() === "en" ? ["(", ")"] : ["（", "）"];
    var titleHtml = '<span class="station-title-main">' + esc(bTrSt(s.n, s.en)) + '</span>' +
      '<span class="station-title-sub">' + esc(titleParens[0] + bTrOp(o.name) + " " + bTrLn(l.name, o.id) + titleParens[1]) + '</span>';
    if ($("stname").innerHTML !== titleHtml) $("stname").innerHTML = titleHtml;
    loadStation().then(function (files) { draw(files, o, l, s, now); }).catch(function () {
      $("boards").innerHTML = '<div class="board"><div class="led"><div class="empty">' + esc(bt("loadErr")) + '</div></div></div>';
    });
  }

  function draw(files, o, l, s, now) {
    var local = now + JST;
    var dayStart = Math.floor((local - 3 * 3600000) / 86400000) * 86400000; // 運行日 0:00（3時切替）
    var nowMin = (local - dayStart) / 60000;
    var noon = dayStart + 12 * 3600000 - JST;
    var cToday = mode === "auto" ? calOf(noon) : (mode === "wd" ? "Weekday" : "Holiday");
    var cTom = mode === "auto" ? calOf(noon + 86400000) : cToday;
    var holiday = HOLIDAYS[dateKey(noon)];
    var delayTime = live.delayAt !== undefined ? live.delayAt : live.at;
    var delaysOld = (live.at && now - live.at > 20 * 60000) || (live.delayAt !== undefined && (!delayTime || now - delayTime > 20 * 60000));
    var delays = delaysOld ? {} : live.delays;

    function cdHtml(r) {
      var left = Math.floor(r.m + delayOf(r) - nowMin);
      if (left > 180) return "";
      return '<small class="cdown' + (left <= 0 ? " due" : "") + '">' + esc(left <= 0 ? bt("cdDue") : bt("cdMin", { n: left })) + "</small>";
    }
    // rows grouped by direction
    var groups = {}, order = [];
    function add(file, cal, offset, tag) {
      var S = file.s;
      calKeys(cal).forEach(function (k) {
        (file.c[k] || []).forEach(function (r) {
          var dir = S[r[5]];
          if (!groups[dir]) { groups[dir] = { rows: [], dest: {} }; order.push(dir); }
          var row = { m: r[0] + offset, type: S[r[1]], name: S[r[2]], dest: shortName(S[r[3]]), destFull: S[r[3]], en: S[r[4]], t: S[r[6]], pt: S[r[7]], next: tag };
          groups[dir].rows.push(row);
          if (!tag) groups[dir].dest[row.dest] = (groups[dir].dest[row.dest] || 0) + 1;
          if (!tag) groups[dir].en = groups[dir].en || {};
          if (!tag && row.en) groups[dir].en[row.dest] = row.en;
        });
      });
    }
    files.forEach(function (f) { add(f, cToday, 0, false); add(f, cTom, 1440, true); });
    order.sort(function (a, b) {
      var ia = DIR_ORDER.indexOf(a), ib = DIR_ORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });

    // line status
    var rws = l.rws;
    var infos = boardInfos().filter(function (x) { return x && rail.has(rws, x.railway) && rail.tier(x) !== "normal"; });
    // Yahoo!路線情報の件が複数の railway に展開されて同じ内容が並ぶのを1件にする
    var seenY = {};
    infos = infos.filter(function (x) {
      if (x.src !== "yahoo" && x.src !== "odpt") return true;
      var k = infoLabel(x) + "|" + ((x.text && x.text.ja) || "");
      if (seenY[k]) return false;
      seenY[k] = 1;
      return true;
    });
    var severe = infos.filter(rail.suspended);
    var msg;
    if (infos.length) {
      msg = infos.map(function (x) { return l.name + " " + infoLabel(x) + (x.text && x.text.ja ? "：" + x.text.ja : ""); }).join("　　");
    } else if (live.at && !live.err) {
      msg = l.name + "　現在、遅れなどの運行情報はありません";
    } else {
      msg = "電車は遅れを加えた見込み時刻で表示しています";
    }

    // 方面名は「・」の区切りでだけ折り返す（駅名の途中で切らない）
    function dirHtml(h) {
      var a = String(h).split("・");
      return a.map(function (p, i) { return '<span class="dir-part">' + esc(p) + (i < a.length - 1 ? "・" : "") + "</span>"; }).join("");
    }
    function delayOf(r) {
      var v = rail.delay(delays, r);
      return v ? Math.floor(v / 60000) : 0;
    }
    // 公式の分類名（その他 など）を JR東日本アプリ風の表示名にそろえる
    function infoLabel(x) {
      var st = rail.loc(x.status), tx = rail.loc(x.text), all = st + " " + tx;
      var tier = rail.tier(x);
      if (tier === "normal") return "平常運転";
      if (tier === "full") return /運休/.test(all) && !/見合/.test(all) ? "運休" : "運転見合わせ";
      if (tier === "section") return "運転見合わせ";
      if (/遅れ|遅延/.test(all)) return "遅延";
      if (/再開/.test(all)) return "運転再開";
      if (x.label && x.label !== "運転見合わせ" && x.label !== "運休") return x.label;
      if (st && !/見合わせ|運休|休止|停止/.test(st)) return st;
      return "運行情報";
    }
    // 路線上の駅の位置（index.json の stations の並び順）
    var stOrder = l.stations;
    function lastSeg(id) { var a = String(id || "").split("."); return a[a.length - 1]; }
    // 他路線も含めて、id（または id の末尾）に対応する駅を探す
    function findStationsAnywhere(id) {
      var seg = lastSeg(id), exact = [], bySeg = [];
      INDEX.operators.forEach(function (op) {
        op.lines.forEach(function (ln) {
          ln.stations.forEach(function (st) {
            var ids = st.ids || [];
            if (ids.indexOf(id) >= 0) exact.push(st);
            else if (ids.some(function (x) { return lastSeg(x) === seg; })) bySeg.push(st);
          });
        });
      });
      return exact.length ? exact : bySeg;
    }
    // 区間の端の駅の位置。otherId は同じ区間のもう一方の端
    function idxOfId(id, otherId) {
      var i, seg = lastSeg(id);
      for (i = 0; i < stOrder.length; i++) if ((stOrder[i].ids || []).indexOf(id) >= 0) return i;
      // 1) id の末尾で照合
      var hits = [];
      for (i = 0; i < stOrder.length; i++) if ((stOrder[i].ids || []).some(function (x) { return lastSeg(x) === seg; })) hits.push(i);
      if (hits.length === 1) return hits[0];
      // 2) 駅名で照合
      var found = findStationsAnywhere(id);
      for (var f = 0; f < found.length; f++) {
        var k = idxOfName(found[f].n);
        if (k >= 0) return k;
      }
      // 3) この路線の一覧にない駅（接続路線にだけある駅）なら、その方向の路線の端として扱う
      if (found.length && stOrder.length) {
        var o = otherId ? idxOfId(otherId) : -1; // もう一方の端（完全一致のみ）
        var n = stOrder.length - 1;
        if (o >= 0) {
          // もう一方の端から遠い側の端を、区間が延びる方向の端とみなす
          if (o === 0) return n;
          if (o === n) return 0;
          return (n - o) <= o ? n : 0;
        }
        return -1;
      }
      return -1;
    }
    function idxOfName(n) {
      n = shortName(n);
      for (var i = 0; i < stOrder.length; i++) if (stOrder[i].n === n || shortName(stOrder[i].n) === n) return i;
      return -1;
    }
    var curIdx = stOrder.indexOf(s);
    // 区間指定のある運行情報：その列車が運休区間とどう関わるか
    //   null=影響なし / {inside:true}=区間内（または端の駅から区間内へ） / {cut:端の駅名}=区間外から区間に入る / {unknown:true}=位置不明
    // 駅名での区間指定（Yahoo!路線情報）は、駅を特定できなければ「影響なし」にする（走っている列車に運休を付けない）
    function looseIdx(n, fromEnd) {
      n = String(n || "").replace(/駅$/, "");
      var i = idxOfName(n);
      for (var k = 1; i < 0 && k <= n.length - 2; k++) i = idxOfName(fromEnd ? n.slice(k) : n.slice(0, n.length - k));
      return i;
    }
    function rangeEffect(rg, r) {
      var byName = !!rg.fromName, U = byName ? null : { unknown: true };
      if (!byName && (!rg.from || !rg.to)) return U;
      var a = byName ? looseIdx(rg.fromName, true) : idxOfId(rg.from, rg.to), b = byName ? looseIdx(rg.toName, false) : idxOfId(rg.to, rg.from), c = curIdx, d = idxOfName(r.dest);
      if (a < 0 || b < 0 || c < 0) return U;
      var lo = Math.min(a, b), hi = Math.max(a, b);
      if (c > lo && c < hi) return { inside: true }; // 区間内
      if (d < 0 || d === c) return U; // 行先の位置が分からなければ安全側（駅名指定のときは影響なし）
      var dir = d > c ? 1 : -1;
      if ((c === lo && dir > 0) || (c === hi && dir < 0)) return { inside: true }; // 端の駅から区間内へ向かう
      if (dir > 0 && c < lo && d > lo) return { cut: stOrder[lo].n }; // 行先が手前の端より先＝区間に入る
      if (dir < 0 && c > hi && d < hi) return { cut: stOrder[hi].n };
      return null;
    }
    // 本文の時間帯（09:35頃〜15:25頃、始発〜06:40頃まで、20:10頃から など）
    function timeWindows(tx) {
      var w = [], m, T = "[〜～~\\-]", re;
      re = new RegExp("(\\d{1,2})[:：](\\d{2})頃?\\s*" + T + "\\s*(\\d{1,2})[:：](\\d{2})", "g");
      while ((m = re.exec(tx))) w.push([+m[1] * 60 + +m[2], +m[3] * 60 + +m[4]]);
      re = new RegExp("始発\\s*" + T + "\\s*(\\d{1,2})[:：](\\d{2})", "g");
      while ((m = re.exec(tx))) w.push([0, +m[1] * 60 + +m[2]]);
      re = new RegExp("(?:^|[、。,\\sと])" + T + "\\s*(\\d{1,2})[:：](\\d{2})頃?まで", "g");
      while ((m = re.exec(tx))) w.push([0, +m[1] * 60 + +m[2]]);
      re = /(\d{1,2})[:：](\d{2})頃?から/g;
      while ((m = re.exec(tx))) w.push([+m[1] * 60 + +m[2], 1440 * 2]);
      return w;
    }
    function inWindows(x, r) {
      var w = timeWindows((x.text && x.text.ja) || "");
      if (!w.length) return true;
      var t = r.m % 1440;
      return w.some(function (q) { return q[0] <= q[1] ? (t >= q[0] && t <= q[1]) : (t >= q[0] || t <= q[1]); });
    }
    // 行ごとの運行情報の影響：{label} または {cut: 駅名}
    function severeEffectFor(r) {
      for (var i = 0; i < severe.length; i++) {
        var x = severe[i];
        if (!inWindows(x, r)) continue;
        var lb = infoLabel(x), rgs = [];
        if (rail.tier(x) === "full") return { label: lb };
        if (rail.sectionRanges) rgs = rail.sectionRanges(l, x);
        else rgs = (x.ranges || []).filter(function (q) { return q.kind === "suspended" && ((q.from && q.to) || (q.fromName && q.toName)); });
        if (!rgs.length) continue;
        var cut = null, hit = false;
        for (var j = 0; j < rgs.length; j++) {
          var e = rangeEffect(rgs[j], r);
          if (!e) continue;
          hit = true;
          if (e.inside || e.unknown) return { label: lb };
          if (!cut) cut = e.cut;
        }
        if (hit) return lb === "運転見合わせ" ? { cut: cut } : { label: lb };
      }
      return null;
    }
    function noteOf(r) {
      var dm = r.next && r.m - nowMin > 180 ? 0 : delayOf(r);
      if (dm >= 1) return bt("delayMin", { m: dm });
      if (severe.length && !(rail.delay(delays, { t: r.t }) !== undefined)) {
        var e = severeEffectFor(r);
        return e ? (e.cut ? bt("toCut", { s: bTrSt(e.cut) }) : bTrSvc(e.label)) : "";
      }
      return "";
    }
    // 区間外から運休区間に入る列車は、行先を区間の手前の駅までに置き換える
    function destOf(r) {
      if (severe.length) { var e = severeEffectFor(r); if (e && e.cut) return e.cut; }
      return r.dest;
    }

    var html = "";
    var boardMaxDelay = 0;
    var code = l.code || l.name.charAt(0);
    order.forEach(function (dir) {
      var g = groups[dir];
      var rows = g.rows.filter(function (r) { return r.m + delayOf(r) >= Math.floor(nowMin); })
        .sort(function (a, b) { return (a.m + delayOf(a)) - (b.m + delayOf(b)); }).slice(0, ROWS);
      rows.forEach(function (r) {
        var dm = r.next && r.m - nowMin > 180 ? 0 : delayOf(r);
        if (dm > boardMaxDelay) boardMaxDelay = dm;
      });
      // header: 主な行先
      var ds = Object.keys(g.dest).sort(function (a, b) { return g.dest[b] - g.dest[a]; });
      var total = ds.reduce(function (a, k) { return a + g.dest[k]; }, 0);
      var head;
      if (!ds.length) { head = bTrDir(INDEX.dirs[dir] || dir, dir); }
      else if (/方面$/.test(ds[0])) { head = bTrDir(ds[0]); }
      else {
        var top = ds.filter(function (k, i) { return i === 0 || g.dest[k] >= total * 0.15; }).slice(0, 3);
        if (top.length === 3 && top.join("").length > 9) top = top.slice(0, 2);
        if (top.length === 2 && top.join("").length > 11) top = top.slice(0, 1);
        var bl = bLang();
        if (bl === "ja") {
          head = top.length === 1 ? top[0] + "ゆき" : top.join("・") + "方面";
        } else {
          var trTop = top.map(function (k) { return bTrDest(k, (g.en || {})[k]); });
          if (bl === "en") head = "For " + trTop.join(" / ");
          else if (bl === "ko") head = trTop.join("·") + " 방면";
          else head = "往 " + trTop.join("・");
        }
      }
      var pl = ((PLAT[sel.op + "/" + sel.line + "/" + sel.st] || {})[dir]) || "";
      var dirJa = INDEX.dirs[dir] || "";
      if (/方面$/.test(dirJa)) dirJa = "";
      var dirDisp = dirJa ? bTrDir(dirJa, dir) : "";
      var notes = rows.map(noteOf);
      var bmsg = (bLang() === "ja") ? msg : (infos.length ? infos.map(function (x) { return bTrLn(l.name, o.id) + " · " + bTrSvc(infoLabel(x)); }).join("  ") : bTrLn(l.name, o.id) + " · " + bt("normal"));
      if (!infos.length && live.at && !live.err) {
        var r0 = rows[0], d0 = r0 && !(r0.next && r0.m - nowMin > 180) ? delayOf(r0) : 0;
        if (d0 >= 1) bmsg = bLang() === "ja" ? (l.name + "　先発の" + r0.dest + "ゆきは約" + d0 + "分遅れています") : (bTrLn(l.name, o.id) + " · " + bTrDest(r0.destFull || r0.dest) + " · " + bt("delayMin", { m: d0 }));
      }
      // Give destinations the remaining width; drop the notes column entirely
      // when this platform has no per-train notes.
      var hasNotes = notes.some(function (n) { return n != null && String(n).trim() !== ""; });
      html += '<div class="board"><div class="bhead" style="--lc:' + esc(l.color) + '">' +
        (dirDisp ? '<div class="en"><b>' + esc(dirDisp) + "</b></div>" : "") +
        '<span class="lcode">' + esc(code) + '</span>' +
        '<div class="dest">' + dirHtml(head) + '</div>' +
        (pl ? '<div class="plate' + (pl.length > 3 ? " plate-sm" : "") + '">' + esc(pl) + "</div>" : "") + "</div>" +
        '<div class="led"><div class="grid board-grid ' + (hasNotes ? "has-notes" : "no-notes") + '"><div class="board-row board-labels">' +
        '<span class="lbl typecol">' + esc(bt("colType")) + '</span><span class="lbl dest">' + esc(bt("colDest")) + '</span><span class="lbl tcol">' + esc(bt("colTime")) + '</span>' +
        (hasNotes ? '<span class="lbl dcol">' + esc(bt("colNote")) + '</span>' : '') + '</div>';
      rows.forEach(function (r, i) {
        // T-59: time column shows delay-adjusted expected time (scheduled
        // + delay); the note column still states the delay minutes.
        var dm = r.next && r.m - nowMin > 180 ? 0 : delayOf(r);
        var m = (r.m + dm) % 1440, hh = Math.floor(m / 60), mm = m % 60;
        var typeText = String(bTrTy(r.name || r.type) || "");
        var typeUnits = 0;
        Array.from(typeText).forEach(function (ch) { typeUnits += ch.charCodeAt(0) <= 255 ? 0.55 : 1; });
        var rowCls = "board-row" + (typeUnits > 2 ? " long-type" : "") + (typeUnits >= 8 ? " very-long-type" : "");
        html += '<div class="' + rowCls + '"><span class="l typecol">' + esc(typeText) + '</span><span class="l dest">' + esc(bLang() === "ja" ? destOf(r) : bTrDest(destOf(r) === r.dest ? (r.destFull || r.dest) : destOf(r))) + "</span>" +
          '<span class="l tcol">' + (r.next ? '<small class="next-day">' + esc(bt("nextDay").trim()) + '</small>' : "") + hh + ":" + p2(mm) + cdHtml(r) + "</span>" +
          (hasNotes ? '<span class="l sm dcol">' + esc(notes[i]) + "</span>" : "") + "</div>";
      });
      html += "</div>";
      if (!rows.length) html += '<div class="empty">' + esc(bt("ended")) + '</div>';
      html += '<div class="msg"><span>' + esc(bmsg) + "</span></div></div></div>";
    });
    if (!order.length) html = '<div class="board"><div class="led"><div class="empty">' + esc(bt("noData")) + '</div></div></div>';
    if (html !== lastHtml) { $("boards").innerHTML = html; lastHtml = html; }

    var calText = { Weekday: bt("wd"), Saturday: bt("sat"), Holiday: bt("hol") }[cToday];
    var lateNight = new Date(local).getUTCHours() < 3;
    var foot = [calText + (mode === "auto" && holiday && bLang() === "ja" ? "（" + holiday + "）" : "") + (mode !== "auto" ? bt("manual") : "") +
      (mode === "auto" && lateNight ? bt("late") : "") + " · " + bt("schedNote")];
    if (live.at) foot.push("· " + bt("delayData", { t: hm(live.at), src: liveSrcText(live.src) }) + (delaysOld ? " ・ " + bt("delayOld") : ""));
    if (live.err) foot.push("· " + bt("delayErr"));
    var fh = foot.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("");
    if (fh !== lastFoot) { $("foot").innerHTML = fh; lastFoot = fh; }
    // T-51: publish board delay state (null = unknown: no live data or stale >20min)
    // T-52: signature excludes live.at — it changes on every 60s live fetch, so
    // including it dispatched dkt:boardstate (badge + alt-panel re-render) once a
    // minute even when the delay shown did not change. Staleness still flips
    // bsMax to null via delaysOld on the 15s redraw, so nothing is lost.
    var bsMax = (live.at && !live.err && !delaysOld) ? boardMaxDelay : null;
    var bsSig = sel.op + "/" + sel.line + "/" + sel.st + "/" + bsMax;
    if (bsSig !== boardStateSig) {
      boardStateSig = bsSig;
      boardState = { op: sel.op, line: sel.line, st: sel.st, maxDelay: bsMax, at: live.at };
      try { window.dispatchEvent(new CustomEvent("dkt:boardstate", { detail: { board: boardState } })); } catch (e) {}
    }
  }

  // 長い駅名は発車標と同じように短縮
  function shortName(n) {
    return String(n || "").replace(/羽田空港第[１1]・第[２2]ターミナル/g, "羽田空港").replace(/羽田空港第[２2]ターミナル/g, "羽田空港第２")
      .replace(/[〈(（][^〉)）]*[〉)）]/g, "");
  }
  function lcInk(c) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(c || ""));
    if (!m) return "#fff";
    var n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) > 160 ? "#111" : "#fff";
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  // T-63: kanji variant folding — Traditional / Simplified / Japanese variants -> one canonical form
  var KANJI_VARIANTS = {
    "浅": "淺濵", "渋": "澀澁濇涩", "浜": "濱濵滨", "横": "橫", "広": "廣广", "桜": "櫻樱", "関": "關関关關", "亀": "龜亀龟",
    "両": "兩两", "沢": "澤泽", "駅": "驛驿", "国": "國囯国", "台": "臺颱檯", "竜": "龍竜龙", "黒": "黑", "塩": "鹽盐",
    "豊": "豐丰", "万": "萬万", "学": "學斈学", "会": "會会", "円": "圓圆", "芸": "藝蓺艺", "鉄": "鐵銕铁", "気": "氣気气",
    "仏": "佛仏", "弁": "辨瓣辯辯", "辺": "邊邉边", "蔵": "藏蔵", "巣": "巢", "滝": "瀧滝", "県": "縣县", "恵": "惠",
    "穂": "穗", "桧": "檜桧", "岳": "嶽", "条": "條条", "寿": "壽夀寿", "尽": "盡儘尽", "昼": "晝昼", "当": "當当",
    "党": "黨党", "灯": "燈灯", "独": "獨独", "売": "賣卖", "麦": "麥麦", "蛮": "蠻蛮", "宝": "寶寳宝", "払": "拂",
    "変": "變变", "弁": "辨", "舗": "舖鋪", "穂": "穗", "毎": "每", "黙": "默", "訳": "譯译", "薬": "藥葯药",
    "与": "與与", "余": "餘余", "誉": "譽誉", "予": "豫", "揺": "搖摇", "来": "來来", "頼": "賴赖", "乱": "亂乱",
    "覧": "覽览", "両": "兩", "猟": "獵猎", "緑": "綠绿", "塁": "壘垒", "礼": "禮礼", "霊": "靈灵", "恋": "戀恋",
    "炉": "爐炉", "労": "勞劳", "楼": "樓楼", "湾": "灣湾", "欧": "歐欧", "殴": "毆殴", "応": "應应", "奥": "奧奥",
    "価": "價价", "画": "畫畵画", "壊": "壞坏", "懐": "懷怀", "楽": "樂乐", "渇": "渴", "巻": "卷捲", "陥": "陷",
    "勧": "勸劝", "歓": "歡欢", "観": "觀观", "顔": "顏颜", "帰": "歸归", "亀": "龜", "旧": "舊旧", "拠": "據据",
    "挙": "舉举", "虚": "虛虚", "峡": "峽峡", "挟": "挾挟", "狭": "狹狭", "郷": "鄉鄕乡", "暁": "曉晓", "区": "區区",
    "駆": "驅駈驱", "勲": "勳勛", "径": "徑径", "茎": "莖茎", "渓": "溪谿", "経": "經经", "継": "繼继", "撃": "擊击",
    "県": "縣", "倹": "儉俭", "剣": "劍劒剑", "圏": "圈", "検": "檢检", "献": "獻献", "権": "權权", "顕": "顯显",
    "験": "驗验", "厳": "嚴严", "戸": "戶戸", "呉": "吳呉", "娯": "娛娱", "効": "效", "幸": "倖", "恒": "恆",
    "荒": "荒", "号": "號号", "砕": "碎", "済": "濟济", "斎": "齋斎斋", "剤": "劑剂", "咲": "咲", "冊": "册",
    "雑": "雜襍杂", "参": "參叅参", "惨": "慘惨", "蚕": "蠶蚕", "賛": "贊讚赞", "残": "殘残", "祉": "祉", "糸": "絲丝",
    "歯": "齒齿", "児": "兒儿", "辞": "辭辞", "湿": "濕溼湿", "実": "實実实", "写": "寫写", "釈": "釋释", "収": "收",
    "従": "從从", "渋": "澀", "獣": "獸兽", "縦": "縱纵", "粛": "肅肃", "処": "處処处", "暑": "暑", "緒": "緒緖",
    "署": "署", "諸": "諸诸", "叙": "敘敍", "奨": "獎奬奖", "将": "將将", "渉": "涉", "焼": "燒烧", "称": "稱称",
    "証": "證证", "乗": "乘乗", "剰": "剩", "畳": "疊疉叠", "嬢": "孃", "譲": "讓让", "醸": "釀酿", "触": "觸触",
    "嘱": "囑嘱", "寝": "寢寝", "慎": "愼", "진": "", "図": "圖图", "粋": "粹", "酔": "醉", "随": "隨随", "髄": "髓",
    "数": "數数", "枢": "樞枢", "瀬": "瀨瀬濑", "声": "聲声", "窃": "竊窃", "摂": "攝摄", "専": "專专", "戦": "戰战",
    "践": "踐践", "銭": "錢钱", "潜": "潛濳", "繊": "纖纎纤", "禅": "禪禅", "双": "雙双", "壮": "壯壮", "荘": "莊庄",
    "捜": "搜", "挿": "插插", "争": "爭争", "総": "總総总", "聡": "聰聪", "荘": "莊", "装": "裝装", "騒": "騷騒骚",
    "増": "增増", "憎": "憎", "臓": "臟臓脏", "即": "卽", "続": "續续", "堕": "墮堕", "体": "體軆体", "対": "對对",
    "帯": "帶帯带", "滞": "滯滞", "台": "臺", "滝": "瀧", "択": "擇择", "沢": "澤", "単": "單单", "担": "擔担",
    "胆": "膽胆", "団": "團団团", "弾": "彈弹", "断": "斷断", "痴": "癡", "遅": "遲迟", "虫": "蟲", "鋳": "鑄铸",
    "庁": "廳庁厅", "聴": "聽听", "勅": "敕", "鎮": "鎮镇", "逓": "遞递", "鉄": "鐵", "転": "轉转", "点": "點点",
    "伝": "傳传", "都": "都", "嶋": "島岛", "嶌": "島", "岛": "島", "稲": "稻稲", "読": "讀读", "突": "突", "届": "屆届",
    "縄": "繩绳", "弐": "貳贰", "悩": "惱恼", "脳": "腦脑", "覇": "霸", "廃": "廢废", "拝": "拜", "杯": "盃",
    "梅": "楳槑", "売": "賣", "陪": "陪", "伯": "伯", "髪": "髮髮发", "抜": "拔", "蛮": "蠻", "卑": "卑", "碑": "碑",
    "秘": "祕", "浜": "濱", "敏": "敏", "瓶": "瓶", "冨": "富", "侮": "侮", "歩": "步", "舗": "鋪", "宝": "寶",
    "没": "沒", "翻": "飜", "摩": "摩", "毎": "每", "万": "萬", "満": "滿满", "免": "免", "麺": "麵麪面", "黙": "默",
    "弥": "彌彌弥", "薮": "藪薮", "柳": "柳", "誉": "譽", "遥": "遙遥", "謡": "謠谣", "様": "樣样", "謡": "謠",
    "来": "來", "頼": "賴", "乱": "亂", "覧": "覽", "欄": "欄", "竜": "龍", "隆": "隆", "旅": "旅", "虜": "虜",
    "両": "兩", "猟": "獵", "緑": "綠", "涙": "淚涙", "塁": "壘", "励": "勵励", "礼": "禮", "霊": "靈",
    "齢": "齡龄", "暦": "曆暦历", "歴": "歷历", "恋": "戀", "練": "練练", "錬": "鍊煉炼", "炉": "爐", "労": "勞",
    "郎": "郞", "朗": "朗", "楼": "樓", "録": "錄录", "湾": "灣", "丼": "丼", "曾": "曽", "檜": "桧", "渕": "淵渊",
    "藪": "薮", "冨": "富", "嶋": "島", "龍": "竜", "櫻": "桜", "驛": "駅", "國": "国", "學": "学", "鐵": "鉄",
    "东": "東", "车": "車", "银": "銀", "门": "門", "桥": "橋", "场": "場", "园": "園", "叶": "葉", "马": "馬",
    "鸟": "鳥", "云": "雲", "电": "電", "线": "線", "岛": "島", "铁": "鉄", "广": "広", "龙": "竜", "龟": "亀",
    "涩": "渋", "滨": "浜", "泽": "沢", "樱": "桜", "关": "関", "两": "両", "驿": "駅", "盐": "塩", "丰": "豊",
    "万": "万", "学": "学", "会": "会", "艺": "芸", "气": "気", "边": "辺", "县": "県", "条": "条", "当": "当",
    "乐": "楽", "观": "観", "区": "区", "经": "経", "见": "見", "贝": "貝", "页": "頁", "风": "風", "飞": "飛",
    "长": "長", "冈": "岡", "内": "内", "团": "団", "图": "図", "圆": "円", "国": "国", "圣": "聖", "压": "圧",
    "卖": "売", "变": "変", "处": "処", "实": "実", "写": "写", "宝": "宝", "对": "対", "导": "導", "层": "層",
    "岁": "歳", "币": "幣", "师": "師", "带": "帯", "广": "広", "库": "庫", "应": "応", "开": "開", "异": "異",
    "张": "張", "弹": "弾", "归": "帰", "录": "録", "径": "径", "总": "総", "恋": "恋", "户": "戸", "择": "択",
    "换": "換", "摇": "揺", "数": "数", "无": "無", "时": "時", "显": "顕", "晓": "暁", "术": "術", "机": "機",
    "杂": "雑", "权": "権", "条": "条", "来": "来", "极": "極", "构": "構", "样": "様", "桥": "橋", "检": "検",
    "楼": "楼", "欢": "歓", "步": "歩", "气": "気", "汤": "湯", "沟": "溝", "河": "河", "泉": "泉", "泽": "沢",
    "浅": "浅", "济": "済", "滨": "浜", "濑": "瀬", "灯": "灯", "点": "点", "烧": "焼", "爱": "愛", "爷": "爺",
    "独": "独", "现": "現", "环": "環", "产": "産", "画": "画", "疗": "療", "发": "発", "盐": "塩", "础": "礎",
    "礼": "礼", "神": "神", "禅": "禅", "种": "種", "称": "称", "稻": "稲", "穗": "穂", "穷": "窮", "竞": "競",
    "筑": "築", "简": "簡", "类": "類", "红": "紅", "约": "約", "级": "級", "纪": "紀", "纳": "納", "纸": "紙",
    "细": "細", "终": "終", "经": "経", "结": "結", "给": "給", "络": "絡", "绝": "絶", "统": "統", "继": "継",
    "续": "続", "绳": "縄", "绿": "緑", "网": "網", "罗": "羅", "义": "義", "习": "習", "联": "聯", "胁": "脇",
    "胜": "勝", "脑": "脳", "舆": "輿", "舍": "舎", "舰": "艦", "艺": "芸", "芦": "芦", "苍": "蒼", "苏": "蘇",
    "药": "薬", "莲": "蓮", "萤": "蛍", "虫": "虫", "补": "補", "装": "装", "见": "見", "观": "観", "览": "覧",
    "觉": "覚", "触": "触", "计": "計", "订": "訂", "认": "認", "让": "譲", "议": "議", "记": "記", "讲": "講",
    "许": "許", "论": "論", "设": "設", "证": "証", "评": "評", "识": "識", "译": "訳", "试": "試", "诗": "詩",
    "话": "話", "语": "語", "说": "説", "请": "請", "读": "読", "调": "調", "谈": "談", "贝": "貝", "负": "負",
    "财": "財", "责": "責", "贤": "賢", "货": "貨", "质": "質", "贵": "貴", "贺": "賀", "资": "資", "赏": "賞",
    "赖": "頼", "赛": "賽", "赞": "賛", "车": "車", "轨": "軌", "转": "転", "轮": "輪", "轻": "軽", "载": "載",
    "较": "較", "辆": "輛", "辉": "輝", "输": "輸", "辞": "辞", "边": "辺", "达": "達", "迁": "遷", "过": "過",
    "迈": "邁", "运": "運", "近": "近", "还": "還", "进": "進", "远": "遠", "连": "連", "迟": "遅", "适": "適",
    "选": "選", "递": "逓", "邮": "郵", "邻": "隣", "郑": "鄭", "部": "部", "都": "都", "乡": "郷", "酱": "醤",
    "释": "釈", "里": "里", "针": "針", "钟": "鐘", "钢": "鋼", "钱": "銭", "铁": "鉄", "铃": "鈴", "银": "銀",
    "铺": "舗", "链": "鎖", "锁": "鎖", "锅": "鍋", "镇": "鎮", "长": "長", "门": "門", "闪": "閃", "闭": "閉",
    "问": "問", "间": "間", "闲": "閑", "闻": "聞", "阁": "閣", "阅": "閲", "队": "隊", "阳": "陽", "阴": "陰",
    "阵": "陣", "阶": "階", "际": "際", "陆": "陸", "陈": "陳", "险": "険", "随": "随", "隐": "隠", "难": "難",
    "雾": "霧", "静": "静", "韩": "韓", "页": "頁", "顶": "頂", "顺": "順", "须": "須", "顾": "顧", "顿": "頓",
    "预": "預", "领": "領", "频": "頻", "题": "題", "颜": "顔", "风": "風", "飞": "飛", "饭": "飯", "饮": "飲",
    "馆": "館", "马": "馬", "驻": "駐", "驾": "駕", "骑": "騎", "验": "験", "鱼": "魚", "鸟": "鳥", "鹤": "鶴",
    "鹰": "鷹", "麦": "麦", "黄": "黄", "黑": "黒", "齐": "斉", "齿": "歯", "龙": "竜", "龟": "亀"
  };
  var KANJI_FOLD = {};
  Object.keys(KANJI_VARIANTS).forEach(function (canon) {
    var vs = KANJI_VARIANTS[canon];
    for (var i = 0; i < vs.length; i++) { var v = vs.charAt(i); if (!KANJI_FOLD[v]) KANJI_FOLD[v] = canon; }
  });
  // canonical overrides (later duplicates above are harmless; force key mappings)
  KANJI_FOLD["淺"] = "浅";
  KANJI_FOLD["涩"] = "渋"; KANJI_FOLD["澀"] = "渋"; KANJI_FOLD["澁"] = "渋";
  KANJI_FOLD["濱"] = "浜"; KANJI_FOLD["滨"] = "浜"; KANJI_FOLD["曾"] = "曽"; KANJI_FOLD["筑"] = "筑";
  function foldKanji(s) {
    return String(s || "").replace(/[^\x00-\x7f]/g, function (c) { return KANJI_FOLD[c] || c; });
  }

  // T-63: Hiragana / Katakana -> Romaji (Hepburn + Kunrei variants, long-vowel variants)
  var KANA_ROMA = {
    "あ": "a", "い": "i", "う": "u", "え": "e", "お": "o",
    "か": "ka", "き": "ki", "く": "ku", "け": "ke", "こ": "ko", "が": "ga", "ぎ": "gi", "ぐ": "gu", "げ": "ge", "ご": "go",
    "さ": "sa", "し": "shi", "す": "su", "せ": "se", "そ": "so", "ざ": "za", "じ": "ji", "ず": "zu", "ぜ": "ze", "ぞ": "zo",
    "た": "ta", "ち": "chi", "つ": "tsu", "て": "te", "と": "to", "だ": "da", "ぢ": "ji", "づ": "zu", "で": "de", "ど": "do",
    "な": "na", "に": "ni", "ぬ": "nu", "ね": "ne", "の": "no",
    "は": "ha", "ひ": "hi", "ふ": "fu", "へ": "he", "ほ": "ho", "ば": "ba", "び": "bi", "ぶ": "bu", "べ": "be", "ぼ": "bo",
    "ぱ": "pa", "ぴ": "pi", "ぷ": "pu", "ぺ": "pe", "ぽ": "po",
    "ま": "ma", "み": "mi", "む": "mu", "め": "me", "も": "mo",
    "や": "ya", "ゆ": "yu", "よ": "yo", "ら": "ra", "り": "ri", "る": "ru", "れ": "re", "ろ": "ro",
    "わ": "wa", "ゐ": "i", "ゑ": "e", "を": "o", "ん": "n",
    "ゔ": "vu", "ぁ": "a", "ぃ": "i", "ぅ": "u", "ぇ": "e", "ぉ": "o", "ゎ": "wa"
  };
  var KANA_YOON = {
    "きゃ": "kya", "きゅ": "kyu", "きょ": "kyo", "ぎゃ": "gya", "ぎゅ": "gyu", "ぎょ": "gyo",
    "しゃ": "sha", "しゅ": "shu", "しょ": "sho", "じゃ": "ja", "じゅ": "ju", "じょ": "jo",
    "ちゃ": "cha", "ちゅ": "chu", "ちょ": "cho", "ぢゃ": "ja", "ぢゅ": "ju", "ぢょ": "jo",
    "にゃ": "nya", "にゅ": "nyu", "にょ": "nyo", "ひゃ": "hya", "ひゅ": "hyu", "ひょ": "hyo",
    "びゃ": "bya", "びゅ": "byu", "びょ": "byo", "ぴゃ": "pya", "ぴゅ": "pyu", "ぴょ": "pyo",
    "みゃ": "mya", "みゅ": "myu", "みょ": "myo", "りゃ": "rya", "りゅ": "ryu", "りょ": "ryo",
    "ふぁ": "fa", "ふぃ": "fi", "ふぇ": "fe", "ふぉ": "fo", "てぃ": "ti", "でぃ": "di", "うぃ": "wi", "うぇ": "we", "うぉ": "wo",
    "しぇ": "she", "ちぇ": "che", "じぇ": "je", "ゔぁ": "va"
  };
  function hiraOf(s) {
    return String(s || "").normalize("NFKC").replace(/[\u30a1-\u30f6]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 0x60); }).replace(/ー/g, "ー");
  }
  function isKanaQuery(s) { return /^[\u3041-\u3096\u30a1-\u30faー\s　]+$/.test(String(s || "").trim()); }
  function kanaToRomajiList(q) {
    var s = hiraOf(q).replace(/[\s　]/g, "");
    if (!s) return [];
    var units = []; // each: array of alternatives
    for (var i = 0; i < s.length; i++) {
      var two = s.substr(i, 2), c = s.charAt(i);
      if (two.length === 2 && KANA_YOON[two]) {
        var y = KANA_YOON[two], alts = [y];
        if (y === "sha") alts.push("sya"); if (y === "shu") alts.push("syu"); if (y === "sho") alts.push("syo");
        if (y === "cha") alts.push("tya"); if (y === "chu") alts.push("tyu"); if (y === "cho") alts.push("tyo");
        if (y === "ja") alts.push("zya", "jya"); if (y === "ju") alts.push("zyu", "jyu"); if (y === "jo") alts.push("zyo", "jyo");
        units.push({ a: alts }); i++; continue;
      }
      if (c === "っ") { units.push({ soku: true }); continue; }
      if (c === "ー") { units.push({ long: true }); continue; }
      var r = KANA_ROMA[c];
      if (!r) return [];
      var a2 = [r];
      if (r === "shi") a2.push("si"); if (r === "chi") a2.push("ti"); if (r === "tsu") a2.push("tu"); if (r === "fu") a2.push("hu");
      if (r === "ji") a2.push("zi"); if (c === "ぢ") a2.push("di"); if (c === "づ") a2.push("du"); if (c === "を") a2.push("wo");
      units.push({ a: a2, kana: c });
    }
    // resolve sokuon + ん
    var seqs = [[]];
    units.forEach(function (u, idx) {
      var next = [];
      seqs.forEach(function (seq) {
        if (u.soku) { next.push(seq.concat([{ soku: true }])); return; }
        if (u.long) { next.push(seq.concat([{ long: true }])); return; }
        u.a.forEach(function (r) {
          var rr = r;
          if (u.kana === "ん") {
            var nx = units[idx + 1];
            rr = "n";
            var opts = ["n"];
            if (nx && nx.a && /^[bmp]/.test(nx.a[0])) opts = ["n", "m"];
            else if (!nx) opts = ["n"];
            else opts = ["n", "nn"];
            opts.forEach(function (o) { next.push(seq.concat([o])); });
            return;
          }
          next.push(seq.concat([rr]));
        });
      });
      seqs = next.slice(0, 64);
    });
    var out = {};
    seqs.forEach(function (seq) {
      var str = "", pendingSoku = false, prevVowel = "";
      var longs = [];
      for (var k = 0; k < seq.length; k++) {
        var tk = seq[k];
        if (tk && tk.soku) { pendingSoku = true; continue; }
        if (tk && tk.long) { longs.push(str.length); str += prevVowel || ""; continue; }
        if (pendingSoku) { str += tk.charAt(0) === "c" ? "t" : tk.charAt(0); pendingSoku = false; }
        str += tk;
        prevVowel = /[aeiou]$/.test(tk) ? tk.charAt(tk.length - 1) : "";
      }
      out[str] = true;
      // long vowel variants: おう/おお -> o, うう -> u, ええ -> e, ああ -> a, いい -> i
      var v1 = str.replace(/ou/g, "o").replace(/oo/g, "o").replace(/uu/g, "u").replace(/ee/g, "e").replace(/aa/g, "a");
      out[v1] = true;
      var v2 = str.replace(/ou/g, "o");
      out[v2] = true;
      out[str.replace(/oo/g, "o")] = true;
    });
    return Object.keys(out).filter(Boolean);
  }

  // T-63: curated landmark / nickname aliases -> station names (substring match on station name)
  var SEARCH_ALIASES = [
    { keys: ["晴空塔", "晴空塔前", "天空树", "スカイツリー", "skytree", "tokyo skytree", "스카이트리"], targets: ["押上"] },
    { keys: ["雷門", "雷门", "かみなりもん", "カミナリモン", "kaminarimon", "淺草寺", "浅草寺", "센소지", "sensoji", "senso-ji"], targets: ["浅草"] },
    { keys: ["羽田", "羽田機場", "羽田机场", "羽田空港", "はねだ", "ハネダ", "haneda", "하네다", "하네다공항", "羽田空港第3ターミナル"], targets: ["羽田空港"] },
    { keys: ["成田", "成田機場", "成田机场", "成田空港", "なりた", "ナリタ", "narita", "나리타", "나리타공항"], targets: ["成田空港", "空港第２ビル"] },
    { keys: ["迪士尼", "迪斯尼", "ディズニー", "でぃずにー", "disney", "disneyland", "disneysea", "디즈니", "東京迪士尼", "東京ディズニーランド"], targets: ["舞浜"] },
    { keys: ["台場", "台场", "お台場", "おだいば", "だいば", "ダイバ", "odaiba", "다이바", "오다이바"], targets: ["台場", "東京テレポート", "お台場海浜公園"] },
    { keys: ["築地", "筑地", "つきじ", "ツキジ", "tsukiji", "츠키지"], targets: ["築地"] },
    { keys: ["鎌倉大仏", "鎌倉大佛", "镰仓大佛", "高徳院"], targets: ["長谷", "鎌倉"] },
    { keys: ["江之島", "江の島", "江之岛", "えのしま", "enoshima", "에노시마"], targets: ["江ノ島", "片瀬江ノ島", "湘南江の島"] },
    { keys: ["橫濱中華街", "横浜中華街", "横滨中华街", "中華街", "中华街"], targets: ["元町・中華街", "石川町", "日本大通り"] },
    { keys: ["秋葉原電器街", "秋叶原", "あきはばら", "akihabara"], targets: ["秋葉原"] },
    { keys: ["新宿御苑", "しんじゅくぎょえん"], targets: ["新宿御苑前"] },
    { keys: ["明治神宮", "めいじじんぐう"], targets: ["明治神宮前", "原宿"] },
    { keys: ["上野公園", "うえのこうえん"], targets: ["上野"] },
    { keys: ["東京鐵塔", "東京鉄塔", "东京铁塔", "とうきょうたわー"], targets: ["赤羽橋", "御成門", "神谷町"] },
    { keys: ["皇居", "こうきょ"], targets: ["東京", "大手町", "二重橋前"] }
  ];
  // ---------- 駅名検索 ----------
  var SIDX = null;
  function norm(s) {
    s = String(s || "").normalize("NFKC").toLowerCase();
    s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
    // カタカナ → ひらがな
    s = s.replace(/[\u30a1-\u30f6]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) - 0x60); });
    return s.replace(/[\s\-・'’.,〈〉()（）\/]/g, "");
  }
  function dictStationNames(ja) {
    var dict = window.DKT_TR && window.DKT_TR.stationDict ? window.DKT_TR.stationDict() : null;
    if (!dict) return null;
    var arr = dict[ja];
    if (!arr) {
      var stripped = String(ja).replace(/[〈(（][^〉)）]*[〉)）]/g, "").trim();
      if (stripped && stripped !== ja) arr = dict[stripped];
    }
    return arr || null;
  }
  function buildSearchIndex() {
    SIDX = [];
    var haveDict = !!(window.DKT_TR && window.DKT_TR.stationDict && window.DKT_TR.stationDict());
    INDEX.operators.forEach(function (o) {
      o.lines.forEach(function (l) {
        l.stations.forEach(function (s) {
          var names = [s.n, s.en || ""];
          var arr = dictStationNames(s.n);
          if (arr) {
            if (arr[0]) names.push(arr[0]);
            if (arr[1]) names.push(arr[1]);
            if (arr[2] && arr[2] !== "=") names.push(arr[2]);
            else if (arr[2] === "=" && arr[1]) names.push(arr[1]);
            if (arr[3]) names.push(arr[3]);
          }
          var keys = [], seen = {};
          names.forEach(function (nm) {
            if (!nm) return;
            [norm(nm), foldKanji(norm(nm))].forEach(function (k) { if (k && !seen[k]) { seen[k] = true; keys.push(k); } });
          });
          SIDX.push({ op: o.id, opName: o.name.replace(/（.*）/, ""), line: l.name, color: l.color, st: s.n, en: s.en || "", k: norm(s.n), ke: norm(s.en), keys: keys, kf: foldKanji(norm(s.n)), ids: s.ids, ok: foldKanji(norm(o.name)), oe: norm(o.id), lk: foldKanji(norm(l.name)), le: norm(l.en), dict: haveDict });
        });
      });
    });
    SIDX._dict = haveDict;
  }
  function tokens(q) { return String(q || "").split(/[\s\u3000]+/).map(norm).filter(Boolean); }
  // variants of one query token: itself, kanji-folded, kana->romaji, alias targets
  function tokenVariants(tk) {
    var vs = [{ v: tk, alias: false }, { v: foldKanji(tk), alias: false }];
    if (isKanaQuery(tk)) {
      kanaToRomajiList(tk).forEach(function (r) { if (r.length >= 2) vs.push({ v: r, alias: false, roma: true }); });
    }
    var qf = foldKanji(tk);
    SEARCH_ALIASES.forEach(function (al) {
      var hit = al.keys.some(function (key) {
        var kn = foldKanji(norm(key));
        if (!kn) return false;
        if (kn === qf || kn === tk) return true;
        // kana alias typed in kana / romaji
        if (isKanaQuery(tk) && isKanaQuery(key)) return norm(key) === tk;
        return false;
      });
      if (!hit && isKanaQuery(tk)) {
        var romas = kanaToRomajiList(tk);
        hit = al.keys.some(function (key) { var kn = norm(key); return /^[a-z]+$/.test(kn) && romas.indexOf(kn) >= 0; });
      }
      if (hit) al.targets.forEach(function (tg) { vs.push({ v: foldKanji(norm(tg)), alias: true }); });
    });
    var seen = {}, out = [];
    vs.forEach(function (x) { if (x.v && !seen[x.v + (x.alias ? "!" : "")]) { seen[x.v + (x.alias ? "!" : "")] = true; out.push(x); } });
    return out;
  }
  function tokenMatchesEntry(e, variants) {
    var nameHit = false, otherHit = false;
    variants.forEach(function (x) {
      var v = x.v;
      for (var i = 0; i < e.keys.length; i++) {
        var k = e.keys[i];
        if (x.alias) { if (k.indexOf(v) >= 0) { nameHit = true; return; } }
        else if (k.indexOf(v) >= 0) { nameHit = true; return; }
      }
      if (!x.alias && (e.ok.indexOf(v) >= 0 || e.oe.indexOf(v) >= 0 || e.lk.indexOf(v) >= 0 || e.le.indexOf(v) >= 0)) otherHit = true;
    });
    return nameHit ? 2 : otherHit ? 1 : 0;
  }
  // 検索欄1：会社・路線・駅（空白区切りは AND）／ 検索欄2：駅名で絞り込み。両方入力した場合は AND。
  // T-63: 5言語の駅名（英語・繁中・簡中・韓国語）＋漢字異体字＋ひらがな／カタカナ読み＋別名に対応
  function searchStations(q1) {
    var t1 = tokens(q1);
    if (!t1.length) return [];
    var dictReady = !!(window.DKT_TR && window.DKT_TR.stationDict && window.DKT_TR.stationDict());
    if (!SIDX || (!SIDX._dict && dictReady)) buildSearchIndex();
    var key = t1[t1.length - 1], out = [];
    var vars = t1.map(tokenVariants);
    var keyVars = vars[vars.length - 1];
    var majorOf = {}; INDEX.operators.forEach(function (o) { majorOf[o.id] = o.major ? 0 : 1; });
    SIDX.forEach(function (e) {
      var nameAll = true, ok = true;
      for (var i = 0; i < vars.length; i++) {
        var m = tokenMatchesEntry(e, vars[i]);
        if (!m) { ok = false; break; }
        if (m !== 2) nameAll = false;
      }
      if (!ok) return;
      var score = 3;
      if (nameAll) {
        score = 2;
        for (var j = 0; j < e.keys.length; j++) {
          var k = e.keys[j];
          for (var q = 0; q < keyVars.length; q++) {
            var v = keyVars[q].v;
            if (k === v) score = Math.min(score, 0);
            else if (k.indexOf(v) === 0) score = Math.min(score, 1);
          }
        }
      }
      out.push({ e: e, score: score, major: majorOf[e.op] });
    });
    out.sort(function (a, b) { return a.score - b.score || a.major - b.major || a.e.st.length - b.e.st.length || (a.e.st < b.e.st ? -1 : a.e.st > b.e.st ? 1 : 0); });
    // T-48: when any station NAME matches the query, drop results that matched only via
    // line/operator names (e.g. 中山, 古淵 on 横浜線 or ブルーライン stations of 横浜市営地下鉄).
    var nameHits = out.filter(function (x) { return x.score <= 2; });
    if (nameHits.length) out = nameHits;
    return out.map(function (x) { return x.e; });
  }
  function pickStation(e) {
    sel = { op: e.op, line: e.line, st: e.st };
    syncSelects(); // 既存の選択ロジック（保存も含む）
    render(true);
  }

  // ---------- 履歴 ----------
  var HKEY = "dkt-hist", HMAX = 6;
  function histLoad() {
    try { var v = JSON.parse(localStorage.getItem(HKEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function histFind(h) {
    if (!SIDX) buildSearchIndex();
    return SIDX.filter(function (e) { return e.op === h.op && e.line === h.line && e.st === h.st; })[0] || null;
  }
  function histAdd(e) {
    var list = histLoad().filter(function (h) { return !(h.op === e.op && h.line === e.line && h.st === e.st); });
    list.unshift({ op: e.op, line: e.line, st: e.st });
    try { localStorage.setItem(HKEY, JSON.stringify(list.slice(0, HMAX))); } catch (x) {}
    histBarRender(); if ($("histmenu") && !$("histmenu").hidden) histRender();
  }
  // ---------- ドロップダウン共通 ----------
  var MENUS = {};
  function closeMenus(except) {
    Object.keys(MENUS).forEach(function (k) {
      if (k === except) return;
      MENUS[k].menu.hidden = true; MENUS[k].btn.setAttribute("aria-expanded", "false");
    });
    if (except !== "near") stopNearWatch();
  }
  function regMenu(key, btn, menu, onOpen) {
    MENUS[key] = { btn: btn, menu: menu };
    btn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var open = menu.hidden;
      closeMenus(open ? key : null);
      menu.hidden = !open; btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) { var q = $("qlist"); if (q) q.hidden = true; onOpen(); }
    });
    menu.addEventListener("click", function (ev) { ev.stopPropagation(); });
  }
  // 候補1件：鉄道会社／路線／駅 を縦に3行
  function stItem(e, dist, onPick, on) {
    var li = document.createElement("li"); li.className = "cand" + (on ? " on" : ""); li.style.setProperty("--lc", e.color || "#888");
    var sw = document.createElement("span"); sw.className = "sw";
    var col = document.createElement("span"); col.className = "col";
    var op = document.createElement("span"), ln = document.createElement("span"), nm = document.createElement("span");
    op.className = "op"; op.textContent = bTrOp(e.opName);
    ln.className = "ln"; ln.textContent = bTrLn(e.line, e.op) + (e.more ? bt("moreLines", { n: e.more }) : "");
    nm.className = "nm"; nm.textContent = bTrSt(e.st, e.en);
    col.appendChild(op); col.appendChild(ln); col.appendChild(nm); li.appendChild(sw); li.appendChild(col);
    if (dist) { var d = document.createElement("span"); d.className = "dist"; d.textContent = dist; li.appendChild(d); }
    li.addEventListener("click", onPick);
    return li;
  }
  function mergeByName(list) {
    var map = {}, out = [];
    list.forEach(function (e) {
      if (!map[e.st]) { map[e.st] = { st: e.st, items: [] }; out.push(map[e.st]); }
      if (!map[e.st].items.some(function (x) { return x.op === e.op && x.line === e.line; })) map[e.st].items.push(e);
    });
    return out;
  }
  function mergedItem(g, onRow, onLine) {
    var e0 = g.items[0];
    var li = document.createElement("li"); li.className = "cand search-merged"; li.style.setProperty("--lc", e0.color || "#888");
    var sw = document.createElement("span"); sw.className = "sw";
    var col = document.createElement("span"); col.className = "col";
    var nm = document.createElement("span"); nm.className = "nm"; nm.textContent = bTrSt(g.st, e0.en);
    var badges = document.createElement("span"); badges.className = "search-badges";
    g.items.forEach(function (e) {
      var b = document.createElement("span"); b.className = "search-badge";
      b.style.setProperty("--bc", e.color || "#446"); b.style.setProperty("--bi", lcInk(e.color));
      b.textContent = bTrOp(e.opName) + " " + bTrLn(e.line, e.op);
      b.addEventListener("click", function (ev) { ev.stopPropagation(); onLine(e); });
      badges.appendChild(b);
    });
    col.appendChild(nm); col.appendChild(badges);
    if (g.items.length > 1) { var h = document.createElement("span"); h.className = "search-lines-hint"; h.textContent = bt("searchLines"); col.appendChild(h); }
    li.appendChild(sw); li.appendChild(col);
    li.addEventListener("click", onRow);
    return li;
  }
  function noteLi(text, cls) {
    var li = document.createElement("li"); li.className = "note " + (cls || ""); li.textContent = text; return li;
  }
  function histItems() { return histLoad().map(histFind).filter(Boolean).slice(0, HMAX); }
  // 下の3つのプルダウン：最後の変更から10秒たったら、そのときの駅を入力履歴に入れる
  var SEL_HIST_WAIT = 10000, selHistTimer = null;
  function cancelSelHist() { if (selHistTimer) { clearTimeout(selHistTimer); selHistTimer = null; } }
  function scheduleSelHist() {
    cancelSelHist();
    selHistTimer = setTimeout(function () {
      selHistTimer = null;
      var e = histFind({ op: sel.op, line: sel.line, st: sel.st });
      if (e) histAdd(e);
    }, SEL_HIST_WAIT);
  }
  function histPick(e) { cancelSelHist(); pickStation(e); histAdd(e); closeMenus(); $("q").value = ""; }
  // 履歴バー（常時表示）。ドロップダウンと同じ localStorage データを使う
  function histBarRender() {
    var ul = $("histchips"); ul.innerHTML = "";
    var items = histItems();
    if (!items.length) { var m = document.createElement("li"); m.className = "empty-h"; m.textContent = bt("histEmpty"); ul.appendChild(m); return; }
    items.forEach(function (e) {
      var li = document.createElement("li"), b = document.createElement("button"), n = document.createElement("b"), s = document.createElement("span");
      var w = document.createElement("div"), x = document.createElement("button");
      w.className = "favchip" + ((e.op === sel.op && e.line === sel.line && e.st === sel.st) ? " on" : ""); w.style.setProperty("--lc", e.color || "#888");
      b.type = "button"; b.className = "favpick"; b.title = e.opName + " " + e.line + " " + e.st;
      n.textContent = bTrSt(e.st, e.en); s.textContent = bTrLn(e.line, e.op);
      b.appendChild(n); b.appendChild(s);
      b.addEventListener("click", function () { histPick(e); });
      x.type = "button"; x.className = "favdel"; x.textContent = "×"; x.setAttribute("aria-label", bt("delHist", { s: bTrSt(e.st, e.en) })); x.title = bt("del");
      x.addEventListener("click", function (ev) {
        ev.stopPropagation();
        try { localStorage.setItem(HKEY, JSON.stringify(histLoad().filter(function (h) { return !(h.op === e.op && h.line === e.line && h.st === e.st); }))); } catch (err) {}
        histBarRender(); if ($("histmenu") && !$("histmenu").hidden) histRender();
      });
      w.appendChild(b); w.appendChild(x); li.appendChild(w);
      ul.appendChild(li);
    });
  }
  function histRender() {
    var ul = $("histmenu"), items = histItems();
    ul.innerHTML = "";
    if (!items.length) { ul.appendChild(noteLi(bt("histNone"))); return; }
    items.forEach(function (e) {
      ul.appendChild(stItem(e, "", function () { histPick(e); }, e.op === sel.op && e.line === sel.line && e.st === sel.st));
    });
  }


  // ---------- 常用駅（最大4件・登録順） ----------
  var FKEY = "dkt-fav", FMAX = 4, favNotice = "";
  function favLoad() {
    try { var v = JSON.parse(localStorage.getItem(FKEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function favSave(list) {
    try { localStorage.setItem(FKEY, JSON.stringify(list.slice(0, FMAX).map(function (f) { return { op: f.op, line: f.line, st: f.st }; }))); } catch (x) {}
  }
  function favItems() { return favLoad().map(histFind).filter(Boolean).slice(0, FMAX); }
  function sameStation(e) { return e.op === sel.op && e.line === sel.line && e.st === sel.st; }
  function favRender() {
    var ul = $("favchips"); if (!ul) return;
    ul.innerHTML = "";
    var items = favItems();
    if (!items.length) { var m = document.createElement("li"); m.className = "empty-h"; m.textContent = bt("favEmpty"); ul.appendChild(m); }
    items.forEach(function (e) {
      var li = document.createElement("li"), w = document.createElement("div");
      var b = document.createElement("button"), n = document.createElement("b"), s = document.createElement("span"), x = document.createElement("button");
      w.className = "favchip" + (sameStation(e) ? " on" : ""); w.style.setProperty("--lc", e.color || "#888");
      b.type = "button"; b.className = "favpick"; b.title = e.opName + " " + e.line + " " + e.st;
      n.textContent = bTrSt(e.st, e.en); s.textContent = bTrLn(e.line, e.op); b.appendChild(n); b.appendChild(s);
      b.addEventListener("click", function () { favNotice = ""; histPick(e); favRender(); }); // 履歴バーと同じ切り替え方
      x.type = "button"; x.className = "favdel"; x.textContent = "×"; x.setAttribute("aria-label", bt("delFav", { s: bTrSt(e.st, e.en) })); x.title = bt("del");
      x.addEventListener("click", function () {
        favNotice = "";
        favSave(favLoad().filter(function (f) { return !(f.op === e.op && f.line === e.line && f.st === e.st); }));
        favRender();
      });
      w.appendChild(b); w.appendChild(x); li.appendChild(w); ul.appendChild(li);
    });
    if (favNotice) { var t = document.createElement("li"); t.className = "fav-note"; t.setAttribute("role", "status"); t.textContent = favNotice; ul.appendChild(t); }
    favBtnUpdate();
  }
  function favBtnUpdate() {
    var btn = $("favadd"); if (!btn) return;
    var has = favItems().some(sameStation);
    btn.textContent = has ? bt("favAdded") : bt("favAdd");
    btn.disabled = has;
  }
  function favAddCurrent() {
    var e = histFind({ op: sel.op, line: sel.line, st: sel.st });
    if (!e) return;
    var items = favItems();
    favNotice = "";
    if (items.some(sameStation)) { favRender(); return; }
    if (items.length >= FMAX) { favNotice = bt("favMax"); favRender(); return; }
    items.push({ op: e.op, line: e.line, st: e.st });
    favSave(items);
    favRender();
  }
  function setupFav() {
    if ($("favadd")) $("favadd").onclick = favAddCurrent;
    favRender();
  }

  // ---------- 附近の駅 ----------
  var COORDS = null, nearSeq = 0, NEAR_MAX = 1000; // 直線距離 1km 以内のみ
  var nearWatch = null, nearLast = null;
  function stopNearWatch() {
    if (nearWatch != null && navigator.geolocation) navigator.geolocation.clearWatch(nearWatch);
    nearWatch = null; nearLast = null; nearSeq++;
  }
  function loadCoords() {
    if (COORDS) return Promise.resolve(COORDS);
    return getJSON("data/coords.json").then(function (c) { COORDS = c; return c; });
  }
  function hav(lat1, lng1, lat2, lng2) {
    var R = 6371000, r = Math.PI / 180, dLat = (lat2 - lat1) * r, dLng = (lng2 - lng1) * r;
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(a));
  }
  function fmtDist(m) { return m < 1000 ? "約" + (Math.round(m / 10) * 10 || 10) + "m" : "約" + (m / 1000).toFixed(1) + "km"; }
  function nearest(lat, lng) {
    if (!SIDX) buildSearchIndex();
    var best = {}; // 会社と駅名ごとにまとめる（同じ会社・同じ駅の複数路線は1件、同じ駅名でも会社が違えば別々）
    SIDX.forEach(function (e) {
      var d = Infinity;
      (e.ids || []).forEach(function (id) { var c = COORDS[id]; if (c) d = Math.min(d, hav(lat, lng, c[0], c[1])); });
      if (d === Infinity) return;
      var key = e.op + "\t" + e.st, b = best[key];
      if (!b) b = best[key] = { e: e, d: d, lines: {} };
      else if (d < b.d - 1) { b.d = d; b.e = e; }
      b.lines[e.op + "/" + e.line] = 1;
    });
    return Object.keys(best).map(function (k) { return best[k]; }).sort(function (a, b) { return a.d - b.d; }).filter(function (b) { return b.d <= NEAR_MAX; }); // 1km 以内の駅をすべて、近い順に
  }
  function renderNear(items, acc) {
    var ul = $("nearmenu"); ul.innerHTML = "";
    var accTxt = acc != null ? bt("nearAcc", { m: Math.round(acc) }) : "";
    if (acc != null && acc > 300) ul.appendChild(noteLi(accTxt + bt("nearAccLow"), "warn"));
    else if (accTxt) ul.appendChild(noteLi(accTxt));
    items.forEach(function (b) {
      var e = b.e, c = { op: e.op, opName: e.opName, line: e.line, color: e.color, st: e.st, more: Math.max(0, Object.keys(b.lines).length - 1) };
      ul.appendChild(stItem(c, fmtDist(b.d), function () { histPick(e); }));
    });
    if (!items.length) ul.appendChild(noteLi(bt("nearNone")));
    ul.appendChild(noteLi(bt("nearStraight")));
  }
  function openNear() {
    var ul = $("nearmenu"), my = ++nearSeq;
    ul.innerHTML = ""; ul.appendChild(noteLi(bt("nearLoading")));
    function fail(msg) { if (my !== nearSeq) return; ul.innerHTML = ""; ul.appendChild(noteLi(msg, "err")); }
    if (!navigator.geolocation) { fail(bt("nearNoGeo")); return; }
    loadCoords().then(function () {
      if (my !== nearSeq) return;
      // メニューが開いている間は位置を追い続け、移動したら最寄り駅を更新する。
      // maximumAge: 0 でキャッシュ済みの古い位置は使わない。閉じたら closeMenus が clearWatch する。
      nearWatch = navigator.geolocation.watchPosition(function (pos) {
        if (my !== nearSeq) return;
        var lat = pos.coords.latitude, lng = pos.coords.longitude;
        if (nearLast && hav(lat, lng, nearLast[0], nearLast[1]) < 10) return; // 10m 未満の揺れでは描き直さない
        nearLast = [lat, lng];
        renderNear(nearest(lat, lng), pos.coords.accuracy);
      }, function (err) {
        if (nearLast) return; // 一度取れていれば、一時的な失敗では表示を消さない
        fail(err && err.code === 1 ? bt("nearDenied") :
          err && err.code === 3 ? bt("nearTimeout") : bt("nearFail"));
      }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 });
    }, function () { fail(bt("nearCoordFail")); });
  }
  function setupMenus() {
    if ($("histbtn")) regMenu("hist", $("histbtn"), $("histmenu"), histRender);
    regMenu("near", $("nearbtn"), $("nearmenu"), openNear);
    document.addEventListener("click", function () { closeMenus(); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") closeMenus(); });
  }
  function setupSearch() {
    var q = $("q"), ul = $("qlist"), cands = [], act = -1, composing = false, MAXC = 40;
    function close() { ul.hidden = true; act = -1; }
    function paint() {
      Array.prototype.forEach.call(ul.querySelectorAll(".cand"), function (li, i) { li.classList.toggle("on", i === act); });
      var li = ul.querySelectorAll(".cand")[act]; if (li && li.scrollIntoView) li.scrollIntoView({ block: "nearest" });
    }
    function choose(i) {
      var e = cands[i] && cands[i].items[0]; if (!e) return;
      cancelSelHist(); pickStation(e); histAdd(e); q.value = ""; close(); q.blur();
    }
    function show() {
      closeMenus();
      var all = searchStations(q.value);
      var groupsAll = mergeByName(all);
      cands = groupsAll.slice(0, MAXC);
      ul.innerHTML = "";
      if (!q.value.trim()) { close(); return; }
      if (!cands.length) ul.appendChild(noteLi(bt("searchNone")));
      cands.forEach(function (g, i) {
        var li = mergedItem(g, function () { choose(i); }, function (e) {
          cancelSelHist(); pickStation(e); histAdd(e); q.value = ""; close(); q.blur();
        });
        li.setAttribute("role", "option");
        li.addEventListener("mousedown", function (ev) { ev.preventDefault(); });
        ul.appendChild(li);
      });
      if (groupsAll.length > MAXC) ul.appendChild(noteLi(bt("searchMore", { n: groupsAll.length - MAXC })));
      act = cands.length ? 0 : -1; paint(); ul.hidden = false;
      // 駅名が完全一致し、候補がひとつだけならそのまま切り替える
      var t1 = tokens(q.value);
      if (!composing && groupsAll.length === 1 && t1.length === 1 && all[0].k === t1[0]) choose(0);
    }
    [q].forEach(function (inp) {
      inp.addEventListener("input", function () { if (!composing) show(); });
      inp.addEventListener("compositionstart", function () { composing = true; });
      inp.addEventListener("compositionend", function () { composing = false; show(); });
      inp.addEventListener("focus", function () { closeMenus(); if (inp.value.trim()) { inp.select(); show(); } });
      inp.addEventListener("keydown", function (ev) {
        if (composing || ev.isComposing) return;
        if (ev.key === "ArrowDown") { ev.preventDefault(); if (ul.hidden) show(); else { act = Math.min(cands.length - 1, act + 1); paint(); } }
        else if (ev.key === "ArrowUp") { ev.preventDefault(); act = Math.max(0, act - 1); paint(); }
        else if (ev.key === "Enter") { ev.preventDefault(); if (!ul.hidden && cands.length) choose(act < 0 ? 0 : act); }
        else if (ev.key === "Escape") { close(); }
      });
    });
    document.addEventListener("click", function (ev) { if (!$("search").contains(ev.target)) close(); });
    histBarRender();
  }

  // ---------- init ----------
  getJSON("data/index.json").then(function (idx) {
    INDEX = idx;
    if (window.DKT_TR && window.DKT_TR.registerIndexStations) window.DKT_TR.registerIndexStations(idx);
    var saved = loadSavedSel();
    if (saved) {
      sel = saved;
      if (location.hash) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }
    } else if (!readHash()) {
      sel = { op: "TokyoMonorail", line: "羽田空港線", st: "羽田空港第3ターミナル" };
    }
    window.DKT = {
      getIndex: function () { return INDEX; },
      getSel: function () { return { op: sel.op, line: sel.line, st: sel.st, opObj: opObj(), lineObj: lineObj(), stObj: stObj() }; },
      getLive: function () { return live; },
      setOdptInfoProvider: function (fn) { odptInfoProvider = fn; },
      refreshServiceInfo: function () { if (INDEX) render(true); },
      getBoardState: function () { return boardState; },
      loadCoords: loadCoords,
      searchStations: searchStations,
      pickStation: function (e) { cancelSelHist(); pickStation(e); histAdd(e); },
      getFavorites: favItems,
      getHistory: histItems,
      hav: hav,
      fmtDist: fmtDist,
      refreshLive: fetchLive,
      refreshLang: function () { if (INDEX) { syncSelects(); lastHtml = ""; lastFoot = ""; render(true); } }
    };
    window.addEventListener("dkt-dict-ready", function () { if (INDEX) { syncSelects(); lastHtml = ""; lastFoot = ""; render(true); } });
    syncSelects();
    try { window.dispatchEvent(new CustomEvent("dkt:ready", { detail: { index: INDEX, sel: sel } })); } catch (e) {}
    var dvLang = (window.DKT_TR && window.DKT_TR.getLang) ? window.DKT_TR.getLang() : "ja";
    var dvMap = { ja: "時刻表データ（公共交通オープンデータセンター由来）・作成 ", en: "Timetable data (Public Transportation Open Data Center), built ", "zh-TW": "時刻表資料（公共交通開放資料中心）· 製作 ", "zh-CN": "时刻表数据（公共交通开放数据中心）· 制作 ", ko: "시간표 데이터(대중교통 오픈데이터센터) · 작성 " };
    $("dataver").textContent = (dvMap[dvLang] || dvMap.ja) + idx.built;
    $("op").onchange = function () { sel.op = this.value; sel.line = null; sel.st = null; syncSelects(); render(true); scheduleSelHist(); };
    $("line").onchange = function () {
      var prev = sel.st; sel.line = this.value; syncSelects();
      if (lineObj().stations.some(function (x) { return x.n === prev; })) { sel.st = prev; syncSelects(); }
      render(true); scheduleSelHist();
    };
    $("st").onchange = function () { sel.st = this.value; syncSelects(); render(true); scheduleSelHist(); };
    window.addEventListener("hashchange", function () { readHash(); syncSelects(); render(true); });
    Array.prototype.forEach.call(document.querySelectorAll("#mode button"), function (b) {
      b.onclick = function () {
        mode = b.getAttribute("data-v");
        Array.prototype.forEach.call(document.querySelectorAll("#mode button"), function (x) { x.classList.toggle("on", x === b); });
        render(true);
      };
    });
    $("refresh").onclick = function () { fetchLive(); };
    setupSearch();
    setupMenus();
    setupFav();
    getJSON("data/platforms.json").then(function (p) { PLAT = p || {}; lastHtml = ""; render(true); }).catch(function () {});
    render(true);
    fetchLive();
    setInterval(function () { render(false); }, 1000);
    setInterval(function () { if (!document.hidden) fetchLive(); }, LIVE_EVERY); // 背景では取りに行かない
    // タブを背景に置いた／画面ロックしたあと戻ってきたら、60秒周期を待たずにすぐ取り直す
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) { render(true); fetchLive(); }
    });
  }).catch(function () {
    $("boards").textContent = bt("dataFail");
  });
})();
