export interface SearchParams {
  from: string;
  to: string;
  departDate: string;
  returnDate: string;
  passengers: number;
  cabinClass: string;
}

export interface DestinationInsight {
  summary: string;
  topAttractions: string[];
  activities: string[];
  weatherTip: string;
  duration?: string;
  meetingPoint?: string;
  facilities?: string[];
}

export interface PriceDataPoint {
  month: string;
  price: number;
}

export interface Flight {
  id: number;
  airline: string;
  airlineCode: string;
  logoColor: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: string;
  price: number;
  availability?: 'Tersedia' | 'Penuh';
  quota?: number;
  filled?: number;
  imageUrl?: string;
  activities?: string[];
  includedPlaces?: string[];
  facilities?: string[]; // Added for Package Benefits
  date?: string;
  category?: string;
}