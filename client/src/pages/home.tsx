import { useEffect, useState } from "react";
import { BusArrival, fetchBusArrivals, STOPS, Stop } from "@/lib/mock-tfl";
import { StopCard } from "@/components/stop-card";
import { RefreshCw, BusFront } from "lucide-react";

export default function Home() {
  const [arrivals, setArrivals] = useState<BusArrival[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchBusArrivals();
      
      // Sort by arrival time soonest first (globally, for safety, though we regroup later)
      const sorted = data.sort((a, b) => {
        return new Date(a.expectedArrival).getTime() - new Date(b.expectedArrival).getTime();
      });
      
      setArrivals(sorted);
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // Auto refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const getStopById = (id: string): Stop | undefined => {
    return STOPS.find(s => s.id === id);
  };

  // Group arrivals by stop
  const arrivalsByStop = arrivals.reduce((acc, arrival) => {
    if (!acc[arrival.stopId]) {
      acc[arrival.stopId] = [];
    }
    acc[arrival.stopId].push(arrival);
    return acc;
  }, {} as Record<string, BusArrival[]>);

  // Filter STOPS to only those that have arrivals, preserving order from config
  const stopsWithArrivals = STOPS.filter(stop => arrivalsByStop[stop.id]?.length > 0);

  return (
    <div className="min-h-screen bg-background pb-12">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <BusFront className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none">Next Bus</h1>
              <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mt-0.5">Live Departures</p>
            </div>
          </div>
          <button 
            onClick={() => loadData()}
            disabled={loading}
            className="rounded-full p-2 text-muted-foreground hover:bg-muted active:scale-95 transition-all disabled:opacity-50"
            aria-label="Refresh"
            data-testid="button-refresh"
          >
            <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-md px-4 py-6 space-y-4">
        
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-semibold text-muted-foreground">Nearby Stops</h2>
          <span className="text-xs text-muted-foreground/60">
            Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {loading && arrivals.length === 0 ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-40 animate-pulse rounded-xl bg-muted/50" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {stopsWithArrivals.map((stop) => {
              const stopArrivals = arrivalsByStop[stop.id];
              // Note: Duplicate stop IDs in config (e.g. same physical stop with different walk times)
              // need unique keys. We'll combine ID + WalkTime for the key to be safe, or index.
              // Since STOPS array might contain duplicate IDs, we should iterate STOPS directly.
              
              return (
                <StopCard 
                  key={`${stop.id}-${stop.walkTimeMinutes}`} 
                  stop={stop} 
                  arrivals={stopArrivals} 
                />
              );
            })}
            
            {arrivals.length === 0 && !loading && (
              <div className="py-12 text-center text-muted-foreground">
                <p>No buses found nearby.</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
