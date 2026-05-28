import { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Globe, 
  Briefcase, 
  Star,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';
import { StockIndex, StockItem } from '../types';
import InteractiveChart from './InteractiveChart';

interface MarketsTabProps {
  indices: StockIndex[];
  stocks: StockItem[];
  watchlist: string[];
  onToggleWatchlist: (symbol: string) => void;
}

export default function MarketsTab({
  indices,
  stocks,
  watchlist,
  onToggleWatchlist,
}: MarketsTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | 'Indian' | 'Global'>('All');
  const [selectedIndexId, setSelectedIndexId] = useState<string>('nifty_50');
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState<'All' | 'Watchlist'>('All');

  const selectedIndex = indices.find((idx) => idx.id === selectedIndexId) || indices[0];

  const filteredIndices = indices.filter((idx) => {
    if (selectedCategory === 'All') return true;
    return idx.category === selectedCategory;
  });

  const filteredStocks = stocks.filter((stock) => {
    const matchesSearch = stock.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          stock.symbol.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (stockFilter === 'Watchlist') {
      return matchesSearch && watchlist.includes(stock.symbol);
    }
    return matchesSearch;
  });

  // Convert number list index history into { label, value } points for the Chart
  const getChartData = (indexObj: StockIndex) => {
    const totalPoints = indexObj.history.length;
    return indexObj.history.map((val, idx) => {
      // Create hypothetical dates starting 30 days back
      const d = new Date();
      d.setDate(d.getDate() - (totalPoints - idx));
      const formattedDate = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
      return {
        label: formattedDate,
        value: val,
      };
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Index Selector Categories */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-neutral-100 font-sans">Indices & Global Markets</h2>
          <p className="text-xs text-gray-400 dark:text-neutral-500 font-sans">Live tracking and performance index benchmarks.</p>
        </div>
        
        <div className="flex bg-gray-100 dark:bg-neutral-800 p-1 rounded-xl self-start">
          {(['All', 'Indian', 'Global'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-sans font-medium transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-white dark:bg-neutral-900 text-gray-900 dark:text-white shadow-xs'
                  : 'text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Index Cards Slider / Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredIndices.map((idx) => {
          const isPositive = idx.change >= 0;
          const isSelected = idx.id === selectedIndexId;

          return (
            <button
              key={idx.id}
              onClick={() => setSelectedIndexId(idx.id)}
              className={`text-left p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
                isSelected
                  ? 'bg-white dark:bg-neutral-900 border-indigo-400 dark:border-indigo-500 shadow-sm ring-1 ring-indigo-400/50'
                  : 'bg-white dark:bg-neutral-900 border-neutral-100 dark:border-neutral-800/80 hover:border-gray-200 dark:hover:border-neutral-700'
              }`}
            >
              {/* Highlight bar for selected indices */}
              {isSelected && (
                <div className="absolute top-0 inset-x-0 h-[3px] bg-indigo-500 dark:bg-indigo-400" />
              )}
              
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-gray-400 dark:text-gray-500">
                  {idx.category}
                </span>
                <span className={`p-1 rounded-md text-xs font-semibold font-mono flex items-center gap-0.5 ${
                  isPositive 
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10' 
                    : 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10'
                }`}>
                  {isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                  {isPositive ? '+' : ''}{idx.changePercent.toFixed(2)}%
                </span>
              </div>

              <h3 className="font-semibold text-gray-800 dark:text-neutral-100 text-sm font-sans line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {idx.name}
              </h3>

              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-base font-bold font-mono text-gray-900 dark:text-white">
                  {idx.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="mt-1 flex items-center justify-between">
                <span className={`text-[10px] font-mono ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {isPositive ? '+' : ''}{idx.change.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </span>
                <span className="text-[9px] text-gray-400 dark:text-gray-500 font-sans">Click to analyze</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Index Chart Block */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800/60 rounded-3xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold font-sans text-gray-800 dark:text-neutral-200">
              {selectedIndex.name} Performance
            </h3>
            <span className="text-[10px] font-sans text-gray-400 dark:text-neutral-500">
              (Last 30 trading days)
            </span>
          </div>
          <span className="text-xs font-mono font-medium text-gray-500 dark:text-neutral-400 bg-gray-100 dark:bg-neutral-800 px-2 py-0.5 rounded-md">
            Value in INR
          </span>
        </div>

        <div className="h-[220px]">
          <InteractiveChart
            data={getChartData(selectedIndex)}
            color={selectedIndex.change >= 0 ? 'emerald' : 'rose'}
            yAxisLabel={`${selectedIndex.name} Index`}
          />
        </div>
      </div>

      {/* Stock Watchlist Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <div>
            <h3 className="text-sm font-semibold font-sans text-gray-800 dark:text-neutral-200">Key NSE/BSE Equity Stocks</h3>
            <p className="text-xs text-gray-400 dark:text-neutral-500 font-sans">Simulated real-time tracking for major Indian bluechips.</p>
          </div>

          <div className="flex bg-gray-100 dark:bg-neutral-800 p-1 rounded-xl self-start">
            <button
              onClick={() => setStockFilter('All')}
              className={`px-3 py-1 rounded-lg text-xs font-sans font-medium transition-all cursor-pointer ${
                stockFilter === 'All'
                  ? 'bg-white dark:bg-neutral-900 text-gray-900 dark:text-white shadow-xs'
                  : 'text-gray-500 dark:text-neutral-400'
              }`}
            >
              All Stocks
            </button>
            <button
              onClick={() => setStockFilter('Watchlist')}
              className={`px-3 py-1 rounded-lg text-xs font-sans font-medium transition-all cursor-pointer flex items-center gap-1 ${
                stockFilter === 'Watchlist'
                  ? 'bg-white dark:bg-neutral-900 text-gray-900 dark:text-white shadow-xs'
                  : 'text-gray-500 dark:text-neutral-400'
              }`}
            >
              <Star size={11} className="fill-amber-400 text-amber-500" />
              Watchlist ({watchlist.length})
            </button>
          </div>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-neutral-500" size={16} />
          <input
            type="text"
            placeholder="Search stock symbol or company name (e.g. RELIANCE, TCS)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-sm text-gray-800 dark:text-neutral-200 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-sans shadow-2xs"
          />
        </div>

        {/* Stock list container */}
        {filteredStocks.length === 0 ? (
          <div className="py-8 text-center bg-gray-50 dark:bg-neutral-900/40 border border-neutral-100 dark:border-neutral-800/80 rounded-2xl">
            <Info size={24} className="mx-auto text-gray-400 dark:text-neutral-500 mb-2" />
            <span className="text-sm text-gray-500 dark:text-neutral-400 font-sans">
              No matching stocks found in {stockFilter === 'Watchlist' ? 'Watchlist' : 'Markets'} database
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredStocks.map((stock) => {
              const worksInWatchlist = watchlist.includes(stock.symbol);
              const isPositive = stock.change >= 0;

              return (
                <div
                  key={stock.symbol}
                  className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800/80 rounded-xl p-4 flex items-center justify-between hover:border-gray-200 dark:hover:border-neutral-700 transition-colors shadow-2xs"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => onToggleWatchlist(stock.symbol)}
                      className="text-gray-300 dark:text-neutral-600 hover:text-amber-500 dark:hover:text-amber-400 transition-colors cursor-pointer"
                    >
                      <Star
                        size={16}
                        className={worksInWatchlist ? 'fill-amber-400 text-amber-500' : ''}
                      />
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-xs text-gray-800 dark:text-neutral-200">
                          {stock.symbol}
                        </span>
                        <span className="text-[9px] font-sans px-1.5 py-0.5 rounded-sm bg-neutral-100 dark:bg-neutral-800 text-gray-500 dark:text-neutral-400 font-medium">
                          NSE/BSE
                        </span>
                      </div>
                      <span className="block text-[11px] font-sans text-gray-400 dark:text-neutral-500 truncate max-w-[140px] sm:max-w-xs mt-0.5">
                        {stock.name}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="block font-mono font-bold text-xs text-gray-900 dark:text-white">
                      ₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className={`inline-flex items-center text-[10px] font-mono font-medium ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {isPositive ? '+' : ''}{stock.change.toFixed(2)} ({isPositive ? '+' : ''}{stock.changePercent.toFixed(2)}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}
