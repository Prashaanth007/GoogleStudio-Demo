import { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Calculator, 
  Coins, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { MetalPrice } from '../types';
import InteractiveChart from './InteractiveChart';

interface MetalsTabProps {
  metals: MetalPrice[];
}

export default function MetalsTab({ metals }: MetalsTabProps) {
  // Calculator state
  const [selectedMetalId, setSelectedMetalId] = useState<string>('gold_22k');
  const [weight, setWeight] = useState<number>(8); // Default 8g (1 Sovereign)
  const [weightUnit, setWeightUnit] = useState<'grams' | 'sovereign'>('grams');
  const [makingChargesPercent, setMakingChargesPercent] = useState<number>(8); // standard making + wastage average %
  const [applyGst, setApplyGst] = useState<boolean>(true); // 3% GST in India

  // Chart selection State
  const [chartMetalId, setChartMetalId] = useState<string>('gold_22k');

  const selectedChartMetal = metals.find((m) => m.id === chartMetalId) || metals[0];

  // Helper values for calculator
  const calcMetal = metals.find((m) => m.id === selectedMetalId) || metals[0];
  
  // Gold 22K calculator behaves uniquely since 1 sovereign is exactly 8 grams of 22K gold
  let absoluteGrams = weight;
  if (selectedMetalId === 'gold_22k' && weightUnit === 'sovereign') {
    absoluteGrams = weight * 8;
  }

  const basePrice = absoluteGrams * calcMetal.pricePerGram;
  const makingChargesVal = (basePrice * makingChargesPercent) / 100;
  const subtotal = basePrice + makingChargesVal;
  const gstValue = applyGst ? (subtotal * 0.03) : 0;
  const grandTotal = subtotal + gstValue;

  // Handle calculator metal changes: if user selects Silver, make sure unit is grams
  const handleCalculatorMetalChange = (id: string) => {
    setSelectedMetalId(id);
    if (id !== 'gold_22k') {
      setWeightUnit('grams');
    }
  };

  const isGold22 = selectedMetalId === 'gold_22k';

  // Format historical price chart coordinates
  const getChartData = (metalObj: MetalPrice) => {
    return metalObj.history.map((pt) => {
      // Just parse date and format smoothly
      const dateParts = pt.date.split('-');
      const formattedDate = dateParts.length === 3 
        ? `${dateParts[2]} ${new Date(parseInt(dateParts[0]), parseInt(dateParts[1]) - 1, parseInt(dateParts[2])).toLocaleDateString('en-IN', { month: 'short' })}`
        : pt.date;
      return {
        label: formattedDate,
        value: pt.value,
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
      {/* Metals Headline Info */}
      <div>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-neutral-100 font-sans">Precious Metals Spot Prices</h2>
        <p className="text-xs text-gray-400 dark:text-neutral-500 font-sans">
          Accurate retail metal benchmarks in Coimbatore, Tamil Nadu. Quoted daily per gram.
        </p>
      </div>

      {/* Primary Metals Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {metals.map((metal) => {
          const isPositive = metal.change >= 0;
          const isSelectedChart = metal.id === chartMetalId;

          // Custom card titles
          let cardTitle = metal.name;
          let calculatedSovereignString = '';

          if (metal.id === 'gold_22k') {
            cardTitle = '22K Gold (Ornaments)';
            calculatedSovereignString = `₹${(metal.pricePerGram * 8).toLocaleString('en-IN')} / Sovereign (8g)`;
          } else if (metal.id === 'gold_24k') {
            cardTitle = '24K Gold (Pure Bar)';
            calculatedSovereignString = `₹${(metal.pricePerGram * 10).toLocaleString('en-IN')} / 10 Grams`;
          } else if (metal.id === 'silver') {
            cardTitle = 'Silver (99.9% Pure)';
            calculatedSovereignString = `₹${(metal.pricePerGram * 1000).toLocaleString('en-IN')} / 1 Kilogram`;
          }

          return (
            <button
              key={metal.id}
              onClick={() => setChartMetalId(metal.id)}
              className={`text-left p-5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
                isSelectedChart
                  ? 'bg-white dark:bg-neutral-900 border-indigo-400 dark:border-indigo-500 shadow-sm ring-1 ring-indigo-400/50'
                  : 'bg-white dark:bg-neutral-900 border-neutral-100 dark:border-neutral-800/80 hover:border-gray-200 dark:hover:border-neutral-700'
              }`}
            >
              {isSelectedChart && (
                <div className="absolute top-0 inset-x-0 h-[3px] bg-indigo-500 dark:bg-indigo-400" />
              )}

              <div className="flex justify-between items-start mb-2">
                <span className="p-1 px-2.5 rounded-lg bg-yellow-50 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 text-[10px] font-bold font-sans uppercase">
                  {metal.purity} Purity
                </span>
                <span className={`p-1 rounded-md text-xs font-semibold font-mono flex items-center gap-0.5 ${
                  isPositive 
                    ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10' 
                    : 'text-rose-500 bg-rose-50 dark:bg-rose-500/10'
                }`}>
                  {isPositive ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                  {isPositive ? '+' : ''}{metal.changePercent.toFixed(2)}%
                </span>
              </div>

              <h3 className="font-semibold text-gray-800 dark:text-neutral-100 text-sm font-sans">
                {cardTitle}
              </h3>

              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-2xl font-bold font-mono text-gray-900 dark:text-white">
                  ₹{metal.pricePerGram.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-gray-400 dark:text-gray-500 font-sans">
                  / Gram
                </span>
              </div>

              {calculatedSovereignString && (
                <p className="text-xs font-medium font-mono text-gray-500 dark:text-neutral-400 mt-2 bg-neutral-50 dark:bg-neutral-800/50 py-1.5 px-2.5 rounded-lg border border-neutral-100 dark:border-neutral-800/80">
                  {calculatedSovereignString}
                </p>
              )}

              <div className="mt-4 flex items-center justify-between">
                <span className={`text-[10px] font-mono ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {isPositive ? 'Market Up' : 'Market Down'} (₹{Math.abs(metal.change)}/g)
                </span>
                <span className="text-[9px] text-gray-400 dark:text-gray-500 font-sans">Analyze trend</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Metal Historical Chart */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800/60 rounded-3xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-semibold font-sans text-gray-800 dark:text-neutral-200">
              Coimbatore Price Trend - {selectedChartMetal.name}
            </h3>
            <p className="text-[11px] text-gray-400 dark:text-neutral-500 font-sans">
              Daily trend analysis (Gold & Silver rates fluctuation over time).
            </p>
          </div>

          <div className="flex bg-gray-100 dark:bg-neutral-800 p-1 rounded-xl self-start">
            {metals.map((m) => (
              <button
                key={m.id}
                onClick={() => setChartMetalId(m.id)}
                className={`px-3 py-1 rounded-lg text-xs font-sans font-medium transition-all cursor-pointer ${
                  chartMetalId === m.id
                    ? 'bg-white dark:bg-neutral-900 text-gray-900 dark:text-white shadow-xs'
                    : 'text-gray-500 dark:text-neutral-400'
                }`}
              >
                {m.id === 'gold_22k' ? 'Gold 22K' : m.id === 'gold_24k' ? 'Gold 24K' : 'Silver'}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[220px]">
          <InteractiveChart
            data={getChartData(selectedChartMetal)}
            color="emerald"
            prefix="₹"
            suffix=" /g"
            yAxisLabel="Retail Cost Per Gram"
          />
        </div>
      </div>

      {/* Gold & Silver Jeweller's Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Calculator Control Box */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800/60 rounded-3xl p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2 pb-1 border-b border-neutral-100 dark:border-neutral-800/60">
            <Calculator className="text-indigo-500" size={18} />
            <h3 className="text-sm font-semibold font-sans text-gray-800 dark:text-neutral-200">Jewelry Cost Calculator</h3>
          </div>

          {/* Metal Selection */}
          <div className="space-y-2">
            <span className="text-xs font-semibold font-sans text-gray-500 dark:text-neutral-400 block">Select Metal Type</span>
            <div className="grid grid-cols-3 gap-2">
              {metals.map((m) => (
                <button
                  key={m.id}
                  onClick={() => handleCalculatorMetalChange(m.id)}
                  className={`py-2 px-3 rounded-xl border text-xs font-sans font-medium text-center transition-all cursor-pointer ${
                    selectedMetalId === m.id
                      ? 'bg-indigo-50/60 border-indigo-400 dark:bg-indigo-950/20 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 font-semibold'
                      : 'border-neutral-200 dark:border-neutral-800 bg-transparent text-gray-500 hover:border-gray-300 dark:hover:border-neutral-700'
                  }`}
                >
                  {m.id === 'gold_22k' ? 'Gold 22K' : m.id === 'gold_24k' ? 'Gold 24K' : 'Silver'}
                </button>
              ))}
            </div>
          </div>

          {/* Weight Selection with Sovereign option toggle */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold font-sans text-gray-500 dark:text-neutral-400">Weight input</span>
              {isGold22 && (
                <div className="flex bg-neutral-100 dark:bg-neutral-800 p-0.5 rounded-lg text-[10px]">
                  <button
                    onClick={() => setWeightUnit('grams')}
                    className={`px-2 py-0.5 rounded-md font-sans font-medium cursor-pointer ${
                      weightUnit === 'grams'
                        ? 'bg-white dark:bg-neutral-900 text-gray-900 dark:text-white'
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    Grams
                  </button>
                  <button
                    onClick={() => {
                      setWeightUnit('sovereign');
                      setWeight(1); // Set to 1 sovereign by default instead of e.g. 8
                    }}
                    className={`px-2 py-0.5 rounded-md font-sans font-medium cursor-pointer ${
                      weightUnit === 'sovereign'
                        ? 'bg-white dark:bg-neutral-900 text-gray-900 dark:text-white'
                        : 'text-gray-400 hover:text-gray-600'
                    }`}
                  >
                    Sovereign (Savan)
                  </button>
                </div>
              )}
            </div>

            <div className="relative">
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={weight || ''}
                onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                className="w-full pl-4 pr-16 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-sm text-gray-800 dark:text-neutral-200 font-mono focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-sans font-semibold text-gray-400 uppercase">
                {weightUnit === 'sovereign' ? 'Savan (8g)' : 'Grams'}
              </span>
            </div>
          </div>

          {/* Making / wastage charges */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold font-sans text-gray-500 dark:text-neutral-400">Making & Wastage Charges</span>
              <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">{makingChargesPercent}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              value={makingChargesPercent}
              onChange={(e) => setMakingChargesPercent(parseInt(e.target.value))}
              className="w-full h-1.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <span className="block text-[10px] text-gray-400 dark:text-neutral-500 font-sans leading-snug">
              Average ornament wastage standard in Coimbatore (Cross Cut / Oppanakara Street) ranges from 4% to 12%. Click bars/mints have 0% to 2%.
            </span>
          </div>

          {/* Indian Tax Option */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/40 border border-neutral-100 dark:border-neutral-800/80">
            <div>
              <span className="block text-xs font-semibold font-sans text-gray-600 dark:text-neutral-200">Include GST (3%)</span>
              <span className="block text-[10px] text-gray-400 dark:text-neutral-500 font-sans mt-0.5">Customary government metal purchase levy</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer select-none">
              <input
                type="checkbox"
                checked={applyGst}
                onChange={(e) => setApplyGst(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-neutral-200 dark:bg-neutral-700 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-500"></div>
            </label>
          </div>
        </div>

        {/* Invoice Summary Output */}
        <div className="bg-indigo-50/25 dark:bg-neutral-900 border border-indigo-100/30 dark:border-neutral-800/60 rounded-3xl p-6 flex flex-col justify-between h-full min-h-[350px]">
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest font-sans text-indigo-600 dark:text-indigo-400">
              Estimated Billing Invoice
            </h4>

            {/* Calculations Breakdown */}
            <div className="space-y-3 font-sans text-xs">
              <div className="flex items-center justify-between py-2 border-b border-indigo-100/10 dark:border-neutral-800/60">
                <span className="text-gray-500 dark:text-neutral-400">Asset Selection</span>
                <span className="font-semibold text-gray-800 dark:text-neutral-200 text-right">
                  {calcMetal.name} ({calcMetal.purity})
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-indigo-100/10 dark:border-neutral-800/60">
                <span className="text-gray-500 dark:text-neutral-400">Weight calculated</span>
                <span className="font-semibold text-gray-800 dark:text-neutral-200">
                  {absoluteGrams.toFixed(3)} Grams
                  {weightUnit === 'sovereign' && selectedMetalId === 'gold_22k' && (
                    <span className="text-[10px] text-indigo-500 font-mono block">
                      ({weight} Sovereign × 8g)
                    </span>
                  )}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-indigo-100/10 dark:border-neutral-800/60">
                <span className="text-gray-500 dark:text-neutral-400">Base Metal Value</span>
                <span className="font-mono font-medium text-gray-800 dark:text-neutral-200">
                  ₹{basePrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-indigo-100/10 dark:border-neutral-800/60">
                <span className="text-gray-500 dark:text-neutral-400">Wastage / Making Cost ({makingChargesPercent}%)</span>
                <span className="font-mono font-medium text-gray-800 dark:text-neutral-200">
                  + ₹{makingChargesVal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              {applyGst && (
                <div className="flex items-center justify-between py-2 border-b border-indigo-100/10 dark:border-neutral-800/60">
                  <span className="text-gray-500 dark:text-neutral-400">GST (3.0%)</span>
                  <span className="font-mono font-medium text-gray-800 dark:text-neutral-200">
                    + ₹{gstValue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-dashed border-indigo-200/40 dark:border-neutral-800">
            <div className="flex items-baseline justify-between mb-4">
              <span className="text-sm font-semibold font-sans text-gray-800 dark:text-neutral-200">Total Payable Value:</span>
              <span className="text-2xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
                ₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
            </div>

            <div className="flex gap-2 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 text-[10px] font-sans text-amber-600 dark:text-amber-400 leading-normal">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>
                Note: Standard Coimbatore jewelers add varying percentages for stone charges and silver wastage. This estimation serves as a highly reliable visual benchmark based on Coimbatore retail bullion spot prices.
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
