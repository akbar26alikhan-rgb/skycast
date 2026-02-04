
export interface WeatherData {
  city: string;
  temperature: number;
  condition: string;
  description: string;
  high: number;
  low: number;
  humidity: number;
  windSpeed: number;
  uvIndex: number;
  visibility: number;
  pressure: number;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  timezone: string;
}

export interface HourlyForecast {
  time: string;
  temp: number;
  condition: string;
}

export interface DailyForecast {
  date: string;
  high: number;
  low: number;
  condition: string;
  rainChance: number;
}

export interface LocationData {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}
