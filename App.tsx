
import React, { useState, useEffect, useCallback } from 'react';
import { WeatherData, LocationData } from './types';
import { searchLocation, fetchWeatherByCoords } from './services/weatherService';
import { getAIWeatherAdvice } from './services/geminiService';
import { 
  SunIcon, 
  CloudIcon, 
  RainIcon, 
  WindIcon, 
  NavigationIcon, 
  SearchIcon, 
  SparklesIcon 
} from './components/Icons';

const App: React.FC = () => {
  const [search, setSearch] = useState('');
  const [suggestions, setSuggestions] = useState<LocationData[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [aiAdvice, setAiAdvice] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const loadWeather = useCallback(async (lat: number, lon: number, name: string) => {
    setLoading(true);
    setIsSearching(false);
    try {
      const data = await fetchWeatherByCoords(lat, lon, name);
      setWeather(data);
      const advice = await getAIWeatherAdvice(data);
      setAiAdvice(advice);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Default to London if geolocation fails
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => loadWeather(pos.coords.latitude, pos.coords.longitude, "Current Location"),
        () => loadWeather(51.5074, -0.1278, "London")
      );
    } else {
      loadWeather(51.5074, -0.1278, "London");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearch(val);
    if (val.length > 2) {
      const results = await searchLocation(val);
      setSuggestions(results);
    } else {
      setSuggestions([]);
    }
  };

  const getConditionIcon = (condition: string) => {
    if (condition.includes('Sun') || condition.includes('Clear')) return <SunIcon className="w-12 h-12 text-yellow-400" />;
    if (condition.includes('Rain')) return <RainIcon className="w-12 h-12 text-blue-400" />;
    return <CloudIcon className="w-12 h-12 text-gray-300" />;
  };

  if (loading && !weather) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white p-6 space-y-4">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xl font-medium animate-pulse">Syncing with satellites...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-md mx-auto relative bg-[#0a0f1d] pb-24 overflow-x-hidden">
      {/* Background Gradient */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-600/20 to-transparent pointer-events-none" />
      
      {/* Header & Search */}
      <div className="p-6 pt-10 sticky top-0 z-50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <NavigationIcon className="w-5 h-5 text-blue-400" />
            <h1 className="text-xl font-bold truncate max-w-[200px]">{weather?.city}</h1>
          </div>
          <button 
            onClick={() => setIsSearching(!isSearching)}
            className="p-3 rounded-full glass hover:bg-white/10 transition-colors"
          >
            <SearchIcon className="w-5 h-5" />
          </button>
        </div>

        {isSearching && (
          <div className="animate-in slide-in-from-top-2 duration-300">
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={handleSearch}
                placeholder="Search city..."
                className="w-full p-4 pl-12 rounded-2xl glass focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-white placeholder-white/40"
                autoFocus
              />
              <SearchIcon className="absolute left-4 top-4 w-5 h-5 text-white/40" />
            </div>
            
            {suggestions.length > 0 && (
              <div className="mt-2 rounded-2xl glass overflow-hidden shadow-2xl">
                {suggestions.map((loc, idx) => (
                  <button
                    key={idx}
                    onClick={() => loadWeather(loc.lat, loc.lon, loc.name)}
                    className="w-full p-4 text-left hover:bg-white/10 transition-colors border-b border-white/5 last:border-0 flex flex-col"
                  >
                    <span className="font-semibold">{loc.name}</span>
                    <span className="text-sm text-white/50">{loc.state ? `${loc.state}, ` : ''}{loc.country}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Weather */}
      <div className="px-6 flex flex-col items-center text-center space-y-2 mb-10">
        <div className="animate-bounce-slow">
          {weather && getConditionIcon(weather.condition)}
        </div>
        <div className="flex flex-col">
          <span className="text-8xl font-thin tracking-tight">
            {weather?.temperature}<span className="text-4xl align-top mt-4 ml-1">°</span>
          </span>
          <span className="text-xl font-medium text-white/70">{weather?.condition}</span>
          <div className="flex items-center justify-center space-x-4 mt-2 text-white/50">
            <span>H: {weather?.high}°</span>
            <span>L: {weather?.low}°</span>
          </div>
        </div>
      </div>

      {/* AI Insight Section */}
      {aiAdvice && (
        <div className="px-6 mb-8">
          <div className="p-4 rounded-3xl glass border border-purple-500/20 shadow-lg shadow-purple-500/5 bg-gradient-to-br from-purple-500/5 to-transparent">
            <div className="flex items-center space-x-2 mb-2">
              <SparklesIcon />
              <span className="text-xs font-bold uppercase tracking-widest text-purple-400">AI Sky Insight</span>
            </div>
            <p className="text-sm leading-relaxed text-white/90">
              {aiAdvice}
            </p>
          </div>
        </div>
      )}

      {/* Hourly Forecast */}
      <div className="px-6 mb-8">
        <h3 className="text-sm font-bold uppercase tracking-wider text-white/40 mb-4 px-2">Hourly Forecast</h3>
        <div className="flex space-x-4 overflow-x-auto pb-4 -mx-2 px-2 no-scrollbar">
          {weather?.hourly.map((hour, idx) => (
            <div key={idx} className="flex-shrink-0 flex flex-col items-center p-4 rounded-2xl glass min-w-[80px] space-y-2">
              <span className="text-xs text-white/50">{hour.time}</span>
              <div className="scale-75">
                {getConditionIcon(hour.condition)}
              </div>
              <span className="font-semibold">{hour.temp}°</span>
            </div>
          ))}
        </div>
      </div>

      {/* Details Grid */}
      <div className="px-6 mb-8 grid grid-cols-2 gap-4">
        <DetailCard 
          label="Wind" 
          value={`${weather?.windSpeed} km/h`} 
          icon={<WindIcon className="w-4 h-4 text-blue-400" />} 
        />
        <DetailCard 
          label="UV Index" 
          value={weather?.uvIndex.toString() || '0'} 
          icon={<SunIcon className="w-4 h-4 text-orange-400" />} 
        />
        <DetailCard 
          label="Humidity" 
          value={`${weather?.humidity}%`} 
          icon={<CloudIcon className="w-4 h-4 text-cyan-400" />} 
        />
        <DetailCard 
          label="Visibility" 
          value={`${weather?.visibility} km`} 
          icon={<NavigationIcon className="w-4 h-4 text-green-400" />} 
        />
      </div>

      {/* Daily Forecast */}
      <div className="px-6 pb-12">
        <h3 className="text-sm font-bold uppercase tracking-wider text-white/40 mb-4 px-2">7-Day Forecast</h3>
        <div className="space-y-3">
          {weather?.daily.map((day, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 rounded-2xl glass">
              <span className="w-16 font-medium">{idx === 0 ? 'Today' : day.date}</span>
              <div className="flex items-center space-x-2 flex-1 justify-center">
                <div className="scale-50">{getConditionIcon(day.condition)}</div>
                <span className="text-xs text-blue-300">{day.rainChance > 0 ? `${day.rainChance}%` : ''}</span>
              </div>
              <div className="flex space-x-4 w-20 justify-end">
                <span className="font-semibold">{day.high}°</span>
                <span className="text-white/40">{day.low}°</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Nav Simulation */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md h-16 glass rounded-full flex items-center justify-around shadow-2xl z-50 border border-white/20">
        <button className="p-3 rounded-full bg-blue-500 shadow-lg shadow-blue-500/20 text-white">
          <SunIcon className="w-6 h-6" />
        </button>
        <button className="p-3 rounded-full text-white/50 hover:text-white transition-colors">
          <NavigationIcon className="w-6 h-6" />
        </button>
        <button className="p-3 rounded-full text-white/50 hover:text-white transition-colors">
          <SparklesIcon className="w-6 h-6" />
        </button>
      </div>
      
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(-5px); }
          50% { transform: translateY(5px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

const DetailCard: React.FC<{ label: string; value: string; icon: React.ReactNode }> = ({ label, value, icon }) => (
  <div className="p-4 rounded-2xl glass flex flex-col space-y-1">
    <div className="flex items-center space-x-2 opacity-50">
      {icon}
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
    </div>
    <span className="text-xl font-semibold">{value}</span>
  </div>
);

export default App;
