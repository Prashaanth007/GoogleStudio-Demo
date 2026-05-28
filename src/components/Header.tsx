import { useState, useEffect } from 'react';
import { Sun, Moon, Calendar, Clock, MapPin } from 'lucide-react';

interface HeaderProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  activeTab: 'weather' | 'markets' | 'metals';
  onTabChange: (tab: 'weather' | 'markets' | 'metals') => void;
}

export default function Header({
  darkMode,
  onToggleDarkMode,
  activeTab,
  onTabChange,
}: HeaderProps) {
  const [localTime, setLocalTime] = useState<string>('');

  // Update clock relative to Chennai / Coimbatore (IST UTC+5:30)
  useEffect(() => {
    const updateTime = () => {
      // Create formatter in IST
      const options: Intl.DateTimeFormatOptions = {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      };
      const formatter = new Intl.DateTimeFormat('en-IN', options);
      setLocalTime(formatter.format(new Date()));
    };

    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  const tabs = [
    { id: 'weather', name: 'Coimbatore Weather' },
    { id: 'markets', name: 'Stock Markets' },
    { id: 'metals', name: 'Precious Metals' },
  ] as const;

  return (
    <header className="space-y-6">
      {/* Top Brand Block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2 border-b border-gray-100 dark:border-neutral-800/80">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm shadow-indigo-500/30">
            C
          </div>
          <div>
            <h1 className="text-base font-bold text-gray-900 dark:text-white font-sans tracking-tight">
              Coimbatore Daily Hub
            </h1>
            <p className="text-[10px] sm:text-xs font-sans text-gray-400 dark:text-neutral-500">
              Your weather, NSE indices & retail bullion command center.
            </p>
          </div>
        </div>

        {/* Realtime clock and toggle */}
        <div className="flex items-center gap-3">
          {/* Coimbatore Local Time Info Block */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800">
            <Clock size={13} className="text-gray-400 dark:text-neutral-500" />
            <span className="text-[10px] font-sans text-gray-500 dark:text-neutral-400 font-medium">IST:</span>
            <span className="text-[10px] font-mono text-gray-800 dark:text-neutral-200 font-semibold min-w-[70px]">
              {localTime || 'Calculating...'}
            </span>
          </div>

          {/* Theme Switcher Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800 text-gray-500 dark:text-gray-400 shadow-2xs transition-colors cursor-pointer"
            title="Toggle theme mode"
          >
            {darkMode ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div className="w-full overflow-x-auto select-none no-scrollbar">
        <div className="flex border-b border-neutral-200 dark:border-neutral-800 p-0.5 space-x-1 min-w-[320px]">
          {tabs.map((tab) => {
            const isTabActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex-1 py-3 text-center transition-all cursor-pointer border-b-2 hover:opacity-100 px-3 relative min-w-[100px] text-xs sm:text-sm font-sans font-medium ${
                  isTabActive
                    ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-gray-500 dark:text-neutral-500 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {tab.name}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
