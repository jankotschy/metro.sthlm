// All Stockholm metro stations with their SL Transport API site IDs.
// Generated from /v1/stop-points (stop areas of type METROSTN) and verified
// against /v1/sites/{id}/departures?transport=METRO in December 2026 (100 stations).
// Keeping this list in the app means we never have to download the full
// 1.3 MB /v1/sites list or probe bus stops to find the nearest metro.

export type LineGroup = 'blue' | 'red' | 'green';

export interface Station {
  name: string;
  siteId: number;
  lat: number;
  lon: number;
  lines: string[];
}

export const STATIONS: Station[] = [
  { name: "Abrahamsberg", siteId: 9110, lat: 59.33656, lon: 17.95317, lines: ["17","18","19"] },
  { name: "Akalla", siteId: 9300, lat: 59.4147, lon: 17.91544, lines: ["11"] },
  { name: "Alby", siteId: 9282, lat: 59.2395, lon: 17.84536, lines: ["13"] },
  { name: "Alvik", siteId: 9112, lat: 59.33353, lon: 17.9813, lines: ["17","18","19"] },
  { name: "Aspudden", siteId: 9293, lat: 59.30654, lon: 18.0018, lines: ["13"] },
  { name: "Axelsberg", siteId: 9291, lat: 59.30438, lon: 17.97552, lines: ["13"] },
  { name: "Bagarmossen", siteId: 9141, lat: 59.27627, lon: 18.13122, lines: ["17"] },
  { name: "Bandhagen", siteId: 9163, lat: 59.2704, lon: 18.04966, lines: ["19"] },
  { name: "Bergshamra", siteId: 9202, lat: 59.38073, lon: 18.03749, lines: ["14"] },
  { name: "Björkhagen", siteId: 9143, lat: 59.29165, lon: 18.11534, lines: ["17"] },
  { name: "Blackeberg", siteId: 9105, lat: 59.34837, lon: 17.88285, lines: ["17","18","19"] },
  { name: "Blåsut", siteId: 9187, lat: 59.29117, lon: 18.09115, lines: ["18"] },
  { name: "Bredäng", siteId: 9289, lat: 59.2948, lon: 17.93602, lines: ["13"] },
  { name: "Brommaplan", siteId: 9109, lat: 59.33828, lon: 17.93964, lines: ["17","18","19"] },
  { name: "Danderyds sjukhus", siteId: 9201, lat: 59.39062, lon: 18.0418, lines: ["14"] },
  { name: "Duvbo", siteId: 9324, lat: 59.36812, lon: 17.96293, lines: ["10"] },
  { name: "Enskede gård", siteId: 9167, lat: 59.28903, lon: 18.07039, lines: ["19"] },
  { name: "Farsta", siteId: 9181, lat: 59.24352, lon: 18.09374, lines: ["18"] },
  { name: "Farsta strand", siteId: 9180, lat: 59.23545, lon: 18.10121, lines: ["18"] },
  { name: "Fittja", siteId: 9283, lat: 59.24745, lon: 17.86103, lines: ["13"] },
  { name: "Fridhemsplan", siteId: 9115, lat: 59.33308, lon: 18.0311, lines: ["10","11","17","18","19"] },
  { name: "Fruängen", siteId: 9260, lat: 59.28674, lon: 17.96474, lines: ["14"] },
  { name: "Gamla stan", siteId: 9193, lat: 59.32327, lon: 18.06709, lines: ["13","14","17","18","19"] },
  { name: "Globen", siteId: 9168, lat: 59.29425, lon: 18.07802, lines: ["19"] },
  { name: "Gubbängen", siteId: 9183, lat: 59.26332, lon: 18.08214, lines: ["18"] },
  { name: "Gullmarsplan", siteId: 9189, lat: 59.29915, lon: 18.08099, lines: ["17","18","19"] },
  { name: "Gärdet", siteId: 9221, lat: 59.34517, lon: 18.09898, lines: ["13"] },
  { name: "Hagsätra", siteId: 9160, lat: 59.26218, lon: 18.01318, lines: ["19"] },
  { name: "Hallonbergen", siteId: 9303, lat: 59.37439, lon: 17.96924, lines: ["11"] },
  { name: "Hallunda", siteId: 9281, lat: 59.24333, lon: 17.82525, lines: ["13"] },
  { name: "Hammarbyhöjden", siteId: 9144, lat: 59.29475, lon: 18.10456, lines: ["17"] },
  { name: "Hjulsta", siteId: 9320, lat: 59.39677, lon: 17.88869, lines: ["10"] },
  { name: "Hornstull", siteId: 9295, lat: 59.31602, lon: 18.03542, lines: ["13","14"] },
  { name: "Husby", siteId: 9301, lat: 59.40963, lon: 17.92672, lines: ["11"] },
  { name: "Huvudsta", siteId: 9327, lat: 59.34955, lon: 17.98698, lines: ["10"] },
  { name: "Hägerstensåsen", siteId: 9262, lat: 59.29517, lon: 17.97844, lines: ["14"] },
  { name: "Hässelby gård", siteId: 9101, lat: 59.36706, lon: 17.84434, lines: ["17","18","19"] },
  { name: "Hässelby strand", siteId: 9100, lat: 59.36174, lon: 17.83247, lines: ["17","18","19"] },
  { name: "Högdalen", siteId: 9162, lat: 59.26312, lon: 18.04117, lines: ["19"] },
  { name: "Hökarängen", siteId: 9179, lat: 59.25793, lon: 18.08251, lines: ["18"] },
  { name: "Hötorget", siteId: 9119, lat: 59.33561, lon: 18.06296, lines: ["17","18","19"] },
  { name: "Islandstorget", siteId: 9106, lat: 59.346, lon: 17.89325, lines: ["17","18","19"] },
  { name: "Johannelund", siteId: 9102, lat: 59.36792, lon: 17.85814, lines: ["17","18","19"] },
  { name: "Karlaplan", siteId: 9222, lat: 59.33899, lon: 18.092, lines: ["13"] },
  { name: "Kista", siteId: 9302, lat: 59.40295, lon: 17.94268, lines: ["11"] },
  { name: "Kristineberg", siteId: 9113, lat: 59.33272, lon: 18.0031, lines: ["17","18","19"] },
  { name: "Kungsträdgården", siteId: 9340, lat: 59.33038, lon: 18.07312, lines: ["10","11"] },
  { name: "Kärrtorp", siteId: 9142, lat: 59.28451, lon: 18.11449, lines: ["17"] },
  { name: "Liljeholmen", siteId: 9294, lat: 59.31069, lon: 18.02304, lines: ["13","14"] },
  { name: "Mariatorget", siteId: 9297, lat: 59.31679, lon: 18.06203, lines: ["13","14"] },
  { name: "Masmo", siteId: 9284, lat: 59.24991, lon: 17.88137, lines: ["13"] },
  { name: "Medborgarplatsen", siteId: 9191, lat: 59.31489, lon: 18.07341, lines: ["17","18","19"] },
  { name: "Midsommarkransen", siteId: 9264, lat: 59.30204, lon: 18.01177, lines: ["14"] },
  { name: "Mälarhöjden", siteId: 9290, lat: 59.30123, lon: 17.95771, lines: ["13"] },
  { name: "Mörby centrum", siteId: 9200, lat: 59.39826, lon: 18.03666, lines: ["14"] },
  { name: "Norsborg", siteId: 9280, lat: 59.24379, lon: 17.81502, lines: ["13"] },
  { name: "Näckrosen", siteId: 9304, lat: 59.36743, lon: 17.98199, lines: ["11"] },
  { name: "Odenplan", siteId: 9117, lat: 59.34276, lon: 18.04865, lines: ["17","18","19"] },
  { name: "Rinkeby", siteId: 9322, lat: 59.38834, lon: 17.92849, lines: ["10"] },
  { name: "Rissne", siteId: 9323, lat: 59.37589, lon: 17.93969, lines: ["10"] },
  { name: "Ropsten", siteId: 9220, lat: 59.35745, lon: 18.10272, lines: ["13"] },
  { name: "Råcksta", siteId: 9104, lat: 59.3545, lon: 17.88163, lines: ["17","18","19"] },
  { name: "Rådhuset", siteId: 9309, lat: 59.33014, lon: 18.04508, lines: ["10","11"] },
  { name: "Rådmansgatan", siteId: 1031, lat: 59.34088, lon: 18.05791, lines: ["17","18","19"] },
  { name: "Rågsved", siteId: 9161, lat: 59.2567, lon: 18.02836, lines: ["19"] },
  { name: "S:t Eriksplan", siteId: 9116, lat: 59.34029, lon: 18.03742, lines: ["17","18","19"] },
  { name: "Sandsborg", siteId: 9186, lat: 59.28568, lon: 18.09193, lines: ["18"] },
  { name: "Skanstull", siteId: 9190, lat: 59.30849, lon: 18.07607, lines: ["17","18","19"] },
  { name: "Skarpnäck", siteId: 9140, lat: 59.26697, lon: 18.13365, lines: ["17"] },
  { name: "Skogskyrkogården", siteId: 9185, lat: 59.27897, lon: 18.09552, lines: ["18"] },
  { name: "Skärholmen", siteId: 9287, lat: 59.27699, lon: 17.90705, lines: ["13"] },
  { name: "Skärmarbrink", siteId: 9188, lat: 59.29527, lon: 18.09035, lines: ["17","18"] },
  { name: "Slussen", siteId: 9192, lat: 59.3196, lon: 18.07214, lines: ["13","14","17","18","19"] },
  { name: "Sockenplan", siteId: 9166, lat: 59.28362, lon: 18.07089, lines: ["19"] },
  { name: "Solna centrum", siteId: 9305, lat: 59.35952, lon: 17.99776, lines: ["11"] },
  { name: "Solna strand", siteId: 9326, lat: 59.35466, lon: 17.97321, lines: ["10"] },
  { name: "Stadion", siteId: 9205, lat: 59.34079, lon: 18.08183, lines: ["14"] },
  { name: "Stadshagen", siteId: 9307, lat: 59.33756, lon: 18.0159, lines: ["10","11"] },
  { name: "Stora mossen", siteId: 9111, lat: 59.33467, lon: 17.96535, lines: ["17","18","19"] },
  { name: "Stureby", siteId: 9164, lat: 59.27463, lon: 18.05565, lines: ["19"] },
  { name: "Sundbybergs centrum", siteId: 9325, lat: 59.36087, lon: 17.97149, lines: ["10"] },
  { name: "Svedmyra", siteId: 9165, lat: 59.27801, lon: 18.06795, lines: ["19"] },
  { name: "Sätra", siteId: 9288, lat: 59.285, lon: 17.9213, lines: ["13"] },
  { name: "T-Centralen", siteId: 9001, lat: 59.33184, lon: 18.06138, lines: ["10","11","13","14","17","18","19"] },
  { name: "Tallkrogen", siteId: 9184, lat: 59.27126, lon: 18.08555, lines: ["18"] },
  { name: "Tekniska högskolan", siteId: 9204, lat: 59.34654, lon: 18.06932, lines: ["14"] },
  { name: "Telefonplan", siteId: 9263, lat: 59.29825, lon: 17.99734, lines: ["14"] },
  { name: "Tensta", siteId: 9321, lat: 59.39413, lon: 17.90251, lines: ["10"] },
  { name: "Thorildsplan", siteId: 9114, lat: 59.3315, lon: 18.01586, lines: ["17","18","19"] },
  { name: "Universitetet", siteId: 9203, lat: 59.36532, lon: 18.0541, lines: ["14"] },
  { name: "Vårberg", siteId: 9286, lat: 59.27595, lon: 17.89018, lines: ["13"] },
  { name: "Vårby gård", siteId: 9285, lat: 59.26437, lon: 17.88468, lines: ["13"] },
  { name: "Vällingby", siteId: 9103, lat: 59.36324, lon: 17.87207, lines: ["17","18","19"] },
  { name: "Västertorp", siteId: 9261, lat: 59.29136, lon: 17.96671, lines: ["14"] },
  { name: "Västra skogen", siteId: 9306, lat: 59.34789, lon: 18.00315, lines: ["10","11"] },
  { name: "Zinkensdamm", siteId: 9296, lat: 59.31791, lon: 18.04962, lines: ["13","14"] },
  { name: "Åkeshov", siteId: 9108, lat: 59.34214, lon: 17.92345, lines: ["17","18","19"] },
  { name: "Ängbyplan", siteId: 9107, lat: 59.34195, lon: 17.90713, lines: ["17","18","19"] },
  { name: "Örnsberg", siteId: 9292, lat: 59.30543, lon: 17.98913, lines: ["13"] },
  { name: "Östermalmstorg", siteId: 9206, lat: 59.33497, lon: 18.07638, lines: ["13","14"] },
];

export const STATION_BY_ID = new Map(STATIONS.map((s) => [s.siteId, s]));

export const LINE_GROUP: Record<string, LineGroup> = {
  "10": "blue", "11": "blue",
  "13": "red", "14": "red",
  "17": "green", "18": "green", "19": "green",
};

export const GROUP_COLOR: Record<LineGroup, string> = {
  blue: "#0078BF",
  red: "#D71D24",
  green: "#179D4D",
};

// Brighter versions of the line colours for text and glows on the dark
// background ("neon" dark mode, as in Transit 6).
export const GROUP_NEON: Record<LineGroup, string> = {
  blue: "#3BA3FF",
  red: "#FF5252",
  green: "#33D17A",
};

// Line colours in Swedish, as SL and Stockholmers say them.
export const GROUP_LABEL: Record<LineGroup, string> = {
  blue: "Blå",
  red: "Röd",
  green: "Grön",
};

export const LINE_NAME: Record<LineGroup, string> = {
  blue: "Blå linjen",
  red: "Röda linjen",
  green: "Gröna linjen",
};

export const METRO_LINES = Object.keys(LINE_GROUP);

export function groupsFor(station: Station): LineGroup[] {
  const order: LineGroup[] = ["green", "red", "blue"];
  const present = new Set(station.lines.map((l) => LINE_GROUP[l]));
  return order.filter((g) => present.has(g));
}

// --- "Passes T-Centralen" logic (kept from the original app) ---
const ZONES: Record<string, string[]> = {
  red_north: ["Mörby centrum", "Danderyds sjukhus", "Bergshamra", "Universitetet", "Tekniska högskolan", "Stadion", "Ropsten", "Gärdet", "Karlaplan", "Östermalmstorg"],
  red_south: ["Gamla stan", "Slussen", "Mariatorget", "Zinkensdamm", "Hornstull", "Liljeholmen", "Midsommarkransen", "Telefonplan", "Hägerstensåsen", "Västertorp", "Fruängen", "Aspudden", "Örnsberg", "Axelsberg", "Mälarhöjden", "Bredäng", "Sätra", "Skärholmen", "Vårberg", "Vårby gård", "Masmo", "Fittja", "Alby", "Hallunda", "Norsborg"],
  green_west: ["Hässelby strand", "Hässelby gård", "Johannelund", "Vällingby", "Råcksta", "Blackeberg", "Islandstorget", "Ängbyplan", "Åkeshov", "Brommaplan", "Abrahamsberg", "Stora mossen", "Alvik", "Kristineberg", "Thorildsplan", "Fridhemsplan", "S:t Eriksplan", "Odenplan", "Rådmansgatan", "Hötorget"],
  green_south: ["Gamla stan", "Slussen", "Medborgarplatsen", "Skanstull", "Gullmarsplan", "Skärmarbrink", "Hammarbyhöjden", "Björkhagen", "Kärrtorp", "Bagarmossen", "Skarpnäck", "Blåsut", "Sandsborg", "Skogskyrkogården", "Tallkrogen", "Gubbängen", "Hökarängen", "Farsta", "Farsta strand", "Globen", "Enskede gård", "Sockenplan", "Svedmyra", "Stureby", "Bandhagen", "Högdalen", "Rågsved", "Hagsätra"],
  blue_north: ["Hjulsta", "Tensta", "Rinkeby", "Rissne", "Duvbo", "Sundbybergs centrum", "Solna strand", "Huvudsta", "Akalla", "Husby", "Kista", "Hallonbergen", "Näckrosen", "Solna centrum", "Västra skogen", "Stadshagen", "Fridhemsplan", "Rådhuset"],
  blue_south: ["Kungsträdgården"],
};

const PAIRS: [string, string][] = [
  ["red_north", "red_south"],
  ["green_west", "green_south"],
  ["blue_north", "blue_south"],
];

export function passesTC(current: string, destination: string): boolean {
  const cur = current.trim().toLowerCase();
  const dest = destination.trim().toLowerCase();
  if (cur === "t-centralen" || dest === "t-centralen") return false;
  const inZone = (zone: string, name: string) => ZONES[zone].some((z) => z.toLowerCase() === name);
  return PAIRS.some(([a, b]) => (inZone(a, cur) && inZone(b, dest)) || (inZone(b, cur) && inZone(a, dest)));
}
