// Emberfall Atlas — screens, input and animation.
// Rules live in engine.js; this file turns state into a game you can play:
// menu, branching atlas map, card combat, rewards, campfires and shrines.

import {
  makeStarterDeck, draftRewardCards, draftRelic, draftPotion,
  resolveCard, RELIC_LIBRARY,
} from "./cards.js";
import { makeEncounter, describeIntent } from "./foes.js";
import { buildAtlas, nodeById, reachableNodes, NODE_KINDS, BOSS_ROW } from "./atlas.js";
import { backdropSvg, heroPortrait, foePortrait, cardArt } from "./art.js";
import {
  makeRng, createCombat, playCard, usePotion, endTurn, hasRelic, livingFoes,
} from "./engine.js";

const screen = document.getElementById("screen");
const backdrop = document.getElementById("backdrop");
const modalRoot = document.getElementById("modal-root");
const floaterRoot = document.getElementById("floater-root");

let run = null;       // the whole run: hp, deck, relics, map
let combat = null;    // the current fight, if any
let selected = null;  // {kind:"card", inst} | {kind:"potion", index} awaiting a target
let busy = false;     // true while the enemy turn animates
let combatLog = "";
let soundOn = true;
let audioCtx = null;

// ---------- small helpers ----------
const el = (html) => {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function toast(message) {
  const t = document.getElementById("toast");
  t.textContent = message;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 2600);
}

function beep(freq, dur = 0.09, type = "triangle", gain = 0.05) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audioCtx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
  } catch { /* sound is a garnish, never a gate */ }
}

function setBackdrop(mood) { backdrop.innerHTML = backdropSvg(mood); }

function fitStage() {
  const stage = document.getElementById("stage");
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener("resize", fitStage);

function seedEmbers() {
  const root = document.getElementById("embers");
  for (let i = 0; i < 26; i++) {
    const dot = document.createElement("span");
    dot.className = "ember-dot";
    const size = 3 + Math.random() * 6;
    dot.style.width = dot.style.height = `${size}px`;
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.animationDuration = `${7 + Math.random() * 9}s`;
    dot.style.animationDelay = `${-Math.random() * 12}s`;
    root.appendChild(dot);
  }
}

function updateTopbar() {
  if (!run) return;
  document.querySelector("#stat-hp b").textContent = `${run.hp}/${run.maxHp}`;
  document.querySelector("#stat-gold b").textContent = run.gold;
  document.querySelector("#stat-floor b").textContent =
    run.currentNodeId ? `${nodeById(run.atlas, run.currentNodeId).row + 1}/${BOSS_ROW + 1}` : "—";
  document.querySelector("#stat-seed b").textContent = run.seed.toString(36).toUpperCase();
  document.getElementById("deck-count").textContent = run.deck.length;
  const tray = document.getElementById("relic-tray");
  tray.innerHTML = "";
  for (const relic of run.relics) {
    const chip = el(`<span class="relic-chip" title="${esc(relic.name)} — ${esc(relic.text)}">${relic.icon}</span>`);
    tray.appendChild(chip);
  }
}

// ---------- run lifecycle ----------
function newRun() {
  const params = new URLSearchParams(location.search);
  const seed = params.has("seed")
    ? (parseInt(params.get("seed"), 36) >>> 0) || 1
    : (Math.floor(Math.random() * 0xffffff) + 1) >>> 0;
  const rng = makeRng(seed);
  run = {
    seed, rng,
    hp: 72, maxHp: 72, gold: 50,
    deck: makeStarterDeck(),
    relics: [],
    potions: [draftPotion(rng), null],
    atlas: buildAtlas(rng),
    currentNodeId: null,
    floorsCleared: 0,
    cardsPlayed: 0,
  };
  combat = null; selected = null; busy = false;
  updateTopbar();
  showMap("The road is drawn in ash. Choose your first room, Wren.");
}

function gainRelic(relic) {
  if (!relic) return;
  run.relics.push(relic);
  if (relic.id === "travelers-blanket") { run.maxHp += 10; run.hp += 10; }
  if (relic.id === "iron-rations") { run.maxHp += 4; run.hp = Math.min(run.maxHp, run.hp + 12); }
  updateTopbar();
  toast(`Relic gained: ${relic.name}`);
  beep(880, 0.16, "sine", 0.06);
}

// ---------- menu ----------
function showMenu() {
  setBackdrop("road");
  const fan = makeStarterDeck().slice(0, 7);
  screen.innerHTML = "";
  const pad = el(`<div class="screen-pad menu-pad">
    <h1 class="game-title">EMBERFALL ATLAS</h1>
    <p class="tagline">Chart the burning road. Build your deck. Slay the Ashen Cartographer.</p>
    <div class="menu-deck-fan"></div>
    <button id="start-run" class="big-button">▶ &nbsp;BEGIN THE RUN</button>
    <div class="howto">
      <div class="howto-card"><h3>⚔ READ THE INTENT</h3>
        <p>Every enemy telegraphs its next move above its head — attack, guard, curse or burn. Spend your <b>3 Energy</b> answering the threat that matters.</p></div>
      <div class="howto-card"><h3>▦ BUILD THE DECK</h3>
        <p>Win rooms to draft new cards, relics and potions. Burn, Vulnerable, Thorns and Strength combine into plans no starter deck can make.</p></div>
      <div class="howto-card"><h3>⌖ CHOOSE THE ROAD</h3>
        <p>The atlas branches: elites guard relics, campfires heal or upgrade, shrines bargain. Every road ends at the boss. Death ends the run.</p></div>
    </div>
    <p style="margin-top:16px;font-size:15px;color:#e8cfa8">
      Mouse or keyboard — <span class="kbd">1</span>–<span class="kbd">9</span> play a card,
      <span class="kbd">Space</span> end turn, <span class="kbd">D</span> view deck</p>
  </div>`);
  const fanRoot = pad.querySelector(".menu-deck-fan");
  fan.forEach((inst, i) => {
    const card = cardElement(inst);
    card.style.transform = `rotate(${(i - 3) * 7}deg) translateY(${Math.abs(i - 3) * 7 + 4}px) scale(.66)`;
    fanRoot.appendChild(card);
  });
  pad.querySelector("#start-run").addEventListener("click", () => { beep(660, 0.12); newRun(); });
  screen.appendChild(pad);
}

// ---------- map ----------
function showMap(message) {
  setBackdrop("road");
  combat = null; selected = null; busy = false;
  updateTopbar();
  const reachable = new Set(reachableNodes(run.atlas, run.currentNodeId).map((n) => n.id));
  screen.innerHTML = "";
  const wrap = el(`<div id="map-wrap">
    <div id="map-head"><h2>⌖ THE BURNING ATLAS</h2><p>${esc(message || "Choose the next room. The road only climbs.")}</p></div>
    <div id="map-board"><svg id="map-lines" viewBox="0 0 1000 560" preserveAspectRatio="none"></svg></div>
    <div id="map-legend">
      <span><b>⚔</b> Battle</span><span><b>☠</b> Elite — relic reward</span>
      <span><b>♨</b> Campfire — heal or upgrade</span><span><b>?</b> Shrine</span>
      <span><b>◆</b> Relic cache</span><span><b>♜</b> Boss — the run ends here</span>
    </div>
  </div>`);
  const board = wrap.querySelector("#map-board");
  const lines = wrap.querySelector("#map-lines");
  let lineHtml = "";
  for (const node of run.atlas.nodes) {
    for (const targetId of node.edges) {
      const target = nodeById(run.atlas, targetId);
      const lit = node.id === run.currentNodeId || (!run.currentNodeId && node.row === 0);
      lineHtml += `<line x1="${node.x * 1000}" y1="${node.y * 560}" x2="${target.x * 1000}" y2="${target.y * 560}"
        stroke="${lit ? "#ffb35c" : "#8a6a7a"}" stroke-width="${lit ? 3.4 : 2.2}"
        stroke-dasharray="7 6" opacity="${lit ? 0.95 : 0.5}"/>`;
    }
  }
  lines.innerHTML = lineHtml;
  for (const node of run.atlas.nodes) {
    const kind = NODE_KINDS[node.kind];
    const classes = ["map-node"];
    if (node.kind === "boss") classes.push("boss");
    if (node.done) classes.push("done");
    if (reachable.has(node.id)) classes.push("reachable");
    // Labels only where they guide the eye (boss + rooms you can enter);
    // the legend names every other icon, so dense columns stay clean.
    const showLabel = node.kind === "boss" || reachable.has(node.id);
    const nodeEl = el(`<div class="${classes.join(" ")}" data-node="${node.id}"
      title="${kind.label}${node.kind === "boss" ? " — win to finish the run" : ""}"
      style="left:${node.x * 100}%;top:${node.y * 100}%">${kind.icon}${showLabel ? `<small>${kind.label}</small>` : ""}</div>`);
    if (reachable.has(node.id)) {
      nodeEl.addEventListener("click", () => enterNode(node));
    }
    board.appendChild(nodeEl);
  }
  screen.appendChild(wrap);
}

function enterNode(node) {
  run.currentNodeId = node.id;
  node.done = true;
  run.floorsCleared += 1;
  updateTopbar();
  beep(520, 0.08);
  if (node.kind === "battle" || node.kind === "elite" || node.kind === "boss") {
    startCombat(node);
  } else if (node.kind === "rest") showRest();
  else if (node.kind === "event") showShrine();
  else if (node.kind === "treasure") showTreasure();
}

// ---------- cards in the DOM ----------
function cardElement(inst, opts = {}) {
  const card = resolveCard(inst);
  const node = el(`<div class="card ${card.type} rarity-${card.rarity}${card.up ? " upgraded" : ""}"
      data-uid="${inst.uid}" title="${esc(card.name)} — ${card.type}">
    <div class="card-cost">${card.cost}</div>
    <div class="card-name">${esc(card.name)}</div>
    <div class="card-art">${cardArt(card.glyph, card.type)}</div>
    <div class="card-type">${card.type} · ${card.rarity}</div>
    <div class="card-text">${card.text}</div>
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ""}
  </div>`);
  return node;
}

function showDeckModal(title, cards, onPick) {
  const sorted = [...cards].sort((a, b) => {
    const ca = resolveCard(a), cb = resolveCard(b);
    return ca.type.localeCompare(cb.type) || ca.name.localeCompare(cb.name);
  });
  modalRoot.innerHTML = "";
  const veil = el(`<div class="modal-veil"><div class="modal-box panel">
    <h2>${esc(title)} <span style="color:#d9a05b;font-size:20px">(${cards.length} cards)</span></h2>
    <div class="deck-grid"></div>
    <button class="ghost-button" id="modal-close">Close ✕</button>
  </div></div>`);
  const grid = veil.querySelector(".deck-grid");
  for (const inst of sorted) {
    const node = cardElement(inst);
    if (onPick) {
      node.classList.add("pickable");
      node.addEventListener("click", () => { modalRoot.innerHTML = ""; onPick(inst); });
    }
    grid.appendChild(node);
  }
  veil.querySelector("#modal-close").addEventListener("click", () => { modalRoot.innerHTML = ""; });
  veil.addEventListener("click", (e) => { if (e.target === veil && !onPick) modalRoot.innerHTML = ""; });
  modalRoot.appendChild(veil);
}

// ---------- combat ----------
function startCombat(node) {
  const foes = makeEncounter(run.rng, node.row, node.kind);
  combat = createCombat(run, foes, run.rng);
  combat.nodeKind = node.kind;
  combat.nodeRow = node.row;
  selected = null; busy = false;
  combatLog = node.kind === "boss"
    ? "The Ashen Cartographer looks up from your map. “You are already drawn.”"
    : node.kind === "elite"
      ? "Something old and strong guards this room. Its relic will be yours."
      : "Embers rise. Read the intent above each enemy, then spend your Energy.";
  setBackdrop(node.kind === "boss" ? "boss" : "combat");
  renderCombat();
  showBanner(node.kind === "boss" ? "THE CARTOGRAPHER" : "YOUR TURN");
}

function statusChips(fighter, isHero) {
  const chips = [];
  const add = (text, cls, tip) => chips.push(`<span class="status-chip ${cls}" title="${esc(tip)}">${text}</span>`);
  if (fighter.strength) add(`▲ ${fighter.strength} Strength`, "good", "Attacks deal that much more damage.");
  if (!isHero && fighter.vuln) add(`◎ ${fighter.vuln} Vulnerable`, "bad", "Takes 50% more attack damage.");
  if (fighter.weak) add(`☾ ${fighter.weak} Weak`, "bad", "Attacks deal 25% less damage.");
  if (fighter.burn) add(`♨ ${fighter.burn} Burn`, "bad", "Burns for that much at the start of its turn, then fades by 1.");
  if (isHero) {
    if (combat.dexterity) add(`⛨ ${combat.dexterity} Dexterity`, "good", "Block cards grant that much more Block.");
    if (combat.thorns) add(`♣ ${combat.thorns} Thorns`, "good", "Attackers take that much damage back.");
    if (combat.vuln) add(`◎ ${combat.vuln} Vulnerable`, "bad", "You take 50% more attack damage.");
    if (combat.atlasPower) add(`⌖ Atlas Unbound`, "good", "Draw 1 extra card and gain 1 Energy each turn.");
  }
  return chips.join("");
}

function renderCombat() {
  updateTopbar();
  screen.innerHTML = "";
  const root = el(`<div id="combat">
    <div id="combat-log">${esc(combatLog)}</div>
    <div id="arena">
      <div id="hero-zone"></div>
      <div id="foe-zone"></div>
    </div>
    <div id="target-hint">Choose an enemy — click it, or press Esc to cancel</div>
    <div id="hand-zone">
      <div id="energy-orb" title="Energy: spend it to play cards. It refills each turn.">
        <div><div class="energy-num">${combat.energy}/${combat.maxEnergy}</div>
        <div class="energy-label">ENERGY</div></div>
      </div>
      <div id="potion-tray"></div>
      <div class="pile" id="draw-pile" title="Draw pile — click to inspect">
        <div><div class="pile-count">${combat.drawPile.length}</div><div class="pile-label">DRAW<br>DECK</div></div>
      </div>
      <div class="pile" id="discard-pile" title="Discard pile — click to inspect">
        <div><div class="pile-count">${combat.discardPile.length}</div><div class="pile-label">DISCARD</div></div>
      </div>
      <div class="pile" id="exhaust-pile" title="Exhausted cards are gone for this combat">
        <div><div class="pile-count">${combat.exhaustPile.length}</div><div class="pile-label">EXHAUST</div></div>
      </div>
      <div id="hand"></div>
      <button id="end-turn" ${busy ? "disabled" : ""}>END TURN ⏎</button>
    </div>
  </div>`);

  // hero
  const heroZone = root.querySelector("#hero-zone");
  heroZone.appendChild(el(`<div class="fighter hero" id="hero-fighter">
    <div class="portrait">${heroPortrait(215)}</div>
    ${combat.heroBlock ? `<div class="block-badge" title="Block absorbs damage before HP">⛨ ${combat.heroBlock}</div>` : ""}
    <div class="fighter-name">Wren, Ember Cartographer</div>
    <div class="hp-bar"><div class="hp-fill hero" style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></div>
      <div class="hp-text">♥ ${run.hp} / ${run.maxHp}</div></div>
    <div class="status-row">${statusChips(combat, true)}</div>
  </div>`));

  // foes with intent badges
  const foeZone = root.querySelector("#foe-zone");
  combat.foes.forEach((foe, index) => {
    const intent = describeIntent(foe);
    const size = foe.defId === "ashen-cartographer" ? 272 : combat.foes.length > 2 ? 178 : 208;
    const node = el(`<div class="fighter foe${foe.dead ? " dead" : ""}${selected && !foe.dead ? " targetable" : ""}"
        data-foe="${index}">
      <div class="intent-badge${intent.danger ? " danger" : intent.calm ? " calm" : ""}" title="${esc(intent.tip)}">
        <span class="intent-icon">${intent.icon}</span> ${esc(intent.text)}
      </div>
      <div class="portrait">${foePortrait(foe.kind, size)}</div>
      ${foe.block ? `<div class="block-badge" title="Block absorbs damage before HP">⛨ ${foe.block}</div>` : ""}
      <div class="fighter-name">${esc(foe.name)}</div>
      <div class="hp-bar"><div class="hp-fill" style="width:${Math.max(0, (foe.hp / foe.maxHp) * 100)}%"></div>
        <div class="hp-text">♥ ${foe.hp} / ${foe.maxHp}</div></div>
      <div class="status-row">${statusChips(foe, false)}</div>
    </div>`);
    node.addEventListener("click", () => { if (selected && !foe.dead && !busy) resolveTarget(foe); });
    foeZone.appendChild(node);
  });

  // potions
  const tray = root.querySelector("#potion-tray");
  run.potions.forEach((potion, index) => {
    const node = el(`<div class="potion${potion ? "" : " empty"}"
      title="${potion ? `${esc(potion.name)} — ${esc(potion.text)} (click to use)` : "Empty potion slot"}">${potion ? potion.icon : "○"}</div>`);
    if (potion) node.addEventListener("click", () => usePotionSlot(index));
    tray.appendChild(node);
  });

  // hand of cards, fanned
  const hand = root.querySelector("#hand");
  combat.hand.forEach((inst, i) => {
    const card = resolveCard(inst);
    const node = cardElement(inst, { key: i + 1 });
    const mid = (combat.hand.length - 1) / 2;
    // A fat hand overlaps more, so ten cards still fit between the piles.
    const overlap = combat.hand.length > 6 ? 17 + (combat.hand.length - 6) * 10 : 17;
    node.style.margin = `0 -${overlap}px`;
    node.style.transform = `rotate(${(i - mid) * 4.5}deg) translateY(${Math.abs(i - mid) * 7}px)`;
    if (card.cost > combat.energy) node.classList.add("unplayable");
    if (selected && selected.kind === "card" && selected.inst.uid === inst.uid) node.classList.add("selected");
    node.addEventListener("click", () => clickCard(inst));
    hand.appendChild(node);
  });

  root.querySelector("#target-hint").classList.toggle("show", !!selected);
  root.querySelector("#end-turn").addEventListener("click", onEndTurn);
  root.querySelector("#draw-pile").addEventListener("click", () =>
    showDeckModal("Draw pile", combat.drawPile));
  root.querySelector("#discard-pile").addEventListener("click", () =>
    showDeckModal("Discard pile", combat.discardPile));
  root.querySelector("#exhaust-pile").addEventListener("click", () =>
    showDeckModal("Exhausted", combat.exhaustPile));
  screen.appendChild(root);
}

function showBanner(text) {
  const old = document.getElementById("turn-banner");
  if (old) old.remove();
  const banner = el(`<div id="turn-banner">${esc(text)}</div>`);
  document.getElementById("stage").appendChild(banner);
  requestAnimationFrame(() => banner.classList.add("show"));
  setTimeout(() => banner.remove(), 1250);
}

function fighterCenter(foe) {
  const stage = document.getElementById("stage").getBoundingClientRect();
  const scale = stage.width / 1280;
  const node = foe
    ? document.querySelector(`[data-foe="${combat.foes.indexOf(foe)}"]`)
    : document.getElementById("hero-fighter");
  if (!node) return { x: 640, y: 300 };
  const r = node.getBoundingClientRect();
  return {
    x: (r.left + r.width / 2 - stage.left) / scale,
    y: (r.top + r.height * 0.38 - stage.top) / scale,
  };
}

function floater(text, foe, cls = "") {
  const { x, y } = fighterCenter(foe);
  const node = el(`<div class="floater ${cls}" style="left:${x + (Math.random() * 36 - 18)}px;top:${y}px">${esc(text)}</div>`);
  floaterRoot.appendChild(node);
  setTimeout(() => node.remove(), 1100);
}

function slash(foe) {
  const { x, y } = fighterCenter(foe);
  const node = el(`<div class="slash-flash" style="left:${x}px;top:${y}px">✕</div>`);
  floaterRoot.appendChild(node);
  setTimeout(() => node.remove(), 420);
  const nodeEl = foe
    ? document.querySelector(`[data-foe="${combat.foes.indexOf(foe)}"]`)
    : document.getElementById("hero-fighter");
  if (nodeEl) { nodeEl.classList.remove("hit"); void nodeEl.offsetWidth; nodeEl.classList.add("hit"); }
}

// Animate an engine event list with a stagger, then run `done`.
function animateEvents(events, done) {
  let delay = 0;
  for (const ev of events) {
    const at = delay;
    delay += ev.kind === "foe-acts" ? 340 : 210;
    setTimeout(() => {
      if (ev.kind === "foe-hit") {
        slash(ev.foe);
        floater(ev.amount > 0 ? `-${ev.amount}` : "BLOCKED", ev.foe, ev.amount > 0 ? "hurt" : "block small");
        beep(ev.source === "burn" ? 220 : 160, 0.1, "sawtooth", 0.035);
      } else if (ev.kind === "hero-hit") {
        slash(null);
        floater(ev.amount > 0 ? `-${ev.amount}` : "BLOCKED", null, ev.amount > 0 ? "hurt" : "block small");
        beep(130, 0.12, "sawtooth", 0.04);
      } else if (ev.kind === "hero-block") floater(`⛨ +${ev.amount}`, null, "block");
      else if (ev.kind === "hero-heal") floater(`♥ +${ev.amount}`, null, "heal");
      else if (ev.kind === "hero-buff" || ev.kind === "hero-status") floater(ev.text, null, "small");
      else if (ev.kind === "foe-block") floater(`⛨ +${ev.amount}`, ev.foe, "block");
      else if (ev.kind === "foe-status") floater(ev.text, ev.foe, "small");
      else if (ev.kind === "foe-dead") { floater("SLAIN", ev.foe, ""); beep(90, 0.25, "triangle", 0.06); }
      else if (ev.kind === "boss-enraged") {
        combatLog = "The Cartographer's map catches fire. He redraws the world in anger!";
        showBanner("HE BURNS");
        beep(80, 0.4, "sawtooth", 0.06);
      } else if (ev.kind === "foe-acts") combatLog = `${ev.foe.name}: ${ev.label}.`;
      if (combat) renderCombat();
    }, at);
  }
  setTimeout(() => { if (done) done(); }, delay + 60);
}

function clickCard(inst) {
  if (busy || !combat || combat.over) return;
  const card = resolveCard(inst);
  if (selected && selected.kind === "card" && selected.inst.uid === inst.uid) {
    selected = null; renderCombat(); return;
  }
  if (card.cost > combat.energy) { toast(`Not enough Energy — ${card.name} costs ${card.cost}.`); beep(180, 0.08); return; }
  if (card.target === "foe") {
    const alive = livingFoes(combat);
    if (alive.length === 1) { playSelectedCard(inst, alive[0]); return; }
    selected = { kind: "card", inst };
    combatLog = `${card.name}: choose an enemy.`;
    renderCombat();
    beep(740, 0.06);
  } else {
    playSelectedCard(inst, null);
  }
}

function playSelectedCard(inst, target) {
  const card = resolveCard(inst);
  selected = null;
  run.cardsPlayed += 1;
  const { ok, events } = playCard(run, combat, inst, target);
  if (!ok) return;
  combatLog = `You play ${card.name}${target ? ` on ${target.name}` : ""}.`;
  beep(card.type === "attack" ? 440 : 620, 0.09);
  renderCombat();
  busy = true;
  animateEvents(events, () => {
    busy = false;
    if (combat && combat.over) finishCombat();
    else if (combat) renderCombat();
  });
}

function usePotionSlot(index) {
  if (busy || !combat || combat.over) return;
  const potion = run.potions[index];
  if (!potion) return;
  if (potion.target === "foe") {
    const alive = livingFoes(combat);
    if (alive.length === 1) { drinkPotion(index, alive[0]); return; }
    selected = { kind: "potion", index };
    combatLog = `${potion.name}: choose an enemy.`;
    renderCombat();
  } else {
    drinkPotion(index, null);
  }
}

function drinkPotion(index, target) {
  const potion = run.potions[index];
  run.potions[index] = null;
  selected = null;
  combatLog = `You use ${potion.name}.`;
  beep(980, 0.12, "sine");
  const events = usePotion(run, combat, potion, target);
  renderCombat();
  busy = true;
  animateEvents(events, () => {
    busy = false;
    if (combat && combat.over) finishCombat();
    else if (combat) renderCombat();
  });
}

function resolveTarget(foe) {
  if (!selected) return;
  if (selected.kind === "card") playSelectedCard(selected.inst, foe);
  else drinkPotion(selected.index, foe);
}

function onEndTurn() {
  if (busy || !combat || combat.over) return;
  selected = null;
  busy = true;
  combatLog = "You lower your lantern. The road answers…";
  showBanner("ENEMY TURN");
  beep(300, 0.12);
  renderCombat();
  const events = endTurn(run, combat);
  setTimeout(() => {
    animateEvents(events, () => {
      busy = false;
      if (combat && combat.over) finishCombat();
      else if (combat) {
        combatLog = `Turn ${combat.turn}. Energy refilled — read the new intents.`;
        renderCombat();
        showBanner("YOUR TURN");
      }
    });
  }, 420);
}

function finishCombat() {
  const won = combat.won;
  const kind = combat.nodeKind;
  const row = combat.nodeRow;
  combat = null; selected = null; busy = false;
  if (!won) { showDefeat(); return; }
  if (kind === "boss") { showVictory(); return; }
  if (hasRelic(run, "kettle-heart")) run.hp = Math.min(run.maxHp, run.hp + 6);
  let gold = kind === "elite" ? 34 + Math.floor(run.rng() * 18) : 14 + Math.floor(run.rng() * 14) + row * 2;
  if (hasRelic(run, "gilded-ink")) gold = Math.round(gold * 1.3);
  run.gold += gold;
  const potion = run.rng() < 0.4 ? draftPotion(run.rng) : null;
  const relic = kind === "elite" ? draftRelic(run.rng, run.relics.map((r) => r.id)) : null;
  showReward({ gold, potion, relic, elite: kind === "elite", row });
}

// ---------- reward / rest / shrine / treasure ----------
function showReward({ gold, potion, relic, elite, row }) {
  setBackdrop("road");
  updateTopbar();
  const draft = draftRewardCards(run.rng, row, elite);
  screen.innerHTML = "";
  const pad = el(`<div class="screen-pad">
    <div class="big-emblem">✦</div>
    <h2 class="screen-title">${elite ? "ELITE SLAIN" : "VICTORY"}</h2>
    <p class="screen-sub">The ash settles. Choose one card for your deck — or walk on without it.</p>
    <div class="reward-loot">
      <span class="loot-chip">◉ +${gold} gold</span>
      ${potion ? `<span class="loot-chip">${potion.icon} ${esc(potion.name)}</span>` : ""}
      ${relic ? `<span class="loot-chip">${relic.icon} ${esc(relic.name)} — ${esc(relic.text)}</span>` : ""}
      ${hasRelic(run, "kettle-heart") ? `<span class="loot-chip">♥ Kettle Heart +6 HP</span>` : ""}
    </div>
    <div class="choice-row"></div>
    <button class="ghost-button" id="skip-reward">Skip — keep the deck lean →</button>
  </div>`);
  const rowEl = pad.querySelector(".choice-row");
  for (const inst of draft) {
    const node = cardElement(inst);
    node.addEventListener("click", () => {
      run.deck.push(inst);
      toast(`${resolveCard(inst).name} added to your deck (${run.deck.length} cards).`);
      beep(780, 0.12);
      collectLoot(potion, relic);
      showMap("A new card rides in the deck. The road climbs on.");
    });
    rowEl.appendChild(node);
  }
  pad.querySelector("#skip-reward").addEventListener("click", () => {
    collectLoot(potion, relic);
    showMap("You leave the spoils in the ash. The road climbs on.");
  });
  screen.appendChild(pad);
  beep(660, 0.14, "sine", 0.05);
}

function collectLoot(potion, relic) {
  if (potion) {
    const slot = run.potions.indexOf(null);
    if (slot >= 0) run.potions[slot] = potion;
    else toast("Potion slots full — the flask is left behind.");
  }
  if (relic) gainRelic(relic);
  updateTopbar();
}

function showRest() {
  setBackdrop("camp");
  updateTopbar();
  const healPct = 30 + (hasRelic(run, "travelers-blanket") ? 15 : 0);
  const healAmt = Math.min(run.maxHp - run.hp, Math.ceil((run.maxHp * healPct) / 100));
  screen.innerHTML = "";
  const pad = el(`<div class="screen-pad">
    <div class="big-emblem">♨</div>
    <h2 class="screen-title">CAMPFIRE</h2>
    <p class="screen-sub">A pocket of unburned night. Rest, or hone a card by lantern-light.</p>
    <div class="option-cards">
      <div class="option-card" id="rest-heal"><div class="option-icon">♥</div>
        <h3>REST</h3><p>Heal <b>${healAmt} HP</b> (${healPct}% of max).<br>Currently ${run.hp}/${run.maxHp} HP.</p></div>
      <div class="option-card" id="rest-upgrade"><div class="option-icon">▲</div>
        <h3>HONE A CARD</h3><p>Upgrade one card in your deck — stronger numbers, sometimes a lower cost. Forever.</p></div>
      <div class="option-card" id="rest-leave"><div class="option-icon">⌖</div>
        <h3>WALK ON</h3><p>Save nothing, gain nothing. The boss is not getting any weaker.</p></div>
    </div>
  </div>`);
  pad.querySelector("#rest-heal").addEventListener("click", () => {
    run.hp += healAmt;
    toast(`Rested. +${healAmt} HP.`);
    beep(700, 0.16, "sine");
    showMap("Warmer, steadier. Choose the next room.");
  });
  pad.querySelector("#rest-upgrade").addEventListener("click", () => {
    const upgradable = run.deck.filter((c) => !c.up);
    if (!upgradable.length) { toast("Every card is already honed."); return; }
    showDeckModal("Choose a card to upgrade", upgradable, (inst) => {
      inst.up = true;
      toast(`${resolveCard(inst).name} — honed by lantern-light.`);
      beep(920, 0.16, "sine");
      showMap("The card gleams. Choose the next room.");
    });
  });
  pad.querySelector("#rest-leave").addEventListener("click", () =>
    showMap("You walk on through the dark."));
  screen.appendChild(pad);
}

function showShrine() {
  setBackdrop("camp");
  updateTopbar();
  const relic = draftRelic(run.rng, run.relics.map((r) => r.id));
  screen.innerHTML = "";
  const pad = el(`<div class="screen-pad">
    <div class="big-emblem">?</div>
    <h2 class="screen-title">SHRINE OF THE UNMAPPED</h2>
    <p class="screen-sub">A stone hand holds an empty bowl. The road offers three bargains.</p>
    <div class="option-cards">
      <div class="option-card" id="shrine-gold"><div class="option-icon">◉</div>
        <h3>OFFER 40 GOLD</h3><p>${relic ? `Receive the <b>${esc(relic.name)}</b>: ${esc(relic.text)}` : "The bowl is already full of your relics."}<br>You carry ${run.gold} gold.</p></div>
      <div class="option-card" id="shrine-blood"><div class="option-icon">♥</div>
        <h3>OFFER 8 HP</h3><p>The stone drinks, then sharpens one card of your choosing. Upgrade it forever.</p></div>
      <div class="option-card" id="shrine-pray"><div class="option-icon">✦</div>
        <h3>PRAY</h3><p>Kneel in the ash. Heal <b>18 HP</b> and take a random potion.</p></div>
    </div>
    <button class="ghost-button" id="shrine-leave">Leave the bowl empty →</button>
  </div>`);
  pad.querySelector("#shrine-gold").addEventListener("click", () => {
    if (!relic) { toast("Nothing left to buy here."); return; }
    if (run.gold < 40) { toast("Not enough gold — the bowl stays empty."); beep(180, 0.1); return; }
    run.gold -= 40;
    gainRelic(relic);
    showMap("The bargain is struck. Choose the next room.");
  });
  pad.querySelector("#shrine-blood").addEventListener("click", () => {
    if (run.hp <= 8) { toast("That offering would end the run."); return; }
    const upgradable = run.deck.filter((c) => !c.up);
    if (!upgradable.length) { toast("Every card is already honed."); return; }
    run.hp -= 8;
    updateTopbar();
    showDeckModal("The stone sharpens… choose a card", upgradable, (inst) => {
      inst.up = true;
      toast(`${resolveCard(inst).name} — bought with blood.`);
      showMap("It stings. It gleams. Choose the next room.");
    });
  });
  pad.querySelector("#shrine-pray").addEventListener("click", () => {
    run.hp = Math.min(run.maxHp, run.hp + 18);
    const potion = draftPotion(run.rng);
    const slot = run.potions.indexOf(null);
    if (slot >= 0) run.potions[slot] = potion;
    toast(`Healed 18 HP${slot >= 0 ? `, gained ${potion.name}` : ""}.`);
    beep(760, 0.16, "sine");
    showMap("The ash is kind, this once. Choose the next room.");
  });
  pad.querySelector("#shrine-leave").addEventListener("click", () =>
    showMap("Some bowls are best left empty."));
  screen.appendChild(pad);
}

function showTreasure() {
  setBackdrop("camp");
  updateTopbar();
  const owned = run.relics.map((r) => r.id);
  const first = draftRelic(run.rng, owned);
  const second = first ? draftRelic(run.rng, [...owned, first.id]) : null;
  const options = [first, second].filter(Boolean);
  screen.innerHTML = "";
  const pad = el(`<div class="screen-pad">
    <div class="big-emblem">◆</div>
    <h2 class="screen-title">RELIC CACHE</h2>
    <p class="screen-sub">A surveyor's strongbox, unburned. Take one relic — the road keeps the other.</p>
    <div class="option-cards"></div>
    ${options.length ? "" : `<button class="big-button" id="treasure-leave">WALK ON</button>`}
  </div>`);
  const rowEl = pad.querySelector(".option-cards");
  for (const relic of options) {
    const node = el(`<div class="option-card"><div class="option-icon">${relic.icon}</div>
      <h3>${esc(relic.name.toUpperCase())}</h3><p>${esc(relic.text)}</p></div>`);
    node.addEventListener("click", () => {
      gainRelic(relic);
      showMap(`${relic.name} rides with you now. Choose the next room.`);
    });
    rowEl.appendChild(node);
  }
  const leave = pad.querySelector("#treasure-leave");
  if (leave) leave.addEventListener("click", () => showMap("The strongbox was empty. Onward."));
  screen.appendChild(pad);
}

// ---------- endings ----------
function runSummary() {
  return `<div class="reward-loot">
    <span class="loot-chip">⌖ ${run.floorsCleared} rooms crossed</span>
    <span class="loot-chip">▦ ${run.deck.length}-card deck</span>
    <span class="loot-chip">✦ ${run.relics.length} relics</span>
    <span class="loot-chip">⚔ ${run.cardsPlayed} cards played</span>
    <span class="loot-chip">✦ seed ${run.seed.toString(36).toUpperCase()}</span>
  </div>`;
}

function showVictory() {
  setBackdrop("road");
  updateTopbar();
  screen.innerHTML = "";
  const pad = el(`<div class="screen-pad">
    <div class="big-emblem">♜</div>
    <h2 class="screen-title">THE ROAD IS YOURS</h2>
    <p class="screen-sub">The Ashen Cartographer folds like a burned page. Wren draws the first
      true map of Emberfall — every road on it is one she chose.</p>
    ${runSummary()}
    <button class="big-button" id="again">↻ &nbsp;NEW RUN, NEW ROAD</button>
  </div>`);
  pad.querySelector("#again").addEventListener("click", newRun);
  screen.appendChild(pad);
  beep(880, 0.3, "sine", 0.06);
}

function showDefeat() {
  setBackdrop("boss");
  updateTopbar();
  screen.innerHTML = "";
  const pad = el(`<div class="screen-pad">
    <div class="big-emblem">☠</div>
    <h2 class="screen-title">THE MAP BURNS</h2>
    <p class="screen-sub">Wren falls, and the road redraws itself without her.
      The deck was almost a plan. Almost is how roguelikes teach.</p>
    ${runSummary()}
    <button class="big-button" id="again">↻ &nbsp;TRY ANOTHER ROAD</button>
  </div>`);
  pad.querySelector("#again").addEventListener("click", newRun);
  screen.appendChild(pad);
  beep(110, 0.4, "triangle", 0.06);
}

// ---------- global input ----------
document.getElementById("deck-button").addEventListener("click", () => {
  if (run) showDeckModal("Your deck", run.deck);
  else toast("Begin a run first — your starter deck awaits.");
});
document.getElementById("sound-button").addEventListener("click", (e) => {
  soundOn = !soundOn;
  e.currentTarget.textContent = soundOn ? "♪" : "∅";
  toast(soundOn ? "Sound on." : "Sound off.");
});

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (modalRoot.innerHTML) { modalRoot.innerHTML = ""; return; }
    if (selected && combat) { selected = null; renderCombat(); }
    return;
  }
  if (e.key === "d" || e.key === "D") {
    if (run && !modalRoot.innerHTML) showDeckModal("Your deck", run.deck);
    return;
  }
  if (!combat || busy || modalRoot.innerHTML) {
    if ((e.key === "Enter" || e.key === " ") && !run) { e.preventDefault(); newRun(); }
    return;
  }
  if (e.key === " " || e.key === "Enter") { e.preventDefault(); onEndTurn(); return; }
  const num = parseInt(e.key, 10);
  if (num >= 1 && num <= combat.hand.length) clickCard(combat.hand[num - 1]);
});

// A quiet starting state for the top bar before the first run.
run = null;
document.querySelector("#stat-hp b").textContent = "72/72";
document.querySelector("#stat-gold b").textContent = "50";
document.querySelector("#stat-seed b").textContent = "—";
fitStage();
seedEmbers();
showMenu();
