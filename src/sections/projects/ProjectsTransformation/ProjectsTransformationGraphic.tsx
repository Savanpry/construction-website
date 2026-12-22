import { useId } from 'react';

export type TransformationGraphicVariant = 'interactive' | 'vision' | 'form' | 'reality';

interface ProjectsTransformationGraphicProps {
  variant?: TransformationGraphicVariant;
}

/**
 * Three-quarter axonometric architectural study of a contemporary Indian courtyard pavilion.
 * Layer paint order is strictly:
 *   1. pt-layer-datum   (perspective construction grid & elevation datums)
 *   2. pt-layer-form    (3-plane shaded spatial massing & deep overhangs)
 *   3. pt-layer-reality (honed sandstone, board-formed concrete, glazing, water court, cast shadows)
 *   4. pt-layer-vision  (primary visible silhouette + animated secondary drafting linework)
 */
export function ProjectsTransformationGraphic({
  variant = 'interactive',
}: ProjectsTransformationGraphicProps) {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${uid}-${name}`;

  const isVision = variant === 'vision';
  const isForm = variant === 'form';
  const isReality = variant === 'reality';

  const datumOpacity = isVision ? 0.85 : isForm ? 0.45 : isReality ? 0.16 : undefined;
  const formOpacity = isVision ? 0 : isForm ? 1 : isReality ? 1 : undefined;
  const realityOpacity = isVision ? 0 : isForm ? 0 : isReality ? 1 : undefined;
  const visionOpacity = isVision ? 1 : isForm ? 0.82 : isReality ? 0.24 : undefined;

  return (
    <svg
      className={`pt-svg pt-svg--${variant}`}
      viewBox="0 0 920 600"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Three-quarter architectural axonometric transformation of a contemporary Indian courtyard pavilion from conceptual drafting linework to spatial massing and realistic materiality"
    >
      <defs>
        {/* Warm limestone / concrete top roof surface */}
        <linearGradient id={id('roofTop')} x1="180" y1="90" x2="720" y2="290" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5F1E8" />
          <stop offset="55%" stopColor="#E6DEC9" />
          <stop offset="100%" stopColor="#D4C7B2" />
        </linearGradient>

        {/* Sunlit left-facing architectural plane */}
        <linearGradient id={id('litPlane')} x1="190" y1="140" x2="430" y2="390" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EDE6D8" />
          <stop offset="100%" stopColor="#D5C8B3" />
        </linearGradient>

        {/* Shaded right-facing honed sandstone plane */}
        <linearGradient id={id('shadedPlane')} x1="420" y1="180" x2="730" y2="360" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A99982" />
          <stop offset="100%" stopColor="#847560" />
        </linearGradient>

        {/* Deep soffit & overhang shadow */}
        <linearGradient id={id('soffitShadow')} x1="230" y1="190" x2="680" y2="320" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#26231F" />
          <stop offset="100%" stopColor="#171513" />
        </linearGradient>

        {/* Architectural glazing with subtle sky & courtyard reflection */}
        <linearGradient id={id('glassReflection')} x1="280" y1="220" x2="620" y2="380" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#353B3E" />
          <stop offset="42%" stopColor="#1E2224" />
          <stop offset="70%" stopColor="#2F3537" />
          <stop offset="100%" stopColor="#151718" />
        </linearGradient>

        {/* Reflecting water court surface */}
        <linearGradient id={id('waterCourt')} x1="430" y1="360" x2="680" y2="490" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#253133" />
          <stop offset="50%" stopColor="#1C2628" />
          <stop offset="100%" stopColor="#141C1E" />
        </linearGradient>

        {/* Sunlit stepped plinth top */}
        <linearGradient id={id('plinthTop')} x1="160" y1="340" x2="740" y2="470" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DFD5C4" />
          <stop offset="60%" stopColor="#CBBFA9" />
          <stop offset="100%" stopColor="#B5A68E" />
        </linearGradient>

        {/* Raking golden-neutral atmospheric light wash */}
        <radialGradient id={id('sunWash')} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(260 120) rotate(28) scale(560 360)">
          <stop offset="0%" stopColor="#F6E9D2" stopOpacity="0.24" />
          <stop offset="55%" stopColor="#D7B88E" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#151515" stopOpacity="0" />
        </radialGradient>

        {/* Soft ground ambient shadow */}
        <radialGradient id={id('groundAmbient')} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(470 465) rotate(-8) scale(340 125)">
          <stop offset="0%" stopColor="#080807" stopOpacity="0.72" />
          <stop offset="65%" stopColor="#0C0B0A" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#151515" stopOpacity="0" />
        </radialGradient>

        {/* Subtle architectural hatching pattern for Vision & Reality */}
        <pattern id={id('stoneHatch')} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(22)">
          <line x1="0" y1="0" x2="0" y2="12" stroke="#B49A78" strokeWidth="0.45" strokeOpacity="0.22" />
        </pattern>
      </defs>

      {/* ===================================================================
          LAYER 1: DATUM (Axonometric grid, elevation markers, registration)
         =================================================================== */}
      <g className="pt-layer-datum" style={datumOpacity !== undefined ? { opacity: datumOpacity } : undefined}>
        {/* Perspective ground grid lines receding along X (right-up) and Y (left-up) */}
        <g stroke="#B49A78" strokeOpacity="0.18" strokeWidth="0.75">
          <line x1="110" y1="395" x2="540" y2="236" />
          <line x1="170" y1="422" x2="600" y2="263" />
          <line x1="230" y1="449" x2="660" y2="290" />
          <line x1="290" y1="476" x2="720" y2="317" />
          <line x1="350" y1="503" x2="780" y2="344" />
          <line x1="410" y1="530" x2="840" y2="371" />

          <line x1="130" y1="370" x2="460" y2="520" />
          <line x1="216" y1="338" x2="546" y2="488" />
          <line x1="302" y1="306" x2="632" y2="456" />
          <line x1="388" y1="274" x2="718" y2="424" />
          <line x1="474" y1="242" x2="804" y2="392" />
        </g>

        {/* Vertical elevation datum axes */}
        <g stroke="#B49A78" strokeOpacity="0.28" strokeWidth="0.75" strokeDasharray="3 4">
          <line x1="196" y1="100" x2="196" y2="435" />
          <line x1="466" y1="75" x2="466" y2="525" />
          <line x1="744" y1="150" x2="744" y2="415" />
        </g>

        {/* Elevation & datum annotations */}
        <g fill="#B49A78" fillOpacity="0.52" fontFamily="var(--font-body)" fontSize="9.5" letterSpacing="1.4">
          <text x="86" y="388">EL +0.00</text>
          <text x="86" y="294">EL +3.60</text>
          <text x="86" y="182">EL +6.80</text>
          <text x="752" y="156">AXON // 30°</text>
        </g>

        {/* Corner registration crosshairs */}
        <g stroke="#B49A78" strokeOpacity="0.4" strokeWidth="0.85">
          <path d="M74 96 H90 M82 88 V104" />
          <path d="M830 96 H846 M838 88 V104" />
          <path d="M74 522 H90 M82 514 V530" />
          <path d="M830 522 H846 M838 514 V530" />
        </g>
      </g>

      {/* ===================================================================
          LAYER 2: FORM (Three-plane shaded architectural massing)
         =================================================================== */}
      <g className="pt-layer-form" style={formOpacity !== undefined ? { opacity: formOpacity } : undefined}>
        <ellipse cx="470" cy="465" rx="340" ry="118" fill={`url(#${id('groundAmbient')})`} />

        {/* Lower Courtyard Plinth */}
        <polygon points="150,398 466,280 764,415 448,533" fill={`url(#${id('plinthTop')})`} />
        <polygon points="150,398 448,533 448,553 150,418" fill="#C4B6A0" />
        <polygon points="448,533 764,415 764,435 448,553" fill="#7D705D" />

        {/* Stepped Entrance Terraces */}
        <polygon points="212,426 306,469 278,480 184,437" fill="#D9CEBC" />
        <polygon points="184,437 278,480 278,491 184,448" fill="#A69781" />
        <polygon points="278,480 306,469 306,480 278,491" fill="#786B58" />

        {/* Recessed Ground-Floor Pavilion Core */}
        <polygon points="264,344 434,421 434,316 264,239" fill="#232220" />
        <polygon points="434,421 638,345 638,240 434,316" fill="#191817" />

        {/* Exposed Concrete Shear Wall (Left Wing) */}
        <polygon points="196,356 264,387 264,225 196,194" fill={`url(#${id('litPlane')})`} />
        <polygon points="196,194 264,225 322,203 254,172" fill="#E3DACB" />
        <polygon points="264,387 318,367 318,205 264,225" fill="#8B7C68" />

        {/* Upper Cantilevered Pavilion Volume */}
        <polygon points="248,248 456,342 696,253 488,159" fill={`url(#${id('soffitShadow')})`} />
        <polygon points="248,248 456,342 456,252 248,158" fill={`url(#${id('litPlane')})`} />
        <polygon points="456,342 696,253 696,163 456,252" fill={`url(#${id('shadedPlane')})`} />

        {/* Floating Thin Roof Canopy Slab */}
        <polygon points="214,162 458,272 732,170 488,60" fill="#1C1A18" />
        <polygon points="214,146 458,256 732,154 488,44" fill={`url(#${id('roofTop')})`} />
        <polygon points="214,146 458,256 458,272 214,162" fill="#CFC2AE" />
        <polygon points="458,256 732,154 732,170 458,272" fill="#8C7D68" />

        {/* Slender Structural Columns supporting cantilever */}
        <polygon points="348,408 356,412 356,297 348,293" fill="#B5A792" />
        <polygon points="356,412 362,409 362,294 356,297" fill="#6F6352" />
        <polygon points="564,376 572,380 572,265 564,261" fill="#A2937D" />
        <polygon points="572,380 578,377 578,262 572,265" fill="#655949" />
      </g>

      {/* ===================================================================
          LAYER 3: REALITY (Materiality, glazing, water court, cast shadows)
         =================================================================== */}
      <g className="pt-layer-reality" style={realityOpacity !== undefined ? { opacity: realityOpacity } : undefined}>
        <polygon points="214,146 458,256 732,154 488,44" fill={`url(#${id('sunWash')})`} />

        {/* Reflecting Water Court recessed in foreground */}
        <polygon points="424,418 548,372 678,431 554,477" fill={`url(#${id('waterCourt')})`} />
        <polygon points="424,418 548,372 548,378 432,422" fill="#746958" />
        <polygon points="548,372 678,431 670,434 548,378" fill="#A89A84" />
        <g stroke="#B49A78" strokeOpacity="0.24" strokeWidth="0.8">
          <line x1="472" y1="428" x2="546" y2="400" />
          <line x1="494" y1="438" x2="588" y2="403" />
          <line x1="518" y1="450" x2="606" y2="417" />
        </g>

        {/* Crisp Diagonal Cast Shadow */}
        <polygon
          points="264,387 434,464 654,382 638,345 434,421"
          fill="#100F0E"
          fillOpacity="0.46"
        />

        {/* Ground-floor Glazing Reflections & Mullion Rhythm */}
        <polygon points="264,344 434,421 434,316 264,239" fill={`url(#${id('glassReflection')})`} />
        <polygon points="434,421 638,345 638,240 434,316" fill={`url(#${id('glassReflection')})`} />
        <polygon points="312,261 362,284 334,376 284,353" fill="#EAE2D3" fillOpacity="0.09" />
        <polygon points="488,296 544,275 516,390 460,411" fill="#EAE2D3" fillOpacity="0.07" />
        <g stroke="#8E795E" strokeWidth="1.1" strokeOpacity="0.7">
          <line x1="306" y1="258" x2="306" y2="363" />
          <line x1="348" y1="277" x2="348" y2="382" />
          <line x1="390" y1="296" x2="390" y2="401" />
          <line x1="484" y1="297" x2="484" y2="402" />
          <line x1="536" y1="278" x2="536" y2="383" />
          <line x1="588" y1="259" x2="588" y2="364" />
        </g>

        {/* Upper Pavilion Recessed Veranda & Vertical Louver Screen */}
        <polygon points="478,318 656,252 656,192 478,258" fill="#181715" />
        <g stroke="#B49A78" strokeWidth="1.35" strokeOpacity="0.65">
          <line x1="496" y1="251" x2="496" y2="311" />
          <line x1="514" y1="245" x2="514" y2="305" />
          <line x1="532" y1="238" x2="532" y2="298" />
          <line x1="550" y1="231" x2="550" y2="291" />
          <line x1="568" y1="225" x2="568" y2="285" />
          <line x1="586" y1="218" x2="586" y2="278" />
          <line x1="604" y1="211" x2="604" y2="271" />
          <line x1="622" y1="205" x2="622" y2="265" />
          <line x1="640" y1="198" x2="640" y2="258" />
        </g>

        {/* Honed Sandstone Block Coursing Lines */}
        <g stroke="#6C5F4E" strokeWidth="0.65" strokeOpacity="0.48">
          <line x1="196" y1="234" x2="264" y2="265" />
          <line x1="196" y1="274" x2="264" y2="305" />
          <line x1="196" y1="314" x2="264" y2="345" />
          <line x1="248" y1="188" x2="456" y2="282" />
          <line x1="248" y1="218" x2="456" y2="312" />
          <line x1="456" y1="282" x2="696" y2="193" />
          <line x1="456" y1="312" x2="696" y2="223" />
        </g>

        {/* Board-Formed Concrete Tie-Holes */}
        <g fill="#5F5445" fillOpacity="0.55">
          <circle cx="212" cy="222" r="1.4" />
          <circle cx="246" cy="237" r="1.4" />
          <circle cx="212" cy="262" r="1.4" />
          <circle cx="246" cy="277" r="1.4" />
          <circle cx="212" cy="302" r="1.4" />
          <circle cx="246" cy="317" r="1.4" />
        </g>

        {/* Sculpted Courtyard Tree & Planter */}
        <g>
          <polygon points="154,366 196,385 218,377 176,358" fill="#8C7E6A" />
          <path d="M182,366 C182,340 180,318 175,296" stroke="#53493C" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M179,324 C170,312 162,306 154,302" stroke="#53493C" strokeWidth="1.4" strokeLinecap="round" />
          <ellipse cx="164" cy="288" rx="34" ry="18" fill="#3D463A" fillOpacity="0.88" />
          <ellipse cx="186" cy="296" rx="28" ry="15" fill="#4A5445" fillOpacity="0.82" />
          <ellipse cx="152" cy="298" rx="24" ry="13" fill="#2F372D" fillOpacity="0.78" />
        </g>
      </g>

      {/* ===================================================================
          LAYER 4: VISION (Primary silhouette always visible at 0% + secondary animated drafting)
         =================================================================== */}
      <g
        className="pt-layer-vision"
        style={visionOpacity !== undefined ? { opacity: visionOpacity } : undefined}
      >
        {/* Primary Architectural Silhouette & Main Structural Volumes (immediately visible at 0%) */}
        <g
          className="pt-vision-primary"
          stroke="#B49A78"
          strokeWidth="1.4"
          strokeOpacity="0.92"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Roof Canopy Silhouette */}
          <polygon points="214,146 458,256 732,154 488,44" />
          <polyline points="214,146 214,162 458,272 732,170 732,154" />
          <line x1="458" y1="256" x2="458" y2="272" />

          {/* Upper Cantilevered Pavilion Outline */}
          <polyline points="248,162 248,248 456,342 696,253 696,184" />
          <line x1="456" y1="272" x2="456" y2="342" />

          {/* Left Shear Wall & Plinth Base Silhouette */}
          <polyline points="196,194 196,356 264,387 264,256" />
          <polyline points="196,194 248,218" />
          <polyline points="150,398 448,533 764,415" />
          <polyline points="150,398 150,418 448,553 764,435 764,415" />
          <line x1="448" y1="533" x2="448" y2="553" />
        </g>

        {/* Secondary Structural & Technical Drafting Details (animated via [data-draw="true"] during 0 -> 28%) */}
        <g
          className="pt-vision-drafting"
          stroke="#B49A78"
          strokeOpacity="0.72"
          strokeWidth="0.95"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Ground-floor pavilion core & structural columns */}
          <polyline data-draw="true" points="264,344 434,421 638,345 638,274" />
          <line data-draw="true" x1="434" y1="332" x2="434" y2="421" />
          <line data-draw="true" x1="352" y1="295" x2="352" y2="410" />
          <line data-draw="true" x1="568" y1="263" x2="568" y2="378" />
          <line data-draw="true" x1="150" y1="398" x2="196" y2="381" />
          <line data-draw="true" x1="638" y1="358" x2="764" y2="415" />

          {/* Reflecting water court, stepped entrance & upper veranda framing */}
          <polygon data-draw="true" points="424,418 548,372 678,431 554,477" />
          <polyline data-draw="true" points="212,426 184,437 278,480 306,469" />
          <polyline data-draw="true" points="478,258 478,318 656,252 656,192" />
        </g>

        {/* Technical Hatching & Extension Lines (fade in smoothly during 0 -> 25%) */}
        <g className="pt-vision-details" style={isVision ? { opacity: 1 } : undefined}>
          <polygon points="456,342 696,253 696,163 456,252" fill={`url(#${id('stoneHatch')})`} />
          <g stroke="#B49A78" strokeOpacity="0.38" strokeWidth="0.7" strokeDasharray="4 4">
            <line x1="214" y1="146" x2="176" y2="129" />
            <line x1="488" y1="44" x2="520" y2="32" />
            <line x1="732" y1="154" x2="770" y2="139" />
            <line x1="448" y1="553" x2="448" y2="574" />
          </g>
        </g>
      </g>
    </svg>
  );
}
