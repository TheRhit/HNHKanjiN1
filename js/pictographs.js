// Full-Bleed 1:1 Studio Ghibli Watercolor & Sumi-e Ink Storybook Scenes (320×320)
// Crafted to seamlessly match the warm textured washi paper, golden washes, and crisp ink lineart
// of the Nano Banana paintings in assets/images/kanji/!

const WASHI_DEFS = `
  <defs>
    <filter id="wcPaper" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" result="noise"/>
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 0.96 0 0 0  0 0 0.88 0 0  0 0 0 0.055 0"/>
    </filter>
    <filter id="wcEdge" x="-8%" y="-8%" width="116%" height="116%">
      <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
    <radialGradient id="washiWarm" cx="50%" cy="46%" r="65%">
      <stop offset="0%" stop-color="#FDF8EE"/>
      <stop offset="70%" stop-color="#F6EBD8"/>
      <stop offset="100%" stop-color="#EAD8BC"/>
    </radialGradient>
    <radialGradient id="haloGold" cx="50%" cy="45%" r="50%">
      <stop offset="0%" stop-color="#FFE6A3" stop-opacity="0.95"/>
      <stop offset="55%" stop-color="#F5C784" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#F5C784" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="haloPeach" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="#FFD4B8" stop-opacity="0.85"/>
      <stop offset="60%" stop-color="#F4B6A0" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#F4B6A0" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1D2B4D"/>
      <stop offset="55%" stop-color="#2E4573"/>
      <stop offset="100%" stop-color="#586A92"/>
    </linearGradient>
    <linearGradient id="skinTone" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FBE1C8"/>
      <stop offset="100%" stop-color="#EAB991"/>
    </linearGradient>
    <linearGradient id="goldCoin" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFF0A8"/>
      <stop offset="48%" stop-color="#F2BF49"/>
      <stop offset="100%" stop-color="#C68219"/>
    </linearGradient>
    <linearGradient id="bambooGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#9AC47A"/>
      <stop offset="55%" stop-color="#6A9C53"/>
      <stop offset="100%" stop-color="#446E36"/>
    </linearGradient>
    <linearGradient id="vermilionGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E8533F"/>
      <stop offset="100%" stop-color="#B8261B"/>
    </linearGradient>
    <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#8FD1E0"/>
      <stop offset="60%" stop-color="#4A95B0"/>
      <stop offset="100%" stop-color="#28607D"/>
    </linearGradient>
  </defs>
`;

const PAPER_OVERLAY = `<rect width="320" height="320" fill="#8B6F4E" filter="url(#wcPaper)" opacity="0.7" pointer-events="none"/>`;

const SCENES = {
  // ===== #5 月 (Moon & Clouds — Twilight Ghibli Watercolor) =====
  '月': `
    <rect width="320" height="320" fill="url(#nightSky)"/>
    <circle cx="164" cy="148" r="115" fill="url(#haloGold)" opacity="0.45"/>
    <g fill="#FFF5D6" opacity="0.85">
      <circle cx="52" cy="48" r="2.2"/><circle cx="92" cy="36" r="1.5"/><circle cx="248" cy="54" r="2.5"/>
      <circle cx="278" cy="96" r="1.8"/><circle cx="42" cy="126" r="1.6"/><circle cx="264" cy="186" r="2"/>
      <circle cx="74" cy="212" r="1.6"/><circle cx="222" cy="42" r="1.4"/>
    </g>
    <!-- Distant indigo mountains -->
    <path d="M0 278 Q58 232 115 262 T232 246 T320 268 L320 320 L0 320 Z" fill="#182442" opacity="0.85"/>
    <path d="M0 294 Q88 260 170 284 T320 276 L320 320 L0 320 Z" fill="#111A30"/>
    <!-- Luminous Golden Crescent Moon -->
    <path d="M188 58 A86 86 0 1 0 198 238 A64 76 0 1 1 188 58 Z" fill="url(#goldCoin)" stroke="#2A211B" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M168 74 A74 74 0 0 0 120 198" fill="none" stroke="#FFF9DF" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
    <!-- Two horizontal drifting silver-cream clouds -->
    <g filter="url(#wcEdge)">
      <path d="M148 118 Q160 100 182 106 Q198 92 222 104 Q244 100 256 114 Q274 116 270 130 Q262 138 238 138 L156 138 Q138 136 148 118 Z" fill="#F8F1E3" stroke="#2C2633" stroke-width="2.4" opacity="0.95"/>
      <path d="M46 184 Q58 168 78 172 Q96 158 118 170 Q138 168 150 180 Q168 182 162 196 Q152 204 128 204 L58 204 Q38 202 46 184 Z" fill="#F4ECDC" stroke="#2C2633" stroke-width="2.4" opacity="0.94"/>
    </g>
    ${PAPER_OVERLAY}
  `,

  // ===== #8 木 (Ancient Solitary Tree with Deep Roots) =====
  '木': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="128" r="130" fill="url(#haloGold)" opacity="0.8"/>
    <!-- Soft painted hills & clouds -->
    <path d="M24 98 Q46 80 72 88 Q90 78 106 94 Q118 98 112 108 L26 108 Z" fill="#FFFBF2" opacity="0.85" filter="url(#wcEdge)"/>
    <path d="M214 86 Q236 70 262 78 Q282 70 296 86 Q304 94 294 102 L214 102 Z" fill="#FFFBF2" opacity="0.85" filter="url(#wcEdge)"/>
    <path d="M0 244 Q80 226 160 236 T320 242 L320 320 L0 320 Z" fill="#C7D7A7" opacity="0.7" filter="url(#wcEdge)"/>
    <path d="M0 262 Q95 244 165 256 T320 258 L320 320 L0 320 Z" fill="#9BB97A" opacity="0.8"/>
    <!-- Lush Ghibli Multi-Layered Canopy -->
    <g filter="url(#wcEdge)">
      <ellipse cx="160" cy="112" rx="92" ry="62" fill="#467E4E"/>
      <circle cx="106" cy="126" r="46" fill="#5A965E"/>
      <circle cx="216" cy="124" r="46" fill="#548E58"/>
      <circle cx="160" cy="90" r="52" fill="#78B46E"/>
      <circle cx="132" cy="108" r="34" fill="#96CC80" opacity="0.75"/>
      <circle cx="192" cy="104" r="32" fill="#8CC477" opacity="0.7"/>
    </g>
    <!-- Crisp ink canopy outline -->
    <path d="M72 146 Q52 126 68 102 Q74 72 106 68 Q128 38 164 42 Q204 40 222 68 Q254 74 256 108 Q266 134 242 152 Q218 168 184 160 Q160 168 132 160 Q94 168 72 146 Z" fill="none" stroke="#2B231D" stroke-width="3" stroke-linecap="round"/>
    <!-- Sturdy Trunk, Horizontal Branches & Spreading Roots -->
    <path d="M148 122 L110 100 M172 122 L212 102" stroke="#634028" stroke-width="11" stroke-linecap="round"/>
    <path d="M146 112 Q150 185 144 238 Q124 264 78 282 Q108 280 142 260 Q152 276 158 294 Q166 276 178 260 Q212 280 244 282 Q196 264 176 238 Q170 185 174 112 Z" fill="#7D5233" stroke="#2B231D" stroke-width="3" stroke-linejoin="round"/>
    <path d="M156 142 L156 238 M165 162 L166 226" stroke="#4D2F1B" stroke-width="2" stroke-linecap="round"/>
    <!-- Tiny floating sakura petals -->
    <ellipse cx="78" cy="196" rx="5" ry="3" fill="#F4A7B9" transform="rotate(-24 78 196)"/>
    <ellipse cx="248" cy="186" rx="5" ry="3" fill="#F4A7B9" transform="rotate(28 248 186)"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #11 一 (One Horizontal Finger + Floating Sakura Blossom) =====
  '一': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="160" r="118" fill="url(#haloPeach)"/>
    <!-- Delicate red sunrise ring behind finger -->
    <circle cx="160" cy="156" r="88" fill="#FFFDF8" stroke="#D93829" stroke-width="3" stroke-dasharray="10 6" opacity="0.65"/>
    <!-- Kimono cuff on right -->
    <path d="M254 122 L320 112 L320 226 L254 218 Z" fill="#1F365C" stroke="#2B231D" stroke-width="3"/>
    <path d="M254 122 L272 120 L272 220 L254 218 Z" fill="#E5A93C" stroke="#2B231D" stroke-width="2.5"/>
    <!-- Stylized Anime Hand pointing ONE clean horizontal finger -->
    <path d="M254 136 L68 136 Q46 136 46 153 Q46 170 68 170 L166 170 Q154 186 168 202 Q180 218 204 214 L254 206 Z" fill="url(#skinTone)" stroke="#2B231D" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- Curled fingers & thumb tucked cleanly -->
    <path d="M168 170 Q142 170 142 184 Q142 196 176 196 M160 196 Q148 208 184 212 M182 142 Q206 144 212 166" fill="none" stroke="#2B231D" stroke-width="2.8" stroke-linecap="round"/>
    <!-- Glowing Sakura Blossom perched above the single finger -->
    <g transform="translate(86,92)">
      <circle cx="0" cy="-14" r="10" fill="#F9C5D1" stroke="#B84A5E" stroke-width="2"/>
      <circle cx="13" cy="-4" r="10" fill="#F4A7B9" stroke="#B84A5E" stroke-width="2"/>
      <circle cx="8" cy="12" r="10" fill="#F9C5D1" stroke="#B84A5E" stroke-width="2"/>
      <circle cx="-8" cy="12" r="10" fill="#F4A7B9" stroke="#B84A5E" stroke-width="2"/>
      <circle cx="-13" cy="-4" r="10" fill="#F9C5D1" stroke="#B84A5E" stroke-width="2"/>
      <circle cx="0" cy="0" r="6" fill="#F2B84B"/>
    </g>
    <circle cx="212" cy="84" r="4" fill="#F2B84B" opacity="0.85"/>
    <circle cx="62" cy="224" r="3.5" fill="#F4A7B9"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #12 二 (Two Parallel Horizontal Fingers + Twin Fireflies) =====
  '二': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="155" cy="160" r="122" fill="url(#haloGold)"/>
    <!-- Two soft vermilion watercolor brush accents behind -->
    <rect x="64" y="102" width="168" height="22" rx="11" fill="#F4B6A0" opacity="0.55" filter="url(#wcEdge)"/>
    <rect x="44" y="156" width="206" height="24" rx="12" fill="#F4B6A0" opacity="0.55" filter="url(#wcEdge)"/>
    <!-- Kimono sleeve -->
    <path d="M256 108 L320 98 L320 228 L256 220 Z" fill="#D93829" stroke="#2B231D" stroke-width="3"/>
    <path d="M256 108 L272 106 L272 222 L256 220 Z" fill="#FFFDF8" stroke="#2B231D" stroke-width="2.4"/>
    <!-- Hand pointing TWO crisp parallel horizontal fingers (top slightly shorter, bottom longer) -->
    <path d="M256 116 L84 116 Q64 116 64 131 Q64 146 84 146 L170 146 L54 152 Q36 153 36 168 Q36 184 56 184 L172 184 Q158 202 176 216 L256 210 Z" fill="url(#skinTone)" stroke="#2B231D" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M174 184 Q152 190 156 202 Q160 212 198 210 M190 128 Q214 142 214 176" fill="none" stroke="#2B231D" stroke-width="2.8" stroke-linecap="round"/>
    <!-- Two glowing golden fireflies -->
    <circle cx="64" cy="84" r="14" fill="url(#haloGold)"/>
    <circle cx="64" cy="84" r="4.5" fill="#FFE074" stroke="#B87A0A" stroke-width="1.5"/>
    <circle cx="96" cy="238" r="14" fill="url(#haloGold)"/>
    <circle cx="96" cy="238" r="4.5" fill="#FFE074" stroke="#B87A0A" stroke-width="1.5"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #13 三 (Three Parallel Fingers + Three Sakura Petals) =====
  '三': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="160" r="126" fill="url(#haloPeach)"/>
    <!-- Three soft horizon bands (sky, clouds, earth) -->
    <rect x="40" y="90" width="210" height="16" rx="8" fill="#8FD1E0" opacity="0.45" filter="url(#wcEdge)"/>
    <rect x="56" y="148" width="180" height="16" rx="8" fill="#F2C97D" opacity="0.5" filter="url(#wcEdge)"/>
    <rect x="30" y="206" width="230" height="18" rx="9" fill="#9BB97A" opacity="0.5" filter="url(#wcEdge)"/>
    <!-- Kimono sleeve -->
    <path d="M258 92 L320 84 L320 236 L258 228 Z" fill="#2E7D5B" stroke="#2B231D" stroke-width="3"/>
    <path d="M258 92 L274 90 L274 230 L258 228 Z" fill="#F2B84B" stroke="#2B231D" stroke-width="2.4"/>
    <!-- Hand pointing THREE clean parallel horizontal fingers -->
    <path d="M258 98 L72 98 Q54 98 54 113 Q54 128 72 128 L174 128 L86 142 Q68 143 68 158 Q68 172 86 172 L174 172 L52 186 Q34 188 34 203 Q34 218 54 218 L258 218 Z" fill="url(#skinTone)" stroke="#2B231D" stroke-width="3.3" stroke-linejoin="round"/>
    <path d="M188 118 Q214 148 206 206" fill="none" stroke="#2B231D" stroke-width="2.6" stroke-linecap="round"/>
    <!-- Three sakura petals -->
    <ellipse cx="64" cy="64" rx="9" ry="5" fill="#F4A7B9" stroke="#B84A5E" stroke-width="1.5" transform="rotate(-20 64 64)"/>
    <ellipse cx="128" cy="52" rx="8" ry="4.5" fill="#F9C5D1" stroke="#B84A5E" stroke-width="1.5" transform="rotate(18 128 52)"/>
    <ellipse cx="86" cy="258" rx="9" ry="5" fill="#F4A7B9" stroke="#B84A5E" stroke-width="1.5" transform="rotate(-32 86 258)"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #14 四 (Closed Fist Showing Four Curled Fingers inside Shoji Window) =====
  '四': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="156" r="126" fill="url(#haloGold)"/>
    <!-- Warm wooden shoji frame framing the 4-finger fist -->
    <rect x="46" y="46" width="228" height="228" rx="22" fill="#FFFBF2" stroke="#8C5230" stroke-width="8"/>
    <rect x="56" y="56" width="208" height="208" rx="14" fill="none" stroke="#D9A86C" stroke-width="2" stroke-dasharray="6 5"/>
    <!-- Cute closed anime fist showing 4 neat vertical fingers inside square shape -->
    <path d="M90 120 Q90 88 114 88 L206 88 Q230 88 230 120 L226 196 Q226 226 194 226 L126 226 Q94 226 94 196 Z" fill="url(#skinTone)" stroke="#2B231D" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- Four distinct finger divisions -->
    <line x1="126" y1="88" x2="124" y2="174" stroke="#2B231D" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="160" y1="88" x2="160" y2="178" stroke="#2B231D" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="194" y1="88" x2="196" y2="174" stroke="#2B231D" stroke-width="3.2" stroke-linecap="round"/>
    <!-- Tucked thumb across lower palm + wrist -->
    <path d="M104 178 Q160 198 214 176" fill="none" stroke="#2B231D" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M126 226 L126 270 L194 270 L194 226" fill="url(#skinTone)" stroke="#2B231D" stroke-width="3.2"/>
    <!-- Four autumn maple accents at the corners -->
    <circle cx="72" cy="72" r="7" fill="#D93829" opacity="0.85"/><circle cx="248" cy="72" r="7" fill="#E58A24" opacity="0.85"/>
    <circle cx="72" cy="248" r="7" fill="#E58A24" opacity="0.85"/><circle cx="248" cy="248" r="7" fill="#D93829" opacity="0.85"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #15 五 (Open Hand of Five Fingers + Lucky Golden 5-Yen Coin) =====
  '五': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="150" r="125" fill="url(#haloGold)"/>
    <!-- Golden 5-Yen Coin with central hole & red Mizuhiki luck ribbon -->
    <circle cx="222" cy="112" r="54" fill="url(#goldCoin)" stroke="#7D4C0A" stroke-width="3.4"/>
    <circle cx="222" cy="112" r="42" fill="none" stroke="#FFF4C2" stroke-width="2" stroke-dasharray="5 4"/>
    <circle cx="222" cy="112" r="14" fill="#FAF0DE" stroke="#7D4C0A" stroke-width="3"/>
    <!-- Red luck cord looped through coin -->
    <path d="M222 126 Q242 152 274 176 M218 124 Q202 162 232 198" fill="none" stroke="#D93829" stroke-width="5.5" stroke-linecap="round"/>
    <!-- Open warm hand spreading all FIVE fingers proudly -->
    <path d="M62 280 L66 206 L44 160 Q38 144 52 140 Q64 138 76 160 L82 104 Q84 86 98 88 Q112 90 110 112 L114 82 Q116 64 130 66 Q144 68 142 92 L148 88 Q152 72 164 76 Q176 80 170 110 L178 112 Q188 102 196 112 Q204 122 188 156 L176 218 L170 280 Z" fill="url(#skinTone)" stroke="#2B231D" stroke-width="3.3" stroke-linejoin="round"/>
    <!-- Golden sparkles -->
    <g fill="#F2B84B">
      <path d="M58 76 L62 64 L66 76 L78 80 L66 84 L62 96 L58 84 L46 80 Z"/>
      <path d="M258 228 L261 218 L264 228 L274 231 L264 234 L261 244 L258 234 L248 231 Z"/>
    </g>
    ${PAPER_OVERLAY}
  `,

  // ===== #16 六 (Two Hands Forming a Roof with Six Fingers Pointing Down) =====
  '六': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="148" r="126" fill="url(#haloPeach)"/>
    <!-- Subtle Japanese temple roofline glow echoing 六 -->
    <path d="M160 56 L160 92 M66 116 L254 116" stroke="#D93829" stroke-width="7" stroke-linecap="round" opacity="0.28"/>
    <!-- Two hands touching at thumbs & index fingers forming pitched roof, 6 fingers below -->
    <path d="M158 74 L92 174 L60 226 Q52 240 66 246 Q78 250 92 230 L108 202 L100 242 Q98 256 112 258 Q126 260 132 236 L142 196 L158 176 Z" fill="url(#skinTone)" stroke="#2B231D" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M162 74 L228 174 L260 226 Q268 240 254 246 Q242 250 228 230 L212 202 L220 242 Q222 256 208 258 Q194 260 188 236 L178 196 L162 176 Z" fill="url(#skinTone)" stroke="#2B231D" stroke-width="3.2" stroke-linejoin="round"/>
    <!-- Glowing vermilion lantern crest right at the peak -->
    <circle cx="160" cy="66" r="15" fill="url(#vermilionGrad)" stroke="#2B231D" stroke-width="2.6"/>
    <circle cx="160" cy="66" r="6" fill="#FFE6A3"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #17 七 (Fist with Bent Thumb Hook + 7 Tanabata Stars) =====
  '七': `
    <rect width="320" height="320" fill="url(#nightSky)"/>
    <circle cx="160" cy="160" r="120" fill="url(#haloGold)" opacity="0.35"/>
    <!-- Seven glowing Tanabata stars -->
    <g fill="#FFE484">
      <circle cx="58" cy="56" r="5"/><circle cx="116" cy="42" r="4"/><circle cx="198" cy="48" r="5.5"/>
      <circle cx="266" cy="68" r="4.5"/><circle cx="272" cy="156" r="4"/><circle cx="246" cy="254" r="5"/>
      <circle cx="68" cy="252" r="4.5"/>
    </g>
    <!-- Soft dashed diagonal line matching top stroke of 七 -->
    <line x1="48" y1="158" x2="272" y2="124" stroke="#FFE484" stroke-width="6" stroke-linecap="round" stroke-dasharray="10 10" opacity="0.65"/>
    <!-- Cozy Fist with thumb curved cleanly underneath into hook shape -->
    <path d="M68 122 Q68 92 104 92 L188 92 Q218 92 218 126 L218 184 Q218 210 190 210 L146 210 Q146 238 184 238 L244 238 Q262 238 262 222 Q262 206 244 206 L214 206" fill="url(#skinTone)" stroke="#2B231D" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M114 92 L114 152 M148 92 L148 156 M182 92 L182 152" stroke="#2B231D" stroke-width="2.8" stroke-linecap="round"/>
    <!-- Glowing hook highlight -->
    <path d="M144 198 Q144 236 186 236 L246 236" fill="none" stroke="#F2B84B" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #19 九 (Reaching Indigo-Sleeved Arm Catching a Golden Pearl) =====
  '九': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="112" cy="222" r="95" fill="url(#haloGold)"/>
    <!-- Cozy lacquered wooden basket at bottom-left -->
    <path d="M44 218 L184 218 L168 290 Q114 300 60 290 Z" fill="#8C5230" stroke="#2B231D" stroke-width="3.2" stroke-linejoin="round"/>
    <ellipse cx="114" cy="218" rx="70" ry="16" fill="#4A2A15" stroke="#2B231D" stroke-width="3"/>
    <!-- Luminous Golden Pearl resting deep inside -->
    <circle cx="104" cy="214" r="22" fill="url(#goldCoin)" stroke="#7D4C0A" stroke-width="2.8"/>
    <circle cx="96" cy="206" r="6" fill="#FFFDF5" opacity="0.85"/>
    <!-- Curved reaching arm in indigo haori sleeve forming graceful 九 curve -->
    <path d="M276 52 L192 52 Q164 52 164 82 L164 164 Q164 196 132 198 L108 200 Q92 200 94 216 Q96 230 116 228 L158 224 Q202 220 204 170 L204 94 L276 94 Z" fill="url(#skinTone)" stroke="#2B231D" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M214 44 L296 44 L296 104 L214 104 Z" fill="#1F365C" stroke="#2B231D" stroke-width="3.2"/>
    <line x1="226" y1="44" x2="226" y2="104" stroke="#E5A93C" stroke-width="5"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #20 十 (Bundle of Ten Sunlit Bamboo Sticks Bound by Red Cord) =====
  '十': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="160" r="126" fill="url(#haloGold)"/>
    <!-- Ten neatly bundled sunlit vertical bamboo stalks -->
    <g stroke="#2B231D" stroke-width="2.8">
      <rect x="92" y="42" width="22" height="236" rx="9" fill="url(#bambooGrad)"/>
      <rect x="114" y="34" width="22" height="252" rx="9" fill="url(#bambooGrad)"/>
      <rect x="136" y="28" width="24" height="264" rx="9" fill="url(#bambooGrad)"/>
      <rect x="160" y="28" width="24" height="264" rx="9" fill="url(#bambooGrad)"/>
      <rect x="184" y="34" width="22" height="252" rx="9" fill="url(#bambooGrad)"/>
      <rect x="206" y="42" width="22" height="236" rx="9" fill="url(#bambooGrad)"/>
    </g>
    <!-- Bamboo nodes -->
    <g stroke="#3A592A" stroke-width="2.4" stroke-linecap="round">
      <line x1="94" y1="104" x2="226" y2="104"/><line x1="94" y1="218" x2="226" y2="218"/>
    </g>
    <!-- Bold Vermilion Ceremonial Cord tying the bundle across the center -->
    <path d="M44 152 Q160 176 276 152" fill="none" stroke="#2B231D" stroke-width="22" stroke-linecap="round"/>
    <path d="M44 152 Q160 176 276 152" fill="none" stroke="url(#vermilionGrad)" stroke-width="15" stroke-linecap="round"/>
    <!-- Center ceremonial knot -->
    <circle cx="160" cy="164" r="16" fill="#D93829" stroke="#2B231D" stroke-width="3"/>
    <path d="M150 176 L138 208 M170 176 L184 208" stroke="#D93829" stroke-width="7" stroke-linecap="round"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #21 百 (Ancient Thumb Counting Emblem + Golden Sunburst) =====
  '百': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="166" r="126" fill="url(#haloGold)"/>
    <!-- Golden radiating burst lines -->
    <g stroke="#E5A93C" stroke-width="3" stroke-linecap="round" opacity="0.65">
      <line x1="160" y1="22" x2="160" y2="44"/><line x1="78" y1="48" x2="94" y2="66"/>
      <line x1="242" y1="48" x2="226" y2="66"/><line x1="40" y1="130" x2="64" y2="136"/>
      <line x1="280" y1="130" x2="256" y2="136"/>
    </g>
    <!-- Crisp Indigo Top Bar (一) above the thumb -->
    <rect x="64" y="54" width="192" height="18" rx="9" fill="#1F365C" stroke="#2B231D" stroke-width="3"/>
    <!-- Upright Illustrated Thumb with Clean White Nail (白) -->
    <path d="M104 286 L104 146 Q104 94 160 94 Q216 94 216 146 L216 286 Z" fill="url(#skinTone)" stroke="#2B231D" stroke-width="3.6" stroke-linejoin="round"/>
    <rect x="124" y="114" width="72" height="62" rx="22" fill="#FFFDF8" stroke="#2B231D" stroke-width="3"/>
    <line x1="132" y1="208" x2="188" y2="208" stroke="#8C5230" stroke-width="3" stroke-linecap="round"/>
    <line x1="140" y1="224" x2="180" y2="224" stroke="#8C5230" stroke-width="2.4" stroke-linecap="round"/>
    <!-- Tiny sparkling fireflies -->
    <circle cx="62" cy="212" r="4" fill="#F2B84B"/><circle cx="262" cy="198" r="4.5" fill="#F2B84B"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #22 千 (United Formation of Many Festive Figures/Soldiers Banded Together) =====
  '千': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="152" r="126" fill="url(#haloPeach)"/>
    <!-- Sweeping brushstroke slant at top like first stroke of 千 -->
    <path d="M236 52 Q164 72 86 80" fill="none" stroke="#1F365C" stroke-width="10" stroke-linecap="round" opacity="0.35"/>
    <!-- Row of united miniature festive Japanese figures standing shoulder-to-shoulder -->
    <g stroke="#2B231D" stroke-width="2.8" stroke-linecap="round">
      ${[76, 118, 160, 202, 244]
        .map(
          (x, i) => `
        <circle cx="${x}" cy="${104 + (i % 2) * 4}" r="15" fill="url(#skinTone)"/>
        <path d="M${x - 16} 124 L${x + 16} 124 L${x + 18} 212 L${x - 18} 212 Z" fill="${i % 2 === 0 ? '#1F365C' : '#2E7D5B'}"/>
        <line x1="${x - 7}" y1="212" x2="${x - 10}" y2="262"/>
        <line x1="${x + 7}" y1="212" x2="${x + 10}" y2="262"/>
      `
        )
        .join('')}
    </g>
    <!-- Wide Vermilion Sash Uniting Them All (forming cross of 千) -->
    <ellipse cx="160" cy="168" rx="124" ry="26" fill="none" stroke="#2B231D" stroke-width="15"/>
    <ellipse cx="160" cy="168" rx="124" ry="26" fill="none" stroke="url(#vermilionGrad)" stroke-width="9"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #23 万 (Lush Floating Waterweeds & Lotus Leaves on Shimmering Pond) =====
  '万': `
    <rect width="320" height="320" fill="url(#waterGrad)"/>
    <circle cx="160" cy="90" r="120" fill="url(#haloGold)" opacity="0.32"/>
    <!-- Gentle shimmering water ripples -->
    <g fill="none" stroke="#E0F7FA" stroke-width="3.2" stroke-linecap="round" opacity="0.7">
      <path d="M24 58 Q66 44 108 58 T192 58 T296 58"/>
      <path d="M40 162 Q84 150 128 162 T216 162 T284 162"/>
      <path d="M26 266 Q72 254 118 266 T214 266 T298 266"/>
    </g>
    <!-- Abundant emerald waterweeds & floating pond leaves -->
    ${[
      [88, 112, 1.0],
      [212, 118, 1.05],
      [154, 186, 1.15],
      [82, 232, 0.9],
      [234, 228, 0.95],
    ]
      .map(
        ([x, y, s]) => `
      <g transform="translate(${x},${y}) scale(${s})" stroke="#1E4A30" stroke-width="2.4">
        <ellipse cx="-18" cy="-4" rx="20" ry="10" fill="#6BB876" transform="rotate(-24 -18 -4)"/>
        <ellipse cx="18" cy="-4" rx="20" ry="10" fill="#529E60" transform="rotate(24 18 -4)"/>
        <ellipse cx="0" cy="16" rx="11" ry="18" fill="#7CC984"/>
        <circle cx="0" cy="-2" r="6" fill="#F9C5D1" stroke="#B84A5E" stroke-width="1.8"/>
      </g>
    `
      )
      .join('')}
    ${PAPER_OVERLAY}
  `,

  // ===== #24 円 (Gleaming Golden Yen Coin & Round Ceramic Vessel in Wooden Frame) =====
  '円': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="158" r="128" fill="url(#haloGold)"/>
    <!-- Crisp Edo wooden market box framing the round vessel/coin (echoing 円 outer walls) -->
    <path d="M52 276 L52 60 L268 60 L268 276" fill="#FFF9EC" stroke="#6E4427" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M52 276 L52 60 L268 60 L268 276" fill="none" stroke="#2B231D" stroke-width="3" stroke-linejoin="round"/>
    <!-- Gleaming Golden Yen Coin Centerpiece -->
    <circle cx="160" cy="166" r="76" fill="url(#goldCoin)" stroke="#7D4C0A" stroke-width="4"/>
    <circle cx="160" cy="166" r="62" fill="none" stroke="#FFF4C2" stroke-width="2.6" stroke-dasharray="6 5"/>
    <!-- Embossed Yen Emblem -->
    <path d="M130 132 L160 164 L190 132 M160 164 L160 212 M132 174 L188 174 M132 192 L188 192" stroke="#7D4C0A" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Golden sparkles -->
    <circle cx="88" cy="100" r="4.5" fill="#F2B84B"/><circle cx="234" cy="96" r="5" fill="#F2B84B"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #25 年 (Golden Autumn Rice Harvest — Person Carrying Heavy Rice Sheaves) =====
  '年': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="220" cy="92" r="118" fill="url(#haloGold)"/>
    <!-- Golden sunset sky & autumn fields -->
    <circle cx="238" cy="76" r="32" fill="#FFD166" opacity="0.85"/>
    <path d="M0 248 Q90 228 180 244 T320 240 L320 320 L0 320 Z" fill="#D9A74A" opacity="0.75"/>
    <path d="M0 272 Q120 256 220 274 T320 268 L320 320 L0 320 Z" fill="#B57B28" opacity="0.85"/>
    <!-- Charming straw-hatted Ghibli farmer on left -->
    <path d="M62 114 Q108 74 154 114 Z" fill="#E8C27A" stroke="#2B231D" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="108" cy="128" r="17" fill="url(#skinTone)" stroke="#2B231D" stroke-width="3"/>
    <path d="M88 150 L128 150 L138 228 L78 228 Z" fill="#1F365C" stroke="#2B231D" stroke-width="3" stroke-linejoin="round"/>
    <path d="M96 228 L90 274 M120 228 L128 274" stroke="#2B231D" stroke-width="6" stroke-linecap="round"/>
    <!-- Heavy Golden Rice Sheaves on right (one full year of harvest!) -->
    <g stroke="#2B231D" stroke-width="3" stroke-linecap="round">
      <path d="M196 274 L196 106 Q196 76 164 84" fill="none" stroke="#C68219" stroke-width="8"/>
      <path d="M214 274 L214 112 Q214 84 248 92" fill="none" stroke="#E5A93C" stroke-width="8"/>
      <path d="M204 148 Q242 138 254 166" fill="none" stroke="#D99B26" stroke-width="7"/>
      <path d="M202 184 Q166 174 156 202" fill="none" stroke="#D99B26" stroke-width="7"/>
      <ellipse cx="164" cy="92" rx="12" ry="6" fill="#F6C84C" transform="rotate(-24 164 92)"/>
      <ellipse cx="246" cy="100" rx="12" ry="6" fill="#F6C84C" transform="rotate(24 246 100)"/>
      <ellipse cx="252" cy="172" rx="11" ry="6" fill="#F6C84C" transform="rotate(30 252 172)"/>
    </g>
    ${PAPER_OVERLAY}
  `,

  // ===== #26 上 (Vermilion Direction Arrow Rising Above Misty Cloud Horizon) =====
  '上': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="116" r="120" fill="url(#haloGold)"/>
    <!-- Misty mountain silhouette rising behind -->
    <path d="M0 246 L74 162 L134 210 L196 138 L266 206 L320 174 L320 320 L0 320 Z" fill="#C7D9C9" opacity="0.65"/>
    <!-- Crisp Horizontal Base Horizon Line -->
    <rect x="34" y="236" width="252" height="18" rx="9" fill="#1F365C" stroke="#2B231D" stroke-width="3.2"/>
    <!-- Bold Vermilion Upward Signpost/Arrow Rising Above the Line -->
    <path d="M160 54 L224 128 L182 128 L182 232 L138 232 L138 128 L96 128 Z" fill="url(#vermilionGrad)" stroke="#2B231D" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- Side branch crossbar echoing 上 -->
    <rect x="182" y="154" width="60" height="18" rx="8" fill="url(#goldCoin)" stroke="#2B231D" stroke-width="3"/>
    <!-- Fluffy sunrise clouds -->
    <path d="M36 96 Q54 78 76 88 Q92 80 104 96 L36 96 Z" fill="#FFFDF8" opacity="0.9"/>
    <path d="M222 86 Q240 68 264 78 Q282 72 292 88 L222 86 Z" fill="#FFFDF8" opacity="0.9"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #27 下 (Indigo Direction Arrow Pointing Below Wooden Bridge Beam) =====
  '下': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="196" r="120" fill="url(#waterGrad)" opacity="0.22"/>
    <!-- Calm rippling stream below -->
    <path d="M0 256 Q80 244 160 256 T320 256 L320 320 L0 320 Z" fill="#8FD1E0" opacity="0.55"/>
    <!-- Crisp Top Wooden Beam Line -->
    <rect x="34" y="64" width="252" height="20" rx="9" fill="#6E4427" stroke="#2B231D" stroke-width="3.2"/>
    <!-- Bold Indigo Downward Arrow Pointing Under the Beam -->
    <path d="M160 264 L222 190 L182 190 L182 84 L138 84 L138 190 L98 190 Z" fill="#2A6F97" stroke="#2B231D" stroke-width="3.6" stroke-linejoin="round"/>
    <!-- Slanted side lantern/accent echoing 下 -->
    <path d="M182 128 L234 156" stroke="#D93829" stroke-width="14" stroke-linecap="round"/>
    <path d="M182 128 L234 156" stroke="#2B231D" stroke-width="3" stroke-linecap="round"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #28 中 (Japanese Kyudo Archery Target Pierced Dead-Center) =====
  '中': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="160" r="128" fill="url(#haloPeach)"/>
    <!-- Traditional Japanese Kyudo Circular Target viewed slightly angled -->
    <ellipse cx="160" cy="166" rx="108" ry="52" fill="#FFFDF8" stroke="#2B231D" stroke-width="4"/>
    <ellipse cx="160" cy="166" rx="80" ry="37" fill="#D93829" stroke="#2B231D" stroke-width="3"/>
    <ellipse cx="160" cy="166" rx="50" ry="23" fill="#FFFDF8" stroke="#2B231D" stroke-width="2.6"/>
    <ellipse cx="160" cy="166" rx="24" ry="11" fill="url(#goldCoin)" stroke="#2B231D" stroke-width="2.5"/>
    <!-- Tall Vertical Pole / Bamboo Arrow Piercing Straight Through the Exact Center -->
    <rect x="150" y="34" width="20" height="134" rx="8" fill="#1F365C" stroke="#2B231D" stroke-width="3.2"/>
    <rect x="150" y="176" width="20" height="106" rx="8" fill="#1F365C" stroke="#2B231D" stroke-width="3.2"/>
    <!-- Arrow feathers at top -->
    <path d="M150 42 L126 24 L132 62 L150 66 Z" fill="#D93829" stroke="#2B231D" stroke-width="2.4"/>
    <path d="M170 42 L194 24 L188 62 L170 66 Z" fill="#D93829" stroke="#2B231D" stroke-width="2.4"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #29 半 (Sweet Strawberry Daifuku Mochi Neatly Sliced Right in Half) =====
  '半': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="162" r="126" fill="url(#haloPeach)"/>
    <!-- Lacquered Wooden Tea Plate -->
    <ellipse cx="160" cy="236" rx="118" ry="34" fill="#6E4427" stroke="#2B231D" stroke-width="3.4"/>
    <ellipse cx="160" cy="232" rx="96" ry="24" fill="#8C5936"/>
    <!-- Left Half of Sweet Pink Mochi -->
    <path d="M148 112 A68 68 0 0 0 148 228 Z" fill="#F9C5D1" stroke="#2B231D" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M148 134 A40 40 0 0 0 148 206 Z" fill="#D93829"/>
    <!-- Right Half of Sweet Pink Mochi -->
    <path d="M172 112 A68 68 0 0 1 172 228 Z" fill="#F9C5D1" stroke="#2B231D" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M172 134 A40 40 0 0 1 172 206 Z" fill="#D93829"/>
    <!-- Clean Vertical Dividing Line + Sparkle Cut -->
    <line x1="160" y1="44" x2="160" y2="274" stroke="#1F365C" stroke-width="5" stroke-dasharray="10 8" stroke-linecap="round"/>
    <circle cx="116" cy="82" r="7" fill="#F2B84B"/><circle cx="204" cy="82" r="7" fill="#F2B84B"/>
    ${PAPER_OVERLAY}
  `,

  // ===== #30 分 (Gleaming Silver Blade Parting Two Emerald Bamboo Halves) =====
  '分': `
    <rect width="320" height="320" fill="url(#washiWarm)"/>
    <circle cx="160" cy="160" r="126" fill="url(#haloGold)"/>
    <!-- Two Bamboo Halves Parting Symmetrically Left and Right (echoing 八) -->
    <path d="M126 78 Q72 152 68 256 L104 256 Q106 168 144 96 Z" fill="url(#bambooGrad)" stroke="#2B231D" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M194 78 Q248 152 252 256 L216 256 Q214 168 176 96 Z" fill="url(#bambooGrad)" stroke="#2B231D" stroke-width="3.4" stroke-linejoin="round"/>
    <!-- Gleaming Silver Chef Knife / Blade Down the Center (echoing 刀) -->
    <path d="M142 54 L178 54 L174 226 L160 264 L146 226 Z" fill="#E2E8F0" stroke="#1F365C" stroke-width="3.6" stroke-linejoin="round"/>
    <path d="M160 54 L178 54 L174 226 L160 264 Z" fill="#CBD5E1"/>
    <!-- Wooden knife handle -->
    <rect x="148" y="24" width="24" height="34" rx="6" fill="#6E4427" stroke="#2B231D" stroke-width="3"/>
    <!-- Crisp motion sparkles -->
    <path d="M120 218 L104 230 M200 218 L216 230" stroke="#D93829" stroke-width="4" stroke-linecap="round"/>
    ${PAPER_OVERLAY}
  `,
};

// Lightweight fallback icons for the 9 kanjis that already have full Nano Banana .jpg paintings
const FALLBACK_9 = {
  '山': `<rect width="320" height="320" fill="url(#washiWarm)"/><circle cx="160" cy="140" r="120" fill="url(#haloGold)"/><path d="M26 256 L92 126 L132 192 L160 66 L200 192 L236 132 L294 256 Z" fill="#467E4E" stroke="#2B231D" stroke-width="4" stroke-linejoin="round"/>${PAPER_OVERLAY}`,
  '川': `<rect width="320" height="320" fill="url(#washiWarm)"/><path d="M90 40 C106 120, 68 200, 68 280 M160 46 C174 126, 146 196, 156 274 M230 40 C240 120, 224 200, 232 280" fill="none" stroke="#3D8BA8" stroke-width="24" stroke-linecap="round"/>${PAPER_OVERLAY}`,
  '田': `<rect width="320" height="320" fill="url(#washiWarm)"/><rect x="52" y="52" width="216" height="216" rx="16" fill="#9AC47A" stroke="#2B231D" stroke-width="6"/><line x1="160" y1="52" x2="160" y2="268" stroke="#2B231D" stroke-width="6"/><line x1="52" y1="160" x2="268" y2="160" stroke="#2B231D" stroke-width="6"/>${PAPER_OVERLAY}`,
  '日': `<rect width="320" height="320" fill="url(#washiWarm)"/><circle cx="160" cy="160" r="125" fill="url(#haloGold)"/><circle cx="160" cy="160" r="74" fill="url(#goldCoin)" stroke="#7D4C0A" stroke-width="4"/><circle cx="160" cy="160" r="12" fill="#7D4C0A"/>${PAPER_OVERLAY}`,
  '火': `<rect width="320" height="320" fill="url(#nightSky)"/><path d="M160 56 C198 116, 228 142, 218 204 C212 246, 188 264, 160 264 C132 264, 108 246, 102 204 C94 150, 126 116, 160 56 Z" fill="#E8533F" stroke="#2B231D" stroke-width="4"/>${PAPER_OVERLAY}`,
  '水': `<rect width="320" height="320" fill="url(#washiWarm)"/><path d="M160 40 L160 266 M72 142 Q108 142 126 172 Q96 212 62 232 M250 112 Q208 152 178 168 Q216 212 258 238" fill="none" stroke="#2B7A9B" stroke-width="18" stroke-linecap="round"/>${PAPER_OVERLAY}`,
  '金': `<rect width="320" height="320" fill="url(#washiWarm)"/><path d="M46 258 L142 62 Q160 42 178 62 L274 258 Z" fill="#8C7A6B" stroke="#2B231D" stroke-width="4"/><circle cx="136" cy="214" r="18" fill="url(#goldCoin)"/><circle cx="182" cy="218" r="16" fill="url(#goldCoin)"/><circle cx="162" cy="176" r="14" fill="url(#goldCoin)"/>${PAPER_OVERLAY}`,
  '土': `<rect width="320" height="320" fill="url(#washiWarm)"/><path d="M58 248 L58 194 Q58 166 94 166 L120 166 L120 104 Q120 68 160 68 Q200 68 200 104 L200 166 L226 166 Q262 166 262 194 L262 248 Z" fill="#C48B57" stroke="#2B231D" stroke-width="4"/>${PAPER_OVERLAY}`,
  '八': `<rect width="320" height="320" fill="url(#washiWarm)"/><path d="M126 72 Q106 190 54 258 M194 58 Q218 186 268 258" fill="none" stroke="#7E4A8C" stroke-width="24" stroke-linecap="round"/>${PAPER_OVERLAY}`,
};

export function getPictographSvg(char) {
  const inner = SCENES[char] || FALLBACK_9[char] || '';
  return `<svg viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice" class="picto-svg full-bleed-scene" aria-hidden="true">${WASHI_DEFS}${inner}</svg>`;
}
