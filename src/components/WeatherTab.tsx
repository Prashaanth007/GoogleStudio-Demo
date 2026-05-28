import { useState } from 'react';
import { 
  Sun, 
  Cloud, 
  CloudRain, 
  Wind, 
  Droplets, 
  SunDim, 
  Eye, 
  Sunset, 
  Sunrise, 
  Compass,
  TrendingDown,
  TrendingUp,
  MapPin,
  RefreshCw
} from 'lucide-react';
import { motion } from 'motion/react';
import { WeatherDetail, HourlyForecast, DailyForecast } from '../types';

interface WeatherTabProps {
  weather: WeatherDetail;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  onRefresh: () => void;
  isRefreshing: boolean;
}

export default function WeatherTab({
  weather,
  hourly,
  daily,
  onRefresh,
  isRefreshing,
}: WeatherTabProps) {
  const [activeHour, setActiveHour] = useState<number | null>(null);

  const getWeatherIcon = (cond: string, size = 28) => {
    switch (cond?.toLowerCase()) {
      case 'sunny':
        return <Sun size={size} className="text-amber-500 animate-spin-slow" />;
      case 'cloudy':
        return <Cloud size={size} className="text-gray-400 dark:text-gray-500" />;
      case 'rainy':
        return <CloudRain size={size} className="text-blue-500 dark:text-blue-400" />;
      case 'windy':
        return <Wind size={size} className="text-teal-400" />;
      default:
        return <Sun size={size} className="text-amber-400" />;
    }
  };

  // Humanize the AQI value
  const getAQIDesc = (aqi: number) => {
    if (aqi <= 50) return { label: 'Good', color: 'text-emerald-500 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' };
    if (aqi <= 100) return { label: 'Moderate', color: 'text-amber-500 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10' };
    return { label: 'Unhealthy', color: 'text-rose-500 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10' };
  };

  const aqiInfo = getAQIDesc(weather.aqi);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Top Hero Layout */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800/60 rounded-3xl p-6 shadow-sm relative overflow-hidden">
        {/* Subtle decorative background gradient */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-gray-100 dark:bg-neutral-800 text-gray-500 dark:text-gray-400">
                <MapPin size={16} />
              </span>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-neutral-100 font-sans">Coimbatore, TN</h2>
              <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-sans border border-emerald-500/15">
                Live Data
              </span>
            </div>
            
            <p className="text-xs text-gray-400 dark:text-neutral-500 max-w-md font-sans leading-relaxed">
              Mainly {weather.condition.toLowerCase()} with gentle western breeze. Perfect weather for an evening stroll around Race Course or Valankulam Lake.
            </p>

            <div className="flex items-baseline gap-2 pt-4">
              <span className="text-6xl font-light font-sans tracking-tight text-gray-900 dark:text-white">
                {weather.temp}°
              </span>
              <span className="text-xl text-gray-400 dark:text-gray-500 font-light font-sans">
                C
              </span>
              <span className="text-base text-gray-500 dark:text-gray-400 font-medium ml-4 font-sans capitalize">
                {weather.condition}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-6 bg-gray-50 dark:bg-neutral-800/40 border border-neutral-100 dark:border-neutral-800 rounded-2xl min-w-[140px]">
            {getWeatherIcon(weather.condition, 56)}
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="mt-4 flex items-center gap-1.5 text-xs font-sans text-indigo-600 dark:text-indigo-400 hover:opacity-80 active:scale-95 transition-all disabled:opacity-40 cursor-pointer"
            >
              <RefreshCw size={12} className={isRefreshing ? 'animate-spin' : ''} />
              {isRefreshing ? 'Updating...' : 'Refresh'}
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Key weather details */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Humidity */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800/80 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-2 sm:p-3 bg-blue-50/50 dark:bg-blue-500/10 text-blue-500 rounded-xl">
            <Droplets size={20} />
          </div>
          <div>
            <span className="block text-[10px] sm:text-xs font-sans text-gray-400 dark:text-neutral-500">Humidity</span>
            <span className="text-sm font-semibold font-mono text-gray-800 dark:text-neutral-200">{weather.humidity}%</span>
          </div>
        </div>

        {/* Wind Speed */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800/80 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-2 sm:p-3 bg-teal-50/50 dark:bg-teal-500/10 text-teal-500 rounded-xl">
            <Wind size={20} />
          </div>
          <div>
            <span className="block text-[10px] sm:text-xs font-sans text-gray-400 dark:text-neutral-500">Wind Speed</span>
            <span className="text-sm font-semibold font-mono text-gray-800 dark:text-neutral-200">{weather.windSpeed} km/h</span>
          </div>
        </div>

        {/* UV Index */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800/80 rounded-2xl p-4 flex items-center gap-3">
          <div className="p-2 sm:p-3 bg-amber-50/50 dark:bg-amber-500/10 text-amber-500 rounded-xl">
            <SunDim size={20} />
          </div>
          <div>
            <span className="block text-[10px] sm:text-xs font-sans text-gray-400 dark:text-neutral-500">UV Index</span>
            <span className="text-sm font-semibold font-mono text-gray-800 dark:text-neutral-200">{weather.uvIndex} (Mod)</span>
          </div>
        </div>

        {/* Air Quality Index (AQI) */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800/80 rounded-2xl p-4 flex items-center gap-3">
          <div className={`p-2 sm:p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-500/10 text-emerald-500`}>
            <Compass size={20} />
          </div>
          <div>
            <span className="block text-[10px] sm:text-xs font-sans text-gray-400 dark:text-neutral-500">Coimbatore AQI</span>
            <span className={`text-xs px-1.5 py-0.5 rounded-md font-sans font-medium inline-block mt-0.5 ${aqiInfo.color}`}>
              {weather.aqi} - {aqiInfo.label}
            </span>
          </div>
        </div>
      </div>

      {/* Hourly forecast and Sun Cycles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Hourly Forecast (2/3 width on desktop) */}
        <div className="md:col-span-2 bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800/60 rounded-3xl p-5 shadow-sm flex flex-col justify-between">
          <h3 className="text-sm font-semibold font-sans text-gray-800 dark:text-neutral-200 mb-4 px-1">Today's Hourly Cycle</h3>
          
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
            {hourly.map((hour, idx) => (
              <button
                key={idx}
                onClick={() => setActiveHour(activeHour === idx ? null : idx)}
                className={`flex-1 min-w-[70px] flex flex-col items-center p-3 rounded-xl border transition-all cursor-pointer ${
                  activeHour === idx
                    ? 'bg-indigo-50/80 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-800'
                    : 'bg-gray-50/50 border-neutral-100 dark:bg-neutral-800/30 dark:border-neutral-800 hover:bg-gray-100/50 dark:hover:bg-neutral-800/50'
                }`}
              >
                <span className="text-xs font-medium font-sans text-gray-400 dark:text-neutral-500 mb-2">{hour.time}</span>
                <span className="mb-2">{getWeatherIcon(hour.condition, 20)}</span>
                <span className="text-sm font-semibold font-mono text-gray-800 dark:text-neutral-200">{hour.temp}°</span>
                <span className="text-[10px] font-mono text-blue-500 dark:text-blue-400 mt-1">{hour.prob}% 💧</span>
              </button>
            ))}
          </div>

          {activeHour !== null && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 p-3 bg-indigo-50/40 dark:bg-indigo-950/10 border border-indigo-100/40 dark:border-indigo-900/40 rounded-xl"
            >
              <p className="text-xs font-sans text-indigo-700 dark:text-indigo-300 text-center">
                At {hourly[activeHour].time}, expected condition is <span className="font-semibold">{hourly[activeHour].condition}</span> with a {hourly[activeHour].prob}% chance of sudden Coimbatore pre-monsoon showers.
              </p>
            </motion.div>
          )}
        </div>

        {/* Sunrise, Sunset & Visibility Side block */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800/60 rounded-3xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold font-sans text-gray-800 dark:text-neutral-200">Astronomical Cycles</h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/20 dark:bg-amber-950/5 border border-amber-100/10 dark:border-amber-900/10">
              <div className="flex items-center gap-3">
                <Sunrise size={18} className="text-amber-500" />
                <span className="text-xs font-sans font-medium text-gray-600 dark:text-neutral-300">Sunrise</span>
              </div>
              <span className="text-xs font-semibold font-mono text-gray-800 dark:text-neutral-200">{weather.sunrise} AM</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-indigo-50/10 dark:bg-indigo-950/5 border border-indigo-100/10 dark:border-indigo-900/10">
              <div className="flex items-center gap-3">
                <Sunset size={18} className="text-indigo-400" />
                <span className="text-xs font-sans font-medium text-gray-600 dark:text-neutral-300">Sunset</span>
              </div>
              <span className="text-xs font-semibold font-mono text-gray-800 dark:text-neutral-200">{weather.sunset} PM</span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-50/50 dark:bg-neutral-800/30 border border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-3">
                <Eye size={18} className="text-teal-500" />
                <span className="text-xs font-sans font-medium text-gray-600 dark:text-neutral-300">Visibility</span>
              </div>
              <span className="text-xs font-semibold font-mono text-gray-800 dark:text-neutral-200">{weather.visibility} km</span>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Forecast */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800/60 rounded-3xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold font-sans text-gray-800 dark:text-neutral-200 mb-4">7-Day Local Outlook</h3>
        
        <div className="divide-y divide-gray-100 dark:divide-neutral-800">
          {daily.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between py-3">
              <span className="w-24 text-xs font-medium font-sans text-gray-600 dark:text-neutral-300">
                {item.day}
              </span>
              <span className="flex-1 flex justify-center">
                {getWeatherIcon(item.condition, 18)}
              </span>
              <div className="flex items-center gap-3 text-right">
                <span className="text-xs font-medium font-mono text-gray-400 dark:text-neutral-500 whitespace-nowrap">
                  Min: <span className="font-semibold text-gray-700 dark:text-neutral-300">{item.minTemp}°</span>
                </span>
                <span className="text-xs font-medium font-mono text-gray-400 dark:text-neutral-500 whitespace-nowrap">
                  Max: <span className="font-semibold text-gray-900 dark:text-white">{item.maxTemp}°</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
