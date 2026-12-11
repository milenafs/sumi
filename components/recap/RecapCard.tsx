import type { Ref } from 'react';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text,
} from 'react-native-svg';

import {
  EYE_H,
  EYE_LEFT,
  EYE_RIGHT,
  EYE_W,
  EYE_Y,
  GHOST_BODY,
} from '@/components/empty/AnimatedGhost';
import { Fonts, Palette, StatusPalette } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { WEEKDAY_NAMES } from '@/lib/date';
import { formatFaults } from '@/lib/faults';
import type { Recap, RecapSubject } from '@/lib/recap';

/** The card is drawn on a 360 × 640 grid — a 9:16 story — and scaled to `width`. */
const W = 360;
const H = 640;
const PAD = 20;
const CARDS_TOP = 228;
const CARD_HEIGHT = 82;
const TILE_HEIGHT = 70;
const GAP = 8;
/** About how many characters of a subject's name fit on one line of a card. */
const NAME_LINE = 30;

export type RecapCardProps = {
  recap: Recap;
  /** e.g. "2º semestre de 2026", under the title. */
  period: string;
  width: number;
  ref?: Ref<Svg>;
};

const cut = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

/** Breaks a name into at most `lines` lines of about `max` characters, at spaces. */
function wrap(text: string, max: number, lines: number): string[] {
  const out: string[] = [];
  let line = '';
  const words = text.trim().split(/\s+/);
  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const next = line ? `${line} ${word}` : word;
    if (next.length <= max || !line) {
      line = next;
      continue;
    }
    if (out.length === lines - 1) {
      out.push(cut(`${line} ${words.slice(i).join(' ')}`, max));
      return out;
    }
    out.push(line);
    line = word;
  }
  if (line) out.push(cut(line, max));
  return out.slice(0, lines);
}

const faultsLabel = (faults: number) =>
  `${formatFaults(faults)} ${faults === 1 ? 'falta' : 'faltas'}`;

/**
 * The Sumi ghost, the same shape as on the empty screens (AnimatedGhost) but
 * white with a face in the theme colour — the app icon's colours — so it
 * stands out on the card. `x`, `y` is its top-left corner; `size` its width.
 */
function Ghost({ x, y, size }: { x: number; y: number; size: number }) {
  const theme = useTheme();
  const s = size / 760;
  return (
    <G>
      <Ellipse
        cx={x + size / 2}
        cy={y + 820 * s + 8}
        rx={size * 0.3}
        ry={4}
        fill="#000000"
        fillOpacity={0.15}
      />
      <G transform={`translate(${x - 120 * s} ${y - 80 * s}) scale(${s})`}>
        <Path d={GHOST_BODY} fill="#ffffff" />
        <Rect
          x={EYE_LEFT - EYE_W / 2}
          y={EYE_Y - EYE_H / 2}
          width={EYE_W}
          height={EYE_H}
          rx={EYE_W / 2}
          fill={theme.brandDeep}
        />
        <Rect
          x={EYE_RIGHT - EYE_W / 2}
          y={EYE_Y - EYE_H / 2}
          width={EYE_W}
          height={EYE_H}
          rx={EYE_W / 2}
          fill={theme.brandDeep}
        />
        <Path
          d="M430 575 Q500 645 570 575"
          stroke={theme.brandDeep}
          strokeWidth={30}
          strokeLinecap="round"
          fill="none"
        />
      </G>
      {/* A few sparkles around it. */}
      <Circle cx={x - 4} cy={y + 14} r={3} fill="#ffffff" fillOpacity={0.8} />
      <Circle cx={x + size + 6} cy={y + 30} r={2.5} fill="#ffffff" fillOpacity={0.6} />
      <Circle cx={x + 8} cy={y - 6} r={1.8} fill="#ffffff" fillOpacity={0.6} />
    </G>
  );
}

/** A white card for one subject: role, code, full name, attendance. */
function SubjectCard({
  label,
  color,
  subject,
  y,
}: {
  label: string;
  color: string;
  subject: RecapSubject;
  y: number;
}) {
  const name = wrap(subject.name, NAME_LINE, 2);
  const left = PAD + 16;
  const right = W - PAD - 16;
  return (
    <G>
      <Rect x={PAD} y={y} width={W - PAD * 2} height={CARD_HEIGHT} rx={16} fill={Palette.surface} />
      <Text
        x={left}
        y={y + 20}
        fill={color}
        fontFamily={Fonts.semibold}
        fontSize={9}
        letterSpacing={1.5}>
        {label}
      </Text>
      <Text x={left} y={y + 40} fill="#1e1e1e" fontFamily={Fonts.bold} fontSize={15}>
        {subject.code}
      </Text>
      {name.map((line, index) => (
        <Text
          key={index}
          x={left}
          y={y + 56 + index * 14}
          fill="#1e1e1e"
          fillOpacity={0.6}
          fontFamily={Fonts.regular}
          fontSize={11}>
          {line}
        </Text>
      ))}
      <Text
        x={right}
        y={y + 48}
        textAnchor="end"
        fill={color}
        fontFamily={Fonts.bold}
        fontSize={26}>
        {`${subject.attendancePct}%`}
      </Text>
      <Text
        x={right}
        y={y + 64}
        textAnchor="end"
        fill="#1e1e1e"
        fillOpacity={0.5}
        fontFamily={Fonts.regular}
        fontSize={10}>
        {faultsLabel(subject.faults)}
      </Text>
    </G>
  );
}

/** A translucent tile with one number and what it means. */
function Tile({ x, y, value, label }: { x: number; y: number; value: string; label: string }) {
  const width = (W - PAD * 2 - GAP) / 2;
  return (
    <G>
      <Rect
        x={x}
        y={y}
        width={width}
        height={TILE_HEIGHT}
        rx={14}
        fill="#ffffff"
        fillOpacity={0.14}
      />
      <Text x={x + 14} y={y + 33} fill="#ffffff" fontFamily={Fonts.bold} fontSize={22}>
        {value}
      </Text>
      <Text
        x={x + 14}
        y={y + 53}
        fill="#ffffff"
        fillOpacity={0.75}
        fontFamily={Fonts.regular}
        fontSize={10}>
        {label}
      </Text>
    </G>
  );
}

/**
 * The shareable "Meu semestre" image: overall attendance with the ghost, the
 * subject with the most and the one with the least attendance, and a few
 * numbers. Plain SVG, so `svgToPng` can rasterise exactly what is on screen.
 * The background is square-cornered on purpose: rounded corners would turn
 * transparent in the PNG.
 */
export function RecapCard({ recap, period, width, ref }: RecapCardProps) {
  const theme = useTheme();
  const count = recap.subjects.length;
  const best = recap.mostAttended;
  // Only worth a card when it differs from the best one.
  const worst =
    recap.leastAttended && best && recap.leastAttended.attendancePct < best.attendancePct
      ? recap.leastAttended
      : undefined;

  const cards: { label: string; color: string; subject: RecapSubject }[] = [];
  if (best) {
    cards.push({
      label: count === 1 ? 'SUA MATÉRIA' : worst ? 'MAIOR PRESENÇA' : 'PRESENÇA EM TODAS',
      color: StatusPalette.green,
      subject: best,
    });
  }
  if (worst) cards.push({ label: 'MENOR PRESENÇA', color: Palette.danger, subject: worst });

  const tilesTop = CARDS_TOP + Math.max(1, cards.length) * (CARD_HEIGHT + GAP) + 8;
  const tileWidth = (W - PAD * 2 - GAP) / 2;
  const tiles: [string, string][] = [
    [`${recap.hoursAttended}h`, 'em sala de aula'],
    [
      String(recap.classesAttended),
      recap.classesAttended === 1 ? 'aula assistida' : 'aulas assistidas',
    ],
    [
      formatFaults(recap.totalFaults),
      recap.totalFaults === 1 ? 'falta no total' : 'faltas no total',
    ],
    recap.skipDay
      ? [WEEKDAY_NAMES[recap.skipDay.weekday], 'dia favorito pra faltar']
      : [String(recap.perfect.length), 'matérias sem faltas'],
  ];

  return (
    <Svg ref={ref} width={width} height={(width * H) / W} viewBox={`0 0 ${W} ${H}`}>
      <Defs>
        <LinearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={theme.brandDeep} />
          <Stop offset="1" stopColor={theme.brand} />
        </LinearGradient>
      </Defs>

      <Rect x={0} y={0} width={W} height={H} fill="url(#bg)" />
      <Circle cx={320} cy={120} r={110} fill="#ffffff" fillOpacity={0.07} />
      <Circle cx={10} cy={610} r={110} fill="#ffffff" fillOpacity={0.06} />

      <Text x={28} y={48} fill="#ffffff" fontFamily={Fonts.bold} fontSize={20}>
        sumi
      </Text>
      <Text
        x={W - 28}
        y={46}
        textAnchor="end"
        fill="#ffffff"
        fillOpacity={0.75}
        fontFamily={Fonts.semibold}
        fontSize={10}
        letterSpacing={2}>
        MEU SEMESTRE
      </Text>
      <Text
        x={W - 28}
        y={62}
        textAnchor="end"
        fill="#ffffff"
        fillOpacity={0.6}
        fontFamily={Fonts.regular}
        fontSize={10}>
        {period}
      </Text>

      <Ghost x={266} y={82} size={74} />

      <Text x={24} y={152} fill="#ffffff" fontFamily={Fonts.bold} fontSize={84}>
        {`${recap.overallPct}%`}
      </Text>
      <Text x={28} y={180} fill="#ffffff" fillOpacity={0.9} fontFamily={Fonts.medium} fontSize={15}>
        de presença no semestre
      </Text>
      <Text
        x={28}
        y={202}
        fill="#ffffff"
        fillOpacity={0.7}
        fontFamily={Fonts.regular}
        fontSize={12}>
        {`em ${count} ${count === 1 ? 'matéria' : 'matérias'}`}
      </Text>

      {cards.length === 0 ? (
        <G>
          <Rect
            x={PAD}
            y={CARDS_TOP}
            width={W - PAD * 2}
            height={CARD_HEIGHT}
            rx={16}
            fill={Palette.surface}
          />
          <Text
            x={W / 2}
            y={CARDS_TOP + CARD_HEIGHT / 2 + 4}
            textAnchor="middle"
            fill={Palette.muted}
            fontFamily={Fonts.regular}
            fontSize={12}>
            Nenhuma matéria neste semestre
          </Text>
        </G>
      ) : (
        cards.map((card, index) => (
          <SubjectCard
            key={card.label}
            label={card.label}
            color={card.color}
            subject={card.subject}
            y={CARDS_TOP + index * (CARD_HEIGHT + GAP)}
          />
        ))
      )}

      {tiles.map(([value, label], index) => (
        <Tile
          key={label}
          x={PAD + (index % 2) * (tileWidth + GAP)}
          y={tilesTop + Math.floor(index / 2) * (TILE_HEIGHT + GAP)}
          value={value}
          label={label}
        />
      ))}

      <Text
        x={W / 2}
        y={H - 20}
        textAnchor="middle"
        fill="#ffffff"
        fillOpacity={0.6}
        fontFamily={Fonts.regular}
        fontSize={9}
        letterSpacing={1}>
        feito com sumi · controle de faltas
      </Text>
    </Svg>
  );
}
