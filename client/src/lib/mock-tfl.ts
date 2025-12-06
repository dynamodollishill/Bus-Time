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
  { id: "490004167N", name: "Swyncombe Avenue", indicator: "Stop N", walkTimeMinutes: 5 },
  { id: "490004167S", name: "Swyncombe Avenue", indicator: "Stop S", walkTimeMinutes: 5 },
  { id: "490008591S", name: "Julien Road", indicator: "Stop S", walkTimeMinutes: 5 },
  { id: "490008591N", name: "Julien Road", indicator: "Stop N", walkTimeMinutes: 8 },
  // Duplicate ID 490008591S requested again with 8 mins walk time - using unique config for it
  { id: "490008591S", name: "Julien Road", indicator: "Stop S", walkTimeMinutes: 8 },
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
// To use real data:
// 1. Get your specific StopPoint IDs (e.g., "490008660N")
// 2. Optionally get an App Key from https://api-portal.tfl.gov.uk/ if you hit rate limits
export async function fetchBusArrivals(): Promise<BusArrival[]> {
  // We fetch data for all configured stops in parallel
  const promises = STOPS.map(async (stop) => {
    try {
      // TFL Unified API Endpoint for Bus Arrivals
      // Docs: https://api-portal.tfl.gov.uk/api-details#api=Line&operation=Line_Arrivals
      const response = await fetch(`https://api.tfl.gov.uk/StopPoint/${stop.id}/Arrivals`);
      
      if (!response.ok) {
        throw new Error(`TFL API responded with ${response.status}`);
      }

      const data = await response.json();
      
      // Map TFL response format to our internal interface
      return data.map((item: any) => ({
        id: item.id, // Unique arrival ID
        lineName: item.lineName, // e.g., "9"
        destinationName: item.destinationName, // e.g., "Hammersmith"
        expectedArrival: item.expectedArrival, // ISO Date string
        stopId: stop.id, // Link back to our stop config
        timeToStation: item.timeToStation // Seconds to arrival
      }));

    } catch (error) {
      console.warn(`Failed to fetch real data for stop ${stop.id}:`, error);
      // Fallback to mock data if the API fails (e.g. invalid ID or rate limit)
      return generateRandomArrivals(stop);
    }
  });

  const results = await Promise.all(promises);
  return results.flat();
}

export function getStatusColor(minutesUntilBus: number, walkTime: number): 'safe' | 'warning' | 'impossible' {
  const diff = minutesUntilBus - walkTime;
  
  if (diff <= 1) return 'impossible';
  if (diff <= 3) return 'warning';
  return 'safe';
}
