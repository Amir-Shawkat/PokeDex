import React, { useState, useEffect } from 'react';
import { getTypeStyle, capitalize } from '../utils/pokemonHelper';

const PokemonCard = ({ pokemonName, pokemonUrl, onClick, fetchedPokemon }) => {
  const [pokemon, setPokemon] = useState(fetchedPokemon || null);
  const [loading, setLoading] = useState(!fetchedPokemon);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (fetchedPokemon) {
      setPokemon(fetchedPokemon);
      setLoading(false);
      return;
    }

    let isMounted = true;
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const res = await fetch(pokemonUrl);
        if (!res.ok) throw new Error('Failed to fetch details');
        const data = await res.json();
        
        if (isMounted) {
          setPokemon(data);
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        if (isMounted) {
          setError(true);
          setLoading(false);
        }
      }
    };

    fetchDetails();

    return () => {
      isMounted = false;
    };
  }, [pokemonUrl, fetchedPokemon]);

  // Render Skeleton Loader
  if (loading) {
    return (
      <div className="w-full h-[280px] rounded-2xl border border-slate-200/60 dark:border-slate-800/60 bg-white/20 dark:bg-slate-900/25 backdrop-blur-md p-5 flex flex-col justify-between animate-pulse">
        <div className="flex justify-between items-center">
          <div className="h-4 w-12 bg-slate-300 dark:bg-slate-700 rounded-md"></div>
          <div className="h-4 w-16 bg-slate-300 dark:bg-slate-700 rounded-md"></div>
        </div>
        <div className="w-28 h-28 mx-auto my-3 bg-slate-300 dark:bg-slate-700 rounded-full"></div>
        <div className="space-y-2">
          <div className="h-6 w-2/3 mx-auto bg-slate-300 dark:bg-slate-700 rounded-md"></div>
          <div className="flex justify-center gap-1.5 mt-2">
            <div className="h-5 w-12 bg-slate-300 dark:bg-slate-700 rounded-full"></div>
            <div className="h-5 w-12 bg-slate-300 dark:bg-slate-700 rounded-full"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !pokemon) {
    return (
      <div className="w-full h-[280px] rounded-2xl border border-red-200 dark:border-red-950 bg-red-50/10 dark:bg-red-950/10 p-5 flex flex-col items-center justify-center text-center gap-2">
        <p className="text-red-500 font-medium text-sm">Failed to load Pokémon</p>
        <span className="text-xs text-slate-400">{pokemonName}</span>
      </div>
    );
  }

  // Extract info
  const { id, name, types, sprites } = pokemon;
  const primaryType = types[0]?.type?.name || 'normal';
  const style = getTypeStyle(primaryType);
  
  // Format ID: e.g. 25 -> #0025
  const formattedId = `#${String(id).padStart(4, '0')}`;
  
  // Official artwork image URL
  const imgUrl = sprites.other['official-artwork']?.front_default || sprites.front_default;

  return (
    <div
      onClick={() => onClick && onClick(pokemon)}
      className={`relative w-full h-[290px] rounded-3xl border ${style.border} ${style.bgGradient} backdrop-blur-md p-5 flex flex-col justify-between hover:scale-[1.03] ${style.glow} hover:border-slate-400 dark:hover:border-slate-500 transition-all duration-300 ease-out cursor-pointer group overflow-hidden`}
    >
      {/* Decorative Pokeball Background */}
      <div className="absolute -right-8 -bottom-8 w-32 h-32 opacity-5 dark:opacity-10 group-hover:scale-110 group-hover:rotate-45 transition-transform duration-500 pointer-events-none">
        <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full text-slate-800 dark:text-white">
          <path d="M 50 0 A 50 50 0 0 0 0 50 A 50 50 0 0 0 50 100 A 50 50 0 0 0 100 50 A 50 50 0 0 0 50 0 z M 50 8 A 42 42 0 0 1 89.2 46 L 68 46 A 18 18 0 0 0 50 32 A 18 18 0 0 0 32 46 L 10.8 46 A 42 42 0 0 1 50 8 z M 32 54 A 18 18 0 0 0 50 68 A 18 18 0 0 0 68 54 L 89.2 54 A 42 42 0 0 1 50 92 A 42 42 0 0 1 10.8 54 L 32 54 z M 50 42 A 8 8 0 0 1 58 50 A 8 8 0 0 1 50 58 A 8 8 0 0 1 42 50 A 8 8 0 0 1 50 42 z" />
        </svg>
      </div>

      {/* Card Header (ID & Type Indicator) */}
      <div className="flex justify-between items-center z-10">
        <span className="text-xs font-extrabold tracking-widest text-slate-400 dark:text-slate-500/80 uppercase">
          {formattedId}
        </span>
        <span className="h-2 w-2 rounded-full bg-slate-400 dark:bg-slate-600 group-hover:animate-ping" style={{ backgroundColor: style.accentColor }}></span>
      </div>

      {/* Image container */}
      <div className="relative h-32 flex items-center justify-center my-1 z-10">
        {/* Glow behind image */}
        <div 
          className="absolute w-24 h-24 rounded-full blur-2xl opacity-20 dark:opacity-30 group-hover:opacity-40 group-hover:scale-110 transition-all duration-300"
          style={{ backgroundColor: style.accentColor }}
        ></div>
        <img
          src={imgUrl}
          alt={name}
          loading="lazy"
          className="h-28 w-28 object-contain transform group-hover:scale-110 group-hover:-translate-y-2 group-hover:animate-float transition-all duration-300"
        />
      </div>

      {/* Card Footer (Name & Badges) */}
      <div className="text-center space-y-2.5 z-10">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white group-hover:text-slate-900 dark:group-hover:text-white tracking-wide transition-colors">
          {capitalize(name)}
        </h3>
        
        <div className="flex justify-center items-center gap-1.5">
          {types.map((t) => {
            const badgeStyle = getTypeStyle(t.type.name);
            return (
              <span
                key={t.type.name}
                className={`px-3 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm border border-slate-950/5 dark:border-white/5 ${badgeStyle.badge}`}
              >
                {t.type.name}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PokemonCard;
