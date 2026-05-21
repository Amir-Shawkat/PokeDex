import React, { useState, useEffect, useContext } from 'react';
import { AppContext, AppProvider } from './context/AppContext';
import { Search, Trophy, Sparkles, Home, Menu, X, Swords } from 'lucide-react';
import ThemeToggle from './components/ThemeToggle';
import PokemonCard from './components/PokemonCard';
import PokemonModal from './components/PokemonModal';
import Pagination from './components/Pagination';
import BattleArena from './components/BattleArena';
import Loader from './components/Loader';

const AppContent = () => {
  const {
    theme,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    currentPage,
    setCurrentPage,
    itemsPerPage,
  } = useContext(AppContext);

  // Pokemon lists
  const [currentPagePokemon, setCurrentPagePokemon] = useState([]);
  const [allPokemonIndex, setAllPokemonIndex] = useState([]);
  
  // Loading & error states
  const [initialLoading, setInitialLoading] = useState(true);
  const [pageLoading, setPageLoading] = useState(false);
  const [error, setError] = useState(null);

  // Selected Pokemon for Modal
  const [selectedPokemon, setSelectedPokemon] = useState(null);

  // Search input temp state (for debouncing)
  const [searchInputValue, setSearchInputValue] = useState('');

  // Mobile menu toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Total items count for pagination
  const [totalCount, setTotalCount] = useState(0);

  // Debouncing Search Input
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(searchInputValue);
      setCurrentPage(1); // Reset to page 1 on search change
    }, 450); // 450ms debounce time

    return () => clearTimeout(timer);
  }, [searchInputValue, setSearchQuery, setCurrentPage]);

  // Sync temp search with global query (if reset elsewhere)
  useEffect(() => {
    setSearchInputValue(searchQuery);
  }, [searchQuery]);

  // 1. Fetch full index of Pokemon names/URLs on mount (used for search indexing)
  useEffect(() => {
    const fetchAllPokemonIndex = async () => {
      try {
        setInitialLoading(true);
        const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1025&offset=0');
        if (!res.ok) throw new Error('Failed to fetch pokemon index');
        const data = await res.json();
        setAllPokemonIndex(data.results);
        setTotalCount(data.count);
      } catch (err) {
        console.error(err);
        setError('Error initializing Pokédex. Please check your connection.');
      } finally {
        setInitialLoading(false);
      }
    };
    fetchAllPokemonIndex();
  }, []);

  // 2. Fetch current page of Pokemon (when search is empty)
  useEffect(() => {
    if (activeTab !== 'home' || searchQuery.trim() !== '') return;

    const fetchPagePokemon = async () => {
      try {
        setPageLoading(true);
        const offset = (currentPage - 1) * itemsPerPage;
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${itemsPerPage}&offset=${offset}`);
        if (!res.ok) throw new Error('Failed to fetch page data');
        const data = await res.json();
        setCurrentPagePokemon(data.results);
      } catch (err) {
        console.error(err);
        setError('Error loading page. Please refresh.');
      } finally {
        setPageLoading(false);
      }
    };

    fetchPagePokemon();
  }, [currentPage, activeTab, searchQuery, itemsPerPage]);

  // Calculate search results & paginated subset
  const getFilteredPokemon = () => {
    if (!searchQuery.trim()) {
      return {
        list: currentPagePokemon,
        totalPages: Math.ceil(1025 / itemsPerPage), // total pages out of 1025 pokemons
      };
    }

    const q = searchQuery.toLowerCase().trim();
    const filtered = allPokemonIndex.filter((p) => p.name.includes(q));
    const totalPages = Math.ceil(filtered.length / itemsPerPage);

    // Paginate search results
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginated = filtered.slice(startIndex, startIndex + itemsPerPage);

    return {
      list: paginated,
      totalPages: Math.max(1, totalPages),
    };
  };

  const { list: displayedPokemon, totalPages } = getFilteredPokemon();

  // Reset all search filters
  const handleClearSearch = () => {
    setSearchInputValue('');
    setSearchQuery('');
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors duration-300">
      
      {/* Header / Navbar */}
      <header className="sticky top-0 z-30 w-full border-b border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <div 
            onClick={() => { setActiveTab('home'); handleClearSearch(); }}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="relative w-9 h-9 rounded-full bg-red-500 border-2 border-slate-900 overflow-hidden flex flex-col group-hover:rotate-180 transition-transform duration-500 shadow-md">
              <div className="w-full h-1/2 bg-red-500 border-b border-slate-900"></div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border border-slate-900 bg-white shadow flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-800 animate-pulse"></div>
              </div>
            </div>
            <h1 className="text-xl font-black tracking-wider uppercase select-none">
              <span className="text-red-500">Poké</span>
              <span className="text-slate-800 dark:text-white">Dex</span>
            </h1>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => setActiveTab('home')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'home'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-md scale-105'
                  : 'text-slate-650 dark:text-slate-350 hover:bg-slate-200/50 dark:hover:bg-slate-900/50'
              }`}
            >
              <Home className="w-4 h-4" />
              Home
            </button>
            <button
              onClick={() => setActiveTab('battle')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'battle'
                  ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-md shadow-red-500/10 scale-105'
                  : 'text-slate-650 dark:text-slate-350 hover:bg-slate-200/50 dark:hover:bg-slate-900/50'
              }`}
            >
              <Swords className="w-4 h-4" />
              Battle Arena
            </button>

            {/* Vertical Divider */}
            <div className="h-5 w-px bg-slate-200 dark:bg-slate-800"></div>

            {/* Theme Toggle */}
            <ThemeToggle />
          </nav>

          {/* Mobile menu toggle */}
          <div className="flex items-center gap-3 md:hidden">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-850 bg-white/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200/50 dark:border-slate-850 bg-white dark:bg-slate-950 px-4 py-4 space-y-3 shadow-xl animate-fade-in">
            <button
              onClick={() => { setActiveTab('home'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'home'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
              }`}
            >
              <Home className="w-4 h-4" />
              Home
            </button>
            <button
              onClick={() => { setActiveTab('battle'); setMobileMenuOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'battle'
                  ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white'
                  : 'text-slate-650 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-900'
              }`}
            >
              <Swords className="w-4 h-4" />
              Battle Arena
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {initialLoading ? (
          <Loader size="lg" fullscreen={true} />
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-center gap-4 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 font-bold border border-red-500/20 text-xl">!</div>
            <p className="font-semibold text-slate-700 dark:text-slate-300 max-w-md">{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="px-5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold shadow-md cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        ) : (
          <div className="animate-fade-in">
            {activeTab === 'home' ? (
              // Home / Pokédex view
              <div className="space-y-8">
                
                {/* Search & Intro Panel */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-3xl font-black text-slate-850 dark:text-white uppercase tracking-wider">
                      National Pokédex
                    </h2>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
                      Search, view stats, shiny forms, defenses, and battle teams.
                    </p>
                  </div>

                  {/* Search input with debounce */}
                  <div className="relative w-full md:w-80">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                      <Search className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      placeholder="Search by name..."
                      value={searchInputValue}
                      onChange={(e) => setSearchInputValue(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-sm font-semibold text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 transition-all shadow-sm"
                    />
                    {searchInputValue && (
                      <button
                        onClick={handleClearSearch}
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-250 cursor-pointer"
                        title="Clear Search"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Main Cards Grid */}
                {pageLoading ? (
                  <div className="py-20 flex items-center justify-center">
                    <Loader size="md" />
                  </div>
                ) : displayedPokemon.length > 0 ? (
                  <div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                      {displayedPokemon.map((poke) => (
                        <PokemonCard
                          key={poke.name}
                          pokemonName={poke.name}
                          pokemonUrl={poke.url}
                          onClick={(pokemonData) => setSelectedPokemon(pokemonData)}
                        />
                      ))}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <Pagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={(page) => {
                          setCurrentPage(page);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      />
                    )}
                  </div>
                ) : (
                  <div className="text-center py-20 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-white/20 dark:bg-slate-950/20 max-w-lg mx-auto">
                    <p className="text-lg font-bold text-slate-500 dark:text-slate-400">No Pokémon found matching "{searchQuery}"</p>
                    <button
                      onClick={handleClearSearch}
                      className="mt-4 px-4 py-2 bg-red-500 hover:bg-red-650 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition-all cursor-pointer"
                    >
                      Clear Search Filter
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // Battle Arena View
              <BattleArena />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200/50 dark:border-slate-850 bg-white/40 dark:bg-slate-950/40 py-6 text-center text-xs font-semibold text-slate-400 dark:text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Pokédex Arena. Powered by PokéAPI.</p>
          <div className="flex gap-4">
            <span className="cursor-pointer hover:text-slate-650 dark:hover:text-slate-350 transition-colors">Terms</span>
            <span className="cursor-pointer hover:text-slate-650 dark:hover:text-slate-350 transition-colors">Privacy</span>
            <span className="cursor-pointer hover:text-slate-650 dark:hover:text-slate-350 transition-colors">Contact</span>
          </div>
        </div>
      </footer>

      {/* Details Modal */}
      {selectedPokemon && (
        <PokemonModal
          pokemon={selectedPokemon}
          onClose={() => setSelectedPokemon(null)}
        />
      )}

    </div>
  );
};

// Main App wrapper supplying the provider
function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
