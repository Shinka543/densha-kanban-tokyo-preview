"use strict";
// T-43: compact toggleable map legend (5 languages, single-language only).
(function () {
  var L = {
    ja: {
      btn: "凡例", title: "地図の凡例", close: "閉じる",
      live: "リアルタイム列車", liveD: "ODPTによるリアルタイムの位置（白い芯）。対象はJR東日本・東武・京王・京急・都営",
      est: "時刻表による推定列車", estD: "公式の時刻表から推定した位置（半透明の光）。対象は西武・東京メトロ・東急・小田急・京成など。白い芯のリアルタイムとは異なります",
      bus: "リアルタイム都営バス", busD: "ODPTのバス位置（バス表示をオンにしたとき）",
      plane: "羽田空港の飛行機", planeD: "ODPTの時刻表から推定した飛行位置",
      airport: "空港ターミナル（羽田・成田 各T1〜T3）", airportD: "タップするとそのターミナルのリアルタイム到着・出発便を表示（成田はJAL・ANA便のみ）",
      bike: "シェアサイクルポート", bikeD: "docomo と HELLO CYCLING のリアルタイムの空き状況。自転車表示をオンにしたとき",
      station: "駅", stationD: "ズーム12.8以上で表示、駅名つき",
      busstop: "都営バス・関東バスのバス停", busstopD: "ズーム13.5以上、バス表示をオンにしたとき",
      spot: "観光スポット", spotD: "名前をタップすると写真を表示",
      toilet: "公衆トイレ", toiletD: "トイレ表示をオンにしたとき", toiletW: "バリアフリートイレ", toiletWD: "紫のネオンの♿マーク",
      tic: "観光案内所", ticD: "金色のリング／金色の点＝マンホールカード配布場所（案内所はリング、その他は点）",
      boardOntime: "発車時刻（白）", boardOntimeD: "遅延情報がない列車。定刻の時刻表どおりに表示",
      boardDelay: "発車時刻（黄）＋遅延表示", boardDelayD: "遅延あり。「遅延 +◯分」は遅延分を加算した目安、「遅延」のみは路線の遅延発表あり・列車ごとの分数未取得"
    },
    en: {
      btn: "Legend", title: "Map Legend", close: "Close",
      live: "Live train", liveD: "Real-time ODPT position (solid white core): JR East, Tobu, Keio, Keikyu, Toei",
      est: "Timetable-estimated train", estD: "Position estimated from the official timetable (translucent halo): Seibu, Tokyo Metro, Tokyu, Odakyu, Keisei, etc. Not real-time like the white core",
      bus: "Live Toei Bus", busD: "ODPT bus position (when the bus layer is on)",
      plane: "Haneda Airport flight", planeD: "Position estimated from the ODPT timetable",
      airport: "Airport terminal (Haneda & Narita T1–T3)", airportD: "Tap to see live arrivals and departures for that terminal (Narita: JAL & ANA only)",
      bike: "Bike-share port", bikeD: "Live availability from docomo and HELLO CYCLING (when the bike layer is on)",
      station: "Station", stationD: "Shown from zoom 12.8, with station name",
      busstop: "Toei Bus & Kanto Bus stop", busstopD: "From zoom 13.5, when the bus layer is on",
      spot: "Tourist spot", spotD: "Tap the name to see a photo",
      toilet: "Public toilet", toiletD: "When the toilet layer is on", toiletW: "Accessible toilet", toiletWD: "Neon violet ♿ badge",
      tic: "Tourist information center", ticD: "Gold ring/dot = manhole card pickup (ring at info centers, dot elsewhere)",
      boardOntime: "Departure time (white)", boardOntimeD: "No delay reported; shown as scheduled",
      boardDelay: "Departure time (amber) + delay", boardDelayD: "Delayed train. \"+Xm delay\" adds known delay minutes; \"Delayed\" alone means a line delay is reported without per-train minutes yet"
    },
    "zh-TW": {
      btn: "圖例", title: "地圖圖例", close: "關閉",
      live: "即時列車", liveD: "ODPT 即時位置（白芯亮點）：JR東日本、東武、京王、京急、都營",
      est: "依時刻表推估的列車", estD: "依官方時刻表推估的位置（半透明光圈）：西武、東京地鐵、東急、小田急、京成等。與白芯即時亮點不同",
      bus: "即時都營公車", busD: "ODPT 公車位置（開啟公車圖層時）",
      plane: "羽田機場航班", planeD: "依 ODPT 時刻表推估的飛行位置",
      airport: "機場航廈（羽田・成田各T1–T3）", airportD: "點擊可看該航廈的即時抵達與出發航班（成田僅JAL・ANA航班）",
      bike: "共享單車站點", bikeD: "docomo、HELLO CYCLING 即時空位（開啟單車圖層時）",
      station: "車站", stationD: "縮放 12.8 以上顯示，附站名",
      busstop: "都營公車・關東公車站牌", busstopD: "縮放 13.5 以上，開啟公車圖層時",
      spot: "觀光景點", spotD: "點擊名稱可看照片",
      toilet: "公共廁所", toiletD: "開啟廁所圖層時", toiletW: "無障礙廁所", toiletWD: "紫色霓虹 ♿ 標記",
      tic: "旅客服務中心", ticD: "金色圓環／金色圓點＝人孔蓋卡領取地點（服務處為圓環、其他地點為圓點）",
      boardOntime: "發車時間（白字）", boardOntimeD: "目前無延誤紀錄，依原訂時刻表準點顯示",
      boardDelay: "發車時間（黃橘字）＋延遲標示", boardDelayD: "有延誤。「延遲 +X分」已加上確切延誤分鐘；單寫「延遲」代表路線有延誤，但該班尚未回傳確切分鐘數"
    },
    "zh-CN": {
      btn: "图例", title: "地图图例", close: "关闭",
      live: "实时列车", liveD: "ODPT 实时位置（白芯亮点）：JR东日本、东武、京王、京急、都营",
      est: "按时刻表推算的列车", estD: "按官方时刻表推算的位置（半透明光圈）：西武、东京地铁、东急、小田急、京成等。与白芯实时亮点不同",
      bus: "实时都营公交", busD: "ODPT 公交位置（开启公交图层时）",
      plane: "羽田机场航班", planeD: "按 ODPT 时刻表推算的飞行位置",
      airport: "机场航站楼（羽田・成田各T1–T3）", airportD: "点击可看该航站楼的实时到达与出发航班（成田仅JAL・ANA航班）",
      bike: "共享单车站点", bikeD: "docomo、HELLO CYCLING 实时空位（开启单车图层时）",
      station: "车站", stationD: "缩放 12.8 以上显示，附站名",
      busstop: "都营公交・关东巴士站牌", busstopD: "缩放 13.5 以上，开启公交图层时",
      spot: "旅游景点", spotD: "点击名称可查看照片",
      toilet: "公共厕所", toiletD: "开启厕所图层时", toiletW: "无障碍厕所", toiletWD: "紫色霓虹 ♿ 标记",
      tic: "旅游咨询处", ticD: "金色圆环／金色圆点＝井盖卡领取地点（咨询处为圆环、其他地点为圆点）",
      boardOntime: "发车时间（白字）", boardOntimeD: "当前无延误记录，按原定时刻表准点显示",
      boardDelay: "发车时间（黄橘字）＋延误标注", boardDelayD: "有延误。“延误 +X分”已加上确切延误分钟；仅写“延误”表示线路有延误，但该班次尚未返回确切分钟数"
    },
    ko: {
      btn: "범례", title: "지도 범례", close: "닫기",
      live: "실시간 열차", liveD: "ODPT 실시간 위치 (흰색 중심): JR동일본·도부·게이오·게이큐·도에이",
      est: "시간표 기반 추정 열차", estD: "공식 시간표로 추정한 위치 (반투명 후광): 세이부·도쿄메트로·도큐·오다큐·게이세이 등. 흰색 중심의 실시간 표시와 다릅니다",
      bus: "실시간 도에이 버스", busD: "ODPT 버스 위치 (버스 표시를 켰을 때)",
      plane: "하네다 공항 항공기", planeD: "ODPT 시간표로 추정한 비행 위치",
      airport: "공항 터미널 (하네다·나리타 각 T1~T3)", airportD: "누르면 해당 터미널의 실시간 도착·출발 항공편 표시 (나리타는 JAL·ANA만)",
      bike: "공유 자전거 포트", bikeD: "docomo·HELLO CYCLING 실시간 현황 (자전거 표시를 켰을 때)",
      station: "역", stationD: "줌 12.8 이상에서 역 이름과 함께 표시",
      busstop: "도에이·간토 버스 정류장", busstopD: "줌 13.5 이상, 버스 표시를 켰을 때",
      spot: "관광 명소", spotD: "이름을 누르면 사진 표시",
      toilet: "공중화장실", toiletD: "화장실 표시를 켰을 때", toiletW: "무장애 화장실", toiletWD: "보라색 네온 ♿ 표시",
      tic: "관광안내소", ticD: "금색 링/점 = 맨홀 카드 배포 장소 (안내소는 링, 그 외는 점)",
      boardOntime: "출발 시각 (흰색)", boardOntimeD: "지연 기록 없음. 정규 시간표대로 표시",
      boardDelay: "출발 시각 (주황) + 지연 표시", boardDelayD: "지연 열차. \"지연 +X분\"은 지연 분을 더한 예상 시각, \"지연\"만 표기된 경우 노선 지연은 발표됐으나 해당 열차의 분 정보는 미수신"
    }
  };
  function lang() {
    var l = (window.DKT_TR && window.DKT_TR.getLang) ? window.DKT_TR.getLang() : (document.documentElement.lang || "ja");
    return L[l] ? l : "ja";
  }
  function t(k) { return L[lang()][k] || L.ja[k] || ""; }

  var STATION_SVG = '<svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true"><rect x="4" y="4" width="24" height="24" rx="6" fill="rgba(8,22,42,.92)" stroke="#38bdf8" stroke-width="2"/><rect x="10" y="8" width="12" height="12" rx="3" fill="#e0f2fe"/><rect x="12" y="10" width="8" height="4.5" fill="#082f49"/><circle cx="13" cy="17.5" r="1.3" fill="#38bdf8"/><circle cx="19" cy="17.5" r="1.3" fill="#38bdf8"/><path d="M12 21 L10 24.5 M20 21 L22 24.5" stroke="#7dd3fc" stroke-width="1.6"/></svg>';
  var BUSSTOP_SVG = '<svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true"><path d="M16 17 V28 M11 28 H21" stroke="#fcd34d" stroke-width="2.4"/><circle cx="16" cy="11" r="8" fill="#1c1917" stroke="#f59e0b" stroke-width="2.2"/><rect x="12" y="8" width="8" height="6" fill="#fef3c7"/><rect x="13.2" y="9.2" width="5.6" height="2.5" fill="#b45309"/></svg>';
  var BIKE_SVG = '<svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#14532d" stroke="#86efac" stroke-width="1.6"/><g fill="none" stroke="#f0fdf4" stroke-width="1.8"><circle cx="10" cy="19" r="4"/><circle cx="22" cy="19" r="4"/><path d="M10 19 L15 19 L19 12 L14 12 M15 19 L19 12 M22 19 L19 12 L21.5 11.5 M12 11.5 H15"/></g></svg>';
  var PLANE_SVG = '<svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true"><path d="M16 2.5c1.2 0 2 1.4 2 3.2v5.1l10.5 6.2v2.6L18 16.4v6.3l3.6 2.6v2.1L16 26l-5.6 1.4v-2.1l3.6-2.6v-6.3L3.5 19.6V17L14 10.8V5.7c0-1.8.8-3.2 2-3.2z" fill="#e0f7ff" stroke="#38d9ff" stroke-width="1"/></svg>';

  var ROWS = [
    ["live", '<span class="lg-sw"><i class="lg-live"></i></span>'],
    ["est", '<span class="lg-sw"><i class="lg-est"></i></span>'],
    ["bus", '<span class="lg-sw"><i class="lg-bus"></i></span>'],
    ["plane", '<span class="lg-sw">' + PLANE_SVG + '</span>'],
    ["airport", '<span class="lg-sw" style="font-size:17px;line-height:1">✈️</span>'],
    ["bike", '<span class="lg-sw">' + BIKE_SVG + '</span>'],
    ["station", '<span class="lg-sw">' + STATION_SVG + '</span>'],
    ["busstop", '<span class="lg-sw">' + BUSSTOP_SVG + '</span>'],
    ["spot", '<span class="lg-sw"><i class="lg-spot"></i></span>'],
    ["toilet", '<span class="lg-sw"><i class="lg-toilet">🚻</i></span>'],
    ["toiletW", '<span class="lg-sw"><i class="lg-toilet-access">♿</i></span>'],
    ["tic", '<span class="lg-sw"><i class="lg-tic"><b>ℹ</b></i><i class="lg-gold"></i></span>'],
    ["boardOntime", '<span class="lg-sw" style="font:700 9.5px/1 ui-monospace,monospace;color:#f8fafc;background:#0d1629;border:1px solid rgba(148,163,184,.35);border-radius:4px;padding:3px 2px">10:09</span>'],
    ["boardDelay", '<span class="lg-sw" style="display:inline-flex;flex-direction:column;align-items:center;justify-content:center;font:700 8.5px/1.05 ui-monospace,monospace;color:#fbbf24;background:#0d1629;border:1px solid rgba(251,191,36,.45);border-radius:4px;padding:2px"><span>10:01</span><span style="font-size:7px">+4</span></span>']
  ];

  var btn, pop;
  function render() {
    if (!btn || !pop) return;
    btn.querySelector(".lg-btn-t").textContent = t("btn");
    btn.setAttribute("aria-label", t("title"));
    btn.title = t("title");
    pop.querySelector(".lg-title").textContent = t("title");
    var c = pop.querySelector(".lg-close");
    c.setAttribute("aria-label", t("close"));
    c.title = t("close");
    ROWS.forEach(function (r) {
      var row = pop.querySelector('[data-lg="' + r[0] + '"]');
      if (!row) return;
      row.querySelector("b.lg-name").textContent = t(r[0]);
      row.querySelector(".lg-desc").textContent = t(r[0] + "D");
    });
  }
  function open() { pop.hidden = false; btn.setAttribute("aria-expanded", "true"); btn.classList.add("on"); }
  function close() { pop.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.classList.remove("on"); }

  function build() {
    var host = document.getElementById("map") || document.body;
    var wrap = host.parentNode || document.body;
    btn = document.createElement("button");
    btn.type = "button";
    btn.id = "legendBtn";
    btn.className = "legend-btn";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "mapLegend");
    btn.innerHTML = '<span aria-hidden="true">ⓘ</span> <span class="lg-btn-t"></span>';
    pop = document.createElement("section");
    pop.id = "mapLegend";
    pop.className = "map-legend";
    pop.hidden = true;
    pop.setAttribute("role", "dialog");
    pop.innerHTML = '<div class="lg-head"><h2 class="lg-title"></h2><button type="button" class="lg-close">✕</button></div><ul class="lg-list">' +
      ROWS.map(function (r) {
        return '<li class="lg-row" data-lg="' + r[0] + '">' + r[1] + '<span class="lg-txt"><b class="lg-name"></b><span class="lg-desc"></span></span></li>';
      }).join("") + "</ul>";
    wrap.appendChild(btn);
    wrap.appendChild(pop);
    btn.addEventListener("click", function (ev) { ev.stopPropagation(); if (pop.hidden) open(); else close(); });
    pop.querySelector(".lg-close").addEventListener("click", function (ev) { ev.stopPropagation(); close(); });
    pop.addEventListener("click", function (ev) { ev.stopPropagation(); });
    document.addEventListener("click", function (ev) {
      if (!pop.hidden && !pop.contains(ev.target) && ev.target !== btn && !btn.contains(ev.target)) close();
    });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !pop.hidden) close(); });
    var menu = document.getElementById("langMenu");
    if (menu) menu.addEventListener("click", function () { setTimeout(render, 0); }, true);
    window.addEventListener("dkt-dict-ready", render);
    render();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
