import React, { useRef, useState } from 'react';
import PrintSelectDialog from './PrintSelectDialog';

const OTHER_DETAIL_STYLES = `
  .other-detail {
    --other-max: 1320px;
    --other-bg: #f1eeea;
    --other-surface: #faf8f5;
    --other-soft: #ebe6e0;
    --other-text: #3f4642;
    --other-muted: #7d827c;
    --other-border: #ddd7cf;
    --other-accent: #66786c;
    --other-selected: #e0e5dc;
    --other-selected-text: #4a5a4f;
    --other-accent-soft: color-mix(in srgb, var(--other-accent) 38%, transparent);
    --other-accent-wash: color-mix(in srgb, var(--other-accent) 9%, transparent);
    --other-mark-bg: #e6dcc9;
    --other-mark-text: #5a5040;
    --other-danger-bg: #f1e6df;
    --other-danger-text: #9a5f58;
    --other-shadow: 0 24px 56px -40px rgb(70 62 55 / 35%);
    --other-serif: "Noto Serif TC", "Source Han Serif TC", "Songti TC", "PMingLiU", serif;
    --other-ease: cubic-bezier(0.2, 0.7, 0.2, 1);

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
        var(--other-accent-wash),
        transparent 70%
      ),
      var(--other-bg);
    color: var(--other-text);
    color-scheme: light;
  }

  .other-detail,
  .other-detail *,
  .other-detail *::before,
  .other-detail *::after {
    box-sizing: border-box;
  }

  :root[data-app-theme='dark'] .other-detail {
    --other-bg: #26292a;
    --other-surface: #2e3233;
    --other-soft: #373c3c;
    --other-text: #e6e2db;
    --other-muted: #a3a8a1;
    --other-border: #454a49;
    --other-accent: #9db0a2;
    --other-selected: #3b4540;
    --other-selected-text: #d3ddd5;
    --other-mark-bg: #4d4637;
    --other-mark-text: #e6d9b8;
    --other-danger-bg: #3d3330;
    --other-danger-text: #e2b4ac;
    --other-shadow: 0 24px 56px -36px rgb(0 0 0 / 75%);

    color-scheme: dark;
  }

  .other-detail button {
    font: inherit;
  }

  .other-detail .other-header {
    position: relative;
    z-index: 4;
    flex-shrink: 0;
    border-bottom: 1px solid var(--other-border);
    background: var(--other-surface);
    padding-top: env(safe-area-inset-top, 0px);
  }

  .other-detail .other-header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    width: 100%;
    max-width: var(--other-max);
    margin: 0 auto;
    padding: 12px 24px;
  }

  .other-detail .other-header-text {
    min-width: 0;
  }

  .other-detail .other-header-actions {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 10px;
  }

  .other-detail .other-eyebrow {
    margin: 0;
    color: var(--other-accent);
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.24em;
    line-height: 1.6;
  }

  .other-detail .other-header-name {
    margin: 1px 0 0;
    overflow: hidden;
    color: var(--other-text);
    font-family: var(--other-serif);
    font-size: 21px;
    font-weight: 600;
    letter-spacing: 0.1em;
    line-height: 1.5;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .other-detail .other-back,
  .other-detail .other-print {
    display: inline-flex;
    min-height: 42px;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid var(--other-border);
    border-radius: 999px;
    padding: 8px 20px;
    background: var(--other-surface);
    color: var(--other-text);
    font-size: 14px;
    letter-spacing: 0.06em;
    line-height: 1.5;
    cursor: pointer;
    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      transform 180ms var(--other-ease);
  }

  .other-detail .other-print {
    border-color: var(--other-accent);
    background: var(--other-accent);
    color: var(--other-surface);
    font-weight: 600;
  }

  .other-detail .other-back:hover {
    border-color: var(--other-accent);
    background: var(--other-soft);
  }

  .other-detail .other-print:hover {
    opacity: 0.92;
  }

  .other-detail .other-back:active,
  .other-detail .other-print:active {
    transform: scale(0.97);
  }

  .other-detail button:focus-visible {
    outline: 2px solid var(--other-accent);
    outline-offset: 3px;
  }

  .other-detail .other-scroll {
    min-height: 0;
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
    scroll-behavior: smooth;
    scrollbar-width: thin;
    scrollbar-color: var(--other-border) transparent;
  }

  .other-detail .other-page {
    display: grid;
    gap: 22px;
    width: 100%;
    max-width: var(--other-max);
    margin: 0 auto;
    padding: 32px 24px;
    padding-bottom: max(72px, env(safe-area-inset-bottom, 0px));
  }

  .other-detail .other-panel {
    min-width: 0;
    border: 1px solid var(--other-border);
    border-radius: 32px;
    background: var(--other-surface);
    box-shadow: var(--other-shadow);
    animation: other-rise 480ms var(--other-ease) both;
  }

  .other-detail .other-reading {
    padding: 8px 56px 16px;
    animation-delay: 90ms;
  }

  @keyframes other-rise {
    from {
      opacity: 0;
      transform: translateY(14px);
    }

    to {
      opacity: 1;
      transform: none;
    }
  }

  .other-detail .other-hero {
    position: relative;
    overflow: hidden;
    padding: 64px 56px 48px;
    background:
      linear-gradient(
        155deg,
        var(--other-accent-wash) 0%,
        transparent 60%
      ),
      var(--other-surface);
  }

  .other-detail .other-hero::before,
  .other-detail .other-hero::after {
    position: absolute;
    border-radius: 50%;
    pointer-events: none;
    content: "";
  }

  .other-detail .other-hero::before {
    top: -150px;
    right: -120px;
    width: 440px;
    height: 440px;
    background: var(--other-accent-wash);
    opacity: 0.5;
  }

  .other-detail .other-hero::after {
    top: -80px;
    right: -50px;
    width: 300px;
    height: 300px;
    background: var(--other-accent-wash);
    opacity: 0.9;
  }

  .other-detail .other-hero > * {
    position: relative;
    z-index: 1;
  }

  .other-detail .other-hero-eyebrow {
    margin: 0 0 18px;
    color: var(--other-accent);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.34em;
  }

  .other-detail .other-name {
    margin: 0;
    color: var(--other-text);
    font-family: var(--other-serif);
    font-size: clamp(44px, 6.4vw, 72px);
    font-weight: 700;
    line-height: 1.25;
    letter-spacing: 0.12em;
    overflow-wrap: anywhere;
  }

  .other-detail .other-english {
    margin: 14px 0 0;
    color: var(--other-muted);
    font-family: Georgia, "Times New Roman", serif;
    font-size: clamp(18px, 2vw, 24px);
    font-style: italic;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .other-detail .other-tags {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-top: 26px;
  }

  .other-detail .other-tag {
    display: inline-flex;
    max-width: 100%;
    align-items: center;
    gap: 8px;
    border: 0;
    border-radius: 999px;
    padding: 5px 15px 5px 12px;
    background: var(--other-soft);
    color: var(--other-muted);
    font-size: 14px;
    letter-spacing: 0.06em;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .other-detail .other-tag::before {
    width: 7px;
    height: 7px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--other-muted);
    opacity: 0.5;
    content: "";
  }

  .other-detail .other-tag--body {
    background: var(--other-accent-wash);
    color: var(--other-selected-text);
  }

  .other-detail .other-tag--body::before {
    background: var(--other-accent);
    opacity: 1;
  }

  :root[data-app-theme='dark'] .other-detail .other-tag--body {
    color: var(--other-text);
  }

  .other-detail .other-lead {
    max-width: 74ch;
    margin: 34px 0 0;
    color: var(--other-text);
    font-family: var(--other-serif);
    font-size: 18px;
    line-height: 2.1;
    letter-spacing: 0.03em;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    opacity: 0.88;
  }

  .other-detail .other-facts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 14px;
    margin: 44px 0 0;
  }

  .other-detail .other-fact {
    min-width: 0;
    border-radius: 18px;
    padding: 16px 20px 18px;
    background: var(--other-soft);
  }

  .other-detail .other-fact.is-wide {
    grid-column: 1 / -1;
  }

  .other-detail .other-fact dt {
    margin: 0 0 6px;
    color: var(--other-muted);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.18em;
    line-height: 1.7;
  }

  .other-detail .other-fact dd {
    min-width: 0;
    margin: 0;
    color: var(--other-text);
    font-family: var(--other-serif);
    font-size: 18px;
    font-weight: 500;
    line-height: 1.8;
    letter-spacing: 0.03em;
  }

  .other-detail .other-fact .other-body {
    color: inherit;
    font-size: inherit;
    line-height: inherit;
  }

  .other-detail .other-toc {
    border-radius: 28px;
    padding: 24px 28px 22px;
    background: var(--other-surface);
    box-shadow: var(--other-shadow);
    animation: other-rise 480ms var(--other-ease) both;
    animation-delay: 45ms;
  }

  .other-detail .other-toc-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
  }

  .other-detail .other-small-title {
    margin: 0;
    color: var(--other-text);
    font-family: var(--other-serif);
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.1em;
    line-height: 1.6;
  }

  .other-detail .other-toc-count {
    color: var(--other-muted);
    font-size: 12px;
    letter-spacing: 0.06em;
    white-space: nowrap;
  }

  .other-detail .other-toc-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 4px 12px;
    max-height: 280px;
    overflow-y: auto;
    padding: 2px;
    scrollbar-width: thin;
    scrollbar-color: var(--other-border) transparent;
  }

  .other-detail .other-toc-link {
    display: flex;
    align-items: baseline;
    gap: 10px;
    width: 100%;
    border: 0;
    border-radius: 12px;
    padding: 8px 12px;
    background: transparent;
    color: var(--other-muted);
    text-align: left;
    cursor: pointer;
    transition:
      background-color 160ms ease,
      color 160ms ease;
  }

  .other-detail .other-toc-link:hover {
    background: var(--other-soft);
    color: var(--other-text);
  }

  .other-detail .other-toc-number {
    flex-shrink: 0;
    color: var(--other-accent);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    line-height: 1.9;
  }

  .other-detail .other-toc-label {
    min-width: 0;
    font-size: 14px;
    line-height: 1.9;
    overflow-wrap: anywhere;
  }

  .other-detail .other-section {
    min-width: 0;
    padding: 26px 0;
  }

  .other-detail .other-section-title {
    margin: 0 0 14px;
    color: var(--other-text);
    font-family: var(--other-serif);
    font-size: 27px;
    font-weight: 700;
    line-height: 1.5;
    letter-spacing: 0.1em;
  }

  .other-detail .other-body {
    color: color-mix(in srgb, var(--other-text) 78%, var(--other-muted));
    font-size: 17px;
    line-height: 2.1;
    letter-spacing: 0.02em;
    overflow-wrap: anywhere;
  }

  .other-detail .other-line + .other-line {
    margin-top: 8px;
  }

  .other-detail .other-blank {
    height: 12px;
  }

  .other-detail .other-numbered,
  .other-detail .other-bullet {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 12px;
  }

  .other-detail .other-number {
    min-width: 1.5em;
    color: var(--other-accent);
    font-family: var(--other-serif);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .other-detail .other-bullet-dot {
    color: var(--other-accent);
    font-size: 0.55em;
    line-height: 3.9;
  }

  .other-detail strong {
    color: var(--other-text);
    font-weight: 700;
  }

  .other-detail mark {
    border-radius: 5px;
    padding: 1px 6px;
    background: var(--other-mark-bg);
    color: var(--other-mark-text);
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }

  .other-detail .other-inset {
    border-radius: 22px;
    padding: 26px 30px;
    background: var(--other-soft);
  }

  .other-detail .other-knowledge {
    min-width: 0;
    scroll-margin-top: 24px;
  }

  .other-detail .other-knowledge + .other-knowledge {
    margin-top: 34px;
  }

  .other-detail .other-knowledge-head {
    display: flex;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 14px;
  }

  .other-detail .other-section-number {
    flex-shrink: 0;
    color: var(--other-accent);
    font-size: 13px;
    font-weight: 600;
    line-height: 1.8;
    font-variant-numeric: tabular-nums;
  }

  .other-detail .other-knowledge-title {
    min-width: 0;
    margin: 0;
    color: var(--other-text);
    font-family: var(--other-serif);
    font-size: 23px;
    font-weight: 700;
    line-height: 1.7;
    letter-spacing: 0.06em;
    overflow-wrap: anywhere;
  }

  .other-detail .other-knowledge-children {
    margin-top: 26px;
    padding-left: 22px;
  }

  .other-detail .other-knowledge-children .other-knowledge-title {
    font-size: 19px;
    letter-spacing: 0.04em;
  }

  .other-detail .other-block + .other-block {
    margin-top: 18px;
  }

  .other-detail .other-subtitle {
    margin: 0;
    color: var(--other-accent);
    font-size: 17px;
    font-weight: 700;
    line-height: 1.8;
    letter-spacing: 0.06em;
  }

  .other-detail .other-table-wrap {
    max-width: 100%;
    overflow: hidden;
    border-radius: 18px;
    background: var(--other-soft);
  }

  .other-detail .other-table-scroll {
    overflow-x: auto;
  }

  .other-detail .other-table {
    width: 100%;
    min-width: 480px;
    border-collapse: collapse;
    text-align: left;
  }

  .other-detail .other-table td,
  .other-detail .other-table th {
    border-top: 1px solid var(--other-border);
    padding: 14px 18px;
    vertical-align: middle;
  }

  .other-detail .other-table tr:first-child td,
  .other-detail .other-table tr:first-child th {
    border-top: 0;
  }

  .other-detail .other-table th {
    width: 28%;
    background: color-mix(in srgb, var(--other-soft) 80%, var(--other-border));
    color: var(--other-text);
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.04em;
    line-height: 1.9;
    text-align: left;
    overflow-wrap: anywhere;
  }

  .other-detail .other-alert {
    border-radius: 22px;
    padding: 22px 28px;
    background: var(--other-danger-bg);
  }

  .other-detail .other-alert .other-body,
  .other-detail .other-alert strong {
    color: var(--other-danger-text);
  }

  .other-detail .other-empty {
    margin: 0;
    color: var(--other-muted);
    font-size: 15px;
    line-height: 1.9;
  }

  .other-detail .other-empty-state {
    margin: 24px 0;
    border-radius: 22px;
    padding: 40px 24px;
    background: var(--other-soft);
    text-align: center;
  }

  .other-detail .other-empty-state .other-small-title {
    margin-bottom: 8px;
  }

  @media (min-width: 1200px) {
    .other-detail .other-hero {
      padding: 72px 72px 56px;
    }

    .other-detail .other-reading {
      padding: 12px 72px 20px;
    }
  }

  @media (max-width: 640px) {
    .other-detail .other-header-inner {
      gap: 12px;
      padding: 10px 16px;
    }

    .other-detail .other-header-name {
      font-size: 19px;
    }

    .other-detail .other-header-actions {
      gap: 8px;
    }

    .other-detail .other-back,
    .other-detail .other-print {
      padding: 8px 15px;
    }

    .other-detail .other-page {
      gap: 16px;
      padding: 16px 12px 56px;
    }

    .other-detail .other-panel,
    .other-detail .other-toc {
      border-radius: 24px;
    }

    .other-detail .other-hero {
      padding: 44px 24px 32px;
    }

    .other-detail .other-hero::before {
      top: -120px;
      right: -130px;
    }

    .other-detail .other-hero::after {
      top: -70px;
      right: -90px;
    }

    .other-detail .other-lead {
      margin-top: 28px;
      font-size: 17px;
    }

    .other-detail .other-facts {
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
      margin-top: 34px;
    }

    .other-detail .other-fact {
      padding: 14px 16px 16px;
    }

    .other-detail .other-fact dd {
      font-size: 17px;
    }

    .other-detail .other-toc {
      padding: 20px;
    }

    .other-detail .other-toc-list {
      grid-template-columns: minmax(0, 1fr);
      max-height: 240px;
    }

    .other-detail .other-reading {
      padding: 4px 24px 8px;
    }

    .other-detail .other-section {
      padding: 20px 0;
    }

    .other-detail .other-section-title {
      margin-bottom: 12px;
      font-size: 21px;
    }

    .other-detail .other-body {
      font-size: 16.5px;
    }

    .other-detail .other-inset,
    .other-detail .other-alert {
      padding: 20px;
    }

    .other-detail .other-knowledge-children {
      padding-left: 12px;
    }

    .other-detail .other-knowledge-title {
      font-size: 20px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .other-detail .other-panel,
    .other-detail .other-toc {
      animation: none;
    }

    .other-detail .other-scroll {
      scroll-behavior: auto;
    }

    .other-detail .other-back,
    .other-detail .other-print,
    .other-detail .other-toc-link {
      transition: none;
    }
  }
`;

const DETAIL_FIELDS = [
  ['alias', '別名'],
  ['tag', '核心標籤'],
];

function asText(value) {
  if (Array.isArray(value)) {
    return value.map(asText).filter(Boolean).join('\n');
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

function getCategoryLabel(category) {
  const value = asText(category).trim();

  return !value || value === '其他'
    ? '名詞材料'
    : value;
}

function getFieldValue(item, key) {
  return firstText(
    item?.[key],
    item?.oilDetails?.[key],
    item?.acuDetails?.[key]
  );
}

function normalizeSections(value) {
  if (Array.isArray(value)) {
    return value.filter(
      (entry) => entry && typeof entry === 'object'
    );
  }

  if (value && typeof value === 'object') {
    return Object.values(value).filter(
      (entry) => entry && typeof entry === 'object'
    );
  }

  return [];
}

function normalizeBlocks(section) {
  const blocks = normalizeSections(section?.blocks);

  if (blocks.length > 0) {
    return blocks;
  }

  const legacyText = asText(section?.text);

  return legacyText.trim()
    ? [{ type: 'text', text: legacyText }]
    : [];
}

function getSectionTitle(section, index) {
  return firstText(
    section?.title,
    section?.name,
    `第 ${index + 1} 節`
  );
}

function getSectionId(path) {
  return `other-knowledge-section-${path.join('-')}`;
}

function buildPrintNodes(
  sections,
  parentNumber = '',
  parentPath = []
) {
  return normalizeSections(sections).map((section, index) => {
    const path = [...parentPath, index];

    const number = parentNumber
      ? `${parentNumber}.${index + 1}`
      : `${index + 1}`;

    return {
      id: path.join('-'),
      badge: number,
      label: getSectionTitle(section, index),
      children: buildPrintNodes(section.children, number, path),
    };
  });
}

function buildKnowledgeToc(
  sections,
  parentNumber = '',
  parentPath = []
) {
  return normalizeSections(sections).flatMap(
    (section, index) => {
      const path = [...parentPath, index];

      const number = parentNumber
        ? `${parentNumber}.${index + 1}`
        : `${index + 1}`;

      return [
        {
          id: getSectionId(path),
          number,
          title: getSectionTitle(section, index),
          level: parentPath.length,
        },
        ...buildKnowledgeToc(section.children, number, path),
      ];
    }
  );
}

function renderInline(value) {
  return asText(value)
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

function FormattedText({ value }) {
  const text = asText(value).replace(/\r\n?/g, '\n').trim();

  if (!text) return null;

  return (
    <div className="other-body">
      {text.split('\n').map((line, index) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return (
            <div
              key={index}
              className="other-blank"
              aria-hidden="true"
            />
          );
        }

        const numbered = trimmed.match(
          /^(\d+[.、．]|[一二三四五六七八九十百]+[、.．])\s*(.*)$/
        );

        if (numbered) {
          return (
            <div key={index} className="other-line other-numbered">
              <span className="other-number">{numbered[1]}</span>

              <div>{renderInline(numbered[2])}</div>
            </div>
          );
        }

        if (trimmed.startsWith('●')) {
          return (
            <div key={index} className="other-line other-bullet">
              <span className="other-bullet-dot" aria-hidden="true">
                ●
              </span>

              <div>{renderInline(trimmed.slice(1).trim())}</div>
            </div>
          );
        }

        return (
          <div key={index} className="other-line">
            {renderInline(trimmed)}
          </div>
        );
      })}
    </div>
  );
}

function KnowledgeBlock({ block }) {
  const type = block?.type || 'text';

  if (type === 'table') {
    const rows = normalizeSections(block?.rows).filter(
      (row) =>
        asText(row.left).trim() || asText(row.right).trim()
    );

    if (!rows.length) return null;

    return (
      <div className="other-block">
        <div className="other-table-wrap">
          <div
            className="other-table-scroll"
            tabIndex={0}
            role="region"
            aria-label="內容表格，可橫向捲動"
          >
            <table className="other-table">
              <tbody>
                {rows.map((row, index) => (
                  <tr key={`${row.id || 'row'}-${index}`}>
                    <th scope="row">{renderInline(row.left)}</th>

                    <td>
                      <FormattedText value={row.right} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  const text = firstText(
    block?.text,
    block?.content,
    block?.description
  );

  if (!text.trim()) return null;

  if (type === 'subtitle') {
    return (
      <div className="other-block">
        <h4 className="other-subtitle">{renderInline(text)}</h4>
      </div>
    );
  }

  return (
    <div className="other-block">
      <FormattedText value={text} />
    </div>
  );
}

function KnowledgeSections({
  sections,
  parentPath = [],
  parentNumber = '',
}) {
  const sectionList = normalizeSections(sections);

  if (!sectionList.length) return null;

  return (
    <div
      className={
        parentPath.length ? 'other-knowledge-children' : undefined
      }
    >
      {sectionList.map((section, index) => {
        const path = [...parentPath, index];

        const number = parentNumber
          ? `${parentNumber}.${index + 1}`
          : `${index + 1}`;

        const blocks = normalizeBlocks(section);
        const children = normalizeSections(section.children);

        return (
          <article
            key={getSectionId(path)}
            id={getSectionId(path)}
            className="other-knowledge"
          >
            <div className="other-knowledge-head">
              <span className="other-section-number">{number}</span>

              <h3 className="other-knowledge-title">
                {getSectionTitle(section, index)}
              </h3>
            </div>

            {blocks.map((block, blockIndex) => (
              <KnowledgeBlock
                key={`${block.id || 'block'}-${blockIndex}`}
                block={block}
              />
            ))}

            <KnowledgeSections
              sections={children}
              parentPath={path}
              parentNumber={number}
            />
          </article>
        );
      })}
    </div>
  );
}

function DetailSection({ title, children, inset = false }) {
  return (
    <section className="other-section">
      <h2 className="other-section-title">{title}</h2>

      <div className={inset ? 'other-inset' : undefined}>
        {children}
      </div>
    </section>
  );
}

export default function OtherDetailPage({
  item,
  onClose,
  onPrint,
  backLabel = '返回列表',
}) {
  const rootRef = useRef(null);
  const [printDialogOpen, setPrintDialogOpen] = useState(false);

  if (!item) return null;

  const name = asText(item.name).trim() || '未命名';

  const englishName = getFieldValue(item, 'englishName').trim();

  const type = getFieldValue(item, 'type').trim();

  const categoryLabel = getCategoryLabel(item.category);

  const fields = DETAIL_FIELDS.map(([key, label]) => ({
    key,
    label,
    value: getFieldValue(item, key),
  })).filter((field) => field.value.trim());

  const description = asText(item.description).trim();

  const introduction = asText(
    item.knowledgeDetails?.introduction
  ).trim();

  const sections = normalizeSections(
    item.knowledgeDetails?.sections
  );

  const note = asText(item.note).trim();

  const caution = firstText(
    item.caution,
    item.contraindication
  ).trim();

  const tocItems = buildKnowledgeToc(sections);

  const hasReadingContent = Boolean(
    introduction || sections.length || note || caution
  );

  const handlePrint = () => {
    if (typeof onPrint !== 'function') return;

    if (sections.length > 0) {
      setPrintDialogOpen(true);
      return;
    }

    onPrint();
  };

  const handlePrintConfirm = (ids) => {
    setPrintDialogOpen(false);

    if (typeof onPrint === 'function') {
      onPrint({ sectionKeys: ids });
    }
  };

  const scrollToSection = (id) => {
    const element = rootRef.current
      ? Array.from(
          rootRef.current.querySelectorAll('.other-knowledge[id]')
        ).find((node) => node.id === id)
      : null;

    if (!element) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    element.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="other-detail" ref={rootRef}>
      <style>{OTHER_DETAIL_STYLES}</style>

      {printDialogOpen && (
        <PrintSelectDialog
          title="列印名詞材料"
          nodes={buildPrintNodes(sections)}
          onConfirm={handlePrintConfirm}
          onCancel={() => setPrintDialogOpen(false)}
        />
      )}

      <header className="other-header">
        <div className="other-header-inner">
          <div className="other-header-text">
            <p className="other-eyebrow">
              本草百科 / GLOSSARY &amp; MATERIAL
            </p>

            <h1 className="other-header-name">{name}</h1>
          </div>

          <div className="other-header-actions">
            {typeof onPrint === 'function' && (
              <button
                type="button"
                className="other-print"
                onClick={handlePrint}
              >
                列印
              </button>
            )}

            <button
              type="button"
              className="other-back"
              onClick={() => {
                if (typeof onClose === 'function') {
                  onClose();
                }
              }}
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

      <main className="other-scroll">
        <div className="other-page">
          <section className="other-panel other-hero">
            <p className="other-hero-eyebrow">
              GLOSSARY · 名詞材料
            </p>

            <h2 className="other-name">{name}</h2>

            {englishName && (
              <p className="other-english">{englishName}</p>
            )}

            <div className="other-tags">
              <span className="other-tag">{categoryLabel}</span>

              {type && type !== categoryLabel && (
                <span className="other-tag other-tag--body">
                  {type}
                </span>
              )}
            </div>

            {description && (
              <p className="other-lead">{description}</p>
            )}

            {fields.length > 0 && (
              <dl className="other-facts">
                {fields.map((field) => (
                  <div
                    key={field.key}
                    className={`other-fact${
                      field.value.length > 24 ? ' is-wide' : ''
                    }`}
                  >
                    <dt>{field.label}</dt>

                    <dd>
                      <FormattedText value={field.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          {tocItems.length > 0 && (
            <nav className="other-toc" aria-label="內容目錄">
              <div className="other-toc-head">
                <h3 className="other-small-title">內容目錄</h3>

                <span className="other-toc-count">
                  {tocItems.length} 個章節
                </span>
              </div>

              <div className="other-toc-list">
                {tocItems.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    className="other-toc-link"
                    style={{
                      paddingLeft: 12 + Math.min(entry.level, 4) * 14,
                    }}
                    onClick={() => scrollToSection(entry.id)}
                  >
                    <span className="other-toc-number">
                      {entry.number}
                    </span>

                    <span className="other-toc-label">
                      {entry.title}
                    </span>
                  </button>
                ))}
              </div>
            </nav>
          )}

          <div className="other-panel other-reading">
            {introduction && (
              <DetailSection title="詳細介紹" inset>
                <FormattedText value={introduction} />
              </DetailSection>
            )}

            {sections.length > 0 && (
              <DetailSection title="內容架構">
                <KnowledgeSections sections={sections} />
              </DetailSection>
            )}

            {note && (
              <DetailSection title="補充說明" inset>
                <FormattedText value={note} />
              </DetailSection>
            )}

            {caution && (
              <DetailSection title="注意事項">
                <div className="other-alert">
                  <FormattedText value={caution} />
                </div>
              </DetailSection>
            )}

            {!hasReadingContent && (
              <div className="other-empty-state">
                <h2 className="other-small-title">
                  {description || fields.length
                    ? '基本資料已列於上方'
                    : '尚無詳細內容'}
                </h2>

                <p className="other-empty">
                  此項目目前尚未補充詳細介紹或章節內容。
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}