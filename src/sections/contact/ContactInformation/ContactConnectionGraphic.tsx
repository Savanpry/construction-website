import { useId } from 'react';

/**
 * Original 3/4 axonometric architectural composition representing connection
 * through intersecting structural walls, a shared central courtyard void,
 * and a cantilevered horizontal connecting bridge plane.
 *
 * Reference nodes use explicit cx/cy coordinates without SVG group transforms
 * so GSAP opacity/radius animation never alters node positions.
 */
export function ContactConnectionGraphic() {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${uid}-${name}`;

  return (
    <svg
      className="ci-conn__svg"
      viewBox="0 0 720 520"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Three-quarter axonometric architectural study of two intersecting limestone volumes bridged by a cantilevered horizontal plane over a shared central courtyard void"
    >
      <defs>
        <linearGradient id={id('bridgeTop')} x1="150" y1="90" x2="570" y2="270" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5F0E6" />
          <stop offset="65%" stopColor="#E5DCCB" />
          <stop offset="100%" stopColor="#D3C6B0" />
        </linearGradient>

        <linearGradient id={id('litWall')} x1="130" y1="150" x2="340" y2="380" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EDE6D8" />
          <stop offset="100%" stopColor="#D7CBB6" />
        </linearGradient>

        <linearGradient id={id('shadedWall')} x1="360" y1="170" x2="590" y2="370" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B8A992" />
          <stop offset="100%" stopColor="#94846E" />
        </linearGradient>

        <linearGradient id={id('plinthSurface')} x1="100" y1="300" x2="620" y2="460" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4DBC8" />
          <stop offset="100%" stopColor="#C8BBA4" />
        </linearGradient>
      </defs>

      {/* 1. ARCHITECTURAL DATUM FIELD */}
      <g className="cc-datum" aria-hidden="true">
        <g stroke="#151515" strokeOpacity="0.1" strokeWidth="0.75">
          {/* Axonometric X-parallels */}
          <line x1="68" y1="364" x2="430" y2="218" />
          <line x1="146" y1="398" x2="508" y2="252" />
          <line x1="224" y1="432" x2="586" y2="286" />
          <line x1="302" y1="466" x2="664" y2="320" />

          {/* Axonometric Y-parallels */}
          <line x1="104" y1="316" x2="430" y2="460" />
          <line x1="202" y1="276" x2="528" y2="420" />
          <line x1="300" y1="236" x2="626" y2="380" />
          <line x1="398" y1="196" x2="700" y2="330" />
        </g>

        {/* Vertical axis guides */}
        <g stroke="#7C6547" strokeOpacity="0.28" strokeWidth="0.75" strokeDasharray="3 4">
          <line x1="168" y1="90" x2="168" y2="404" />
          <line x1="360" y1="54" x2="360" y2="480" />
          <line x1="564" y1="112" x2="564" y2="402" />
        </g>

        {/* Corner registration crosshairs */}
        <g stroke="#7C6547" strokeOpacity="0.48" strokeWidth="0.9">
          <path d="M44 54 H60 M52 46 V62" />
          <path d="M660 54 H676 M668 46 V62" />
          <path d="M44 466 H60 M52 458 V474" />
          <path d="M660 466 H676 M668 458 V474" />
        </g>
      </g>

      {/* 2. LAYERED ARCHITECTURAL FOUNDATIONS */}
      <g className="cc-foundation">
        {/* Lower Courtyard Plinth */}
        <polygon points="96,356 368,246 624,358 352,468" fill={`url(#${id('plinthSurface')})`} />
        <polygon points="96,356 352,468 352,486 96,374" fill="#C4B6A0" />
        <polygon points="352,468 624,358 624,376 352,486" fill="#847662" />

        {/* Recessed Central Connection Court */}
        <polygon points="246,352 368,302 478,350 356,400" fill="#23211E" />
        <polygon points="246,352 368,302 368,310 256,356" fill="#7D6F5C" />
        <polygon points="368,302 478,350 468,354 368,310" fill="#A69781" />

        {/* Foundation Outlines */}
        <g stroke="#151515" strokeOpacity="0.76" strokeWidth="1.05" strokeLinejoin="round">
          <polygon points="96,356 368,246 624,358 352,468" />
          <polyline points="96,356 96,374 352,486 624,376 624,358" />
          <line x1="352" y1="468" x2="352" y2="486" />
          <polygon points="246,352 368,302 478,350 356,400" />
        </g>
      </g>

      {/* 3. INTERSECTING VERTICAL STRUCTURAL PLANES */}
      <g className="cc-verticals">
        {/* Left Structural Wing Wall (flanking the central void) */}
        <polygon points="168,334 246,368 246,192 168,158" fill={`url(#${id('litWall')})`} />
        <polygon points="168,158 246,192 316,164 238,130" fill="#E3DAC9" />
        <polygon points="246,368 316,340 316,164 246,192" fill={`url(#${id('shadedWall')})`} />

        {/* Right Intersecting Structural Volume (across the void) */}
        <polygon points="416,316 494,350 494,174 416,140" fill="#D5C8B3" />
        <polygon points="416,140 494,174 564,146 486,112" fill="#E6DEC9" />
        <polygon points="494,350 564,322 564,146 494,174" fill={`url(#${id('shadedWall')})`} />

        {/* Vertical Outlines */}
        <g stroke="#151515" strokeOpacity="0.8" strokeWidth="1.05" strokeLinejoin="round">
          <polyline points="168,158 168,334 246,368 316,340 316,164" />
          <polygon points="168,158 246,192 316,164 238,130" />
          <line x1="246" y1="192" x2="246" y2="368" />

          <polyline points="416,140 416,316 494,350 564,322 564,146" />
          <polygon points="416,140 494,174 564,146 486,112" />
          <line x1="494" y1="174" x2="494" y2="350" />
        </g>
      </g>

      {/* 4. CANTILEVERED HORIZONTAL CONNECTING BRIDGE PLANE */}
      <g className="cc-bridge">
        {/* Shadowed soffit spanning the central architectural void */}
        <polygon points="196,174 468,294 544,263 272,143" fill="#1D1B19" />
        {/* Sunlit top connecting plane */}
        <polygon points="196,156 468,276 544,245 272,125" fill={`url(#${id('bridgeTop')})`} />
        {/* Left-front fascia */}
        <polygon points="196,156 468,276 468,294 196,174" fill="#D4C7B2" />
        {/* Right-front fascia */}
        <polygon points="468,276 544,245 544,263 468,294" fill="#8C7E69" />

        {/* Bridge Outlines & Bronze Edge Accent */}
        <g stroke="#151515" strokeOpacity="0.82" strokeWidth="1.15" strokeLinejoin="round">
          <polygon points="196,156 468,276 544,245 272,125" />
          <polyline points="196,156 196,174 468,294 544,263 544,245" />
          <line x1="468" y1="276" x2="468" y2="294" />
        </g>
        <line x1="196" y1="171" x2="468" y2="291" stroke="#B49A78" strokeWidth="1.4" strokeOpacity="0.8" />
      </g>

      {/* 5. MATERIAL DEPTH & CAST SHADOWS */}
      <g className="cc-depth">
        {/* Cast shadow across plinth & central void */}
        <polygon
          points="246,368 356,416 534,344 494,350 416,316 316,340"
          fill="#151515"
          fillOpacity="0.18"
        />

        {/* Limestone coursing on left & right walls */}
        <g stroke="#6E604D" strokeOpacity="0.38" strokeWidth="0.7">
          <line x1="168" y1="212" x2="246" y2="246" />
          <line x1="168" y1="258" x2="246" y2="292" />
          <line x1="168" y1="304" x2="246" y2="338" />
          <line x1="494" y1="224" x2="564" y2="196" />
          <line x1="494" y1="270" x2="564" y2="242" />
        </g>
      </g>

      {/* 6. BRONZE REFERENCE NODES (Explicit cx/cy coordinates — zero group transforms) */}
      <g className="cc-nodes" aria-hidden="true">
        <circle className="cc-node-ring" cx="246" cy="368" r="9" stroke="#7C6547" strokeOpacity="0.55" strokeWidth="1" />
        <circle className="cc-node-dot" cx="246" cy="368" r="3.4" fill="#7C6547" />

        <circle className="cc-node-ring" cx="360" cy="350" r="11" stroke="#B49A78" strokeOpacity="0.75" strokeWidth="1.1" />
        <circle className="cc-node-dot" cx="360" cy="350" r="3.8" fill="#B49A78" />

        <circle className="cc-node-ring" cx="468" cy="276" r="9" stroke="#7C6547" strokeOpacity="0.6" strokeWidth="1" />
        <circle className="cc-node-dot" cx="468" cy="276" r="3.4" fill="#7C6547" />
      </g>

      {/* 7. TECHNICAL ANNOTATIONS */}
      <g
        className="cc-annotations"
        aria-hidden="true"
        fill="#151515"
        fillOpacity="0.5"
        fontFamily="var(--font-body)"
        fontSize="9.5"
        letterSpacing="1.5"
      >
        <text x="56" y="350">EL +0.00</text>
        <text x="56" y="152">AXON // 03</text>
        <text x="556" y="96">THRESHOLD VOID</text>
      </g>
    </svg>
  );
}
