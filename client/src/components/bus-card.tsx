import { BusArrival, Stop, getStatusColor } from "@/lib/mock-tfl";
import { differenceInMinutes, parseISO } from "date-fns";
import { Clock, MapPin, PersonStanding } from "lucide-react";
import { cn } from "@/lib/utils";

interface BusCardProps {
  arrival: BusArrival;
  stop: Stop;
}

export function BusCard({ arrival, stop }: BusCardProps) {
  const now = new Date();
  const arrivalTime = parseISO(arrival.expectedArrival);
  const minutesUntil = Math.max(0, differenceInMinutes(arrivalTime, now));
  const status = getStatusColor(minutesUntil, stop.walkTimeMinutes);

  const statusStyles = {
    safe: "bg-status-safe/10 border-status-safe/20 text-status-safe",
    warning: "bg-status-warning/10 border-status-warning/20 text-status-warning",
    impossible: "bg-status-impossible/10 border-status-impossible/20 text-status-impossible",
  };
  
  const statusIndicatorStyles = {
    safe: "bg-status-safe",
    warning: "bg-status-warning",
    impossible: "bg-status-impossible",
  };

  const statusText = {
    safe: "Go now",
    warning: "Hurry",
    impossible: "Missed",
  };

  return (
    <div 
      className={cn(
        "group relative overflow-hidden rounded-xl border bg-card p-4 shadow-sm transition-all hover:shadow-md",
        "animate-in fade-in slide-in-from-bottom-2 duration-500"
      )}
      data-testid={`bus-card-${arrival.id}`}
    >
      <div className="flex items-start justify-between gap-4">
        {/* Left: Bus Line & Destination */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-12 shrink-0 items-center justify-center rounded bg-primary text-xl font-bold text-primary-foreground shadow-sm">
              {arrival.lineName}
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-lg font-semibold leading-tight text-foreground">
                {arrival.destinationName}
              </h3>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span className="truncate">{stop.name} <span className="opacity-75">({stop.indicator})</span></span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Time & Status */}
        <div className="flex flex-col items-end shrink-0">
          <div className="text-2xl font-bold tabular-nums tracking-tight">
            {minutesUntil}<span className="text-sm font-medium text-muted-foreground ml-0.5">min</span>
          </div>
          <div className={cn(
            "mt-1 flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium border",
            statusStyles[status]
          )}>
            <div className={cn("h-1.5 w-1.5 rounded-full animate-pulse", statusIndicatorStyles[status])} />
            {statusText[status]}
          </div>
        </div>
      </div>

      {/* Footer: Walk Time Context */}
      <div className="mt-3 flex items-center gap-2 border-t pt-2 text-xs text-muted-foreground">
        <PersonStanding className="h-3.5 w-3.5" />
        <span>
          {stop.walkTimeMinutes} min walk to stop
        </span>
        <span className="text-muted-foreground/40">•</span>
        <span className={cn(
          "font-medium",
          status === 'impossible' ? "text-status-impossible" : 
          status === 'warning' ? "text-status-warning" : "text-status-safe"
        )}>
          {status === 'impossible' 
            ? "Too late" 
            : status === 'warning' 
              ? "Leave immediately" 
              : "On time"}
        </span>
      </div>
    </div>
  );
}
