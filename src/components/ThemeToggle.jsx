import React, { useContext } from 'react';
import { Sun, Moon } from 'lucide-react';
import { AppContext } from '../context/AppContext';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useContext(AppContext);

  return (
    <button
      onClick={toggleTheme}
      className="relative p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all duration-300 hover:scale-105 active:scale-95 shadow-sm focus:outline-none cursor-pointer overflow-hidden group"
      aria-label="Toggle Theme"
      id="theme-switcher-button"
    >
      <div className="relative w-5 h-5 flex items-center justify-center">
        {/* Sun Icon */}
        <span
          className={`absolute transform transition-all duration-500 ease-out ${
            theme === 'dark' 
              ? 'opacity-0 rotate-90 scale-50' 
              : 'opacity-100 rotate-0 scale-100'
          }`}
        >
          <Sun className="w-5 h-5 text-amber-500 fill-amber-500/20" />
        </span>

        {/* Moon Icon */}
        <span
          className={`absolute transform transition-all duration-500 ease-out ${
            theme === 'light' 
              ? 'opacity-0 -rotate-90 scale-50' 
              : 'opacity-100 rotate-0 scale-100'
          }`}
        >
          <Moon className="w-5 h-5 text-indigo-400 fill-indigo-400/20" />
        </span>
      </div>
    </button>
  );
};

export default ThemeToggle;
