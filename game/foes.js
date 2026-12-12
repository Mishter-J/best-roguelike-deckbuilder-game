// Enemy library: who haunts the burning road, and what they intend to do.
// Each foe cycles a move pattern; the intent badge always shows the next move,
// so the player plans around it instead of guessing.

export const FOE_LIBRARY = [
  { id: "soot-imp", name: "Soot Imp", kind: "imp", hp: [24, 30], tier: 1,
    moves: [
      { intent: "attack", dmg: 6, label: "Poke" },
      { intent: "attack", dmg: 4, hits: 2, label: "Twin Jabs" },
      { intent: "debuff", weak: 1, label: "Ash in the Eyes" },
    ] },
  { id: "bramble-husk", name: "Bramble Husk", kind: "husk", hp: [34, 42], tier: 1,
    moves: [
      { intent: "attack", dmg: 8, label: "Thorn Swipe" },
      { intent: "defend", block: 10, label: "Root Wall" },
      { intent: "attack", dmg: 11, label: "Heavy Branch" },
    ] },
  { id: "gloom-moth", name: "Gloom Moth", kind: "moth", hp: [26, 32], tier: 1,
    moves: [
      { intent: "debuff", vuln: 2, label: "Dust of Opening" },
      { intent: "attack", dmg: 7, label: "Wing Buffet" },
      { intent: "attack", dmg: 5, hits: 2, label: "Flutter Sting" },
    ] },
  { id: "cinder-knight", name: "Cinder Knight", kind: "knight", hp: [52, 60], tier: 2,
    moves: [
      { intent: "attack", dmg: 11, label: "Emberbrand Slash" },
      { intent: "defend", block: 14, label: "Raise the Black Shield" },
      { intent: "buff", strength: 2, label: "Stoke the Forge" },
      { intent: "attack", dmg: 15, label: "Execution Arc" },
    ] },
  { id: "mirror-wraith", name: "Mirror Wraith", kind: "wraith", hp: [40, 48], tier: 2,
    moves: [
      { intent: "attack", dmg: 6, hits: 3, label: "Reflected Blades" },
      { intent: "debuff", weak: 2, label: "Your Own Doubt" },
      { intent: "attack", dmg: 13, label: "Shatter Self" },
    ] },
  { id: "thornback-boar", name: "Thornback Boar", kind: "boar", hp: [56, 66], tier: 2,
    moves: [
      { intent: "buff", strength: 2, label: "Paw the Ash" },
      { intent: "attack", dmg: 14, label: "Full Charge" },
      { intent: "attack", dmg: 9, label: "Tusk Rake" },
    ] },
  { id: "ash-acolyte", name: "Ash Acolyte", kind: "acolyte", hp: [44, 52], tier: 2,
    moves: [
      { intent: "burn", burn: 3, label: "Censer of Coals" },
      { intent: "attack", dmg: 9, label: "Ritual Knife" },
      { intent: "buff", strength: 2, label: "Chant of Embers" },
      { intent: "attack", dmg: 12, label: "Pyre Blessing" },
    ] },
  { id: "obsidian-golem", name: "Obsidian Golem", kind: "golem", hp: [78, 90], tier: 3,
    moves: [
      { intent: "defend", block: 18, label: "Glass Skin" },
      { intent: "attack", dmg: 17, label: "Mountain Fist" },
      { intent: "attack", dmg: 8, hits: 2, label: "Twin Hammers" },
      { intent: "buff", strength: 3, label: "Deepen the Cracks" },
    ] },
  { id: "lantern-witch", name: "Lantern Witch", kind: "witch", hp: [58, 68], tier: 3,
    moves: [
      { intent: "debuff", vuln: 2, weak: 1, label: "Lantern Glare" },
      { intent: "attack", dmg: 8, hits: 2, label: "Mothfire Bolts" },
      { intent: "burn", burn: 4, label: "Hang the Lantern" },
      { intent: "attack", dmg: 16, label: "Burn the Map" },
    ] },
];

export const BOSS_DEF = {
  id: "ashen-cartographer", name: "The Ashen Cartographer", kind: "boss", hp: [135, 135], tier: 4,
  moves: [
    { intent: "attack", dmg: 13, label: "Redraw the Border" },
    { intent: "debuff", vuln: 2, label: "Mark You on the Map" },
    { intent: "attack", dmg: 7, hits: 3, label: "Compass Rose" },
    { intent: "defend", block: 20, label: "Fold the World" },
  ],
  enragedMoves: [
    { intent: "buff", strength: 3, label: "The Atlas Burns" },
    { intent: "attack", dmg: 20, label: "Erase the Road" },
    { intent: "attack", dmg: 9, hits: 3, label: "Every Road at Once" },
    { intent: "burn", burn: 5, label: "Ink of Coals" },
  ],
};

const BY_ID = new Map([...FOE_LIBRARY, BOSS_DEF].map((f) => [f.id, f]));
export function foeDef(id) { return BY_ID.get(id); }

// One living enemy in a combat: hit points, block, statuses and its next intent.
export function makeFoe(id, rng, depthScale = 0) {
  const def = foeDef(id);
  const base = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1));
  const hp = Math.round(base * (1 + depthScale * 0.04));
  return {
    defId: id, name: def.name, kind: def.kind,
    hp, maxHp: hp, block: 0,
    strength: 0, weak: 0, vuln: 0, burn: 0,
    moveIndex: Math.floor(rng() * def.moves.length),
    enraged: false, dead: false,
  };
}

export function currentMove(foe) {
  const def = foeDef(foe.defId);
  const list = foe.enraged && def.enragedMoves ? def.enragedMoves : def.moves;
  return list[foe.moveIndex % list.length];
}

export function advanceMove(foe) {
  foe.moveIndex += 1;
}

// What the intent badge says: icon, headline number and a plain-words tooltip.
export function describeIntent(foe) {
  const move = currentMove(foe);
  const hits = move.hits || 1;
  const perHit = move.dmg ? Math.max(0, move.dmg + foe.strength) : 0;
  const shown = foe.weak > 0 && perHit ? Math.floor(perHit * 0.75) : perHit;
  switch (move.intent) {
    case "attack":
      return { icon: "⚔", danger: shown * hits >= 14, calm: false,
        text: hits > 1 ? `${shown}×${hits}` : `${shown}`,
        tip: `${move.label}: will attack for ${shown}${hits > 1 ? ` damage ${hits} times` : " damage"}.` };
    case "defend":
      return { icon: "⛨", danger: false, calm: true, text: `${move.block}`,
        tip: `${move.label}: will gain ${move.block} Block.` };
    case "buff":
      return { icon: "▲", danger: false, calm: false, text: `+${move.strength} Str`,
        tip: `${move.label}: will gain ${move.strength} Strength.` };
    case "debuff": {
      const bits = [];
      if (move.weak) bits.push(`${move.weak} Weak`);
      if (move.vuln) bits.push(`${move.vuln} Vulnerable`);
      return { icon: "☾", danger: false, calm: false, text: bits.join(" · "),
        tip: `${move.label}: will apply ${bits.join(" and ")} to you.` };
    }
    case "burn":
      return { icon: "♨", danger: true, calm: false, text: `${move.burn} Burn`,
        tip: `${move.label}: will set you burning for ${move.burn}.` };
    default:
      return { icon: "?", danger: false, calm: false, text: move.label, tip: move.label };
  }
}

// Pick an encounter for a map room: gentle early, crowded and cruel later.
export function makeEncounter(rng, row, kind) {
  if (kind === "boss") return [makeFoe("ashen-cartographer", rng, 0)];
  const tier1 = FOE_LIBRARY.filter((f) => f.tier === 1);
  const tier2 = FOE_LIBRARY.filter((f) => f.tier === 2);
  const tier3 = FOE_LIBRARY.filter((f) => f.tier === 3);
  const pick = (list) => list[Math.floor(rng() * list.length)].id;
  if (kind === "elite") {
    const pool = row >= 5 ? [...tier2, ...tier3] : tier2;
    const foes = [makeFoe(pick(pool), rng, row)];
    foes[0].hp = Math.round(foes[0].hp * 1.35);
    foes[0].maxHp = foes[0].hp;
    foes[0].strength = 1;
    if (row >= 4) foes.push(makeFoe(pick(tier1), rng, row));
    return foes;
  }
  if (row <= 1) return [makeFoe(pick(tier1), rng, row)];
  if (row <= 3) {
    return rng() < 0.45
      ? [makeFoe(pick(tier1), rng, row), makeFoe(pick(tier1), rng, row)]
      : [makeFoe(pick([...tier1, ...tier2]), rng, row)];
  }
  if (row <= 5) {
    return rng() < 0.55
      ? [makeFoe(pick(tier2), rng, row), makeFoe(pick(tier1), rng, row)]
      : [makeFoe(pick(tier2), rng, row)];
  }
  return rng() < 0.5
    ? [makeFoe(pick(tier3), rng, row), makeFoe(pick(tier1), rng, row)]
    : [makeFoe(pick([...tier2, ...tier3]), rng, row)];
}
