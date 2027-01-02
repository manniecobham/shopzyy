// Flat illustrated people, drawn in code so there is nothing to license. Skin tones and hair vary on purpose.
const SKIN = { light: '#F6D3B8', fair: '#EBBE98', tan: '#D69A6B', brown: '#A8683B', deep: '#6B4226', dark: '#4A2E1B' };

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
  return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function person({ skin = 'tan', hair = '#2B1B12', style = 'short', top = '#1E9E68', bag = false, beard = false, glasses = false, wave = false, smile = 1 }) {
  const s = SKIN[skin];
  const sd = shade(s, 0.86);
  const back = style === 'long' ? `<path d="M92 150 C76 262 84 338 122 356 L198 356 C236 338 244 262 228 150Z" fill="${hair}"/>` : '';
  const front = {
    short: `<path d="M97 162 C92 98 128 80 160 80 C196 80 228 98 223 162 C212 132 192 118 160 118 C128 118 108 132 97 162Z" fill="${hair}"/>`,
    long: `<path d="M97 168 C90 100 128 80 160 80 C196 80 230 100 223 168 C206 128 186 114 160 114 C132 114 110 128 97 168Z" fill="${hair}"/>`,
    bun: `<circle cx="160" cy="66" r="30" fill="${hair}"/><path d="M97 162 C92 98 128 80 160 80 C196 80 228 98 223 162 C212 132 192 118 160 118 C128 118 108 132 97 162Z" fill="${hair}"/>`,
    curly: [[104, 118, 30], [132, 92, 32], [166, 84, 34], [198, 94, 32], [220, 122, 30], [100, 152, 22], [224, 152, 22], [150, 108, 26], [184, 110, 26]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hair}"/>`).join(''),
    afro: [[96, 128, 38], [124, 88, 40], [166, 74, 44], [206, 90, 40], [228, 128, 38], [98, 168, 22], [226, 168, 22]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hair}"/>`).join(''),
    bald: '',
    hijab: `<path d="M86 178 C74 88 124 64 160 64 C196 64 246 88 234 178 C232 236 206 268 160 288 C114 268 88 236 86 178Z" fill="${hair}"/>`,
  }[style];
  const hijab = style === 'hijab';
  const torsoColor = hijab ? hair : top;
  const face = hijab
    ? `<ellipse cx="160" cy="178" rx="46" ry="56" fill="${s}"/>`
    : `<rect x="136" y="215" width="48" height="96" rx="18" fill="${sd}"/><ellipse cx="160" cy="165" rx="62" ry="70" fill="${s}"/><circle cx="98" cy="170" r="12" fill="${s}"/><circle cx="222" cy="170" r="12" fill="${s}"/>`;
  const cy = hijab ? 178 : 168;
  const features = `<circle cx="138" cy="${cy}" r="11" fill="#fff"/><circle cx="182" cy="${cy}" r="11" fill="#fff"/><circle cx="140" cy="${cy}" r="6.5" fill="#2B1B12"/><circle cx="184" cy="${cy}" r="6.5" fill="#2B1B12"/>
    <path d="M${150} ${cy + 36} Q160 ${cy + 36 + 18 * smile} 170 ${cy + 36}" stroke="#2B1B12" stroke-width="5" fill="none" stroke-linecap="round" transform="translate(0 0)"/>
    <path d="M141 ${cy + 33} Q160 ${cy + 52 * smile + 6} 179 ${cy + 33}" stroke="#2B1B12" stroke-width="5" fill="none" stroke-linecap="round" opacity="0"/>
    <ellipse cx="124" cy="${cy + 20}" rx="9" ry="6" fill="#E8667A" opacity=".28"/><ellipse cx="196" cy="${cy + 20}" rx="9" ry="6" fill="#E8667A" opacity=".28"/>
    <path d="M156 ${cy + 10} Q160 ${cy + 20} 164 ${cy + 10}" stroke="${sd}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  const beardSvg = beard ? `<path d="M104 188 C108 256 134 268 160 268 C186 268 212 256 216 188 C202 220 186 230 160 230 C134 230 118 220 104 188Z" fill="${hair}"/>` : '';
  const glassesSvg = glasses ? `<g stroke="#2B1B12" stroke-width="4" fill="none"><circle cx="138" cy="${cy}" r="17"/><circle cx="182" cy="${cy}" r="17"/><path d="M155 ${cy}h10"/></g>` : '';
  const arm = wave
    ? `<path d="M262 380 C300 340 318 290 300 250" stroke="${torsoColor}" stroke-width="44" fill="none" stroke-linecap="round"/><circle cx="300" cy="238" r="24" fill="${s}"/>`
    : '';
  const bagSvg = bag
    ? `<g transform="translate(236 380)"><path d="M22 0 L98 0 L108 150 L12 150Z" fill="#C8955B"/><path d="M22 0 L98 0 L100 26 L20 26Z" fill="#B07F48"/><path d="M40 0 C40 -30 80 -30 80 0" stroke="#8A6234" stroke-width="7" fill="none"/>
       <ellipse cx="46" cy="-14" rx="16" ry="30" fill="#34C759" transform="rotate(-24 46 -14)"/><ellipse cx="72" cy="-18" rx="14" ry="26" fill="#1E9E68" transform="rotate(18 72 -18)"/><circle cx="60" cy="-4" r="14" fill="#FF3B30"/></g>`
    : '';
  return `<svg viewBox="0 0 400 560" xmlns="http://www.w3.org/2000/svg">
    ${back}
    <path d="M36 560 C34 380 92 302 160 302 C228 302 286 380 284 560Z" fill="${torsoColor}"/>
    ${hijab ? '' : `<path d="M132 302 C140 330 180 330 188 302 C176 296 144 296 132 302Z" fill="${sd}"/>`}
    ${arm}${bagSvg}
    ${hijab ? front : ''}${face}${hijab ? '' : front}${beardSvg}${features}${glassesSvg}
  </svg>`;
}

const FAMILY = [
  { skin: 'deep', style: 'afro', hair: '#1B1209', top: '#FF9F0A', bag: true, smile: 1 },
  { skin: 'light', style: 'bun', hair: '#8B4A2B', top: '#3478F6', glasses: true },
  { skin: 'brown', style: 'hijab', hair: '#7A4FD0' },
  { skin: 'tan', style: 'bald', hair: '#1B1209', top: '#FF2D55', beard: true, wave: true },
];

module.exports = { person, SKIN, FAMILY };
