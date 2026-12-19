"use strict";
(function () {
  var $ = function (id) { return document.getElementById(id); };

  // Curated Tokyo tourist spots with accurate coordinates & nearest station
  var TOURIST_SPOTS = [
    { id: "skytree", name: "東京スカイツリー", nameEn: "Tokyo Skytree", cat: "ランドマーク / Landmark", lat: 35.71006, lng: 139.81070, near: "押上", nearEn: "Oshiage", desc: "高さ634mの電波塔。展望デッキから関東一円を一望できる東京東部のシンボル。", descEn: "634m broadcasting tower with panoramic decks overlooking Tokyo and Kanto.", showMobile: true },
    { id: "sensoji", name: "浅草寺", nameEn: "Senso-ji Temple", cat: "歴史・文化 / Heritage", lat: 35.71476, lng: 139.79665, near: "浅草", nearEn: "Asakusa", desc: "雷門と仲見世通りで知られる都内最古の寺院。下町散策と水上バスの拠点。", descEn: "Tokyo's oldest Buddhist temple, famous for Kaminarimon Gate and Nakamise Street.", showMobile: false },
    { id: "tokyotower", name: "東京タワー", nameEn: "Tokyo Tower", cat: "ランドマーク / Landmark", lat: 35.65858, lng: 139.74543, near: "赤羽橋", nearEn: "Akabanebashi", desc: "港区芝公園にそびえる紅白の総合電波塔。夜景スポットとして人気。", descEn: "Iconic red-and-white 333m tower in Shiba Park, popular for night views.", showMobile: true },
    { id: "shibuya", name: "渋谷スクランブル交差点", nameEn: "Shibuya Scramble Crossing", cat: "シティ / City Hub", lat: 35.65948, lng: 139.70056, near: "渋谷", nearEn: "Shibuya", desc: "世界最大級のスクランブル交差点と展望施設SHIBUYA SKYが集まる繁華街。", descEn: "World-famous multi-way pedestrian crossing next to Shibuya Sky and shopping hubs.", showMobile: true },
    { id: "gyoen", name: "新宿御苑", nameEn: "Shinjuku Gyoen", cat: "自然・公園 / Park", lat: 35.68518, lng: 139.71005, near: "新宿御苑前", nearEn: "Shinjuku-gyoemmae", desc: "日本庭園・イギリス風景式庭園が広がる都会のオアシス。桜と紅葉の名所。", descEn: "Spacious national garden blending Japanese, English, and French landscapes.", showMobile: false },
    { id: "imperial", name: "皇居・東京駅", nameEn: "Imperial Palace & Tokyo Sta.", cat: "歴史・拠点 / Historic Hub", lat: 35.68124, lng: 139.76712, near: "東京", nearEn: "Tokyo", desc: "赤レンガ駅舎の丸の内駅舎と皇居外苑・東御苑を結ぶ東京の玄関口。", descEn: "Historic red-brick Marunouchi station facade gateway to the Imperial Palace grounds.", showMobile: false },
    { id: "odaiba", name: "お台場・東京ビッグサイト", nameEn: "Odaiba & Tokyo Big Sight", cat: "ベイエリア / Bay Area", lat: 35.62980, lng: 139.79425, near: "国際展示場", nearEn: "Kokusai-Tenjijo", desc: "りんかい線・ゆりかもめでアクセスできる臨海副都心。展示会や海辺の夜景スポット。", descEn: "Waterfront district for major exhibitions, seaside parks, and Tokyo Bay views.", showMobile: true },
    { id: "ueno", name: "上野公園", nameEn: "Ueno Park", cat: "文化・美術館 / Culture", lat: 35.71406, lng: 139.77409, near: "上野", nearEn: "Ueno", desc: "東京国立博物館・国立西洋美術館・上野動物園が集まる文化エリア。", descEn: "Cultural park home to Tokyo National Museum, art museums, and Ueno Zoo.", showMobile: false },
    { id: "meiji", name: "明治神宮", nameEn: "Meiji Jingu Shrine", cat: "歴史・自然 / Shrine", lat: 35.67640, lng: 139.69933, near: "原宿", nearEn: "Harajuku", desc: "約70万平方メートルの杜に囲まれた神社。原宿・表参道エリアに隣接。", descEn: "Tranquil Shinto shrine set inside a forested park right beside Harajuku.", showMobile: false },
    { id: "akiba", name: "秋葉原電気街", nameEn: "Akihabara Electric Town", cat: "カルチャー / Tech & Culture", lat: 35.69838, lng: 139.77307, near: "秋葉原", nearEn: "Akihabara", desc: "家電・電子パーツ・サブカルチャーの聖地。JR・メトロ・TXが交差する乗換拠点。", descEn: "Hub for electronics, retro gaming, and anime culture at a major rail junction.", showMobile: false },
    { id: "haneda", name: "羽田空港", nameEn: "Haneda Airport", cat: "空港・ハブ / Airport", lat: 35.54939, lng: 139.77984, near: "羽田空港第１・第２ターミナル", nearEn: "Haneda Airport T1 & T2", desc: "東京の空の玄関口。京急線・東京モノレールで都心へ直結（ODPT航空API連携予定）。", descEn: "Tokyo's closest international airport, linked by Keikyu & Monorail (ODPT Flight API ready).", showMobile: true }
  ];

  var HUB_STATIONS = ["東京", "新宿", "渋谷", "池袋", "品川", "新橋", "国際展示場", "上野", "浅草", "秋葉原", "羽田空港第１・第２ターミナル"];

  var ROUTE_COLORS = ["#00f0ff", "#e843ff", "#00ff9d"];
  var MODE_META = {
    fastest: { label: "最速", badge: "おすすめ・時短" },
    cheapest: { label: "最安", badge: "最安候補" },
    fewest: { label: "乗換少", badge: "最少乗換" },
    lesswalk: { label: "徒歩少", badge: "徒歩少" }
  };

  var state = {
    index: null,
    coords: null,
    map: null,
    mapReady: false,
    graph: null,
    origin: { name: "下井草", op: "Seibu", line: "新宿線" },
    dest: { name: "東京", op: "JR-East", line: "山手線" },
    mode: "fastest",
    routes: [],
    activeIdx: 0,
    tilt3d: true,
    showSpots: true,
    pickerTarget: null,
    calloutMarkers: [],
    beaconMarkers: [],
    spotMarkers: [],
    trainCorridors: [],
    animFrame: null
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

          if (op.major && c[0] > 35.48 && c[0] < 35.88 && c[1] > 139.42 && c[1] < 139.98) {
            stationFeatures.push({
              type: "Feature",
              properties: { name: st.n, line: ln.name, color: ln.color || "#38bdf8" },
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
            rws: u.rws, fromName: u.name, toName: v.name, stops: 1,
            coords: [[u.lng, u.lat], [v.lng, v.lat]]
          };
          segments.push(curSeg);
        } else {
          curSeg.toName = v.name;
          curSeg.stops++;
          curSeg.coords.push([v.lng, v.lat]);
        }
      } else {
        walkM += e.dist;
        // Only count as a real transfer if surrounded by rail legs
        segments.push({
          type: "xfer", fromName: u.name, toName: v.name, dist: e.dist,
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

  function computeCandidateRoutes() {
    var g = state.graph;
    if (!g) return [];
    var sNodes = g.byName[state.origin.name] || [];
    var dNodes = g.byName[state.dest.name] || [];
    if (!sNodes.length || !dNodes.length || state.origin.name === state.dest.name) return [];

    var goalSet = {};
    dNodes.forEach(function (idx) { goalSet[idx] = true; });

    // Always try the active mode first, then the remaining modes
    var order = [state.mode, "fastest", "fewest", "lesswalk", "cheapest"].filter(function (v, i, a) { return a.indexOf(v) === i; });
    var found = [];
    var seenSig = {};

    order.forEach(function (prof) {
      var r = runDijkstra(g, sNodes, goalSet, prof, null);
      if (r && r.fullCoords.length >= 2 && !seenSig[r.sig]) {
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

    // Limit to 3 routes and assign neon colors & badges
    found = found.slice(0, 3);
    var badgePool = ["おすすめ", "最少乗換", "徒歩少"];
    found.forEach(function (r, idx) {
      r.color = ROUTE_COLORS[idx % ROUTE_COLORS.length];
      if (idx === 0) r.badge = (state.mode === "fastest") ? "おすすめ・時短" : MODE_META[state.mode].badge;
      else if (r.profile === "fewest") r.badge = "最少乗換";
      else if (r.profile === "lesswalk") r.badge = "徒歩少";
      else if (r.profile === "cheapest") r.badge = "最安候補";
      else r.badge = badgePool[idx] || "別ルート";
    });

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

  // ---------- Live Disruption Helper (strictly real Mini Tokyo 3D + Yahoo data) ----------
  function lineDisruption(rws) {
    var live = window.DKT && window.DKT.getLive ? window.DKT.getLive() : null;
    if (!live || !live.info || !live.info.length || !rws || !rws.length) return null;
    for (var i = 0; i < live.info.length; i++) {
      var x = live.info[i];
      if (!x || !x.railway) continue;
      if (rws.indexOf(x.railway) >= 0) {
        var txt = (x.text && x.text.ja) || "";
        var st = (x.status && x.status.ja) || x.label || "";
        if (!txt && !st) continue;
        if (/平常通り|平常運転/.test(st + txt)) continue;
        return { label: x.label || st || "運行情報あり", text: txt };
      }
    }
    return null;
  }

  function updateLiveStatusBadge() {
    var dkt = window.DKT;
    if (!dkt || !dkt.getSel) return;
    var sel = dkt.getSel();
    var l = sel && sel.lineObj;
    var live = dkt.getLive ? dkt.getLive() : null;
    var dot = $("liveDot"), txt = $("livePillText");
    if (!dot || !txt) return;
    if (!live || !live.at) {
      dot.className = "live-dot ok";
      txt.textContent = "確認中";
      return;
    }
    var alert = l ? lineDisruption(l.rws) : null;
    if (alert) {
      dot.className = "live-dot warn";
      txt.textContent = alert.label.slice(0, 6);
    } else {
      dot.className = "live-dot ok";
      txt.textContent = "平常運転";
    }
  }

  // ---------- MapLibre 3D Neon Map Setup ----------
  function initMap() {
    var map = new maplibregl.Map({
      container: "map",
      style: "https://tiles.openfreemap.org/styles/dark",
      center: [139.705, 35.698],
      zoom: 11.4,
      pitch: 56,
      bearing: -16,
      antialias: true,
      maxPitch: 68
    });

    state.map = map;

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
            minzoom: 11.5,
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
      recalcAndRender(true);
      startTrainAnimation();
    });
  }

  function setupMapLayers() {
    var map = state.map, g = state.graph;
    if (!map || !g) return;

    map.addSource("rail-bg", { type: "geojson", data: g.railGeo });
    map.addSource("station-bg", { type: "geojson", data: g.stationGeo });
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
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 10, 1.4, 14, 3.2],
        "circle-color": "#7fd8ff",
        "circle-opacity": 0.42,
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

    // Animated neon trains (outer bloom + bright white-cyan core)
    map.addLayer({
      id: "trains-glow",
      type: "circle",
      source: "trains-src",
      paint: {
        "circle-radius": ["case", ["==", ["get", "route"], 1], 12, 8],
        "circle-color": ["get", "color"],
        "circle-blur": 0.85,
        "circle-opacity": ["case", ["==", ["get", "route"], 1], 0.9, 0.55]
      }
    });
    map.addLayer({
      id: "trains-core",
      type: "circle",
      source: "trains-src",
      paint: {
        "circle-radius": ["case", ["==", ["get", "route"], 1], 4.2, 2.6],
        "circle-color": "#ffffff",
        "circle-opacity": 0.98
      }
    });
  }

  // ---------- Tourist Spots on Map ----------
  function renderTouristSpots() {
    state.spotMarkers.forEach(function (m) { m.remove(); });
    state.spotMarkers = [];
    if (!state.mapReady || !state.showSpots) return;

    TOURIST_SPOTS.forEach(function (spot) {
      var el = document.createElement("div");
      el.className = "spot-pin" + (spot.showMobile ? " show-label" : "");
      el.innerHTML = '<span class="spot-gem"></span><span class="spot-pill">' + spot.name + '</span>';
      el.addEventListener("click", function (ev) {
        ev.stopPropagation();
        openSpotCard(spot);
      });
      var m = new maplibregl.Marker({ element: el, anchor: "left" })
        .setLngLat([spot.lng, spot.lat])
        .addTo(state.map);
      state.spotMarkers.push(m);
    });
  }

  function openSpotCard(spot) {
    $("spotCat").textContent = spot.cat;
    $("spotName").innerHTML = spot.name + '<span class="spot-name-en">' + spot.nameEn + '</span>';
    $("spotDesc").innerHTML = spot.desc + '<span class="spot-desc-en">' + spot.descEn + '</span>';
    $("spotNear").textContent = "最寄り駅 / Nearest: " + spot.near + " (" + spot.nearEn + ")";
    $("spotGoBtn").textContent = "ここへ行く / Set Destination";
    $("spotGoBtn").onclick = function () {
      state.dest = { name: spot.near, op: null, line: null };
      $("spotCard").hidden = true;
      recalcAndRender(true);
    };
    $("spotCard").hidden = false;
  }

  // ---------- Render Routes, Beacons, Callouts & HUD Panels ----------
  function recalcAndRender(fitView) {
    if (!state.graph) return;
    $("originLabel").textContent = state.origin.name;
    $("destLabel").textContent = state.dest.name;

    state.routes = computeCandidateRoutes();
    state.activeIdx = 0;
    paintMapRoutes();
    renderRoutePanel();
    updateLiveStatusBadge();
    if (fitView) fitMapToRoutes();
  }

  function paintMapRoutes() {
    if (!state.mapReady) return;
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
                properties: { color: r.color, xfer: isEnd ? 1 : 0 },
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
      var r0 = state.routes[state.activeIdx] || state.routes[0];
      var startPt = r0.fullCoords[0], endPt = r0.fullCoords[r0.fullCoords.length - 1];
      addBeacon(startPt, "現在地：" + state.origin.name, "#00f0ff");
      addBeacon(endPt, "目的地：" + state.dest.name, "#e843ff");
    }

    state.calloutMarkers.forEach(function (m) { m.remove(); });
    state.calloutMarkers = [];
    state.routes.forEach(function (r, idx) {
      var el = document.createElement("div");
      el.className = "map-callout" + (idx === state.activeIdx ? " active" : "");
      el.style.setProperty("--rc", r.color);
      el.innerHTML =
        '<div class="mc-box">' +
          '<span class="mc-badge">' + r.badge + '</span>' +
          '<span class="mc-meta">約' + r.estMin + '分・乗換' + r.transfers + '回</span>' +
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

  function addBeacon(lngLat, label, color) {
    var el = document.createElement("div");
    el.className = "beacon-marker";
    el.style.setProperty("--bc", color);
    el.innerHTML = '<span class="beacon-label">' + label + '</span><span class="beacon-pad"><span class="beacon-core"></span></span>';
    var m = new maplibregl.Marker({ element: el, anchor: "bottom" }).setLngLat(lngLat).addTo(state.map);
    state.beaconMarkers.push(m);
  }

  function fitMapToRoutes() {
    if (!state.mapReady || !state.routes.length) return;
    var b = new maplibregl.LngLatBounds();
    state.routes.forEach(function (r) { r.fullCoords.forEach(function (pt) { b.extend(pt); }); });
    var isDesktop = window.innerWidth >= 900;
    state.map.fitBounds(b, {
      padding: isDesktop ? { top: 135, bottom: 135, left: 370, right: 110 } : { top: 130, bottom: 225, left: 48, right: 48 },
      pitch: state.tilt3d ? 56 : 0,
      bearing: state.tilt3d ? -16 : 0,
      duration: 750,
      maxZoom: 13.4
    });
  }

  function renderRoutePanel() {
    var cardsEl = $("routeCards"), stepsEl = $("routeSteps");
    if (!cardsEl || !stepsEl) return;
    cardsEl.innerHTML = "";
    stepsEl.innerHTML = "";

    if (!state.routes.length) {
      cardsEl.innerHTML = '<div style="font-size:12px;color:#8aa8c8;padding:8px">出発地と目的地を別の駅に設定してください。</div>';
      $("mobileRouteBadge").textContent = "待機中";
      $("mobileRouteMain").textContent = "出発地と目的地を選択";
      return;
    }

    state.routes.forEach(function (r, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rcard" + (idx === state.activeIdx ? " on" : "");
      btn.style.setProperty("--rc", r.color);
      btn.innerHTML =
        '<div class="rcard-top">' +
          '<span class="rcard-badge">' + r.badge + '</span>' +
          '<span class="rcard-time">約' + r.estMin + '分（概算）</span>' +
        '</div>' +
        '<div class="rcard-meta">' +
          '<span>乗換 ' + r.transfers + '回</span>' +
          '<span>徒歩 約' + r.walkM + 'm</span>' +
          '<span>' + r.opCount + '社利用</span>' +
        '</div>' +
        '<div class="rcard-fare">IC運賃 <span>ODPT連携後表示</span></div>';
      btn.addEventListener("click", function () {
        state.activeIdx = idx;
        paintMapRoutes();
        renderRoutePanel();
      });
      cardsEl.appendChild(btn);
    });

    var act = state.routes[state.activeIdx] || state.routes[0];
    act.segments.forEach(function (seg) {
      if (seg.type === "rail") {
        var dis = lineDisruption(seg.rws);
        var div = document.createElement("div");
        div.className = "step-leg";
        div.style.setProperty("--lc", seg.lineColor || "#38bdf8");
        div.innerHTML =
          '<div class="step-line"><span>' + seg.line + '</span><span class="step-op">' + seg.opName + '</span></div>' +
          '<div class="step-path">' + seg.fromName + ' → ' + seg.toName + '（' + seg.stops + '駅）</div>' +
          '<span class="step-status ' + (dis ? "warn" : "ok") + '">' + (dis ? "⚠ " + dis.label : "● 平常運転") + '</span>';
        stepsEl.appendChild(div);
      } else {
        var w = document.createElement("div");
        w.className = "step-walk";
        w.textContent = "⇣ 乗換徒歩 約" + seg.dist + "m（" + seg.fromName + " → " + seg.toName + "）";
        stepsEl.appendChild(w);
      }
    });

    var lineSummary = act.railLegs.map(function (l) { return l.line; }).join(" → ");
    $("mobileRouteBadge").textContent = act.badge;
    $("mobileRouteBadge").style.borderColor = act.color;
    $("mobileRouteMain").textContent = "約" + act.estMin + "分（概算）・乗換" + act.transfers + "回 ｜ " + lineSummary;
    $("mobileRouteFare").textContent = "IC運賃：ODPT連携後表示 ・ 徒歩約" + act.walkM + "m";
  }

  // ---------- Smooth Animated Glowing Trains ----------
  function pointAlong(coords, t) {
    if (!coords || coords.length < 2) return null;
    var segCount = coords.length - 1;
    var pos = t * segCount;
    var i = Math.min(segCount - 1, Math.floor(pos));
    var f = pos - i;
    return [
      coords[i][0] + (coords[i + 1][0] - coords[i][0]) * f,
      coords[i][1] + (coords[i + 1][1] - coords[i][1]) * f
    ];
  }

  function startTrainAnimation() {
    if (state.animFrame) cancelAnimationFrame(state.animFrame);
    var t0 = performance.now();
    function tick(now) {
      if (state.mapReady && !document.hidden) {
        var elapsed = (now - t0) * 0.001;
        var feats = [];

        state.routes.forEach(function (r, idx) {
          for (var k = 0; k < 2; k++) {
            var prog = ((elapsed * (0.055 + idx * 0.01) + k * 0.5) % 1);
            var pt = pointAlong(r.fullCoords, prog);
            if (pt) {
              feats.push({
                type: "Feature",
                properties: { color: r.color, route: 1 },
                geometry: { type: "Point", coordinates: pt }
              });
            }
          }
        });

        var corrs = state.graph ? state.graph.corridors : [];
        for (var c = 0; c < corrs.length; c++) {
          var cor = corrs[c];
          for (var m = 0; m < 2; m++) {
            var p = ((elapsed * 0.032 + c * 0.17 + m * 0.5) % 1);
            var cpt = pointAlong(cor.coords, m === 0 ? p : 1 - p);
            if (cpt) {
              feats.push({
                type: "Feature",
                properties: { color: cor.color, route: 0 },
                geometry: { type: "Point", coordinates: cpt }
              });
            }
          }
        }

        var src = state.map.getSource("trains-src");
        if (src) src.setData({ type: "FeatureCollection", features: feats });
      }
      state.animFrame = requestAnimationFrame(tick);
    }
    state.animFrame = requestAnimationFrame(tick);
  }

  // ---------- Alternative Mobility Tab ----------
  function renderAltMobility() {
    var g = state.graph;
    if (!g) return;
    var originNodes = g.byName[state.origin.name] || [];
    var ref = originNodes[0];
    $("altOriginRef").textContent = "基準：" + state.origin.name;

    var sel = window.DKT && window.DKT.getSel ? window.DKT.getSel() : null;
    var curAlert = sel && sel.lineObj ? lineDisruption(sel.lineObj.rws) : null;
    var banner = $("altBanner");
    if (curAlert) {
      banner.className = "alt-banner warn";
      banner.innerHTML = "<strong>⚠ " + sel.line + "：" + curAlert.label + "</strong><br>周辺の他社・別路線を代替移動候補として距離順に表示しています。";
    } else {
      banner.className = "alt-banner";
      banner.innerHTML = "<strong>● 現在の路線は平常運転です</strong><br>万が一の遅延時にすぐ切り替えられる周辺1.2km以内の別路線・他社駅を表示しています。";
    }

    var listEl = $("altRailList");
    listEl.innerHTML = "";
    if (!ref) return;

    var bestByOpLine = {};
    g.nodes.forEach(function (n) {
      if (n.op === ref.op && n.line === ref.line) return;
      var d = hav(ref.lat, ref.lng, n.lat, n.lng);
      if (d > 1200) return;
      var key = n.op + "|" + n.name;
      if (!bestByOpLine[key] || d < bestByOpLine[key].dist) {
        bestByOpLine[key] = { node: n, dist: Math.round(d) };
      }
    });

    var items = Object.keys(bestByOpLine).map(function (k) { return bestByOpLine[k]; })
      .sort(function (a, b) { return a.dist - b.dist; })
      .slice(0, 8);

    if (!items.length) {
      listEl.innerHTML = '<div style="font-size:12px;color:#8aa8c8">半径1.2km以内に他路線の駅が見つかりませんでした。</div>';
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
        '<div class="alt-rail-top"><strong>' + n.name + '</strong><span class="alt-rail-dist">' + it.dist + 'm（徒歩約' + walkMin + '分）</span></div>' +
        '<div class="alt-rail-sub">' + n.opName + ' ・ ' + n.line + '</div>' +
        '<div><span class="step-status ' + (dis ? "warn" : "ok") + '">' + (dis ? "⚠ " + dis.label : "● 平常運転") + '</span></div>';
      btn.addEventListener("click", function () {
        if (window.DKT && window.DKT.pickStation) {
          window.DKT.pickStation({ op: n.op, line: n.line, st: n.name });
        }
        state.origin = { name: n.name, op: n.op, line: n.line };
        recalcAndRender(true);
        openDrawer("board");
      });
      listEl.appendChild(btn);
    });
  }

  // ---------- Station Picker Modal ----------
  function openPicker(target) {
    state.pickerTarget = target;
    $("pickerTitle").textContent = target === "origin" ? "現在地・出発駅を選択" : "目的地を選択";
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
    if (state.pickerTarget === "origin") {
      state.origin = { name: name, op: entry && entry.op, line: entry && entry.line };
      if (entry && window.DKT && window.DKT.pickStation) window.DKT.pickStation(entry);
    } else {
      state.dest = { name: name, op: entry && entry.op, line: entry && entry.line };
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
      b.type = "button"; b.className = "pq-chip"; b.textContent = e.st + "（" + e.line + "）";
      b.onclick = function () { applyStationPick(e.st, e); };
      $("pqFav").appendChild(b);
    });

    $("pqHistWrap").hidden = !hists.length;
    $("pqHist").innerHTML = "";
    hists.forEach(function (e) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "pq-chip"; b.textContent = e.st;
      b.onclick = function () { applyStationPick(e.st, e); };
      $("pqHist").appendChild(b);
    });

    $("pqHubs").innerHTML = "";
    HUB_STATIONS.forEach(function (name) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "pq-chip"; b.textContent = name;
      b.onclick = function () {
        var hits = dkt && dkt.searchStations ? dkt.searchStations(name) : [];
        applyStationPick(name, hits[0] || null);
      };
      $("pqHubs").appendChild(b);
    });
  }

  function locateNearestStation(forPicker) {
    if (!navigator.geolocation || !state.graph) {
      if (forPicker) { $("pickerGpsStatus").textContent = "このブラウザでは位置情報を利用できません。"; $("pickerGpsStatus").hidden = false; }
      return;
    }
    if (forPicker) { $("pickerGpsStatus").textContent = "現在地から最寄り駅を検索中…"; $("pickerGpsStatus").hidden = false; }
    navigator.geolocation.getCurrentPosition(function (pos) {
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
          if (window.DKT && window.DKT.pickStation) window.DKT.pickStation({ op: best.op, line: best.line, st: best.name });
          recalcAndRender(true);
        }
      }
    }, function () {
      if (forPicker) { $("pickerGpsStatus").textContent = "位置情報を取得できませんでした。駅名で検索してください。"; $("pickerGpsStatus").hidden = false; }
    }, { enableHighAccuracy: true, timeout: 9000 });
  }

  // ---------- Slide-up Drawer ----------
  function openDrawer(tab) {
    $("drawerBackdrop").hidden = false;
    $("drawer").hidden = false;
    switchDrawerTab(tab || "board");
  }
  function closeDrawer() {
    $("drawerBackdrop").hidden = true;
    $("drawer").hidden = true;
  }
  function switchDrawerTab(tab) {
    var isBoard = tab === "board";
    $("tabBoard").classList.toggle("on", isBoard);
    $("tabAlt").classList.toggle("on", !isBoard);
    $("paneBoard").hidden = !isBoard;
    $("paneAlt").hidden = isBoard;
    if (!isBoard) renderAltMobility();
  }

  // ---------- Wire UI Events ----------
  function bindEvents() {
    Array.prototype.forEach.call(document.querySelectorAll(".mode-tab[data-mode]"), function (btn) {
      btn.addEventListener("click", function () {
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
      if (!state.showSpots) $("spotCard").hidden = true;
      renderTouristSpots();
    });
    $("spotClose").addEventListener("click", function () { $("spotCard").hidden = true; });

    $("btnRecenter").addEventListener("click", function () { fitMapToRoutes(); });
    $("btnTilt").addEventListener("click", function () {
      state.tilt3d = !state.tilt3d;
      $("btnTilt").classList.toggle("on", state.tilt3d);
      if (state.map) state.map.easeTo({ pitch: state.tilt3d ? 56 : 0, bearing: state.tilt3d ? -16 : 0, duration: 500 });
    });

    $("mobileRouteBar").addEventListener("click", function () { $("routePanel").classList.toggle("open"); });
    $("routePanelClose").addEventListener("click", function () { $("routePanel").classList.remove("open"); });

    $("btnOrigin").addEventListener("click", function () { openPicker("origin"); });
    $("btnDest").addEventListener("click", function () { openPicker("dest"); });
    $("btnOriginGps").addEventListener("click", function () { locateNearestStation(false); });
    $("btnSwap").addEventListener("click", function () {
      var tmp = state.origin; state.origin = state.dest; state.dest = tmp;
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
      var hits = window.DKT.searchStations(q).slice(0, 35);
      if (!hits.length) {
        ul.innerHTML = '<li style="padding:10px;font-size:12px;color:#8aa8c8">一致する駅がありません</li>';
        return;
      }
      hits.forEach(function (e) {
        var li = document.createElement("li");
        li.className = "picker-item";
        li.style.setProperty("--lc", e.color || "#00f0ff");
        li.innerHTML = '<span class="picker-sw"></span><div class="picker-col"><div class="picker-nm">' + e.st + '</div><div class="picker-sub">' + e.opName + ' ・ ' + e.line + '</div></div>';
        li.onclick = function () { applyStationPick(e.st, e); };
        ul.appendChild(li);
      });
    });

    $("btnBoard").addEventListener("click", function () { openDrawer("board"); });
    $("btnAlt").addEventListener("click", function () { openDrawer("alt"); });
    $("drawerClose").addEventListener("click", closeDrawer);
    $("drawerBackdrop").addEventListener("click", closeDrawer);
    $("tabBoard").addEventListener("click", function () { switchDrawerTab("board"); });
    $("tabAlt").addEventListener("click", function () { switchDrawerTab("alt"); });

    window.addEventListener("dkt:select", function (ev) {
      var s = ev.detail && ev.detail.sel;
      if (s && s.st && s.st !== state.origin.name) {
        state.origin = { name: s.st, op: s.op, line: s.line };
        if (state.graph) recalcAndRender(true);
      }
      updateLiveStatusBadge();
    });
    window.addEventListener("dkt:live", function () {
      updateLiveStatusBadge();
      if (state.routes.length) renderRoutePanel();
      if (!$("drawer").hidden && !$("paneAlt").hidden) renderAltMobility();
    });
  }

  // ---------- Boot ----------
  updateClock();
  setInterval(updateClock, 1000);
  bindEvents();

  function bootWithIndex(idx) {
    if (state.index) return;
    state.index = idx;
    var sel = window.DKT && window.DKT.getSel ? window.DKT.getSel() : null;
    if (sel && sel.st) {
      state.origin = { name: sel.st, op: sel.op, line: sel.line };
      if (state.origin.name === "東京") state.dest = { name: "新宿", op: "JR-East", line: "山手線" };
    }
    var coordsP = (window.DKT && window.DKT.loadCoords) ? window.DKT.loadCoords() : fetch("data/coords.json").then(function (r) { return r.json(); });
    coordsP.then(function (coords) {
      state.coords = coords;
      state.graph = buildGraph(idx, coords);
      initMap();
    });
  }

  if (window.DKT && window.DKT.getIndex && window.DKT.getIndex()) {
    bootWithIndex(window.DKT.getIndex());
  } else {
    window.addEventListener("dkt:ready", function (ev) {
      if (ev.detail && ev.detail.index) bootWithIndex(ev.detail.index);
    });
  }
})();
