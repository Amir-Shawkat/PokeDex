import React, { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Theme state with localstorage caching
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Navigation state
  const [activeTab, setActiveTab] = useState('home');

  // Search state
  const [searchQuery, setSearchQuery] = useState('');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  // Cache state for fetched pokemon details to minimize API calls
  const [pokemonCache, setPokemonCache] = useState({});

  // Apply dark mode class to html element
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const cachePokemon = (pokemonData) => {
    if (!pokemonData || !pokemonData.name) return;
    setPokemonCache((prev) => ({
      ...prev,
      [pokemonData.name.toLowerCase()]: pokemonData,
      [pokemonData.id]: pokemonData,
    }));
  };

  const getCachedPokemon = (key) => {
    if (!key) return null;
    return pokemonCache[key.toString().toLowerCase()] || null;
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        activeTab,
        setActiveTab,
        searchQuery,
        setSearchQuery,
        currentPage,
        setCurrentPage,
        itemsPerPage,
        pokemonCache,
        cachePokemon,
        getCachedPokemon,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
