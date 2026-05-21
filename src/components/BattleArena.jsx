import React, { useState, useEffect, useRef, useContext } from 'react';
import { Swords, Trophy, RotateCcw, Search, Shield, Zap, Heart, Sparkles } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { capitalize, getTypeStyle } from '../utils/pokemonHelper';
import { getBattleMultiplier } from '../utils/typeRelations';
import Loader from './Loader';

const BattleArena = () => {
  const { getCachedPokemon, cachePokemon } = useContext(AppContext);
  
  // List of all pokemon names for searching (fetched once)
  const [allPokemonList, setAllPokemonList] = useState([]);
  const [loadingList, setLoadingList] = useState(true);

  // Pokemon selections
  const [p1Search, setP1Search] = useState('');
  const [p2Search, setP2Search] = useState('');
  const [p1Suggestions, setP1Suggestions] = useState([]);
  const [p2Suggestions, setP2Suggestions] = useState([]);
  const [p1ShowDropdown, setP1ShowDropdown] = useState(false);
  const [p2ShowDropdown, setP2ShowDropdown] = useState(false);

  const [pokemon1, setPokemon1] = useState(null);
  const [pokemon2, setPokemon2] = useState(null);
  const [loadingP1, setLoadingP1] = useState(false);
  const [loadingP2, setLoadingP2] = useState(false);

  // Simulation states
  const [battleState, setBattleState] = useState('idle'); // 'idle', 'fighting', 'finished'
  const [battleLogs, setBattleLogs] = useState([]);
  const [winner, setWinner] = useState(null);
  const [activeStriker, setActiveStriker] = useState(null); // 1 or 2 to trigger shake anims
  const [p1CurrentHP, setP1CurrentHP] = useState(100); // Percentage
  const [p2CurrentHP, setP2CurrentHP] = useState(100);

  const logEndRef = useRef(null);

  // Debouncing search queries
  useEffect(() => {
    const timer = setTimeout(() => {
      if (p1Search.trim().length > 1) {
        const filtered = allPokemonList
          .filter(p => p.name.includes(p1Search.toLowerCase().trim()))
          .slice(0, 8);
        setP1Suggestions(filtered);
      } else {
        setP1Suggestions([]);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [p1Search, allPokemonList]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (p2Search.trim().length > 1) {
        const filtered = allPokemonList
          .filter(p => p.name.includes(p2Search.toLowerCase().trim()))
          .slice(0, 8);
        setP2Suggestions(filtered);
      } else {
        setP2Suggestions([]);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [p2Search, allPokemonList]);

  // Fetch full list of Pokémon on mount
  useEffect(() => {
    const fetchAllList = async () => {
      try {
        setLoadingList(true);
        // Fetch a list of 1000+ pokemon names in one fast query
        const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1025&offset=0');
        if (!res.ok) throw new Error('Failed to fetch list');
        const data = await res.json();
        setAllPokemonList(data.results);
      } catch (err) {
        console.error('Error fetching list:', err);
      } finally {
        setLoadingList(false);
      }
    };
    fetchAllList();
  }, []);

  // Scroll to bottom of battle logs
  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [battleLogs]);

  // Fetch individual details for selected Pokemon
  const handleSelectPokemon = async (slot, name, url) => {
    if (slot === 1) {
      setP1ShowDropdown(false);
      setP1Search(capitalize(name));
      setLoadingP1(true);
    } else {
      setP2ShowDropdown(false);
      setP2Search(capitalize(name));
      setLoadingP2(true);
    }

    try {
      const cached = getCachedPokemon(name);
      let pokemonData;
      
      if (cached) {
        pokemonData = cached;
      } else {
        const res = await fetch(url);
        if (!res.ok) throw new Error('Failed to fetch details');
        pokemonData = await res.json();
        cachePokemon(pokemonData);
      }

      if (slot === 1) {
        setPokemon1(pokemonData);
      } else {
        setPokemon2(pokemonData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      if (slot === 1) setLoadingP1(false);
      if (slot === 2) setLoadingP2(false);
    }
  };

  // Run the battle simulation
  const handleStartBattle = async () => {
    if (!pokemon1 || !pokemon2) return;

    setBattleState('fighting');
    setWinner(null);
    setP1CurrentHP(100);
    setP2CurrentHP(100);
    setBattleLogs([]);

    const p1Stats = {
      name: capitalize(pokemon1.name),
      hp: pokemon1.stats.find(s => s.stat.name === 'hp').base_stat,
      atk: pokemon1.stats.find(s => s.stat.name === 'attack').base_stat,
      def: pokemon1.stats.find(s => s.stat.name === 'defense').base_stat,
      speed: pokemon1.stats.find(s => s.stat.name === 'speed').base_stat,
      types: pokemon1.types.map(t => t.type.name),
      maxHp: pokemon1.stats.find(s => s.stat.name === 'hp').base_stat,
      moves: pokemon1.moves.map(m => m.move.name),
    };

    const p2Stats = {
      name: capitalize(pokemon2.name),
      hp: pokemon2.stats.find(s => s.stat.name === 'hp').base_stat,
      atk: pokemon2.stats.find(s => s.stat.name === 'attack').base_stat,
      def: pokemon2.stats.find(s => s.stat.name === 'defense').base_stat,
      speed: pokemon2.stats.find(s => s.stat.name === 'speed').base_stat,
      types: pokemon2.types.map(t => t.type.name),
      maxHp: pokemon2.stats.find(s => s.stat.name === 'hp').base_stat,
      moves: pokemon2.moves.map(m => m.move.name),
    };

    const logs = [];
    const addLog = (text, type = 'normal') => {
      logs.push({ text, type });
      setBattleLogs([...logs]);
    };

    addLog(`🚨 Battle Arena Open: ${p1Stats.name} VS ${p2Stats.name}!`, 'header');
    
    // Calculate type advantages
    const p1ToP2Mult = getBattleMultiplier(p1Stats.types, p2Stats.types);
    const p2ToP1Mult = getBattleMultiplier(p2Stats.types, p1Stats.types);

    if (p1ToP2Mult > 1) {
      addLog(`✨ ${p1Stats.name} has a type advantage against ${p2Stats.name}!`, 'advantage');
    }
    if (p2ToP1Mult > 1) {
      addLog(`✨ ${p2Stats.name} has a type advantage against ${p1Stats.name}!`, 'advantage');
    }

    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    await sleep(1000);

    let round = 1;
    // Determine who goes first based on speed (or random if tied)
    let turn = p1Stats.speed >= p2Stats.speed ? 1 : 2;
    addLog(`💨 ${turn === 1 ? p1Stats.name : p2Stats.name} is faster and takes the lead!`, 'speed');
    await sleep(800);

    while (p1Stats.hp > 0 && p2Stats.hp > 0 && round <= 15) {
      addLog(`⚔️ Round ${round}`, 'round');
      await sleep(600);

      if (turn === 1) {
        // Pokemon 1 attacks Pokemon 2
        setActiveStriker(1);
        const mult = p1ToP2Mult;
        
        // Base damage calculation formula
        let damage = Math.max(
          5,
          Math.floor(
            ((p1Stats.atk / p2Stats.def) * 15 * mult) + (Math.random() * 6 - 3)
          )
        );
        p2Stats.hp = Math.max(0, p2Stats.hp - damage);
        
        // Select random move
        const moveName = p1Stats.moves.length > 0 
          ? capitalize(p1Stats.moves[Math.floor(Math.random() * p1Stats.moves.length)].replace(/-/g, ' '))
          : 'Tackle';

        let typeStr = mult > 1 ? 'It was super effective! 💥' : mult < 1 && mult > 0 ? 'It was not very effective... 🛡️' : mult === 0 ? 'It had no effect... 🛑' : '';
        addLog(
          `⚡ ${p1Stats.name} used ${moveName}! ${typeStr} Dealing ${damage} damage.`,
          mult > 1 ? 'damage-high' : 'damage-normal'
        );
        
        setP2CurrentHP(Math.round((p2Stats.hp / p2Stats.maxHp) * 100));
        await sleep(500);
        setActiveStriker(null);
        turn = 2;
      } else {
        // Pokemon 2 attacks Pokemon 1
        setActiveStriker(2);
        const mult = p2ToP1Mult;
        
        let damage = Math.max(
          5,
          Math.floor(
            ((p2Stats.atk / p1Stats.def) * 15 * mult) + (Math.random() * 6 - 3)
          )
        );
        p1Stats.hp = Math.max(0, p1Stats.hp - damage);
        
        // Select random move
        const moveName = p2Stats.moves.length > 0 
          ? capitalize(p2Stats.moves[Math.floor(Math.random() * p2Stats.moves.length)].replace(/-/g, ' '))
          : 'Tackle';

        let typeStr = mult > 1 ? 'It was super effective! 💥' : mult < 1 && mult > 0 ? 'It was not very effective... 🛡️' : mult === 0 ? 'It had no effect... 🛑' : '';
        addLog(
          `⚡ ${p2Stats.name} used ${moveName}! ${typeStr} Dealing ${damage} damage.`,
          mult > 1 ? 'damage-high' : 'damage-normal'
        );
        
        setP1CurrentHP(Math.round((p1Stats.hp / p1Stats.maxHp) * 100));
        await sleep(500);
        setActiveStriker(null);
        turn = 1;
      }

      await sleep(1000);
      round++;
    }

    // Announce winner
    if (p1Stats.hp <= 0) {
      addLog(`💀 ${p1Stats.name} fainted!`, 'faint');
      addLog(`🏆 ${p2Stats.name} is the Winner!`, 'victory');
      setWinner(2);
    } else if (p2Stats.hp <= 0) {
      addLog(`💀 ${p2Stats.name} fainted!`, 'faint');
      addLog(`🏆 ${p1Stats.name} is the Winner!`, 'victory');
      setWinner(1);
    } else {
      // Tie breaker based on HP percent
      const p1Pct = p1Stats.hp / p1Stats.maxHp;
      const p2Pct = p2Stats.hp / p2Stats.maxHp;
      if (p1Pct > p2Pct) {
        addLog(`⏰ Time's up! ${p1Stats.name} has more HP remaining.`, 'info');
        addLog(`🏆 ${p1Stats.name} is declared the Winner!`, 'victory');
        setWinner(1);
      } else if (p2Pct > p1Pct) {
        addLog(`⏰ Time's up! ${p2Stats.name} has more HP remaining.`, 'info');
        addLog(`🏆 ${p2Stats.name} is declared the Winner!`, 'victory');
        setWinner(2);
      } else {
        addLog(`⏰ Time's up! Both Pokémon are evenly matched. It's a DRAW!`, 'info');
        setWinner('draw');
      }
    }

    setBattleState('finished');
  };

  const handleReset = () => {
    setPokemon1(null);
    setPokemon2(null);
    setP1Search('');
    setP2Search('');
    setBattleState('idle');
    setBattleLogs([]);
    setWinner(null);
    setP1CurrentHP(100);
    setP2CurrentHP(100);
  };

  // Render suggestion dropdown
  const renderDropdown = (slot, suggestions, show, setShow) => {
    if (!show || suggestions.length === 0) return null;
    return (
      <div className="absolute top-full left-0 right-0 z-20 mt-1 max-h-56 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-lg scrollbar-thin">
        {suggestions.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => handleSelectPokemon(slot, p.name, p.url)}
            className="w-full px-4 py-2 text-left text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors capitalize cursor-pointer"
          >
            {p.name}
          </button>
        ))}
      </div>
    );
  };

  const p1Style = pokemon1 ? getTypeStyle(pokemon1.types[0]?.type?.name) : null;
  const p2Style = pokemon2 ? getTypeStyle(pokemon2.types[0]?.type?.name) : null;

  return (
    <div className="w-full max-w-5xl mx-auto py-4 px-4 md:px-6">
      
      {/* Title */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-black text-slate-850 dark:text-white uppercase tracking-wider flex items-center justify-center gap-3">
          <Swords className="w-8 h-8 text-red-500 animate-pulse" />
          Battle Arena
        </h2>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-2">
          Select 2 Pokémon to pit them against each other in stats-and-type matched battle simulation!
        </p>
      </div>

      {loadingList ? (
        <Loader size="md" />
      ) : (
        <div className="space-y-8 animate-fade-in">
          
          {/* Arena layout */}
          <div className="grid grid-cols-1 md:grid-cols-11 items-center gap-6">
            
            {/* Slot 1 Selection & Preview */}
            <div className="md:col-span-4 flex flex-col items-center">
              
              {/* Search Box */}
              {battleState === 'idle' && (
                <div className="relative w-full mb-4">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search Pokemon 1..."
                    value={p1Search}
                    onChange={(e) => {
                      setP1Search(e.target.value);
                      setP1ShowDropdown(true);
                    }}
                    onFocus={() => setP1ShowDropdown(true)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-sm font-semibold text-slate-700 dark:text-slate-200 placeholder:text-slate-405 focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 transition-all shadow-sm"
                  />
                  {renderDropdown(1, p1Suggestions, p1ShowDropdown, setP1ShowDropdown)}
                  {p1ShowDropdown && p1Search && (
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setTimeout(() => setP1ShowDropdown(false), 150)}
                    ></div>
                  )}
                </div>
              )}

              {/* Slot 1 Card Display */}
              <div 
                className={`w-full h-[320px] rounded-3xl border flex flex-col items-center justify-center p-5 text-center transition-all duration-300 relative ${
                  pokemon1 
                    ? `${p1Style.border} ${p1Style.bgGradient} ${p1Style.glow}` 
                    : 'border-dashed border-slate-350 dark:border-slate-800 bg-slate-50/10 dark:bg-slate-950/10'
                } ${activeStriker === 1 ? 'animate-shake border-red-500 scale-105' : ''}`}
              >
                {loadingP1 ? (
                  <Loader size="sm" />
                ) : pokemon1 ? (
                  <div className="w-full h-full flex flex-col justify-between items-center relative">
                    {/* Winner crown */}
                    {winner === 1 && (
                      <span className="absolute -top-10 text-yellow-500 animate-bounce">
                        <Trophy className="w-10 h-10 fill-yellow-500/20" />
                      </span>
                    )}

                    {/* Hp Bar */}
                    <div className="w-full">
                      <div className="flex justify-between items-center text-xs font-bold text-slate-550 dark:text-slate-400 mb-1">
                        <span>HP</span>
                        <span>{p1CurrentHP}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-250 dark:bg-slate-800 overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${p1CurrentHP}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Sprite */}
                    <img
                      src={pokemon1.sprites.other['official-artwork']?.front_default || pokemon1.sprites.front_default}
                      alt={pokemon1.name}
                      className="h-32 w-32 object-contain my-2 transform group-hover:scale-105 animate-float"
                    />

                    {/* Details */}
                    <div>
                      <h3 className="text-xl font-extrabold text-slate-800 dark:text-white capitalize">
                        {pokemon1.name}
                      </h3>
                      <div className="flex gap-1.5 mt-2 justify-center">
                        {pokemon1.types.map(t => (
                          <span
                            key={t.type.name}
                            className={`px-3 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${getTypeStyle(t.type.name).badge}`}
                          >
                            {t.type.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-slate-400 dark:text-slate-600 flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-800 flex items-center justify-center text-xl font-bold">1</div>
                    <p className="text-xs font-semibold uppercase tracking-wider">Choose Slot 1 Pokemon</p>
                  </div>
                )}
              </div>

            </div>

            {/* VS Divider Column */}
            <div className="md:col-span-3 flex flex-col items-center justify-center">
              <div className="relative flex items-center justify-center">
                <div className={`w-16 h-16 rounded-full bg-slate-900 dark:bg-slate-800 text-white flex items-center justify-center font-black text-xl border-4 border-white dark:border-slate-950 shadow-xl ${battleState === 'fighting' ? 'animate-ping' : ''}`}>
                  VS
                </div>
              </div>

              {/* Battle Buttons controls */}
              <div className="mt-6 w-full text-center">
                {battleState === 'idle' && (
                  <button
                    onClick={handleStartBattle}
                    disabled={!pokemon1 || !pokemon2}
                    className="w-full py-3 px-6 rounded-2xl bg-gradient-to-r from-red-500 to-orange-500 text-white font-extrabold tracking-wider uppercase flex items-center justify-center gap-2.5 shadow-lg shadow-red-500/20 hover:scale-[1.03] active:scale-95 disabled:opacity-50 disabled:hover:scale-100 disabled:pointer-events-none transition-all cursor-pointer"
                  >
                    <Swords className="w-5 h-5" />
                    Commence Duel
                  </button>
                )}

                {battleState === 'fighting' && (
                  <div className="py-2.5 px-6 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-500 font-extrabold uppercase tracking-wider text-xs animate-pulse">
                    DUEL IN PROGRESS...
                  </div>
                )}

                {battleState === 'finished' && (
                  <button
                    onClick={handleReset}
                    className="w-full py-3 px-6 rounded-2xl bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 dark:hover:bg-slate-600 text-white font-extrabold tracking-wider uppercase flex items-center justify-center gap-2.5 shadow-md hover:scale-[1.03] active:scale-95 transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-5 h-5" />
                    Reset Arena
                  </button>
                )}
              </div>
            </div>

            {/* Slot 2 Selection & Preview */}
            <div className="md:col-span-4 flex flex-col items-center">
              
              {/* Search Box */}
              {battleState === 'idle' && (
                <div className="relative w-full mb-4">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search Pokemon 2..."
                    value={p2Search}
                    onChange={(e) => {
                      setP2Search(e.target.value);
                      setP2ShowDropdown(true);
                    }}
                    onFocus={() => setP2ShowDropdown(true)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-sm font-semibold text-slate-700 dark:text-slate-200 placeholder:text-slate-405 focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 transition-all shadow-sm"
                  />
                  {renderDropdown(2, p2Suggestions, p2ShowDropdown, setP2ShowDropdown)}
                  {p2ShowDropdown && p2Search && (
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setTimeout(() => setP2ShowDropdown(false), 150)}
                    ></div>
                  )}
                </div>
              )}

              {/* Slot 2 Card Display */}
              <div 
                className={`w-full h-[320px] rounded-3xl border flex flex-col items-center justify-center p-5 text-center transition-all duration-300 relative ${
                  pokemon2 
                    ? `${p2Style.border} ${p2Style.bgGradient} ${p2Style.glow}` 
                    : 'border-dashed border-slate-350 dark:border-slate-800 bg-slate-50/10 dark:bg-slate-950/10'
                } ${activeStriker === 2 ? 'animate-shake border-red-500 scale-105' : ''}`}
              >
                {loadingP2 ? (
                  <Loader size="sm" />
                ) : pokemon2 ? (
                  <div className="w-full h-full flex flex-col justify-between items-center relative">
                    {/* Winner crown */}
                    {winner === 2 && (
                      <span className="absolute -top-10 text-yellow-500 animate-bounce">
                        <Trophy className="w-10 h-10 fill-yellow-500/20" />
                      </span>
                    )}

                    {/* Hp Bar */}
                    <div className="w-full">
                      <div className="flex justify-between items-center text-xs font-bold text-slate-550 dark:text-slate-400 mb-1">
                        <span>HP</span>
                        <span>{p2CurrentHP}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-250 dark:bg-slate-800 overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${p2CurrentHP}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Sprite */}
                    <img
                      src={pokemon2.sprites.other['official-artwork']?.front_default || pokemon2.sprites.front_default}
                      alt={pokemon2.name}
                      className="h-32 w-32 object-contain my-2 transform group-hover:scale-105 animate-float"
                    />

                    {/* Details */}
                    <div>
                      <h3 className="text-xl font-extrabold text-slate-800 dark:text-white capitalize">
                        {pokemon2.name}
                      </h3>
                      <div className="flex gap-1.5 mt-2 justify-center">
                        {pokemon2.types.map(t => (
                          <span
                            key={t.type.name}
                            className={`px-3 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${getTypeStyle(t.type.name).badge}`}
                          >
                            {t.type.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-slate-400 dark:text-slate-600 flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-800 flex items-center justify-center text-xl font-bold">2</div>
                    <p className="text-xs font-semibold uppercase tracking-wider">Choose Slot 2 Pokemon</p>
                  </div>
                )}
              </div>

            </div>

          </div>

          {/* Battle Logs Screen */}
          {(battleLogs.length > 0) && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-900 bg-slate-950 text-emerald-400 p-5 font-mono text-sm shadow-xl max-h-[300px] overflow-y-auto scrollbar-thin space-y-2 select-text">
              {battleLogs.map((log, idx) => {
                let colorClass = 'text-slate-350';
                
                if (log.type === 'header') {
                  colorClass = 'text-amber-400 font-extrabold border-b border-slate-800 pb-2 mb-2 block text-center text-base';
                } else if (log.type === 'advantage') {
                  colorClass = 'text-pink-400 font-semibold';
                } else if (log.type === 'speed') {
                  colorClass = 'text-cyan-400';
                } else if (log.type === 'round') {
                  colorClass = 'text-yellow-500 font-bold border-t border-slate-900 pt-1.5 mt-1.5 block';
                } else if (log.type === 'damage-high') {
                  colorClass = 'text-red-400 font-semibold';
                } else if (log.type === 'damage-normal') {
                  colorClass = 'text-emerald-400';
                } else if (log.type === 'faint') {
                  colorClass = 'text-rose-500 italic';
                } else if (log.type === 'victory') {
                  colorClass = 'text-yellow-400 font-black text-center py-2.5 block text-lg bg-yellow-500/5 rounded-xl border border-yellow-500/10 mt-3 animate-pulse';
                }

                return (
                  <div key={idx} className={`${colorClass} leading-relaxed`}>
                    {log.text}
                  </div>
                );
              })}
              <div ref={logEndRef} />
            </div>
          )}

        </div>
      )}

    </div>
  );
};

export default BattleArena;
