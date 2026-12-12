// The atlas: a branching map of rooms that ends at the boss.
// Row 0 is where the road begins; every road climbs to the Ashen Cartographer.

export const NODE_KINDS = {
  battle: { icon: "⚔", label: "Battle" },
  elite: { icon: "☠", label: "Elite" },
  rest: { icon: "♨", label: "Campfire" },
  event: { icon: "?", label: "Shrine" },
  treasure: { icon: "◆", label: "Relic Cache" },
  boss: { icon: "♜", label: "The Ashen Cartographer" },
};

const ROW_SIZES = [3, 3, 4, 3, 4, 3, 4, 2, 1];
export const BOSS_ROW = ROW_SIZES.length - 1;

function kindForRow(rng, row, col, rowSize) {
  if (row === 0) return "battle";
  if (row === BOSS_ROW) return "boss";
  if (row === BOSS_ROW - 1) return "rest"; // one last fire before the end
  if (row === 4 && col === Math.floor(rowSize / 2)) return "treasure";
  const roll = rng();
  if (row >= 3 && roll < 0.16) return "elite";
  if (roll < 0.30) return "event";
  if (roll < 0.44) return "rest";
  return "battle";
}

// Build the whole map up front from the run seed, so the road ahead is honest:
// what the map shows is exactly what the run holds.
export function buildAtlas(rng) {
  const nodes = [];
  const rows = [];
  ROW_SIZES.forEach((size, row) => {
    const rowNodes = [];
    for (let col = 0; col < size; col++) {
      const spread = size === 1 ? 0.5 : 0.14 + (0.72 * col) / (size - 1);
      const node = {
        id: `r${row}c${col}`,
        row, col,
        x: spread + (rng() - 0.5) * 0.045,
        y: 0.94 - (row / BOSS_ROW) * 0.88 + (rng() - 0.5) * 0.012,
        kind: kindForRow(rng, row, col, size),
        edges: [],
        done: false,
      };
      rowNodes.push(node);
      nodes.push(node);
    }
    rows.push(rowNodes);
  });

  // Roads: each room leads to the nearest room above, sometimes two.
  for (let row = 0; row < BOSS_ROW; row++) {
    for (const node of rows[row]) {
      const above = [...rows[row + 1]].sort(
        (a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(above[0].id);
      if (above[1] && rng() < 0.42 && Math.abs(above[1].x - node.x) < 0.34) {
        node.edges.push(above[1].id);
      }
    }
    // No orphan rooms: every room above must be reachable from somewhere.
    for (const target of rows[row + 1]) {
      const reached = rows[row].some((n) => n.edges.includes(target.id));
      if (!reached) {
        const nearest = [...rows[row]].sort(
          (a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.edges.push(target.id);
      }
    }
  }
  return { nodes, rows };
}

export function nodeById(atlas, id) {
  return atlas.nodes.find((n) => n.id === id) || null;
}

// Rooms the player may enter next: the first row, or the roads out of here.
export function reachableNodes(atlas, currentId) {
  if (!currentId) return atlas.rows[0];
  const current = nodeById(atlas, currentId);
  if (!current) return [];
  return current.edges.map((id) => nodeById(atlas, id)).filter(Boolean);
}
