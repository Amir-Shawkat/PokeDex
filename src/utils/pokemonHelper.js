/**
 * Capitalizes the first letter of a string
 */
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
};

/**
 * Formats height from decimeters to meters and feet/inches
 */
export const formatHeight = (heightDecimeters) => {
  if (heightDecimeters === undefined || heightDecimeters === null) return '';
  const meters = heightDecimeters / 10;
  const totalInches = (meters * 39.3701);
  const feet = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return `${meters.toFixed(1)} m (${feet}'${inches}")`;
};

/**
 * Formats weight from hectograms to kilograms and pounds
 */
export const formatWeight = (weightHectograms) => {
  if (weightHectograms === undefined || weightHectograms === null) return '';
  const kg = weightHectograms / 10;
  const lbs = (kg * 2.20462).toFixed(1);
  return `${kg.toFixed(1)} kg (${lbs} lbs)`;
};

/**
 * Returns type-specific styling classes for card background gradients,
 * badge styling, borders, and shadows.
 */
export const getTypeStyle = (type) => {
  const t = type ? type.toLowerCase() : 'normal';
  
  const styles = {
    normal: {
      bgGradient: 'bg-type-normal',
      badge: 'badge-normal',
      border: 'border-stone-300 dark:border-stone-700',
      text: 'text-stone-600 dark:text-stone-400',
      glow: 'shadow-[0_0_15px_rgba(168,168,120,0.35)]',
      accentColor: '#a8a878',
    },
    fire: {
      bgGradient: 'bg-type-fire',
      badge: 'badge-fire',
      border: 'border-orange-300 dark:border-orange-950/60',
      text: 'text-orange-500 dark:text-orange-400',
      glow: 'shadow-[0_0_15px_rgba(240,128,48,0.4)]',
      accentColor: '#f08030',
    },
    water: {
      bgGradient: 'bg-type-water',
      badge: 'badge-water',
      border: 'border-blue-300 dark:border-blue-950/60',
      text: 'text-blue-500 dark:text-blue-400',
      glow: 'shadow-[0_0_15px_rgba(104,144,240,0.4)]',
      accentColor: '#6890f0',
    },
    grass: {
      bgGradient: 'bg-type-grass',
      badge: 'badge-grass',
      border: 'border-emerald-300 dark:border-emerald-950/60',
      text: 'text-emerald-500 dark:text-emerald-400',
      glow: 'shadow-[0_0_15px_rgba(120,200,80,0.4)]',
      accentColor: '#78c850',
    },
    electric: {
      bgGradient: 'bg-type-electric',
      badge: 'badge-electric',
      border: 'border-yellow-300 dark:border-yellow-950/60',
      text: 'text-yellow-500 dark:text-yellow-400',
      glow: 'shadow-[0_0_15px_rgba(248,208,48,0.4)]',
      accentColor: '#f8d030',
    },
    ice: {
      bgGradient: 'bg-type-ice',
      badge: 'badge-ice',
      border: 'border-cyan-200 dark:border-cyan-950/60',
      text: 'text-cyan-500 dark:text-cyan-400',
      glow: 'shadow-[0_0_15px_rgba(152,216,216,0.4)]',
      accentColor: '#98d8d8',
    },
    fighting: {
      bgGradient: 'bg-type-fighting',
      badge: 'badge-fighting',
      border: 'border-red-300 dark:border-red-950/60',
      text: 'text-red-600 dark:text-red-400',
      glow: 'shadow-[0_0_15px_rgba(192,48,40,0.4)]',
      accentColor: '#c03028',
    },
    poison: {
      bgGradient: 'bg-type-poison',
      badge: 'badge-poison',
      border: 'border-purple-300 dark:border-purple-950/60',
      text: 'text-purple-500 dark:text-purple-400',
      glow: 'shadow-[0_0_15px_rgba(160,64,160,0.4)]',
      accentColor: '#a040a0',
    },
    ground: {
      bgGradient: 'bg-type-ground',
      badge: 'badge-ground',
      border: 'border-amber-300 dark:border-amber-950/60',
      text: 'text-amber-600 dark:text-amber-400',
      glow: 'shadow-[0_0_15px_rgba(224,192,104,0.4)]',
      accentColor: '#e0c068',
    },
    flying: {
      bgGradient: 'bg-type-flying',
      badge: 'badge-flying',
      border: 'border-indigo-200 dark:border-indigo-950/60',
      text: 'text-indigo-500 dark:text-indigo-400',
      glow: 'shadow-[0_0_15px_rgba(168,144,240,0.4)]',
      accentColor: '#a890f0',
    },
    psychic: {
      bgGradient: 'bg-type-psychic',
      badge: 'badge-psychic',
      border: 'border-pink-300 dark:border-pink-950/60',
      text: 'text-pink-500 dark:text-pink-400',
      glow: 'shadow-[0_0_15px_rgba(248,88,136,0.4)]',
      accentColor: '#f85888',
    },
    bug: {
      bgGradient: 'bg-type-bug',
      badge: 'badge-bug',
      border: 'border-lime-300 dark:border-lime-950/60',
      text: 'text-lime-500 dark:text-lime-400',
      glow: 'shadow-[0_0_15px_rgba(168,184,32,0.4)]',
      accentColor: '#a8b820',
    },
    rock: {
      bgGradient: 'bg-type-rock',
      badge: 'badge-rock',
      border: 'border-yellow-650/40 dark:border-yellow-950/60',
      text: 'text-yellow-700 dark:text-yellow-500',
      glow: 'shadow-[0_0_15px_rgba(184,160,56,0.4)]',
      accentColor: '#b8a038',
    },
    ghost: {
      bgGradient: 'bg-type-ghost',
      badge: 'badge-ghost',
      border: 'border-violet-300 dark:border-violet-950/60',
      text: 'text-violet-500 dark:text-violet-400',
      glow: 'shadow-[0_0_15px_rgba(112,88,152,0.4)]',
      accentColor: '#705898',
    },
    dragon: {
      bgGradient: 'bg-type-dragon',
      badge: 'badge-dragon',
      border: 'border-indigo-400 dark:border-indigo-950/60',
      text: 'text-indigo-600 dark:text-indigo-400',
      glow: 'shadow-[0_0_15px_rgba(112,56,248,0.4)]',
      accentColor: '#7038f8',
    },
    dark: {
      bgGradient: 'bg-type-dark',
      badge: 'badge-dark',
      border: 'border-slate-400 dark:border-slate-800',
      text: 'text-slate-500 dark:text-slate-400',
      glow: 'shadow-[0_0_15px_rgba(112,88,72,0.4)]',
      accentColor: '#705848',
    },
    steel: {
      bgGradient: 'bg-type-steel',
      badge: 'badge-steel',
      border: 'border-slate-300 dark:border-slate-700',
      text: 'text-slate-600 dark:text-slate-400',
      glow: 'shadow-[0_0_15px_rgba(184,184,208,0.4)]',
      accentColor: '#b8b8d0',
    },
    fairy: {
      bgGradient: 'bg-type-fairy',
      badge: 'badge-fairy',
      border: 'border-pink-200 dark:border-pink-950/60',
      text: 'text-pink-400 dark:text-pink-300',
      glow: 'shadow-[0_0_15px_rgba(238,153,172,0.4)]',
      accentColor: '#ee99ac',
    },
  };

  return styles[t] || styles.normal;
};
