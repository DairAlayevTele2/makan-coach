// Мультяшный тренер Макан — SVG с тремя эмоциями: 'chill', 'hype', 'serious'
let seq = 0;
export function avatar(mood = 'chill', size = 96) {
  const id = `av${++seq}`;
  const mouths = {
    chill: '<path d="M86 142 Q100 150 116 140" stroke="#5a2e22" stroke-width="4" fill="none" stroke-linecap="round"/>',
    hype: '<path d="M84 138 Q100 158 118 138 Z" fill="#5a2e22"/><path d="M89 140 Q100 146 113 140" fill="#fff"/>',
    serious: '<path d="M88 144 L114 143" stroke="#5a2e22" stroke-width="4" stroke-linecap="round"/>',
  };
  const brows = {
    chill: '<path d="M68 96 Q80 89 93 94" /><path d="M109 94 Q122 89 134 96" />',
    hype: '<path d="M68 91 Q80 82 93 88" /><path d="M109 88 Q122 82 134 91" />',
    serious: '<path d="M68 92 Q82 95 93 99" /><path d="M109 99 Q120 95 134 92" />',
  };
  return `<svg class="avatar" width="${size}" height="${size}" viewBox="0 0 200 200" role="img" aria-label="Макан">
  <defs><clipPath id="${id}c"><circle cx="100" cy="100" r="100"/></clipPath>
    <radialGradient id="${id}g" cx="30%" cy="20%" r="90%"><stop offset="0" stop-color="#ff6a5c"/><stop offset=".55" stop-color="#e0262e"/><stop offset="1" stop-color="#5b0d1d"/></radialGradient></defs>
  <g clip-path="url(#${id}c)">
    <rect width="200" height="200" fill="url(#${id}g)"/>
    <path d="M0 200 Q20 168 100 166 Q180 168 200 200Z" fill="#141414"/>
    <rect x="84" y="148" width="32" height="26" fill="#d9a37c"/>
    <path d="M70 176 Q100 196 130 176" stroke="#cfd3d8" stroke-width="4" fill="none" stroke-dasharray="5 3"/>
    <ellipse cx="56" cy="112" rx="9" ry="14" fill="#d9a37c"/><ellipse cx="146" cy="112" rx="9" ry="14" fill="#d9a37c"/>
    <path d="M56 104 Q56 52 101 50 Q146 52 146 104 L146 128 Q140 164 101 168 Q62 164 56 128Z" fill="#e8b48e"/>
    <path d="M58 122 Q62 164 101 168 Q140 164 144 122 Q138 150 120 154 Q101 160 82 154 Q64 150 58 122Z" fill="#3a2a22" opacity=".45"/>
    <path d="M84 132 Q101 127 118 132 Q101 136 84 132Z" fill="#3a2a22" opacity=".55"/>
    <path d="M54 102 Q50 46 101 42 Q152 46 148 102 Q144 78 136 70 Q104 76 70 68 Q58 80 54 102Z" fill="#161210"/>
    <path d="M54 102 Q52 90 56 84 L60 104Z M148 102 Q150 90 146 84 L142 104Z" fill="#161210" opacity=".6"/>
    <g stroke="#161210" stroke-width="6" fill="none" stroke-linecap="round">${brows[mood] || brows.chill}</g>
    <ellipse cx="81" cy="108" rx="8" ry="6" fill="#fff"/><ellipse cx="121" cy="108" rx="8" ry="6" fill="#fff"/>
    <circle cx="82" cy="108" r="4.2" fill="#2a1d16"/><circle cx="122" cy="108" r="4.2" fill="#2a1d16"/>
    <path d="M100 112 Q96 124 99 127 Q103 128 106 126" stroke="#b57f5d" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${mouths[mood] || mouths.chill}
  </g></svg>`;
}
