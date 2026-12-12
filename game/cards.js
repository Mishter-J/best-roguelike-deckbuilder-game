// Card library, relics and potions for Emberfall Atlas.
// A card definition is pure data: cost, type, target and an fx bundle the
// combat engine interprets. `up` overrides fields when the card is upgraded.

export const CARD_LIBRARY = [
  // ---- starter deck ----
  { id: "ember-jab", name: "Ember Jab", cost: 1, type: "attack", rarity: "starter", target: "foe", glyph: "flame",
    text: "Deal <b>6</b> damage.", fx: { damage: 6 },
    up: { text: "Deal <b>9</b> damage.", fx: { damage: 9 } } },
  { id: "guarded-step", name: "Guarded Step", cost: 1, type: "skill", rarity: "starter", target: "self", glyph: "shield",
    text: "Gain <b>7</b> Block.", fx: { block: 7 },
    up: { text: "Gain <b>10</b> Block.", fx: { block: 10 } } },
  { id: "cinder-arc", name: "Cinder Arc", cost: 1, type: "attack", rarity: "starter", target: "foe", glyph: "arc",
    text: "Deal <b>4</b> damage twice.", fx: { damage: 4, hits: 2 },
    up: { text: "Deal <b>6</b> damage twice.", fx: { damage: 6, hits: 2 } } },
  { id: "kindle", name: "Kindle", cost: 0, type: "skill", rarity: "starter", target: "self", glyph: "spark",
    text: "Draw <b>1</b> card. Gain <b>1</b> Energy. Exhaust.", fx: { draw: 1, energy: 1, exhaust: true },
    up: { text: "Draw <b>2</b> cards. Gain <b>1</b> Energy. Exhaust.", fx: { draw: 2, energy: 1, exhaust: true } } },

  // ---- common rewards ----
  { id: "flame-lash", name: "Flame Lash", cost: 2, type: "attack", rarity: "common", target: "foe", glyph: "lash",
    text: "Deal <b>13</b> damage. Apply <b>2</b> Vulnerable.", fx: { damage: 13, vuln: 2 },
    up: { text: "Deal <b>17</b> damage. Apply <b>3</b> Vulnerable.", fx: { damage: 17, vuln: 3 } } },
  { id: "ashen-ward", name: "Ashen Ward", cost: 1, type: "skill", rarity: "common", target: "self", glyph: "ward",
    text: "Gain <b>9</b> Block. Draw <b>1</b> card.", fx: { block: 9, draw: 1 },
    up: { text: "Gain <b>13</b> Block. Draw <b>1</b> card.", fx: { block: 13, draw: 1 } } },
  { id: "spark-volley", name: "Spark Volley", cost: 1, type: "attack", rarity: "common", target: "random", glyph: "volley",
    text: "Deal <b>3</b> damage to a random enemy <b>3</b> times.", fx: { damage: 3, hits: 3 },
    up: { text: "Deal <b>4</b> damage to a random enemy <b>3</b> times.", fx: { damage: 4, hits: 3 } } },
  { id: "smoke-veil", name: "Smoke Veil", cost: 1, type: "skill", rarity: "common", target: "all", glyph: "smoke",
    text: "Apply <b>2</b> Weak to ALL enemies.", fx: { weak: 2 },
    up: { cost: 0, text: "Apply <b>2</b> Weak to ALL enemies.", fx: { weak: 2 } } },
  { id: "second-wind", name: "Second Wind", cost: 1, type: "skill", rarity: "common", target: "self", glyph: "wind",
    text: "Draw <b>3</b> cards.", fx: { draw: 3 },
    up: { text: "Draw <b>4</b> cards.", fx: { draw: 4 } } },
  { id: "kindling-sigil", name: "Kindling Sigil", cost: 1, type: "skill", rarity: "common", target: "foe", glyph: "sigil",
    text: "Apply <b>4</b> Burn. Burn ticks at the start of its turn.", fx: { burn: 4 },
    up: { text: "Apply <b>6</b> Burn. Burn ticks at the start of its turn.", fx: { burn: 6 } } },
  { id: "iron-petal", name: "Iron Petal", cost: 1, type: "skill", rarity: "common", target: "self", glyph: "petal",
    text: "Gain <b>6</b> Block and <b>3</b> Thorns this combat.", fx: { block: 6, thorns: 3 },
    up: { text: "Gain <b>9</b> Block and <b>4</b> Thorns this combat.", fx: { block: 9, thorns: 4 } } },
  { id: "riposte", name: "Riposte", cost: 1, type: "attack", rarity: "common", target: "foe", glyph: "blade",
    text: "Gain <b>5</b> Block. Deal <b>7</b> damage.", fx: { block: 5, damage: 7 },
    up: { text: "Gain <b>8</b> Block. Deal <b>10</b> damage.", fx: { block: 8, damage: 10 } } },

  // ---- uncommon rewards ----
  { id: "pyre-heart", name: "Pyre Heart", cost: 1, type: "power", rarity: "uncommon", target: "self", glyph: "heart",
    text: "Gain <b>2</b> Strength. Your attacks hit harder all combat.", fx: { strength: 2, exhaust: true },
    up: { text: "Gain <b>3</b> Strength. Your attacks hit harder all combat.", fx: { strength: 3, exhaust: true } } },
  { id: "surveyors-eye", name: "Surveyor's Eye", cost: 1, type: "power", rarity: "uncommon", target: "self", glyph: "eye",
    text: "Gain <b>2</b> Dexterity. Your Block cards guard for more.", fx: { dexterity: 2, exhaust: true },
    up: { text: "Gain <b>3</b> Dexterity. Your Block cards guard for more.", fx: { dexterity: 3, exhaust: true } } },
  { id: "wildfire", name: "Wildfire", cost: 2, type: "attack", rarity: "uncommon", target: "all", glyph: "wildfire",
    text: "Deal <b>9</b> damage to ALL enemies. Apply <b>2</b> Burn to each.", fx: { damage: 9, burn: 2 },
    up: { text: "Deal <b>12</b> damage to ALL enemies. Apply <b>3</b> Burn to each.", fx: { damage: 12, burn: 3 } } },
  { id: "ember-dance", name: "Ember Dance", cost: 0, type: "attack", rarity: "uncommon", target: "foe", glyph: "dance",
    text: "Deal <b>5</b> damage. Draw <b>1</b> card.", fx: { damage: 5, draw: 1 },
    up: { text: "Deal <b>8</b> damage. Draw <b>1</b> card.", fx: { damage: 8, draw: 1 } } },
  { id: "coal-shield", name: "Coal Shield", cost: 2, type: "skill", rarity: "uncommon", target: "self", glyph: "coal",
    text: "Gain <b>16</b> Block.", fx: { block: 16 },
    up: { text: "Gain <b>22</b> Block.", fx: { block: 22 } } },
  { id: "blood-ink", name: "Blood Ink", cost: 0, type: "skill", rarity: "uncommon", target: "self", glyph: "ink",
    text: "Lose <b>3</b> HP. Gain <b>2</b> Energy. Exhaust.", fx: { selfDamage: 3, energy: 2, exhaust: true },
    up: { text: "Lose <b>2</b> HP. Gain <b>2</b> Energy. Exhaust.", fx: { selfDamage: 2, energy: 2, exhaust: true } } },
  { id: "shatterpoint", name: "Shatterpoint", cost: 2, type: "attack", rarity: "uncommon", target: "foe", glyph: "shatter",
    text: "Deal <b>10</b> damage. If the enemy is Vulnerable, deal <b>10</b> more.", fx: { damage: 10, bonusVsVuln: 10 },
    up: { text: "Deal <b>14</b> damage. If the enemy is Vulnerable, deal <b>14</b> more.", fx: { damage: 14, bonusVsVuln: 14 } } },

  // ---- rare rewards ----
  { id: "meteor-ink", name: "Meteor Ink", cost: 3, type: "attack", rarity: "rare", target: "foe", glyph: "meteor",
    text: "Deal <b>26</b> damage. Apply <b>3</b> Vulnerable and <b>3</b> Burn.", fx: { damage: 26, vuln: 3, burn: 3 },
    up: { text: "Deal <b>34</b> damage. Apply <b>4</b> Vulnerable and <b>4</b> Burn.", fx: { damage: 34, vuln: 4, burn: 4 } } },
  { id: "atlas-unbound", name: "Atlas Unbound", cost: 2, type: "power", rarity: "rare", target: "self", glyph: "atlas",
    text: "At the start of each turn, draw <b>1</b> extra card and gain <b>1</b> Energy.", fx: { atlasPower: true, exhaust: true },
    up: { cost: 1, text: "At the start of each turn, draw <b>1</b> extra card and gain <b>1</b> Energy.", fx: { atlasPower: true, exhaust: true } } },
  { id: "phoenix-step", name: "Phoenix Step", cost: 1, type: "skill", rarity: "rare", target: "self", glyph: "phoenix",
    text: "Heal <b>8</b> HP. Gain <b>8</b> Block. Exhaust.", fx: { heal: 8, block: 8, exhaust: true },
    up: { text: "Heal <b>12</b> HP. Gain <b>12</b> Block. Exhaust.", fx: { heal: 12, block: 12, exhaust: true } } },
  { id: "grand-cartography", name: "Grand Cartography", cost: 1, type: "skill", rarity: "rare", target: "self", glyph: "map",
    text: "Draw <b>4</b> cards. Gain <b>1</b> Energy. Exhaust.", fx: { draw: 4, energy: 1, exhaust: true },
    up: { cost: 0, text: "Draw <b>4</b> cards. Gain <b>1</b> Energy. Exhaust.", fx: { draw: 4, energy: 1, exhaust: true } } },
];

const BY_ID = new Map(CARD_LIBRARY.map((c) => [c.id, c]));
export function cardDef(id) { return BY_ID.get(id); }

// A deck entry is an instance: which card, and whether it was upgraded at a camp.
let nextUid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: nextUid++, id, up: upgraded };
}

// Resolved view of an instance: definition with upgrade overrides applied.
export function resolveCard(inst) {
  const def = cardDef(inst.id);
  if (!inst.up || !def.up) return { ...def, up: false };
  return {
    ...def,
    up: true,
    name: def.name + "+",
    cost: def.up.cost !== undefined ? def.up.cost : def.cost,
    text: def.up.text || def.text,
    fx: { ...def.fx, ...(def.up.fx || {}) },
  };
}

export function makeStarterDeck() {
  const deck = [];
  for (let i = 0; i < 4; i++) deck.push(makeCard("ember-jab"));
  for (let i = 0; i < 4; i++) deck.push(makeCard("guarded-step"));
  deck.push(makeCard("cinder-arc"));
  deck.push(makeCard("kindle"));
  return deck;
}

// Reward draft: three distinct cards, rarity weighted by how deep the run is.
export function draftRewardCards(rng, depth, elite) {
  const pool = CARD_LIBRARY.filter((c) => c.rarity !== "starter");
  const picked = [];
  const guard = new Set();
  while (picked.length < 3) {
    const roll = rng();
    const rareChance = (elite ? 0.16 : 0.05) + depth * 0.012;
    const unChance = rareChance + 0.34;
    const want = roll < rareChance ? "rare" : roll < unChance ? "uncommon" : "common";
    const options = pool.filter((c) => c.rarity === want && !guard.has(c.id));
    const fallback = pool.filter((c) => !guard.has(c.id));
    const list = options.length ? options : fallback;
    const choice = list[Math.floor(rng() * list.length)];
    guard.add(choice.id);
    picked.push(makeCard(choice.id));
  }
  return picked;
}

export const RELIC_LIBRARY = [
  { id: "brass-compass", name: "Brass Compass", icon: "✦", text: "Draw 1 extra card on the first turn of each combat." },
  { id: "ember-charm", name: "Ember Charm", icon: "♨", text: "Start each combat with 1 Strength." },
  { id: "kettle-heart", name: "Kettle Heart", icon: "♥", text: "Heal 6 HP after every victory." },
  { id: "paper-crane", name: "Paper Crane", icon: "✈", text: "Gain 1 extra Energy on the first turn of each combat." },
  { id: "thorn-seed", name: "Thorn Seed", icon: "♣", text: "Start each combat with 3 Thorns." },
  { id: "gilded-ink", name: "Gilded Ink", icon: "✒", text: "Enemies drop 30% more gold." },
  { id: "smoldering-lens", name: "Smoldering Lens", icon: "◎", text: "Burn you apply is increased by 1." },
  { id: "travelers-blanket", name: "Traveler's Blanket", icon: "☾", text: "+10 Max HP. Campfires heal 15% more." },
  { id: "iron-rations", name: "Iron Rations", icon: "✚", text: "Heal 12 HP right now, and +4 Max HP." },
  { id: "surveyors-chain", name: "Surveyor's Chain", icon: "⚓", text: "Start each combat with 8 Block." },
];

export function draftRelic(rng, ownedIds) {
  const options = RELIC_LIBRARY.filter((r) => !ownedIds.includes(r.id));
  if (!options.length) return null;
  return options[Math.floor(rng() * options.length)];
}

export const POTION_LIBRARY = [
  { id: "fire-flask", name: "Fire Flask", icon: "♨", text: "Deal 14 damage to an enemy.", target: "foe" },
  { id: "ember-tonic", name: "Ember Tonic", icon: "♥", text: "Heal 18 HP.", target: "self" },
  { id: "vigor-draught", name: "Vigor Draught", icon: "⚡", text: "Gain 2 Energy this turn.", target: "self" },
];

export function draftPotion(rng) {
  return POTION_LIBRARY[Math.floor(rng() * POTION_LIBRARY.length)];
}
