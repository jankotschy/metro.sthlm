import { useState, useEffect, useRef } from 'react';
import { RefreshCw, AlertTriangle, MapPin, Clock, Search, Navigation } from 'lucide-react';

// --- CONFIGURATION ---
const API_BASE = "https://transport.integration.sl.se/v1";

// Stockholm Metro Colors
const LINE_COLORS: any = {
  "10": "bg-blue-600",
  "11": "bg-blue-600",
  "13": "bg-red-600",
  "14": "bg-red-600",
  "17": "bg-green-600",
  "18": "bg-green-600",
  "19": "bg-green-600",
};

// Strict list of Metro lines
const METRO_LINES = ['10', '11', '13', '14', '17', '18', '19'];

const DEFAULT_COLOR = "bg-gray-600";

const MOCK_STATION = {
  name: "T-Centralen (Demo)",
  distance: 0,
  departures: [
    { line: "19", dest: "Hagsätra", time: "1 min", direction: 1, transport: "METRO" },
    { line: "13", dest: "Ropsten", time: "3 min", direction: 2, transport: "METRO" },
    { line: "11", dest: "Akalla", time: "4 min", direction: 1, transport: "METRO" },
    { line: "14", dest: "Mörby Centrum", time: "10 min", direction: 2, transport: "METRO" },
  ]
};

// --- STATION ZONES FOR T-CENTRALEN LOGIC ---
// We classify stations as being "North", "South", or "West" relative to T-Centralen.
// If Current Station and Destination are in DIFFERENT zones, the train passes T-C.

const ZONES: any = {
  // RED LINE
  red_north: ["Mörby centrum", "Danderyds sjukhus", "Bergshamra", "Universitetet", "Tekniska högskolan", "Stadion", "Ropsten", "Gärdet", "Karlaplan", "Östermalmstorg"],
  red_south: ["Gamla stan", "Slussen", "Mariatorget", "Zinkensdamm", "Hornstull", "Liljeholmen", "Midsommarkransen", "Telefonplan", "Hägerstensåsen", "Västertorp", "Fruängen", "Aspudden", "Örnsberg", "Axelsberg", "Mälarhöjden", "Bredäng", "Sätra", "Skärholmen", "Vårberg", "Vårby gård", "Masmo", "Fittja", "Alby", "Hallunda", "Norsborg"],
  
  // GREEN LINE
  green_west: ["Hässelby strand", "Hässelby gård", "Johannelund", "Vällingby", "Råcksta", "Blackeberg", "Islandstorget", "Ängbyplan", "Åkeshov", "Brommaplan", "Abrahamsberg", "Stora mossen", "Alvik", "Kristineberg", "Thorildsplan", "Fridhemsplan", "S:t Eriksplan", "Odenplan", "Rådmansgatan", "Hötorget"],
  green_south: ["Gamla stan", "Slussen", "Medborgarplatsen", "Skanstull", "Gullmarsplan", "Skärmarbrink", "Hammarbyhöjden", "Björkhagen", "Kärrtorp", "Bagarmossen", "Skarpnäck", "Blåsut", "Sandsborg", "Skogskyrkogården", "Tallkrogen", "Gubbängen", "Hökarängen", "Farsta", "Farsta strand", "Globen", "Enskede gård", "Sockenplan", "Svedmyra", "Stureby", "Bandhagen", "Högdalen", "Rågsved", "Hagsätra"],

  // BLUE LINE
  blue_north: ["Hjulsta", "Tensta", "Rinkeby", "Rissne", "Duvbo", "Sundbybergs centrum", "Vreten", "Huvudsta", "Akalla", "Husby", "Kista", "Hallonbergen", "Näckrosen", "Solna centrum", "Västra skogen", "Stadshagen", "Rådhuset"],
  blue_south: ["Kungsträdgården"]
};

// Helper to check if we pass T-Centralen
const passesTC = (currentStation: string, destination: string) => {
  if (!currentStation || !destination) return false;
  
  // Normalize strings
  const cur = currentStation.trim();
  const dest = destination.trim();

  if (cur === "T-Centralen" || dest === "T-Centralen") return false; // Already there or ending there

  // Check Red Line
  if (ZONES.red_north.includes(cur) && ZONES.red_south.includes(dest)) return true;
  if (ZONES.red_south.includes(cur) && ZONES.red_north.includes(dest)) return true;

  // Check Green Line
  if (ZONES.green_west.includes(cur) && ZONES.green_south.includes(dest)) return true;
  if (ZONES.green_south.includes(cur) && ZONES.green_west.includes(dest)) return true;

  // Check Blue Line
  if (ZONES.blue_north.includes(cur) && ZONES.blue_south.includes(dest)) return true;
  if (ZONES.blue_south.includes(cur) && ZONES.blue_north.includes(dest)) return true;

  return false;
};


// --- HELPER: Distance Calculation ---
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  if (isNaN(lat1) || isNaN(lon1) || isNaN(lat2) || isNaN(lon2)) return 99999; 
  
  const R = 6371; 
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; 
  return d;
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
  
  const showTIcon = passesTC(currentStation, dep.dest);

  return (
    <div className="mb-4 relative overflow-hidden group">
      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gray-800 rounded-full"></div>
      
      <div className="flex items-center justify-between py-3 pl-4 pr-2 relative z-10">
        <div className="flex items-center space-x-4 min-w-0 flex-1">
          <div className={`h-10 w-10 flex items-center justify-center rounded-lg font-bold text-xl text-white shadow-lg shrink-0 ${bgColor}`}>
            {dep.line}
          </div>
          
          <div className="flex flex-col min-w-0 justify-center">
            <div className="flex items-center gap-2">
              <span className="text-xl font-medium text-gray-100 tracking-wide truncate">{dep.dest}</span>
              {/* Conditional T-Centralen Indicator */}
              {showTIcon && (
                <div className="h-4 w-4 bg-white rounded-full flex items-center justify-center shrink-0 animate-fade-in" title="Passes T-Centralen">
                  <span className="text-blue-700 font-bold text-[10px] leading-none mt-[1px]" style={{ fontFamily: 'sans-serif' }}>T</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className={`text-3xl font-bold tracking-tight pl-4 shrink-0 ${isNow ? 'text-green-400 animate-pulse' : 'text-white'}`}>
          {displayTime}
        </div>
      </div>

      <div className="h-1 w-full bg-gray-800 mt-1 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-1000 ease-out ${bgColor}`} 
          style={{ width: '100%' }}
        />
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
  
  const locationRef = useRef<any>(null);
  const hasFetchedRef = useRef(false);

  // 1. HIGH ACCURACY GPS WATCHER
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
        if (!locationRef.current) {
            setLoading(false);
            setIsDemo(true);
            setStation(MOCK_STATION);
            setError("GPS signal lost. Showing Demo.");
        }
      },
      { 
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0
      } 
    );

    return () => navigator.geolocation.clearWatch(watcherId);
  }, []);

  const fetchNearestStation = async (lat: number, lng: number) => {
    try {
      setLoading(true);
      setError(null);
      setStatusText("Scanning nearby stations...");
      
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

      for (let i = 0; i < candidatesToCheck.length; i += batchSize) {
        const batch = candidatesToCheck.slice(i, i + batchSize);
        setStatusText(`Checking sites ${i + 1}-${Math.min(i + batchSize, candidatesToCheck.length)}...`);

        const batchResults = await Promise.all(batch.map(async (candidate: any) => {
            try {
                const bust = new Date().getTime();
                const depRes = await fetch(`${API_BASE}/sites/${candidate.id}/departures?transport=METRO&forecast=60&_=${bust}`);
                
                if (!depRes.ok) return null;

                const depData = await depRes.json();
                const rawDeps = depData.departures || [];

                const validMetroDeps = rawDeps.filter((d: any) => {
                    const line = d.line.designation;
                    const mode = (d.line.transport_mode || "").toUpperCase();
                    return METRO_LINES.includes(line) && (mode === 'METRO' || mode === 'T-BANA' || mode === 'MET');
                });
                
                if (validMetroDeps.length > 0) {
                    const actualName = validMetroDeps[0].stop_area?.name || candidate.name;
                    const distKm = getDistanceFromLatLonInKm(lat, lng, candidate.lat, candidate.lon);
                    
                    return {
                        ...candidate,
                        name: actualName, 
                        distance: distKm,
                        departures: validMetroDeps
                    };
                } 
                return null;
            } catch (e) {
                return null;
            }
        }));
        
        const foundInBatch = batchResults.filter(s => s !== null);
        
        if (foundInBatch.length > 0) {
            // Sort batch findings by distance
            foundInBatch.sort((a: any, b: any) => a.distance - b.distance);
            bestStationFound = foundInBatch[0];
            break; 
        }
      }

      if (!bestStationFound) {
         throw new Error(`Checked ${candidatesToCheck.length} sites. No Metro departures found.`);
      }

      const processedDeps = bestStationFound.departures.map((d: any) => ({
        line: d.line.designation,
        dest: d.destination,
        time: d.display,
        direction: d.direction_code,
        transport: d.line.transport_mode
      }));

      setStation({
        name: bestStationFound.name,
        distance: bestStationFound.distance,
        departures: processedDeps
      });
      setIsDemo(false);
      setLastUpdated(new Date());

    } catch (err: any) {
      console.error(err);
      if (!station) {
          setIsDemo(true);
          setStation(MOCK_STATION);
          setError(err.message || "Could not find Metro. Showing Demo.");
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
      if (location) {
          fetchNearestStation(location.lat, location.lng);
      }
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-gray-700 pb-12">
      
      <header className="px-6 pt-12 pb-6 flex justify-between items-end bg-gradient-to-b from-gray-900 to-black sticky top-0 z-20 border-b border-gray-800">
        <div className="flex-1 min-w-0 mr-4">
          <div className="flex items-center space-x-2 text-gray-400 mb-1">
            <MapPin size={14} />
            <span className="text-xs font-bold tracking-widest uppercase">
              {station && !isNaN(station.distance)
                ? `${(station.distance * 1000).toFixed(0)}m away` 
                : "Nearest Metro"
              }
            </span>
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white truncate">
            {station ? station.name : statusText}
          </h1>
        </div>
        
        <button 
          onClick={handleRefresh} 
          disabled={loading}
          className="p-3 bg-gray-800 rounded-full hover:bg-gray-700 active:scale-95 transition-all shadow-lg border border-gray-700"
        >
          <RefreshCw size={20} className={`${loading ? 'animate-spin' : ''}`} />
        </button>
      </header>

      {error && (
        <div className="bg-yellow-900/50 border-l-4 border-yellow-500 p-4 m-4 rounded backdrop-blur-sm flex items-start space-x-3">
          <AlertTriangle className="text-yellow-500 shrink-0" size={20} />
          <div>
            <p className="text-sm font-semibold text-yellow-200">System Alert</p>
            <p className="text-xs text-yellow-100/70 mt-1">{error}</p>
          </div>
        </div>
      )}

      <main className="p-4">
        {loading && !station && (
           <div className="flex flex-col items-center justify-center h-64 space-y-4 text-gray-500">
             <Search className="animate-bounce text-blue-500" size={32} />
             <p className="animate-pulse">{statusText}</p>
           </div>
        )}

        {station && station.departures.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            <Clock size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg">No departures found soon.</p>
          </div>
        )}

        {station && station.departures.map((dep: any, idx: number) => (
          <DepartureRow key={idx} dep={dep} currentStation={station.name} />
        ))}
      </main>
      
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900/90 backdrop-blur-md border-t border-gray-800 p-4 pb-8 text-center text-xs text-gray-500">
        <p>Data provided by Trafiklab & SL Open Data</p>
        <p className="mt-1 opacity-50">
          {lastUpdated ? `Last updated: ${lastUpdated.toLocaleTimeString()}` : ''}
          {isDemo && " • DEMO DATA"}
        </p>
      </div>
      
    </div>
  );
}
