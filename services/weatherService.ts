
import { WeatherData, LocationData, HourlyForecast, DailyForecast } from '../types';

const GEO_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';

export const searchLocation = async (query: string): Promise<LocationData[]> => {
  const response = await fetch(`${GEO_API_URL}?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
  const data = await response.json();
  if (!data.results) return [];
  
  return data.results.map((item: any) => ({
    name: item.name,
    lat: item.latitude,
    lon: item.longitude,
    country: item.country,
    state: item.admin1,
  }));
};

export const fetchWeatherByCoords = async (lat: number, lon: number, cityName: string): Promise<WeatherData> => {
  const params = [
    `latitude=${lat}`,
    `longitude=${lon}`,
    `current_weather=true`,
    `hourly=temperature_2m,weathercode`,
    `daily=weathercode,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_probability_max`,
    `timezone=auto`
  ].join('&');

  const response = await fetch(`${WEATHER_API_URL}?${params}`);
  const data = await response.json();

  const weatherCodeMap: Record<number, string> = {
    0: 'Sunny',
    1: 'Mainly Clear',
    2: 'Partly Cloudy',
    3: 'Overcast',
    45: 'Foggy',
    51: 'Drizzle',
    61: 'Rainy',
    71: 'Snowy',
    80: 'Rain Showers',
    95: 'Thunderstorm',
  };

  const getCondition = (code: number) => weatherCodeMap[code] || 'Cloudy';

  // Map hourly
  const hourly: HourlyForecast[] = data.hourly.time.slice(0, 24).map((time: string, i: number) => ({
    time: new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    temp: Math.round(data.hourly.temperature_2m[i]),
    condition: getCondition(data.hourly.weathercode[i]),
  }));

  // Map daily
  const daily: DailyForecast[] = data.daily.time.map((date: string, i: number) => ({
    date: new Date(date).toLocaleDateString([], { weekday: 'short', day: 'numeric' }),
    high: Math.round(data.daily.temperature_2m_max[i]),
    low: Math.round(data.daily.temperature_2m_min[i]),
    condition: getCondition(data.daily.weathercode[i]),
    rainChance: data.daily.precipitation_probability_max[i],
  }));

  return {
    city: cityName,
    temperature: Math.round(data.current_weather.temperature),
    condition: getCondition(data.current_weather.weathercode),
    description: `Expect ${getCondition(data.current_weather.weathercode).toLowerCase()} conditions today.`,
    high: Math.round(data.daily.temperature_2m_max[0]),
    low: Math.round(data.daily.temperature_2m_min[0]),
    humidity: 65, // Static for this API
    windSpeed: data.current_weather.windspeed,
    uvIndex: data.daily.uv_index_max[0],
    visibility: 10,
    pressure: 1013,
    hourly,
    daily,
    timezone: data.timezone,
  };
};
