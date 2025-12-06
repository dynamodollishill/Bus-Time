import { useEffect, useState } from "react";
import { BusArrival, fetchBusArrivals, STOPS, Stop, getStatusColor } from "@/lib/mock-tfl";
import { BusCard } from "@/components/bus-card";
import { RefreshCw, BusFront } from "lucide-react";
import { differenceInMinutes, parseISO } from "date-fns";

export default function Home() {
  const [arrivals, setArrivals] = useState<BusArrival[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchBusArrivals();
      
      // Sort by arrival time soonest first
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
          <h2 className="text-sm font-semibold text-muted-foreground">Nearby Departures</h2>
          <span className="text-xs text-muted-foreground/60">
            Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {loading && arrivals.length === 0 ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-28 animate-pulse rounded-xl bg-muted/50" />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {arrivals.map((arrival) => {
              const stop = getStopById(arrival.stopId);
              if (!stop) return null;
              
              return (
                <BusCard 
                  key={arrival.id} 
                  arrival={arrival} 
                  stop={stop} 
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
