// Jakarta MRT — North–South Line (M1) stations.
// Coordinates: OpenStreetMap nodes (operator "MRT Jakarta", station=subway),
// retrieved via the Overpass API on 2026-11-28. See README.md for the query.
// Ordered north -> south, from Bundaran HI to Lebak Bulus.
window.MRT_DATA = {
  line: {
    name: "North–South Line",
    ref: "M1",
    color: "#CE0037", // official line colour (OSM route relation 9677669)
    operator: "PT MRT Jakarta (Perseroda)",
    lengthKm: 15.9,
    opened: "2019-03-24",
    termini: ["Bundaran HI", "Lebak Bulus"],
  },
  stations: [
    { order: 1,  name: "Bundaran HI",   official: "Bundaran HI Bank Jakarta",              code: "BHI", lat: -6.1918644, lon: 106.8230084, osm: "node/6196107719" },
    { order: 2,  name: "Dukuh Atas",    official: "Dukuh Atas BNI",                        code: "DKA", lat: -6.2007957, lon: 106.8227880, osm: "node/6196107720" },
    { order: 3,  name: "Setiabudi",     official: "Setiabudi Astra",                       code: "STB", lat: -6.2090648, lon: 106.8216945, osm: "node/6196107721" },
    { order: 4,  name: "Bendungan Hilir", official: "Bendungan Hilir",                     code: "BDH", lat: -6.2150263, lon: 106.8179484, osm: "node/6196107722" },
    { order: 5,  name: "Istora Mandiri", official: "Istora Mandiri",                       code: "IST", lat: -6.2223900, lon: 106.8086229, osm: "node/6196107723" },
    { order: 6,  name: "Senayan",       official: "Senayan Mastercard",                    code: "SNY", lat: -6.2267337, lon: 106.8024926, osm: "node/6196107724" },
    { order: 7,  name: "ASEAN",         official: "ASEAN Headquarters",                    code: "ASN", lat: -6.2387737, lon: 106.7984457, osm: "node/4695686975" },
    { order: 8,  name: "Blok M",        official: "Blok M BCA",                            code: "BLM", lat: -6.2444643, lon: 106.7981332, osm: "node/6196107726" },
    { order: 9,  name: "Blok A",        official: "Blok A VISA",                           code: "BLA", lat: -6.2557793, lon: 106.7971403, osm: "node/6196107727" },
    { order: 10, name: "Haji Nawi",     official: "Haji Nawi",                             code: "HNI", lat: -6.2666947, lon: 106.7973262, osm: "node/6196107728" },
    { order: 11, name: "Cipete Raya",   official: "Cipete Raya TUKU",                      code: "CPR", lat: -6.2783596, lon: 106.7973159, osm: "node/6196107729" },
    { order: 12, name: "Fatmawati",     official: "Fatmawati Indomaret",                   code: "FTM", lat: -6.2924511, lon: 106.7924644, osm: "node/6577753462" },
    { order: 13, name: "Lebak Bulus",   official: "Lebak Bulus Bank Syariah Indonesia",    code: "LBK", lat: -6.2892744, lon: 106.7749355, osm: "node/6577753463" },
  ],
};
