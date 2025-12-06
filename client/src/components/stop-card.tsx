import { BusArrival, Stop, getStatusColor } from "@/lib/mock-tfl";
import { differenceInMinutes, parseISO } from "date-fns";
import { MapPin, PersonStanding } from "lucide-react";
import { cn } from "@/lib/utils";

interface BusRowProps {
  arrival: BusArrival;
  walkTimeMinutes: number;
}

export function BusRow({ arrival, walkTimeMinutes }: BusRowProps) {
  // Use TFL's timeToStation (seconds) directly for more accurate countdowns
  // timeToStation is seconds until arrival
  const minutesUntil = Math.floor(arrival.timeToStation / 60);
  const status = getStatusColor(minutesUntil, walkTimeMinutes);

  const statusStyles = {
    safe: "text-status-safe",
    warning: "text-status-warning",
    impossible: "text-status-impossible",
  };

  const statusIndicatorStyles = {
    safe: "bg-status-safe",
    warning: "bg-status-warning",
    impossible: "bg-status-impossible",
  };

  return (
    <div 
      className="flex items-center justify-between py-2 first:pt-0 last:pb-0"
      data-testid={`bus-row-${arrival.id}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex h-6 w-9 shrink-0 items-center justify-center rounded bg-primary text-sm font-bold text-primary-foreground shadow-sm">
          {arrival.lineName}
        </div>
        <div className="min-w-0 truncate">
          <div className="text-sm font-medium text-foreground truncate">{arrival.destinationName}</div>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0 pl-2">
        <div className="text-right">
          <div className="text-sm font-bold tabular-nums leading-none">
            {minutesUntil < 1 ? (
              "Due"
            ) : (
              <>{minutesUntil}<span className="text-[10px] font-medium text-muted-foreground ml-0.5">min</span></>
            )}
          </div>
        </div>
        
        {/* Compact Status Dot */}
        <div 
          className={cn(
            "h-2.5 w-2.5 rounded-full shrink-0",
            statusIndicatorStyles[status]
          )}
          title={status === 'impossible' ? 'Missed' : status === 'warning' ? 'Hurry' : 'Go'}
        />
      </div>
    </div>
  );
}

interface StopCardProps {
  stop: Stop;
  arrivals: BusArrival[];
}

export function StopCard({ stop, arrivals }: StopCardProps) {
  return (
    <div 
      className="rounded-lg border bg-card shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500"
      data-testid={`stop-card-${stop.id}`}
    >
      {/* Header */}
      <div className="bg-muted/30 border-b px-3 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="min-w-0">
            <h3 className="font-semibold text-sm text-foreground truncate leading-tight">
              {stop.name} <span className="text-muted-foreground font-normal ml-1 text-xs">({stop.indicator})</span>
            </h3>
          </div>
        </div>
        
        <div className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground shrink-0 bg-background px-1.5 py-0.5 rounded border shadow-sm">
          <PersonStanding className="h-3 w-3" />
          <span>{stop.walkTimeMinutes}m</span>
        </div>
      </div>

      {/* Bus List */}
      <div className="p-3 divide-y divide-border/50">
        {arrivals.map(arrival => (
          <BusRow 
            key={arrival.id} 
            arrival={arrival} 
            walkTimeMinutes={stop.walkTimeMinutes} 
          />
        ))}
      </div>
    </div>
  );
}
