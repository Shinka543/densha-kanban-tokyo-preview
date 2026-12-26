"use strict";
// T-41: tourist spot photos (Wikimedia Commons) + Kanto manhole cards (GKP) inside TIC cards + browser.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function lang() {
    var l = (window.DKT_TR && window.DKT_TR.getLang) ? window.DKT_TR.getLang() : (document.documentElement.lang || "ja");
    return L[l] ? l : "ja";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  var L = {
    ja: {
      viewPhoto: "写真を見る", goBtn: "🚶 ここまでいく", photo: "写真", close: "閉じる",
      commons: "写真：Wikimedia Commons",
      sekkoku: "※ポケパーク カントーの外観写真はまだ Wikimedia にないため、ポケモンフォレスト入口にある「セッコク研究所」の内観写真を表示しています。",
      mhTitle: "マンホールカード", mhShort: "マンホールカード",
      stActive: "配布中", stSuspended: "配布休止中", stEnded: "配布終了", stUpcoming: "配布予定",
      pickup: "配布場所", hours: "配布時間", closed: "休業",
      official: "公式情報 ↗", gkp: "GKP公式ページ ↗",
      credit: "出典：下水道広報プラットホーム (GKP) マンホールカード",
      nearbyNote: "配布場所：{p}（この案内所の近く）",
      browserOpen: "🕳️ マンホールカード一覧 ({n})",
      browserTitle: "関東マンホールカード ({n})",
      prefAll: "すべて", fActive: "配布中のみ", fAll: "すべて", fTic: "案内所で配布",
      results: "{n}件", noResults: "条件に合うカードがありません。", loading: "読み込み中…",
      prefs: { "東京都": "東京都", "神奈川県": "神奈川県", "千葉県": "千葉県", "埼玉県": "埼玉県", "茨城県": "茨城県", "栃木県": "栃木県", "群馬県": "群馬県" }
    },
    en: {
      viewPhoto: "View photo", goBtn: "🚶 Go here", photo: "Photo", close: "Close",
      commons: "Photo: Wikimedia Commons",
      sekkoku: "* Wikimedia has no exterior photo of PokéPark KANTO yet, so this shows the interior of Prof. Sekkoku Lab at the Pokémon Forest entrance.",
      mhTitle: "Manhole Cards", mhShort: "Manhole Cards",
      stActive: "Distributing", stSuspended: "Suspended", stEnded: "Ended", stUpcoming: "Upcoming",
      pickup: "Pickup place", hours: "Hours", closed: "Closed",
      official: "Official info ↗", gkp: "GKP page ↗",
      credit: "Source: GKP (Japan Sewage Works Public Relations Platform) Manhole Cards",
      nearbyNote: "Pickup place: {p} (near this info center)",
      browserOpen: "🕳️ Manhole Cards ({n})",
      browserTitle: "Kanto Manhole Cards ({n})",
      prefAll: "All", fActive: "Distributing only", fAll: "All", fTic: "At info centers",
      results: "{n} cards", noResults: "No cards match these filters.", loading: "Loading…",
      prefs: { "東京都": "Tokyo", "神奈川県": "Kanagawa", "千葉県": "Chiba", "埼玉県": "Saitama", "茨城県": "Ibaraki", "栃木県": "Tochigi", "群馬県": "Gunma" }
    },
    "zh-TW": {
      viewPhoto: "查看照片", goBtn: "🚶 去這裡", photo: "照片", close: "關閉",
      commons: "照片：維基共享資源",
      sekkoku: "※維基共享資源目前尚無寶可夢樂園關都的外觀照片，因此顯示寶可夢森林入口處「石斛博士研究所」的內部照片。",
      mhTitle: "人孔蓋卡", mhShort: "人孔蓋卡",
      stActive: "發放中", stSuspended: "暫停發放", stEnded: "已結束發放", stUpcoming: "即將發放",
      pickup: "領取地點", hours: "領取時間", closed: "休息",
      official: "官方資訊 ↗", gkp: "GKP 官方頁面 ↗",
      credit: "資料來源：下水道宣導平台 (GKP) 人孔蓋卡",
      nearbyNote: "領取地點：{p}（位於此服務處附近）",
      browserOpen: "🕳️ 人孔蓋卡一覽 ({n})",
      browserTitle: "關東人孔蓋卡 ({n})",
      prefAll: "全部", fActive: "僅發放中", fAll: "全部", fTic: "服務處可領取",
      results: "{n} 張", noResults: "沒有符合條件的卡片。", loading: "載入中…",
      prefs: { "東京都": "東京都", "神奈川県": "神奈川縣", "千葉県": "千葉縣", "埼玉県": "埼玉縣", "茨城県": "茨城縣", "栃木県": "櫪木縣", "群馬県": "群馬縣" }
    },
    "zh-CN": {
      viewPhoto: "查看照片", goBtn: "🚶 去这里", photo: "照片", close: "关闭",
      commons: "照片：维基共享资源",
      sekkoku: "※维基共享资源目前尚无宝可梦乐园关都的外观照片，因此显示宝可梦森林入口处“石斛博士研究所”的内部照片。",
      mhTitle: "井盖卡", mhShort: "井盖卡",
      stActive: "发放中", stSuspended: "暂停发放", stEnded: "已结束发放", stUpcoming: "即将发放",
      pickup: "领取地点", hours: "领取时间", closed: "休息",
      official: "官方信息 ↗", gkp: "GKP 官方页面 ↗",
      credit: "数据来源：下水道宣传平台 (GKP) 井盖卡",
      nearbyNote: "领取地点：{p}（位于此咨询处附近）",
      browserOpen: "🕳️ 井盖卡一览 ({n})",
      browserTitle: "关东井盖卡 ({n})",
      prefAll: "全部", fActive: "仅发放中", fAll: "全部", fTic: "咨询处可领取",
      results: "{n} 张", noResults: "没有符合条件的卡片。", loading: "加载中…",
      prefs: { "東京都": "东京都", "神奈川県": "神奈川县", "千葉県": "千叶县", "埼玉県": "埼玉县", "茨城県": "茨城县", "栃木県": "栃木县", "群馬県": "群马县" }
    },
    ko: {
      viewPhoto: "사진 보기", goBtn: "🚶 여기로 가기", photo: "사진", close: "닫기",
      commons: "사진: 위키미디어 공용",
      sekkoku: "※ 위키미디어 공용에 포켓파크 간토 외관 사진이 아직 없어, 포켓몬 숲 입구에 있는 '세키코쿠 박사 연구소' 내부 사진을 표시합니다.",
      mhTitle: "맨홀 카드", mhShort: "맨홀 카드",
      stActive: "배포 중", stSuspended: "배포 일시 중지", stEnded: "배포 종료", stUpcoming: "배포 예정",
      pickup: "배포 장소", hours: "배포 시간", closed: "휴무",
      official: "공식 정보 ↗", gkp: "GKP 공식 페이지 ↗",
      credit: "출처: 하수도 홍보 플랫폼 (GKP) 맨홀 카드",
      nearbyNote: "배포 장소: {p} (이 안내소 근처)",
      browserOpen: "🕳️ 맨홀 카드 목록 ({n})",
      browserTitle: "간토 맨홀 카드 ({n})",
      prefAll: "전체", fActive: "배포 중만", fAll: "전체", fTic: "안내소 배포",
      results: "{n}장", noResults: "조건에 맞는 카드가 없습니다.", loading: "불러오는 중…",
      prefs: { "東京都": "도쿄도", "神奈川県": "가나가와현", "千葉県": "지바현", "埼玉県": "사이타마현", "茨城県": "이바라키현", "栃木県": "도치기현", "群馬県": "군마현" }
    }
  };
  function t(k, p) {
    var d = L[lang()] || L.ja;
    var s = d[k] != null ? d[k] : L.ja[k];
    if (p && typeof s === "string") Object.keys(p).forEach(function (x) { s = s.split("{" + x + "}").join(String(p[x])); });
    return s;
  }
  function prefLabel(p) { return (L[lang()].prefs && L[lang()].prefs[p]) || p; }
  // Phrase-level translation for pickup place / address / hours free text
  var PHRASE = [
    ["※令和8年12月26日より配布開始します", { en: "Distribution starts December 26, 2026", "zh-TW": "※自2026年12月26日起開始發放", "zh-CN": "※自2026年12月26日起开始发放", ko: "※2026년 12월 26일부터 배포 시작" }],
    ["より配布開始します", { en: " distribution starts", "zh-TW": "起開始發放", "zh-CN": "起开始发放", ko: "부터 배포 시작" }],
    ["月曜日", { en: "Monday", "zh-TW": "週一", "zh-CN": "周一", ko: "월요일" }],
    ["本庁舎", { en: "main building", "zh-TW": "本廳舍", "zh-CN": "本厅舍", ko: "본청사" }],
    ["新宿区", { en: "Shinjuku Ward", "zh-TW": "新宿區", "zh-CN": "新宿区", ko: "신주쿠구" }],
    ["都庁点検日は休業", { en: "closed on TMG inspection days", "zh-TW": "都廳檢查日休息", "zh-CN": "都厅检查日休息", ko: "도청 점검일 휴무" }],
    ["都庁点検日", { en: "TMG inspection days", "zh-TW": "都廳檢查日", "zh-CN": "都厅检查日", ko: "도청 점검일" }],
    ["都庁", { en: "Tokyo Metropolitan Government Building", "zh-TW": "東京都廳", "zh-CN": "东京都厅", ko: "도쿄도청" }],
    ["西ケ原", { en: "Nishigahara", "zh-TW": "西原", "zh-CN": "西原", ko: "니시가하라" }],
    ["飛鳥山公園管理事務所内", { en: "inside Asukayama Park management office", "zh-TW": "飛鳥山公園管理事務所內", "zh-CN": "飞鸟山公园管理事务所内", ko: "아스카야마 공원 관리사무소 내" }],
    ["管理事務所内", { en: "inside the management office", "zh-TW": "管理事務所內", "zh-CN": "管理事务所内", ko: "관리사무소 내" }],
    ["（祝日の場合は翌平日）", { en: " (the next weekday if it is a holiday)", "zh-TW": "（若為國定假日則順延至下一個平日）", "zh-CN": "（如遇节假日则顺延至下一个平日）", ko: "(공휴일이면 다음 평일)" }],
    ["祝日の場合は翌平日", { en: "next weekday if holiday", "zh-TW": "若為國定假日則順延至下一個平日", "zh-CN": "如遇节假日则顺延至下一个平日", ko: "공휴일이면 다음 평일" }],
    ["月曜日", { en: "Monday", "zh-TW": "週一", "zh-CN": "周一", ko: "월요일" }],
    ["【平日】", { en: "[Weekdays]", "zh-TW": "【平日】", "zh-CN": "【平日】", ko: "【평일】" }],
    ["【休日】", { en: "[Holidays]", "zh-TW": "【假日】", "zh-CN": "【假日】", ko: "【휴일】" }],
    ["休日", { en: "holidays", "zh-TW": "假日", "zh-CN": "假日", ko: "휴일" }],
    ["高輪二丁目", { en: "Takanawa 2-chome", "zh-TW": "高輪二丁目", "zh-CN": "高轮二丁目", ko: "다카나와 2초메" }],
    ["港区", { en: "Minato Ward", "zh-TW": "港區", "zh-CN": "港区", ko: "미나토구" }],
    ["北区", { en: "Kita Ward", "zh-TW": "北區", "zh-CN": "北区", ko: "기타구" }],
    ["番", { en: "-", "zh-TW": "番", "zh-CN": "番", ko: "번" }],
    ["号", { en: "", "zh-TW": "號", "zh-CN": "号", ko: "호" }],
    ["渋沢×北区 飛鳥山おみやげ館", { en: "Shibusawa x Kita Ward Asukayama Souvenir Shop", "zh-TW": "澀澤×北區 飛鳥山伴手禮館", "zh-CN": "涩泽×北区 飞鸟山伴手礼馆", ko: "시부사와×기타구 아스카야마 기념품관" }],
    ["全国観光PRコーナー", { en: "National Tourism PR Corner", "zh-TW": "全國觀光PR專區", "zh-CN": "全国旅游PR专区", ko: "전국 관광 PR 코너" }],
    ["※令和8年12月26日より配布開始します", { en: "Distribution starts December 26, 2026", "zh-TW": "※自2026年12月26日起開始發放", "zh-CN": "※自2026年12月26日起开始发放", ko: "※2026년 12월 26일부터 배포 시작" }],
    ["閉館日", { en: "closing days", "zh-TW": "閉館日", "zh-CN": "闭馆日", ko: "휴관일" }],
    ["飛鳥山おみやげ館", { en: "Asukayama Souvenir Shop", "zh-TW": "飛鳥山伴手禮館", "zh-CN": "飞鸟山伴手礼馆", ko: "아스카야마 기념품관" }],
    ["渋沢", { en: "Shibusawa", "zh-TW": "澀澤", "zh-CN": "涩泽", ko: "시부사와" }],
    ["令和8年", { en: "2026", "zh-TW": "2026年", "zh-CN": "2026年", ko: "2026년" }],
    ["配布開始します", { en: "distribution starts", "zh-TW": "開始發放", "zh-CN": "开始发放", ko: "배포 시작" }],
    ["観光案内所", { en: "Tourist Information Center", "zh-TW": "觀光服務處", "zh-CN": "旅游咨询处", ko: "관광안내소" }],
    ["案内所", { en: "Information Center", "zh-TW": "服務處", "zh-CN": "咨询处", ko: "안내소" }],
    ["ねりま", { en: "Nerima ", "zh-TW": "練馬", "zh-CN": "练马", ko: "네리마 " }],
    ["年末年始", { en: "New Year holidays", "zh-TW": "年末年初", "zh-CN": "年末年初", ko: "연말연시" }],
    ["ただし、", { en: "Note: ", "zh-TW": "但", "zh-CN": "但", ko: "단, " }],
    ["ただし", { en: "Note: ", "zh-TW": "但", "zh-CN": "但", ko: "단 " }],
    ["はお休みです", { en: " closed", "zh-TW": "休息", "zh-CN": "休息", ko: " 휴무" }],
    ["お休みです", { en: "closed", "zh-TW": "休息", "zh-CN": "休息", ko: "휴무" }],
    ["休業日", { en: "Closed", "zh-TW": "休息日", "zh-CN": "休息日", ko: "휴무일" }],
    ["休館日", { en: "Closed", "zh-TW": "休館日", "zh-CN": "闭馆日", ko: "휴관일" }],
    ["定休日", { en: "Closed", "zh-TW": "公休日", "zh-CN": "公休日", ko: "정기 휴무" }],
    ["年中無休", { en: "open daily", "zh-TW": "全年無休", "zh-CN": "全年无休", ko: "연중무휴" }],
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
    ["市役所", { en: "City Hall", "zh-TW": "市役所", "zh-CN": "市政府", ko: "시청" }],
    ["区役所", { en: "Ward Office", "zh-TW": "區役所", "zh-CN": "区政府", ko: "구청" }],
    ["図書館", { en: "Library", "zh-TW": "圖書館", "zh-CN": "图书馆", ko: "도서관" }],
    ["博物館", { en: "Museum", "zh-TW": "博物館", "zh-CN": "博物馆", ko: "박물관" }],
    ["公園", { en: "Park", "zh-TW": "公園", "zh-CN": "公园", ko: "공원" }],
    ["センター", { en: "Center", "zh-TW": "中心", "zh-CN": "中心", ko: "센터" }],
    ["東京都", { en: "Tokyo", "zh-TW": "東京都", "zh-CN": "东京都", ko: "도쿄도" }],
    ["練馬区", { en: "Nerima Ward", "zh-TW": "練馬區", "zh-CN": "练马区", ko: "네리마구" }],
    ["練馬", { en: "Nerima", "zh-TW": "練馬", "zh-CN": "练马", ko: "네리마" }],
    ["丁目", { en: "-chome", "zh-TW": "丁目", "zh-CN": "丁目", ko: "초메" }],
    ["階", { en: "F", "zh-TW": "樓", "zh-CN": "楼", ko: "층" }],
    ["駅", { en: " Sta.", "zh-TW": "站", "zh-CN": "站", ko: "역" }],
    ["区", { en: " Ward", "zh-TW": "區", "zh-CN": "区", ko: "구" }],
    ["市", { en: " City", "zh-TW": "市", "zh-CN": "市", ko: "시" }],
    ["町", { en: "-cho", "zh-TW": "町", "zh-CN": "町", ko: "초" }],
    ["日", { en: "", "zh-TW": "日", "zh-CN": "日", ko: "일" }],
    ["西新宿", { en: "Nishi-Shinjuku ", "zh-TW": "西新宿", "zh-CN": "西新宿", ko: "니시신주쿠 " }],
    ["第一", { en: " No. 1 ", "zh-TW": "第一", "zh-CN": "第一", ko: " 제1" }],
    ["東京", { en: "Tokyo", "zh-TW": "東京", "zh-CN": "东京", ko: "도쿄" }]
  ];
  function phrase(text) {
    var out = String(text || ""), l = lang();
    if (l === "ja" || !out) return out;
    PHRASE.forEach(function (pair) { var v = pair[1][l]; if (v != null) out = out.split(pair[0]).join(v); });
    return out;
  }
  // T-63: English / Korean addresses need separators ("TokyoMinato WardTakanawa 2-chome21-2" -> "Tokyo, Minato Ward, Takanawa 2-chome 21-2")
  function addrPhrase(ad) {
    var out = phrase(ad), l = lang();
    if (l !== "en" && l !== "ko") return out;
    out = out.replace(/([a-z\u00C0-\u024F])([A-Z])/g, "$1, $2");
    if (l === "en") {
      out = out.replace(/([A-Za-z])(\d)/g, "$1 $2");
      out = out.replace(/(\d)(inside|F\b)/g, "$1 $2");
      out = out.replace(/([a-z])(inside)/g, "$1 $2");
      out = out.replace(/　/g, ", ");
    } else {
      out = out.replace(/(초메|구|시|도)(\d)/g, "$1 $2");
    }
    out = out.replace(/([가-힣])(\d)/g, "$1 $2");
    out = out.replace(/(\d)([가-힣])/g, "$1$2");
    return out.replace(/\s{2,}/g, " ").trim();
  }

  function lAddr(ad) {
    var l = lang();
    if (!ad || l === "ja") return ad || "";
    var e = mhI18n && mhI18n[ad];
    if (e && e[l]) return e[l];
    return addrPhrase(ad);
  }
  function seriesLabel(s) {
    var m = /第\s*(\d+)\s*弾/.exec(s || "");
    if (!m) return s || "";
    var n = parseInt(m[1], 10);
    var l = lang();
    if (l === "en") return "Series " + n;
    if (l === "zh-TW") return "第" + n + "彈";
    if (l === "zh-CN") return "第" + n + "弹";
    if (l === "ko") return "제" + n + "탄";
    return "第" + n + "弾";
  }
  function statusLabel(st) {
    return { active: t("stActive"), suspended: t("stSuspended"), ended: t("stEnded"), upcoming: t("stUpcoming") }[st] || st;
  }

  // ---------- Data ----------
  var photos = null, photosP = null;
  function loadPhotos() {
    if (photos) return Promise.resolve(photos);
    if (!photosP) photosP = fetch("data/spot-photos.json?v=20261226b").then(function (r) { return r.json(); }).then(function (d) { photos = d; return d; }).catch(function () { photosP = null; return null; });
    return photosP;
  }
  var mh = null, mhP = null, cardById = {};
  var mhI18n = null, mhI18nP = null;
  function loadMhI18n() {
    if (mhI18n) return Promise.resolve(mhI18n);
    if (!mhI18nP) mhI18nP = fetch("data/mh-i18n.json?v=20261225p").then(function (r) { return r.ok ? r.json() : {}; }).then(function (d) { mhI18n = d || {}; return mhI18n; }).catch(function () { mhI18n = {}; return mhI18n; });
    return mhI18nP;
  }
  function locText(s) {
    var l = lang();
    if (!s || l === "ja") return s || "";
    var e = mhI18n && mhI18n[s];
    if (e && e[l]) return e[l];
    return phrase(s);
  }
  function loadMh() {
    if (mh) return Promise.resolve(mh);
    if (!mhP) mhP = Promise.all([fetch("data/kanto-manhole-cards.json?v=20261225p").then(function (r) { return r.json(); }), loadMhI18n()]).then(function (res) {
      var d = res[0];
      mh = d; cardById = {};
      d.cards.forEach(function (c) { cardById[c.id] = c; });
      mhTicCardIds = {};
      Object.keys(d.tic).forEach(function (k) { d.tic[k].forEach(function (x) { mhTicCardIds[x.id] = true; }); });
      return d;
    }).catch(function (e) { mhP = null; throw e; });
    return mhP;
  }
  var mhTicCardIds = {};

  // ---------- Lightbox ----------
  var lb = null;
  function ensureLightbox() {
    if (lb) return lb;
    lb = document.createElement("div");
    lb.id = "photoLightbox";
    lb.className = "photo-lightbox";
    lb.hidden = true;
    lb.innerHTML =
      '<div class="plb-backdrop" data-plb-close="1"></div>' +
      '<div class="plb-box" role="dialog" aria-modal="true">' +
        '<button type="button" class="plb-close" data-plb-close="1">✕</button>' +
        '<div class="plb-imgwrap"><img class="plb-img" alt="" loading="lazy" referrerpolicy="no-referrer"></div>' +
        '<div class="plb-cap"><div class="plb-title"></div><div class="plb-note" hidden></div><div class="plb-credit"></div><div class="plb-extra" hidden></div></div>' +
      '</div>';
    document.body.appendChild(lb);
    lb.addEventListener("click", function (ev) {
      if (ev.target && ev.target.getAttribute && ev.target.getAttribute("data-plb-close")) closeLightbox();
    });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && lb && !lb.hidden) closeLightbox(); });
    return lb;
  }
  // opts: {src, title, creditText, creditUrl, note, extraHtml}
  var lbState = null;
  function openLightbox(opts) {
    ensureLightbox();
    lbState = opts;
    var img = lb.querySelector(".plb-img");
    img.removeAttribute("src");
    img.src = opts.src;
    img.alt = opts.title || "";
    lb.querySelector(".plb-title").textContent = opts.title || "";
    var note = lb.querySelector(".plb-note");
    note.hidden = !opts.note; note.textContent = opts.note || "";
    var cr = lb.querySelector(".plb-credit");
    cr.innerHTML = opts.creditUrl
      ? '<a href="' + esc(opts.creditUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(opts.creditText || "") + ' ↗</a>'
      : esc(opts.creditText || "");
    var ex = lb.querySelector(".plb-extra");
    ex.hidden = !opts.extraHtml; ex.innerHTML = opts.extraHtml || "";
    lb.querySelector(".plb-close").setAttribute("aria-label", t("close"));
    lb.hidden = false;
    document.body.classList.add("plb-open");
  }
  function closeLightbox() {
    if (!lb) return;
    lb.hidden = true;
    document.body.classList.remove("plb-open");
  }

  // ---------- Spot photo ----------
  function currentTitle() { var n = $("spotName"); return n ? n.textContent.trim() : ""; }
  // T-69: spot card shows a manhole card ONLY when the pickup place is
  // the same facility/address as the spot (verified spot-by-spot for all
  // 49 spots against kanto-manhole-cards.json; nearest-card distance
  // alone is NOT used -- e.g. Kappabashi's nearest pickup is 85m away
  // at a different facility/address and must not be shown).
  var SPOT_MH_SAME_FACILITY = {
    tocho_observatory: ["13-100-P1-01"],       // 全国観光PRコーナー, 都庁第一本庁舎1階 (same building)
    takanawa_gateway_city: ["13-101-S-01"],    // TAKANAWA GATEWAY Travel Service Center (same complex)
    asukayama_park: ["13-100-F1-01"]           // 飛鳥山おみやげ館, 飛鳥山公園管理事務所内 (same park)
  };
  function decorateSpotMh(spotId) {
    var card = $("spotCard");
    if (!card) return;
    var old = card.querySelector(".tic-mh"); if (old) old.remove();
    var oldTag = card.querySelector(".mh-tic-badge"); if (oldTag) oldTag.remove();
    var ids = SPOT_MH_SAME_FACILITY[spotId];
    if (!ids || !ids.length) return;
    loadMh().then(function (d) {
      var card2 = $("spotCard");
      if (!card2 || card2.hidden || card2.dataset.kind !== "spot" || card2.dataset.spotId !== spotId) return;
      var stale = card2.querySelector(".tic-mh"); if (stale) stale.remove();
      var cards = ids.map(function (id) { return cardById[id]; }).filter(Boolean);
      if (!cards.length) return;
      var sec = document.createElement("div");
      sec.className = "tic-mh";
      sec.innerHTML = '<div class="mh-head">🕳️ ' + esc(t("mhTitle")) + ' <span class="mh-count">' + cards.length + '</span></div><div class="mh-items"></div><div class="mh-credit">' + esc(t("credit")) + '</div>';
      var items = sec.querySelector(".mh-items");
      cards.forEach(function (c) {
        var it = document.createElement("div");
        it.className = "mh-item";
        it.innerHTML =
          '<button type="button" class="mh-thumb" aria-label="' + esc(t("viewPhoto")) + '"><img loading="lazy" referrerpolicy="no-referrer" src="' + esc(c.img) + '" alt="' + esc(cardTitle(c)) + '"></button>' +
          '<div class="mh-body"><div class="mh-name">' + esc(cardTitle(c)) + '</div>' +
          '<span class="mh-status st-' + esc(c.st) + '">' + esc(statusLabel(c.st)) + '</span>' +
          cardDetailHtml(c, null) + '</div>';
        it.querySelector(".mh-thumb").onclick = function () { openCardLightbox(c, null); };
        items.appendChild(it);
      });
      var anchor = $("spotLocker") || $("spotNear");
      anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    }).catch(function () {});
  }
  function decorateSpot(spotId) {
    decorateSpotMh(spotId); // T-69: also clears stale TIC manhole section
    loadPhotos().then(function (p) {
      var card = $("spotCard");
      if (!p || !card || card.hidden || card.dataset.kind !== "spot" || card.dataset.spotId !== spotId) return;
      var ph = p[spotId];
      var nameEl = $("spotName");
      var old = card.querySelector(".spot-photo");
      if (old) old.remove();
      if (!ph) { nameEl.classList.remove("has-photo"); nameEl.onclick = null; return; }
      nameEl.classList.add("has-photo");
      nameEl.setAttribute("role", "button");
      nameEl.setAttribute("tabindex", "0");
      nameEl.setAttribute("title", t("viewPhoto"));
      var open = function () {
        openLightbox({
          src: ph.u, title: currentTitle(),
          creditText: t("commons") + " · " + ph.c.replace(/^Wikimedia Commons\s*\/\s*/, ""),
          creditUrl: ph.w,
          note: ph.note === "sekkoku" ? t("sekkoku") : ""
        });
      };
      nameEl.onclick = open;
      nameEl.onkeydown = function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); open(); } };
      var fig = document.createElement("figure");
      fig.className = "spot-photo";
      fig.innerHTML =
        '<button type="button" class="spot-photo-btn" aria-label="' + esc(t("viewPhoto")) + '">' +
          '<img loading="lazy" referrerpolicy="no-referrer" src="' + esc(ph.u) + '" alt="' + esc(currentTitle()) + '">' +
          '<span class="spot-photo-badge">📷 ' + esc(t("viewPhoto")) + '</span>' +
        '</button>' +
        (ph.note === "sekkoku" ? '<figcaption class="spot-photo-note">' + esc(t("sekkoku")) + '</figcaption>' : "");
      fig.querySelector(".spot-photo-btn").onclick = open;
      // T-71: photo goes below the top header row (category badge + close).
      var hd = card.querySelector(".spot-card-head");
      var sc = card.querySelector(".spot-card-scroll");
      if (sc) sc.insertBefore(fig, sc.firstChild);
      else if (hd) card.insertBefore(fig, hd.nextSibling);
      else card.insertBefore(fig, card.firstChild);
    });
  }

  // ---------- Manhole cards in TIC card ----------
  function muniLabel(c) {
    var l = lang();
    if (c.ml && c.ml[l]) return c.ml[l];
    if (l !== "ja" && c.m) return locText(c.m);
    return c.m || "";
  }
  function cardTitle(c) {
    var mu = muniLabel(c);
    var se = seriesLabel(c.s);
    return [prefLabel(c.p), mu && mu !== c.p ? mu : "", se].filter(Boolean).join(lang() === "ja" ? " ・ " : " · ");
  }
  function cardDetailHtml(c, match) {
    var nearby = match && match.mt && match.mt !== "same_facility";
    var links = [];
    if (c.su) links.push('<a href="' + esc(c.su) + '" target="_blank" rel="noopener noreferrer">' + esc(t("official")) + '</a>');
    if (c.gp) links.push('<a href="' + esc(c.gp) + '" target="_blank" rel="noopener noreferrer">' + esc(t("gkp")) + '</a>');
    return (
      '<div class="mh-meta">' +
        (c.pl ? '<div>📍 <b>' + esc(t("pickup")) + ':</b> ' + esc(locText(c.pl)) + '</div>' : '') +
        (c.ad ? '<div class="mh-addr">' + esc(lAddr(c.ad)) + '</div>' : '') +
        (nearby && match.pn && match.pn !== c.pl ? '<div class="mh-near">' + esc(t("nearbyNote", { p: locText(match.pn) })) + '</div>' : '') +
        (c.h ? '<div>🕒 <b>' + esc(t("hours")) + ':</b> ' + esc(locText(c.h)) + '</div>' : '') +
        (links.length ? '<div class="mh-links">' + links.join(" · ") + '</div>' : '') +
      '</div>'
    );
  }
  function openCardLightbox(c, match) {
    openLightbox({
      src: c.img,
      title: cardTitle(c),
      creditText: t("credit"),
      creditUrl: c.gp || "https://www.gk-p.jp/mhcard/",
      extraHtml: '<div class="mh-lb"><span class="mh-status st-' + esc(c.st) + '">' + esc(statusLabel(c.st)) + '</span>' + cardDetailHtml(c, match) +
        ((c.la && c.lo) ? (function () {
          var walk = '<button type="button" class="walk-btn" data-walk-lat="' + c.la + '" data-walk-lng="' + c.lo +
            '" data-walk-name="' + esc(locText(c.pl) || cardTitle(c)) + '">' + esc(t("goBtn")) + '</button>';
          // T-53: side-by-side copy-coordinates button (shared map-hud helper).
          return (window.DKT_COPY && window.DKT_COPY.rowHtml) ? window.DKT_COPY.rowHtml(walk, c.la, c.lo) : walk;
        })() : '') + '</div>' 
    });
  }
  function decorateTic(ticId) {
    loadMh().then(function (d) {
      var card = $("spotCard");
      if (!card || card.hidden || card.dataset.kind !== "tic" || card.dataset.ticId !== ticId) return;
      var old = card.querySelector(".tic-mh");
      if (old) old.remove();
      var stale = card.querySelector(".spot-photo");
      if (stale) stale.remove();
      var nameEl = $("spotName");
      nameEl.classList.remove("has-photo"); nameEl.onclick = null;
      var matches = d.tic[ticId];
      var tag = $("spotCat");
      var oldTag = card.querySelector(".mh-tic-badge");
      if (oldTag) oldTag.remove();
      if (!matches || !matches.length) return;
      var badge = document.createElement("span");
      badge.className = "mh-tic-badge";
      badge.textContent = "🕳️ " + t("mhShort");
      tag.parentNode.insertBefore(badge, tag.nextSibling);
      var sec = document.createElement("div");
      sec.className = "tic-mh";
      sec.innerHTML = '<div class="mh-head">🕳️ ' + esc(t("mhTitle")) + ' <span class="mh-count">' + matches.length + '</span></div><div class="mh-items"></div><div class="mh-credit">' + esc(t("credit")) + '</div>';
      var items = sec.querySelector(".mh-items");
      matches.forEach(function (m) {
        var c = cardById[m.id];
        if (!c) return;
        var it = document.createElement("div");
        it.className = "mh-item";
        it.innerHTML =
          '<button type="button" class="mh-thumb" aria-label="' + esc(t("viewPhoto")) + '"><img loading="lazy" referrerpolicy="no-referrer" src="' + esc(c.img) + '" alt="' + esc(cardTitle(c)) + '"></button>' +
          '<div class="mh-body"><div class="mh-name">' + esc(cardTitle(c)) + '</div>' +
          '<span class="mh-status st-' + esc(c.st) + '">' + esc(statusLabel(c.st)) + '</span>' +
          cardDetailHtml(c, m) + '</div>';
        it.querySelector(".mh-thumb").onclick = function () { openCardLightbox(c, m); };
        items.appendChild(it);
      });
      var anchor = $("spotLocker") || $("spotNear");
      anchor.parentNode.insertBefore(sec, anchor.nextSibling);
    }).catch(function () {});
  }

  // ---------- TIC map highlight + browser entry (only while TIC layer is on) ----------
  var ticBar = null;
  function mhLayerOn() { var b = $("btnManhole"); return b ? b.classList.contains("on") : ticsOn(); }
  function ticsOn() { var b = $("btnTics"); return !!(b && b.classList.contains("on")); }
  function ensureTicBar() {
    if (ticBar) return ticBar;
    ticBar = document.createElement("div");
    ticBar.id = "mhTicBar";
    ticBar.className = "mh-tic-bar";
    ticBar.hidden = true;
    ticBar.innerHTML = '<button type="button" id="mhBrowserBtn" class="mh-browser-btn"></button>';
    // T-64: own row in the top HUD stack after the quest (tourism) ribbon:
    // tourism row shown -> third row; hidden -> second row. Never squeezed
    // into the modes row (long label wrapped and was covered by the > cue).
    var quest = $("questRibbon");
    var top = document.querySelector(".hud-top");
    if (quest && quest.parentNode) quest.parentNode.insertBefore(ticBar, quest.nextSibling);
    else if (top) top.appendChild(ticBar);
    else document.body.appendChild(ticBar);
    ticBar.querySelector("#mhBrowserBtn").onclick = openBrowser;
    return ticBar;
  }
  function refreshTicBar() {
    ensureTicBar();
    var on = ticsOn();
    ticBar.hidden = true; // T-71: manhole entry moved to the top toolbar (#btnManhole)
    if (!on) { if (browser && !browser.hidden) closeBrowser(); return; }
    loadMh().then(function (d) {
      ticBar.querySelector("#mhBrowserBtn").textContent = t("browserOpen", { n: d.cards.length });
      highlightTics();
    }).catch(function () {});
  }
  var ticCoords = null;
  function highlightTics() {
    var map = window._dktMap;
    if (!map || !mh || !mhLayerOn()) return;
    var run = function () {
      var src = map.getSource("kanto-tics-src");
      var data = src && src._data;
      if (!data || !data.features) return;
      var feats = data.features.filter(function (f) {
        return false;
      });
      if (!ticCoords) return;
      if (!map.getSource("tic-mh-src")) {
        map.addSource("tic-mh-src", { type: "geojson", data: { type: "FeatureCollection", features: ticCoords } });
        map.addLayer({
          id: "tic-mh-ring", type: "circle", source: "tic-mh-src", minzoom: 14.0,
          paint: { "circle-radius": 13, "circle-color": "rgba(0,0,0,0)", "circle-stroke-width": 2.4, "circle-stroke-color": "#fbbf24", "circle-opacity": 0.95 }
        }, map.getLayer("tic-points") ? "tic-points" : undefined);
      }
      if (map.getLayer("tic-mh-ring")) map.setLayoutProperty("tic-mh-ring", "visibility", mhLayerOn() ? "visible" : "none");
      // T-68: gold dot = manhole-card pickup place. Places already at a
      // tourist information center (same facility/building, or within
      // ~150m of a TIC gold ring) are NOT marked again to avoid overlap
      // with the TIC i-marker; only non-TIC distribution places get dots.
      if (!map.getSource("mh-cards-src")) {
        var atTic = {};
        Object.keys(mh.tic || {}).forEach(function (k) {
          (mh.tic[k] || []).forEach(function (x) {
            if (x.mt === "same_facility" || x.mt === "same_building") atTic[x.id] = true;
          });
        });
        var nearTicRing = function (lo, la) {
          return (ticCoords || []).some(function (f) {
            var c = f.geometry.coordinates;
            return Math.abs(c[0] - lo) < 0.0016 && Math.abs(c[1] - la) < 0.0014;
          });
        };
        var feats2 = mh.cards.filter(function (c) {
          return c.la && c.lo && !atTic[c.id] && !nearTicRing(c.lo, c.la);
        }).map(function (c) {
          return { type: "Feature", properties: { id: c.id, st: c.st }, geometry: { type: "Point", coordinates: [c.lo, c.la] } };
        });
        (mh.extra || []).forEach(function (x) {
          if (x.la && x.lo && !nearTicRing(x.lo, x.la)) feats2.push({ type: "Feature", properties: { id: x.id, st: "active" }, geometry: { type: "Point", coordinates: [x.lo, x.la] } });
        });
        map.addSource("mh-cards-src", { type: "geojson", data: { type: "FeatureCollection", features: feats2 } });
        map.addLayer({
          id: "mh-card-points", type: "circle", source: "mh-cards-src", minzoom: 14.0,
          paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 11, 5, 15, 8],
            "circle-color": ["match", ["get", "st"], "upcoming", "rgba(251,191,36,0.15)", "ended", "#94a3b8", "#fbbf24"],
            "circle-stroke-width": 2.2, "circle-stroke-color": "#b45309", "circle-opacity": 0.95 }
        });
        map.on("click", "mh-card-points", function (e) {
          var f = e.features && e.features[0]; if (!f) return;
          var c = cardById[f.properties.id]; if (c) openCardLightbox(c, null);
        });
        map.on("mouseenter", "mh-card-points", function () { map.getCanvas().style.cursor = "pointer"; });
        map.on("mouseleave", "mh-card-points", function () { map.getCanvas().style.cursor = ""; });
      }
      if (map.getLayer("mh-card-points")) map.setLayoutProperty("mh-card-points", "visibility", mhLayerOn() ? "visible" : "none");
    };
    if (!ticCoords) {
      fetch("data/kanto-tics.json").then(function (r) { return r.json(); }).then(function (d) {
        ticCoords = (d.centers || []).filter(function (x) { return !!mh.tic[x.id]; }).map(function (x) {
          return { type: "Feature", properties: { id: x.id }, geometry: { type: "Point", coordinates: [x.lng, x.lat] } };
        });
        run();
      }).catch(function () {});
    } else run();
  }
  function syncRingVisibility() {
    var map = window._dktMap;
    if (map && map.getLayer) { ["tic-mh-ring","mh-card-points"].forEach(function (id) { if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", mhLayerOn() ? "visible" : "none"); }); }
  }

  // ---------- Browser ----------
  var browser = null;
  var bState = { pref: "", status: "active", ticOnly: false };
  var PREFS = ["東京都", "神奈川県", "千葉県", "埼玉県", "茨城県", "栃木県", "群馬県"];
  function ensureBrowser() {
    if (browser) return browser;
    browser = document.createElement("div");
    browser.id = "mhBrowser";
    browser.className = "mh-browser";
    browser.hidden = true;
    browser.innerHTML =
      '<div class="mhb-panel" role="dialog" aria-modal="true">' +
        '<div class="mhb-head"><h2 class="mhb-title"></h2><button type="button" class="icon-btn mhb-close">✕</button></div>' +
        '<div class="mhb-prefs"></div>' +
        '<div class="mhb-status"></div>' +
        '<div class="mhb-count"></div>' +
        '<div class="mhb-grid"></div>' +
        '<div class="mhb-credit"></div>' +
      '</div>';
    document.body.appendChild(browser);
    browser.querySelector(".mhb-close").onclick = closeBrowser;
    browser.addEventListener("click", function (ev) { if (ev.target === browser) closeBrowser(); });
    return browser;
  }
  function renderBrowser() {
    if (!browser || !mh) return;
    browser.querySelector(".mhb-title").textContent = t("browserTitle", { n: mh.cards.length });
    browser.querySelector(".mhb-close").setAttribute("aria-label", t("close"));
    var pc = browser.querySelector(".mhb-prefs");
    pc.innerHTML = "";
    [["", t("prefAll")]].concat(PREFS.map(function (p) { return [p, prefLabel(p)]; })).forEach(function (pair) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "mhb-chip" + (bState.pref === pair[0] ? " on" : "");
      b.textContent = pair[1]; b.setAttribute("data-pref", pair[0]);
      b.onclick = function () { bState.pref = pair[0]; renderBrowser(); };
      pc.appendChild(b);
    });
    var sc = browser.querySelector(".mhb-status");
    sc.innerHTML = "";
    [["active", t("fActive")], ["all", t("fAll")], ["tic", t("fTic")]].forEach(function (pair) {
      var key = pair[0] === "tic" ? (bState.ticOnly ? "tic" : "") : (!bState.ticOnly ? bState.status : "");
      var b = document.createElement("button");
      b.type = "button"; b.className = "mhb-chip" + (key === pair[0] ? " on" : "");
      b.textContent = pair[1]; b.setAttribute("data-st", pair[0]);
      b.onclick = function () {
        if (pair[0] === "tic") bState.ticOnly = true;
        else { bState.ticOnly = false; bState.status = pair[0]; }
        renderBrowser();
      };
      sc.appendChild(b);
    });
    var list = mh.cards.filter(function (c) {
      if (bState.pref && c.p !== bState.pref) return false;
      if (bState.ticOnly) return !!mhTicCardIds[c.id];
      if (bState.status === "active") return c.st === "active";
      return true;
    });
    browser.querySelector(".mhb-count").textContent = t("results", { n: list.length });
    var grid = browser.querySelector(".mhb-grid");
    grid.innerHTML = "";
    if (!list.length) grid.innerHTML = '<div class="mhb-empty">' + esc(t("noResults")) + '</div>';
    list.forEach(function (c) {
      var el = document.createElement("button");
      el.type = "button";
      el.className = "mhb-card";
      el.setAttribute("data-card", c.id);
      el.innerHTML =
        '<span class="mhb-img"><img loading="lazy" referrerpolicy="no-referrer" src="' + esc(c.img) + '" alt="' + esc(cardTitle(c)) + '"></span>' +
        '<span class="mhb-name">' + esc(cardTitle(c)) + '</span>' +
        '<span class="mh-status st-' + esc(c.st) + '">' + esc(statusLabel(c.st)) + '</span>' +
        (c.pl ? '<span class="mhb-place">📍 ' + esc(locText(c.pl)) + '</span>' : '');
      el.onclick = function () { openCardLightbox(c, null); };
      grid.appendChild(el);
    });
    grid.scrollTop = 0;
    browser.querySelector(".mhb-credit").textContent = t("credit");
  }
  function openBrowser() {
    ensureBrowser();
    browser.hidden = false;
    browser.querySelector(".mhb-grid").innerHTML = '<div class="mhb-empty">' + esc(t("loading")) + '</div>';
    loadMh().then(renderBrowser).catch(function () {});
  }
  function closeBrowser() { if (browser) browser.hidden = true; }


  // ---------- T-71: toolbar manhole button + spot-card layout (grabber, header, scroll body, pinned actions) ----------
  var MH_BTN = { ja: "🕳️ マンホールカード", en: "🕳️ Manhole Cards", "zh-TW": "🕳️ 人孔蓋卡", "zh-CN": "🕳️ 井盖卡", ko: "🕳️ 맨홀 카드" };
  var mhOn = false;
  function refreshMhBtn() {
    var b = $("btnManhole"); if (!b) return;
    b.textContent = MH_BTN[lang()] || MH_BTN.ja;
    b.classList.toggle("on", mhOn);
    b.setAttribute("aria-pressed", mhOn ? "true" : "false");
  }
  function setMhLayer(on) {
    mhOn = !!on;
    refreshMhBtn();
    var map = window._dktMap;
    if (mhOn) {
      loadMh().then(function () { highlightTics(); syncRingVisibility(); }).catch(function () {});
      if (map && !map.getSource("mh-cards-src")) {
        setTimeout(function () { if (mhOn) { try { highlightTics(); } catch (e) {} } }, 1200);
      }
    } else {
      syncRingVisibility();
      if (browser && !browser.hidden) closeBrowser();
    }
  }
  function bindMhBtn() {
    var b = $("btnManhole"); if (!b) return;
    refreshMhBtn();
    b.addEventListener("click", function () {
      setMhLayer(!mhOn);
      if (window.DKT_LAYER_FEEDBACK) window.DKT_LAYER_FEEDBACK.show("manhole", mhOn);
    });
  }

  var GRAB_LABEL = { ja: "縮小・展開", en: "Collapse or expand", "zh-TW": "縮小・展開", "zh-CN": "缩小・展开", ko: "접기・펼치기" };
  function setupSpotCardLayout() {
    var card = $("spotCard");
    if (!card || card.querySelector(".spot-card-scroll")) return;
    var grip = document.createElement("button");
    grip.type = "button";
    grip.className = "spot-card-grip";
    grip.id = "spotCardGrip";
    grip.setAttribute("aria-label", GRAB_LABEL[lang()] || GRAB_LABEL.ja);
    grip.setAttribute("aria-expanded", "true");
    grip.innerHTML = "<span></span>";
    card.insertBefore(grip, card.firstChild);
    var scroll = document.createElement("div");
    scroll.className = "spot-card-scroll";
    var head = card.querySelector(".spot-card-head");
    var actions = card.querySelector(".spot-actions");
    card.insertBefore(scroll, actions);
    function isChrome(n) { return n === grip || n === head || n === scroll || n === actions; }
    function adopt() {
      var kids = Array.prototype.slice.call(card.childNodes);
      kids.forEach(function (n) {
        if (n.nodeType === 1 && isChrome(n)) return;
        if (n.nodeType === 3 && !n.textContent.trim()) return;
        scroll.appendChild(n);
      });
      var ph = scroll.querySelector(".spot-photo");
      if (ph && scroll.firstElementChild !== ph) scroll.insertBefore(ph, scroll.firstChild);
    }
    adopt();
    if (window.MutationObserver) new MutationObserver(adopt).observe(card, { childList: true });
    function setMin(min) {
      card.classList.toggle("minimized", min);
      grip.setAttribute("aria-expanded", min ? "false" : "true");
    }
    grip.addEventListener("click", function (ev) { ev.stopPropagation(); setMin(!card.classList.contains("minimized")); });
    card.addEventListener("click", function (ev) {
      if (!card.classList.contains("minimized")) return;
      if (ev.target.closest && ev.target.closest("#spotClose")) return;
      setMin(false);
    });
    var closeBtn = $("spotClose");
    if (closeBtn) closeBtn.addEventListener("click", function () { setMin(false); });
    new MutationObserver(function () { if (card.hidden) setMin(false); }).observe(card, { attributes: true, attributeFilter: ["hidden"] });
  }
  // ---------- Wiring ----------
  function refreshCardDecoration() {
    var card = $("spotCard");
    if (!card || card.hidden) return;
    if (card.dataset.kind === "spot" && card.dataset.spotId) decorateSpot(card.dataset.spotId);
    else if (card.dataset.kind === "tic" && card.dataset.ticId) decorateTic(card.dataset.ticId);
  }
  function onLangChange() {
    setTimeout(function () {
      refreshCardDecoration();
      refreshTicBar();
      refreshMhBtn();
      if (browser && !browser.hidden) renderBrowser();
      if (lb && !lb.hidden && lbState && lbState.rerender) lbState.rerender();
    }, 30);
  }
  function boot() {
    var card = $("spotCard");
    if (card && window.MutationObserver) {
      new MutationObserver(function () { refreshCardDecoration(); }).observe(card, { attributes: true, attributeFilter: ["hidden", "data-spot-id", "data-tic-id", "data-kind"] });
    }
    var bt = $("btnTics");
    if (bt) bt.addEventListener("click", function () { setTimeout(function () { refreshTicBar(); syncRingVisibility(); }, 50); });
    var menu = $("langMenu");
    if (menu) menu.addEventListener("click", onLangChange, true);
    ensureTicBar();
    refreshTicBar();
    bindMhBtn();
    setupSpotCardLayout();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();

  window.DKT_PHOTOS = { openLightbox: openLightbox, openBrowser: openBrowser };
})();
