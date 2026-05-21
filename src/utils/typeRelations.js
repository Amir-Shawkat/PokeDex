// Static type matchup matrix representing offensive relations:
// typeRelations[attackingType] = { doubleDamageTo: [...], halfDamageTo: [...], noDamageTo: [...] }
export const typeMatchups = {
  normal: {
    doubleDamageTo: [],
    halfDamageTo: ['rock', 'steel'],
    noDamageTo: ['ghost']
  },
  fire: {
    doubleDamageTo: ['grass', 'ice', 'bug', 'steel'],
    halfDamageTo: ['fire', 'water', 'rock', 'dragon'],
    noDamageTo: []
  },
  water: {
    doubleDamageTo: ['fire', 'ground', 'rock'],
    halfDamageTo: ['water', 'grass', 'dragon'],
    noDamageTo: []
  },
  electric: {
    doubleDamageTo: ['water', 'flying'],
    halfDamageTo: ['electric', 'grass', 'dragon'],
    noDamageTo: ['ground']
  },
  grass: {
    doubleDamageTo: ['water', 'ground', 'rock'],
    halfDamageTo: ['fire', 'grass', 'poison', 'flying', 'bug', 'dragon', 'steel'],
    noDamageTo: []
  },
  ice: {
    doubleDamageTo: ['grass', 'ground', 'flying', 'dragon'],
    halfDamageTo: ['fire', 'water', 'ice', 'steel'],
    noDamageTo: []
  },
  fighting: {
    doubleDamageTo: ['normal', 'ice', 'rock', 'dark', 'steel'],
    halfDamageTo: ['poison', 'flying', 'psychic', 'bug', 'fairy'],
    noDamageTo: ['ghost']
  },
  poison: {
    doubleDamageTo: ['grass', 'fairy'],
    halfDamageTo: ['poison', 'ground', 'rock', 'ghost'],
    noDamageTo: ['steel']
  },
  ground: {
    doubleDamageTo: ['fire', 'electric', 'poison', 'rock', 'steel'],
    halfDamageTo: ['grass', 'bug'],
    noDamageTo: ['flying']
  },
  flying: {
    doubleDamageTo: ['grass', 'fighting', 'bug'],
    halfDamageTo: ['electric', 'rock', 'steel'],
    noDamageTo: []
  },
  psychic: {
    doubleDamageTo: ['fighting', 'poison'],
    halfDamageTo: ['psychic', 'steel'],
    noDamageTo: ['dark']
  },
  bug: {
    doubleDamageTo: ['grass', 'psychic', 'dark'],
    halfDamageTo: ['fire', 'fighting', 'poison', 'flying', 'ghost', 'steel', 'fairy'],
    noDamageTo: []
  },
  rock: {
    doubleDamageTo: ['fire', 'ice', 'flying', 'bug'],
    halfDamageTo: ['fighting', 'ground', 'steel'],
    noDamageTo: []
  },
  ghost: {
    doubleDamageTo: ['psychic', 'ghost'],
    halfDamageTo: ['dark'],
    noDamageTo: ['normal']
  },
  dragon: {
    doubleDamageTo: ['dragon'],
    halfDamageTo: ['steel'],
    noDamageTo: ['fairy']
  },
  dark: {
    doubleDamageTo: ['psychic', 'ghost'],
    halfDamageTo: ['fighting', 'dark', 'fairy'],
    noDamageTo: []
  },
  steel: {
    doubleDamageTo: ['ice', 'rock', 'fairy'],
    halfDamageTo: ['fire', 'water', 'electric', 'steel'],
    noDamageTo: []
  },
  fairy: {
    doubleDamageTo: ['fighting', 'dragon', 'dark'],
    halfDamageTo: ['fire', 'poison', 'steel'],
    noDamageTo: []
  }
};

/**
 * Calculates defensive multipliers for a set of defender types.
 * Returns { weaknesses: [], resistances: [], immunities: [] }
 * Where:
 * - weaknesses contains types with 2x or 4x damage
 * - resistances contains types with 0.5x or 0.25x damage
 * - immunities contains types with 0x damage
 */
export const calculateTypeMatchups = (defenderTypes) => {
  const multipliers = {};
  const types = Object.keys(typeMatchups);

  // Initialize all types with 1x multiplier
  types.forEach(t => {
    multipliers[t] = 1;
  });

  // Calculate combined multipliers for each defending type
  defenderTypes.forEach(defType => {
    const dt = defType.toLowerCase();
    
    // Loop through all attacking types to see how they affect this defender type
    types.forEach(atkType => {
      const match = typeMatchups[atkType];
      if (match.doubleDamageTo.includes(dt)) {
        multipliers[atkType] *= 2;
      } else if (match.halfDamageTo.includes(dt)) {
        multipliers[atkType] *= 0.5;
      } else if (match.noDamageTo.includes(dt)) {
        multipliers[atkType] *= 0;
      }
    });
  });

  const weaknesses = [];
  const resistances = [];
  const immunities = [];

  Object.entries(multipliers).forEach(([atkType, factor]) => {
    if (factor > 1) {
      weaknesses.push({ type: atkType, value: factor });
    } else if (factor > 0 && factor < 1) {
      resistances.push({ type: atkType, value: factor });
    } else if (factor === 0) {
      immunities.push({ type: atkType, value: factor });
    }
  });

  return { weaknesses, resistances, immunities };
};

/**
 * Calculates a single matchups score between attacker type list and defender type list.
 * Returns a multiplier representing attacker's offensive efficiency against defender.
 */
export const getBattleMultiplier = (attackerTypes, defenderTypes) => {
  let bestMultiplier = 1;
  
  attackerTypes.forEach(atkType => {
    let typeMultiplier = 1;
    const match = typeMatchups[atkType.toLowerCase()];
    if (!match) return;

    defenderTypes.forEach(defType => {
      const dt = defType.toLowerCase();
      if (match.doubleDamageTo.includes(dt)) {
        typeMultiplier *= 2;
      } else if (match.halfDamageTo.includes(dt)) {
        typeMultiplier *= 0.5;
      } else if (match.noDamageTo.includes(dt)) {
        typeMultiplier *= 0;
      }
    });
    // Attacker will use the move that does the most damage
    if (typeMultiplier > bestMultiplier) {
      bestMultiplier = typeMultiplier;
    }
  });

  return bestMultiplier;
};
