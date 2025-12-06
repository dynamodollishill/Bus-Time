import { addMinutes, differenceInMinutes, format } from "date-fns";

export interface Stop {
  id: string;
  name: string;
  indicator: string;
  walkTimeMinutes: number;
}

export interface BusArrival {
  id: string;
  lineName: string;
  destinationName: string;
  expectedArrival: string; // ISO string
  stopId: string;
  timeToStation: number; // seconds
}

export const STOPS: Stop[] = [
  { id: "490008660N", name: "High Street Kensington", indicator: "Stop E", walkTimeMinutes: 2 },
  { id: "490011111S", name: "Earl's Court Station", indicator: "Stop A", walkTimeMinutes: 5 },
  { id: "490000000W", name: "Notting Hill Gate", indicator: "Stop M", walkTimeMinutes: 8 },
];

const LINES = ["9", "23", "27", "49", "328", "C1"];
const DESTINATIONS = ["Aldwych", "Hammersmith", "Chalk Farm", "White City", "Golders Green", "Victoria"];

function generateRandomArrivals(stop: Stop): BusArrival[] {
  const now = new Date();
  const arrivals: BusArrival[] = [];
  
  // Generate 3-5 buses per stop
  const count = Math.floor(Math.random() * 3) + 3;
  
  for (let i = 0; i < count; i++) {
    const minutesAway = Math.floor(Math.random() * 20) + 1; // 1 to 21 mins away
    const arrivalTime = addMinutes(now, minutesAway);
    const lineIndex = Math.floor(Math.random() * LINES.length);
    
    arrivals.push({
      id: Math.random().toString(36).substring(7),
      lineName: LINES[lineIndex],
      destinationName: DESTINATIONS[lineIndex],
      expectedArrival: arrivalTime.toISOString(),
      stopId: stop.id,
      timeToStation: minutesAway * 60
    });
  }
  
  return arrivals;
}

// Simulates fetching from TFL API
export async function fetchBusArrivals(): Promise<BusArrival[]> {
  // In a real app, we would fetch from: https://api.tfl.gov.uk/StopPoint/{id}/Arrivals
  // For now, we generate mock data
  
  return new Promise((resolve) => {
    setTimeout(() => {
      const allArrivals = STOPS.flatMap(stop => generateRandomArrivals(stop));
      resolve(allArrivals);
    }, 800); // Simulate network latency
  });
}

export function getStatusColor(minutesUntilBus: number, walkTime: number): 'safe' | 'warning' | 'impossible' {
  const diff = minutesUntilBus - walkTime;
  
  if (diff <= 1) return 'impossible';
  if (diff <= 3) return 'warning';
  return 'safe';
}
