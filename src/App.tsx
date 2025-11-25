import { useState, useEffect, useRef, useMemo } from 'react';
import { RefreshCw, AlertTriangle, MapPin, Clock, Search, X, ChevronRight, Heart, ArrowLeft } from 'lucide-react';

// --- CONFIGURATION ---
const API_BASE = "https://transport.integration.sl.se/v1";

// Stockholm Metro Colors
const LINE_COLORS: any = {
  "10": "bg-[#0078BF]", // Blue Line
  "11": "bg-[#0078BF]",
  "13": "bg-[#D71D24]", // Red Line
  "14": "bg-[#D71D24]",
  "17": "bg-[#179D4D]", // Green Line
  "18": "bg-[#179D4D]",
  "19": "bg-[#179D4D]",
};

// Line Groupings for Filters
const LINE_GROUPS: any = {
  blue: ["10", "11"],
  red: ["13", "14"],
  green: ["17", "18", "19"]
};

// Strict list of Metro lines
const METRO_LINES = ['10', '11', '13', '14', '17', '18', '19'];

const DEFAULT_COLOR = "bg-gray-600";

const MOCK_STATION = {
  name: "T-Centralen (Demo)",
  distance: 0,
  departures: [
    { line: "19", dest: "Hagsätra", time: "1 min", direction: 1, transport: "METRO", isShort: false },
    { line: "13", dest: "Ropsten", time: "3 min", direction: 2, transport: "METRO", isShort: true },
    { line: "11", dest: "Akalla", time: "4 min", direction: 1, transport: "METRO", isShort: false },
    { line: "14", dest: "Mörby Centrum", time: "10 min", direction: 2, transport: "METRO", isShort: false },
  ]
};

// --- TRANSLATION DICTIONARY ---
const SWEDISH_TERMS: Record<string, string> = {
  "signalfel": "Signal failure",
  "vagnfel": "Train malfunction",
  "spårfel": "Track fault",
  "förseningar": "Delays",
  "inställda avgångar": "Cancelled departures",
  "olycka": "Accident",
  "sjukdomsfall": "Medical emergency",
  "polisingripande": "Police intervention",
  "tekniskt fel": "Technical fault",
  "kort tåg": "Short train",
  "banarbete": "Track work",
  "ersättningsbussar": "Replacement buses",
  "inställt": "Cancelled"
};

const translateAlert = (text: string) => {
  const lower = text.toLowerCase();
  for (const [key, value] of Object.entries(SWEDISH_TERMS)) {
    if (lower.includes(key)) return value;
  }
  return "Operational disruption"; // Fallback
};

// --- STATION DATABASE (For Offline Search) ---
const METRO_STATIONS_DB = [
  { name: "Abrahamsberg", lat: 59.336, lng: 17.953 },
  { name: "Akalla", lat: 59.415, lng: 17.912 },
  { name: "Alby", lat: 59.239, lng: 17.845 },
  { name: "Alvik", lat: 59.333, lng: 17.979 },
  { name: "Aspudden", lat: 59.306, lng: 18.001 },
  { name: "Axelsberg", lat: 59.304, lng: 17.976 },
  { name: "Bagarmossen", lat: 59.276, lng: 18.133 },
  { name: "Bandhagen", lat: 59.270, lng: 18.049 },
  { name: "Bergshamra", lat: 59.381, lng: 18.036 },
  { name: "Björkhagen", lat: 59.291, lng: 18.115 },
  { name: "Blackeberg", lat: 59.348, lng: 17.883 },
  { name: "Blåsut", lat: 59.291, lng: 18.091 },
  { name: "Bredäng", lat: 59.295, lng: 17.934 },
  { name: "Brommaplan", lat: 59.338, lng: 17.939 },
  { name: "Danderyds sjukhus", lat: 59.392, lng: 18.042 },
  { name: "Duvbo", lat: 59.366, lng: 17.964 },
  { name: "Enskede gård", lat: 59.289, lng: 18.070 },
  { name: "Farsta", lat: 59.243, lng: 18.093 },
  { name: "Farsta strand", lat: 59.236, lng: 18.101 },
  { name: "Fittja", lat: 59.247, lng: 17.860 },
  { name: "Fridhemsplan", lat: 59.332, lng: 18.030 },
  { name: "Fruängen", lat: 59.286, lng: 17.965 },
  { name: "Gamla stan", lat: 59.323, lng: 18.067 },
  { name: "Globen", lat: 59.293, lng: 18.078 },
  { name: "Gubbängen", lat: 59.263, lng: 18.083 },
  { name: "Gullmarsplan", lat: 59.299, lng: 18.080 },
  { name: "Gärdet", lat: 59.347, lng: 18.103 },
  { name: "Hagsätra", lat: 59.263, lng: 18.029 },
  { name: "Hallonbergen", lat: 59.370, lng: 17.970 },
  { name: "Hallunda", lat: 59.243, lng: 17.823 },
  { name: "Hammarbyhöjden", lat: 59.294, lng: 18.104 },
  { name: "Hjulsta", lat: 59.396, lng: 17.886 },
  { name: "Hornstull", lat: 59.315, lng: 18.034 },
  { name: "Husby", lat: 59.409, lng: 17.927 },
  { name: "Hägerstensåsen", lat: 59.294, lng: 17.980 },
  { name: "Hässelby gård", lat: 59.367, lng: 17.844 },
  { name: "Hässelby strand", lat: 59.361, lng: 17.833 },
  { name: "Högdalen", lat: 59.263, lng: 18.042 },
  { name: "Hökarängen", lat: 59.257, lng: 18.082 },
  { name: "Hötorget", lat: 59.335, lng: 18.063 },
  { name: "Islandstorget", lat: 59.343, lng: 17.894 },
  { name: "Johannelund", lat: 59.357, lng: 17.855 },
  { name: "Karlaplan", lat: 59.338, lng: 18.090 },
  { name: "Kista", lat: 59.403, lng: 17.944 },
  { name: "Kristineberg", lat: 59.332, lng: 18.003 },
  { name: "Kungsträdgården", lat: 59.330, lng: 18.073 },
  { name: "Kärrtorp", lat: 59.284, lng: 18.114 },
  { name: "Liljeholmen", lat: 59.311, lng: 18.022 },
  { name: "Mariatorget", lat: 59.317, lng: 18.063 },
  { name: "Masmo", lat: 59.249, lng: 17.879 },
  { name: "Medborgarplatsen", lat: 59.314, lng: 18.072 },
  { name: "Midsommarkransen", lat: 59.302, lng: 18.012 },
  { name: "Mälarhöjden", lat: 59.301, lng: 17.956 },
  { name: "Mörby centrum", lat: 59.398, lng: 18.036 },
  { name: "Norsborg", lat: 59.244, lng: 17.813 },
  { name: "Näckrosen", lat: 59.366, lng: 17.983 },
  { name: "Odenplan", lat: 59.343, lng: 18.049 },
  { name: "Rinkeby", lat: 59.387, lng: 17.929 },
  { name: "Rissne", lat: 59.375, lng: 17.939 },
  { name: "Ropsten", lat: 59.357, lng: 18.102 },
  { name: "Råcksta", lat: 59.354, lng: 17.880 },
  { name: "Rådhuset", lat: 59.329, lng: 18.042 },
  { name: "Rådmansgatan", lat: 59.340, lng: 18.059 },
  { name: "Rågsved", lat: 59.256, lng: 18.029 },
  { name: "S:t Eriksplan", lat: 59.339, lng: 18.037 },
  { name: "Sandsborg", lat: 59.284, lng: 18.092 },
  { name: "Skanstull", lat: 59.307, lng: 18.076 },
  { name: "Skarpnäck", lat: 59.266, lng: 18.133 },
  { name: "Skogskyrkogården", lat: 59.279, lng: 18.090 },
  { name: "Skärmarbrink", lat: 59.294, lng: 18.090 },
  { name: "Skärholmen", lat: 59.276, lng: 17.907 },
  { name: "Slussen", lat: 59.319, lng: 18.072 },
  { name: "Sockenplan", lat: 59.283, lng: 18.070 },
  { name: "Solna centrum", lat: 59.359, lng: 17.998 },
  { name: "Stadshagen", lat: 59.337, lng: 18.016 },
  { name: "Stadion", lat: 59.343, lng: 18.081 },
  { name: "Stora mossen", lat: 59.334, lng: 17.960 },
  { name: "Stureby", lat: 59.274, lng: 18.052 },
  { name: "Sundbybergs centrum", lat: 59.361, lng: 17.973 },
  { name: "Svedmyra", lat: 59.277, lng: 18.066 },
  { name: "Sätra", lat: 59.285, lng: 17.921 },
  { name: "T-Centralen", lat: 59.332, lng: 18.064 },
  { name: "Tallkrogen", lat: 59.270, lng: 18.084 },
  { name: "Tekniska högskolan", lat: 59.345, lng: 18.071 },
  { name: "Telefonplan", lat: 59.298, lng: 17.997 },
  { name: "Tensta", lat: 59.394, lng: 17.902 },
  { name: "Thorildsplan", lat: 59.331, lng: 18.015 },
  { name: "Universitetet", lat: 59.365, lng: 18.054 },
  { name: "Vällingby", lat: 59.363, lng: 17.872 },
  { name: "Vårberg", lat: 59.275, lng: 17.890 },
  { name: "Vårby gård", lat: 59.265, lng: 17.885 },
  { name: "Västertorp", lat: 59.291, lng: 17.966 },
  { name: "Västra skogen", lat: 59.347, lng: 18.003 },
  { name: "Vreten", lat: 59.358, lng: 17.986 }, 
  { name: "Zinkensdamm", lat: 59.317, lng: 18.050 },
  { name: "Åkeshov", lat: 59.342, lng: 17.926 },
  { name: "Ängbyplan", lat: 59.341, lng: 17.909 },
  { name: "Örnsberg", lat: 59.306, lng: 17.988 },
  { name: "Östermalmstorg", lat: 59.336, lng: 18.079 }
];

// --- STATION ZONES ---
const ZONES: any = {
  red_north: ["Mörby centrum", "Danderyds sjukhus", "Bergshamra", "Universitetet", "Tekniska högskolan", "Stadion", "Ropsten", "Gärdet", "Karlaplan", "Östermalmstorg"],
  red_south: ["Gamla stan", "Slussen", "Mariatorget", "Zinkensdamm", "Hornstull", "Liljeholmen", "Midsommarkransen", "Telefonplan", "Hägerstensåsen", "Västertorp", "Fruängen", "Aspudden", "Örnsberg", "Axelsberg", "Mälarhöjden", "Bredäng", "Sätra", "Skärholmen", "Vårberg", "Vårby gård", "Masmo", "Fittja", "Alby", "Hallunda", "Norsborg"],
  green_west: ["Hässelby strand", "Hässelby gård", "Johannelund", "Vällingby", "Råcksta", "Blackeberg", "Islandstorget", "Ängbyplan", "Åkeshov", "Brommaplan", "Abrahamsberg", "Stora mossen", "Alvik", "Kristineberg", "Thorildsplan", "Fridhemsplan", "S:t Eriksplan", "Odenplan", "Rådmansgatan", "Hötorget"],
  green_south: ["Gamla stan", "Slussen", "Medborgarplatsen", "Skanstull", "Gullmarsplan", "Skärmarbrink", "Hammarbyhöjden", "Björkhagen", "Kärrtorp", "Bagarmossen", "Skarpnäck", "Blåsut", "Sandsborg", "Skogskyrkogården", "Tallkrogen", "Gubbängen", "Hökarängen", "Farsta", "Farsta strand", "Globen", "Enskede gård", "Sockenplan", "Svedmyra", "Stureby", "Bandhagen", "Högdalen", "Rågsved", "Hagsätra"],
  blue_north: ["Hjulsta", "Tensta", "Rinkeby", "Rissne", "Duvbo", "Sundbybergs centrum", "Vreten", "Solna strand", "Huvudsta", "Akalla", "Husby", "Kista", "Hallonbergen", "Näckrosen", "Solna centrum", "Västra skogen", "Stadshagen", "Rådhuset"],
  blue_south: ["Kungsträdgården"]
};

const passesTC = (currentStation: string, destination: string) => {
  if (!currentStation || !destination) return false;
  const cur = currentStation.trim();
  const dest = destination.trim();
  if (cur === "T-Centralen" || dest === "T-Centralen") return false;
  if (ZONES.red_north.includes(cur) && ZONES.red_south.includes(dest)) return true;
  if (ZONES.red_south.includes(cur) && ZONES.red_north.includes(dest)) return true;
  if (ZONES.green_west.includes(cur) && ZONES.green_south.includes(dest)) return true;
  if (ZONES.green_south.includes(cur) && ZONES.green_west.includes(dest)) return true;
  if (ZONES.blue_north.includes(cur) && ZONES.blue_south.includes(dest)) return true;
  if (ZONES.blue_south.includes(cur) && ZONES.blue_north.includes(dest)) return true;
  return false;
};

function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  if (isNaN(lat1) || isNaN(lon1) || isNaN(lat2) || isNaN(lon2)) return 99999; 
  const R = 6371; 
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; 
}

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}

// --- COMPONENTS ---

const DepartureRow = ({ dep, currentStation }: { dep: any, currentStation: string }) => {
  const bgColor = LINE_COLORS[dep.line] || DEFAULT_COLOR;
  const minutes = parseInt(dep.time) || 0;
  const isNow = dep.time.toLowerCase().includes("now") || minutes === 0;
  const displayTime = isNow ? "Now" : `${minutes} min`;
  
  const isFavorite = ["Ropsten", "Gärdet"].includes(dep.dest);
  const showTIcon = !isFavorite && passesTC(currentStation, dep.dest);

  return (
    <div className="mb-4 relative overflow-hidden group">
      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#222] rounded-l-full"></div>
      
      <div className="flex items-center justify-between py-3 pl-5 pr-2 relative z-10">
        <div className="flex items-center space-x-4 min-w-0 flex-1">
          <div className={`h-11 w-11 flex items-center justify-center rounded-lg font-bold text-2xl text-white shadow-sm shrink-0 ${bgColor} font-inter`}>
            {dep.line}
          </div>
          
          <div className="flex flex-col min-w-0 justify-center">
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold text-white tracking-tight truncate font-inter">{dep.dest}</span>
              {/* Conditional Indicators */}
              {isFavorite ? (
                 <div className="h-4 w-4 bg-white rounded-full flex items-center justify-center shrink-0 shadow-sm animate-fade-in" title="Favorite Station">
                    <Heart size={10} className="text-red-600 fill-current" />
                 </div>
              ) : showTIcon ? (
                <div className="h-4 w-4 bg-white rounded-full flex items-center justify-center shrink-0 shadow-sm animate-fade-in" title="Passes T-Centralen">
                  <span className="text-[#0078BF] font-bold text-[10px] leading-none mt-[1px] font-inter">T</span>
                </div>
              ) : null}
            </div>
            {dep.isShort && (
               <span className="text-[#fde502] text-xs font-bold uppercase tracking-wide mt-0.5 font-inter">
                 Kort tåg
               </span>
            )}
          </div>
        </div>

        <div className={`text-3xl font-bold tracking-tight pl-4 shrink-0 font-inter ${isNow ? 'text-[#179D4D]' : 'text-white'}`}>
          {displayTime}
        </div>
      </div>

      <div className="h-1 w-full bg-[#222] mt-1 rounded-full overflow-hidden">
        <div className={`h-full transition-all duration-1000 ease-out ${bgColor}`} style={{ width: '100%' }} />
      </div>
    </div>
  );
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [statusText, setStatusText] = useState("Locating...");
  const [error, setError] = useState<string | null>(null);
  const [location, setLocation] = useState<any>(null);
  const [station, setStation] = useState<any>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [deviations, setDeviations] = useState<any[]>([]);
  
  const [selectedFilter, setSelectedFilter] = useState<'red' | 'green' | 'blue' | null>(null);
  
  const locationRef = useRef<any>(null);
  const hasFetchedRef = useRef(false);

  // --- SEARCH LOGIC ---
  const filteredStations = useMemo(() => {
    if (!searchQuery) return [];
    const normalizedQuery = searchQuery.toLowerCase().replace(/[åä]/g, 'a').replace(/ö/g, 'o');
    return METRO_STATIONS_DB.filter(s => {
      const normalizedName = s.name.toLowerCase().replace(/[åä]/g, 'a').replace(/ö/g, 'o');
      return normalizedName.includes(normalizedQuery);
    }).slice(0, 10); // Limit results
  }, [searchQuery]);

  const handleSelectStation = (selectedStation: any) => {
    setIsSearchOpen(false);
    setSearchQuery("");
    setLoading(true);
    setStatusText(`Checking ${selectedStation.name}...`);
    
    // Manually override location/station logic
    setLocation({ lat: selectedStation.lat, lng: selectedStation.lng, accuracy: 0 });
    locationRef.current = { lat: selectedStation.lat, lng: selectedStation.lng };
    fetchNearestStation(selectedStation.lat, selectedStation.lng);
  };

  // --- GPS LOGIC ---
  useEffect(() => {
    setLoading(true);
    setStatusText("Initializing GPS...");
    
    if (!navigator.geolocation) {
      setError("Geolocation is not supported");
      setLoading(false);
      return;
    }

    const watcherId = navigator.geolocation.watchPosition(
      (position) => {
        // Only update if user hasn't manually searched
        if (station && station.isManual) return;

        const newLoc = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        };
        
        setLocation(newLoc);
        locationRef.current = newLoc;

        if (!hasFetchedRef.current) {
            fetchNearestStation(newLoc.lat, newLoc.lng);
            hasFetchedRef.current = true;
        }
      },
      (err) => {
        console.warn(err);
        if (!locationRef.current && !station) {
            setLoading(false);
            setIsDemo(true);
            setStation(MOCK_STATION);
            setError("GPS signal lost. Showing Demo.");
        }
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 } 
    );

    return () => navigator.geolocation.clearWatch(watcherId);
  }, [station]);

  const fetchNearestStation = async (lat: number, lng: number) => {
    try {
      setLoading(true);
      setError(null);
      
      const url = `${API_BASE}/sites?lat=${lat}&lon=${lng}&maxResults=100&radius=10000`;
      
      const siteRes = await fetch(url);
      if (!siteRes.ok) throw new Error("API Connection Failed");
      
      let siteData = await siteRes.json();
      
      if (!siteData || siteData.length === 0) {
        throw new Error("No stations found nearby");
      }

      // PRE-SORT BY DISTANCE
      siteData = siteData.map((site: any) => {
          const sLat = parseFloat(site.lat || site.latitude);
          const sLon = parseFloat(site.lon || site.longitude);
          return {
            ...site,
            lat: sLat, 
            lon: sLon, 
            distance: getDistanceFromLatLonInKm(lat, lng, sLat, sLon)
          };
      }).sort((a: any, b: any) => a.distance - b.distance);

      const candidatesToCheck = siteData; 
      const batchSize = 20; 
      let bestStationFound = null;
      let collectedDeviations: any[] = [];

      for (let i = 0; i < candidatesToCheck.length; i += batchSize) {
        const batch = candidatesToCheck.slice(i, i + batchSize);
        
        const batchResults = await Promise.all(batch.map(async (candidate: any) => {
            try {
                const bust = new Date().getTime();
                const depRes = await fetch(`${API_BASE}/sites/${candidate.id}/departures?transport=METRO&forecast=60&_=${bust}`);
                if (!depRes.ok) return null;

                const depData = await depRes.json();
                const rawDeps = depData.departures || [];

                // Extract Deviations from ALL departures in this call to be thorough
                rawDeps.forEach((d: any) => {
                    if (d.deviations) {
                        collectedDeviations.push(...d.deviations);
                    }
                });

                const validMetroDeps = rawDeps.filter((d: any) => {
                    const line = d.line.designation;
                    const mode = (d.line.transport_mode || "").toUpperCase();
                    return METRO_LINES.includes(line) && (mode === 'METRO' || mode === 'T-BANA' || mode === 'MET');
                });
                
                if (validMetroDeps.length > 0) {
                    const actualName = validMetroDeps[0].stop_area?.name || candidate.name;
                    const distKm = getDistanceFromLatLonInKm(lat, lng, candidate.lat, candidate.lon);
                    
                    // Short Train Logic: Check deviations
                    const processedDeps = validMetroDeps.map((d: any) => {
                       // Check deviations for "Kort tåg"
                       const hasShortDev = d.deviations?.some((dev: any) => dev.message && dev.message.toLowerCase().includes("kort tåg"));
                       // Or check properties if available
                       return { ...d, isShort: hasShortDev };
                    });

                    return {
                        ...candidate,
                        name: actualName, 
                        distance: distKm,
                        departures: processedDeps
                    };
                } 
                return null;
            } catch (e) {
                return null;
            }
        }));
        
        const foundInBatch = batchResults.filter(s => s !== null);
        if (foundInBatch.length > 0) {
            foundInBatch.sort((a: any, b: any) => a.distance - b.distance);
            bestStationFound = foundInBatch[0];
            break; 
        }
      }

      if (!bestStationFound) throw new Error("No Metro found.");

      const processedDeps = bestStationFound.departures.map((d: any) => ({
        line: d.line.designation,
        dest: d.destination,
        time: d.display,
        direction: d.direction_code,
        transport: d.line.transport_mode,
        isShort: d.isShort
      }));

      // De-duplicate deviations based on message
      const uniqueDeviations = Array.from(new Set(collectedDeviations.map(d => d.message)))
        .map(msg => {
          return collectedDeviations.find(d => d.message === msg);
        })
        .filter(d => d && !d.message.toLowerCase().includes("kort tåg")); // Don't show short train as global alert

      setDeviations(uniqueDeviations);

      setStation({
        name: bestStationFound.name,
        distance: bestStationFound.distance,
        departures: processedDeps,
        isManual: station?.isManual // preserve manual flag
      });
      setIsDemo(false);
      setLastUpdated(new Date());

    } catch (err: any) {
      console.error(err);
      if (!station) {
          setIsDemo(true);
          setStation(MOCK_STATION);
          setError("Could not find Metro.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if(locationRef.current) {
         fetchNearestStation(locationRef.current.lat, locationRef.current.lng);
      }
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
      if (location) fetchNearestStation(location.lat, location.lng);
  };

  // FILTERED DEPARTURES
  const filteredDepartures = station ? station.departures.filter((d: any) => {
    if (!selectedFilter) return true;
    return LINE_GROUPS[selectedFilter].includes(d.line);
  }) : [];

  return (
    <div className="min-h-screen bg-black text-white font-inter selection:bg-gray-700 pb-32">
      
      {/* HEADER */}
      <header className="px-5 pt-14 pb-4 flex justify-between items-end bg-gradient-to-b from-[#111] to-black sticky top-0 z-30 border-b border-[#222]">
        <div className="flex-1 min-w-0 mr-4">
          <div className="flex items-center space-x-2 text-[#888] mb-1">
            <MapPin size={13} />
            <span className="text-[11px] font-bold tracking-widest uppercase">
              {station && !isNaN(station.distance)
                ? `${(station.distance * 1000).toFixed(0)}m away` 
                : "Nearest Metro"
              }
            </span>
          </div>
          <h1 className="text-[28px] font-extrabold tracking-tight text-white truncate leading-tight">
            {station ? station.name : statusText}
          </h1>
        </div>
        
        <div className="flex space-x-3 items-center">
           {/* SERVICE ALERT BUTTON */}
           {deviations.length > 0 && (
             <button 
               onClick={() => setIsAlertOpen(true)}
               className="p-3 bg-[#222] rounded-full hover:bg-[#333] active:scale-95 transition-all border border-[#333] relative"
             >
               <AlertTriangle size={20} className="text-[#fde502]" />
               <span className="absolute top-0 right-0 -mt-1 -mr-1 h-3 w-3 bg-red-500 rounded-full border border-black"></span>
             </button>
           )}

           <button 
            onClick={() => setIsSearchOpen(true)} 
            className="p-3 bg-[#222] rounded-full hover:bg-[#333] active:scale-95 transition-all border border-[#333]"
          >
            <Search size={20} className="text-white" />
          </button>
          <button 
            onClick={handleRefresh} 
            disabled={loading}
            className="p-3 bg-[#222] rounded-full hover:bg-[#333] active:scale-95 transition-all border border-[#333]"
          >
            <RefreshCw size={20} className={`text-white ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* ERROR BANNER */}
      {error && (
        <div className="bg-yellow-900/30 border-l-4 border-yellow-500 p-4 m-4 rounded-r backdrop-blur-sm flex items-start space-x-3">
          <AlertTriangle className="text-yellow-500 shrink-0" size={20} />
          <div>
            <p className="text-sm font-bold text-yellow-200">System Alert</p>
            <p className="text-xs text-yellow-100/70 mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* FLOATING FILTER BUTTONS FOR T-CENTRALEN */}
      {station && station.name === "T-Centralen" && (
        <div className="fixed bottom-20 left-0 right-0 z-40 flex justify-center pointer-events-none px-4">
          <div className="flex w-full max-w-sm space-x-3 pointer-events-auto">
            <button 
              onClick={() => setSelectedFilter(selectedFilter === 'blue' ? null : 'blue')}
              className={`flex-1 h-12 rounded-xl font-bold text-lg transition-all border-2 flex items-center justify-center shadow-lg
                ${selectedFilter === 'blue' 
                  ? 'bg-[#0078BF] border-[#0078BF] text-white' 
                  : 'bg-black border-[#0078BF] text-[#0078BF] hover:bg-[#0078BF]/20'
                }
              `}
            >
              Blue
            </button>
            <button 
              onClick={() => setSelectedFilter(selectedFilter === 'red' ? null : 'red')}
              className={`flex-1 h-12 rounded-xl font-bold text-lg transition-all border-2 flex items-center justify-center shadow-lg
                ${selectedFilter === 'red' 
                  ? 'bg-[#D71D24] border-[#D71D24] text-white' 
                  : 'bg-black border-[#D71D24] text-[#D71D24] hover:bg-[#D71D24]/20'
                }
              `}
            >
              Red
            </button>
            <button 
              onClick={() => setSelectedFilter(selectedFilter === 'green' ? null : 'green')}
              className={`flex-1 h-12 rounded-xl font-bold text-lg transition-all border-2 flex items-center justify-center shadow-lg
                ${selectedFilter === 'green' 
                  ? 'bg-[#179D4D] border-[#179D4D] text-white' 
                  : 'bg-black border-[#179D4D] text-[#179D4D] hover:bg-[#179D4D]/20'
                }
              `}
            >
              Green
            </button>
          </div>
        </div>
      )}

      {/* MAIN LIST */}
      <main className="p-4">
        {loading && !station && (
           <div className="flex flex-col items-center justify-center h-64 space-y-4 text-gray-500">
             <RefreshCw className="animate-spin text-[#0078BF]" size={32} />
             <p className="animate-pulse font-medium text-sm">Searching for Metro...</p>
           </div>
        )}

        {station && filteredDepartures.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            <Clock size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">No departures found soon.</p>
          </div>
        )}

        {station && filteredDepartures.map((dep: any, idx: number) => (
          <DepartureRow key={idx} dep={dep} currentStation={station.name} />
        ))}
      </main>
      
      {/* FOOTER */}
      <div className="fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur-md border-t border-[#222] p-4 pb-8 text-center z-30">
        <p className="text-[10px] font-medium text-gray-600 tracking-wide">
          DATA: TRAFIKLAB & SL
          {lastUpdated && <span className="opacity-50 ml-2">UPDATED {lastUpdated.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>}
          {isDemo && <span className="text-yellow-600 ml-2">DEMO</span>}
        </p>
      </div>

      {/* SEARCH MODAL */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col animate-in fade-in duration-200">
           <div className="p-5 border-b border-[#333] flex items-center gap-3">
              <Search className="text-gray-500" size={20} />
              <input 
                autoFocus
                type="text" 
                placeholder="Search station..." 
                className="bg-transparent text-white text-xl font-bold placeholder-gray-600 outline-none flex-1"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button onClick={() => setIsSearchOpen(false)} className="p-2 bg-[#222] rounded-full">
                <X className="text-white" size={20} />
              </button>
           </div>
           
           <div className="flex-1 overflow-y-auto p-4">
              {searchQuery.length > 0 && filteredStations.length === 0 && (
                 <p className="text-gray-500 text-center mt-10">No stations found.</p>
              )}
              {filteredStations.map((s) => (
                <button 
                  key={s.name}
                  onClick={() => handleSelectStation(s)}
                  className="w-full text-left py-4 px-2 border-b border-[#222] flex justify-between items-center group active:bg-[#111]"
                >
                  <span className="text-lg font-bold text-gray-200 group-hover:text-white">{s.name}</span>
                  <ChevronRight className="text-gray-600 group-hover:text-white" size={20} />
                </button>
              ))}
              {searchQuery.length === 0 && (
                 <div className="text-center mt-20 opacity-30">
                    <Search size={48} className="mx-auto mb-4" />
                    <p>Type to find a station</p>
                 </div>
              )}
           </div>
        </div>
      )}

      {/* ALERT MODAL */}
      {isAlertOpen && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col animate-in slide-in-from-bottom duration-200">
           <div className="p-5 border-b border-[#222] flex items-center gap-4 bg-black sticky top-0">
              <button onClick={() => setIsAlertOpen(false)} className="p-2 bg-[#222] rounded-full hover:bg-[#333]">
                <ArrowLeft className="text-white" size={24} />
              </button>
              <h2 className="text-xl font-bold text-white">Traffic Alerts</h2>
           </div>
           
           <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {deviations.map((dev, idx) => (
                <div key={idx} className="p-4 bg-[#111] rounded-xl border border-[#222]">
                   <div className="flex items-start gap-3 mb-2">
                      <AlertTriangle className="text-[#fde502] shrink-0 mt-1" size={20} />
                      <div>
                        <h3 className="text-lg font-bold text-white leading-tight mb-1">{dev.header || "Traffic Notice"}</h3>
                        <p className="text-gray-300 text-sm mb-3">{dev.message}</p>
                        <p className="text-gray-500 text-xs italic border-t border-[#333] pt-2">
                          {translateAlert(dev.message)}
                        </p>
                      </div>
                   </div>
                </div>
              ))}
           </div>
        </div>
      )}
      
    </div>
  );
}
