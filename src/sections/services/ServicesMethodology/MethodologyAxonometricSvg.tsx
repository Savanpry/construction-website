import { useId, type RefObject } from 'react';

interface MethodologyAxonometricSvgProps {
  svgRef: RefObject<SVGSVGElement | null>;
}

/**
 * Original 30-degree isometric architectural construction sequence.
 * Refined viewBox (36 24 568 426, 4:3) increases apparent architectural scale by ~12.7%
 * while preserving projection geometry and generous perimeter clearance.
 * ClipPaths preserve native dashed stroke-dasharray attributes during GSAP reveals.
 */
export function MethodologyAxonometricSvg({
  svgRef,
}: MethodologyAxonometricSvgProps) {
  const uid = useId().replace(/:/g, '');
  const guideClipId = `meth-guide-clip-${uid}`;
  const boundaryClipId = `meth-boundary-clip-${uid}`;

  return (
    <svg
      ref={svgRef}
      className="services-methodology__svg"
      viewBox="36 24 568 426"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={guideClipId}>
          <rect
            className="meth-guide-clip-rect"
            x="36"
            y="24"
            width="568"
            height="426"
          />
        </clipPath>
        <clipPath id={boundaryClipId}>
          <rect
            className="meth-boundary-clip-rect"
            x="36"
            y="24"
            width="568"
            height="426"
          />
        </clipPath>
      </defs>

      {/* Layer 00: Architectural Guides — Preserves native strokeDasharray="3 5" */}
      <g
        className="meth-layer meth-layer-0"
        clipPath={`url(#${guideClipId})`}
        stroke="rgba(245, 242, 235, 0.14)"
        strokeWidth="0.75"
        strokeDasharray="3 5"
      >
        <line x1="121" y1="275" x2="364" y2="415" />
        <line x1="173" y1="245" x2="416" y2="385" />
        <line x1="225" y1="215" x2="468" y2="355" />
        <line x1="277" y1="185" x2="520" y2="325" />
        <line x1="121" y1="325" x2="364" y2="185" />
        <line x1="173" y1="355" x2="416" y2="215" />
        <line x1="225" y1="385" x2="468" y2="245" />
        <line x1="277" y1="415" x2="520" y2="275" />
        <line x1="320" y1="48" x2="320" y2="442" />
      </g>

      {/* Layer 01: Discovery — Site Boundary (preserves "6 4"), Building Footprint & Axes */}
      <g className="meth-layer meth-layer-1">
        <g clipPath={`url(#${boundaryClipId})`}>
          <polygon
            points="320,210 502,315 320,420 138,315"
            stroke="rgba(245, 242, 235, 0.36)"
            strokeWidth="1"
            strokeDasharray="6 4"
          />
        </g>
        <polygon
          className="meth-stroke-1 meth-accent-stroke"
          points="320,235 459,315 320,395 181,315"
          stroke="#B49A78"
          strokeWidth="1.25"
        />
        <line
          className="meth-stroke-1 meth-accent-stroke"
          x1="216"
          y1="255"
          x2="424"
          y2="375"
          stroke="rgba(180, 154, 120, 0.55)"
          strokeWidth="1"
        />
        <line
          className="meth-stroke-1 meth-accent-stroke"
          x1="216"
          y1="375"
          x2="424"
          y2="255"
          stroke="rgba(180, 154, 120, 0.55)"
          strokeWidth="1"
        />
      </g>

      {/* Layer 02: Foundation — Raised Plinth & Stepped Column Footing Pads */}
      <g className="meth-layer meth-layer-2" stroke="#F5F2EB" strokeWidth="1.2">
        <polygon
          className="meth-stroke-2 meth-fill-2"
          points="320,217 459,297 320,377 181,297"
          fill="rgba(245, 242, 235, 0.04)"
        />
        <polyline
          className="meth-stroke-2"
          points="181,297 181,315 320,395 459,315 459,297"
        />
        <line className="meth-stroke-2" x1="320" y1="377" x2="320" y2="395" />
        <polygon
          className="meth-stroke-2 meth-accent-stroke"
          points="320,231 336,240 320,249 304,240"
          stroke="#B49A78"
        />
        <polygon
          className="meth-stroke-2 meth-accent-stroke"
          points="203,298 219,307 203,316 187,307"
          stroke="#B49A78"
        />
        <polygon
          className="meth-stroke-2 meth-accent-stroke"
          points="437,298 453,307 437,316 421,307"
          stroke="#B49A78"
        />
        <polygon
          className="meth-stroke-2 meth-accent-stroke"
          points="320,365 336,374 320,383 304,374"
          stroke="#B49A78"
        />
      </g>

      {/* Layer 03: Structure — Vertical Columns, Beams & Mid-Level Floor Slab */}
      <g className="meth-layer meth-layer-3" stroke="#F5F2EB" strokeWidth="1.45">
        <line className="meth-stroke-3" x1="320" y1="235" x2="320" y2="87" />
        <line className="meth-stroke-3" x1="259" y1="270" x2="259" y2="122" />
        <line className="meth-stroke-3" x1="381" y1="270" x2="381" y2="122" />
        <line className="meth-stroke-3" x1="199" y1="305" x2="199" y2="157" />
        <line className="meth-stroke-3" x1="441" y1="305" x2="441" y2="157" />
        <line className="meth-stroke-3" x1="320" y1="375" x2="320" y2="227" />
        <line className="meth-stroke-3" x1="259" y1="340" x2="259" y2="192" />
        <line className="meth-stroke-3" x1="381" y1="340" x2="381" y2="192" />
        <polygon
          className="meth-stroke-3 meth-fill-3"
          points="320,161 441,231 320,301 199,231"
          fill="rgba(245, 242, 235, 0.05)"
        />
        <polyline
          className="meth-stroke-3"
          points="199,231 199,241 320,311 441,241 441,231"
        />
        <polygon
          className="meth-stroke-3"
          points="320,87 441,157 320,227 199,157"
        />
      </g>

      {/* Layer 04: Envelope & Finishing — Facade Mullions, Courtyard Core & Material Interfaces */}
      <g className="meth-layer meth-layer-4">
        <polygon
          className="meth-stroke-4 meth-accent-stroke"
          points="320,188 355,208 320,228 285,208"
          stroke="#B49A78"
          strokeWidth="1.2"
        />
        <line
          className="meth-stroke-4 meth-accent-stroke"
          x1="285"
          y1="208"
          x2="285"
          y2="278"
          stroke="#B49A78"
          strokeWidth="1.1"
        />
        <line
          className="meth-stroke-4 meth-accent-stroke"
          x1="355"
          y1="208"
          x2="355"
          y2="278"
          stroke="#B49A78"
          strokeWidth="1.1"
        />
        <g stroke="rgba(245, 242, 235, 0.68)" strokeWidth="1">
          <line className="meth-stroke-4" x1="229" y1="175" x2="229" y2="322" />
          <line className="meth-stroke-4" x1="290" y1="210" x2="290" y2="357" />
          <line className="meth-stroke-4" x1="350" y1="210" x2="350" y2="357" />
          <line className="meth-stroke-4" x1="411" y1="175" x2="411" y2="322" />
        </g>
        <polyline
          className="meth-stroke-4 meth-accent-stroke"
          points="199,218 320,288 441,218"
          stroke="#B49A78"
          strokeWidth="1.2"
        />
      </g>

      {/* Layer 05: Completion — Cantilevered Roof Plane, Clerestory Monitor & Final Accents */}
      <g className="meth-layer meth-layer-5">
        <polygon
          className="meth-stroke-5 meth-fill-5"
          points="320,68 468,153 320,238 172,153"
          stroke="#F5F2EB"
          strokeWidth="1.6"
          fill="rgba(21, 21, 21, 0.78)"
        />
        <polyline
          className="meth-stroke-5"
          points="172,153 172,167 320,252 468,167 468,153"
          stroke="#F5F2EB"
          strokeWidth="1.6"
        />
        <line
          className="meth-stroke-5"
          x1="320"
          y1="238"
          x2="320"
          y2="252"
          stroke="#F5F2EB"
          strokeWidth="1.4"
        />
        <polygon
          className="meth-stroke-5 meth-fill-5 meth-accent-stroke"
          points="320,104 382,140 320,176 258,140"
          stroke="#B49A78"
          strokeWidth="1.25"
          fill="rgba(180, 154, 120, 0.1)"
        />
        <polyline
          className="meth-stroke-5 meth-accent-stroke"
          points="258,140 258,152 320,188 382,152 382,140"
          stroke="#B49A78"
          strokeWidth="1.25"
        />
        <g fill="#151515" stroke="#B49A78" strokeWidth="1.4">
          <circle className="meth-node" cx="172" cy="153" r="3.5" />
          <circle className="meth-node" cx="468" cy="153" r="3.5" />
          <circle className="meth-node" cx="320" cy="238" r="3.5" />
          <circle className="meth-node" cx="320" cy="68" r="3.5" />
        </g>
      </g>
    </svg>
  );
}
