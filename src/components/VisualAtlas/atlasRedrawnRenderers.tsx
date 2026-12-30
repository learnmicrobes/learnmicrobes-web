import React from 'react';
import type { AtlasPage, TubeVisual } from '../../data/atlasPages';
import { CHROMATIN, PIGMENT, caption, dots, redCell, renderCard, ring, scatter } from './atlasExpansionRenderers';
import type { Point } from './atlasExpansionRenderers';

// Redrawn bench cards. The first drawings of these cards did not show the
// clue their own text describes (a round gametocyte captioned "banana", a
// nucleus outside the body). Each shape here is built from that clue.
// renderTube() tries these first. Original teaching diagrams, not traced photos.

type VisualType = AtlasPage['visualType'];

const round = (value: number) => Math.round(value * 10) / 10;

/* ---------- Shared shapes ---------- */

type Curve = [Point, Point, Point, Point];

const curvePoint = ([a, b, c, d]: Curve, t: number) => {
  const u = 1 - t;
  const at = (i: 0 | 1) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i];
  const slope = (i: 0 | 1) => 3 * u * u * (b[i] - a[i]) + 6 * u * t * (c[i] - b[i]) + 3 * t * t * (d[i] - c[i]);
  const dx = slope(0);
  const dy = slope(1);
  const length = Math.hypot(dx, dy) || 1;
  return { x: at(0), y: at(1), nx: -dy / length, ny: dx / length, angle: (Math.atan2(dy, dx) * 180) / Math.PI };
};

// A body that follows a curve, with its half-width set along the length. This
// is what lets a tail taper or one end of a cell be blunter than the other.
const ribbon = (curve: Curve, halfWidth: (t: number) => number, steps = 40) => {
  const left: string[] = [];
  const right: string[] = [];

  for (let i = 0; i <= steps; i += 1) {
    // Points crowd toward both ends so rounded tips stay smooth.
    const t = (1 - Math.cos((Math.PI * i) / steps)) / 2;
    const { x, y, nx, ny } = curvePoint(curve, t);
    const w = halfWidth(t);
    left.push(`${round(x + nx * w)} ${round(y + ny * w)}`);
    right.unshift(`${round(x - nx * w)} ${round(y - ny * w)}`);
  }

  return `M ${left.join(' L ')} L ${right.join(' L ')} Z`;
};

const offsetLine = (curve: Curve, offset: (t: number) => number, from = 0, to = 1, steps = 40) => (
  Array.from({ length: steps + 1 }, (_, i) => {
    const t = from + ((to - from) * i) / steps;
    const { x, y, nx, ny } = curvePoint(curve, t);
    return `${round(x + nx * offset(t))} ${round(y + ny * offset(t))}`;
  })
);

// Half-circle profile: full in the middle, closed and round at both ends.
const roundEnds = (t: number) => Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 3)));

// Evenly packed points in an oval, so granules fill a cell without clumping.
const packed = (count: number, cx: number, cy: number, rx: number, ry: number): Point[] => (
  Array.from({ length: count }, (_, index): Point => {
    const angle = index * 2.39996;
    const distance = Math.sqrt((index + 0.5) / count) * (0.95 + 0.05 * Math.sin(index * 7));
    return [round(cx + Math.cos(angle) * distance * rx), round(cy + Math.sin(angle) * distance * ry)];
  })
);

type EggOptions = {
  cx: number;
  cy: number;
  halfWidth: number;
  halfHeight: number;
  // Below zero the lid end is the narrow end, above zero it is the wide end.
  skew?: number;
  lidAngle?: number;
  shoulders?: boolean;
  flatLid?: boolean;
  knob?: number;
  thickBase?: boolean;
  shellWidth?: number;
  children?: React.ReactNode;
};

// One egg shape for every operculated card, so a species looks the same
// everywhere. Shoulders and knobs are drawn only where the text says so.
const operculatedEgg = (fill: string, line: string, options: EggOptions) => {
  const { cx, cy, halfWidth, halfHeight, skew = 0, lidAngle = 0.5, shoulders, flatLid, knob = 0, thickBase, shellWidth = 2, children } = options;
  const wall = (angle: number, side: 1 | -1, scale = 1): Point => [
    round(cx + side * scale * halfWidth * Math.sin(angle) * (1 + skew * Math.cos(angle))),
    round(cy - scale * halfHeight * Math.cos(angle))
  ];
  const outline = (from: number, to: number, scale = 1) => {
    const steps = 28;
    const points: string[] = [];
    for (let i = 0; i <= steps; i += 1) {
      points.push(wall(from + ((to - from) * i) / steps, 1, scale).join(' '));
    }
    for (let i = steps; i >= 0; i -= 1) {
      points.push(wall(from + ((to - from) * i) / steps, -1, scale).join(' '));
    }
    return points;
  };
  const [seamRight, seamY] = wall(lidAngle, 1);
  const [seamLeft] = wall(lidAngle, -1);
  const seamHalf = (seamRight - seamLeft) / 2;
  const lidHalf = shoulders ? seamHalf * 0.84 : seamHalf;
  const rise = (seamY - (cy - halfHeight)) * (flatLid ? 1 : 1.3);
  const bump = Math.max(1.6, halfWidth * 0.085);

  return (
    <g>
      <path d={`M ${outline(lidAngle, Math.PI).join(' L ')} Z`} fill={fill} fillOpacity="0.5" stroke={line} strokeWidth={shellWidth} strokeLinejoin="round" />
      {children}
      {thickBase && (
        <path
          d={`M ${outline(2.25, Math.PI).join(' L ')} Q ${cx} ${round(cy + halfHeight * 1.12)}, ${wall(2.25, 1).join(' ')} Z`}
          fill={line}
          fillOpacity="0.8"
        />
      )}
      {shoulders && (
        <g fill={line}>
          <ellipse cx={seamLeft} cy={seamY} rx={bump * 1.5} ry={bump} />
          <ellipse cx={seamRight} cy={seamY} rx={bump * 1.5} ry={bump} />
        </g>
      )}
      <path
        d={`M ${round(cx - lidHalf)} ${seamY} C ${round(cx - lidHalf * 0.72)} ${round(seamY - rise * 1.25)}, ${round(cx + lidHalf * 0.72)} ${round(seamY - rise * 1.25)}, ${round(cx + lidHalf)} ${seamY} Z`}
        fill={fill}
        fillOpacity="0.85"
        stroke={line}
        strokeWidth={shellWidth}
        strokeLinejoin="round"
      />
      {knob > 0 && <ellipse cx={cx} cy={round(cy + halfHeight + knob * 0.7)} rx={knob} ry={round(knob * 0.8)} fill={line} />}
    </g>
  );
};

const eggSpecies = {
  clonorchis: (fill: string, line: string, cx: number, cy: number, scale: number, detailed = false) => operculatedEgg(fill, line, {
    cx,
    cy,
    halfWidth: 8 * scale,
    halfHeight: 14.5 * scale,
    skew: -0.2,
    lidAngle: 0.62,
    shoulders: true,
    knob: Math.max(1.6, 1.1 * scale),
    shellWidth: detailed ? 2.6 : 1.5,
    children: detailed && (
      <g>
        <ellipse cx={cx} cy={cy + 2 * scale} rx={5.2 * scale} ry={9 * scale} fill={line} fillOpacity="0.2" stroke={line} strokeWidth="1" />
        {dots(packed(18, cx, cy + 2 * scale, 3.8 * scale, 7 * scale), 1.8, line, 0.45)}
      </g>
    )
  }),
  dLatum: (fill: string, line: string, cx: number, cy: number, scale: number, detailed = false) => operculatedEgg(fill, line, {
    cx,
    cy,
    halfWidth: 22.5 * scale,
    halfHeight: 33.5 * scale,
    lidAngle: 0.46,
    knob: Math.max(1.8, 2.4 * scale),
    shellWidth: detailed ? 2.6 : 1.6,
    children: detailed && <g>{dots(packed(80, cx, cy + 2, 18.5 * scale, 27 * scale), 2.5, line, 0.22)}</g>
  }),
  paragonimus: (fill: string, line: string, cx: number, cy: number, scale: number, detailed = false) => operculatedEgg(fill, line, {
    cx,
    cy,
    halfWidth: 27 * scale,
    halfHeight: 45 * scale,
    skew: 0.14,
    lidAngle: 0.56,
    shoulders: true,
    flatLid: true,
    thickBase: true,
    shellWidth: detailed ? 4 : 2.8,
    children: detailed && <g>{dots(packed(84, cx, cy - scale, 20.5 * scale, 33 * scale), 2.6, line, 0.24)}</g>
  }),
  fasciola: (fill: string, line: string, cx: number, cy: number, scale: number, detailed = false) => operculatedEgg(fill, line, {
    cx,
    cy,
    halfWidth: 38 * scale,
    halfHeight: 70 * scale,
    lidAngle: 0.34,
    shellWidth: detailed ? 1.6 : 1.1,
    children: detailed && <g>{dots(packed(130, cx, cy + 2, 32 * scale, 60 * scale), 2.7, line, 0.24)}</g>
  })
};

const eggLabel = (x: number, y: number, name: string, size: string, fill: string) => (
  <text x={x} y={y} textAnchor="middle" fill={fill} fontSize="8" fontFamily="sans-serif">
    <tspan fontWeight="bold">{name}</tspan>
    <tspan x={x} dy="10">{size}</tspan>
  </text>
);

const pointer = (x1: number, y1: number, x2: number, y2: number, text: string, fill: string) => (
  <g>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={fill} strokeWidth="1" />
    <text x={x1 - 3} y={y1 + 3} textAnchor="end" fill={fill} fontSize="8" fontFamily="sans-serif">{text}</text>
  </g>
);

/* ---------- Parasitology ---------- */

function plasmodiumFalciparumShapes(tube: TubeVisual) {
  const rbc = '#cf6f7c';
  const line = tube.colors.base;
  const cytoplasm = '#5d5c9e';

  if (tube.id === 'B') {
    const body: Curve = [[46, 118], [58, 48], [142, 48], [154, 118]];

    return (
      <g>
        {/* the leftover red cell shows as a faint membrane under the curve */}
        <path d="M 54 116 C 70 146, 130 146, 146 116 C 138 80, 62 80, 54 116 Z" fill={rbc} fillOpacity="0.2" stroke={rbc} strokeWidth="1.2" strokeOpacity="0.7" />
        <path d={ribbon(body, (t) => 14.5 * roundEnds(t))} fill={cytoplasm} fillOpacity="0.62" stroke={line} strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="100" cy="66" rx="13" ry="7.5" fill={CHROMATIN} fillOpacity="0.8" />
        {dots([[84, 68], [90, 60], [96, 73], [104, 59], [110, 72], [117, 65], [88, 75], [101, 66], [112, 60]], 2, PIGMENT)}
        {caption('banana shape, central pigment', line)}
      </g>
    );
  }

  const ringForm = (x: number, y: number, chromatin: Point[]) => (
    <g>
      <circle cx={x} cy={y} r="10" fill="none" stroke={cytoplasm} strokeWidth="2" />
      {dots(chromatin, 3, CHROMATIN)}
    </g>
  );

  return (
    <g>
      {redCell(100, 90, 60, 60, rbc)}
      <circle cx="100" cy="90" r="24" fill={tube.colors.slant} fillOpacity="0.55" />
      {ringForm(78, 62, [[70, 56]])}
      {/* one ring with two chromatin dots */}
      {ringForm(124, 104, [[116, 97], [131, 97]])}
      {/* accole form, pressed flat against the cell margin */}
      <path d="M 46.6 111 C 57 108, 60 122, 53.5 126.6" fill="none" stroke={cytoplasm} strokeWidth="2" />
      <circle cx="49.5" cy="119" r="3.4" fill={CHROMATIN} />
      {caption('small rings, one at the cell edge', line)}
    </g>
  );
}

const amastigote = (x: number, y: number, radius: number, angle: number, body: string, detail: string) => (
  <g key={`${x}-${y}`} transform={`rotate(${angle} ${x} ${y})`}>
    <ellipse cx={x} cy={y} rx={radius} ry={radius * 0.86} fill={body} fillOpacity="0.32" stroke={detail} strokeWidth="1.1" />
    <circle cx={x - radius * 0.3} cy={y} r={radius * 0.36} fill={CHROMATIN} fillOpacity="0.85" />
    <rect x={x + radius * 0.3} y={y - radius * 0.38} width={radius * 0.24} height={radius * 0.76} rx="1" fill={detail} />
  </g>
);

function trypanosomaShapes(tube: TubeVisual) {
  const body = tube.colors.butt;
  const detail = tube.colors.base;

  if (tube.id === 'B') {
    return (
      <g>
        <path d="M 24 96 C 22 54, 62 26, 104 28 C 150 30, 182 58, 180 100 C 178 140, 142 158, 98 156 C 54 156, 26 134, 24 96 Z" fill={body} fillOpacity="0.14" stroke={body} strokeWidth="1.8" />
        <path d="M 38 60 C 48 42, 66 40, 72 46 C 66 58, 52 70, 40 76 C 34 74, 34 66, 38 60 Z" fill={body} fillOpacity="0.4" stroke={body} strokeWidth="1.2" />
        {([[68, 82, 20], [88, 68, -30], [110, 62, 60], [132, 70, 10], [150, 86, -50], [54, 100, 80], [74, 102, -15], [94, 90, 35], [116, 93, -70], [136, 107, 25], [66, 117, 40], [87, 113, -60], [108, 114, 15], [126, 122, 70], [98, 128, -20]] as Array<[number, number, number]>).map(([x, y, angle]) => amastigote(x, y, 8.6, angle, body, detail))}
        {caption('nucleus + bar in each one', detail)}
      </g>
    );
  }

  const curve: Curve = [[136, 134], [38, 170], [22, 34], [128, 48]];
  const half = (t: number) => 9.5 * Math.pow(Math.sin(Math.PI * (0.03 + 0.95 * t)), 0.72);
  const kinetoplast = curvePoint(curve, 0.075);
  const nucleus = curvePoint(curve, 0.52);
  // The membrane runs along the outer curve and ends in the free flagellum.
  const wave = (t: number) => -half(t) - (5 + 4 * Math.sin(t * Math.PI * 11)) * Math.min(1, t * 9, (1 - t) * 9);
  const membrane = offsetLine(curve, wave, 0.03, 1, 90);
  const edge = offsetLine(curve, (t) => -half(t), 0.03, 1, 40).reverse();

  return (
    <g>
      {redCell(156, 98, 22, 22, '#d98a8a', 0.3)}
      {redCell(28, 166, 14, 14, '#d98a8a', 0.3)}
      {redCell(164, 156, 18, 18, '#d98a8a', 0.3)}
      <path d={`M ${membrane.join(' L ')} L ${edge.join(' L ')} Z`} fill={body} fillOpacity="0.22" />
      <path d={`M ${membrane.join(' L ')} C 138 51, 146 44, 154 46 C 163 48, 168 38, 180 40`} fill="none" stroke={detail} strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />
      <path d={ribbon(curve, half)} fill={body} fillOpacity="0.66" stroke={detail} strokeWidth="1.6" strokeLinejoin="round" />
      <ellipse cx={round(nucleus.x)} cy={round(nucleus.y)} rx="11" ry="6.6" fill={CHROMATIN} fillOpacity="0.85" transform={`rotate(${round(nucleus.angle)} ${round(nucleus.x)} ${round(nucleus.y)})`} />
      <circle cx={round(kinetoplast.x)} cy={round(kinetoplast.y)} r="7" fill={detail} />
      <text x="106" y="126" textAnchor="middle" fill={detail} fontSize="8" fontFamily="sans-serif">kinetoplast</text>
      <text x="92" y="92" textAnchor="middle" fill={detail} fontSize="8" fontFamily="sans-serif">nucleus</text>
      {caption('C shape, large kinetoplast', detail, 182)}
    </g>
  );
}

function toxoplasmaShapes(tube: TubeVisual) {
  const detail = tube.colors.base;
  const cytoplasm = '#7fa3cf';
  // Pointed at one end, blunt at the other, nucleus toward the blunt end.
  const tachyzoite = (x: number, y: number, angle: number, scale: number) => {
    const curve: Curve = [[-34, 12], [-18, -14], [16, -18], [32, 6]];
    const nucleus = curvePoint(curve, 0.66);
    return (
      <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
        <path d={ribbon(curve, (t) => 12.5 * Math.pow(t, 0.62) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 7))))} fill={cytoplasm} fillOpacity="0.66" stroke={detail} strokeWidth="1.8" strokeLinejoin="round" />
        <ellipse cx={round(nucleus.x)} cy={round(nucleus.y)} rx="8" ry="6.6" fill={CHROMATIN} fillOpacity="0.85" />
      </g>
    );
  };

  if (tube.id === 'B') {
    return (
      <g>
        <circle cx="100" cy="92" r="66" fill={tube.colors.butt} fillOpacity="0.2" stroke={detail} strokeWidth="2.6" />
        {packed(92, 100, 92, 59, 59).map(([x, y], index) => (
          <g key={index} transform={`translate(${x} ${y}) rotate(${(index * 67) % 180})`}>
            <path d="M -6 1.6 C -3 -3.4, 4 -3.6, 6 0.6 C 3 2.6, -2 2.8, -6 1.6 Z" fill={tube.colors.butt} fillOpacity="0.72" stroke={detail} strokeWidth="0.6" />
            <circle cx="2.4" cy="-0.6" r="1.4" fill={detail} />
          </g>
        ))}
        {caption('thin wall, packed bradyzoites', detail)}
      </g>
    );
  }

  return (
    <g>
      {tachyzoite(66, 56, -18, 1)}
      {tachyzoite(134, 70, 48, 1)}
      {tachyzoite(66, 118, 14, 1)}
      {tachyzoite(130, 136, -28, 1)}
      {caption('crescent, nucleus at blunt end', detail)}
    </g>
  );
}

function taeniaScolexShapes(tube: TubeVisual) {
  const body = tube.colors.butt;
  const line = tube.colors.base;
  const armed = tube.id === 'A';
  const sucker = (x: number, y: number, rx: number, ry: number) => (
    <g key={`${x}-${y}`}>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={tube.colors.slant} stroke={line} strokeWidth="2.2" />
      <ellipse cx={x} cy={y} rx={rx * 0.56} ry={ry * 0.56} fill={body} fillOpacity="0.6" stroke={line} strokeWidth="1" />
    </g>
  );
  const hooks = (count: number, inner: number, outer: number, offset: number, width: number) => (
    Array.from({ length: count }, (_, index) => {
      const angle = (index / count) * 360 + offset;
      return (
        <path
          key={`${count}-${outer}-${index}`}
          d={`M 0 ${-inner} C ${width} ${-inner - (outer - inner) * 0.4}, ${width} ${-outer + 2}, ${-width * 0.9} ${-outer} C ${width * 0.1} ${-outer + 3}, ${-width * 0.2} ${-inner - 3}, 0 ${-inner} Z`}
          fill={line}
          transform={`translate(100 52) rotate(${angle})`}
        />
      );
    })
  );

  return (
    <g>
      <path
        d={armed
          ? 'M 82 172 C 82 156, 80 148, 66 138 C 44 122, 42 86, 58 66 C 70 50, 84 44, 100 44 C 116 44, 130 50, 142 66 C 158 86, 156 122, 134 138 C 120 148, 118 156, 118 172 Z'
          : 'M 80 172 C 80 156, 78 148, 62 138 C 40 122, 38 78, 52 58 C 60 47, 76 45, 100 46 C 124 45, 140 47, 148 58 C 162 78, 160 122, 138 138 C 122 148, 120 156, 120 172 Z'}
        fill={body}
        fillOpacity="0.34"
        stroke={line}
        strokeWidth="2.2"
      />
      <path d="M 84 158 H 116 M 83 166 H 117" stroke={line} strokeWidth="1" opacity="0.5" />
      {sucker(68, 92, 15, 17)}
      {sucker(132, 92, 15, 17)}
      {sucker(84, 124, 12.5, 11)}
      {sucker(116, 124, 12.5, 11)}
      {armed && (
        <g>
          <circle cx="100" cy="52" r="26" fill={tube.colors.slant} fillOpacity="0.9" stroke={line} strokeWidth="1.2" />
          {hooks(14, 14, 25, 0, 3.6)}
          {hooks(14, 8, 16, 13, 2.6)}
          <circle cx="100" cy="52" r="7" fill={body} fillOpacity="0.7" stroke={line} strokeWidth="1" />
        </g>
      )}
      {caption(armed ? 'hooks in two rows + 4 suckers' : 'bare, flat top + 4 suckers', line, 186)}
    </g>
  );
}

const entamoebaNucleus = (x: number, y: number, radius: number, line: string, bg: string) => (
  <g key={`${x}-${y}`}>
    <circle cx={x} cy={y} r={radius} fill={bg} fillOpacity="0.8" stroke={line} strokeWidth="1.1" />
    {dots(ring(radius > 15 ? 26 : 16, x, y, radius - 1.4), radius > 15 ? 1.5 : 1.1, line, 0.9)}
    <circle cx={x} cy={y} r={radius * 0.17} fill={line} />
  </g>
);

function entamoebaHistolyticaShapes(tube: TubeVisual) {
  const body = tube.colors.butt;
  const line = tube.colors.base;

  if (tube.id === 'B') {
    return (
      <g>
        <circle cx="100" cy="92" r="58" fill={body} fillOpacity="0.62" stroke={line} strokeWidth="2.6" />
        {([[76, 68], [122, 66], [72, 112], [126, 110]] as Point[]).map(([x, y]) => entamoebaNucleus(x, y, 14, line, tube.colors.slant))}
        <rect x="80" y="84" width="42" height="10" rx="5" fill={line} transform="rotate(-16 101 89)" />
        <rect x="88" y="120" width="26" height="9" rx="4.5" fill={line} transform="rotate(12 101 124)" />
        {caption('4 nuclei, blunt bars', line)}
      </g>
    );
  }

  return (
    <g>
      {/* clear outer zone runs into one broad, blunt pseudopod */}
      <path d="M 62 50 C 82 34, 108 42, 122 52 C 134 60, 146 44, 164 48 C 186 53, 186 80, 168 86 C 156 90, 154 98, 152 110 C 146 142, 110 158, 78 148 C 42 138, 28 104, 38 78 C 42 66, 50 58, 62 50 Z" fill={body} fillOpacity="0.26" stroke={line} strokeWidth="2" />
      <path d="M 68 58 C 86 46, 106 52, 118 62 C 128 70, 142 70, 146 80 C 148 90, 144 100, 142 110 C 136 134, 108 148, 80 139 C 50 130, 40 104, 48 82 C 52 70, 58 64, 68 58 Z" fill={body} fillOpacity="0.5" />
      {entamoebaNucleus(82, 84, 20, line, tube.colors.slant)}
      {([[112, 100, 11], [86, 124, 10], [118, 126, 8.5], [58, 112, 8]] as Array<[number, number, number]>).map(([x, y, r]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r={r + 2} fill={tube.colors.slant} fillOpacity="0.7" />
          <circle cx={x} cy={y} r={r} fill="#c04a42" fillOpacity="0.85" stroke="#8c2828" strokeWidth="1" />
        </g>
      ))}
      {caption('blunt pseudopod, swallowed red cells', line)}
    </g>
  );
}

function dientamoebaShapes(tube: TubeVisual) {
  const body = tube.colors.butt;
  const line = tube.colors.base;
  // Four to five granules in a clump, no ring of chromatin on the membrane.
  const nucleus = (x: number, y: number, radius: number, turn: number) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r={radius} fill={tube.colors.slant} fillOpacity="0.85" stroke={line} strokeWidth="0.8" strokeOpacity="0.55" />
      {dots(ring(4, x, y, radius * 0.36, turn), radius * 0.24, line)}
    </g>
  );

  if (tube.id === 'B') {
    return (
      <g>
        <circle cx="62" cy="84" r="33" fill={body} fillOpacity="0.16" stroke={body} strokeWidth="2.2" strokeDasharray="5 4" />
        <path d="M 38 60 L 86 108 M 86 60 L 38 108" stroke="#b33a3a" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
        <path d="M 120 62 C 134 48, 154 50, 162 62 C 172 64, 178 78, 170 88 C 172 104, 152 114, 140 106 C 126 110, 112 98, 116 84 C 110 76, 112 66, 120 62 Z" fill={body} fillOpacity="0.4" stroke={line} strokeWidth="1.8" />
        {nucleus(133, 78, 11, 0.4)}
        {nucleus(155, 86, 11, 1.1)}
        <text x="62" y="136" textAnchor="middle" fill={line} fontSize="9" fontWeight="bold" fontFamily="sans-serif">no cyst stage</text>
        <text x="143" y="136" textAnchor="middle" fill={line} fontSize="9" fontWeight="bold" fontFamily="sans-serif">trophozoite only</text>
        {caption('also check for Enterobius', line)}
      </g>
    );
  }

  return (
    <g>
      <path d="M 60 54 C 78 34, 112 32, 126 48 C 138 40, 162 44, 164 62 C 184 70, 184 98, 164 104 C 166 126, 142 140, 124 130 C 110 150, 72 150, 62 130 C 42 134, 24 116, 36 98 C 24 84, 36 60, 60 54 Z" fill={body} fillOpacity="0.2" stroke={line} strokeWidth="2" strokeLinejoin="round" />
      <path d="M 66 64 C 82 48, 110 46, 126 60 C 148 66, 156 88, 144 104 C 134 122, 112 130, 94 130 C 66 130, 48 114, 50 94 C 50 80, 56 72, 66 64 Z" fill={body} fillOpacity="0.36" />
      {dots(scatter(36, 4, 98, 92, 44), 1.3, line, 0.4)}
      {nucleus(80, 86, 18, 0.4)}
      {nucleus(120, 98, 18, 1.1)}
      {caption('2 nuclei, broad pseudopods', line)}
    </g>
  );
}

function microfilariaShapes(tube: TubeVisual) {
  const sheath = tube.id === 'A' ? tube.colors.butt : '#c8607c';
  const line = tube.colors.base;
  const body = tube.colors.butt;
  const worm: Curve = [[28, 40], [96, 6], [58, 128], [140, 66]];
  const half = (t: number) => (t > 0.86 ? 4.6 * Math.max(0.14, (1 - t) / 0.14) : 4.6 * Math.min(1, 0.55 + t * 9));
  const tail: Curve = [[78, 150], [108, 126], [134, 150], [156, 117]];
  const tailHalf = (t: number) => 11.5 - 9.8 * t;
  // The tail tip is the whole read, so it gets its own close-up.
  const tailStop = tube.id === 'A' ? 0.62 : 0.99;
  const columns = Array.from({ length: 19 }, (_, index) => index / 18).filter((t) => t <= tailStop);

  return (
    <g>
      {([[164, 34], [30, 92], [44, 132]] as Point[]).map(([x, y]) => <g key={`${x}-${y}`}>{redCell(x, y, 13, 13, '#d08a86', 0.24)}</g>)}
      <path d={ribbon([[17, 46], [96, 4], [56, 132], [154, 57]], (t) => 7.4 * roundEnds(t))} fill={sheath} fillOpacity="0.16" stroke={sheath} strokeWidth="1" />
      <path d={ribbon(worm, half)} fill={body} fillOpacity="0.5" stroke={line} strokeWidth="1" />
      {Array.from({ length: 34 }, (_, index) => 0.05 + index * 0.028).filter((t) => t <= (tube.id === 'A' ? 0.88 : 0.99)).map((t, index) => {
        const p = curvePoint(worm, t);
        const shift = t > 0.86 ? 0 : (index % 2 ? 1.7 : -1.7);
        return <circle key={index} cx={round(p.x + p.nx * shift)} cy={round(p.y + p.ny * shift)} r={t > 0.92 ? 1 : 1.7} fill={line} />;
      })}
      <path d="M 134 74 L 128 88" stroke={line} strokeWidth="1" strokeDasharray="2 2" />
      <circle cx="128" cy="130" r="43" fill={tube.colors.slant} stroke={line} strokeWidth="1.8" />
      <clipPath id={`mf-tail-${tube.id}`}><circle cx="128" cy="130" r="42" /></clipPath>
      <g clipPath={`url(#mf-tail-${tube.id})`}>
        <path d={ribbon([[78, 150], [108, 126], [134, 150], [160, 112]], (t) => (15 - 8 * t) * Math.sqrt(1 - Math.pow(t, 12)))} fill={sheath} fillOpacity="0.2" stroke={sheath} strokeWidth="1.2" />
        <path d={ribbon(tail, tailHalf)} fill={body} fillOpacity="0.4" stroke={line} strokeWidth="1.4" strokeLinejoin="round" />
        {columns.map((t, index) => {
          const p = curvePoint(tail, t);
          const spread = Math.max(0, tailHalf(t) - 3.6);
          const offsets = t < 0.55 ? [-spread, spread * 0.2, spread] : t < 0.75 ? [-spread * 0.6, spread * 0.6] : [0];
          return (
            <g key={index}>
              {offsets.map((offset, slot) => (
                <circle key={slot} cx={round(p.x + p.nx * offset)} cy={round(p.y + p.ny * offset)} r={t > 0.8 ? 1.7 : 2.2} fill={line} />
              ))}
            </g>
          );
        })}
      </g>
      <text x="44" y="166" textAnchor="middle" fill={line} fontSize="8" fontFamily="sans-serif">
        <tspan fontWeight="bold">tail tip:</tspan>
        <tspan x="44" dy="11">{tube.id === 'A' ? 'no nuclei' : 'nuclei to the end'}</tspan>
      </text>
    </g>
  );
}

function clonorchisShapes(tube: TubeVisual) {
  const shell = tube.colors.butt;
  const line = tube.colors.base;

  if (tube.id === 'B') {
    return (
      <g>
        {eggSpecies.clonorchis(shell, line, 54, 112, 1.75)}
        {eggSpecies.dLatum(shell, line, 134, 79, 1.75)}
        {eggLabel(54, 160, 'Clonorchis', '~30 um', line)}
        {eggLabel(134, 160, 'D. latum', '~65 um', line)}
      </g>
    );
  }

  return (
    <g>
      {eggSpecies.clonorchis(shell, line, 124, 98, 4.6, true)}
      {pointer(62, 26, 112, 30, 'operculum', line)}
      {pointer(62, 52, 101, 44, 'shoulder', line)}
      {pointer(62, 160, 116, 168, 'knob', line)}
      {caption('28-35 um', line, 186)}
    </g>
  );
}

function operculatedPanelShapes(tube: TubeVisual) {
  const shell = tube.colors.butt;
  const line = tube.colors.base;

  if (tube.id === 'B') {
    const tag = (x: number, y: number, name: string, clue: string) => eggLabel(x, y, name, clue, line);

    return (
      <g>
        <path d="M 100 16 V 184 M 16 100 H 184" stroke={line} strokeWidth="0.8" opacity="0.3" />
        {eggSpecies.clonorchis(shell, line, 54, 46, 1.9)}
        {tag(54, 84, 'Clonorchis', 'shoulders + knob')}
        {eggSpecies.dLatum(shell, line, 146, 45, 0.84)}
        {tag(146, 84, 'D. latum', 'smooth rim + knob')}
        {eggSpecies.paragonimus(shell, line, 54, 134, 0.63)}
        {tag(54, 174, 'Paragonimus', 'shoulders, thick base')}
        {eggSpecies.fasciola(shell, line, 146, 134, 0.41)}
        {tag(146, 174, 'Fasciola', 'thin, smooth rim')}
      </g>
    );
  }

  // One scale for all four, so the size ladder is a true comparison.
  const base = 132;
  const scale = 0.72;

  return (
    <g>
      {eggSpecies.clonorchis(shell, line, 27, base - 14.5 * scale, scale)}
      {eggSpecies.dLatum(shell, line, 58, base - 33.5 * scale, scale)}
      {eggSpecies.paragonimus(shell, line, 101, base - 45 * scale, scale)}
      {eggSpecies.fasciola(shell, line, 154, base - 70 * scale, scale)}
      {eggLabel(29, 150, 'Clon.', '30 um', line)}
      {eggLabel(60, 150, 'D. latum', '65 um', line)}
      {eggLabel(105, 150, 'Parag.', '90 um', line)}
      {eggLabel(154, 150, 'Fasciola', '140 um', line)}
      {caption('same scale, smallest to largest', line, 182)}
    </g>
  );
}

function fasciolaShapes(tube: TubeVisual) {
  const shell = tube.colors.butt;
  const line = tube.colors.base;

  return (
    <g>
      {eggSpecies.fasciola(shell, line, 118, 90, 0.98, true)}
      {pointer(66, 32, 104, 26, 'small lid', line)}
      {pointer(66, 62, 85, 66, 'thin shell', line)}
      {caption(tube.id === 'A' ? 'liver and bile ducts' : 'small intestine, same egg', line, 178)}
    </g>
  );
}

function diphyllobothriumShapes(tube: TubeVisual) {
  const shell = tube.colors.butt;
  const line = tube.colors.base;

  if (tube.id === 'B') {
    return (
      <g>
        {eggSpecies.paragonimus(shell, line, 54, 100, 0.83)}
        {eggSpecies.fasciola(shell, line, 142, 79, 0.83)}
        {eggLabel(54, 154, 'Paragonimus', 'shoulders', line)}
        {eggLabel(142, 154, 'Fasciola', 'largest, no knob', line)}
      </g>
    );
  }

  return (
    <g>
      {eggSpecies.dLatum(shell, line, 122, 90, 1.95, true)}
      {pointer(66, 40, 104, 34, 'smooth rim', line)}
      {pointer(66, 160, 116, 159, 'small knob', line)}
      {caption('58-76 um, no shoulder', line, 184)}
    </g>
  );
}

function paragonimusShapes(tube: TubeVisual) {
  const shell = tube.colors.butt;
  const line = tube.colors.base;

  if (tube.id === 'B') {
    return (
      <g>
        {eggSpecies.clonorchis(shell, line, 100, 92, 3.4, true)}
        {caption('tiny, shoulders + knob', line)}
      </g>
    );
  }

  return (
    <g>
      {eggSpecies.paragonimus(shell, line, 126, 92, 1.5, true)}
      {pointer(64, 34, 97, 35, 'shoulder', line)}
      {pointer(64, 152, 112, 152, 'thick base', line)}
      {caption('80-120 um', line, 182)}
    </g>
  );
}

/* ---------- Mycology ---------- */

function coccidioidesShapes(tube: TubeVisual) {
  const body = tube.colors.butt;
  const line = tube.colors.base;

  if (tube.id === 'A') {
    return (
      <g>
        <circle cx="96" cy="88" r="60" fill={body} fillOpacity="0.24" stroke={line} strokeWidth="5" />
        <circle cx="96" cy="88" r="54" fill="none" stroke={line} strokeWidth="0.8" opacity="0.6" />
        {dots(ring(20, 96, 88, 46), 6, body, 0.9)}
        {dots(ring(14, 96, 88, 33, 0.2), 6, body, 0.9)}
        {dots(ring(8, 96, 88, 19, 0.1), 6, body, 0.9)}
        {dots(ring(3, 96, 88, 6), 5, body, 0.9)}
        {[...ring(20, 96, 88, 46), ...ring(14, 96, 88, 33, 0.2), ...ring(8, 96, 88, 19, 0.1)].map(([x, y], index) => (
          <circle key={index} cx={x} cy={y} r="6" fill="none" stroke={line} strokeWidth="0.9" />
        ))}
        {([[166, 138], [176, 122], [158, 154]] as Point[]).map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill={body} stroke={line} strokeWidth="0.9" />)}
        {caption('thick wall, packed endospores', line)}
      </g>
    );
  }

  const chain = (x: number, y: number, angle: number, count: number) => (
    <g transform={`rotate(${angle} ${x} ${y})`}>
      {Array.from({ length: count }, (_, index) => {
        const cellX = x + index * 20;
        return index % 2 === 1 ? (
          <path key={index} d={`M ${cellX + 1} ${y - 6} H ${cellX + 19} M ${cellX + 1} ${y + 6} H ${cellX + 19}`} stroke={line} strokeWidth="1.1" opacity="0.75" />
        ) : (
          <path key={index} d={`M ${cellX} ${y - 7} C ${cellX + 5} ${y - 13}, ${cellX + 15} ${y - 13}, ${cellX + 20} ${y - 7} V ${y + 7} C ${cellX + 15} ${y + 13}, ${cellX + 5} ${y + 13}, ${cellX} ${y + 7} Z`} fill={body} fillOpacity="0.72" stroke={line} strokeWidth="2.4" />
        );
      })}
    </g>
  );

  return (
    <g>
      {chain(20, 48, 8, 8)}
      {chain(20, 116, -8, 8)}
      <path d="M 90 134 C 95 128, 105 128, 110 134 V 148 C 105 154, 95 154, 90 148 Z" fill={body} fillOpacity="0.72" stroke={line} strokeWidth="2.4" />
      <path d="M 90 135 L 83 132 M 90 147 L 83 150 M 110 135 L 117 132 M 110 147 L 117 150" stroke={line} strokeWidth="1.1" />
      {caption('barrel, empty, barrel, empty', line, 174)}
    </g>
  );
}

const septateHypha = (curve: Curve, half: number, body: string, line: string, septa: number, from = 0.06) => (
  <g>
    <path d={ribbon(curve, () => half)} fill={body} fillOpacity="0.42" stroke={line} strokeWidth="1.3" strokeLinejoin="round" />
    {Array.from({ length: septa }, (_, index) => {
      const p = curvePoint(curve, from + (index * (0.96 - from)) / septa);
      return <line key={index} x1={round(p.x + p.nx * half)} y1={round(p.y + p.ny * half)} x2={round(p.x - p.nx * half)} y2={round(p.y - p.ny * half)} stroke={line} strokeWidth="1.3" />;
    })}
  </g>
);

function dermatophyteShapes(tube: TubeVisual) {
  const body = tube.colors.butt;
  const line = tube.colors.base;

  if (tube.id === 'A') {
    const hypha: Curve = [[18, 132], [70, 128], [118, 88], [182, 46]];
    return (
      <g>
        {septateHypha([[92, 111], [96, 80], [84, 54], [96, 22]], 2.6, body, line, 4, 0.2)}
        {septateHypha(hypha, 3.2, body, line, 7)}
        {[0.08, 0.17, 0.26, 0.35, 0.52, 0.61, 0.7, 0.79, 0.88].map((t, index) => {
          const p = curvePoint(hypha, t);
          const side = index % 2 ? 1 : -1;
          const angle = p.angle + (side === 1 ? 90 : -90);
          return (
            <path
              key={t}
              d="M 0 0 L 4 -1 C 8 -5.4, 16 -4.6, 16 0 C 16 4.6, 8 5.4, 4 1 Z"
              fill={body}
              stroke={line}
              strokeWidth="1.2"
              transform={`translate(${round(p.x + p.nx * side * 3)} ${round(p.y + p.ny * side * 3)}) rotate(${round(angle)})`}
            />
          );
        })}
        {caption('microconidia along hyphae', line)}
      </g>
    );
  }

  if (tube.id === 'B') {
    const spindle: Curve = [[0, 58], [0, 20], [0, -20], [0, -58]];
    const half = (t: number) => 14.5 * Math.pow(Math.sin(Math.PI * (0.05 + 0.93 * t)), 1.15) + 0.8;
    const macroconidium = (x: number, y: number, angle: number) => (
      <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
        <line x1="0" y1="58" x2="0" y2="72" stroke={line} strokeWidth="3" />
        {/* rough wall */}
        {Array.from({ length: 19 }, (_, index) => {
          const t = 0.06 + index * 0.049;
          const p = curvePoint(spindle, t);
          const w = half(t);
          return <path key={index} d={`M ${round(w)} ${round(p.y)} l 4 -1.6 M ${round(-w)} ${round(p.y)} l -4 -1.6`} stroke={line} strokeWidth="1.8" strokeLinecap="round" />;
        })}
        <path d={ribbon(spindle, half)} fill={body} fillOpacity="0.6" stroke={line} strokeWidth="3" strokeLinejoin="round" />
        {[0.2, 0.32, 0.44, 0.56, 0.68, 0.8].map((t) => <line key={t} x1={-round(half(t))} x2={round(half(t))} y1={round(curvePoint(spindle, t).y)} y2={round(curvePoint(spindle, t).y)} stroke={line} strokeWidth="1.4" />)}
      </g>
    );
    return (
      <g>
        {macroconidium(64, 82, -14)}
        {macroconidium(132, 92, 16)}
        {caption('rough wall, pointed ends', line, 182)}
      </g>
    );
  }

  const club: Curve = [[0, 38], [0, 12], [0, -14], [0, -38]];
  const half = (t: number) => (3 + 11 * Math.pow(t, 0.9)) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 9)));
  const macroconidium = (x: number, y: number, angle: number) => (
    <g key={`${x}-${angle}`} transform={`translate(${x} ${y}) rotate(${angle}) translate(0 -38)`}>
      <path d={ribbon(club, half)} fill={body} fillOpacity="0.6" stroke={line} strokeWidth="2" strokeLinejoin="round" />
      {[0.32, 0.54, 0.76].map((t) => <line key={t} x1={-round(half(t))} x2={round(half(t))} y1={round(curvePoint(club, t).y)} y2={round(curvePoint(club, t).y)} stroke={line} strokeWidth="1.3" />)}
    </g>
  );

  return (
    <g>
      {septateHypha([[20, 150], [66, 136], [120, 150], [180, 128]], 3.2, body, line, 7)}
      {macroconidium(72, 140, -40)}
      {macroconidium(72, 140, -4)}
      {macroconidium(72, 140, 32)}
      {macroconidium(140, 140, -10)}
      {macroconidium(140, 140, 28)}
      {caption('smooth, rounded clubs', line, 180)}
    </g>
  );
}

type HeadOptions = {
  cx: number;
  cy: number;
  vesicle: number;
  from: number;
  to: number;
  count: number;
  // Two rows: a metula sits between the vesicle and each phialide.
  twoRows: boolean | ((index: number) => boolean);
  column?: boolean;
  chain: number;
  spore: number;
  sporeFill: string;
};

const conidialHead = (body: string, line: string, options: HeadOptions) => {
  const { cx, cy, vesicle, from, to, count, twoRows, column, chain, spore, sporeFill } = options;
  const parts = Array.from({ length: count }, (_, index) => {
    const degrees = from + ((to - from) * index) / (count - 1);
    const angle = (degrees * Math.PI) / 180;
    const hasMetula = typeof twoRows === 'function' ? twoRows(index) : twoRows;
    const metula = hasMetula ? 11 : 0;
    const at = (distance: number): Point => [cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance];
    const tipDistance = vesicle + metula + 12;
    const tip = at(tipDistance);
    const spores = Array.from({ length: chain }, (_step, step): Point => {
      const distance = spore * (1.1 + step * 1.9);
      if (!column) return at(tipDistance + distance);
      // Chains turn upward and run side by side, which makes the column.
      return [tip[0] + (cx - tip[0]) * 0.1 * Math.min(step, 3), tip[1] - distance];
    });

    return (
      <g key={index}>
        {hasMetula && (
          <rect x={round(cx + vesicle)} y={round(cy - 2.6)} width="10.5" height="5.2" rx="2" fill={body} stroke={line} strokeWidth="1" transform={`rotate(${round(degrees)} ${cx} ${cy})`} />
        )}
        <path
          d={`M ${round(cx + vesicle + metula)} ${round(cy - 2)} C ${round(cx + vesicle + metula + 5)} ${round(cy - 3.6)}, ${round(cx + vesicle + metula + 8)} ${round(cy - 1.4)}, ${round(cx + tipDistance)} ${round(cy - 0.8)} V ${round(cy + 0.8)} C ${round(cx + vesicle + metula + 8)} ${round(cy + 1.4)}, ${round(cx + vesicle + metula + 5)} ${round(cy + 3.6)}, ${round(cx + vesicle + metula)} ${round(cy + 2)} Z`}
          fill={tintOf(line)}
          stroke={line}
          strokeWidth="0.9"
          transform={`rotate(${round(degrees)} ${cx} ${cy})`}
        />
        {spores.map(([x, y], step) => <circle key={step} cx={round(x)} cy={round(y)} r={spore} fill={sporeFill} stroke={line} strokeWidth="0.7" />)}
      </g>
    );
  });

  return <g>{parts}</g>;
};

// Phialides stay pale so the row next to the vesicle can be told apart.
const tintOf = (line: string) => (line === '#33291a' ? '#efe6cf' : '#f7f3e4');

const conidiophore = (body: string, line: string, cx: number, cy: number, vesicle: number, bottom: number, flask = false) => (
  <path
    d={flask
      ? `M ${cx - 5} ${bottom} L ${cx - 5} ${cy + vesicle * 1.7} C ${cx - 6} ${cy + vesicle}, ${cx - vesicle} ${cy + vesicle * 0.6}, ${cx - vesicle} ${cy} A ${vesicle} ${vesicle} 0 0 1 ${cx + vesicle} ${cy} C ${cx + vesicle} ${cy + vesicle * 0.6}, ${cx + 6} ${cy + vesicle}, ${cx + 5} ${cy + vesicle * 1.7} L ${cx + 5} ${bottom} Z`
      : `M ${cx - 4.6} ${bottom} L ${cx - 4.6} ${round(cy + Math.sqrt(vesicle * vesicle - 21))} A ${vesicle} ${vesicle} 0 1 1 ${cx + 4.6} ${round(cy + Math.sqrt(vesicle * vesicle - 21))} L ${cx + 4.6} ${bottom} Z`}
    fill={body}
    fillOpacity="0.62"
    stroke={line}
    strokeWidth="1.8"
    strokeLinejoin="round"
  />
);

const fumigatusHead = (body: string, line: string, cx: number, cy: number, bottom: number) => (
  <g>
    {conidialHead(body, line, { cx, cy, vesicle: 17, from: -156, to: -24, count: 10, twoRows: false, column: true, chain: 7, spore: 3, sporeFill: '#6f9c94' })}
    {conidiophore(body, line, cx, cy, 17, bottom, true)}
  </g>
);

function aspergillusFumigatusShapes(tube: TubeVisual) {
  const body = tube.colors.butt;
  const line = tube.colors.base;

  if (tube.id === 'A') {
    return (
      <g>
        {septateHypha([[88, 92], [116, 68], [138, 50], [152, 22]], 4.2, body, line, 4, 0.2)}
        {septateHypha([[134, 58], [150, 54], [166, 50], [182, 50]], 3.8, body, line, 3, 0.25)}
        {septateHypha([[60, 120], [84, 118], [112, 126], [146, 112]], 4.2, body, line, 4, 0.2)}
        {septateHypha([[22, 156], [60, 122], [98, 96], [104, 28]], 4.6, body, line, 7)}
        {caption('septate, branches near 45 degrees', line)}
      </g>
    );
  }

  return (
    <g>
      {fumigatusHead(body, line, 100, 92, 164)}
      {caption('one row, upper part only', line, 182)}
    </g>
  );
}

function aspergillusComparisonShapes(tube: TubeVisual) {
  const body = tube.colors.butt;
  const line = tube.colors.base;

  if (tube.id === 'A') {
    return (
      <g>
        {fumigatusHead(body, line, 100, 92, 164)}
        {caption('one row, column upward', line, 182)}
      </g>
    );
  }

  if (tube.id === 'B') {
    return (
      <g>
        {conidialHead(body, line, { cx: 100, cy: 82, vesicle: 21, from: -252, to: 72, count: 22, twoRows: true, chain: 3, spore: 3.8, sporeFill: '#2b2118' })}
        {conidiophore(body, line, 100, 82, 21, 170)}
        {caption('two rows, all around, black', line, 184)}
      </g>
    );
  }

  if (tube.id === 'C') {
    return (
      <g>
        {conidialHead(body, line, { cx: 100, cy: 80, vesicle: 21, from: -238, to: 58, count: 19, twoRows: (index) => index > 9, chain: 3, spore: 3.6, sporeFill: '#b5b04a' })}
        {conidiophore(body, line, 100, 80, 21, 170)}
        {[108, 116, 124, 132, 140, 148, 156, 164].map((y, index) => (
          <g key={y}>{dots([[94, y], [106, y + 3], [index % 2 ? 98 : 102, y + 1]], 1.5, line)}</g>
        ))}
        {caption('one or two rows, rough stalk', line, 184)}
      </g>
    );
  }

  return (
    <g>
      {conidialHead(body, line, { cx: 72, cy: 92, vesicle: 11, from: -160, to: -20, count: 8, twoRows: true, column: true, chain: 8, spore: 2.5, sporeFill: '#c08a55' })}
      {conidiophore(body, line, 72, 92, 11, 156, true)}
      {septateHypha([[22, 156], [76, 164], [128, 148], [182, 154]], 3.4, body, line, 7)}
      {/* accessory conidia sit singly, straight on the hypha */}
      {([[108, 145, -1], [130, 141, -1], [152, 140, -1], [142, 161, 1], [172, 143, -1]] as Array<[number, number, number]>).map(([x, y, side]) => (
        <circle key={x} cx={x} cy={y + side} r="6.4" fill={body} fillOpacity="0.85" stroke={line} strokeWidth="1.3" />
      ))}
      <text x="142" y="112" textAnchor="middle" fill={line} fontSize="8" fontFamily="sans-serif">
        <tspan>single</tspan>
        <tspan x="142" dy="10">aleurioconidia</tspan>
      </text>
      {caption('two rows, tight column', line, 184)}
    </g>
  );
}

/* ---------- Virology ---------- */

function herpesvirusShapes(tube: TubeVisual) {
  const body = tube.colors.butt;
  const line = tube.colors.base;
  const cell = <path d="M 34 86 C 34 50, 66 30, 104 32 C 144 32, 170 56, 168 92 C 168 130, 136 152, 98 150 C 60 150, 32 124, 34 86 Z" fill={body} fillOpacity="0.36" stroke={line} strokeWidth="2" />;

  if (tube.id === 'A') {
    return (
      <g>
        {cell}
        {([[72, 66], [108, 58], [140, 82], [62, 102], [96, 96], [128, 118], [90, 128]] as Point[]).map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <ellipse cx={x} cy={y} rx="15" ry="13" fill={body} fillOpacity="0.8" stroke={line} strokeWidth="1.6" />
            {dots(scatter(7, x + y, x, y, 9), 1.3, line, 0.5)}
          </g>
        ))}
        {caption('many nuclei in one cell', line)}
      </g>
    );
  }

  if (tube.id === 'B') {
    return (
      <g>
        {cell}
        {/* nuclei share flat faces where they press together */}
        <g fill={body} fillOpacity="0.85" stroke={line} strokeWidth="2" strokeLinejoin="round">
          <path d="M 96 88 L 90 50 C 76 44, 56 54, 52 74 C 50 82, 52 90, 56 94 Z" />
          <path d="M 100 86 L 94 49 C 112 40, 136 46, 146 64 L 128 84 Z" />
          <path d="M 131 87 L 149 67 C 158 82, 156 104, 142 116 L 122 106 Z" />
          <path d="M 97 92 L 57 98 C 56 116, 70 132, 88 134 L 104 112 Z" />
          <path d="M 101 91 L 127 88 L 118 108 L 107 110 Z" />
          <path d="M 108 114 L 120 110 L 139 120 C 130 134, 108 140, 92 134 Z" />
        </g>
        {caption('nuclei pressed into each other', line)}
      </g>
    );
  }

  return (
    <g>
      {cell}
      {([[76, 72, 25, 22], [126, 78, 24, 25], [94, 120, 26, 20]] as Array<[number, number, number, number]>).map(([x, y, rx, ry]) => (
        <g key={x}>
          {/* pale ground-glass center, dark rim, and no central body */}
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="#fbf4f5" fillOpacity="0.92" stroke={line} strokeWidth="5" />
          {dots(ring(13, 0, 0, 1, x).map(([dx, dy]): Point => [round(x + dx * (rx - 2)), round(y + dy * (ry - 2))]), 2.4, line)}
        </g>
      ))}
      {caption('dark rim, clear center', line)}
    </g>
  );
}

const redrawnRenderers: Partial<Record<VisualType, (tube: TubeVisual) => React.ReactNode>> = {
  'microscope-plasmodium': plasmodiumFalciparumShapes,
  'microscope-trypanosoma': trypanosomaShapes,
  'microscope-toxoplasma': toxoplasmaShapes,
  'microscope-taenia-scolex': taeniaScolexShapes,
  'microscope-entamoeba': entamoebaHistolyticaShapes,
  'microscope-dientamoeba': dientamoebaShapes,
  'microscope-microfilaria': microfilariaShapes,
  'microscope-clonorchis': clonorchisShapes,
  'microscope-operculated-eggs': operculatedPanelShapes,
  'microscope-fasciola': fasciolaShapes,
  'microscope-diphyllobothrium': diphyllobothriumShapes,
  'microscope-paragonimus': paragonimusShapes,
  'mycology-coccidioides': coccidioidesShapes,
  'mycology-dermatophyte-panel': dermatophyteShapes,
  'mycology-aspergillus-fumigatus': aspergillusFumigatusShapes,
  'mycology-aspergillus-comparison': aspergillusComparisonShapes,
  'virology-herpesvirus-cpe': herpesvirusShapes
};

export function renderRedrawnVisual(tube: TubeVisual, visualType: VisualType) {
  const shapes = redrawnRenderers[visualType];
  return shapes ? renderCard(tube, visualType, shapes(tube)) : null;
}
