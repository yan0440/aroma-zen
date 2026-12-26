import React, { useEffect, useMemo, useState } from 'react';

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
  萜烯: { tri: '單萜烯', petal: '單萜烯' },
  萜烴: { tri: '單萜烯', petal: '單萜烯' },
  單萜醇: { tri: '單萜醇', petal: '單萜醇' },
  醇: { tri: '單萜醇', petal: '單萜醇' },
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
  芳香醚: { tri: '醚', petal: '醚' },
  酯: { tri: '酯', petal: '酯' },
  苯基酯: { tri: '酯', petal: '苯基酯' },
  內酯: { tri: '內酯', petal: '內酯' },
  香豆素: { tri: '香豆素', petal: '香豆素' },
  酸: { tri: '酸' },
  氧化物: { tri: '氧化物', petal: '氧化物' },
  單萜氧化物: { tri: '氧化物', petal: '氧化物' },
  倍半萜氧化物: { tri: '氧化物', petal: '氧化物' },
  氧化物SOL: { tri: '氧化物SOL' },
  含氮分子: { tri: '含氮分子' },
  含硫分子: { tri: '含硫分子' },
};

const GROUP_COLORS = {
  烴類: '#7d9170',
  酚類: '#b8776a',
  酮類: '#6f7a9a',
  氧化物類: '#8fb0bf',
  醇類: '#cfa86a',
  醛類: '#c9c07f',
  醚類: '#6f9a9a',
  酯類: '#8fb08a',
  內酯類: '#8e93b8',
  酸類: '#9a7f9f',
  香豆素類: '#78a08c',
  其他: '#b5b2aa',
};

const PALETTE = [
  '#8aa08f', '#c29a80', '#9a90b0', '#c2b27a',
  '#8aa8b8', '#b5808f', '#a0aa80',
];

const INFER_GROUP = [
  [/內酯$/, '內酯類'],
  [/氧化物$/, '氧化物類'],
  [/酯$/, '酯類'],
  [/醇$/, '醇類'],
  [/酚$/, '酚類'],
  [/酮$/, '酮類'],
  [/醛$/, '醛類'],
  [/醚$/, '醚類'],
  [/酸$/, '酸類'],
  [/(烯|烴)$/, '烴類'],
];

const CHART_OPTIONS = [
  { id: 'donut', label: '圓餅圖', caption: '各化學類別占比' },
  {
    id: 'triangle',
    label: '金字塔圖',
    caption: '圓越大，代表該類成分比例越高',
  },
  {
    id: 'lotus',
    label: '蓮花圖',
    caption: '外層為化學類別，中層為歸經，內層為體質',
  },
];

const PRINT_KEY = 'oil-chart-print';
const DEFAULT_PRINT = CHART_OPTIONS.map((option) => option.id);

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

function fmt(value) {
  if (value == null || value === '') return '';

  return String(Number(Number(value).toFixed(2)));
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function toNumber(value) {
  const num = parseFloat(value);

  return Number.isFinite(num) ? num : null;
}

function isGroupName(name) {
  return Object.prototype.hasOwnProperty.call(GROUP_COLORS, name);
}

function inferGroup(name) {
  const hit = INFER_GROUP.find(([re]) => re.test(name));

  return hit ? hit[1] : null;
}

function preprocessLines(text) {
  const raw = String(text)
    .replace(/％/g, '%')
    .replace(/帖/g, '萜')
    .split(/\r?\n/);

  const out = [];

  raw.forEach((line) => {
    const t = line.replace(/\u3000/g, ' ').trim();

    if (!t) return;
    if (/^[-+−–•・·*>]+$/.test(t)) return;

    const onlyNumber = /^\d+(?:\.\d+)?\s*%?$/.test(t);
    const prevHasNumber =
      out.length > 0 && /\d\s*%?$/.test(out[out.length - 1]);

    if (onlyNumber && out.length > 0 && !prevHasNumber) {
      out[out.length - 1] += ` ${t}`;
      return;
    }

    out.push(t);
  });

  return out;
}

function parseLine(line) {
  const cleaned = line.replace(/^[\s\-+−–•・·*>]+/, '');

  let match = cleaned.match(/(\d+(?:\.\d+)?)\s*%?\s*$/);
  let pct;
  let namePart;

  if (match) {
    pct = parseFloat(match[1]);
    namePart = cleaned.slice(0, match.index);
  } else {
    match = cleaned.match(/(\d+(?:\.\d+)?)\s*%/);

    if (!match) return null;

    pct = parseFloat(match[1]);
    namePart =
      cleaned.slice(0, match.index) +
      cleaned.slice(match.index + match[0].length);
  }

  const name = namePart
    .split(/[—–:：]/)[0]
    .replace(/\s+/g, '');

  if (!name) return null;

  return { name, pct };
}

function extractPairs(text) {
  const pairs = [];
  const re = /([^\d、,，;；\s—–:：]+?)\s*(\d+(?:\.\d+)?)\s*%/g;
  let match;

  while ((match = re.exec(text)) !== null) {
    const name = match[1].replace(/^[-+−•・·*>]+/, '');

    if (name) pairs.push({ name, pct: parseFloat(match[2]) });
  }

  return pairs;
}

function groupsFromText(text) {
  const groups = [];
  let current = null;

  preprocessLines(text).forEach((line) => {
    const dashIndex = line.search(/[—–:：]/);

    if (dashIndex > 0) {
      const head = line
        .slice(0, dashIndex)
        .replace(/^[\s\-+−–•・·*>]+/, '');

      const rest = line
        .slice(dashIndex)
        .replace(/^[—–:：\s]+/, '');

      const headName = head
        .replace(/\d+(?:\.\d+)?\s*%?/g, '')
        .replace(/\s+/g, '');

      const headMatch = head.match(/(\d+(?:\.\d+)?)\s*%?/);
      const headPct = headMatch ? parseFloat(headMatch[1]) : null;

      const items = rest
        .split(/[、,，;；]/)
        .map((item) => item.trim())
        .filter(Boolean);

      const withNum = items.filter((item) => /\d\s*%/.test(item));
      const tailMatch = rest.match(/(\d+(?:\.\d+)?)\s*%?\s*$/);

      if (
        withNum.length >= 2 ||
        (withNum.length === 1 && items.length === 1)
      ) {
        const children = extractPairs(rest);
        const sum = children.reduce((t, c) => t + c.pct, 0);

        groups.push({
          name: headName,
          pct: headPct ?? round2(sum),
          children,
        });

        current = null;
        return;
      }

      if (withNum.length === 1 || tailMatch) {
        const pct =
          withNum.length === 1
            ? parseFloat(withNum[0].match(/(\d+(?:\.\d+)?)\s*%/)[1])
            : parseFloat(tailMatch[1]);

        groups.push({ name: headName, pct, children: [] });
        current = null;
        return;
      }

      if (headPct != null) {
        const group = { name: headName, pct: headPct, children: [] };

        groups.push(group);
        current = isGroupName(headName) ? group : null;
      }

      return;
    }

    const pairs = extractPairs(line);

    if (pairs.length >= 2) {
      const inferred = inferGroup(pairs[0].name);
      const sum = pairs.reduce((t, p) => t + p.pct, 0);

      if (inferred) {
        let group = groups.find((entry) => entry.name === inferred);

        if (!group) {
          group = { name: inferred, pct: 0, children: [] };
          groups.push(group);
        }

        group.children.push(...pairs);
        group.pct = round2((group.pct || 0) + sum);
      } else {
        pairs.forEach((pair) =>
          groups.push({ name: pair.name, pct: pair.pct, children: [] })
        );
      }

      current = null;
      return;
    }

    const parsed = parseLine(line);

    if (!parsed) return;

    const { name, pct } = parsed;
    const isGroup = isGroupName(name);

    if (
      isGroup &&
      current &&
      current.name === name &&
      current.children.length === 0
    ) {
      current.children.push({ name, pct });
      return;
    }

    if (isGroup) {
      current = { name, pct, children: [] };
      groups.push(current);
      return;
    }

    if (current) {
      current.children.push({ name, pct });
      return;
    }

    groups.push({ name, pct, children: [] });
  });

  return groups;
}

function groupsFromData(data) {
  if (Array.isArray(data)) {
    return data
      .map((entry) => ({
        name: String(entry?.name ?? '').replace(/\s+/g, ''),
        pct: toNumber(entry?.value ?? entry?.pct),
        children: (Array.isArray(entry?.children)
          ? entry.children
          : []
        ).map((child) => ({
          name: String(child?.name ?? '').replace(/\s+/g, ''),
          pct: toNumber(child?.value ?? child?.pct),
        })),
      }))
      .filter((group) => group.name);
  }

  if (data && typeof data === 'object') {
    return Object.entries(data).map(([key, value]) => ({
      name: String(key).replace(/\s+/g, ''),
      pct: toNumber(value),
      children: [],
    }));
  }

  return [];
}

function finalizeGroups(groups) {
  const sortByPct = (a, b) => (b.pct ?? -1) - (a.pct ?? -1);

  return groups
    .map((group, index) => {
      const mapped = CLASS_MAP[normalizeName(group.name)];
      const triColor = mapped?.tri
        ? TRI.find((dot) => dot.id === mapped.tri)?.c
        : null;

      return {
        ...group,
        color:
          GROUP_COLORS[group.name] ||
          triColor ||
          PALETTE[index % PALETTE.length],
        children: [...group.children].sort(sortByPct),
      };
    })
    .sort((a, b) => {
      if (a.name === '其他') return 1;
      if (b.name === '其他') return -1;

      return sortByPct(a, b);
    });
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

function buildChartData({ chemistryText, chemistryData, chemicalTag }) {
  let groups = groupsFromData(chemistryData);

  if (groups.length === 0 && chemistryText) {
    groups = groupsFromText(asString(chemistryText));
  }

  if (groups.length === 0) {
    groups = asString(chemicalTag)
      .split(/[、,，;；/／\n]+/)
      .map((tag) => tag.trim())
      .filter((tag) => CLASS_MAP[normalizeName(tag)])
      .map((tag) => ({ name: tag, pct: null, children: [] }));
  }

  groups = finalizeGroups(groups);

  const triValues = new Map();
  const petalValues = new Map();

  groups.forEach((group) => {
    const leaves =
      group.children.length > 0
        ? group.children
        : [{ name: group.name, pct: group.pct }];

    leaves.forEach((leaf) => {
      let mapping = CLASS_MAP[normalizeName(leaf.name)];

      if (
        !mapping &&
        group.children.length > 0 &&
        !/^(芳香|其他)/.test(leaf.name)
      ) {
        mapping = CLASS_MAP[normalizeName(group.name)];
      }

      if (!mapping) return;

      if (mapping.tri) mergeValue(triValues, mapping.tri, leaf.pct);

      if (mapping.petal) {
        mergeValue(petalValues, mapping.petal, leaf.pct);
      }
    });
  });

  return { groups, triValues, petalValues };
}

function useChartData({ chemistryText, chemistryData, chemicalTag }) {
  return useMemo(
    () => buildChartData({ chemistryText, chemistryData, chemicalTag }),
    [chemistryText, chemistryData, chemicalTag]
  );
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

function hasSubItems(group) {
  return (
    group.children.length > 0 &&
    !(
      group.children.length === 1 &&
      group.children[0].name === group.name
    )
  );
}

function Donut({ groups }) {
  const [openGroups, setOpenGroups] = useState(() => new Set());

  if (groups.length === 0) {
    return <p className="oil-chart-empty">尚無化學類別資料</p>;
  }

  const toggleGroup = (name) => {
    setOpenGroups((previous) => {
      const next = new Set(previous);

      if (next.has(name)) next.delete(name);
      else next.add(name);

      return next;
    });
  };

  const equalMode = groups.some((group) => group.pct == null);

  const items = groups.map((group) => ({
    id: group.name,
    name: group.name,
    pct: group.pct,
    color: group.color,
    opacity: 1,
  }));

  const weights = items.map((item) =>
    equalMode ? 1 : item.pct ?? 0
  );

  const sum = weights.reduce((total, value) => total + value, 0);

  const slices = items.map((item, index) => ({
    ...item,
    weight: weights[index],
  }));

  if (!equalMode && sum < 99.5) {
    const rest = round2(100 - sum);

    slices.push({
      id: 'unlabeled',
      name: '未標示',
      pct: rest,
      color: '#d5d8d2',
      opacity: 1,
      weight: rest,
    });
  }

  const total = slices.reduce((acc, slice) => acc + slice.weight, 0);

  if (total <= 0) {
    return <p className="oil-chart-empty">尚無化學類別資料</p>;
  }

  const cx = 150;
  const cy = 150;
  const radius = 100;
  const circumference = 2 * Math.PI * radius;
  const gap = slices.length > 1 ? 2.5 : 0;

  let offset = 0;

  const top = slices.reduce(
    (best, slice) => (slice.weight > best.weight ? slice : best),
    slices[0]
  );

  return (
    <div className="oil-donut">
      <div className="oil-donut-body">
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
                strokeOpacity={slice.opacity}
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
            {equalMode ? `${items.length} 類` : top.name}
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
              {`${fmt(top.pct)}%`}
            </text>
          )}
        </svg>

        <div className="oil-donut-side">
          <ul className="oil-legend">
            {slices.map((slice) => {
              const group = groups.find(
                (entry) => entry.name === slice.id
              );

              const subItems =
                group && hasSubItems(group) ? group.children : [];

              const expandable = subItems.length > 0;
              const isOpen = openGroups.has(slice.id);

              return (
                <React.Fragment key={slice.id}>
                  <li
                    className={`oil-legend-item${
                      expandable ? ' is-expandable' : ''
                    }`}
                    role={expandable ? 'button' : undefined}
                    tabIndex={expandable ? 0 : undefined}
                    aria-expanded={expandable ? isOpen : undefined}
                    onClick={
                      expandable
                        ? () => toggleGroup(slice.id)
                        : undefined
                    }
                    onKeyDown={
                      expandable
                        ? (event) => {
                            if (
                              event.key === 'Enter' ||
                              event.key === ' '
                            ) {
                              event.preventDefault();
                              toggleGroup(slice.id);
                            }
                          }
                        : undefined
                    }
                  >
                    <span
                      className="oil-legend-swatch"
                      style={{
                        backgroundColor: slice.color,
                        opacity: slice.opacity,
                      }}
                    />

                    <span className="oil-legend-name">
                      {slice.name}
                    </span>

                    {!equalMode && (
                      <span className="oil-legend-value">
                        {`${fmt(slice.pct)}%`}
                      </span>
                    )}

                                        <span
                      className={`oil-legend-chevron${
                        isOpen ? ' is-open' : ''
                      }`}
                      aria-hidden="true"
                    >
                      {expandable ? '▸' : ''}
                    </span>
                  </li>

                                    {expandable && (
                    <li
                      className={`oil-legend-subwrap${
                        isOpen ? ' is-open' : ''
                      }`}
                      aria-hidden={!isOpen}
                    >
                      <div className="oil-legend-subinner">
                        <ul className="oil-legend-sublist">
                          {subItems.map((child) => (
                            <li
                              key={`${slice.id}-${child.name}`}
                              className="oil-legend-item oil-legend-sub"
                            >
                              <span className="oil-legend-name">
                                {child.name}
                              </span>

                              {child.pct != null && (
                                <span className="oil-legend-value">
                                  {`${fmt(child.pct)}%`}
                                </span>
                              )}

                              <span
                                className="oil-legend-chevron"
                                aria-hidden="true"
                              />
                            </li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  )}
                </React.Fragment>
              );
            })}
          </ul>

          {equalMode && (
            <p className="oil-chart-note">
              此精油僅標示化學類別，尚未提供各類比例。
            </p>
          )}

          {!equalMode && (
            <p className="oil-chart-note">
              {`大類合計 ${fmt(round2(sum))}%`}
            </p>
          )}
        </div>
      </div>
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

        const size = Math.max(radius, 4);
        const name = TRI_LABEL[dot.id] || dot.id;

        return (
          <g key={dot.id}>
            <circle
              cx={dot.x}
              cy={dot.y}
              r={size}
              fill={dot.c}
              fillOpacity={has ? 0.92 : 0.16}
            />

            <text
              x={dot.x}
              y={dot.y + size + 12}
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
              {has && pct != null ? ` ${fmt(pct)}%` : ''}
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

  return <Donut groups={data.groups} />;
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

  .oil-charts-root .oil-chart-selectall {
    border: 1px solid var(--c-border);
    border-radius: 999px;
    padding: 3px 12px;
    background: var(--c-surface);
    color: var(--c-text);
    font-size: 12px;
    line-height: 1.6;
    cursor: pointer;
    transition:
      background-color 160ms ease,
      border-color 160ms ease;
  }

  .oil-charts-root .oil-chart-selectall:hover {
    border-color: var(--c-accent);
    background: var(--c-soft);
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

  .oil-charts-root .oil-donut {
    text-align: left;
  }

  .oil-charts-root .oil-donut-body {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 20px 32px;
  }

  .oil-charts-root .oil-donut-body .oil-donut-svg {
    flex: 0 0 340px;
    width: 340px;
    max-width: 100%;
    margin: 0;
  }

  .oil-charts-root .oil-donut-side {
    flex: 1 1 240px;
    min-width: 0;
    max-width: 400px;
    margin-left: auto;
  }

  .oil-charts-root .oil-legend {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 2px;
    margin: 0;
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

  .oil-charts-root .oil-legend-item.is-expandable {
    cursor: pointer;
  }

  .oil-charts-root .oil-legend-item.is-expandable:hover {
    background: var(--c-soft);
  }

  .oil-charts-root .oil-legend-sub {
    padding-left: 24px;
    color: var(--c-muted);
    font-size: 13px;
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
    color: inherit;
  }

  .oil-charts-root .oil-legend-item:not(.oil-legend-sub) .oil-legend-name {
    color: var(--c-text);
    font-weight: 600;
  }

  .oil-charts-root .oil-legend-value {
    color: var(--c-text);
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }

  .oil-charts-root .oil-legend-sub .oil-legend-value {
    color: var(--c-muted);
    font-weight: 400;
  }

  .oil-charts-root .oil-legend-chevron {
    width: 14px;
    flex-shrink: 0;
    color: var(--c-muted);
    font-size: 12px;
    text-align: center;
    transition: transform 260ms ease;
  }

  .oil-charts-root .oil-legend-chevron.is-open {
    transform: rotate(90deg);
  }

  .oil-charts-root .oil-legend-subwrap {
    display: grid;
    grid-template-rows: 0fr;
    margin-top: -2px;
    opacity: 0;
    transition:
      grid-template-rows 280ms ease,
      opacity 220ms ease;
  }

  .oil-charts-root .oil-legend-subwrap.is-open {
    grid-template-rows: 1fr;
    opacity: 1;
  }

  .oil-charts-root .oil-legend-subinner {
    min-height: 0;
    overflow: hidden;
  }

  .oil-charts-root .oil-legend-sublist {
    margin: 0;
    padding: 0;
    list-style: none;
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

  @media (prefers-reduced-motion: reduce) {
    .oil-charts-root .oil-legend-subwrap,
    .oil-charts-root .oil-legend-chevron {
      transition: none;
    }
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

    .oil-charts-root .oil-donut-body {
      flex-wrap: nowrap;
      gap: 24px;
    }

    .oil-charts-root .oil-donut-body .oil-donut-svg {
      flex: 0 0 300px;
      width: 300px;
    }

    .oil-charts-root .oil-donut-side {
      max-width: 320px;
    }

    .oil-charts-root .oil-legend-subwrap {
      grid-template-rows: 1fr !important;
      opacity: 1 !important;
      transition: none !important;
    }

    .oil-charts-root .oil-legend-chevron {
      visibility: hidden;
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

  return data.groups.length > 0 || hasOrgan || hasPattern;
}

export function OilChartsForPrint({
  chemistryText,
  chemistryData,
  chemicalTag,
  meridian,
  constitution,
  selected,
}) {
  const data = useChartData({
    chemistryText,
    chemistryData,
    chemicalTag,
  });

  const ids = Array.isArray(selected)
    ? selected
    : readPrintSelection();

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

  const data = useChartData({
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

    const allSelected = printIds.length === CHART_OPTIONS.length;

  const toggleAll = () => {
    setPrintIds(
      allSelected ? [] : CHART_OPTIONS.map((option) => option.id)
    );
  };

  return (
    <section className="oil-section">
      <h3 className="oil-section-title">化學結構圖</h3>

      <div className="oil-charts-root">
        <style>{CHART_STYLES}</style>

        <div className="oil-chart-controls">
          <div
            className="oil-chart-tabs"
            role="group"
            aria-label="選擇圖表"
          >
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
                        <button
              type="button"
              className="oil-chart-selectall"
              onClick={toggleAll}
            >
              {allSelected ? '取消全選' : '全選'}
            </button>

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