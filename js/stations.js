// Jakarta MRT stations — OpenStreetMap data via the Overpass API (2026-11-28).
// Operating: North–South Line M1 (13 stations, opened 2019-03-24), ordered
// north -> south from Bundaran HI to Lebak Bulus (operator "MRT Jakarta",
// railway=station, station=subway).
// Under construction: Phase 2A extension Bundaran HI -> Kota (7 stations,
// station=subway nodes without railway=station yet).
// The East–West Line (Tomang -> Medan Satria) is planned; OSM has its track
// geometry but no station nodes yet, so it is drawn as a dashed line only.
window.MRT_DATA = {
  line: {
    name: "North–South Line",
    ref: "M1",
    color: "#CE0037", // official line colour (OSM route relations 9677669/9677670)
    operator: "PT MRT Jakarta (Perseroda)",
    lengthKm: 15.9,
    opened: "2019-03-24",
    termini: ["Bundaran HI", "Lebak Bulus"],
  },
  constructionLines: [
    { ref: "M1 ext", name: "Phase 2A extension (Bundaran HI – Kota)", color: "#CE0037", status: "under construction" },
    { ref: "EW", name: "East–West Line (Tomang – Medan Satria)", color: "#FFC000", status: "planned" },
  ],
  stations: [
    { order: 1,  name: "Bundaran HI",   official: "Bundaran HI Bank Jakarta",           code: "BHI", lat: -6.1918644, lon: 106.8230084, osm: "node/6196107719", status: "operating" },
    { order: 2,  name: "Dukuh Atas",    official: "Dukuh Atas BNI",                     code: "DKA", lat: -6.2007957, lon: 106.8227880, osm: "node/6196107720", status: "operating" },
    { order: 3,  name: "Setiabudi",     official: "Setiabudi Astra",                    code: "STB", lat: -6.2090648, lon: 106.8216945, osm: "node/6196107721", status: "operating" },
    { order: 4,  name: "Bendungan Hilir", official: "Bendungan Hilir",                  code: "BDH", lat: -6.2150263, lon: 106.8179484, osm: "node/6196107722", status: "operating" },
    { order: 5,  name: "Istora Mandiri", official: "Istora Mandiri",                    code: "IST", lat: -6.2223900, lon: 106.8086229, osm: "node/6196107723", status: "operating" },
    { order: 6,  name: "Senayan",       official: "Senayan Mastercard",                 code: "SNY", lat: -6.2267337, lon: 106.8024926, osm: "node/6196107724", status: "operating" },
    { order: 7,  name: "ASEAN",         official: "ASEAN Headquarters",                 code: "ASN", lat: -6.2387737, lon: 106.7984457, osm: "node/4695686975", status: "operating" },
    { order: 8,  name: "Blok M",        official: "Blok M BCA",                         code: "BLM", lat: -6.2444643, lon: 106.7981332, osm: "node/6196107726", status: "operating" },
    { order: 9,  name: "Blok A",        official: "Blok A VISA",                        code: "BLA", lat: -6.2557793, lon: 106.7971403, osm: "node/6196107727", status: "operating" },
    { order: 10, name: "Haji Nawi",     official: "Haji Nawi",                          code: "HNI", lat: -6.2666947, lon: 106.7973262, osm: "node/6196107728", status: "operating" },
    { order: 11, name: "Cipete Raya",   official: "Cipete Raya TUKU",                   code: "CPR", lat: -6.2783596, lon: 106.7973159, osm: "node/6196107729", status: "operating" },
    { order: 12, name: "Fatmawati",     official: "Fatmawati Indomaret",                code: "FTM", lat: -6.2924511, lon: 106.7924644, osm: "node/6577753462", status: "operating" },
    { order: 13, name: "Lebak Bulus",   official: "Lebak Bulus Bank Syariah Indonesia", code: "LBK", lat: -6.2892744, lon: 106.7749355, osm: "node/6577753463", status: "operating" },
  ],
  underConstruction: [
    { order: 1, name: "Thamrin",      official: "Thamrin",      lat: -6.1833150, lon: 106.8230493, osm: "node/12581548219", line: "M1 ext", status: "under construction" },
    { order: 2, name: "Monas",        official: "Monas",        lat: -6.1772556, lon: 106.8234085, osm: "node/12709406472", line: "M1 ext", status: "under construction" },
    { order: 3, name: "Harmoni",      official: "Harmoni",      lat: -6.1657290, lon: 106.8202429, osm: "node/11558883890", line: "M1 ext", status: "under construction" },
    { order: 4, name: "Sawah Besar",  official: "Sawah Besar",  lat: -6.1605770, lon: 106.8191152, osm: "node/11558883896", line: "M1 ext", status: "under construction" },
    { order: 5, name: "Mangga Besar", official: "Mangga Besar", lat: -6.1512042, lon: 106.8173046, osm: "node/11558883922", line: "M1 ext", status: "under construction" },
    { order: 6, name: "Glodok",       official: "Glodok",       lat: -6.1455291, lon: 106.8157418, osm: "node/11558890839", line: "M1 ext", status: "under construction" },
    { order: 7, name: "Jakarta Kota", official: "Jakarta Kota", lat: -6.1393051, lon: 106.8140248, osm: "node/12709406473", line: "M1 ext", status: "under construction" },
  ],
};
