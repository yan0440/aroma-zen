import React, { useRef } from 'react';
import { getLocationLabel } from '../utils/locationLabel';
import SectionNav from './SectionNav';

const ACU_STYLES = `
  .acu-detail {
    --acu-max: 1320px;
    --acu-bg: #f1eeea;
    --acu-surface: #faf8f5;
    --acu-soft: #ebe6e0;
    --acu-text: #3f4642;
    --acu-muted: #7d827c;
    --acu-border: #ddd7cf;
    --acu-accent: #66786c;
    --acu-selected: #e0e5dc;
    --acu-selected-text: #4a5a4f;
    --acu-accent-soft: color-mix(in srgb, var(--acu-accent) 38%, transparent);
    --acu-accent-wash: color-mix(in srgb, var(--acu-accent) 9%, transparent);
    --acu-mark-bg: #e6dcc9;
    --acu-mark-text: #5a5040;
    --acu-shadow: 0 24px 56px -40px rgb(70 62 55 / 35%);
    --acu-serif: "Noto Serif TC", "Source Han Serif TC", "Songti TC", "PMingLiU", serif;
    --acu-ease: cubic-bezier(0.2, 0.7, 0.2, 1);

    position: fixed;
    inset: 0;
    z-index: 200;
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100vh;
    height: 100dvh;
    overflow: hidden;
    background:
      radial-gradient(
        ellipse 70% 36% at 50% -8%,
        var(--acu-accent-wash),
        transparent 70%
      ),
      var(--acu-bg);
    color: var(--acu-text);
    color-scheme: light;
  }

  .acu-detail,
  .acu-detail *,
  .acu-detail *::before,
  .acu-detail *::after {
    box-sizing: border-box;
  }

  :root[data-app-theme='dark'] .acu-detail {
    --acu-bg: #26292a;
    --acu-surface: #2e3233;
    --acu-soft: #373c3c;
    --acu-text: #e6e2db;
    --acu-muted: #a3a8a1;
    --acu-border: #454a49;
    --acu-accent: #9db0a2;
    --acu-selected: #3b4540;
    --acu-selected-text: #d3ddd5;
    --acu-mark-bg: #4d4637;
    --acu-mark-text: #e6d9b8;
    --acu-shadow: 0 24px 56px -36px rgb(0 0 0 / 75%);

    color-scheme: dark;
  }

  .acu-detail .acu-header {
    position: relative;
    z-index: 4;
    flex-shrink: 0;
    border-bottom: 1px solid var(--acu-border);
    background: var(--acu-surface);
    padding-top: env(safe-area-inset-top, 0px);
  }

  .acu-detail .acu-header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    width: 100%;
    max-width: var(--acu-max);
    margin: 0 auto;
    padding: 12px 24px;
  }

  .acu-detail .acu-header-text {
    min-width: 0;
  }

  .acu-detail .acu-header-actions {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 10px;
  }

  .acu-detail .acu-eyebrow {
    margin: 0;
    color: var(--acu-accent);
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.24em;
    line-height: 1.6;
  }

  .acu-detail .acu-header-name {
    margin: 1px 0 0;
    overflow: hidden;
    color: var(--acu-text);
    font-family: var(--acu-serif);
    font-size: 21px;
    font-weight: 600;
    letter-spacing: 0.1em;
    line-height: 1.5;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .acu-detail .acu-back,
  .acu-detail .acu-print {
    display: inline-flex;
    min-height: 42px;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid var(--acu-border);
    border-radius: 999px;
    padding: 8px 20px;
    background: var(--acu-surface);
    color: var(--acu-text);
    font-size: 14px;
    letter-spacing: 0.06em;
    line-height: 1.5;
    cursor: pointer;
    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      transform 180ms var(--acu-ease);
  }

  .acu-detail .acu-print {
    border-color: var(--acu-accent);
    background: var(--acu-accent);
    color: var(--acu-surface);
    font-weight: 600;
  }

  .acu-detail .acu-back:hover {
    border-color: var(--acu-accent);
    background: var(--acu-soft);
  }

  .acu-detail .acu-print:hover {
    opacity: 0.92;
  }

  .acu-detail .acu-back:active,
  .acu-detail .acu-print:active {
    transform: scale(0.97);
  }

  .acu-detail .acu-back:focus-visible,
  .acu-detail .acu-print:focus-visible,
  .acu-detail .acu-nav-chip:focus-visible {
    outline: 2px solid var(--acu-accent);
    outline-offset: 3px;
  }

  .acu-detail .acu-scroll {
    min-height: 0;
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
    scroll-behavior: smooth;
    scrollbar-width: thin;
    scrollbar-color: var(--acu-border) transparent;
  }

  .acu-detail .acu-page {
    display: grid;
    gap: 22px;
    width: 100%;
    max-width: var(--acu-max);
    margin: 0 auto;
    padding: 32px 24px;
    padding-bottom: max(72px, env(safe-area-inset-bottom, 0px));
  }

  .acu-detail .acu-panel {
    min-width: 0;
    border: 1px solid var(--acu-border);
    border-radius: 32px;
    background: var(--acu-surface);
    box-shadow: var(--acu-shadow);
    animation: acu-rise 480ms var(--acu-ease) both;
  }

  .acu-detail .acu-reading {
        padding: 8px 56px 16px;
    animation-delay: 90ms;
  }

  @keyframes acu-rise {
    from {
      opacity: 0;
      transform: translateY(14px);
    }

    to {
      opacity: 1;
      transform: none;
    }
  }

  .acu-detail .acu-hero {
    position: relative;
    overflow: hidden;
    padding: 64px 56px 48px;
    background:
      linear-gradient(
        155deg,
        var(--acu-accent-wash) 0%,
        transparent 60%
      ),
      var(--acu-surface);
  }

  .acu-detail .acu-hero::before,
  .acu-detail .acu-hero::after {
    position: absolute;
    border-radius: 50%;
    pointer-events: none;
    content: "";
  }

  .acu-detail .acu-hero::before {
    top: -150px;
    right: -120px;
    width: 440px;
    height: 440px;
    background: var(--acu-accent-wash);
    opacity: 0.5;
  }

  .acu-detail .acu-hero::after {
    top: -80px;
    right: -50px;
    width: 300px;
    height: 300px;
    background: var(--acu-accent-wash);
    opacity: 0.9;
  }

  .acu-detail .acu-hero > * {
    position: relative;
    z-index: 1;
  }

  .acu-detail .acu-hero-eyebrow {
    margin: 0 0 18px;
    color: var(--acu-accent);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.34em;
  }

  .acu-detail .acu-name {
    margin: 0;
    color: var(--acu-text);
    font-family: var(--acu-serif);
    font-size: clamp(44px, 6.4vw, 72px);
    font-weight: 700;
    line-height: 1.25;
    letter-spacing: 0.12em;
    overflow-wrap: anywhere;
  }

  .acu-detail .acu-english {
    margin: 14px 0 0;
    color: var(--acu-muted);
    font-family: Georgia, "Times New Roman", serif;
    font-size: clamp(18px, 2vw, 24px);
    font-style: italic;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .acu-detail .acu-tags {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-top: 26px;
  }

  .acu-detail .acu-tag {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: 0;
    border-radius: 999px;
    padding: 5px 15px 5px 12px;
    background: var(--acu-soft);
    color: var(--acu-muted);
    font-size: 14px;
    letter-spacing: 0.06em;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .acu-detail .acu-tag::before {
    width: 7px;
    height: 7px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--acu-muted);
    opacity: 0.5;
    content: "";
  }

  .acu-detail .acu-tag--body {
    background: var(--acu-accent-wash);
    color: var(--acu-selected-text);
  }

  .acu-detail .acu-tag--body::before {
    background: var(--acu-accent);
    opacity: 1;
  }

  .acu-detail .acu-tag--code {
    background: var(--acu-selected);
    color: var(--acu-selected-text);
    font-weight: 600;
    letter-spacing: 0.08em;
  }

  .acu-detail .acu-tag--code::before {
    display: none;
  }

  :root[data-app-theme='dark'] .acu-detail .acu-tag--body {
    color: var(--acu-text);
  }

  .acu-detail .acu-lead {
    max-width: 74ch;
    margin: 34px 0 0;
    color: var(--acu-text);
    font-family: var(--acu-serif);
    font-size: 18px;
    line-height: 2.1;
    letter-spacing: 0.03em;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    opacity: 0.88;
  }

  .acu-detail .acu-facts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 14px;
    margin: 44px 0 0;
  }

  .acu-detail .acu-fact {
    min-width: 0;
    border-radius: 18px;
    padding: 16px 20px 18px;
    background: var(--acu-soft);
  }

  .acu-detail .acu-fact.is-wide {
    grid-column: 1 / -1;
  }

  .acu-detail .acu-fact dt {
    margin: 0 0 6px;
    color: var(--acu-muted);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.18em;
    line-height: 1.7;
  }

  .acu-detail .acu-fact dd {
    min-width: 0;
    margin: 0;
    color: var(--acu-text);
    font-family: var(--acu-serif);
    font-size: 18.5px;
    font-weight: 500;
    line-height: 1.8;
    letter-spacing: 0.03em;
  }

  .acu-detail .acu-fact .acu-body {
    color: inherit;
    font-size: inherit;
    line-height: inherit;
  }

  .acu-detail .acu-nav {
    position: sticky;
    top: 12px;
    z-index: 3;
    display: flex;
    gap: 6px;
    overflow-x: auto;
    border-radius: 999px;
    padding: 6px;
    background: color-mix(in srgb, var(--acu-surface) 86%, transparent);
    box-shadow: 0 14px 34px -26px rgb(70 62 55 / 45%);
    -webkit-backdrop-filter: blur(14px) saturate(1.3);
    backdrop-filter: blur(14px) saturate(1.3);
    scrollbar-width: none;
  }

  .acu-detail .acu-nav::-webkit-scrollbar {
    display: none;
  }

  .acu-detail .acu-nav-chip {
    flex-shrink: 0;
    border: 0;
    border-radius: 999px;
    padding: 8px 18px;
    background: transparent;
    color: var(--acu-muted);
    font-size: 14px;
    letter-spacing: 0.08em;
    line-height: 1.5;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color 160ms ease,
      color 160ms ease;
  }

  .acu-detail .acu-nav-chip:hover {
    background: var(--acu-soft);
    color: var(--acu-text);
  }

  .acu-detail .acu-section {
    min-width: 0;
    padding: 26px 0;
    scroll-margin-top: 84px;
  }

  .acu-detail .acu-section-title {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0 0 14px;
    color: var(--acu-text);
    font-family: var(--acu-serif);
    font-size: 27px;
    font-weight: 700;
    line-height: 1.5;
    letter-spacing: 0.1em;
  }

    .acu-detail .acu-section-title::before {
    display: none;
  }

  .acu-detail .acu-body {
    color: color-mix(in srgb, var(--acu-text) 78%, var(--acu-muted));
    font-size: 19px;
    line-height: 2.1;
    letter-spacing: 0.02em;
    overflow-wrap: anywhere;
  }

  .acu-detail .acu-line + .acu-line {
    margin-top: 8px;
  }

  .acu-detail .acu-blank {
    height: 12px;
  }

  .acu-detail .acu-numbered,
  .acu-detail .acu-bullet {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 12px;
  }

  .acu-detail .acu-number {
    min-width: 1.5em;
    color: var(--acu-accent);
    font-family: var(--acu-serif);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .acu-detail .acu-bullet-dot {
    color: var(--acu-accent);
    font-size: 0.55em;
    line-height: 3.9;
  }

  .acu-detail strong {
    color: var(--acu-text);
    font-weight: 700;
  }

  .acu-detail mark {
    border-radius: 5px;
    padding: 1px 6px;
    background: var(--acu-mark-bg);
    color: var(--acu-mark-text);
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }

  .acu-detail .acu-empty {
    color: var(--acu-muted);
    font-size: 15px;
    font-style: italic;
    line-height: 1.9;
    opacity: 0.75;
  }

  .acu-detail .acu-inset {
    border-radius: 22px;
    padding: 26px 30px;
    background: var(--acu-soft);
  }

  .acu-detail .acu-effects {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  @media (min-width: 900px) {
    .acu-detail .acu-effects {
      grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 32px;
    }
  }

  @media (min-width: 1200px) {
    .acu-detail .acu-hero {
      padding: 72px 72px 56px;
    }

    .acu-detail .acu-reading {
            padding: 12px 72px 20px;
    }
  }

  @media (max-width: 640px) {
    .acu-detail .acu-header-inner {
      gap: 12px;
      padding: 10px 16px;
    }

    .acu-detail .acu-header-name {
      font-size: 19px;
    }

    .acu-detail .acu-header-actions {
      gap: 8px;
    }

    .acu-detail .acu-back,
    .acu-detail .acu-print {
      padding: 8px 15px;
    }

    .acu-detail .acu-page {
      gap: 16px;
      padding: 16px 12px 56px;
    }

    .acu-detail .acu-panel {
      border-radius: 24px;
    }

    .acu-detail .acu-hero {
      padding: 44px 24px 32px;
    }

    .acu-detail .acu-hero::before {
      top: -120px;
      right: -130px;
    }

    .acu-detail .acu-hero::after {
      top: -70px;
      right: -90px;
    }

    .acu-detail .acu-lead {
      margin-top: 28px;
      font-size: 17px;
    }

    .acu-detail .acu-facts {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-top: 34px;
    }

    .acu-detail .acu-fact {
      padding: 14px 16px 16px;
    }

    .acu-detail .acu-fact dd {
      font-size: 17px;
    }

    .acu-detail .acu-reading {
      padding: 4px 24px 12px;
    }

    .acu-detail .acu-section {
      padding: 34px 0;
    }

    .acu-detail .acu-section-title {
      font-size: 23px;
    }

    .acu-detail .acu-body {
      font-size: 16.5px;
    }

    .acu-detail .acu-inset {
      padding: 20px;
    }
  }

  
  /* ===== 對齊精油頁的字級與間距 ===== */
  .acu-detail .acu-eyebrow { font-size: 11px; }
  .acu-detail .acu-header-name { font-size: 23px; }

  .acu-detail .acu-back,
  .acu-detail .acu-print { font-size: 15px; }

  .acu-detail .acu-tag { font-size: 15px; }
  .acu-detail .acu-lead { font-size: 20px; }

  .acu-detail .acu-fact { border: 0; }
  .acu-detail .acu-fact dt { font-size: 13px; }
  .acu-detail .acu-fact dd { font-size: 20px; }

  .acu-detail .acu-nav {
    border: 0;
    box-shadow: 0 14px 34px -26px rgb(20 33 28 / 45%);
  }

  .acu-detail .acu-nav-chip { font-size: 16px; }

  .acu-detail .acu-reading { padding: 12px 56px 24px; }
  .acu-detail .acu-section { padding: 36px 0; }

  .acu-detail .acu-section-title {
    margin: 0 0 18px;
    font-size: 30px;
  }

  .acu-detail .acu-body {
    color: color-mix(in srgb, var(--acu-text) 82%, var(--acu-muted));
    font-size: 21px;
    line-height: 2.15;
    letter-spacing: 0.03em;
  }

  .acu-detail .acu-empty { font-size: 17px; }
  .acu-detail .acu-inset { border: 0; box-shadow: none; }

  @media (min-width: 900px) {
    .acu-detail .acu-effects { gap: 44px; }
  }

  @media (min-width: 1200px) {
    .acu-detail .acu-reading { padding: 16px 72px 32px; }
  }

  @media (max-width: 640px) {
    .acu-detail .acu-header-name { font-size: 21px; }
    .acu-detail .acu-lead { font-size: 18px; }
    .acu-detail .acu-fact dd { font-size: 19px; }
    .acu-detail .acu-reading { padding: 4px 24px 12px; }
    .acu-detail .acu-section { padding: 26px 0; }
    .acu-detail .acu-section-title { font-size: 24px; }
    .acu-detail .acu-body { font-size: 19px; }
  }
`;

function asText(value) {
  if (Array.isArray(value)) {
    return value
      .map(asText)
      .filter(Boolean)
      .join('\n');
  }

  if (
    typeof value === 'string' ||
    typeof value === 'number'
  ) {
    return String(value);
  }

  return '';
}

function firstText(...values) {
  return (
    values
      .map(asText)
      .find((value) => value.trim()) || ''
  );
}

function renderInline(text) {
  return asText(text)
    .split(
      /(\*\*.*?\*\*|==.*?==|《.*?》|【.*?】|肌肉|神經|血管)/g
    )
    .map((part, index) => {
      if (!part) return null;

      if (part.startsWith('==') && part.endsWith('==')) {
        return <mark key={index}>{part.slice(2, -2)}</mark>;
      }

      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      }

      if (
        ['肌肉', '神經', '血管'].includes(part) ||
        (part.startsWith('《') && part.endsWith('》')) ||
        (part.startsWith('【') && part.endsWith('】'))
      ) {
        return <strong key={index}>{part}</strong>;
      }

      return part;
    });
}

function FormattedText({
  value,
  emptyText = '無記載',
  emphasizeLabel = false,
}) {
  const text = asText(value).replace(/\r\n?/g, '\n');

  if (!text.trim()) {
    return <span className="acu-empty">{emptyText}</span>;
  }

  return (
    <div className="acu-body">
      {text.split('\n').map((line, index) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return (
            <div
              key={index}
              className="acu-blank"
              aria-hidden="true"
            />
          );
        }

        const numbered = trimmed.match(
          /^(\d+[.、．]|[一二三四五六七八九十百]+[、.．])\s*(.*)$/
        );

        if (numbered) {
          return (
            <div key={index} className="acu-line acu-numbered">
              <span className="acu-number">{numbered[1]}</span>

              <div>{renderInline(numbered[2])}</div>
            </div>
          );
        }

        if (trimmed.startsWith('●')) {
          return (
            <div key={index} className="acu-line acu-bullet">
              <span className="acu-bullet-dot">●</span>

              <div>{renderInline(trimmed.slice(1).trim())}</div>
            </div>
          );
        }

        const colonIndex = emphasizeLabel
          ? trimmed.search(/[：:]/)
          : -1;

        if (colonIndex > 0) {
          return (
            <div key={index} className="acu-line">
              <strong>
                {renderInline(trimmed.slice(0, colonIndex + 1))}
              </strong>{' '}
              {renderInline(trimmed.slice(colonIndex + 1))}
            </div>
          );
        }

        return (
          <div key={index} className="acu-line">
            {renderInline(trimmed)}
          </div>
        );
      })}
    </div>
  );
}

function DetailSection({
  id,
  title,
  value,
  inset = false,
  emphasizeLabel = false,
  emptyText = '無記載',
}) {
  return (
    <section
      id={id ? `acu-sec-${id}` : undefined}
      className="acu-section"
    >
      <h3 className="acu-section-title">{title}</h3>

      <div className={inset ? 'acu-inset' : undefined}>
        <FormattedText
          value={value}
          emptyText={emptyText}
          emphasizeLabel={emphasizeLabel}
        />
      </div>
    </section>
  );
}

export default function AcuModal({
  item,
  onClose,
  onPrint,
  backLabel = '返回列表',
}) {
    const scrollRef = useRef(null);

  if (!item) return null;

  const acuTable = item.acuTable || {};
  const acuDetails = item.acuDetails || {};

  const name = firstText(item.name).trim() || '未命名';

  const englishName = firstText(
    item.englishName,
    item['英文名稱']
  );

  const code = firstText(acuTable.code).trim();

  const meridian = firstText(acuTable.meridian, item.meridian);

  const alias = firstText(acuTable.alias, item.alias);

  const rawLocation = firstText(
    acuDetails.location,
    acuTable.location,
    item.location
  );

  const locationLabel = rawLocation
    ? getLocationLabel(rawLocation)
    : '';

  const description = firstText(item.description);

  const indications = firstText(
    acuDetails.indications,
    item.indications
  );

  const rows = [
    { label: '國際代碼', value: code },
    { label: '經絡', value: meridian },
    { label: '別名', value: alias },
    { label: '部位', value: locationLabel },
  ].filter((row) => asText(row.value).trim());

  const navItems = [
    { id: 'indications', label: '主治', has: indications },
    { id: 'type', label: '類別', has: acuDetails.type },
    { id: 'nameExpl', label: '釋名', has: acuDetails.nameExpl },
    { id: 'location', label: '位置', has: rawLocation },
    { id: 'anatomy', label: '解剖', has: acuDetails.anatomy },
    { id: 'operation', label: '操作', has: acuDetails.operation },
    {
      id: 'effects',
      label: '功效',
      has: acuDetails.effectAncient || acuDetails.effectModern,
    },
    {
      id: 'matching',
      label: '配穴',
      has: acuDetails.matchingPoints,
    },
  ].filter((entry) => asText(entry.has).trim());

  const jumpTo = (id) => {
    const element = document.getElementById(`acu-sec-${id}`);

    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleClose = () => {
    if (typeof onClose === 'function') onClose();
  };

  const handlePrint = () => {
    if (typeof onPrint === 'function') onPrint();
  };

  return (
    <div className="acu-detail">
      <style>{ACU_STYLES}</style>

      <header className="acu-header">
        <div className="acu-header-inner">
          <div className="acu-header-text">
            <p className="acu-eyebrow">本草百科 / ACUPOINT</p>

            <h1 className="acu-header-name">{name}</h1>
          </div>

          <div className="acu-header-actions">
            {typeof onPrint === 'function' && (
              <button
                type="button"
                onClick={handlePrint}
                className="acu-print"
              >
                列印
              </button>
            )}

            <button
              type="button"
              onClick={handleClose}
              className="acu-back"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>

              {backLabel}
            </button>
          </div>
        </div>
      </header>

            <main className="acu-scroll" ref={scrollRef}>
        <div className="acu-page">
          <section className="acu-panel acu-hero">
            <p className="acu-hero-eyebrow">ACUPOINT · 穴位</p>

            <h2 className="acu-name">{name}</h2>

            {englishName && (
              <p className="acu-english">{englishName}</p>
            )}

            <div className="acu-tags">
              <span className="acu-tag">
                {item.category || '穴道'}
              </span>

              {meridian && (
                <span className="acu-tag acu-tag--body">
                  {meridian}
                </span>
              )}

              {code && (
                <span className="acu-tag acu-tag--code">
                  <span className="sr-only">國際代碼：</span>
                  {code}
                </span>
              )}
            </div>

            <p className="acu-lead">
              {description || '此項目目前尚未填寫簡介。'}
            </p>

            {rows.length > 0 && (
              <dl className="acu-facts">
                {rows.map((row) => (
                  <div
                    key={row.label}
                    className={`acu-fact${
                      asText(row.value).length > 24 ? ' is-wide' : ''
                    }`}
                  >
                    <dt>{row.label}</dt>

                    <dd>
                      <FormattedText value={row.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

                    {navItems.length > 0 && (
            <SectionNav
              items={navItems}
              scrollRef={scrollRef}
              onJump={jumpTo}
              classPrefix="acu"
            />
          )}

          <div className="acu-panel acu-reading">
            <DetailSection
              id="indications"
              title="主治"
              value={indications}
            />

            <DetailSection
              id="type"
              title="類別"
              value={acuDetails.type}
            />

            <DetailSection
              id="nameExpl"
              title="釋名"
              value={acuDetails.nameExpl}
            />

            <DetailSection
              id="location"
              title="位置"
              value={rawLocation}
            />

            <DetailSection
              id="anatomy"
              title="解剖"
              value={acuDetails.anatomy}
              emphasizeLabel
              inset
            />

            <DetailSection
              id="operation"
              title="操作"
              value={acuDetails.operation}
              inset
            />

            <div className="acu-effects">
              <DetailSection
                id="effects"
                title="古代功效"
                value={acuDetails.effectAncient}
              />

              <DetailSection
                title="現代功效"
                value={acuDetails.effectModern}
              />
            </div>

            <DetailSection
              id="matching"
              title="配穴建議"
              value={acuDetails.matchingPoints}
              emptyText="無記載配穴資訊"
              emphasizeLabel
              inset
            />
          </div>
        </div>
      </main>
    </div>
  );
}