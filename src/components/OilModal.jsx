import React, { useEffect, useRef, useState } from 'react';
import OilChemistryCharts from './OilChemistryCharts';


const OIL_STYLES = `
  .oil-detail {
    --oil-max: 1320px;
    --oil-bg: #f1eeea;
    --oil-surface: #faf8f5;
    --oil-soft: #ebe6e0;
    --oil-text: #3f4642;
    --oil-muted: #7d827c;
    --oil-border: #ddd7cf;
    --oil-accent: #66786c;
    --oil-selected: #e0e5dc;
    --oil-selected-text: #4a5a4f;
    --oil-accent-wash: color-mix(in srgb, var(--oil-accent) 9%, transparent);
    --oil-mark-bg: #e6dcc9;
    --oil-mark-text: #5a5040;
    --oil-warn-bg: #f1e6df;
    --oil-shadow: 0 24px 56px -40px rgb(70 62 55 / 35%);
    --oil-serif: "Noto Serif TC", "Source Han Serif TC", "Songti TC", "PMingLiU", serif;
    --oil-ease: cubic-bezier(0.2, 0.7, 0.2, 1);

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
        var(--oil-accent-wash),
        transparent 70%
      ),
      var(--oil-bg);
    color: var(--oil-text);
    color-scheme: light;
  }

  .oil-detail,
  .oil-detail *,
  .oil-detail *::before,
  .oil-detail *::after {
    box-sizing: border-box;
  }

  :root[data-app-theme='dark'] .oil-detail {
    --oil-bg: #26292a;
    --oil-surface: #2e3233;
    --oil-soft: #373c3c;
    --oil-text: #e6e2db;
    --oil-muted: #a3a8a1;
    --oil-border: #454a49;
    --oil-accent: #9db0a2;
    --oil-selected: #3b4540;
    --oil-selected-text: #d3ddd5;
    --oil-mark-bg: #4d4637;
    --oil-mark-text: #e6d9b8;
    --oil-warn-bg: #3d3330;
    --oil-shadow: 0 24px 56px -36px rgb(0 0 0 / 75%);

    color-scheme: dark;
  }

  .oil-detail .oil-header {
    position: relative;
    z-index: 4;
    flex-shrink: 0;
    border-bottom: 1px solid var(--oil-border);
    background: var(--oil-surface);
    padding-top: env(safe-area-inset-top, 0px);
  }

  .oil-detail .oil-header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    width: 100%;
    max-width: var(--oil-max);
    margin: 0 auto;
    padding: 12px 24px;
  }

  .oil-detail .oil-header-text {
    min-width: 0;
  }

  .oil-detail .oil-header-actions {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 10px;
  }

  .oil-detail .oil-eyebrow {
    margin: 0;
    color: var(--oil-accent);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.24em;
    line-height: 1.6;
  }

  .oil-detail .oil-header-name {
    margin: 1px 0 0;
    overflow: hidden;
    color: var(--oil-text);
    font-family: var(--oil-serif);
    font-size: 23px;
    font-weight: 600;
    letter-spacing: 0.1em;
    line-height: 1.5;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .oil-detail .oil-back,
  .oil-detail .oil-print {
    display: inline-flex;
    min-height: 42px;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid var(--oil-border);
    border-radius: 999px;
    padding: 8px 20px;
    background: var(--oil-surface);
    color: var(--oil-text);
    font-size: 15px;
    letter-spacing: 0.06em;
    line-height: 1.5;
    cursor: pointer;
    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      transform 180ms var(--oil-ease);
  }

  .oil-detail .oil-print {
    border-color: var(--oil-accent);
    background: var(--oil-accent);
    color: var(--oil-surface);
    font-weight: 600;
  }

  .oil-detail .oil-back:hover {
    border-color: var(--oil-accent);
    background: var(--oil-soft);
  }

  .oil-detail .oil-print:hover {
    opacity: 0.92;
  }

  .oil-detail .oil-back:active,
  .oil-detail .oil-print:active {
    transform: scale(0.97);
  }

  .oil-detail .oil-back:focus-visible,
  .oil-detail .oil-print:focus-visible,
  .oil-detail .oil-nav-chip:focus-visible {
    outline: 2px solid var(--oil-accent);
    outline-offset: 3px;
  }

  .oil-detail .oil-scroll {
    min-height: 0;
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
    scroll-behavior: smooth;
    scrollbar-width: thin;
    scrollbar-color: var(--oil-border) transparent;
  }

  .oil-detail .oil-page {
    display: grid;
    gap: 22px;
    width: 100%;
    max-width: var(--oil-max);
    margin: 0 auto;
    padding: 32px 24px;
    padding-bottom: max(72px, env(safe-area-inset-bottom, 0px));
  }

  .oil-detail .oil-panel {
    min-width: 0;
    border: 1px solid var(--oil-border);
    border-radius: 32px;
    background: var(--oil-surface);
    box-shadow: var(--oil-shadow);
    animation: oil-rise 480ms var(--oil-ease) both;
  }

  .oil-detail .oil-reading {
    padding: 12px 56px 24px;
    animation-delay: 90ms;
  }

  @keyframes oil-rise {
    from {
      opacity: 0;
      transform: translateY(14px);
    }

    to {
      opacity: 1;
      transform: none;
    }
  }

  .oil-detail .oil-hero {
    position: relative;
    overflow: hidden;
    padding: 64px 56px 48px;
    background:
      linear-gradient(
        155deg,
        var(--oil-accent-wash) 0%,
        transparent 60%
      ),
      var(--oil-surface);
  }

  .oil-detail .oil-hero::before,
  .oil-detail .oil-hero::after {
    position: absolute;
    border-radius: 50%;
    background: var(--oil-accent-wash);
    pointer-events: none;
    content: "";
  }

  .oil-detail .oil-hero::before {
    top: -150px;
    right: -120px;
    width: 440px;
    height: 440px;
    opacity: 0.5;
  }

  .oil-detail .oil-hero::after {
    top: -80px;
    right: -50px;
    width: 300px;
    height: 300px;
    opacity: 0.9;
  }

  .oil-detail .oil-hero > * {
    position: relative;
    z-index: 1;
  }

  .oil-detail .oil-hero-eyebrow {
    margin: 0 0 18px;
    color: var(--oil-accent);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.34em;
  }

  .oil-detail .oil-name {
    margin: 0;
    color: var(--oil-text);
    font-family: var(--oil-serif);
    font-size: clamp(44px, 6.4vw, 72px);
    font-weight: 700;
    line-height: 1.25;
    letter-spacing: 0.12em;
    overflow-wrap: anywhere;
  }

  .oil-detail .oil-english {
    margin: 14px 0 0;
    color: var(--oil-muted);
    font-family: Georgia, "Times New Roman", serif;
    font-size: clamp(18px, 2vw, 24px);
    font-style: italic;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .oil-detail .oil-tags {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-top: 26px;
  }

  .oil-detail .oil-tag {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: 0;
    border-radius: 999px;
    padding: 5px 15px 5px 12px;
    background: var(--oil-soft);
    color: var(--oil-muted);
    font-size: 15px;
    letter-spacing: 0.06em;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .oil-detail .oil-tag::before {
    width: 7px;
    height: 7px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--oil-muted);
    opacity: 0.5;
    content: "";
  }

  .oil-detail .oil-tag--body {
    background: var(--oil-accent-wash);
    color: var(--oil-selected-text);
  }

  .oil-detail .oil-tag--body::before {
    background: var(--oil-accent);
    opacity: 1;
  }

  :root[data-app-theme='dark'] .oil-detail .oil-tag--body {
    color: var(--oil-text);
  }

  .oil-detail .oil-lead {
    max-width: 74ch;
    margin: 34px 0 0;
    color: var(--oil-text);
    font-family: var(--oil-serif);
    font-size: 20px;
    line-height: 2.1;
    letter-spacing: 0.03em;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    opacity: 0.88;
  }

  .oil-detail .oil-facts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 14px;
    margin: 44px 0 0;
  }

  .oil-detail .oil-fact {
    min-width: 0;
    border: 0;
    border-radius: 18px;
    padding: 16px 20px 18px;
    background: var(--oil-soft);
  }

  .oil-detail .oil-fact.is-wide {
    grid-column: 1 / -1;
  }

  .oil-detail .oil-fact dt {
    margin: 0 0 6px;
    color: var(--oil-muted);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.18em;
    line-height: 1.7;
  }

  .oil-detail .oil-fact dd {
    min-width: 0;
    margin: 0;
    color: var(--oil-text);
    font-family: var(--oil-serif);
    font-size: 20px;
    font-weight: 500;
    line-height: 1.8;
    letter-spacing: 0.03em;
  }

  .oil-detail .oil-fact .oil-body {
    color: inherit;
    font-size: inherit;
    line-height: inherit;
  }

  .oil-detail .oil-nav {
    position: sticky;
    top: 12px;
    z-index: 3;
    display: flex;
    gap: 6px;
    overflow-x: auto;
    border: 0;
    border-radius: 999px;
    padding: 6px;
    background: color-mix(in srgb, var(--oil-surface) 86%, transparent);
    box-shadow: 0 14px 34px -26px rgb(20 33 28 / 45%);
    -webkit-backdrop-filter: blur(14px) saturate(1.3);
    backdrop-filter: blur(14px) saturate(1.3);
    scrollbar-width: none;
  }

  .oil-detail .oil-nav::-webkit-scrollbar {
    display: none;
  }

  .oil-detail .oil-nav-chip {
    flex-shrink: 0;
    border: 0;
    border-radius: 999px;
    padding: 8px 18px;
    background: transparent;
    color: var(--oil-muted);
    font-size: 16px;
    letter-spacing: 0.08em;
    line-height: 1.5;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color 160ms ease,
      color 160ms ease;
  }

  .oil-detail .oil-nav-chip:hover {
    background: var(--oil-soft);
    color: var(--oil-text);
  }

  .oil-detail .oil-section {
    min-width: 0;
    padding: 36px 0;
    scroll-margin-top: 84px;
  }

  .oil-detail .oil-section-title {
    margin: 0 0 18px;
    color: var(--oil-text);
    font-family: var(--oil-serif);
    font-size: 30px;
    font-weight: 700;
    line-height: 1.5;
    letter-spacing: 0.1em;
  }

  .oil-detail .oil-body {
    color: color-mix(in srgb, var(--oil-text) 82%, var(--oil-muted));
    font-size: 21px;
    line-height: 2.15;
    letter-spacing: 0.03em;
    overflow-wrap: anywhere;
  }

  .oil-detail .oil-line + .oil-line {
    margin-top: 8px;
  }

  .oil-detail .oil-blank {
    height: 12px;
  }

  .oil-detail .oil-numbered,
  .oil-detail .oil-bullet {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 12px;
  }

  .oil-detail .oil-number {
    min-width: 1.5em;
    color: var(--oil-accent);
    font-family: var(--oil-serif);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .oil-detail .oil-bullet-dot {
    color: var(--oil-accent);
    font-size: 0.55em;
    line-height: 3.9;
  }

  .oil-detail strong {
    color: var(--oil-text);
    font-weight: 700;
  }

  .oil-detail mark {
    border-radius: 5px;
    padding: 1px 6px;
    background: var(--oil-mark-bg);
    color: var(--oil-mark-text);
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }

  .oil-detail .oil-empty {
    color: var(--oil-muted);
    font-size: 17px;
    font-style: italic;
    line-height: 1.9;
    opacity: 0.75;
  }

  .oil-detail .oil-inset {
    border: 0;
    border-radius: 22px;
    padding: 26px 30px;
    background: var(--oil-soft);
    box-shadow: none;
  }

  .oil-detail .oil-section.is-warn .oil-inset {
    background: var(--oil-warn-bg);
  }

  .oil-detail .oil-effects {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  @media (min-width: 900px) {
    .oil-detail .oil-effects {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 44px;
    }
  }

  @media (min-width: 1200px) {
    .oil-detail .oil-hero {
      padding: 72px 72px 56px;
    }

    .oil-detail .oil-reading {
      padding: 16px 72px 32px;
    }
  }

  @media (max-width: 640px) {
    .oil-detail .oil-header-inner {
      gap: 12px;
      padding: 10px 16px;
    }

    .oil-detail .oil-header-name {
      font-size: 21px;
    }

    .oil-detail .oil-header-actions {
      gap: 8px;
    }

    .oil-detail .oil-back,
    .oil-detail .oil-print {
      padding: 8px 15px;
    }

    .oil-detail .oil-page {
      gap: 16px;
      padding: 16px 12px 56px;
    }

    .oil-detail .oil-panel {
      border-radius: 24px;
    }

    .oil-detail .oil-hero {
      padding: 44px 24px 32px;
    }

    .oil-detail .oil-hero::before {
      top: -120px;
      right: -130px;
    }

    .oil-detail .oil-hero::after {
      top: -70px;
      right: -90px;
    }

    .oil-detail .oil-lead {
      margin-top: 28px;
      font-size: 18px;
    }

    .oil-detail .oil-facts {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-top: 34px;
    }

    .oil-detail .oil-fact {
      padding: 14px 16px 16px;
    }

    .oil-detail .oil-fact dd {
      font-size: 19px;
    }

    .oil-detail .oil-reading {
      padding: 4px 24px 12px;
    }

    .oil-detail .oil-section {
      padding: 26px 0;
    }

    .oil-detail .oil-section-title {
      font-size: 24px;
    }

    .oil-detail .oil-body {
      font-size: 19px;
    }

    .oil-detail .oil-inset {
      padding: 20px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .oil-detail .oil-panel {
      animation: none;
    }

    .oil-detail .oil-scroll {
      scroll-behavior: auto;
    }

    .oil-detail .oil-back,
    .oil-detail .oil-print,
    .oil-detail .oil-nav-chip {
      transition: none;
    }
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

function splitTagText(value) {
  return asText(value)
    .split(/[、,，;；/／\n]+/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function renderInline(text) {
  return asText(text)
    .split(/(\*\*.*?\*\*|==.*?==|《.*?》|【.*?】)/g)
    .map((part, index) => {
      if (!part) return null;

      if (part.startsWith('==') && part.endsWith('==')) {
        return <mark key={index}>{part.slice(2, -2)}</mark>;
      }

      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      }

      if (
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
  const text = asText(value)
    .replace(/\r\n?/g, '\n')
    .replace(/^\s*\n/, '')
    .replace(/\s+$/, '');

  if (!text.trim()) {
    return <span className="oil-empty">{emptyText}</span>;
  }

  return (
    <div className="oil-body">
      {text.split('\n').map((line, index) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return (
            <div
              key={index}
              className="oil-blank"
              aria-hidden="true"
            />
          );
        }

        const numbered = trimmed.match(
          /^(\d+[.、．]|[一二三四五六七八九十百]+[、.．])\s*(.*)$/
        );

        if (numbered) {
          return (
            <div key={index} className="oil-line oil-numbered">
              <span className="oil-number">{numbered[1]}</span>

              <div>{renderInline(numbered[2])}</div>
            </div>
          );
        }

        if (trimmed.startsWith('●')) {
          return (
            <div key={index} className="oil-line oil-bullet">
              <span className="oil-bullet-dot">●</span>

              <div>{renderInline(trimmed.slice(1).trim())}</div>
            </div>
          );
        }

        const colonIndex = emphasizeLabel
          ? trimmed.search(/[：:]/)
          : -1;

        if (colonIndex > 0) {
          return (
            <div key={index} className="oil-line">
              <strong>
                {renderInline(trimmed.slice(0, colonIndex + 1))}
              </strong>{' '}
              {renderInline(trimmed.slice(colonIndex + 1))}
            </div>
          );
        }

        return (
          <div key={index} className="oil-line">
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
  warn = false,
  emphasizeLabel = false,
  emptyText = '無記載',
}) {
  return (
    <section
      id={id ? `oil-sec-${id}` : undefined}
      className={`oil-section${warn ? ' is-warn' : ''}`}
    >
      <h3 className="oil-section-title">{title}</h3>

      <div className={inset ? 'oil-inset' : undefined}>
        <FormattedText
          value={value}
          emptyText={emptyText}
          emphasizeLabel={emphasizeLabel}
        />
      </div>
    </section>
  );
}

function SectionNav({ items, scrollRef, onJump }) {
  const itemKey = items.map((entry) => entry.id).join('|');
  const [activeId, setActiveId] = useState(items[0]?.id || '');
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });
  const navRef = useRef(null);
  const chipRefs = useRef({});
  const lockRef = useRef(false);
  const lockTimerRef = useRef(0);

  useEffect(() => {
    const root = scrollRef.current;

    if (!root || items.length === 0) return undefined;

    let frame = 0;

    const update = () => {
      frame = 0;

      if (lockRef.current) return;

      const rootTop = root.getBoundingClientRect().top;
      let current = items[0].id;

      for (const entry of items) {
        const element = document.getElementById(`oil-sec-${entry.id}`);

        if (!element) continue;

        if (element.getBoundingClientRect().top - rootTop <= 140) {
          current = entry.id;
        }
      }

      if (root.scrollTop + root.clientHeight >= root.scrollHeight - 4) {
        current = items[items.length - 1].id;
      }

      setActiveId(current);
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    root.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      root.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemKey, scrollRef]);

  useEffect(() => {
    const measure = () => {
      const chip = chipRefs.current[activeId];
      const nav = navRef.current;

      if (!chip || !nav) return;

      setIndicator({
        left: chip.offsetLeft,
        width: chip.offsetWidth,
        ready: true,
      });

      nav.scrollTo({
        left: chip.offsetLeft - (nav.clientWidth - chip.offsetWidth) / 2,
        behavior: 'smooth',
      });
    };

    measure();
    window.addEventListener('resize', measure);

    return () => window.removeEventListener('resize', measure);
  }, [activeId, itemKey]);

  useEffect(() => () => window.clearTimeout(lockTimerRef.current), []);

  const handleClick = (id) => {
    setActiveId(id);
    lockRef.current = true;
    window.clearTimeout(lockTimerRef.current);
    lockTimerRef.current = window.setTimeout(() => {
      lockRef.current = false;
    }, 800);
    onJump(id);
  };

  return (
    <nav className="oil-nav" aria-label="內容導覽" ref={navRef}>
      <span
        aria-hidden="true"
        className={`oil-nav-indicator${indicator.ready ? ' is-ready' : ''}`}
        style={{
          width: indicator.width,
          transform: `translateX(${indicator.left}px)`,
        }}
      />

      {items.map((entry) => (
        <button
          key={entry.id}
          type="button"
          ref={(node) => {
            chipRefs.current[entry.id] = node;
          }}
          className={`oil-nav-chip${activeId === entry.id ? ' is-active' : ''}`}
          aria-current={activeId === entry.id ? 'true' : undefined}
          onClick={() => handleClick(entry.id)}
        >
          {entry.label}
        </button>
      ))}
    </nav>
  );
}

export default function OilModal({
  item,
  onClose,
  onPrint,
  backLabel = '返回列表',
}) {

  
    const scrollRef = useRef(null);

  if (!item) return null;

  const oilTable = item.oilTable || {};
  const oilDetails = item.oilDetails || {};

  const name = firstText(item.name).trim() || '未命名';

  const englishName = firstText(
    item.englishName,
    item['英文名稱']
  );

  const getValue = (...keys) => {
    for (const key of keys) {
      const value = firstText(
        oilDetails[key],
        oilTable[key],
        item[key]
      );

      if (value) return value;
    }

    return '';
  };

  const constitutionTag = getValue('constitutionTag');
  const chemicalTag = getValue('chemicalTag');

  const tagMap = new Map();

  splitTagText(constitutionTag).forEach((tag) =>
    tagMap.set(tag, 'body')
  );

  splitTagText(chemicalTag).forEach((tag) => {
    if (!tagMap.has(tag)) tagMap.set(tag, 'chem');
  });

  const tagList = Array.from(tagMap, ([text, kind]) => ({
    text,
    kind,
  }));

  const description = firstText(
    item.description,
    oilDetails.description,
    oilTable.description
  );

  const rows = [
    { label: '別名', value: getValue('alias') },
    { label: '植物種類／萃取部位', value: getValue('typePart') },
    { label: '萃取方法', value: getValue('method') },
    { label: '學名', value: getValue('latin') },
    { label: '科名', value: getValue('family') },
    { label: '性味', value: getValue('nature') },
    { label: '五行', value: getValue('property') },
    { label: '歸經', value: getValue('meridian') },
    { label: '脈輪', value: getValue('chakra') },
    { label: '主治', value: getValue('indications') },
    { label: '音符', value: getValue('noteAnalogy') },
    { label: '星球', value: getValue('planet') },
    { label: '產地', value: getValue('origin') },
  ].filter((row) => asText(row.value).trim());

  const navItems = [
    { id: 'scent', label: '氣味', has: getValue('scent') },
    { id: 'appearance', label: '外觀', has: getValue('appearance') },
    { id: 'history', label: '歷史神話', has: getValue('historyMyth') },
    {
      id: 'chemistry',
      label: '化學結構',
      has: getValue('chemistry') || chemicalTag,
    },
    { id: 'caution', label: '注意事項', has: getValue('caution') },
    {
      id: 'effects',
      label: '療效',
      has:
        getValue('mindEffect') ||
        getValue('bodyEffect') ||
        getValue('skinEffect'),
    },
    {
      id: 'constitution',
      label: '體質',
      has: getValue('constitution'),
    },
    {
      id: 'medicine',
      label: '中西醫',
      has: getValue('WesternMedicine') || getValue('ChineseMedicine'),
    },
    { id: 'blending', label: '調和', has: getValue('blendingOils') },
    { id: 'formulas', label: '配方', has: getValue('formulas') },
    {
      id: 'carrier',
      label: '基底油',
      has: getValue('carrierOils', 'carrierOil'),
    },
    { id: 'usage', label: '使用方法', has: getValue('usage') },
  ].filter((entry) => entry.has);

  const jumpTo = (id) => {
    const element = document.getElementById(`oil-sec-${id}`);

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
    <div className="oil-detail">
      <style>{OIL_STYLES}</style>

      <header className="oil-header">
        <div className="oil-header-inner">
          <div className="oil-header-text">
            <p className="oil-eyebrow">本草百科 / ESSENTIAL OIL</p>

            <h1 className="oil-header-name">{name}</h1>
          </div>

          <div className="oil-header-actions">
            {typeof onPrint === 'function' && (
              <button
                type="button"
                onClick={handlePrint}
                className="oil-print"
              >
                列印
              </button>
            )}

            <button
              type="button"
              onClick={handleClose}
              className="oil-back"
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

      <main className="oil-scroll" ref={scrollRef}>
        <div className="oil-page">
          <section className="oil-panel oil-hero">
            <p className="oil-hero-eyebrow">ESSENTIAL OIL · 精油</p>

            <h2 className="oil-name">{name}</h2>

            {englishName && (
              <p className="oil-english">{englishName}</p>
            )}

            {tagList.length > 0 && (
              <div className="oil-tags">
                {tagList.map((tag) => (
                  <span
                    key={tag.text}
                    className={`oil-tag oil-tag--${tag.kind}`}
                  >
                    {tag.text}
                  </span>
                ))}
              </div>
            )}

            <p className="oil-lead">
              {description || '此項目目前尚未填寫簡介。'}
            </p>

            {rows.length > 0 && (
              <dl className="oil-facts">
                {rows.map((row) => (
                  <div
                    key={row.label}
                    className={`oil-fact${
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
            />
          )}

          <div className="oil-panel oil-reading">
            <DetailSection
              id="scent"
              title="氣味"
              value={getValue('scent')}
            />

            <DetailSection
              id="appearance"
              title="外觀"
              value={getValue('appearance')}
            />

            <DetailSection
              id="history"
              title="應用歷史與相關神話"
              value={getValue('historyMyth')}
              inset
            />

            <div className="oil-effects">
              <DetailSection
                id="chemistry"
                title="化學結構"
                value={getValue('chemistry')}
              />

              <DetailSection
                title="屬性補充"
                value={getValue('attribute')}
              />
            </div>

            <OilChemistryCharts
              chemistryText={getValue('chemistry')}
              chemistryData={
                oilDetails.chemistryData ??
                oilTable.chemistryData ??
                item.chemistryData
              }
              chemicalTag={chemicalTag}
              meridian={getValue('meridian')}
              constitution={`${constitutionTag} ${getValue('constitution')}`}
            />

            {getValue('caution') && (
              <DetailSection
                id="caution"
                title="注意事項"
                value={getValue('caution')}
                inset
                warn
              />
            )}

            <div className="oil-effects">
              <DetailSection
                id="effects"
                title="心靈療效"
                value={getValue('mindEffect')}
              />

              <DetailSection
                title="身體療效"
                value={getValue('bodyEffect')}
              />
            </div>

            <DetailSection
              title="皮膚療效"
              value={getValue('skinEffect')}
            />

            <DetailSection
              id="constitution"
              title="體質適用"
              value={getValue('constitution')}
              inset
            />

            <div className="oil-effects">
              <DetailSection
                id="medicine"
                title="西醫角度"
                value={getValue('WesternMedicine')}
                inset
              />

              <DetailSection
                title="中醫角度"
                value={getValue('ChineseMedicine')}
              />
            </div>

            <DetailSection
              id="blending"
              title="適合調和的精油"
              value={getValue('blendingOils')}
            />

            <DetailSection
              id="formulas"
              title="精油配方"
              value={getValue('formulas')}
              inset
            />

            <DetailSection
              id="carrier"
              title="按摩基底油"
              value={getValue('carrierOils', 'carrierOil')}
            />

            <DetailSection
              id="usage"
              title="使用方法"
              value={getValue('usage')}
              inset
            />
          </div>
        </div>
      </main>
    </div>
  );
}