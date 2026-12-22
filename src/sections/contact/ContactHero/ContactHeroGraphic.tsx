import { useId } from 'react';

/**
 * Original 3/4 axonometric architectural visualization depicting an emerging
 * contemporary entrance pavilion & colonnade threshold.
 * All 3D structural fills, outlines, columns, shadows, and bronze details
 * live inside `.ch-assembly` so scroll-driven motion preserves exact alignment.
 */
export function ContactHeroGraphic() {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${uid}-${name}`;

  return (
    <svg
      className="ch-graphic__svg"
      viewBox="0 0 720 520"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Three-quarter axonometric architectural drawing of a contemporary entrance pavilion featuring a stepped limestone plinth, colonnade columns, recessed charcoal threshold, and cantilevered roof canopy"
    >
      <defs>
        <linearGradient id={id('roofTop')} x1="150" y1="80" x2="590" y2="260" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F4EFE5" />
          <stop offset="60%" stopColor="#E5DCCB" />
          <stop offset="100%" stopColor="#D3C6B0" />
        </linearGradient>

        <linearGradient id={id('litStone')} x1="150" y1="150" x2="340" y2="390" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EBE3D4" />
          <stop offset="100%" stopColor="#D5C8B3" />
        </linearGradient>

        <linearGradient id={id('shadedStone')} x1="360" y1="170" x2="580" y2="360" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B8A992" />
          <stop offset="100%" stopColor="#94846E" />
        </linearGradient>

        <linearGradient id={id('plinthTop')} x1="110" y1="310" x2="620" y2="450" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6DEC9" />
          <stop offset="100%" stopColor="#C9BCA6" />
        </linearGradient>

        <linearGradient id={id('portalVoid')} x1="290" y1="210" x2="510" y2="380" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#23211E" />
          <stop offset="100%" stopColor="#141311" />
        </linearGradient>
      </defs>

      {/* ===================================================================
          FIXED REFERENCE DATUM (Axonometric grid, axes, registration marks)
         =================================================================== */}
      <g className="ch-datum" aria-hidden="true">
        <g stroke="#151515" strokeOpacity="0.1" strokeWidth="0.75">
          {/* X-axis parallels */}
          <line x1="70" y1="358" x2="420" y2="218" />
          <line x1="140" y1="388" x2="490" y2="248" />
          <line x1="210" y1="418" x2="560" y2="278" />
          <line x1="280" y1="448" x2="630" y2="308" />

          {/* Y-axis parallels */}
          <line x1="110" y1="318" x2="420" y2="458" />
          <line x1="205" y1="280" x2="515" y2="420" />
          <line x1="300" y1="242" x2="610" y2="382" />
          <line x1="395" y1="204" x2="705" y2="344" />
        </g>

        {/* Vertical projection axes */}
        <g stroke="#7C6547" strokeOpacity="0.28" strokeWidth="0.75" strokeDasharray="3 4">
          <line x1="156" y1="74" x2="156" y2="404" />
          <line x1="364" y1="48" x2="364" y2="476" />
          <line x1="596" y1="112" x2="596" y2="394" />
        </g>

        {/* Corner registration crosshairs */}
        <g stroke="#7C6547" strokeOpacity="0.45" strokeWidth="0.9">
          <path d="M46 58 H62 M54 50 V66" />
          <path d="M658 58 H674 M666 50 V66" />
          <path d="M46 462 H62 M54 454 V470" />
          <path d="M658 462 H674 M666 454 V470" />
        </g>

        {/* Secondary technical annotations (hidden on narrow mobile <= 480px) */}
        <g
          className="ch-datum__annotations"
          fill="#151515"
          fillOpacity="0.48"
          fontFamily="var(--font-body)"
          fontSize="9.5"
          letterSpacing="1.5"
        >
          <text x="58" y="346">EL +0.00</text>
          <text x="58" y="176">EL +3.80</text>
          <text x="562" y="96">THRESHOLD // 01</text>
        </g>
      </g>

      {/* ===================================================================
          COHERENT 3D ARCHITECTURAL ASSEMBLY (Moves as one unit on scroll)
         =================================================================== */}
      <g className="ch-assembly">
        {/* 1. GROUND & FOUNDATION PLINTH */}
        <g className="ch-plinth">
          {/* Main Plinth Top */}
          <polygon points="108,358 378,248 624,358 354,468" fill={`url(#${id('plinthTop')})`} />
          {/* Plinth Left-Front Riser */}
          <polygon points="108,358 354,468 354,486 108,376" fill="#C4B6A0" />
          {/* Plinth Right-Front Riser */}
          <polygon points="354,468 624,358 624,376 354,486" fill="#857763" />

          {/* Arrival Step Tread & Riser */}
          <polygon points="164,383 256,424 228,436 136,395" fill="#DFD5C3" />
          <polygon points="136,395 228,436 228,447 136,406" fill="#A99A84" />
          <polygon points="228,436 256,424 256,435 228,447" fill="#7D6F5C" />

          {/* Plinth Structural Outlines */}
          <g stroke="#151515" strokeOpacity="0.72" strokeWidth="1.05" strokeLinejoin="round">
            <polygon points="108,358 378,248 624,358 354,468" />
            <polyline points="108,358 108,376 354,486 624,376 624,358" />
            <line x1="354" y1="468" x2="354" y2="486" />
            <polyline points="164,383 136,395 228,436 256,424" />
            <polyline points="136,395 136,406 228,447 256,435 256,424" />
          </g>
        </g>

        {/* 2. PRIMARY VERTICAL STRUCTURAL ELEMENTS (Shear wall, portal, colonnade) */}
        <g className="ch-verticals">
          {/* Recessed Charcoal Entrance Portal */}
          <polygon points="274,312 368,354 368,214 274,172" fill="#1C1B19" />
          <polygon points="368,354 532,287 532,147 368,214" fill={`url(#${id('portalVoid')})`} />

          {/* Left Sculpted Limestone Flank Wall */}
          <polygon points="184,326 274,366 274,186 184,146" fill={`url(#${id('litStone')})`} />
          <polygon points="184,146 274,186 320,167 230,127" fill="#E3DAC9" />
          <polygon points="274,366 320,347 320,167 274,186" fill={`url(#${id('shadedStone')})`} />

          {/* Colonnade Vertical Columns supporting Cantilevered Canopy */}
          {/* Front-center column */}
          <polygon points="354,406 364,410 364,230 354,226" fill="#DDD3C1" />
          <polygon points="364,410 372,407 372,227 364,230" fill="#8C7D68" />
          {/* Right-front column */}
          <polygon points="502,346 512,350 512,170 502,166" fill="#D5C8B3" />
          <polygon points="512,350 520,347 520,167 512,170" fill="#7D6F5C" />

          {/* Vertical Structural Outlines */}
          <g stroke="#151515" strokeOpacity="0.78" strokeWidth="1.05" strokeLinejoin="round">
            <polyline points="184,146 184,326 274,366 320,347" />
            <line x1="274" y1="186" x2="274" y2="366" />
            <polyline points="354,226 354,406 364,410 372,407 372,227" />
            <polyline points="502,166 502,346 512,350 520,347 520,167" />
          </g>
        </g>

        {/* 3. CANTILEVERED ROOF & ARCHITECTURAL PLANES */}
        <g className="ch-roof">
          {/* Deep Shadowed Soffit Underside */}
          <polygon points="156,162 364,256 596,162 388,68" fill="#1E1C1A" />
          {/* Sunlit Top Roof Plane */}
          <polygon points="156,142 364,236 596,142 388,48" fill={`url(#${id('roofTop')})`} />
          {/* Left Roof Fascia (visible roof thickness) */}
          <polygon points="156,142 364,236 364,256 156,162" fill="#D7CBB7" />
          {/* Right Roof Fascia */}
          <polygon points="364,236 596,142 596,162 364,256" fill="#9A8B75" />

          {/* Roof Structural Outlines */}
          <g stroke="#151515" strokeOpacity="0.82" strokeWidth="1.15" strokeLinejoin="round">
            <polygon points="156,142 364,236 596,142 388,48" />
            <polyline points="156,142 156,162 364,256 596,162 596,142" />
            <line x1="364" y1="236" x2="364" y2="256" />
          </g>
        </g>

        {/* 4. MATERIAL DEPTH & CAST SHADOW DETAILING */}
        <g className="ch-depth">
          {/* Diagonal Cast Shadow on Plinth */}
          <polygon
            points="274,366 364,406 544,333 498,312 368,365"
            fill="#151515"
            fillOpacity="0.22"
          />

          {/* Subtle Limestone Coursing Lines on Flank Wall */}
          <g stroke="#6E604D" strokeOpacity="0.38" strokeWidth="0.7">
            <line x1="184" y1="196" x2="274" y2="236" />
            <line x1="184" y1="242" x2="274" y2="282" />
            <line x1="184" y1="288" x2="274" y2="328" />
          </g>

          {/* Portal Threshold Vertical Glazing Reflection */}
          <polygon points="402,216 438,201 438,318 402,333" fill="#F5F2EB" fillOpacity="0.06" />
        </g>

        {/* 5. RESTRAINED BRONZE STRUCTURAL DETAILING & ACCENTS */}
        <g className="ch-accents">
          {/* Bronze Portal Frame & Mullions */}
          <g stroke="#B49A78" strokeWidth="1.25" strokeOpacity="0.88">
            <line x1="396" y1="203" x2="396" y2="342" />
            <line x1="448" y1="181" x2="448" y2="321" />
            <line x1="494" y1="163" x2="494" y2="302" />
          </g>

          {/* Bronze Cantilever Edge Accent Line */}
          <line x1="156" y1="158" x2="364" y2="252" stroke="#B49A78" strokeWidth="1.4" strokeOpacity="0.75" />

          {/* Architectural Threshold Datum Pin */}
          <circle cx="364" cy="256" r="3.2" fill="#B49A78" />
        </g>
      </g>
    </svg>
  );
}
