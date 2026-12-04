/* Tooling Management Trivia — shared: avatars, 3D icons, QR code, sounds */
(function (global) {
  'use strict';

  // ------------------------------------------------------------------
  //  Global SVG defs (gradients & filters used by icons and avatars)
  // ------------------------------------------------------------------
  const DEFS = `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="tm-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#c9d6e8"/><stop offset="1" stop-color="#7f93b0"/></linearGradient>
    <linearGradient id="tm-steel-h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8ea2c0"/><stop offset=".5" stop-color="#f4f8ff"/><stop offset="1" stop-color="#8ea2c0"/></linearGradient>
    <linearGradient id="tm-blue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fb3ff"/><stop offset=".5" stop-color="#1c69d4"/><stop offset="1" stop-color="#0a2d6e"/></linearGradient>
    <linearGradient id="tm-blue-h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8cc6ff"/><stop offset=".55" stop-color="#1c69d4"/><stop offset="1" stop-color="#0b2c66"/></linearGradient>
    <linearGradient id="tm-cyan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6fbff"/><stop offset=".5" stop-color="#5fd8ff"/><stop offset="1" stop-color="#1a8fd8"/></linearGradient>
    <linearGradient id="tm-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4a66"/><stop offset="1" stop-color="#121a2b"/></linearGradient>
    <linearGradient id="tm-warn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#f08a1c"/></linearGradient>
    <linearGradient id="tm-green" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9dffd8"/><stop offset="1" stop-color="#11b07c"/></linearGradient>
    <linearGradient id="tm-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fd8ff" stop-opacity="0"/><stop offset="1" stop-color="#5fd8ff" stop-opacity=".35"/></linearGradient>
    <radialGradient id="tm-pellet" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#cfe6ff"/><stop offset="1" stop-color="#5d8fd0"/></radialGradient>
    <radialGradient id="tm-pellet-b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#bfe2ff"/><stop offset=".4" stop-color="#3a8cff"/><stop offset="1" stop-color="#0b3a8a"/></radialGradient>
    <radialGradient id="tm-plate" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#5fd8ff" stop-opacity=".55"/><stop offset=".6" stop-color="#1c69d4" stop-opacity=".25"/><stop offset="1" stop-color="#1c69d4" stop-opacity="0"/></radialGradient>
    <filter id="tm-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="tm-soft" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="6" stdDeviation="5" flood-color="#000814" flood-opacity=".6"/></filter>
  </defs></svg>`;
  function injectDefs() {
    if (document.getElementById('tm-defs')) return;
    const d = document.createElement('div'); d.id = 'tm-defs'; d.innerHTML = DEFS;
    document.body.prepend(d);
  }

  // ------------------------------------------------------------------
  //  3D-style futuristic icons (viewBox 0 0 160 160)
  // ------------------------------------------------------------------
  const plate = `
    <ellipse cx="80" cy="132" rx="62" ry="15" fill="url(#tm-plate)"/>
    <ellipse cx="80" cy="132" rx="50" ry="11" fill="none" stroke="#5fd8ff" stroke-width="1.6" opacity=".85" filter="url(#tm-glow)"/>
    <ellipse cx="80" cy="132" rx="36" ry="7.5" fill="none" stroke="#9fe6ff" stroke-width=".8" opacity=".6"/>
    <path d="M44 132 L52 20 L108 20 L116 132 Z" fill="url(#tm-beam)" opacity=".35"/>`;
  const pellet = (x, y, s = 1, g = 'tm-pellet') => `<ellipse cx="${x}" cy="${y}" rx="${9 * s}" ry="${6.5 * s}" fill="url(#${g})" stroke="#0b2c66" stroke-opacity=".35" stroke-width=".8"/>`;

  const ICONS = {
    pellets: { label: 'Material / pellets', svg: () => `${plate}
      <g filter="url(#tm-soft)">
      ${[[56, 118], [74, 120], [92, 119], [108, 117], [64, 108], [82, 109], [100, 107], [72, 98], [90, 97], [81, 87]].map(([x, y], i) => pellet(x, y, 1, i % 3 ? 'tm-pellet' : 'tm-pellet-b')).join('')}
      ${pellet(60, 54, .8, 'tm-pellet-b')}${pellet(96, 42, .7)}${pellet(112, 66, .75, 'tm-pellet-b')}</g>
      <text x="80" y="34" text-anchor="middle" font-family="Exo 2, sans-serif" font-weight="800" font-size="18" fill="url(#tm-cyan)" filter="url(#tm-glow)">PP</text>` },

    cooling: { label: 'Enfriamiento', svg: () => `${plate}
      <g filter="url(#tm-soft)"><path d="M30 116 C52 100 70 126 92 112 C108 102 120 104 132 110 L132 122 C118 114 108 116 92 126 C70 140 52 114 30 130 Z" fill="url(#tm-blue)" stroke="#9fe6ff" stroke-width="1"/></g>
      <g transform="translate(80 58)" stroke="url(#tm-cyan)" stroke-width="5" stroke-linecap="round" filter="url(#tm-glow)" fill="none">
        ${[0, 60, 120].map(a => `<g transform="rotate(${a})"><line x1="0" y1="-34" x2="0" y2="34"/><path d="M-9 -24 L0 -15 L9 -24 M-9 24 L0 15 L9 24"/></g>`).join('')}
        <circle r="6" fill="#e6fbff" stroke="none"/></g>` },

    flowlines: { label: 'Líneas de flujo', svg: () => `${plate}
      <g filter="url(#tm-soft)"><rect x="28" y="40" width="92" height="84" rx="14" fill="url(#tm-blue-h)" stroke="#9fe6ff" stroke-width="1.2" transform="skewY(-6) translate(0 10)"/></g>
      <g fill="none" stroke="#e6fbff" stroke-width="2.4" stroke-linecap="round" opacity=".85" transform="skewY(-6) translate(0 10)">
        <path d="M36 62 C50 54 62 72 76 64 S100 56 112 64"/><path d="M36 78 C50 70 62 88 76 80 S100 72 112 80" opacity=".7"/><path d="M36 94 C50 86 62 104 76 96 S100 88 112 96" opacity=".5"/></g>
      <g filter="url(#tm-glow)"><circle cx="112" cy="104" r="18" fill="#0a2d6e" fill-opacity=".35" stroke="url(#tm-steel-h)" stroke-width="5"/><line x1="125" y1="117" x2="140" y2="132" stroke="url(#tm-steel)" stroke-width="8" stroke-linecap="round"/></g>` },

    pfmea: { label: 'PFMEA / análisis', svg: () => `${plate}
      <g filter="url(#tm-soft)"><rect x="38" y="26" width="76" height="100" rx="8" fill="url(#tm-steel)"/>
      <rect x="62" y="20" width="28" height="12" rx="4" fill="url(#tm-blue)"/>
      ${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${48 + c * 20}" y="${44 + r * 20}" width="16" height="16" rx="3" fill="${['#1c69d4', '#5fd8ff', '#0a2d6e', '#5fd8ff', '#f0a43c', '#1c69d4', '#0a2d6e', '#1c69d4', '#5fd8ff'][r * 3 + c]}"/>`).join('')).join('')}
      <rect x="48" y="108" width="56" height="5" rx="2.5" fill="#7f93b0"/></g>
      <g filter="url(#tm-glow)"><path d="M118 70 L140 108 L96 108 Z" fill="url(#tm-warn)" stroke="#fff3d6" stroke-width="1.5" stroke-linejoin="round"/><rect x="116" y="82" width="4" height="14" rx="2" fill="#3b2200"/><circle cx="118" cy="101" r="2.4" fill="#3b2200"/></g>` },

    color: { label: 'Color / manchas', svg: () => `${plate}
      <g filter="url(#tm-soft)">
        <rect x="34" y="40" width="40" height="84" rx="8" fill="#0a2d6e" transform="rotate(-14 54 82)"/>
        <rect x="58" y="34" width="40" height="88" rx="8" fill="#1c69d4" transform="rotate(-2 78 78)"/>
        <rect x="84" y="38" width="40" height="86" rx="8" fill="#6fb3ff" transform="rotate(12 104 80)"/></g>
      <ellipse cx="106" cy="70" rx="10" ry="7" fill="#2a3346" opacity=".75" transform="rotate(12 104 80)"/><circle cx="96" cy="92" r="4" fill="#2a3346" opacity=".6"/>
      <g filter="url(#tm-glow)"><path d="M60 18 C60 18 48 34 48 42 A12 12 0 0 0 72 42 C72 34 60 18 60 18Z" fill="url(#tm-cyan)"/></g>` },

    car: { label: 'Automóvil', svg: () => `${plate}
      <g filter="url(#tm-soft)"><path d="M16 110 C16 98 24 92 38 89 L58 72 C64 67 72 64 84 64 L106 64 C116 64 122 68 128 74 L140 88 C148 90 152 96 152 104 L152 112 C152 116 149 118 145 118 L22 118 C18 118 16 116 16 110 Z" fill="url(#tm-steel)" stroke="#5fd8ff" stroke-width="1.2"/>
      <path d="M62 74 C66 70 72 68 80 68 L96 68 L96 88 L48 88 Z" fill="url(#tm-dark)"/><path d="M100 68 L108 68 C114 68 118 70 122 75 L132 88 L100 88 Z" fill="url(#tm-dark)"/>
      <circle cx="46" cy="118" r="14" fill="#121a2b" stroke="url(#tm-steel-h)" stroke-width="4"/><circle cx="124" cy="118" r="14" fill="#121a2b" stroke="url(#tm-steel-h)" stroke-width="4"/></g>
      <g fill="#5fd8ff" filter="url(#tm-glow)">${[[30, 100], [60, 96], [86, 100], [112, 96], [142, 102], [76, 78], [114, 78], [24, 108], [148, 108]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2"/>`).join('')}</g>
      <text x="80" y="40" text-anchor="middle" font-family="Exo 2, sans-serif" font-weight="800" font-size="20" fill="url(#tm-cyan)" filter="url(#tm-glow)">1000+</text>` },

    lightweight: { label: 'Peso ligero', svg: () => `${plate}
      <g filter="url(#tm-soft)"><path d="M44 120 L52 76 L108 76 L116 120 Z" fill="url(#tm-steel)"/><rect x="66" y="64" width="28" height="16" rx="8" fill="none" stroke="url(#tm-steel)" stroke-width="7"/>
      <text x="80" y="108" text-anchor="middle" font-family="Exo 2, sans-serif" font-weight="800" font-size="22" fill="#0a2d6e">kg</text></g>
      <g filter="url(#tm-glow)"><path d="M122 30 L122 66 M110 56 L122 70 L134 56" fill="none" stroke="url(#tm-green)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M30 60 C34 34 54 22 72 20 C66 34 58 52 34 64 Z" fill="url(#tm-cyan)"/><path d="M32 62 L64 28" stroke="#e6fbff" stroke-width="1.5"/></g>` },

    flash: { label: 'Rebaba (flash)', svg: () => `${plate}
      <g filter="url(#tm-soft)"><path d="M30 40 L120 40 L132 52 L132 76 L42 76 L30 64 Z" fill="url(#tm-steel)"/><path d="M30 40 L30 64 L42 76 L42 52 Z" fill="#7f93b0"/>
      <path d="M30 86 L120 86 L132 98 L132 122 L42 122 L30 110 Z" fill="url(#tm-blue)"/><path d="M30 86 L30 110 L42 122 L42 98 Z" fill="#0a2d6e"/></g>
      <g filter="url(#tm-glow)"><path d="M132 78 L150 80 L146 86 L132 84 Z M30 78 L14 76 L18 84 L30 84 Z" fill="url(#tm-warn)"/><rect x="40" y="78" width="92" height="6" fill="url(#tm-warn)" opacity=".9"/></g>
      <g stroke="#f0a43c" stroke-width="2" stroke-linecap="round" opacity=".9"><line x1="150" y1="70" x2="156" y2="64"/><line x1="12" y1="70" x2="6" y2="64"/></g>` },

    inspection: { label: 'Inspección visual', svg: () => `${plate}
      <g filter="url(#tm-soft)"><path d="M16 74 C40 40 120 40 144 74 C120 108 40 108 16 74 Z" fill="url(#tm-steel)"/></g>
      <circle cx="80" cy="74" r="26" fill="url(#tm-blue)"/><circle cx="80" cy="74" r="11" fill="#061531"/><circle cx="72" cy="66" r="5" fill="#fff" opacity=".9"/>
      <g stroke="#5fd8ff" stroke-width="2" filter="url(#tm-glow)" opacity=".9"><path d="M56 108 L40 128 M80 104 L80 128 M104 108 L120 128" stroke-dasharray="4 4"/></g>
      <rect x="40" y="124" width="80" height="8" rx="4" fill="url(#tm-cyan)" filter="url(#tm-glow)"/>` },

    camera: { label: 'Cámara / poka-yoke', svg: () => `${plate}
      <path d="M58 70 L36 124 L124 124 L102 70 Z" fill="#5fd8ff" opacity=".18"/>
      <g filter="url(#tm-soft)"><rect x="40" y="28" width="80" height="44" rx="10" fill="url(#tm-dark)" stroke="#5fd8ff" stroke-width="1.2"/><rect x="50" y="20" width="22" height="10" rx="3" fill="url(#tm-steel)"/>
      <circle cx="80" cy="54" r="17" fill="url(#tm-steel-h)"/><circle cx="80" cy="54" r="11" fill="#061531"/><circle cx="80" cy="54" r="6" fill="url(#tm-blue)"/><circle cx="76" cy="50" r="2.5" fill="#fff"/></g>
      <circle cx="110" cy="38" r="3" fill="#ff5b5b" filter="url(#tm-glow)"/>
      <g filter="url(#tm-glow)"><circle cx="80" cy="112" r="15" fill="url(#tm-green)"/><path d="M72 112 L78 118 L89 106" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>` },

    recycle: { label: 'Reciclaje', svg: () => `${plate}
      <g filter="url(#tm-glow)" fill="none" stroke-width="12" stroke-linecap="round">
        <path d="M80 30 A44 44 0 0 1 120 92" stroke="url(#tm-cyan)"/><path d="M110 112 A44 44 0 0 1 42 104" stroke="url(#tm-blue-h)"/><path d="M38 84 A44 44 0 0 1 64 34" stroke="url(#tm-green)"/></g>
      <path d="M130 84 L120 104 L106 88 Z" fill="#5fd8ff"/><path d="M42 118 L30 100 L52 98 Z" fill="#1c69d4"/><path d="M72 22 L82 42 L60 40 Z" fill="#11b07c"/>
      <circle cx="80" cy="74" r="14" fill="url(#tm-pellet)" filter="url(#tm-soft)"/>` },

    thermometer: { label: 'Temperatura', svg: () => `${plate}
      <g filter="url(#tm-soft)"><path d="M100 120 A40 40 0 1 1 132 104" fill="none" stroke="url(#tm-dark)" stroke-width="14" stroke-linecap="round"/>
      <path d="M58 116 A40 40 0 0 1 72 46" fill="none" stroke="url(#tm-green)" stroke-width="8" stroke-linecap="round"/><path d="M76 45 A40 40 0 0 1 120 60" fill="none" stroke="url(#tm-warn)" stroke-width="8" stroke-linecap="round"/><path d="M124 66 A40 40 0 0 1 132 100" fill="none" stroke="#ff5b5b" stroke-width="8" stroke-linecap="round"/></g>
      <g filter="url(#tm-glow)"><rect x="54" y="38" width="16" height="70" rx="8" fill="url(#tm-steel)"/><circle cx="62" cy="112" r="14" fill="#ff5b5b"/><rect x="58" y="62" width="8" height="48" rx="4" fill="#ff5b5b"/></g>
      <line x1="96" y1="86" x2="124" y2="64" stroke="#e6fbff" stroke-width="4" stroke-linecap="round" filter="url(#tm-glow)"/><circle cx="96" cy="86" r="6" fill="url(#tm-steel)"/>` },

    machine: { label: 'Máquina de inyección', svg: () => `${plate}
      <g filter="url(#tm-soft)"><rect x="12" y="98" width="140" height="22" rx="4" fill="url(#tm-dark)"/>
      <rect x="18" y="60" width="40" height="38" rx="4" fill="url(#tm-steel)"/><rect x="58" y="70" width="8" height="28" fill="#7f93b0"/><rect x="66" y="64" width="16" height="34" rx="2" fill="url(#tm-blue)"/>
      <rect x="82" y="76" width="56" height="12" rx="6" fill="url(#tm-steel-h)"/><rect x="88" y="74" width="8" height="16" rx="2" fill="#ff7a3c"/><rect x="104" y="74" width="8" height="16" rx="2" fill="#ff7a3c"/>
      <path d="M118 40 L138 40 L132 72 L124 72 Z" fill="url(#tm-blue-h)"/><rect x="138" y="78" width="12" height="20" rx="2" fill="url(#tm-steel)"/></g>
      <g fill="#5fd8ff" filter="url(#tm-glow)"><rect x="24" y="66" width="28" height="4" rx="2"/><circle cx="74" cy="104" r="3"/><circle cx="20" cy="108" r="2.5"/></g>
      ${[[120, 34], [128, 28], [134, 34]].map(([x, y]) => pellet(x, y, .4, 'tm-pellet-b')).join('')}` },

    shortshot: { label: 'Tiro corto', svg: () => `${plate}
      <g filter="url(#tm-soft)"><path d="M26 112 L26 52 C26 40 34 34 46 34 L114 34 C126 34 134 40 134 52 L134 112 Z" fill="#0a2d6e" fill-opacity=".25" stroke="#9fe6ff" stroke-width="2.4" stroke-dasharray="7 6"/>
      <path d="M26 112 L26 74 C44 66 58 86 76 76 C88 70 94 84 98 90 L98 112 Z" fill="url(#tm-blue)"/></g>
      <g filter="url(#tm-glow)"><path d="M98 90 C104 98 106 104 110 112" fill="none" stroke="#5fd8ff" stroke-width="3"/><circle cx="116" cy="62" r="14" fill="url(#tm-warn)"/><text x="116" y="69" text-anchor="middle" font-family="Exo 2, sans-serif" font-weight="900" font-size="20" fill="#3b2200">!</text></g>` },

    lamp: { label: 'Iluminación', svg: () => `${plate}
      <path d="M70 52 L30 128 L130 128 L96 52 Z" fill="#fff6cf" opacity=".22"/>
      <g filter="url(#tm-soft)"><path d="M30 128 L30 120 L60 120 L60 128 Z" fill="url(#tm-dark)"/><path d="M44 120 L52 70 L96 34" fill="none" stroke="url(#tm-steel)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M86 22 L118 40 L104 62 L72 44 Z" fill="url(#tm-blue)"/></g>
      <ellipse cx="88" cy="53" rx="16" ry="6" fill="#fffbe6" transform="rotate(30 88 53)" filter="url(#tm-glow)"/>
      <rect x="80" y="112" width="52" height="12" rx="3" fill="url(#tm-steel)" filter="url(#tm-soft)"/>` },

    maintenance: { label: 'Mantenimiento / TPM', svg: () => {
      const teeth = Array.from({ length: 10 }, (_, i) => `<rect x="-6" y="-44" width="12" height="14" rx="2" transform="rotate(${i * 36})"/>`).join('');
      return `${plate}
      <g transform="translate(74 74)" filter="url(#tm-soft)"><g fill="url(#tm-blue)">${teeth}</g><circle r="34" fill="url(#tm-blue)"/><circle r="15" fill="#061531" stroke="#5fd8ff" stroke-width="2"/></g>
      <g filter="url(#tm-glow)" transform="rotate(-40 100 84)"><rect x="92" y="40" width="14" height="80" rx="7" fill="url(#tm-steel)"/><path d="M84 36 A16 16 0 1 0 114 36 L108 36 L108 46 L90 46 L90 36 Z" fill="url(#tm-steel)"/></g>` } },

    contamination: { label: 'Contaminación', svg: () => `${plate}
      <g filter="url(#tm-soft)">${[[52, 118], [70, 120], [88, 119], [106, 117], [60, 108], [78, 109], [96, 107], [70, 98], [88, 97]].map(([x, y], i) => pellet(x, y, 1, i % 2 ? 'tm-pellet' : 'tm-pellet-b')).join('')}</g>
      <g fill="#1a1d24">${[[56, 116], [80, 108], [98, 118], [74, 98], [92, 106]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6"/>`).join('')}</g>
      <g filter="url(#tm-glow)"><path d="M80 22 L112 76 L48 76 Z" fill="url(#tm-warn)" stroke="#fff3d6" stroke-width="2" stroke-linejoin="round"/><rect x="77" y="40" width="6" height="20" rx="3" fill="#3b2200"/><circle cx="80" cy="67" r="3.4" fill="#3b2200"/></g>` },

    magnifier: { label: 'Detectar defectos', svg: () => `${plate}
      <g filter="url(#tm-soft)"><rect x="22" y="76" width="96" height="44" rx="10" fill="url(#tm-blue-h)"/></g>
      <circle cx="58" cy="98" r="5" fill="#ff5b5b" filter="url(#tm-glow)"/>
      <g filter="url(#tm-glow)"><circle cx="70" cy="70" r="28" fill="#5fd8ff" fill-opacity=".15" stroke="url(#tm-steel-h)" stroke-width="7"/><path d="M58 56 A16 16 0 0 1 80 50" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
      <line x1="90" y1="90" x2="130" y2="126" stroke="url(#tm-steel)" stroke-width="12" stroke-linecap="round"/></g>` },

    fiber: { label: 'Plástico reforzado', svg: () => `${plate}
      <g filter="url(#tm-soft)"><path d="M22 70 L118 46 L140 60 L44 84 Z" fill="url(#tm-steel)"/><path d="M44 84 L140 60 L140 84 L44 108 Z" fill="url(#tm-blue)"/><path d="M22 70 L44 84 L44 108 L22 94 Z" fill="#0a2d6e"/></g>
      <g stroke="#9fe6ff" stroke-width="1.6" opacity=".9">${[0, 1, 2, 3, 4, 5].map(i => `<line x1="${52 + i * 14}" y1="${100 - i * 3.5}" x2="${62 + i * 14}" y2="${78 - i * 3.5}"/>`).join('')}</g>
      <g filter="url(#tm-glow)" fill="url(#tm-green)"><path d="M80 30 L92 14 L104 30 L96 30 L96 40 L88 40 L88 30 Z" transform="translate(-12 -2)"/><path d="M60 118 L72 134 L84 118 L76 118 L76 108 L68 108 L68 118 Z" transform="translate(0 -4)"/></g>` },

    design: { label: 'Formas complejas', svg: () => `${plate}
      <g filter="url(#tm-soft)"><path d="M18 96 C24 66 52 52 84 54 C110 56 132 50 146 40 C150 58 142 78 124 88 C104 100 84 92 64 104 C48 112 30 116 18 96 Z" fill="url(#tm-blue-h)" stroke="#9fe6ff" stroke-width="1.2"/>
      <path d="M40 92 C52 80 70 76 92 76" fill="none" stroke="#e6fbff" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      <ellipse cx="112" cy="70" rx="10" ry="7" fill="url(#tm-dark)" stroke="#5fd8ff"/></g>
      <g filter="url(#tm-glow)" fill="#5fd8ff"><circle cx="34" cy="98" r="3"/><circle cx="146" cy="40" r="3"/><circle cx="84" cy="54" r="3"/></g>
      <path d="M24 30 L40 30 M32 22 L32 38" stroke="url(#tm-cyan)" stroke-width="4" stroke-linecap="round" filter="url(#tm-glow)"/>` },

    mold: { label: 'Molde', svg: () => `${plate}
      <g filter="url(#tm-soft)"><path d="M28 36 L104 36 L124 50 L124 120 L48 120 L28 106 Z" fill="url(#tm-steel)"/><path d="M104 36 L124 50 L48 50 L28 36Z" fill="#e8eef8"/><path d="M28 36 L48 50 L48 120 L28 106Z" fill="#7f93b0"/>
      <rect x="62" y="64" width="44" height="40" rx="6" fill="url(#tm-blue)"/></g>
      <g fill="none" stroke="#5fd8ff" stroke-width="3" filter="url(#tm-glow)"><path d="M70 84 L98 84"/><circle cx="84" cy="84" r="6"/></g>` },

    question: { label: 'Pregunta', svg: () => `${plate}
      <g filter="url(#tm-glow)"><circle cx="80" cy="70" r="44" fill="url(#tm-blue)" stroke="#9fe6ff" stroke-width="2"/>
      <text x="80" y="92" text-anchor="middle" font-family="Exo 2, sans-serif" font-weight="900" font-size="62" fill="url(#tm-steel)">?</text></g>` }
  };

  function icon(name) {
    const ic = ICONS[name] || ICONS.question;
    return `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" class="tm-icon">${ic.svg()}</svg>`;
  }

  // ------------------------------------------------------------------
  //  Cartoon avatar with the BMW-style team vest
  // ------------------------------------------------------------------
  const AV = {
    skin: ['#f9d7c0', '#f1c19c', '#e0a878', '#c58652', '#8d5532', '#5c3720'],
    hairColor: ['#1b1b1f', '#3b2418', '#6b4226', '#a8743a', '#e0bf6a', '#b5482b', '#a7a9ad', '#2f6fd6'],
    hair: ['short', 'side', 'buzz', 'curly', 'spiky', 'long', 'ponytail', 'bun', 'bald'],
    eyes: ['round', 'happy', 'wide', 'sleepy', 'wink'],
    mouth: ['smile', 'grin', 'open', 'smirk'],
    glasses: ['none', 'round', 'square', 'sun', 'visor'],
    beard: ['none', 'full', 'stubble', 'mustache', 'goatee'],
    hat: ['none', 'helmet', 'cap', 'headset'],
    bg: ['#1c69d4', '#0a2d6e', '#5fd8ff', '#11b07c', '#7a5cff', '#f0a43c']
  };
  const AV_LABELS = {
    hair: { short: 'Corto', side: 'De lado', buzz: 'Rapado', curly: 'Rizado', spiky: 'Parado', long: 'Largo', ponytail: 'Coleta', bun: 'Chongo', bald: 'Calvo' },
    eyes: { round: 'Normales', happy: 'Felices', wide: 'Grandes', sleepy: 'Relajados', wink: 'Guiño' },
    mouth: { smile: 'Sonrisa', grin: 'Dientes', open: 'Sorpresa', smirk: 'Pícara' },
    glasses: { none: 'Sin lentes', round: 'Redondos', square: 'Cuadrados', sun: 'De sol', visor: 'Visor' },
    beard: { none: 'Sin barba', full: 'Barba', stubble: 'Ligera', mustache: 'Bigote', goatee: 'Candado' },
    hat: { none: 'Nada', helmet: 'Casco', cap: 'Gorra', headset: 'Audífonos' }
  };

  function randomAvatar() {
    const r = a => a[Math.floor(Math.random() * a.length)];
    return { skin: r(AV.skin), hairColor: r(AV.hairColor.slice(0, 7)), hair: r(AV.hair), eyes: r(AV.eyes.slice(0, 4)), mouth: r(AV.mouth), glasses: Math.random() < .6 ? 'none' : r(AV.glasses), beard: Math.random() < .6 ? 'none' : r(AV.beard), hat: Math.random() < .75 ? 'none' : r(AV.hat), bg: r(AV.bg) };
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = c => Math.max(0, Math.min(255, Math.round(c + amt * 255)));
    return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function avatar(a, opts = {}) {
    a = Object.assign({ skin: AV.skin[1], hairColor: AV.hairColor[0], hair: 'short', eyes: 'round', mouth: 'smile', glasses: 'none', beard: 'none', hat: 'none', bg: AV.bg[0] }, a || {});
    const name = opts.name || '';
    const hc = a.hairColor, hcD = shade(hc, -.12), sk = a.skin, skD = shade(sk, -.1);
    const showBg = opts.bg !== false;
    let back = '', front = '';
    switch (a.hair) {
      case 'short': front = `<path d="M53 90 C48 48 74 28 100 28 C128 28 152 48 147 90 C144 70 134 60 118 56 C104 64 80 60 64 66 C58 72 55 80 53 90Z" fill="${hc}"/>`; break;
      case 'side': front = `<path d="M51 94 C44 46 76 24 106 26 C138 28 156 52 149 94 C147 76 142 64 134 58 C120 48 98 52 80 56 C66 60 56 72 51 94Z" fill="${hc}"/><path d="M66 50 C84 36 116 34 138 52 C118 44 92 44 66 50Z" fill="${shade(hc, .12)}"/>`; break;
      case 'buzz': front = `<path d="M54 84 C54 46 78 32 100 32 C124 32 146 46 146 84 C138 62 122 54 100 54 C80 54 62 62 54 84Z" fill="${hc}" opacity=".85"/>`; break;
      case 'curly': front = [[58, 72, 13], [66, 54, 14], [82, 42, 15], [100, 38, 16], [118, 42, 15], [134, 54, 14], [142, 72, 13], [74, 62, 10], [126, 62, 10], [100, 54, 10]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hc}"/>`).join('') + `<circle cx="92" cy="38" r="4" fill="${shade(hc, .15)}"/>`; break;
      case 'spiky': front = `<path d="M52 88 L56 56 L46 46 L66 44 L64 24 L82 36 L92 14 L104 34 L120 18 L124 38 L144 32 L138 52 L152 60 L146 88 C140 66 124 58 100 58 C78 58 60 66 52 88Z" fill="${hc}"/>`; break;
      case 'long':
        back = `<path d="M46 90 C40 40 70 24 100 24 C132 24 162 40 154 92 L160 168 L40 168 Z" fill="${hcD}"/>`;
        front = `<path d="M52 96 C46 50 72 28 100 28 C130 28 154 50 148 96 C146 72 132 58 112 54 C96 66 72 62 60 70 C56 78 54 86 52 96Z" fill="${hc}"/>`; break;
      case 'ponytail':
        back = `<path d="M140 60 C170 66 172 110 156 140 C152 112 150 92 136 80Z" fill="${hcD}"/>`;
        front = `<path d="M53 90 C48 48 74 28 100 28 C128 28 152 48 147 90 C144 70 134 60 118 56 C104 64 80 60 64 66 C58 72 55 80 53 90Z" fill="${hc}"/><circle cx="142" cy="62" r="6" fill="#1c69d4"/>`; break;
      case 'bun':
        back = `<circle cx="100" cy="22" r="18" fill="${hcD}"/>`;
        front = `<path d="M53 90 C48 48 74 30 100 30 C128 30 152 48 147 90 C142 66 124 54 100 54 C78 54 60 66 53 90Z" fill="${hc}"/>`; break;
      case 'bald': front = `<path d="M70 44 C80 38 96 36 108 38" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/>`; break;
    }
    const eyeL = 82, eyeR = 118, eyeY = 92;
    const eyeOpen = (x, big) => `<ellipse cx="${x}" cy="${eyeY}" rx="${big ? 8 : 6.5}" ry="${big ? 9 : 7.5}" fill="#fff"/><circle cx="${x + 1}" cy="${eyeY + 1}" r="${big ? 5 : 4}" fill="#1d2433"/><circle cx="${x + 2.5}" cy="${eyeY - 1.5}" r="1.6" fill="#fff"/>`;
    const eyeArc = x => `<path d="M${x - 7} ${eyeY + 2} Q${x} ${eyeY - 7} ${x + 7} ${eyeY + 2}" stroke="#1d2433" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    let eyes = '';
    switch (a.eyes) {
      case 'happy': eyes = eyeArc(eyeL) + eyeArc(eyeR); break;
      case 'wide': eyes = eyeOpen(eyeL, 1) + eyeOpen(eyeR, 1); break;
      case 'sleepy': eyes = [eyeL, eyeR].map(x => `${eyeOpen(x)}<path d="M${x - 8} ${eyeY - 1} Q${x} ${eyeY - 10} ${x + 8} ${eyeY - 1} Z" fill="${skD}"/><line x1="${x - 8}" y1="${eyeY - 1}" x2="${x + 8}" y2="${eyeY - 1}" stroke="#1d2433" stroke-width="2"/>`).join(''); break;
      case 'wink': eyes = eyeOpen(eyeL) + eyeArc(eyeR); break;
      default: eyes = eyeOpen(eyeL) + eyeOpen(eyeR);
    }
    const brows = `<path d="M${eyeL - 9} ${eyeY - 13} Q${eyeL} ${eyeY - 18} ${eyeL + 9} ${eyeY - 13}" stroke="${a.hair === 'bald' ? skD : hcD}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${eyeR - 9} ${eyeY - 13} Q${eyeR} ${eyeY - 18} ${eyeR + 9} ${eyeY - 13}" stroke="${a.hair === 'bald' ? skD : hcD}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    let mouth = '';
    switch (a.mouth) {
      case 'grin': mouth = `<path d="M86 116 Q100 134 114 116 Z" fill="#5b1f2a"/><path d="M88 117 L112 117 L110 121 L90 121Z" fill="#fff"/>`; break;
      case 'open': mouth = `<ellipse cx="100" cy="121" rx="7" ry="8" fill="#5b1f2a"/><ellipse cx="100" cy="125" rx="4.5" ry="3" fill="#e0707a"/>`; break;
      case 'smirk': mouth = `<path d="M88 120 Q102 126 114 114" stroke="#5b1f2a" stroke-width="3.4" fill="none" stroke-linecap="round"/>`; break;
      default: mouth = `<path d="M88 117 Q100 128 112 117" stroke="#5b1f2a" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    }
    let beard = '', stache = '';
    switch (a.beard) {
      case 'full': beard = `<path d="M55 98 C56 132 78 150 100 150 C122 150 144 132 145 98 C140 116 128 128 114 128 C108 124 92 124 86 128 C72 128 60 116 55 98Z" fill="${hc}"/>`; stache = `<path d="M86 113 C92 106 108 106 114 113 C108 111 92 111 86 113Z" fill="${hc}"/>`; break;
      case 'stubble': beard = `<path d="M55 98 C56 132 78 150 100 150 C122 150 144 132 145 98 C140 116 128 128 114 128 C108 124 92 124 86 128 C72 128 60 116 55 98Z" fill="${hc}" opacity=".3"/>`; stache = `<path d="M86 113 C92 107 108 107 114 113 C108 111 92 111 86 113Z" fill="${hc}" opacity=".35"/>`; break;
      case 'mustache': stache = `<path d="M82 116 C88 104 98 108 100 110 C102 108 112 104 118 116 C110 110 104 112 100 113 C96 112 90 110 82 116Z" fill="${hc}"/>`; break;
      case 'goatee': beard = `<path d="M88 130 C90 146 110 146 112 130 C106 134 94 134 88 130Z" fill="${hc}"/>`; stache = `<path d="M86 113 C92 106 108 106 114 113 C108 111 92 111 86 113Z" fill="${hc}"/>`; break;
    }
    let glasses = '';
    switch (a.glasses) {
      case 'round': glasses = `<g fill="#bfe6ff" fill-opacity=".18" stroke="#1d2433" stroke-width="3"><circle cx="${eyeL}" cy="${eyeY}" r="13"/><circle cx="${eyeR}" cy="${eyeY}" r="13"/></g><path d="M95 91 Q100 87 105 91" stroke="#1d2433" stroke-width="3" fill="none"/><path d="M69 89 L56 85 M131 89 L144 85" stroke="#1d2433" stroke-width="3"/>`; break;
      case 'square': glasses = `<g fill="#bfe6ff" fill-opacity=".18" stroke="#1d2433" stroke-width="3.2"><rect x="${eyeL - 14}" y="${eyeY - 10}" width="28" height="20" rx="4"/><rect x="${eyeR - 14}" y="${eyeY - 10}" width="28" height="20" rx="4"/></g><path d="M96 90 L104 90 M68 88 L56 85 M132 88 L144 85" stroke="#1d2433" stroke-width="3"/>`; break;
      case 'sun': glasses = `<g fill="#0d1424" stroke="#0d1424" stroke-width="3"><path d="M${eyeL - 15} ${eyeY - 9} L${eyeL + 14} ${eyeY - 9} L${eyeL + 12} ${eyeY + 6} Q${eyeL} ${eyeY + 14} ${eyeL - 13} ${eyeY + 5}Z"/><path d="M${eyeR - 14} ${eyeY - 9} L${eyeR + 15} ${eyeY - 9} L${eyeR + 13} ${eyeY + 5} Q${eyeR} ${eyeY + 14} ${eyeR - 12} ${eyeY + 6}Z"/></g><path d="M96 84 L104 84 M67 84 L56 82 M133 84 L144 82" stroke="#0d1424" stroke-width="3"/><path d="M${eyeL - 8} ${eyeY - 5} L${eyeL - 2} ${eyeY - 5}" stroke="#5fd8ff" stroke-width="2.5" stroke-linecap="round"/><path d="M${eyeR - 8} ${eyeY - 5} L${eyeR - 2} ${eyeY - 5}" stroke="#5fd8ff" stroke-width="2.5" stroke-linecap="round"/>`; break;
      case 'visor': glasses = `<path d="M56 82 C70 76 130 76 144 82 L142 100 C128 106 72 106 58 100Z" fill="#5fd8ff" fill-opacity=".55" stroke="#e6fbff" stroke-width="2"/><path d="M64 88 C80 84 120 84 136 88" stroke="#fff" stroke-width="2" opacity=".8" fill="none"/>`; break;
    }
    let hat = '';
    switch (a.hat) {
      case 'helmet': hat = `<path d="M46 74 C46 30 74 14 100 14 C126 14 154 30 154 74 Z" fill="#f4f7fb" stroke="#c5d0e0" stroke-width="2"/><path d="M92 14 L108 14 L110 74 L90 74Z" fill="#1c69d4"/><path d="M38 72 L162 72 C164 80 160 84 152 84 L48 84 C40 84 36 80 38 72Z" fill="#dfe6f0"/>`; break;
      case 'cap': hat = `<path d="M50 70 C50 32 76 20 100 20 C126 20 150 32 150 70 Z" fill="#0a2d6e"/><path d="M48 70 L160 70 C170 72 172 82 160 82 L48 80Z" fill="#1c69d4"/><circle cx="100" cy="22" r="4" fill="#1c69d4"/><path d="M72 52 L128 52" stroke="#5fd8ff" stroke-width="3" stroke-linecap="round"/>`; break;
      case 'headset': hat = `<path d="M50 92 C46 40 74 22 100 22 C126 22 154 40 150 92" fill="none" stroke="#1d2433" stroke-width="8"/><rect x="40" y="80" width="18" height="30" rx="8" fill="#1c69d4" stroke="#1d2433" stroke-width="3"/><rect x="142" y="80" width="18" height="30" rx="8" fill="#1c69d4" stroke="#1d2433" stroke-width="3"/><path d="M48 108 C52 126 70 130 84 126" stroke="#1d2433" stroke-width="3" fill="none"/><circle cx="86" cy="126" r="4" fill="#5fd8ff"/>`; break;
    }
    const tag = esc(name).slice(0, 16);
    const tagW = Math.min(64, Math.max(30, tag.length * 6.2 + 10));
    const body = `
      <path d="M14 230 C18 186 48 166 100 160 C152 166 182 186 186 230 Z" fill="#b9d3f2"/>
      <path d="M84 152 L100 178 L90 186 L76 160Z" fill="#cfe2f8" stroke="#9fbde3" stroke-width="1"/><path d="M116 152 L100 178 L110 186 L124 160Z" fill="#cfe2f8" stroke="#9fbde3" stroke-width="1"/>
      <path d="M14 230 C18 188 42 170 78 160 L98 214 L98 230 Z" fill="#1b2a4a"/><path d="M186 230 C182 188 158 170 122 160 L102 214 L102 230 Z" fill="#1b2a4a"/>
      <path d="M22 200 C30 180 50 168 78 160 L82 172 C58 178 40 190 32 208 Z" fill="#2f6fd6"/><path d="M178 200 C170 180 150 168 122 160 L118 172 C142 178 160 190 168 208 Z" fill="#2f6fd6"/>
      <line x1="100" y1="214" x2="100" y2="230" stroke="#0f1830" stroke-width="2"/>
      <path d="M126 200 L160 196" stroke="#0f1830" stroke-width="2" opacity=".7"/>
      ${tag ? `<rect x="${58 - tagW / 2}" y="196" width="${tagW}" height="15" rx="3" fill="#2b2a26" stroke="#8a7d55" stroke-width=".8"/><text x="58" y="207.5" text-anchor="middle" font-family="Exo 2, Arial, sans-serif" font-weight="700" font-size="9.5" fill="#efe3b8">${tag}</text>` : ''}
      <circle cx="140" cy="186" r="3" fill="#e6eefb" opacity=".8"/>`;
    return `<svg viewBox="0 0 200 230" xmlns="http://www.w3.org/2000/svg" class="tm-avatar">
      ${showBg ? `<circle cx="100" cy="118" r="98" fill="${a.bg}" opacity=".9"/><circle cx="100" cy="118" r="98" fill="url(#tm-plate)"/>` : ''}
      <g ${showBg ? 'clip-path="none"' : ''}>
      ${back}
      <rect x="86" y="128" width="28" height="34" rx="10" fill="${skD}"/>
      ${body}
      <ellipse cx="52" cy="98" rx="8" ry="11" fill="${skD}"/><ellipse cx="148" cy="98" rx="8" ry="11" fill="${skD}"/>
      <ellipse cx="100" cy="92" rx="47" ry="54" fill="${sk}"/>
      <ellipse cx="74" cy="112" rx="8" ry="5" fill="#ff8a8a" opacity=".25"/><ellipse cx="126" cy="112" rx="8" ry="5" fill="#ff8a8a" opacity=".25"/>
      ${beard}
      <path d="M100 96 Q95 106 102 108" stroke="${shade(sk, -.22)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      ${mouth}${stache}${eyes}${brows}${front}${glasses}${hat}
      </g></svg>`;
  }

  // ------------------------------------------------------------------
  //  QR code generator (byte mode, ECC level M, versions 1–10)
  // ------------------------------------------------------------------
  function qrMatrix(text) {
    const data = Array.from(new TextEncoder().encode(text));
    const ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
    const BLK = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
    const rawModules = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
    const dataCap = v => Math.floor(rawModules(v) / 8) - ECC[v] * BLK[v];
    let ver = 1;
    for (; ver <= 10; ver++) if (4 + 8 + data.length * 8 <= dataCap(ver) * 8) break;
    if (ver > 10) throw new Error('QR text too long');
    // bit stream
    const bits = [];
    const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(data.length, 8); data.forEach(b => put(b, 8));
    const capBits = dataCap(ver) * 8;
    put(0, Math.min(4, capBits - bits.length));
    put(0, (8 - bits.length % 8) % 8);
    for (let pad = 0xEC; bits.length < capBits; pad ^= 0xEC ^ 0x11) put(pad, 8);
    const dataCw = []; for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; dataCw.push(b); }
    // Reed-Solomon
    const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z & 255; };
    const divisor = deg => { const r = new Array(deg).fill(0); r[deg - 1] = 1; let root = 1; for (let i = 0; i < deg; i++) { for (let j = 0; j < deg; j++) { r[j] = mul(r[j], root); if (j + 1 < deg) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; };
    const remainder = (d, dv) => { const r = dv.map(() => 0); for (const b of d) { const f = b ^ r.shift(); r.push(0); dv.forEach((c, i) => r[i] ^= mul(c, f)); } return r; };
    const nb = BLK[ver], ecl = ECC[ver], raw = Math.floor(rawModules(ver) / 8);
    const nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), dv = divisor(ecl);
    const blocks = []; let k = 0;
    for (let i = 0; i < nb; i++) { const dat = dataCw.slice(k, k + shortLen - ecl + (i < nShort ? 0 : 1)); k += dat.length; const e = remainder(dat, dv); if (i < nShort) dat.push(0); blocks.push(dat.concat(e)); }
    const cw = [];
    for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - ecl || j >= nShort) cw.push(b[i]); });
    // matrix
    const size = ver * 4 + 17;
    const M = Array.from({ length: size }, () => new Array(size).fill(false));
    const F = Array.from({ length: size }, () => new Array(size).fill(false));
    const setF = (x, y, v) => { M[y][x] = v; F[y][x] = true; };
    for (let i = 0; i < size; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
    const finder = (x, y) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy; if (xx >= 0 && xx < size && yy >= 0 && yy < size) setF(xx, yy, d !== 2 && d !== 4); } };
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    let align = [];
    if (ver > 1) { const n = Math.floor(ver / 7) + 2; const step = Math.ceil((ver * 4 + 4) / (n * 2 - 2)) * 2; align = [6]; for (let p = size - 7; align.length < n; p -= step) align.splice(1, 0, p); }
    align.forEach((ax, i) => align.forEach((ay, j) => { if ((i === 0 && j === 0) || (i === 0 && j === align.length - 1) || (i === align.length - 1 && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setF(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
    const drawFormat = mask => {
      const d = (0 << 3) | mask; let r = d; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const b = ((d << 10) | r) ^ 0x5412, g = i => ((b >>> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) setF(8, i, g(i));
      setF(8, 7, g(6)); setF(8, 8, g(7)); setF(7, 8, g(8));
      for (let i = 9; i < 15; i++) setF(14 - i, 8, g(i));
      for (let i = 0; i < 8; i++) setF(size - 1 - i, 8, g(i));
      for (let i = 8; i < 15; i++) setF(8, size - 15 + i, g(i));
      setF(8, size - 8, true);
    };
    drawFormat(0);
    if (ver >= 7) { let r = ver; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (ver << 12) | r; for (let i = 0; i < 18; i++) { const bit = ((b >>> i) & 1) === 1, a = size - 11 + i % 3, c = Math.floor(i / 3); setF(a, c, bit); setF(c, a, bit); } }
    // codewords
    let bi = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!F[y][x] && bi < cw.length * 8) { M[y][x] = ((cw[bi >>> 3] >>> (7 - (bi & 7))) & 1) === 1; bi++; }
      }
    }
    const maskFn = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x, y) => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
    const applyMask = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && maskFn[m](x, y)) M[y][x] = !M[y][x]; };
    const penalty = () => {
      let p = 0, dark = 0;
      for (let y = 0; y < size; y++) { let run = 1; for (let x = 1; x < size; x++) { if (M[y][x] === M[y][x - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      for (let x = 0; x < size; x++) { let run = 1; for (let y = 1; y < size; y++) { if (M[y][x] === M[y - 1][x]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } }
      for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) { const c = M[y][x]; if (c === M[y][x + 1] && c === M[y + 1][x] && c === M[y + 1][x + 1]) p += 3; }
      for (const row of M) for (const c of row) if (c) dark++;
      p += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
      return p;
    };
    let best = 0, bestP = Infinity;
    for (let m = 0; m < 8; m++) { applyMask(m); drawFormat(m); const p = penalty(); if (p < bestP) { bestP = p; best = m; } applyMask(m); }
    applyMask(best); drawFormat(best);
    return M;
  }

  function qrSvg(text, { dark = '#061531', light = '#ffffff', margin = 3 } = {}) {
    const M = qrMatrix(text), n = M.length, s = n + margin * 2;
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (M[y][x]) d += `M${x + margin} ${y + margin}h1v1h-1z`;
    return `<svg viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect width="${s}" height="${s}" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
  }

  // ------------------------------------------------------------------
  //  Sounds (Web Audio, no files)
  // ------------------------------------------------------------------
  let ctx = null, muted = false;
  function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { } } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; }
  function tone(freq, dur, { type = 'sine', vol = .15, at = 0, slide = 0 } = {}) {
    if (muted) return; const c = ac(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
  }
  const sfx = {
    unlock: () => ac(),
    setMuted: m => { muted = !!m; },
    pop: () => { tone(520, .12, { type: 'triangle', slide: 880 }); },
    tick: () => tone(1200, .05, { type: 'square', vol: .05 }),
    tickUrgent: () => tone(1500, .07, { type: 'square', vol: .09 }),
    whoosh: () => { tone(200, .35, { type: 'sawtooth', vol: .06, slide: 900 }); tone(400, .3, { type: 'sine', vol: .08, slide: 1400, at: .05 }); },
    open: () => { [523, 659, 784].forEach((f, i) => tone(f, .18, { type: 'triangle', at: i * .07, vol: .12 })); },
    correct: () => { [659, 880, 1175].forEach((f, i) => tone(f, .25, { type: 'triangle', at: i * .09, vol: .14 })); },
    wrong: () => { tone(220, .35, { type: 'sawtooth', vol: .08, slide: 140 }); },
    reveal: () => { tone(392, .5, { type: 'triangle', vol: .12 }); tone(587, .6, { type: 'triangle', vol: .1, at: .12 }); },
    fanfare: () => { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i === 5 ? .7 : .2, { type: 'triangle', at: i * .14, vol: .14 })); [262, 392].forEach((f, i) => tone(f, 1, { type: 'sine', at: .7 + i * .05, vol: .08 })); },
    drum: () => { for (let i = 0; i < 14; i++) tone(90 + i * 4, .08, { type: 'triangle', at: i * .07, vol: .06 + i * .008 }); }
  };

  global.TM = { injectDefs, icon, ICONS, avatar, randomAvatar, AV, AV_LABELS, qrSvg, qrMatrix, sfx, esc };
})(window);
