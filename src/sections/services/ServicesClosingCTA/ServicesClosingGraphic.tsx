import { useId, type RefObject } from 'react';

interface ServicesClosingGraphicProps {
  svgRef: RefObject<SVGSVGElement | null>;
}

/**
 * Refined architectural signature graphic (viewBox 0 0 360 248, ~1.45:1):
 * An abstract cantilevered pavilion defined by a raised plinth, structural piers,
 * recessed plane divisions, a projecting roof canopy, and a measured datum grid.
 * Primary structural geometry spans X: 40..320 (280 units) and Y: 28..228 (200 units).
 */
export function ServicesClosingGraphic({ svgRef }: ServicesClosingGraphicProps) {
  const uid = useId().replace(/:/g, '');
  const datumClipId = `closing-datum-clip-${uid}`;

  return (
    <svg
      ref={svgRef}
      className="services-closing-cta__svg"
      viewBox="0 0 360 248"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={datumClipId}>
          <rect
            className="closing-datum-clip-rect"
            x="0"
            y="0"
            width="360"
            height="248"
          />
        </clipPath>
      </defs>

      {/* 1. Architectural Datum & Reference Lines (Preserves strokeDasharray="3 5") */}
      <g
        className="closing-datum-group"
        clipPath={`url(#${datumClipId})`}
        stroke="rgba(245, 242, 235, 0.16)"
        strokeWidth="0.75"
        strokeDasharray="3 5"
      >
        <line x1="18" y1="176" x2="342" y2="176" />
        <line x1="184" y1="12" x2="184" y2="238" />
        <line x1="28" y1="162" x2="226" y2="48" />
        <line x1="138" y1="232" x2="334" y2="119" />
      </g>

      {/* 2. Primary Structural Edges — Plinth & Pavilion Frame */}
      <g className="closing-primary-group" stroke="#F5F2EB" strokeWidth="1.45">
        {/* Ground Plinth Perimeter (asymmetric 30-deg axonometric footprint) */}
        <polygon
          className="closing-primary-stroke"
          points="184,116 308,188 184,228 60,156"
        />
        {/* Vertical Structural Piers */}
        <line className="closing-primary-stroke" x1="60" y1="156" x2="60" y2="76" />
        <line className="closing-primary-stroke" x1="184" y1="228" x2="184" y2="148" />
        <line className="closing-primary-stroke" x1="308" y1="188" x2="308" y2="108" />
        <line className="closing-primary-stroke" x1="184" y1="116" x2="184" y2="46" />
      </g>

      {/* 3. Secondary Architectural Plane Divisions */}
      <g
        className="closing-secondary-group"
        stroke="rgba(245, 242, 235, 0.52)"
        strokeWidth="1"
      >
        {/* Recessed Courtyard / Wall Planes */}
        <line className="closing-secondary-stroke" x1="102" y1="100" x2="102" y2="180" />
        <line className="closing-secondary-stroke" x1="142" y1="124" x2="142" y2="204" />
        <line className="closing-secondary-stroke" x1="226" y1="135" x2="226" y2="215" />
        <line className="closing-secondary-stroke" x1="268" y1="121" x2="268" y2="201" />
        {/* Mid-Height Horizontal Datum Band */}
        <polyline
          className="closing-secondary-stroke"
          points="60,122 184,194 308,154"
        />
      </g>

      {/* 4. Bronze Projecting Roof Canopy & Structural Accents */}
      <g className="closing-accent-group">
        {/* Cantilevered Roof Canopy Plane (X: 40..320, Y: 28..148) */}
        <polygon
          className="closing-accent-stroke"
          points="184,28 320,106 184,148 40,65"
          stroke="#B49A78"
          strokeWidth="1.6"
        />
        {/* Canopy Thickness Fascia Edge */}
        <polyline
          className="closing-accent-stroke"
          points="40,65 40,75 184,158 320,116 320,106"
          stroke="#B49A78"
          strokeWidth="1.4"
        />
        {/* Plinth Step Return */}
        <polyline
          className="closing-accent-stroke"
          points="184,228 184,236 308,196 308,188"
          stroke="#B49A78"
          strokeWidth="1.25"
        />
      </g>

      {/* 5. Minimal Architectural Registration Nodes */}
      <g fill="#151515" stroke="#B49A78" strokeWidth="1.4">
        <circle className="closing-node" cx="40" cy="65" r="3.25" />
        <circle className="closing-node" cx="184" cy="28" r="3.25" />
        <circle className="closing-node" cx="320" cy="106" r="3.25" />
        <circle className="closing-node" cx="184" cy="148" r="3.25" />
      </g>
    </svg>
  );
}
