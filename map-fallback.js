"use strict";
// T-45: map failure fallback (WebGL / base map tiles) + always-visible OSM attribution.
(function () {
  var L = {
    ja: { webglT: "地図を表示できません", webglD: "このブラウザでは WebGL（地図の描画機能）が使えないか、無効になっています。", tilesT: "地図の読み込みに失敗しました", tilesD: "ベースマップのタイルを読み込めませんでした。通信環境をご確認ください。", retry: "再試行", reload: "地図を再読み込み", board: "🚉 駅看板情報を開く", note: "駅看板情報とルート検索は引き続き利用できます。", osm: "© OpenStreetMap contributors" },
    en: { webglT: "Map cannot be displayed", webglD: "WebGL (map rendering) is unavailable or disabled in this browser.", tilesT: "Map failed to load", tilesD: "The base map tiles could not be loaded. Please check your connection.", retry: "Retry", reload: "Reload map", board: "🚉 Open station board", note: "Station Board and route search still work.", osm: "© OpenStreetMap contributors" },
    "zh-TW": { webglT: "無法顯示地圖", webglD: "此瀏覽器無法使用或已停用 WebGL（地圖繪製功能）。", tilesT: "地圖載入失敗", tilesD: "無法載入底圖圖磚，請確認網路連線。", retry: "重試", reload: "重新載入地圖", board: "🚉 開啟車站看板", note: "車站看板與路線搜尋仍可正常使用。", osm: "© OpenStreetMap contributors" },
    "zh-CN": { webglT: "无法显示地图", webglD: "此浏览器无法使用或已禁用 WebGL（地图绘制功能）。", tilesT: "地图加载失败", tilesD: "无法加载底图瓦片，请检查网络连接。", retry: "重试", reload: "重新加载地图", board: "🚉 打开车站看板", note: "车站看板与路线搜索仍可正常使用。", osm: "© OpenStreetMap contributors" },
    ko: { webglT: "지도를 표시할 수 없습니다", webglD: "이 브라우저에서는 WebGL(지도 렌더링 기능)을 사용할 수 없거나 비활성화되어 있습니다.", tilesT: "지도를 불러오지 못했습니다", tilesD: "배경 지도 타일을 불러오지 못했습니다. 네트워크 연결을 확인해 주세요.", retry: "다시 시도", reload: "지도 다시 불러오기", board: "🚉 역 전광판 열기", note: "역 전광판과 경로 검색은 계속 사용할 수 있습니다.", osm: "© OpenStreetMap contributors" }
  };
  function lang() {
    var l = (window.DKT_TR && window.DKT_TR.getLang) ? window.DKT_TR.getLang() : (document.documentElement.lang || "ja");
    return L[l] ? l : "ja";
  }
  function t(k) { return L[lang()][k] || L.ja[k]; }

  var overlay = null, reason = null;
  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.id = "mapErrorOverlay";
    overlay.className = "map-error-overlay";
    overlay.hidden = true;
    overlay.setAttribute("role", "alert");
    overlay.innerHTML = '<div class="meo-card"><div class="meo-icon" aria-hidden="true">🗺️</div><h2 class="meo-title"></h2><p class="meo-desc"></p><div class="meo-actions"><button type="button" class="meo-retry"></button><button type="button" class="meo-board"></button></div><p class="meo-note"></p></div>';
    var host = document.getElementById("appShell") || document.body;
    host.appendChild(overlay);
    overlay.querySelector(".meo-retry").addEventListener("click", function () {
      try { sessionStorage.setItem("dkt_map_retry", "1"); } catch (e) {}
      location.reload();
    });
    overlay.querySelector(".meo-board").addEventListener("click", function () {
      if (window.DKT_HUD && window.DKT_HUD.openBoard) { window.DKT_HUD.openBoard(); return; }
      var b = document.getElementById("btnBoard");
      if (b) b.click();
    });
    return overlay;
  }
  function renderOverlay() {
    if (!overlay || !reason) return;
    var webgl = reason === "webgl";
    overlay.querySelector(".meo-title").textContent = t(webgl ? "webglT" : "tilesT");
    overlay.querySelector(".meo-desc").textContent = t(webgl ? "webglD" : "tilesD");
    overlay.querySelector(".meo-retry").textContent = t("reload");
    overlay.querySelector(".meo-board").textContent = t("board");
    overlay.querySelector(".meo-note").textContent = t("note");
  }
  function showOverlay(r) {
    if (reason && reason === "webgl" && r !== "webgl") return;
    reason = r;
    if (window.DKT_HIDE_SPLASH) window.DKT_HIDE_SPLASH();
    ensureOverlay();
    renderOverlay();
    overlay.hidden = false;
    overlay.dataset.reason = r;
  }
  function hideOverlay() {
    if (overlay && reason !== "webgl") { overlay.hidden = true; reason = null; }
  }

  // ---------- Attribution chip ----------
  var chip = null;
  function placeChip() {
    if (!chip) return;
    var hb = document.querySelector(".hud-bottom");
    var bottom = 12;
    if (hb) {
      var top = Infinity;
      Array.prototype.forEach.call(hb.children, function (ch) {
        if (getComputedStyle(ch).display === "none") return;
        var r = ch.getBoundingClientRect();
        if (r.height > 0 && r.top < top) top = r.top;
      });
      if (isFinite(top)) bottom = Math.max(8, window.innerHeight - top + 6);
    }
    // T-50: when the station LED board is open it sits above the bottom HUD;
    // lift the attribution chip above the board too so it never crosses the
    // timetable rows. Attribution stays visible (license requirement); cap
    // the lift so the chip does not slide under the top toolbar.
    var board = document.getElementById("mapLedBoard");
    if (board && !board.hidden) {
      var br = board.getBoundingClientRect();
      // T-71: on desktop the LED board is bottom-center; only lift the
      // attribution if it would actually overlap the board or the scale bar.
      var cr0 = chip.getBoundingClientRect();
      var leftEdge = cr0.left - 130;
      var overlapsBoard = window.innerWidth < 900 || (br.right > leftEdge && br.left < cr0.right);
      if (br.height > 0 && overlapsBoard) {
        bottom = Math.max(bottom, window.innerHeight - br.top + 6);
        bottom = Math.min(bottom, Math.max(8, window.innerHeight - 148));
      }
    }
    var v = bottom + "px";
    if (chip.style.bottom !== v) chip.style.bottom = v; // T-52: runs every 1.5s; skip no-op writes
    // T-71: keep the dynamic scale bar on the same row, just left of the OSM chip
    var scale = document.querySelector(".maplibregl-ctrl-scale");
    var at = Math.round(window.innerHeight - chip.getBoundingClientRect().top) + "px";
    if (document.documentElement.style.getPropertyValue("--t71-attrib-top") !== at) document.documentElement.style.setProperty("--t71-attrib-top", at);
    if (scale) {
      var cr = chip.getBoundingClientRect();
      var sr = scale.getBoundingClientRect();
      var sb = Math.round(window.innerHeight - cr.bottom + Math.max(0, (cr.height - sr.height) / 2));
      var sright = Math.round(window.innerWidth - cr.left + 6);
      if (scale.style.bottom !== sb + "px") scale.style.bottom = sb + "px";
      if (scale.style.right !== sright + "px") scale.style.right = sright + "px";
    }
  }
  function buildChip() {
    if (chip) return;
    chip = document.createElement("div");
    chip.id = "osmAttrib";
    chip.className = "osm-attrib";
    chip.innerHTML = '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" title="© OpenStreetMap contributors">© OSM</a> · <a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener" title="© OpenMapTiles">OpenMapTiles</a>';
    (document.getElementById("appShell") || document.body).appendChild(chip);
    placeChip();
    window.addEventListener("resize", placeChip);
    // T-52: map-hud fires this when the LED board opens/closes, instead of a
    // synthetic window resize that would redraw the MapLibre canvas.
    window.addEventListener("dkt:attrib", placeChip);
    if (window.ResizeObserver) {
      var hb = document.querySelector(".hud-bottom");
      if (hb) { var ro = new ResizeObserver(placeChip); ro.observe(hb); Array.prototype.forEach.call(hb.children, function (c) { ro.observe(c); }); }
    }
    setInterval(placeChip, 1500);
  }

  // ---------- Map health ----------
  var loaded = false, tileErrors = 0, styleFailed = false, attached = null, tilesOk = 0;
  function isBaseTileError(e) {
    if (!e) return false;
    var src = e.sourceId || (e.source && e.source.id) || "";
    if (src && src !== "openmaptiles" && src !== "ne2_shaded") return false;
    if (e.tile || src) return true;
    var msg = (e.error && e.error.message) || "";
    return /style|Failed to fetch|AJAXError|40\d|50\d/i.test(msg) && !src;
  }
  function attach(map) {
    if (!map || attached === map) return;
    attached = map;
    map.on("load", function () { loaded = true; if (tilesOk > 0 || !styleFailed) hideOverlay(); });
    // T-63: GPU/WebGL context lost after start (black canvas) -> explain + offer retry / board
    try {
      var cv = map.getCanvas && map.getCanvas();
      if (cv) {
        cv.addEventListener("webglcontextlost", function (ev) { try { if (ev && ev.preventDefault) ev.preventDefault(); } catch (e) {} showOverlay("webgl"); });
        cv.addEventListener("webglcontextrestored", function () { if (reason === "webgl") { reason = null; if (overlay) overlay.hidden = true; } });
      }
    } catch (e) {}
    // T-63: style loaded but no base-map tile ever arrived (black map) -> show fallback
    setTimeout(function () {
      if (tilesOk === 0 && reason !== "webgl") showOverlay("tiles");
    }, 10000);
    // Count successfully loaded base tiles: "load" can fire while every tile
    // request fails (black map with no message), so errors alone are not enough.
    map.on("data", function (e) {
      if (e && e.dataType === "source" && e.tile && (e.sourceId === "openmaptiles" || e.sourceId === "ne2_shaded")) {
        tilesOk++;
        if (tilesOk >= 3) hideOverlay();
      }
    });
    map.on("error", function (e) {
      if (isBaseTileError(e)) {
        tileErrors++;
        if (!loaded && (styleFailed || tileErrors >= 4)) showOverlay("tiles");
        else if (loaded && tilesOk === 0 && tileErrors >= 6) showOverlay("tiles");
      }
      if (!loaded && e && !e.sourceId && !e.tile && e.error && /style/i.test(String(e.error.message || e.error.url || ""))) styleFailed = true;
    });
    setTimeout(function () {
      if (!loaded && !map.loaded()) showOverlay("tiles");
    }, 9000);
  }
  function watch() {
    if (window.DKT_MAP_FAIL === "webgl") { showOverlay("webgl"); return; }
    if (window._dktMap) { attach(window._dktMap); return; }
    if (!window.maplibregl) { showOverlay("tiles"); return; }
  }

  function boot() {
    buildChip();
    window.addEventListener("dkt-map-fail", function (ev) { showOverlay((ev.detail && ev.detail.reason) || "webgl"); });
    var tries = 0;
    var iv = setInterval(function () {
      tries++;
      watch();
      if (attached || reason === "webgl" || tries > 60) {
        clearInterval(iv);
        if (!attached && !reason) {
          // map never created (e.g. init error) -> check after grace period
          setTimeout(function () { if (!window._dktMap && !reason) showOverlay(window.maplibregl ? "tiles" : "tiles"); }, 12000);
        }
      }
    }, 250);
    var menu = document.getElementById("langMenu");
    if (menu) menu.addEventListener("click", function () { setTimeout(renderOverlay, 0); }, true);
    window.addEventListener("dkt-dict-ready", function () { setTimeout(renderOverlay, 0); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.DKT_MAP_FALLBACK = { show: showOverlay, place: placeChip };
})();
