import React, { useEffect, useState } from 'react';

const TRI = [
  { id: '酸', x: 287, y: 112, r: 13, c: '#6a1f8a' },
  { id: '雙酮', x: 318, y: 138, r: 15, c: '#8a4aa8' },
  { id: '酮', x: 297, y: 185, r: 32, c: '#1f2577' },
  { id: '內酯', x: 358, y: 203, r: 18, c: '#4a55b8' },
  { id: '香豆素', x: 345, y: 232, r: 14, c: '#1f8f66' },
  { id: '倍半萜烯', x: 231, y: 232, r: 26, c: '#1e5078' },
  { id: '雙萜烯', x: 272, y: 240, r: 11, c: '#4a85ad' },
  { id: '氧化物', x: 388, y: 278, r: 25, c: '#7fc4e0' },
  { id: '含氮分子', x: 294, y: 268, r: 9, c: '#2a7f9a' },
  { id: '醚', x: 294, y: 306, r: 26, c: '#3b9bb8' },
  { id: '酯', x: 295, y: 338, r: 32, c: '#4db748' },
  { id: '醛', x: 194, y: 322, r: 32, c: '#d6d321' },
  { id: '倍半萜醇', x: 183, y: 398, r: 20, c: '#d1b548' },
  { id: '雙醇', x: 226, y: 412, r: 8, c: '#b89a2e' },
  { id: '氧化物SOL', x: 219, y: 389, r: 8, c: '#e6cf6e' },
  { id: '單萜烯', x: 431, y: 404, r: 41, c: '#3d5f2d' },
  { id: '含硫分子', x: 498, y: 433, r: 8, c: '#aaaaaa' },
  { id: '單萜醇', x: 128, y: 448, r: 32, c: '#dda013' },
  { id: '酚', x: 294, y: 463, r: 25, c: '#cc3a1e' },
  { id: '芳香醛', x: 255, y: 471, r: 8, c: '#e8795f' },
];

const TRI_LABEL = {
  氧化物: '氧化物',
  氧化物SOL: '氧化物(醇)',
};

const OUTER = [
  '倍半萜烯', '單萜醇', '倍半萜醇', '醚', '氧化物',
  '單萜醛', '單萜酮', '倍半萜酮', '酯', '酚',
  '芳香醛', '苯基酯', '內酯', '香豆素', '單萜烯',
];

const ORGANS = [
  '膽', '肝', '肺', '大腸', '胃', '脾',
  '心', '小腸', '膀胱', '腎', '心包', '三焦',
];

const PATTERNS = [
  '陰虛', '氣鬱', '氣虛', '痰濕',
  '陽虛', '血瘀', '血虛', '濕熱',
];

const CLASS_MAP = {
  倍半萜烯: { tri: '倍半萜烯', petal: '倍半萜烯' },
  雙萜烯: { tri: '雙萜烯' },
  單萜烯: { tri: '單萜烯', petal: '單萜烯' },
  單萜醇: { tri: '單萜醇', petal: '單萜醇' },
  倍半萜醇: { tri: '倍半萜醇', petal: '倍半萜醇' },
  雙萜醇: { tri: '雙醇' },
  雙醇: { tri: '雙醇' },
  單萜醛: { tri: '醛', petal: '單萜醛' },
  倍半萜醛: { tri: '醛', petal: '單萜醛' },
  醛: { tri: '醛', petal: '單萜醛' },
  芳香醛: { tri: '芳香醛', petal: '芳香醛' },
  單萜酮: { tri: '酮', petal: '單萜酮' },
  倍半萜酮: { tri: '酮', petal: '倍半萜酮' },
  雙酮: { tri: '雙酮' },
  酮: { tri: '酮', petal: '單萜酮' },
  酚: { tri: '酚', petal: '酚' },
  醚: { tri: '醚', petal: '醚' },
  酯: { tri: '酯', petal: '酯' },
  苯基酯: { tri: '酯', petal: '苯基酯' },
  內酯: { tri: '內酯', petal: '內酯' },
  香豆素: { tri: '香豆素', petal: '香豆素' },
  酸: { tri: '酸' },
  氧化物: { tri: '氧化物', petal: '氧化物' },
  氧化物SOL: { tri: '氧化物SOL' },
  含氮分子: { tri: '含氮分子' },
  含硫分子: { tri: '含硫分子' },
};

const NAMES = Object.keys(CLASS_MAP).sort(
  (a, b) => b.length - a.length
);

const CHART_OPTIONS = [
  { id: 'donut', label: '圓餅圖', caption: '各化學類別占比' },
  { id: 'triangle', label: '金字塔圖', caption: '圓越大，代表該類成分比例越高' },
  { id: 'lotus', label: '蓮花圖', caption: '外層為化學類別，中層為歸經，內層為體質' },
];

const PRINT_KEY = 'oil-chart-print';
const DEFAULT_PRINT = ['donut'];

function readPrintSelection() {
  if (typeof window === 'undefined') return DEFAULT_PRINT;

  try {
    const saved = JSON.parse(
      window.localStorage.getItem(PRINT_KEY)
    );

    if (Array.isArray(saved)) {
      return saved.filter((id) =>
        CHART_OPTIONS.some((option) => option.id === id)
      );
    }
  } catch {
    // ignore
  }

  return DEFAULT_PRINT;
}

function normalizeName(raw) {
  return String(raw)
    .replace(/[\s類]/g, '')
    .replace(/帖/g, '萜');
}

function asString(value) {
  if (Array.isArray(value)) return value.join('、');

  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }

  return '';
}

function parseChemistry({ data, text, tags }) {
  const found = new Map();

  const add = (name, pct) => {
    const prev = found.get(name);

    if (pct == null) {
      found.set(name, prev ?? null);
    } else {
      found.set(name, (prev || 0) + pct);
    }
  };

  if (data && typeof data === 'object') {
    Object.entries(data).forEach(([key, value]) => {
      const name = normalizeName(key);
      const num = parseFloat(value);

      if (CLASS_MAP[name]) {
        add(name, Number.isFinite(num) ? num : null);
      }
    });
  }

  if (found.size === 0 && text) {
    let rest = String(text)
      .replace(/％/g, '%')
      .replace(/帖/g, '萜');

    NAMES.forEach((name) => {
      const re = new RegExp(
        `${name}類?[^\\d\\n%]{0,3}(\\d+(?:\\.\\d+)?)\\s*%`,
        'g'
      );

      rest = rest.replace(re, (match, pct) => {
        add(name, parseFloat(pct));
        return ' ';
      });
    });
  }

  if (found.size === 0) {
    tags.forEach((tag) => {
      const name = normalizeName(tag);

      if (CLASS_MAP[name]) add(name, null);
    });
  }

  return found;
}

function mergeValue(map, key, pct) {
  if (!map.has(key)) {
    map.set(key, pct);
    return;
  }

  const prev = map.get(key);

  if (prev == null && pct == null) {
    map.set(key, null);
  } else {
    map.set(key, (prev || 0) + (pct || 0));
  }
}

function buildChartData({
  chemistryText,
  chemistryData,
  chemicalTag,
}) {
  const tags = asString(chemicalTag)
    .split(/[、,，;；/／\n]+/)
    .map((tag) => tag.trim())
    .filter(Boolean);

  const found = parseChemistry({
    data: chemistryData,
    text: asString(chemistryText),
    tags,
  });

  const triValues = new Map();
  const petalValues = new Map();

  found.forEach((pct, name) => {
    const mapping = CLASS_MAP[name];

    if (mapping.tri) mergeValue(triValues, mapping.tri, pct);
    if (mapping.petal) mergeValue(petalValues, mapping.petal, pct);
  });

  return { found, triValues, petalValues };
}

function splitLabel(text) {
  if (text.length >= 4) {
    const half = Math.ceil(text.length / 2);
    return [text.slice(0, half), text.slice(half)];
  }

  return [text];
}

function polar(cx, cy, radius, angle) {
  const rad = (angle * Math.PI) / 180;

  return {
    x: cx + radius * Math.sin(rad),
    y: cy - radius * Math.cos(rad),
  };
}

function petalPath(a, b, n) {
  const w = Math.sin(Math.PI / n) * ((a + b) / 2) * 1.15;
  const len = b - a;

  return [
    `M0,${-a}`,
    `C${w},${-a - len * 0.25} ${w},${-b + len * 0.3} 0,${-b}`,
    `C${-w},${-b + len * 0.3} ${-w},${-a - len * 0.25} 0,${-a}Z`,
  ].join(' ');
}

function roundPct(value) {
  return Math.round(value * 10) / 10;
}

function Donut({ values }) {
  const entries = TRI.filter((dot) => values.has(dot.id)).map(
    (dot) => ({
      id: dot.id,
      name: TRI_LABEL[dot.id] || dot.id,
      color: dot.c,
      pct: values.get(dot.id),
    })
  );

  if (entries.length === 0) {
    return (
      <p className="oil-chart-empty">
        尚無化學類別資料
      </p>
    );
  }

  const equalMode = entries.some((entry) => entry.pct == null);

  let slices;

  if (equalMode) {
    slices = entries.map((entry) => ({
      ...entry,
      weight: 1,
      showPct: false,
    }));
  } else {
    slices = entries
      .map((entry) => ({
        ...entry,
        weight: entry.pct,
        showPct: true,
      }))
      .sort((a, b) => b.weight - a.weight);

    const sum = slices.reduce((total, s) => total + s.weight, 0);

    if (sum < 99.5) {
      slices.push({
        id: 'other',
        name: '其他／未標示',
        color: '#c9cdc7',
        pct: 100 - sum,
        weight: 100 - sum,
        showPct: true,
      });
    }
  }

  const total = slices.reduce((sum, s) => sum + s.weight, 0);
  const cx = 150;
  const cy = 150;
  const radius = 100;
  const circumference = 2 * Math.PI * radius;
  const gap = slices.length > 1 ? 2.5 : 0;

  let offset = 0;

  const top = slices[0];

  return (
    <div className="oil-donut">
      <svg
        viewBox="0 0 300 300"
        role="img"
        aria-label="化學類別占比圓餅圖"
        className="oil-chart-svg oil-donut-svg"
      >
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="var(--c-soft)"
          strokeWidth="46"
        />

        {slices.map((slice) => {
          const length = (slice.weight / total) * circumference;
          const dash = Math.max(length - gap, 0.5);
          const currentOffset = offset;

          offset += length;

          return (
            <circle
              key={slice.id}
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={slice.color}
              strokeWidth="46"
              strokeDasharray={`${dash} ${circumference}`}
              strokeDashoffset={-currentOffset}
              transform={`rotate(-90 ${cx} ${cy})`}
            />
          );
        })}

        <text
          x={cx}
          y={equalMode ? cy + 8 : cy - 2}
          textAnchor="middle"
          fontSize={equalMode ? 30 : 20}
          fontWeight="600"
          fill="var(--c-text)"
        >
          {equalMode ? `${entries.length} 類` : top.name}
        </text>

        {!equalMode && (
          <text
            x={cx}
            y={cy + 30}
            textAnchor="middle"
            fontSize="26"
            fontWeight="600"
            fill="var(--c-accent)"
          >
            {`${roundPct(top.pct)}%`}
          </text>
        )}
      </svg>

      <ul className="oil-legend">
        {slices.map((slice) => (
          <li key={slice.id} className="oil-legend-item">
            <span
              className="oil-legend-swatch"
              style={{ backgroundColor: slice.color }}
            />

            <span className="oil-legend-name">
              {slice.name}
            </span>

            {slice.showPct && (
              <span className="oil-legend-value">
                {`${roundPct(slice.pct)}%`}
              </span>
            )}
          </li>
        ))}
      </ul>

      {equalMode && (
        <p className="oil-chart-note">
          此精油僅標示化學類別，尚未提供各類比例。
        </p>
      )}
    </div>
  );
}

function Ring({
  items,
  startAngle,
  step,
  inner,
  outer,
  labelRadius,
  fontSize,
  activeFill,
  getState,
  cx,
  cy,
}) {
  return (
    <g>
      {items.map((label, index) => {
        const angle = startAngle + index * step;
        const state = getState(label);
        const active = state.active;
        const pos = polar(cx, cy, labelRadius, angle);
        const lines = splitLabel(label);

        return (
          <g key={label}>
            <path
              d={petalPath(inner, outer, items.length)}
              transform={`translate(${cx} ${cy}) rotate(${angle})`}
              fill={active ? activeFill : 'var(--c-soft)'}
              fillOpacity={active ? state.opacity : 1}
              stroke={active ? activeFill : 'var(--c-border)'}
              strokeWidth="1.5"
            />

            <text
              x={pos.x}
              y={pos.y}
              textAnchor="middle"
              fontSize={fontSize}
              fontWeight={active ? 600 : 400}
              fill={active ? 'var(--c-text)' : 'var(--c-muted)'}
              opacity={active ? 1 : 0.7}
            >
              {lines.map((line, i) => (
                <tspan
                  key={i}
                  x={pos.x}
                  dy={
                    i === 0
                      ? lines.length > 1
                        ? -fontSize * 0.45
                        : fontSize * 0.35
                      : fontSize * 1.1
                  }
                >
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function Triangle({ values }) {
  return (
    <svg
      viewBox="0 0 600 570"
      role="img"
      aria-label="化學類別分布圖"
      className="oil-chart-svg"
    >
      <polygon
        points="297,50 30,505 565,505"
        fill="none"
        stroke="#2f6b3f"
        strokeWidth="7"
        strokeLinejoin="round"
        opacity="0.85"
      />

      <g fill="var(--c-accent)" fontWeight="600">
        <text x="14" y="285" fontSize="26">發炎</text>
        <text x="14" y="312" fontSize="14" fontWeight="400">
          (情感)
        </text>

        <text x="586" y="285" fontSize="26" textAnchor="end">
          硬化
        </text>
        <text
          x="586"
          y="312"
          fontSize="14"
          fontWeight="400"
          textAnchor="end"
        >
          (精神)
        </text>

        <text x="297" y="545" fontSize="26" textAnchor="middle">
          感染
        </text>
        <text
          x="297"
          y="565"
          fontSize="13"
          fontWeight="400"
          textAnchor="middle"
        >
          (身體)
        </text>
      </g>

      {TRI.map((dot) => {
        const has = values.has(dot.id);
        const pct = values.get(dot.id);
        const radius = has
          ? pct == null
            ? 16
            : 8 + Math.sqrt(Math.min(pct, 100) / 100) * 50
          : dot.r * 0.55;

        const name = TRI_LABEL[dot.id] || dot.id;

        return (
          <g key={dot.id}>
            <circle
              cx={dot.x}
              cy={dot.y}
              r={radius}
              fill={dot.c}
              fillOpacity={has ? 0.92 : 0.16}
            />

            <text
              x={dot.x}
              y={dot.y + radius + 12}
              textAnchor="middle"
              fontSize="11"
              fontWeight={has ? 600 : 400}
              fill="var(--c-text)"
              opacity={has ? 1 : 0.4}
              stroke="var(--c-surface)"
              strokeWidth="3"
              paintOrder="stroke"
            >
              {name}
              {has && pct != null ? ` ${roundPct(pct)}%` : ''}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Lotus({ petalValues, meridian, constitution }) {
  const cx = 310;
  const cy = 310;

  const meridianText = String(meridian || '');
  const hasPericardium = meridianText.includes('心包');
  const meridianRest = meridianText.replace(/心包/g, '');

  const organActive = (label) => {
    if (label === '心包') return hasPericardium;
    return meridianRest.includes(label);
  };

  const constitutionText = String(constitution || '');

  return (
    <svg
      viewBox="0 0 620 620"
      role="img"
      aria-label="化學類別、歸經與體質對應圖"
      className="oil-chart-svg"
    >
      <Ring
        items={OUTER}
        startAngle={-10}
        step={24}
        inner={140}
        outer={300}
        labelRadius={236}
        fontSize={17}
        activeFill="#8fb35f"
        cx={cx}
        cy={cy}
        getState={(label) => {
          const has = petalValues.has(label);
          const pct = petalValues.get(label);

          return {
            active: has,
            opacity:
              pct == null
                ? 0.85
                : 0.45 + (Math.min(pct, 60) / 60) * 0.55,
          };
        }}
      />

      <Ring
        items={ORGANS}
        startAngle={0}
        step={30}
        inner={80}
        outer={215}
        labelRadius={168}
        fontSize={17}
        activeFill="#c9647e"
        cx={cx}
        cy={cy}
        getState={(label) => ({
          active: organActive(label),
          opacity: 0.85,
        })}
      />

      <Ring
        items={PATTERNS}
        startAngle={0}
        step={45}
        inner={42}
        outer={128}
        labelRadius={92}
        fontSize={15}
        activeFill="#e08fa8"
        cx={cx}
        cy={cy}
        getState={(label) => ({
          active: constitutionText.includes(label),
          opacity: 0.85,
        })}
      />

      <circle cx={cx} cy={cy} r="36" fill="var(--c-accent)" />

      <text
        x={cx}
        y={cy + 6}
        textAnchor="middle"
        fontSize="16"
        fontWeight="600"
        fill="var(--c-surface)"
      >
        本草
      </text>
    </svg>
  );
}

function ChartBody({ id, data, meridian, constitution }) {
  if (id === 'triangle') {
    return <Triangle values={data.triValues} />;
  }

  if (id === 'lotus') {
    return (
      <Lotus
        petalValues={data.petalValues}
        meridian={meridian}
        constitution={constitution}
      />
    );
  }

  return <Donut values={data.triValues} />;
}

const CHART_STYLES = `
  .oil-charts-root {
    --c-text: var(--oil-text, #283c32);
    --c-muted: var(--oil-muted, #657565);
    --c-soft: var(--oil-soft, #f0f3eb);
    --c-border: var(--oil-border, #dce2d7);
    --c-surface: var(--oil-surface, #fffdf8);
    --c-accent: var(--oil-accent, #405e4c);

    color: var(--c-text);
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .oil-charts-root .oil-chart-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px 20px;
    margin-bottom: 20px;
  }

  .oil-charts-root .oil-chart-tabs {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .oil-charts-root .oil-chart-tab {
    min-height: 38px;
    border: 1px solid var(--c-border);
    border-radius: 999px;
    padding: 7px 16px;
    background: var(--c-surface);
    color: var(--c-text);
    font-size: 13px;
    line-height: 1.4;
    cursor: pointer;
    transition:
      background-color 160ms ease,
      border-color 160ms ease;
  }

  .oil-charts-root .oil-chart-tab:hover {
    border-color: var(--c-accent);
  }

  .oil-charts-root .oil-chart-tab[aria-pressed='true'] {
    border-color: var(--c-accent);
    background: var(--c-accent);
    color: var(--c-surface);
    font-weight: 600;
  }

  .oil-charts-root .oil-chart-printpick {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 14px;
    color: var(--c-muted);
    font-size: 13px;
  }

  .oil-charts-root .oil-chart-printpick label {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    color: var(--c-text);
    cursor: pointer;
  }

  .oil-charts-root .oil-chart-figure {
    margin: 0 0 24px;
    text-align: center;
  }

  .oil-charts-root .oil-chart-figure[data-active='0'] {
    display: none;
  }

  .oil-charts-root .oil-chart-svg {
    display: block;
    width: 100%;
    max-width: 560px;
    height: auto;
    margin: 0 auto;
  }

  .oil-charts-root .oil-donut-svg {
    max-width: 320px;
  }

  .oil-charts-root .oil-legend {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
    gap: 8px 24px;
    max-width: 560px;
    margin: 18px auto 0;
    padding: 0;
    list-style: none;
    text-align: left;
  }

  .oil-charts-root .oil-legend-item {
    display: flex;
    align-items: center;
    gap: 8px;
    border-bottom: 1px solid var(--c-border);
    padding: 6px 2px;
    font-size: 14px;
    line-height: 1.5;
  }

  .oil-charts-root .oil-legend-swatch {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
    border-radius: 4px;
  }

  .oil-charts-root .oil-legend-name {
    min-width: 0;
    flex: 1;
    color: var(--c-text);
  }

  .oil-charts-root .oil-legend-value {
    color: var(--c-text);
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }

  .oil-charts-root .oil-chart-note,
  .oil-charts-root .oil-chart-empty {
    margin: 14px 0 0;
    color: var(--c-muted);
    font-size: 13px;
    line-height: 1.8;
  }

  .oil-charts-root .oil-chart-caption {
    margin-top: 10px;
    color: var(--c-muted);
    font-size: 13px;
    line-height: 1.8;
  }

  @media print {
    .oil-charts-root .oil-chart-controls {
      display: none !important;
    }

    .oil-charts-root .oil-chart-figure {
      display: none !important;
    }

    .oil-charts-root .oil-chart-figure[data-print='1'] {
      display: block !important;
      break-inside: avoid;
      page-break-inside: avoid;
    }

    .oil-charts-root .oil-chart-svg {
      max-width: 420px;
    }

    .oil-charts-root .oil-donut-svg {
      max-width: 280px;
    }
  }
`;

function hasAnyData(data, meridian, constitution) {
  const hasOrgan = ORGANS.some((organ) =>
    String(meridian || '').includes(organ)
  );

  const hasPattern = PATTERNS.some((pattern) =>
    String(constitution || '').includes(pattern)
  );

  return data.found.size > 0 || hasOrgan || hasPattern;
}

export function OilChartsForPrint({
  chemistryText,
  chemistryData,
  chemicalTag,
  meridian,
  constitution,
  selected,
}) {
  const ids = Array.isArray(selected)
    ? selected
    : readPrintSelection();

  const data = buildChartData({
    chemistryText,
    chemistryData,
    chemicalTag,
  });

  if (ids.length === 0 || !hasAnyData(data, meridian, constitution)) {
    return null;
  }

  return (
    <div className="oil-charts-root">
      <style>{CHART_STYLES}</style>

      {CHART_OPTIONS.filter((option) =>
        ids.includes(option.id)
      ).map((option) => (
        <figure
          key={option.id}
          className="oil-chart-figure"
          data-active="1"
          data-print="1"
        >
          <ChartBody
            id={option.id}
            data={data}
            meridian={meridian}
            constitution={constitution}
          />

          <figcaption className="oil-chart-caption">
            {`${option.label}：${option.caption}`}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export default function OilChemistryCharts({
  chemistryText,
  chemistryData,
  chemicalTag,
  meridian,
  constitution,
}) {
  const [view, setView] = useState('donut');
  const [printIds, setPrintIds] = useState(readPrintSelection);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PRINT_KEY,
        JSON.stringify(printIds)
      );
    } catch {
      // ignore
    }
  }, [printIds]);

  const data = buildChartData({
    chemistryText,
    chemistryData,
    chemicalTag,
  });

  if (!hasAnyData(data, meridian, constitution)) {
    return null;
  }

  const togglePrint = (id) => {
    setPrintIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  return (
    <section className="oil-section">
      <h3 className="oil-section-title">化學結構圖</h3>

      <div className="oil-charts-root">
        <style>{CHART_STYLES}</style>

        <div className="oil-chart-controls">
          <div className="oil-chart-tabs" role="group" aria-label="選擇圖表">
            {CHART_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className="oil-chart-tab"
                aria-pressed={view === option.id}
                onClick={() => setView(option.id)}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div
            className="oil-chart-printpick"
            role="group"
            aria-label="列印時包含的圖表"
          >
            <span>列印包含：</span>

            {CHART_OPTIONS.map((option) => (
              <label key={option.id}>
                <input
                  type="checkbox"
                  checked={printIds.includes(option.id)}
                  onChange={() => togglePrint(option.id)}
                />

                {option.label}
              </label>
            ))}
          </div>
        </div>

        {CHART_OPTIONS.map((option) => (
          <figure
            key={option.id}
            className="oil-chart-figure"
            data-active={view === option.id ? '1' : '0'}
            data-print={printIds.includes(option.id) ? '1' : '0'}
          >
            <ChartBody
              id={option.id}
              data={data}
              meridian={meridian}
              constitution={constitution}
            />

            <figcaption className="oil-chart-caption">
              {`${option.label}：${option.caption}`}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}