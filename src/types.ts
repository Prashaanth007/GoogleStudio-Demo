export interface WeatherDetail {
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  uvIndex: number;
  aqi: number;
  visibility: number;
  sunrise: string;
  sunset: string;
}

export interface HourlyForecast {
  time: string;
  temp: number;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'windy' | 'stormy';
  prob: number; // Rain probability
}

export interface DailyForecast {
  day: string;
  minTemp: number;
  maxTemp: number;
  condition: 'sunny' | 'cloudy' | 'rainy' | 'windy' | 'stormy';
}

export interface StockIndex {
  id: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  category: 'Indian' | 'Global';
  history: number[];
}

export interface StockItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface MetalPrice {
  id: string; // e.g., 'gold_22k', 'gold_24k', 'silver'
  name: string;
  purity: string;
  pricePerGram: number;
  unit: string; // e.g., '1 Gram', '8 Grams (1 Sovereign)', '10 Grams', '1 kg'
  change: number;
  changePercent: number;
  history: { date: string; value: number }[];
}
