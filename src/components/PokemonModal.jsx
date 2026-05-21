import React, { useState, useEffect } from 'react';
import { X, Sparkles, Scale, Ruler, BrainCircuit, Swords } from 'lucide-react';
import { capitalize, getTypeStyle, formatHeight, formatWeight } from '../utils/pokemonHelper';
import { calculateTypeMatchups } from '../utils/typeRelations';

const PokemonModal = ({ pokemon, onClose }) => {
  const [showShiny, setShowShiny] = useState(false);
  const [weaknessInfo, setWeaknessInfo] = useState({ weaknesses: [], resistances: [], immunities: [] });

  useEffect(() => {
    if (pokemon) {
      // Calculate weaknesses and resistances based on types
      const typesList = pokemon.types.map((t) => t.type.name);
      const relations = calculateTypeMatchups(typesList);
      setWeaknessInfo(relations);
      // Reset shiny toggle on pokemon change
      setShowShiny(false);
    }
  }, [pokemon]);

  if (!pokemon) return null;

  const { id, name, types, stats, height, weight, abilities, base_experience } = pokemon;
  const primaryType = types[0]?.type?.name || 'normal';
  const typeStyle = getTypeStyle(primaryType);
  const formattedId = `#${String(id).padStart(4, '0')}`;

  // Image source: Official Artwork (default vs shiny)
  const regularImg = pokemon.sprites.other['official-artwork']?.front_default || pokemon.sprites.front_default;
  const shinyImg = pokemon.sprites.other['official-artwork']?.front_shiny || pokemon.sprites.front_shiny || regularImg;
  const activeImg = showShiny ? shinyImg : regularImg;

  // Max value for stat progress bars (stat values rarely exceed 255)
  const maxStatVal = 255;

  // Map stat names to short abbreviations & color themes
  const getStatInfo = (statName) => {
    const mapping = {
      hp: { label: 'HP', color: 'bg-red-500' },
      attack: { label: 'ATK', color: 'bg-orange-500' },
      defense: { label: 'DEF', color: 'bg-blue-500' },
      'special-attack': { label: 'SATK', color: 'bg-purple-500' },
      'special-defense': { label: 'SDEF', color: 'bg-emerald-500' },
      speed: { label: 'SPD', color: 'bg-pink-500' },
    };
    return mapping[statName] || { label: statName.toUpperCase(), color: 'bg-slate-500' };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-20 max-sm:p-5 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-md animate-fade-in">
      {/* Modal Container */}
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/50 shadow-2xl flex flex-col md:flex-row animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >

        {/* Left Side: Artwork & Quick Info */}
        <div className={`relative flex-1 p-6 md:p-8 flex flex-col items-center justify-center text-center ${typeStyle.bgGradient} border-b md:border-b-0 md:border-r border-slate-200/20 dark:border-slate-800/10 min-h-[450px] md:min-h-0`}>

          {/* Close button inside panel for mobile */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 md:hidden p-2 rounded-full bg-black/10 dark:bg-white/10 text-slate-800 dark:text-slate-200 hover:bg-black/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Glowing Aura */}
          <div
            className="absolute w-48 h-48 rounded-full blur-3xl opacity-30 dark:opacity-40 animate-pulse pointer-events-none"
            style={{ backgroundColor: typeStyle.accentColor }}
          ></div>

          {/* ID badge */}
          <span className="px-4 py-1 rounded-full bg-slate-900/10 dark:bg-white/10 text-xs font-black tracking-widest text-slate-700 dark:text-slate-300 backdrop-blur-md mb-2">
            {formattedId}
          </span>

          <h2 className="text-3xl font-extrabold text-slate-850 dark:text-white tracking-wide">
            {capitalize(name)}
          </h2>

          <div className="flex gap-2 my-3">
            {types.map((t) => {
              const badgeStyle = getTypeStyle(t.type.name);
              return (
                <span
                  key={t.type.name}
                  className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm ${badgeStyle.badge}`}
                >
                  {t.type.name}
                </span>
              );
            })}
          </div>

          {/* Big Sprite Image */}
          <div className="relative h-56 w-56 flex items-center justify-center my-4 group">
            <img
              src={activeImg}
              alt={name}
              className="h-48 w-48 object-contain transform group-hover:scale-105 transition-all duration-300 animate-float"
            />
          </div>

          {/* Shiny Toggle Slider */}
          <button
            onClick={() => setShowShiny(!showShiny)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border ${showShiny
              ? 'bg-amber-500 border-amber-400 text-white shadow-lg shadow-amber-500/25 animate-pulse'
              : 'bg-white/60 dark:bg-slate-900/60 border-slate-200 dark:border-slate-850 text-slate-600 dark:text-slate-350 hover:bg-white dark:hover:bg-slate-900'
              }`}
          >
            <Sparkles className={`w-4 h-4 ${showShiny ? 'animate-spin' : ''}`} />
            {showShiny ? 'Shiny Sprite' : 'Normal Sprite'}
          </button>
        </div>

        {/* Right Side: Tabular stats & strengths/weaknesses */}
        <div className="flex-[1.2] p-6 md:p-8 flex flex-col justify-between overflow-y-auto">
          {/* Close button for desktop */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 hidden md:block p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-650 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 hover:scale-105 active:scale-95 transition-all cursor-pointer z-10"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-6">

            {/* Grid profile (Weight, Height, Base EXP, Abilities) */}
            <div>
              <h3 className="text-sm font-black uppercase text-slate-450 dark:text-slate-500 tracking-wider mb-3">
                Profile
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200/50 dark:border-slate-800/50 bg-slate-50/40 dark:bg-slate-900/20">
                  <Ruler className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Height</p>
                    <p className="text-sm font-semibold text-slate-750 dark:text-slate-250">{formatHeight(height)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200/50 dark:border-slate-800/50 bg-slate-50/40 dark:bg-slate-900/20">
                  <Scale className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Weight</p>
                    <p className="text-sm font-semibold text-slate-750 dark:text-slate-250">{formatWeight(weight)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200/50 dark:border-slate-800/50 bg-slate-50/40 dark:bg-slate-900/20">
                  <BrainCircuit className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Abilities</p>
                    <p className="text-sm font-semibold text-slate-750 dark:text-slate-250 truncate max-w-[150px]">
                      {abilities.map(a => capitalize(a.ability.name)).join(', ')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200/50 dark:border-slate-800/50 bg-slate-50/40 dark:bg-slate-900/20">
                  <Swords className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400">Base Exp</p>
                    <p className="text-sm font-semibold text-slate-750 dark:text-slate-250">{base_experience || '---'} XP</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Base Stats Section */}
            <div>
              <h3 className="text-sm font-black uppercase text-slate-450 dark:text-slate-500 tracking-wider mb-3">
                Base Stats
              </h3>
              <div className="space-y-2">
                {stats.map((s) => {
                  const statInfo = getStatInfo(s.stat.name);
                  const percentage = Math.min(100, (s.base_stat / maxStatVal) * 100);

                  return (
                    <div key={s.stat.name} className="flex items-center gap-3">
                      <span className="w-10 text-xs font-bold text-slate-500 dark:text-slate-400">
                        {statInfo.label}
                      </span>
                      <span className="w-8 text-right text-xs font-bold text-slate-750 dark:text-slate-250">
                        {s.base_stat}
                      </span>
                      <div className="flex-1 h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ${statInfo.color}`}
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Defenses: Strengths, Weaknesses, and Immunities */}
            <div>
              <h3 className="text-sm font-black uppercase text-slate-450 dark:text-slate-500 tracking-wider mb-3">
                Defensive Matchups (Weaknesses)
              </h3>

              <div className="space-y-3">
                {/* 2x or 4x Weaknesses */}
                <div>
                  <p className="text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wide">Takes double damage from (2x / 4x):</p>
                  {weaknessInfo.weaknesses.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {weaknessInfo.weaknesses.map((w) => {
                        const badgeStyle = getTypeStyle(w.type);
                        return (
                          <span
                            key={w.type}
                            className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider ${badgeStyle.badge}`}
                          >
                            {w.type} <span className="opacity-75">{w.value}x</span>
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">None</p>
                  )}
                </div>

                {/* 0.5x or 0.25x Resistances */}
                <div>
                  <p className="text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wide">Takes half damage from (0.5x / 0.25x):</p>
                  {weaknessInfo.resistances.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {weaknessInfo.resistances.map((r) => {
                        const badgeStyle = getTypeStyle(r.type);
                        return (
                          <span
                            key={r.type}
                            className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider ${badgeStyle.badge}`}
                          >
                            {r.type} <span className="opacity-75">{r.value}x</span>
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">None</p>
                  )}
                </div>

                {/* 0x Immunities */}
                {weaknessInfo.immunities.length > 0 && (
                  <div>
                    <p className="text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wide">Immune to (0x):</p>
                    <div className="flex flex-wrap gap-1.5">
                      {weaknessInfo.immunities.map((i) => {
                        const badgeStyle = getTypeStyle(i.type);
                        return (
                          <span
                            key={i.type}
                            className={`px-2 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider ${badgeStyle.badge}`}
                          >
                            {i.type}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default PokemonModal;
