// Combat engine: turns, energy, damage and statuses.
// Pure state transitions — the UI layer renders what these functions return
// as events, so the rules can be reasoned about (and tested) without a DOM.

import { resolveCard } from "./cards.js";
import { currentMove, advanceMove } from "./foes.js";

// Deterministic seeded randomness: the same seed deals the same run.
export function makeRng(seed) {
  let state = seed >>> 0 || 1;
  return function rng() {
    state |= 0; state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function hasRelic(run, id) {
  return run.relics.some((r) => r.id === id);
}

// A fresh combat: shuffled draw pile, relic openers applied, first hand dealt.
export function createCombat(run, foes, rng) {
  const combat = {
    foes,
    drawPile: shuffle(rng, run.deck),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 3,
    maxEnergy: 3,
    turn: 1,
    heroBlock: hasRelic(run, "surveyors-chain") ? 8 : 0,
    strength: hasRelic(run, "ember-charm") ? 1 : 0,
    dexterity: 0,
    thorns: hasRelic(run, "thorn-seed") ? 3 : 0,
    weak: 0,
    vuln: 0,
    burn: 0,
    atlasPower: false,
    over: false,
    won: false,
    rng,
  };
  if (hasRelic(run, "paper-crane")) combat.energy += 1;
  drawCards(combat, 5 + (hasRelic(run, "brass-compass") ? 1 : 0));
  return combat;
}

export function drawCards(combat, count) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = shuffle(combat.rng, combat.discardPile);
      combat.discardPile = [];
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function livingFoes(combat) {
  return combat.foes.filter((f) => !f.dead);
}

// Damage to a foe: Vulnerable amplifies, Block absorbs, death is recorded.
export function damageFoe(combat, foe, raw, events, source = "card") {
  if (foe.dead || raw <= 0) return 0;
  let amount = raw;
  if (foe.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(foe.block, amount);
  foe.block -= blocked;
  const dealt = amount - blocked;
  foe.hp -= dealt;
  events.push({ kind: "foe-hit", foe, amount: dealt, blocked, source });
  if (foe.hp <= 0) {
    foe.hp = 0;
    foe.dead = true;
    events.push({ kind: "foe-dead", foe });
  } else if (foe.defId === "ashen-cartographer" && !foe.enraged && foe.hp <= foe.maxHp / 2) {
    foe.enraged = true;
    foe.moveIndex = 0;
    foe.strength += 2;
    events.push({ kind: "boss-enraged", foe });
  }
  return dealt;
}

// Damage to the hero: Vulnerable amplifies, Block absorbs, Thorns answer back.
export function damageHero(run, combat, raw, events, attacker = null) {
  let amount = raw;
  if (combat.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(combat.heroBlock, amount);
  combat.heroBlock -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  events.push({ kind: "hero-hit", amount: dealt, blocked });
  if (attacker && combat.thorns > 0 && dealt + blocked > 0) {
    damageFoe(combat, attacker, combat.thorns, events, "thorns");
  }
  return dealt;
}

function applyBurn(run, combat, foe, amount) {
  const bonus = hasRelic(run, "smoldering-lens") ? 1 : 0;
  foe.burn += amount + bonus;
}

// Play one card from hand. `target` is the chosen foe for targeted cards.
// Returns the events the UI should animate, in order.
export function playCard(run, combat, inst, target) {
  const card = resolveCard(inst);
  const fx = card.fx;
  const events = [];
  if (combat.energy < card.cost) return { ok: false, events };
  combat.energy -= card.cost;
  combat.hand = combat.hand.filter((c) => c.uid !== inst.uid);

  if (fx.block) {
    const gained = fx.block + combat.dexterity;
    combat.heroBlock += gained;
    events.push({ kind: "hero-block", amount: gained });
  }
  if (fx.strength) { combat.strength += fx.strength; events.push({ kind: "hero-buff", text: `+${fx.strength} Strength` }); }
  if (fx.dexterity) { combat.dexterity += fx.dexterity; events.push({ kind: "hero-buff", text: `+${fx.dexterity} Dexterity` }); }
  if (fx.thorns) { combat.thorns += fx.thorns; events.push({ kind: "hero-buff", text: `+${fx.thorns} Thorns` }); }
  if (fx.atlasPower) { combat.atlasPower = true; events.push({ kind: "hero-buff", text: "The Atlas unfolds…" }); }
  if (fx.heal) {
    const healed = Math.min(run.maxHp - run.hp, fx.heal);
    run.hp += healed;
    events.push({ kind: "hero-heal", amount: healed });
  }
  if (fx.selfDamage) {
    run.hp -= fx.selfDamage;
    events.push({ kind: "hero-hit", amount: fx.selfDamage, blocked: 0, self: true });
  }
  if (fx.energy) { combat.energy += fx.energy; events.push({ kind: "hero-buff", text: `+${fx.energy} Energy` }); }

  const strike = (foe, base) => {
    let raw = base + combat.strength;
    if (combat.weak > 0) raw = Math.floor(raw * 0.75);
    if (fx.bonusVsVuln && foe.vuln > 0) raw += fx.bonusVsVuln;
    damageFoe(combat, foe, Math.max(0, raw), events);
  };

  if (fx.damage) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (card.target === "all") {
        for (const foe of livingFoes(combat)) strike(foe, fx.damage);
      } else if (card.target === "random") {
        const alive = livingFoes(combat);
        if (alive.length) strike(alive[Math.floor(combat.rng() * alive.length)], fx.damage);
      } else if (target && !target.dead) {
        strike(target, fx.damage);
      }
    }
  }
  const statusTargets =
    card.target === "all" ? livingFoes(combat)
    : target && !target.dead ? [target] : [];
  for (const foe of statusTargets) {
    if (fx.vuln) { foe.vuln += fx.vuln; events.push({ kind: "foe-status", foe, text: `${fx.vuln} Vulnerable` }); }
    if (fx.weak) { foe.weak += fx.weak; events.push({ kind: "foe-status", foe, text: `${fx.weak} Weak` }); }
    if (fx.burn) { applyBurn(run, combat, foe, fx.burn); events.push({ kind: "foe-status", foe, text: `${fx.burn} Burn` }); }
  }
  if (fx.draw) drawCards(combat, fx.draw);

  if (fx.exhaust || card.type === "power") combat.exhaustPile.push(inst);
  else combat.discardPile.push(inst);

  checkCombatEnd(run, combat, events);
  return { ok: true, events };
}

export function usePotion(run, combat, potion, target) {
  const events = [];
  if (potion.id === "fire-flask" && target) damageFoe(combat, target, 14, events, "potion");
  if (potion.id === "ember-tonic") {
    const healed = Math.min(run.maxHp - run.hp, 18);
    run.hp += healed;
    events.push({ kind: "hero-heal", amount: healed });
  }
  if (potion.id === "vigor-draught") {
    combat.energy += 2;
    events.push({ kind: "hero-buff", text: "+2 Energy" });
  }
  checkCombatEnd(run, combat, events);
  return events;
}

export function checkCombatEnd(run, combat, events) {
  if (combat.over) return;
  if (run.hp <= 0) {
    run.hp = 0;
    combat.over = true;
    combat.won = false;
    events.push({ kind: "combat-lost" });
  } else if (livingFoes(combat).length === 0) {
    combat.over = true;
    combat.won = true;
    events.push({ kind: "combat-won" });
  }
}

// End the player's turn: discard the hand, foes burn then act on their intents,
// statuses tick down, and a fresh hand is dealt with full energy.
export function endTurn(run, combat) {
  const events = [];
  combat.discardPile.push(...combat.hand);
  combat.hand = [];

  for (const foe of livingFoes(combat)) {
    if (foe.burn > 0) {
      const tick = foe.burn;
      foe.burn = Math.max(0, foe.burn - 1);
      damageFoe(combat, foe, tick, events, "burn");
    }
  }
  checkCombatEnd(run, combat, events);
  if (combat.over) return events;

  for (const foe of livingFoes(combat)) {
    foe.block = 0;
    const move = currentMove(foe);
    events.push({ kind: "foe-acts", foe, label: move.label });
    if (move.intent === "attack") {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        let raw = move.dmg + foe.strength;
        if (foe.weak > 0) raw = Math.floor(raw * 0.75);
        damageHero(run, combat, Math.max(0, raw), events, foe);
        if (run.hp <= 0) break;
      }
    } else if (move.intent === "defend") {
      foe.block += move.block;
      events.push({ kind: "foe-block", foe, amount: move.block });
    } else if (move.intent === "buff") {
      foe.strength += move.strength;
      events.push({ kind: "foe-status", foe, text: `+${move.strength} Strength` });
    } else if (move.intent === "debuff") {
      if (move.weak) combat.weak += move.weak;
      if (move.vuln) combat.vuln += move.vuln;
      events.push({ kind: "hero-status", text: move.label });
    } else if (move.intent === "burn") {
      combat.burn += move.burn;
      events.push({ kind: "hero-status", text: `${move.burn} Burn` });
    }
    advanceMove(foe);
    if (foe.weak > 0) foe.weak -= 1;
    if (foe.vuln > 0) foe.vuln -= 1;
    checkCombatEnd(run, combat, events);
    if (combat.over) return events;
  }

  // The hero's own burn ticks as the new turn dawns.
  if (combat.burn > 0) {
    const tick = combat.burn;
    combat.burn = Math.max(0, combat.burn - 1);
    combat.heroBlock = 0;
    damageHero(run, combat, tick, events, null);
    checkCombatEnd(run, combat, events);
    if (combat.over) return events;
  } else {
    combat.heroBlock = 0;
  }
  if (combat.weak > 0) combat.weak -= 1;
  if (combat.vuln > 0) combat.vuln -= 1;

  combat.turn += 1;
  combat.energy = combat.maxEnergy + (combat.atlasPower ? 1 : 0);
  drawCards(combat, 5 + (combat.atlasPower ? 1 : 0));
  events.push({ kind: "turn-start", turn: combat.turn });
  return events;
}
