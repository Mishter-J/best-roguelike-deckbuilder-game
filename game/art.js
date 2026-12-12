// All art is drawn here as inline SVG: the backdrop, Wren the cartographer,
// every foe's portrait and the emblem on each card. No image files, no network.

export function backdropSvg(mood = "road") {
  const skies = {
    road: ["#2b1635", "#6e2b3a", "#c95a2e"],
    combat: ["#1d1029", "#57253a", "#a8482a"],
    boss: ["#140a20", "#3d1a33", "#7a2430"],
    camp: ["#16202e", "#2e3a4a", "#7a4a2e"],
  };
  const [top, mid, low] = skies[mood] || skies.road;
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${top}"/><stop offset=".55" stop-color="${mid}"/>
      <stop offset="1" stop-color="${low}"/>
    </linearGradient>
    <radialGradient id="moonglow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#ffe9c4" stop-opacity=".95"/>
      <stop offset=".35" stop-color="#ffcf8a" stop-opacity=".45"/>
      <stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a2030"/><stop offset="1" stop-color="#170c16"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#sky)"/>
  <circle cx="1052" cy="128" r="150" fill="url(#moonglow)"/>
  <circle cx="1052" cy="128" r="52" fill="#ffedcb"/>
  <circle cx="1032" cy="112" r="9" fill="#ecd3a4"/><circle cx="1072" cy="146" r="6" fill="#ecd3a4"/>
  ${stars()}
  <path d="M0 470 L180 330 L330 440 L520 300 L700 450 L880 320 L1060 440 L1280 340 L1280 720 L0 720 Z" fill="#2c1830" opacity=".82"/>
  <path d="M0 540 L220 420 L420 520 L640 400 L860 530 L1080 430 L1280 520 L1280 720 L0 720 Z" fill="#221226" opacity=".92"/>
  <path d="M560 720 L640 520 L720 720 Z" fill="#ff8a3d" opacity=".16"/>
  <path d="M596 720 L640 545 L684 720 Z" fill="#ffb35c" opacity=".22"/>
  <rect y="560" width="1280" height="160" fill="url(#ground)" opacity=".88"/>
  ${deadTree(96, 575, 1.15)}${deadTree(1186, 585, 1.3)}${deadTree(240, 600, .8)}
  ${ruinArch(452, 560)}${ruinArch(856, 566)}
  <ellipse cx="640" cy="700" rx="620" ry="46" fill="#000" opacity=".35"/>
</svg>`;
}

function stars() {
  let out = "";
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 90; i++) {
    const x = Math.floor(rnd() * 1280), y = Math.floor(rnd() * 300);
    const r = (rnd() * 1.6 + 0.6).toFixed(1), o = (0.25 + rnd() * 0.65).toFixed(2);
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9c4" opacity="${o}"/>`;
  }
  return out;
}

function deadTree(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})" stroke="#12081a" stroke-width="7" stroke-linecap="round" fill="none">
    <path d="M0 0 C -4 -60 2 -110 -6 -165"/>
    <path d="M-4 -105 C -34 -128 -52 -150 -66 -182" stroke-width="5"/>
    <path d="M-2 -130 C 26 -150 40 -176 46 -205" stroke-width="5"/>
    <path d="M-6 -165 C -20 -186 -24 -205 -22 -226" stroke-width="4"/>
    <path d="M-40 -140 C -58 -146 -72 -142 -86 -152" stroke-width="3.5"/>
  </g>`;
}

function ruinArch(x, y) {
  return `<g transform="translate(${x} ${y})" fill="#1c0f22">
    <rect x="-58" y="-118" width="20" height="118"/><rect x="38" y="-118" width="20" height="118"/>
    <path d="M-66 -118 A 66 52 0 0 1 66 -118 L 46 -118 A 46 36 0 0 0 -46 -118 Z"/>
    <rect x="-70" y="-132" width="34" height="14"/><rect x="30" y="-128" width="26" height="10"/>
  </g>`;
}

// Wren, the ember cartographer: teal cloak, brass lantern, a map that burns at the edges.
export function heroPortrait(size = 210) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 220 220" role="img" aria-label="Wren the Ember Cartographer">
  <ellipse cx="110" cy="202" rx="62" ry="12" fill="#000" opacity=".4"/>
  <path d="M110 34 C 66 44 52 96 46 202 L 174 202 C 168 96 154 44 110 34 Z" fill="#1f5a5e"/>
  <path d="M110 34 C 82 42 68 92 62 202 L 96 202 C 92 120 96 62 110 34 Z" fill="#2a7578"/>
  <path d="M46 202 L174 202 L166 168 L54 168 Z" fill="#17444a"/>
  <path d="M54 168 L166 168" stroke="#ffb35c" stroke-width="4"/>
  <circle cx="110" cy="66" r="30" fill="#f2c49b"/>
  <path d="M76 62 C 78 30 142 30 144 62 C 130 48 90 48 76 62 Z" fill="#5a3423"/>
  <path d="M72 58 C 92 26 128 26 148 58 L 158 50 C 134 14 86 14 62 50 Z" fill="#17444a"/>
  <circle cx="99" cy="68" r="3.4" fill="#2c1a12"/><circle cx="121" cy="68" r="3.4" fill="#2c1a12"/>
  <path d="M101 82 Q110 88 119 82" stroke="#8a4a2e" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M84 104 L136 104 L128 150 L92 150 Z" fill="#f3e2bc"/>
  <path d="M92 118 C 104 108 114 128 128 114" stroke="#b03a2a" stroke-width="3" fill="none" stroke-dasharray="5 4"/>
  <circle cx="94" cy="120" r="4" fill="#b03a2a"/><path d="M124 108 l4 8 M128 108 l-4 8" stroke="#2c1a12" stroke-width="2.4"/>
  <path d="M150 108 C 168 116 176 128 178 142" stroke="#f2c49b" stroke-width="11" fill="none" stroke-linecap="round"/>
  <g transform="translate(178 158)">
    <circle r="27" fill="#ffcf8a" opacity=".35"/>
    <rect x="-13" y="-18" width="26" height="34" rx="5" fill="#3a2418" stroke="#d9a05b" stroke-width="3"/>
    <path d="M0 -11 C 8 0 6 8 0 13 C -6 8 -8 0 0 -11 Z" fill="#ffb35c"/>
    <path d="M-8 -18 Q0 -28 8 -18" stroke="#d9a05b" stroke-width="3" fill="none"/>
  </g>
  <path d="M70 108 C 56 122 50 138 52 154" stroke="#f2c49b" stroke-width="11" fill="none" stroke-linecap="round"/>
  <rect x="34" y="150" width="36" height="13" rx="6" fill="#e8d3a8" transform="rotate(-24 52 156)"/>
</svg>`;
}

const FOE_ART = {
  imp: (s) => `<path d="M60 190 C50 130 66 92 110 88 C154 92 170 130 160 190 Z" fill="#7a2e3a"/>
    <circle cx="110" cy="66" r="38" fill="#9c3a44"/>
    <path d="M78 44 C60 30 52 12 56 2 C72 12 84 26 88 40 Z" fill="#e8d3a8"/>
    <path d="M142 44 C160 30 168 12 164 2 C148 12 136 26 132 40 Z" fill="#e8d3a8"/>
    <circle cx="95" cy="62" r="6" fill="#ffd76a"/><circle cx="125" cy="62" r="6" fill="#ffd76a"/>
    <path d="M92 86 Q110 98 128 86 L122 96 L114 88 L106 96 L98 88 Z" fill="#fff3dd"/>
    <path d="M58 140 C34 148 24 166 28 184" stroke="#7a2e3a" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M162 140 C186 148 196 166 192 184" stroke="#7a2e3a" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M110 118 C122 132 120 146 110 154 C100 146 98 132 110 118 Z" fill="#ffb35c"/>`,
  husk: () => `<path d="M72 202 L84 96 L136 96 L148 202 Z" fill="#3d2c1e"/>
    <path d="M84 96 C70 60 84 34 110 30 C136 34 150 60 136 96 Z" fill="#4d3a26"/>
    <path d="M88 52 C60 40 44 22 40 4 M110 38 C108 18 114 6 124 -4 M132 52 C158 42 174 26 180 8" stroke="#2c1e12" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="96" cy="66" r="5.5" fill="#9fe870"/><circle cx="124" cy="66" r="5.5" fill="#9fe870"/>
    <path d="M94 88 Q110 80 126 88" stroke="#12081a" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M78 130 C48 138 34 158 36 182 M142 130 C172 138 186 158 184 182" stroke="#3d2c1e" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M96 150 l8 -14 l8 14 l8 -14 l8 14" stroke="#5d7a3a" stroke-width="5" fill="none"/>`,
  moth: () => `<ellipse cx="52" cy="92" rx="52" ry="72" fill="#5a4a7a" transform="rotate(-24 52 92)"/>
    <ellipse cx="168" cy="92" rx="52" ry="72" fill="#5a4a7a" transform="rotate(24 168 92)"/>
    <ellipse cx="60" cy="100" rx="30" ry="46" fill="#7a68a0" transform="rotate(-24 60 100)"/>
    <ellipse cx="160" cy="100" rx="30" ry="46" fill="#7a68a0" transform="rotate(24 160 100)"/>
    <circle cx="52" cy="76" r="13" fill="#ffd76a"/><circle cx="168" cy="76" r="13" fill="#ffd76a"/>
    <circle cx="52" cy="76" r="6" fill="#2c1a3a"/><circle cx="168" cy="76" r="6" fill="#2c1a3a"/>
    <ellipse cx="110" cy="122" rx="27" ry="66" fill="#3d2c55"/>
    <circle cx="110" cy="58" r="24" fill="#4d3a6e"/>
    <circle cx="101" cy="56" r="5" fill="#ffcf8a"/><circle cx="119" cy="56" r="5" fill="#ffcf8a"/>
    <path d="M98 38 C86 20 72 12 58 12 M122 38 C134 20 148 12 162 12" stroke="#3d2c55" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M92 150 Q110 160 128 150" stroke="#b48ae0" stroke-width="4" fill="none"/>`,
  knight: () => `<path d="M62 202 L72 104 L148 104 L158 202 Z" fill="#33333d"/>
    <path d="M72 104 L148 104 L142 202 L78 202 Z" fill="#454552"/>
    <path d="M78 66 C78 34 142 34 142 66 L142 96 L78 96 Z" fill="#55555f"/>
    <path d="M110 30 C104 12 118 4 132 8 C120 16 118 26 122 38 Z" fill="#ff8a3d"/>
    <rect x="86" y="64" width="48" height="9" rx="4" fill="#12081a"/>
    <circle cx="99" cy="68" r="3" fill="#ffb35c"/><circle cx="121" cy="68" r="3" fill="#ffb35c"/>
    <path d="M110 104 L110 202" stroke="#2a2a33" stroke-width="5"/>
    <path d="M28 116 L66 104 L66 168 C66 188 46 198 28 190 Z" fill="#5a2e2e" stroke="#d9a05b" stroke-width="4"/>
    <path d="M47 122 C56 136 54 150 47 158 C40 150 38 136 47 122 Z" fill="#ffb35c"/>
    <path d="M158 118 L196 62" stroke="#cfd6dd" stroke-width="8" stroke-linecap="round"/>
    <path d="M150 128 L166 112" stroke="#d9a05b" stroke-width="7" stroke-linecap="round"/>`,
  wraith: () => `<path d="M110 22 C72 30 60 78 64 130 L58 196 L82 178 L98 198 L112 180 L128 198 L142 178 L162 196 L156 128 C160 76 148 30 110 22 Z" fill="#b8c8d8" opacity=".92"/>
    <path d="M110 22 C86 28 74 66 76 120 L84 186 L98 172 L110 188 L122 172 L136 186 L144 118 C146 64 134 28 110 22 Z" fill="#dce8f2"/>
    <ellipse cx="94" cy="70" rx="7" ry="11" fill="#1d2a3a"/><ellipse cx="126" cy="70" rx="7" ry="11" fill="#1d2a3a"/>
    <ellipse cx="110" cy="100" rx="8" ry="13" fill="#1d2a3a"/>
    <path d="M64 120 C40 130 30 148 34 166 M156 120 C180 130 190 148 186 166" stroke="#b8c8d8" stroke-width="11" fill="none" stroke-linecap="round"/>
    <circle cx="110" cy="146" r="17" fill="none" stroke="#7fb8d9" stroke-width="4"/>
    <path d="M98 158 L122 134" stroke="#7fb8d9" stroke-width="3.5"/>`,
  boar: () => `<ellipse cx="110" cy="132" rx="78" ry="56" fill="#5d4030"/>
    <ellipse cx="110" cy="120" rx="70" ry="48" fill="#6e4c38"/>
    <path d="M52 96 l10 -26 l12 20 l12 -28 l12 22 l12 -28 l12 22 l12 -26 l10 24" stroke="#3d281a" stroke-width="8" fill="none" stroke-linejoin="round"/>
    <circle cx="52" cy="138" r="30" fill="#7a5740"/>
    <ellipse cx="34" cy="150" rx="16" ry="12" fill="#a87a5c"/>
    <circle cx="29" cy="150" r="3.4" fill="#2c1a12"/><circle cx="40" cy="150" r="3.4" fill="#2c1a12"/>
    <circle cx="58" cy="126" r="5" fill="#ffb35c"/>
    <path d="M40 168 C30 178 22 180 14 176 C22 166 32 162 40 160 Z" fill="#f3e2bc"/>
    <path d="M70 182 L66 204 M150 182 L154 204" stroke="#4a3222" stroke-width="13" stroke-linecap="round"/>
    <path d="M186 118 C198 128 200 142 194 154" stroke="#4a3222" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  acolyte: () => `<path d="M110 36 C68 46 56 104 50 202 L170 202 C164 104 152 46 110 36 Z" fill="#6e2430"/>
    <path d="M110 36 C86 44 74 100 70 202 L96 202 C94 124 98 66 110 36 Z" fill="#8a3040"/>
    <circle cx="110" cy="72" r="27" fill="#e8c8a8"/>
    <path d="M80 66 C84 36 136 36 140 66 C126 54 94 54 80 66 Z" fill="#4a1620"/>
    <circle cx="100" cy="72" r="3.2" fill="#2c1a12"/><circle cx="120" cy="72" r="3.2" fill="#2c1a12"/>
    <path d="M102 88 Q110 84 118 88" stroke="#8a4a2e" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M148 116 C164 124 172 136 174 150" stroke="#e8c8a8" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M174 150 L174 168" stroke="#d9a05b" stroke-width="4"/>
    <circle cx="174" cy="182" r="15" fill="#3a2418" stroke="#d9a05b" stroke-width="3"/>
    <path d="M174 172 C180 180 179 188 174 192 C169 188 168 180 174 172 Z" fill="#ffb35c"/>
    <path d="M88 128 h44 M110 116 v34" stroke="#ffb35c" stroke-width="5" stroke-linecap="round"/>`,
  golem: () => `<path d="M58 202 L50 118 L76 84 L144 84 L170 118 L162 202 Z" fill="#2e2e38"/>
    <path d="M76 84 L144 84 L152 140 L68 140 Z" fill="#3d3d4a"/>
    <path d="M82 84 L88 40 L132 40 L138 84 Z" fill="#454552"/>
    <circle cx="99" cy="62" r="5" fill="#ff8a3d"/><circle cx="121" cy="62" r="5" fill="#ff8a3d"/>
    <path d="M92 78 h36" stroke="#12081a" stroke-width="5" stroke-linecap="round"/>
    <path d="M50 118 L18 168 L44 184 L62 146 Z" fill="#33333f"/>
    <path d="M170 118 L202 168 L176 184 L158 146 Z" fill="#33333f"/>
    <path d="M86 104 L104 126 L94 150 M132 100 L120 128 L136 152" stroke="#ff8a3d" stroke-width="4" fill="none"/>
    <path d="M110 156 C120 168 118 182 110 190 C102 182 100 168 110 156 Z" fill="#ffb35c"/>`,
  witch: () => `<path d="M110 78 C74 88 62 140 56 202 L164 202 C158 140 146 88 110 78 Z" fill="#3a2a5e"/>
    <circle cx="110" cy="70" r="26" fill="#e8c8a8"/>
    <path d="M58 62 L162 62 L122 8 C116 -2 104 2 100 14 L96 44 Z" fill="#2a1e46"/>
    <path d="M58 62 L162 62 L158 74 L62 74 Z" fill="#4d3a7a"/>
    <circle cx="100" cy="72" r="3.2" fill="#2c1a12"/><circle cx="120" cy="72" r="3.2" fill="#2c1a12"/>
    <path d="M100 88 Q112 94 122 86" stroke="#8a4a2e" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M146 118 C164 124 174 136 176 150" stroke="#e8c8a8" stroke-width="11" fill="none" stroke-linecap="round"/>
    <g transform="translate(176 172)"><circle r="26" fill="#ffcf8a" opacity=".35"/>
      <rect x="-12" y="-16" width="24" height="32" rx="5" fill="#2a1e46" stroke="#b48ae0" stroke-width="3"/>
      <path d="M0 -9 C7 0 5 8 0 12 C-5 8 -7 0 0 -9 Z" fill="#ffd76a"/></g>
    <path d="M84 132 l6 12 l13 2 l-9 9 l2 13 l-12 -6 l-12 6 l2 -13 l-9 -9 l13 -2 Z" fill="#ffd76a"/>`,
  boss: () => `<path d="M110 30 C58 42 42 110 36 202 L184 202 C178 110 162 42 110 30 Z" fill="#241426"/>
    <path d="M110 30 C78 40 64 104 60 202 L92 202 C88 116 94 58 110 30 Z" fill="#38203c"/>
    <circle cx="110" cy="52" r="46" fill="none" stroke="#d9a05b" stroke-width="3" opacity=".8"/>
    <path d="M110 6 v18 M110 80 v18 M64 52 h18 M138 52 h18 M78 20 l12 12 M142 20 l-12 12" stroke="#d9a05b" stroke-width="3.5"/>
    <circle cx="110" cy="62" r="29" fill="#d8c8b0"/>
    <path d="M80 56 C86 30 134 30 140 56 C126 44 94 44 80 56 Z" fill="#17101e"/>
    <circle cx="99" cy="62" r="4" fill="#ff6a4d"/><circle cx="121" cy="62" r="4" fill="#ff6a4d"/>
    <path d="M98 82 Q110 76 122 82" stroke="#5d4030" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M76 118 L144 118 L136 172 L84 172 Z" fill="#e8d3a8"/>
    <path d="M86 138 C98 126 108 150 122 132 M92 158 C104 148 116 164 130 152" stroke="#b03a2a" stroke-width="3" fill="none" stroke-dasharray="5 4"/>
    <path d="M150 116 C172 126 182 142 184 160" stroke="#d8c8b0" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M184 160 L206 96" stroke="#cfd6dd" stroke-width="6" stroke-linecap="round"/>
    <path d="M70 116 C50 128 42 144 44 162" stroke="#d8c8b0" stroke-width="12" fill="none" stroke-linecap="round"/>
    <circle cx="44" cy="176" r="14" fill="#3a2418" stroke="#d9a05b" stroke-width="3"/>
    <path d="M44 166 C50 174 49 182 44 186 C39 182 38 174 44 166 Z" fill="#ff8a3d"/>`,
};

export function foePortrait(kind, size = 200) {
  const draw = FOE_ART[kind] || FOE_ART.imp;
  return `<svg width="${size}" height="${size}" viewBox="0 0 220 220" role="img" aria-label="${kind}">
  <ellipse cx="110" cy="204" rx="66" ry="12" fill="#000" opacity=".42"/>
  ${draw()}
</svg>`;
}

const GLYPH_MARKS = {
  flame: "♨", shield: "⛨", arc: "☾", spark: "✦", lash: "⚡", ward: "◆",
  volley: "✸", smoke: "☁", wind: "≋", sigil: "◎", petal: "❀", blade: "⚔",
  heart: "♥", eye: "◉", wildfire: "♨", dance: "♪", coal: "⬢", ink: "✒",
  shatter: "✹", meteor: "☄", atlas: "⌖", phoenix: "✈", map: "⚑",
};

const TYPE_SCENES = {
  attack: ["#7a2430", "#c94a1e", "#ffb35c"],
  skill: ["#17444a", "#2a7578", "#a8e6dd"],
  power: ["#3a2a5e", "#7a3a8a", "#dcbcff"],
};

// Card art: a little painted scene per card — gradient sky, ridge line, emblem.
export function cardArt(glyph, type) {
  const [deep, mid, glow] = TYPE_SCENES[type] || TYPE_SCENES.attack;
  const mark = GLYPH_MARKS[glyph] || "✦";
  let seed = 0;
  for (const ch of glyph) seed = (seed * 31 + ch.charCodeAt(0)) % 997;
  const ridge = 34 + (seed % 18);
  return `<svg viewBox="0 0 160 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><linearGradient id="cg-${glyph}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${deep}"/><stop offset="1" stop-color="${mid}"/>
  </linearGradient></defs>
  <rect width="160" height="84" fill="url(#cg-${glyph})"/>
  <circle cx="${118 - (seed % 60)}" cy="20" r="13" fill="${glow}" opacity=".85"/>
  <path d="M0 84 L36 ${ridge + 14} L74 ${ridge + 30} L112 ${ridge} L160 ${ridge + 22} L160 84 Z" fill="#170c16" opacity=".55"/>
  <text x="80" y="60" text-anchor="middle" font-size="44" fill="#fff3dd"
    style="text-shadow:none" font-family="Georgia, serif">${mark}</text>
</svg>`;
}
