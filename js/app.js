/* Jakarta MRT map.
 * Renders the operating North–South Line (M1) plus the under-construction
 * Phase 2A extension and the planned East–West Line (dashed), and all
 * stations as spot markers, using the vendored OpenLayers global build
 * (window.ol). No build step, no fetch: works from file:// too.
 */
(function () {
  "use strict";

  var data = window.MRT_DATA;
  var tracks = window.MRT_TRACKS; // { operating, phase2a, eastwest }: arrays of [lon,lat] segments
  var stations = data.stations.concat(data.underConstruction);
  var RED = data.line.color;
  var EW_YELLOW = "#FFC000";
  var PAPER = "#f2ede1";
  var INK = "#1c1a15";
  var INK_SOFT = "#6b6557";
  var FONT = '"Avenir Next","Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif';

  function hexToRgba(hex, alpha) {
    var n = parseInt(hex.slice(1), 16);
    return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + alpha + ")";
  }

  function toLineString(segments) {
    return new ol.geom.MultiLineString(
      segments.map(function (seg) {
        return seg.map(function (pt) { return ol.proj.fromLonLat(pt); });
      })
    );
  }

  /* ---------- base maps ---------- */

  var OSM_ATTR = '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

  var osm = new ol.layer.Tile({
    title: "OSM",
    visible: true,
    source: new ol.source.OSM({ maxZoom: 19 }),
  });

  var hot = new ol.layer.Tile({
    title: "HOT",
    visible: false,
    source: new ol.source.XYZ({
      url: "https://a.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png",
      attributions: OSM_ATTR + ' · style © <a href="https://www.hotosm.org/">HOT</a>',
      maxZoom: 19,
    }),
  });

  var topo = new ol.layer.Tile({
    title: "Topo",
    visible: false,
    source: new ol.source.XYZ({
      url: "https://tile.opentopomap.org/{z}/{x}/{y}.png",
      attributions: OSM_ATTR + ' · © <a href="https://opentopomap.org/">OpenTopoMap</a> contributors',
      maxZoom: 17,
    }),
  });

  /* ---------- MRT lines ---------- */

  // Underlay (white halo) + core per track group. Operating line is solid;
  // construction/planned lines are dashed and slightly lighter.
  var lineLayers = [];

  function addTrackLayer(segments, color, dashed, z) {
    var geom = toLineString(segments);
    var underlay = new ol.layer.Vector({
      source: new ol.source.Vector({ features: [new ol.Feature({ geometry: geom })] }),
      style: new ol.style.Style({
        stroke: new ol.style.Stroke({ color: "rgba(255,255,255,0.65)", width: dashed ? 7 : 9, lineCap: "round", lineJoin: "round" }),
      }),
      zIndex: z,
    });
    var core = new ol.layer.Vector({
      source: new ol.source.Vector({ features: [new ol.Feature({ geometry: geom })] }),
      style: new ol.style.Style({
        stroke: new ol.style.Stroke({
          color: dashed ? hexToRgba(color, 0.85) : color,
          width: dashed ? 3.5 : 4.5,
          lineCap: "round",
          lineJoin: "round",
          lineDash: dashed ? [10, 7] : null,
        }),
      }),
      zIndex: z + 1,
    });
    lineLayers.push(underlay, core);
  }

  addTrackLayer(tracks.eastwest, EW_YELLOW, true, 1);   // planned EW line
  addTrackLayer(tracks.phase2a, RED, true, 2);          // Phase 2A under construction
  addTrackLayer(tracks.operating, RED, false, 3);       // operating M1

  /* ---------- stations ---------- */

  var features = stations.map(function (s) {
    var f = new ol.Feature({
      geometry: new ol.geom.Point(ol.proj.fromLonLat([s.lon, s.lat])),
      order: s.order,
      name: s.name,
      official: s.official,
      code: s.code || null,
      lat: s.lat,
      lon: s.lon,
      osm: s.osm,
      status: s.status,
      line: s.line || "M1",
      color: s.line === "EW" ? EW_YELLOW : RED,
    });
    f.set("hover", false);
    f.set("selected", false);
    return f;
  });

  var currentZoom = 12;

  function isTerminus(s) {
    return s.status === "operating" && (s.order === 1 || s.order === data.stations.length);
  }

  function stationStyle(feature) {
    var p = feature.getProperties();
    var hover = feature.get("hover");
    var selected = feature.get("selected");
    var construction = p.status !== "operating";
    var color = p.color;
    var radius, fill, strokeColor, strokeWidth, lineDash, labelColor, labelFont, labelText;

    if (construction) {
      // lighter, hollow-looking dashed markers; labels only when zoomed in
      radius = selected ? 8.5 : hover ? 7.5 : 6;
      fill = hexToRgba(color, selected ? 0.55 : 0.3);
      strokeColor = color;
      strokeWidth = selected ? 2.5 : 2;
      lineDash = selected ? null : [3, 3];
      labelColor = INK_SOFT;
      labelFont = "600 12px " + FONT;
      labelText = currentZoom >= 13 ? p.name : "";
    } else {
      radius = selected ? 10 : hover ? 9 : 7.5;
      fill = selected || isTerminus(p) ? color : "#ffffff";
      strokeColor = color;
      strokeWidth = selected ? 3.5 : 2.5;
      lineDash = null;
      labelColor = INK;
      labelFont = (selected ? "800 " : "600 ") + "13px " + FONT;
      labelText = p.name;
    }

    return new ol.style.Style({
      image: new ol.style.Circle({
        radius: radius,
        fill: new ol.style.Fill({ color: fill }),
        stroke: new ol.style.Stroke({ color: strokeColor, width: strokeWidth, lineDash: lineDash }),
      }),
      text: new ol.style.Text({
        text: labelText,
        font: labelFont,
        offsetX: radius + 7,
        offsetY: 4,
        textAlign: "left",
        fill: new ol.style.Fill({ color: labelColor }),
        stroke: new ol.style.Stroke({ color: "rgba(242,237,225,0.92)", width: 4 }),
      }),
      zIndex: selected ? 12 : hover ? 11 : construction ? 9 : 10,
    });
  }

  var stationLayer = new ol.layer.Vector({
    source: new ol.source.Vector({ features: features }),
    style: stationStyle,
    zIndex: 4,
  });

  /* ---------- map ---------- */

  var map = new ol.Map({
    target: "map",
    layers: [osm, hot, topo].concat(lineLayers, [stationLayer]),
    view: new ol.View({
      center: ol.proj.fromLonLat([106.85, -6.21]),
      zoom: 11,
      minZoom: 9,
      maxZoom: 19,
    }),
    controls: [
      new ol.control.Zoom(),
      new ol.control.Attribution({ collapsible: true }),
      new ol.control.ScaleLine({ units: "metric" }),
    ],
  });
  window.mrtMap = map; // handy for debugging in the console

  map.getView().on("change:resolution", function () {
    currentZoom = map.getView().getZoom();
    stationLayer.changed();
  });

  // Initial view: centre on all mapped lines (operating + construction +
  // planned). Zoom 12 fits the whole network on typical screens; the
  // masthead (top-left) and panel (right) overlay the edges.
  var allPts = [];
  Object.keys(tracks).forEach(function (key) {
    tracks[key].forEach(function (segment) {
      segment.forEach(function (pt) { allPts.push(pt); });
    });
  });
  var minLon = Math.min.apply(null, allPts.map(function (p) { return p[0]; }));
  var maxLon = Math.max.apply(null, allPts.map(function (p) { return p[0]; }));
  var minLat = Math.min.apply(null, allPts.map(function (p) { return p[1]; }));
  var maxLat = Math.max.apply(null, allPts.map(function (p) { return p[1]; }));
  map.getView().setCenter(ol.proj.fromLonLat([(minLon + maxLon) / 2, (minLat + maxLat) / 2]));
  map.getView().setZoom(12);
  currentZoom = 12;

  /* ---------- station list panel ---------- */

  function buildList(listEl, list) {
    list.forEach(function (s) {
      var feature = features.find(function (f) { return f.get("osm") === s.osm; });
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.innerHTML =
        '<span class="num">' + String(s.order).padStart(2, "0") + "</span>" +
        '<span class="nm"></span>' +
        (s.code ? '<span class="code">' + s.code + "</span>" : '<span class="code ghost">' + (s.line === "M1 ext" ? "2A" : s.line) + "</span>");
      btn.querySelector(".nm").textContent = s.name;

      btn.addEventListener("click", function () {
        select(feature);
        map.getView().animate({
          center: feature.getGeometry().getCoordinates(),
          zoom: 15,
          duration: 600,
        });
      });
      btn.addEventListener("mouseenter", function () {
        feature.set("hover", true);
        btn.classList.add("active");
      });
      btn.addEventListener("mouseleave", function () {
        feature.set("hover", false);
        btn.classList.remove("active");
      });

      li.appendChild(btn);
      listEl.appendChild(li);
    });
  }

  buildList(document.getElementById("station-list"), data.stations);
  buildList(document.getElementById("construction-list"), data.underConstruction);

  /* ---------- selection + popup ---------- */

  var popup = document.getElementById("popup");
  var popupCard = document.getElementById("popup-card");
  var selectedFeature = null;

  function repositionPopup() {
    if (!selectedFeature) return;
    var pixel = map.getPixelFromCoordinate(selectedFeature.getGeometry().getCoordinates());
    if (!pixel) return;
    popup.style.left = pixel[0] + "px";
    popup.style.top = pixel[1] + "px";
  }

  function select(feature) {
    if (selectedFeature) selectedFeature.set("selected", false);
    selectedFeature = feature;
    feature.set("selected", true);

    var p = feature.getProperties();
    popupCard.innerHTML =
      "<h3></h3>" +
      '<p class="official"></p>' +
      '<div class="meta"><span class="chip status"></span><span class="chip line"></span></div>' +
      '<div class="coords"></div>' +
      '<a class="osm-link" target="_blank" rel="noopener">View on OpenStreetMap ↗</a>';
    popupCard.querySelector("h3").textContent = p.name;
    popupCard.querySelector(".official").textContent =
      p.official + (p.status === "operating" ? " MRT station" : " MRT station (not yet open)");
    var chips = popupCard.querySelectorAll(".chip");
    chips[0].textContent = p.status === "operating" ? "Operating" : "Under construction";
    chips[0].classList.toggle("construction", p.status !== "operating");
    chips[1].textContent = p.code ? "Code " + p.code : p.line === "M1 ext" ? "M1 Phase 2A" : p.line;
    popupCard.querySelector(".coords").textContent = p.lat.toFixed(6) + ", " + p.lon.toFixed(6);
    popupCard.querySelector(".osm-link").href = "https://www.openstreetmap.org/" + p.osm;

    popup.classList.remove("hidden");
    repositionPopup();
  }

  function deselect() {
    if (selectedFeature) selectedFeature.set("selected", false);
    selectedFeature = null;
    popup.classList.add("hidden");
  }

  map.on("click", function (evt) {
    var hit = map.forEachFeatureAtPixel(
      evt.pixel,
      function (f) { return f; },
      { layerFilter: function (l) { return l === stationLayer; } }
    );
    if (hit) {
      select(hit);
    } else {
      deselect();
    }
  });

  map.on("pointerdrag", repositionPopup);
  map.getView().on("change:center", repositionPopup);
  map.getView().on("change:resolution", repositionPopup);
  document.addEventListener("keydown", function (evt) {
    if (evt.key === "Escape") deselect();
  });

  /* ---------- base map switcher ---------- */

  var layerByName = { osm: osm, hot: hot, topo: topo };
  document.querySelectorAll(".basemaps button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      Object.keys(layerByName).forEach(function (key) {
        layerByName[key].setVisible(key === btn.dataset.layer);
      });
      document.querySelectorAll(".basemaps button").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
    });
  });
})();
