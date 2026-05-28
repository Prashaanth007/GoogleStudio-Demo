import { useState, useEffect } from 'react';
import Header from './components/Header';
import WeatherTab from './components/WeatherTab';
import MarketsTab from './components/MarketsTab';
import MetalsTab from './components/MetalsTab';
import { WeatherDetail, HourlyForecast, DailyForecast, StockIndex, StockItem, MetalPrice } from './types';

// Seeding standard, realistic historical datasets for beautiful charts
const generateHistoricIndexData = (base: number, length = 30): number[] => {
  const points: number[] = [];
  let current = base - length * 4;
  for (let i = 0; i < length; i++) {
    // Semi-random walk with positive bias
    current += (Math.random() - 0.44) * (base * 0.005);
    points.push(Math.round(current * 100) / 100);
  }
  return points;
};

const generateHistoricMetalData = (base: number, length = 15) => {
  const points: { date: string; value: number }[] = [];
  let current = base - length * 1.5;
  for (let i = 0; i < length; i++) {
    current += (Math.random() - 0.47) * (base * 0.003);
    const d = new Date();
    d.setDate(d.getDate() - (length - i));
    const dtStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    points.push({
      date: dtStr,
      value: Math.round(current * 100) / 100,
    });
  }
  return points;
};

export default function App() {
  // Dark/Light Mode state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const cached = localStorage.getItem('coimbatore_dark_theme');
    if (cached) return cached === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Navigation tab state
  const [activeTab, setActiveTab] = useState<'weather' | 'markets' | 'metals'>('weather');

  // Weather states
  const [weather, setWeather] = useState<WeatherDetail>({
    temp: 33,
    condition: 'Sunny',
    humidity: 62,
    windSpeed: 12,
    uvIndex: 7,
    aqi: 45,
    visibility: 10,
    sunrise: '06:02',
    sunset: '18:41',
  });
  const [hourly, setHourly] = useState<HourlyForecast[]>([
    { time: '08:00 AM', temp: 28, condition: 'sunny', prob: 5 },
    { time: '11:00 AM', temp: 31, condition: 'sunny', prob: 10 },
    { time: '02:00 PM', temp: 33, condition: 'sunny', prob: 15 },
    { time: '05:00 PM', temp: 32, condition: 'cloudy', prob: 25 },
    { time: '08:00 PM', temp: 29, condition: 'cloudy', prob: 30 },
    { time: '11:00 PM', temp: 27, condition: 'rainy', prob: 55 },
  ]);
  const [daily] = useState<DailyForecast[]>([
    { day: 'Thursday (Today)', minTemp: 26, maxTemp: 34, condition: 'sunny' },
    { day: 'Friday', minTemp: 25, maxTemp: 33, condition: 'cloudy' },
    { day: 'Saturday', minTemp: 24, maxTemp: 32, condition: 'rainy' },
    { day: 'Sunday', minTemp: 24, maxTemp: 32, condition: 'rainy' },
    { day: 'Monday', minTemp: 25, maxTemp: 33, condition: 'windy' },
    { day: 'Tuesday', minTemp: 26, maxTemp: 34, condition: 'sunny' },
    { day: 'Wednesday', minTemp: 25, maxTemp: 33, condition: 'cloudy' },
  ]);

  const [isRefreshingWeather, setIsRefreshingWeather] = useState(false);

  // Market states (Indices)
  const [indices, setIndices] = useState<StockIndex[]>([
    { id: 'nifty_50', name: 'Nifty 50', price: 24150.80, change: -48.20, changePercent: -0.20, category: 'Indian', history: generateHistoricIndexData(24150, 30) },
    { id: 'bse_sensex', name: 'BSE Sensex', price: 79320.50, change: -128.40, changePercent: -0.16, category: 'Indian', history: generateHistoricIndexData(79320, 30) },
    { id: 'nifty_bank', name: 'Nifty Bank', price: 52680.20, change: 111.90, changePercent: 0.21, category: 'Indian', history: generateHistoricIndexData(52680, 30) },
    { id: 'nifty_it', name: 'Nifty IT', price: 41840.40, change: -245.20, changePercent: -0.58, category: 'Indian', history: generateHistoricIndexData(41840, 30) },
    { id: 'nasdaq', name: 'Nasdaq Composite', price: 19640.25, change: 154.50, changePercent: 0.79, category: 'Global', history: generateHistoricIndexData(19640, 30) },
    { id: 'sp_500', name: 'S&P 500', price: 5920.40, change: 35.20, changePercent: 0.60, category: 'Global', history: generateHistoricIndexData(5920, 30) },
    { id: 'ftse_100', name: 'FTSE 100', price: 8240.10, change: -4.30, changePercent: -0.05, category: 'Global', history: generateHistoricIndexData(8240, 30) },
    { id: 'nic_225', name: 'Nikkei 225', price: 38910.30, change: 212.80, changePercent: 0.55, category: 'Global', history: generateHistoricIndexData(38910, 30) },
  ]);

  // Stocks watch list
  const [stocks, setStocks] = useState<StockItem[]>([
    { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', price: 2920.50, change: 18.20, changePercent: 0.63 },
    { symbol: 'TCS', name: 'Tata Consultancy Services Ltd', price: 4125.00, change: -12.40, changePercent: -0.30 },
    { symbol: 'HDFCBANK', name: 'HDFC Bank Limited', price: 1740.20, change: 8.40, changePercent: 0.48 },
    { symbol: 'INFY', name: 'Infosys Limited', price: 1890.30, change: -18.20, changePercent: -0.95 },
    { symbol: 'ICICIBANK', name: 'ICICI Bank Limited', price: 1245.15, change: 11.45, changePercent: 0.93 },
    { symbol: 'LT', name: 'Larsen & Toubro Ltd', price: 3420.00, change: -22.50, changePercent: -0.65 },
    { symbol: 'TATAMOTORS', name: 'Tata Motors Limited', price: 915.40, change: 14.20, changePercent: 1.58 },
    { symbol: 'SBIN', name: 'State Bank of India', price: 785.60, change: -4.20, changePercent: -0.53 },
  ]);

  const [watchlist, setWatchlist] = useState<string[]>(['RELIANCE', 'HDFCBANK']);

  // Precious Metals Rates States (Base Gold 22k around 6825 per gram, 24k gold 7445, silver 94)
  const [metals, setMetals] = useState<MetalPrice[]>([
    { id: 'gold_22k', name: 'Gold 22 Carat', purity: '22K', pricePerGram: 6825, unit: '1 Gram', change: -15, changePercent: -0.22, history: generateHistoricMetalData(6825, 20) },
    { id: 'gold_24k', name: 'Gold 24 Carat', purity: '24K', pricePerGram: 7445, unit: '1 Gram', change: -18, changePercent: -0.24, history: generateHistoricMetalData(7445, 20) },
    { id: 'silver', name: 'Silver Spot', purity: '99.9%', pricePerGram: 94.20, unit: '1 Gram', change: 1.10, changePercent: 1.18, history: generateHistoricMetalData(94.20, 20) },
  ]);

  // Persist light/dark theme dynamically on classlist
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('coimbatore_dark_theme', String(darkMode));
  }, [darkMode]);

  // Simulated live ticking update block
  useEffect(() => {
    const liveUpdateInterval = setInterval(() => {
      // Simulate typical minor market moves for indices
      setIndices((prev) =>
        prev.map((idx) => {
          const movePercent = (Math.random() - 0.49) * 0.04; // -0.02% to +0.02%
          const priceChange = idx.price * movePercent;
          const nextPrice = Math.max(100, idx.price + priceChange);
          const nextChange = idx.change + priceChange;
          
          // Slightly update historical last item to keep in sync
          const nextHistory = [...idx.history];
          if (nextHistory.length > 0) {
            nextHistory[nextHistory.length - 1] = Math.round(nextPrice * 100) / 100;
          }

          return {
            ...idx,
            price: Math.round(nextPrice * 100) / 100,
            change: Math.round(nextChange * 100) / 100,
            changePercent: Math.round((nextChange / (idx.price - idx.change)) * 10000) / 100,
            history: nextHistory,
          };
        })
      );

      // Simulate minor stock ticker fluents
      setStocks((prev) =>
        prev.map((stock) => {
          const movePercent = (Math.random() - 0.5) * 0.06; // -0.03% to +0.03%
          const priceChange = stock.price * movePercent;
          const nextPrice = Math.max(5, stock.price + priceChange);
          const nextChange = stock.change + priceChange;

          return {
            ...stock,
            price: Math.round(nextPrice * 100) / 100,
            change: Math.round(nextChange * 100) / 100,
            changePercent: Math.round((nextChange / (stock.price - stock.change)) * 10000) / 100,
          };
        })
      );

      // Simulate minor bullion price fluctuations (Precious metals flip by small amounts)
      setMetals((prev) =>
        prev.map((m) => {
          const delta = m.id === 'silver' 
            ? Math.round((Math.random() - 0.5) * 0.4 * 100) / 100   // small silver fraction
            : Math.round((Math.random() - 0.5) * 12);               // gold rupees change
          
          const nextPrice = Math.max(1, m.pricePerGram + delta);
          const nextChange = m.change + delta;

          const nextHistory = [...m.history];
          if (nextHistory.length > 0) {
            nextHistory[nextHistory.length - 1].value = Math.round(nextPrice * 100) / 100;
          }

          return {
            ...m,
            pricePerGram: Math.round(nextPrice * 100) / 100,
            change: Math.round(nextChange * 100) / 100,
            changePercent: Math.round((nextChange / (m.pricePerGram - m.change)) * 10000) / 100,
            history: nextHistory,
          };
        })
      );
    }, 4500); // Trigger ticker updates every 4.5 seconds

    return () => clearInterval(liveUpdateInterval);
  }, []);

  // Soft refresh button handler for weather
  const handleRefreshWeather = () => {
    setIsRefreshingWeather(true);
    setTimeout(() => {
      setWeather((prev) => {
        // Mock minor random weather variations
        const nextTemp = 32 + Math.floor(Math.random() * 3);
        const nextCondition = Math.random() > 0.6 ? 'Cloudy' : 'Sunny';
        const nextHumidity = 58 + Math.floor(Math.random() * 8);
        return {
          ...prev,
          temp: nextTemp,
          condition: nextCondition,
          humidity: nextHumidity,
          aqi: 40 + Math.floor(Math.random() * 12),
        };
      });
      setIsRefreshingWeather(false);
    }, 800);
  };

  // Star Watchlist toggler
  const handleToggleWatchlist = (symbol: string) => {
    setWatchlist((prev) => {
      if (prev.includes(symbol)) {
        return prev.filter((s) => s !== symbol);
      } else {
        return [...prev, symbol];
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-neutral-950 text-neutral-800 dark:text-neutral-200 transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Dynamic Nav Header */}
        <Header
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode(!darkMode)}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        {/* Tab Selection Area Container */}
        <main className="min-h-[450px]">
          {activeTab === 'weather' && (
            <WeatherTab
              weather={weather}
              hourly={hourly}
              daily={daily}
              onRefresh={handleRefreshWeather}
              isRefreshing={isRefreshingWeather}
            />
          )}

          {activeTab === 'markets' && (
            <MarketsTab
              indices={indices}
              stocks={stocks}
              watchlist={watchlist}
              onToggleWatchlist={handleToggleWatchlist}
            />
          )}

          {activeTab === 'metals' && (
            <MetalsTab
              metals={metals}
            />
          )}
        </main>

        {/* Simple Human-Centered Footer Guidelines */}
        <footer className="pt-8 border-t border-neutral-200 dark:border-neutral-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-sans text-gray-400 dark:text-neutral-500">
          <div>
            <span>© 2026 Coimbatore Daily Tracker. Created with local precision.</span>
          </div>
          <div className="flex gap-4">
            <span className="font-mono">IST / UTC+5:30</span>
            <span className="font-medium text-emerald-500 dark:text-emerald-400">● Connection Live</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
