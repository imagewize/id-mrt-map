/* Jakarta MRT — North–South Line map.
 * Renders the MRT track (OpenStreetMap way geometry) and the 13 stations
 * on top of an OpenStreetMap-based base map, using the vendored OpenLayers
 * global build (window.ol). No build step, no fetch: works from file:// too.
 */
(function () {
  "use strict";

  var data = window.MRT_DATA;
  var track = window.MRT_TRACK; // array of segments, each [[lon, lat], ...]
  var stations = data.stations;
  var RED = data.line.color;
  var PAPER = "#f2ede1";
  var INK = "#1c1a15";
  var FONT = '"Avenir Next","Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif';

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

  /* ---------- MRT line ---------- */

  var lineGeom = new ol.geom.MultiLineString(
    track.map(function (segment) {
      return segment.map(function (pt) {
        return ol.proj.fromLonLat(pt);
      });
    })
  );

  var lineCasing = new ol.layer.Vector({
    source: new ol.source.Vector({
      features: [new ol.Feature({ geometry: lineGeom })],
    }),
    style: new ol.style.Style({
      stroke: new ol.style.Stroke({ color: "#ffffff", width: 9, lineCap: "round", lineJoin: "round" }),
    }),
    zIndex: 2,
  });

  var lineCore = new ol.layer.Vector({
    source: new ol.source.Vector({
      features: [new ol.Feature({ geometry: lineGeom })],
    }),
    style: new ol.style.Style({
      stroke: new ol.style.Stroke({ color: RED, width: 4.5, lineCap: "round", lineJoin: "round" }),
    }),
    zIndex: 3,
  });

  /* ---------- stations ---------- */

  var features = stations.map(function (s) {
    var f = new ol.Feature({
      geometry: new ol.geom.Point(ol.proj.fromLonLat([s.lon, s.lat])),
      order: s.order,
      name: s.name,
      official: s.official,
      code: s.code,
      lat: s.lat,
      lon: s.lon,
      osm: s.osm,
    });
    f.set("hover", false);
    f.set("selected", false);
    return f;
  });

  function isTerminus(s) {
    return s.order === 1 || s.order === stations.length;
  }

  function stationStyle(feature) {
    var hover = feature.get("hover");
    var selected = feature.get("selected");
    var terminus = isTerminus(feature.getProperties());
    var radius = selected ? 10 : hover ? 9 : 7.5;
    return new ol.style.Style({
      // Spots (circles). For square markers instead, use:
      // new ol.style.RegularShape({ points: 4, radius: radius, angle: Math.PI / 4, ... })
      image: new ol.style.Circle({
        radius: radius,
        fill: new ol.style.Fill({ color: selected || terminus ? RED : "#ffffff" }),
        stroke: new ol.style.Stroke({ color: RED, width: selected ? 3.5 : 2.5 }),
      }),
      text: new ol.style.Text({
        text: feature.get("name"),
        font: (selected ? "800 " : "600 ") + "13px " + FONT,
        offsetX: radius + 7,
        offsetY: 4,
        textAlign: "left",
        fill: new ol.style.Fill({ color: INK }),
        stroke: new ol.style.Stroke({ color: "rgba(242,237,225,0.92)", width: 4 }),
      }),
      zIndex: selected ? 12 : hover ? 11 : 10,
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
    layers: [osm, hot, topo, lineCasing, lineCore, stationLayer],
    view: new ol.View({
      center: ol.proj.fromLonLat([106.803, -6.242]),
      zoom: 12,
      minZoom: 10,
      maxZoom: 19,
    }),
    controls: [
      new ol.control.Zoom(),
      new ol.control.Attribution({ collapsible: true }),
      new ol.control.ScaleLine({ units: "metric" }),
    ],
  });

  // Fit the whole line on load: padding keeps the masthead (top-left) and
  // the station panel (right) from covering the track.
  map.getView().fit(lineGeom.getExtent(), { padding: [150, 330, 70, 60], maxZoom: 13 });
  window.mrtMap = map; // handy for debugging in the console

  /* ---------- station list panel ---------- */

  var listEl = document.getElementById("station-list");
  var byOrder = {};

  stations.forEach(function (s) {
    var feature = features[s.order - 1];
    byOrder[s.order] = feature;

    var li = document.createElement("li");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.innerHTML =
      '<span class="num">' + String(s.order).padStart(2, "0") + "</span>" +
      '<span class="nm"></span>' +
      '<span class="code">' + s.code + "</span>";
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

    var s = feature.getProperties();
    popupCard.innerHTML =
      "<h3></h3>" +
      '<p class="official"></p>' +
      '<div class="meta"><span class="chip"></span><span class="chip"></span></div>' +
      '<div class="coords"></div>' +
      '<a class="osm-link" target="_blank" rel="noopener">View on OpenStreetMap ↗</a>';
    popupCard.querySelector("h3").textContent = s.name;
    popupCard.querySelector(".official").textContent = s.official + " MRT station";
    var chips = popupCard.querySelectorAll(".chip");
    chips[0].textContent = "Station " + String(s.order).padStart(2, "0") + " / 13";
    chips[1].textContent = "Code " + s.code;
    popupCard.querySelector(".coords").textContent =
      s.lat.toFixed(6) + ", " + s.lon.toFixed(6);
    popupCard.querySelector(".osm-link").href = "https://www.openstreetmap.org/" + s.osm;

    popup.classList.remove("hidden");
    repositionPopup();

    Array.prototype.forEach.call(
      listEl.querySelectorAll("button"),
      function (b, i) {
        b.classList.toggle("active", features[i] === feature && !b.matches(":hover)"));
      }
    );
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
