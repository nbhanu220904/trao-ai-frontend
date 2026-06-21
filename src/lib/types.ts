export type BudgetTier = 'Low' | 'Medium' | 'High';

export interface UserSummary {
  id: string;
  name: string;
  email: string;
}

export interface Activity {
  _id: string;
  title: string;
  description: string;
  estimatedCostUSD: number;
  timeOfDay: 'Morning' | 'Afternoon' | 'Evening';
}

export interface ItineraryDay {
  _id?: string;
  dayNumber: number;
  summary?: string;
  activities: Activity[];
}

export interface PackingItem {
  _id: string;
  item: string;
  category: 'Documents' | 'Clothing' | 'Gear' | 'Other';
  isPacked: boolean;
}

export interface Hotel {
  _id: string;
  name: string;
  tier: string;
  estimatedCostNightUSD: number;
  rating: string;
  notes?: string;
}

export interface EstimatedBudget {
  flights: number;
  accommodation: number;
  food: number;
  activities: number;
  transport: number;
  total: number;
}

export interface Trip {
  _id: string;
  destination: string;
  durationDays: number;
  budgetTier: BudgetTier;
  interests: string[];
  travelMonth?: string;
  itinerary: ItineraryDay[];
  packingList: PackingItem[];
  hotels: Hotel[];
  estimatedBudget: EstimatedBudget;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  token: string;
  user: UserSummary;
}

export interface ApiError {
  message: string;
  issues?: unknown;
}
