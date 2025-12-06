import { BusArrival, Stop, getStatusColor } from "@/lib/mock-tfl";
import { differenceInMinutes, parseISO } from "date-fns";
import { MapPin, PersonStanding } from "lucide-react";
import { cn } from "@/lib/utils";

interface BusRowProps {
  arrival: BusArrival;
  walkTimeMinutes: number;
}

export function BusRow({ arrival, walkTimeMinutes }: BusRowProps) {
  const now = new Date();
  const arrivalTime = parseISO(arrival.expectedArrival);
  const minutesUntil = Math.max(0, differenceInMinutes(arrivalTime, now));
  const status = getStatusColor(minutesUntil, walkTimeMinutes);

  const statusStyles = {
    safe: "bg-status-safe/10 text-status-safe border-status-safe/20",
    warning: "bg-status-warning/10 text-status-warning border-status-warning/20",
    impossible: "bg-status-impossible/10 text-status-impossible border-status-impossible/20",
  };

  const statusText = {
    safe: "Go",
    warning: "Hurry",
    impossible: "Missed",
  };

  return (
    <div 
      className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
      data-testid={`bus-row-${arrival.id}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex h-9 w-11 shrink-0 items-center justify-center rounded bg-primary text-lg font-bold text-primary-foreground shadow-sm">
          {arrival.lineName}
        </div>
        <div className="min-w-0 truncate">
          <div className="font-semibold text-foreground truncate">{arrival.destinationName}</div>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0 pl-2">
        <div className="text-right">
          <div className="text-xl font-bold tabular-nums leading-none">
            {minutesUntil}<span className="text-xs font-medium text-muted-foreground ml-0.5">min</span>
          </div>
        </div>
        <div className={cn(
          "flex h-7 min-w-[4.5rem] items-center justify-center rounded-full px-2 text-xs font-bold border",
          statusStyles[status]
        )}>
          {statusText[status]}
        </div>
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
      className="rounded-xl border bg-card shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-500"
      data-testid={`stop-card-${stop.id}`}
    >
      {/* Header */}
      <div className="bg-muted/30 border-b px-4 py-3 flex items-start justify-between gap-4">
        <div className="flex items-start gap-2.5 min-w-0">
          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
          <div className="min-w-0">
            <h3 className="font-semibold text-foreground truncate leading-tight">{stop.name}</h3>
            <p className="text-xs text-muted-foreground mt-0.5 font-medium">Stop {stop.indicator}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground shrink-0 bg-background px-2 py-1 rounded-md border shadow-sm">
          <PersonStanding className="h-3.5 w-3.5" />
          <span>{stop.walkTimeMinutes} min walk</span>
        </div>
      </div>

      {/* Bus List */}
      <div className="p-4 divide-y">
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
