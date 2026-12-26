import React, { useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import SectionNav from './SectionNav';

const FORMULA_STYLES = `
  .formula-detail {
    --formula-max: 1320px;
    --formula-bg: #f1eeea;
    --formula-surface: #faf8f5;
    --formula-soft: #ebe6e0;
    --formula-text: #3f4642;
    --formula-muted: #7d827c;
    --formula-border: #ddd7cf;
    --formula-accent: #66786c;
    --formula-selected: #e0e5dc;
    --formula-selected-text: #4a5a4f;
    --formula-accent-soft: color-mix(in srgb, var(--formula-accent) 38%, transparent);
    --formula-accent-wash: color-mix(in srgb, var(--formula-accent) 9%, transparent);
    --formula-mark-bg: #e6dcc9;
    --formula-mark-text: #5a5040;
    --formula-danger-bg: #f1e6df;
    --formula-danger-text: #9a5f58;
    --formula-shadow: 0 24px 56px -40px rgb(70 62 55 / 35%);
    --formula-serif: "Noto Serif TC", "Source Han Serif TC", "Songti TC", "PMingLiU", serif;
    --formula-ease: cubic-bezier(0.2, 0.7, 0.2, 1);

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
        var(--formula-accent-wash),
        transparent 70%
      ),
      var(--formula-bg);
    color: var(--formula-text);
    color-scheme: light;
  }

  .formula-detail,
  .formula-detail *,
  .formula-detail *::before,
  .formula-detail *::after {
    box-sizing: border-box;
  }

  :root[data-app-theme='dark'] .formula-detail {
    --formula-bg: #26292a;
    --formula-surface: #2e3233;
    --formula-soft: #373c3c;
    --formula-text: #e6e2db;
    --formula-muted: #a3a8a1;
    --formula-border: #454a49;
    --formula-accent: #9db0a2;
    --formula-selected: #3b4540;
    --formula-selected-text: #d3ddd5;
    --formula-mark-bg: #4d4637;
    --formula-mark-text: #e6d9b8;
    --formula-danger-bg: #3d3330;
    --formula-danger-text: #e2b4ac;
    --formula-shadow: 0 24px 56px -36px rgb(0 0 0 / 75%);

    color-scheme: dark;
  }

  .formula-detail .formula-header {
    position: relative;
    z-index: 4;
    flex-shrink: 0;
    border-bottom: 1px solid var(--formula-border);
    background: var(--formula-surface);
    padding-top: env(safe-area-inset-top, 0px);
  }

  .formula-detail .formula-header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    width: 100%;
    max-width: var(--formula-max);
    margin: 0 auto;
    padding: 12px 24px;
  }

  .formula-detail .formula-header-text {
    min-width: 0;
  }

  .formula-detail .formula-header-actions {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 10px;
  }

  .formula-detail .formula-eyebrow {
    margin: 0;
    color: var(--formula-accent);
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.24em;
    line-height: 1.6;
  }

  .formula-detail .formula-header-name {
    margin: 1px 0 0;
    overflow: hidden;
    color: var(--formula-text);
    font-family: var(--formula-serif);
    font-size: 21px;
    font-weight: 600;
    letter-spacing: 0.1em;
    line-height: 1.5;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .formula-detail .formula-back,
  .formula-detail .formula-print {
    display: inline-flex;
    min-height: 42px;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid var(--formula-border);
    border-radius: 999px;
    padding: 8px 20px;
    background: var(--formula-surface);
    color: var(--formula-text);
    font-size: 14px;
    letter-spacing: 0.06em;
    line-height: 1.5;
    cursor: pointer;
    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      transform 180ms var(--formula-ease);
  }

  .formula-detail .formula-print {
    border-color: var(--formula-accent);
    background: var(--formula-accent);
    color: var(--formula-surface);
    font-weight: 600;
  }

  .formula-detail .formula-back:hover {
    border-color: var(--formula-accent);
    background: var(--formula-soft);
  }

  .formula-detail .formula-print:hover {
    opacity: 0.92;
  }

  .formula-detail .formula-back:active,
  .formula-detail .formula-print:active {
    transform: scale(0.97);
  }

  .formula-detail .formula-back:focus-visible,
  .formula-detail .formula-print:focus-visible,
  .formula-detail .formula-nav-chip:focus-visible {
    outline: 2px solid var(--formula-accent);
    outline-offset: 3px;
  }

  .formula-detail .formula-scroll {
    min-height: 0;
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
    scroll-behavior: smooth;
    scrollbar-width: thin;
    scrollbar-color: var(--formula-border) transparent;
  }

  .formula-detail .formula-page {
    display: grid;
    gap: 22px;
    width: 100%;
    max-width: var(--formula-max);
    margin: 0 auto;
    padding: 32px 24px;
    padding-bottom: max(72px, env(safe-area-inset-bottom, 0px));
  }

  .formula-detail .formula-panel {
    min-width: 0;
    border: 1px solid var(--formula-border);
    border-radius: 32px;
    background: var(--formula-surface);
    box-shadow: var(--formula-shadow);
    animation: formula-rise 480ms var(--formula-ease) both;
  }

  .formula-detail .formula-reading {
    padding: 8px 56px 16px;
    animation-delay: 90ms;
  }

  @keyframes formula-rise {
    from {
      opacity: 0;
      transform: translateY(14px);
    }

    to {
      opacity: 1;
      transform: none;
    }
  }

  .formula-detail .formula-hero {
    position: relative;
    overflow: hidden;
    padding: 64px 56px 48px;
    background:
      linear-gradient(
        155deg,
        var(--formula-accent-wash) 0%,
        transparent 60%
      ),
      var(--formula-surface);
  }

  .formula-detail .formula-hero::before,
  .formula-detail .formula-hero::after {
    position: absolute;
    border-radius: 50%;
    pointer-events: none;
    content: "";
  }

  .formula-detail .formula-hero::before {
    top: -150px;
    right: -120px;
    width: 440px;
    height: 440px;
    background: var(--formula-accent-wash);
    opacity: 0.5;
  }

  .formula-detail .formula-hero::after {
    top: -80px;
    right: -50px;
    width: 300px;
    height: 300px;
    background: var(--formula-accent-wash);
    opacity: 0.9;
  }

  .formula-detail .formula-hero > * {
    position: relative;
    z-index: 1;
  }

  .formula-detail .formula-hero-eyebrow {
    margin: 0 0 18px;
    color: var(--formula-accent);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.34em;
  }

  .formula-detail .formula-name {
    margin: 0;
    color: var(--formula-text);
    font-family: var(--formula-serif);
    font-size: clamp(44px, 6.4vw, 72px);
    font-weight: 700;
    line-height: 1.25;
    letter-spacing: 0.12em;
    overflow-wrap: anywhere;
  }

  .formula-detail .formula-alias {
    margin: 14px 0 0;
    color: var(--formula-muted);
    font-family: var(--formula-serif);
    font-size: clamp(17px, 1.8vw, 22px);
    line-height: 1.7;
    letter-spacing: 0.06em;
    overflow-wrap: anywhere;
  }

  .formula-detail .formula-tags {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-top: 26px;
  }

  .formula-detail .formula-tag {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: 0;
    border-radius: 999px;
    padding: 5px 15px 5px 12px;
    background: var(--formula-soft);
    color: var(--formula-muted);
    font-size: 14px;
    letter-spacing: 0.06em;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .formula-detail .formula-tag::before {
    width: 7px;
    height: 7px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--formula-muted);
    opacity: 0.5;
    content: "";
  }

  .formula-detail .formula-tag--body {
    background: var(--formula-accent-wash);
    color: var(--formula-selected-text);
  }

  .formula-detail .formula-tag--body::before {
    background: var(--formula-accent);
    opacity: 1;
  }

  :root[data-app-theme='dark'] .formula-detail .formula-tag--body {
    color: var(--formula-text);
  }

  .formula-detail .formula-lead {
    max-width: 74ch;
    margin: 34px 0 0;
    color: var(--formula-text);
    font-family: var(--formula-serif);
    font-size: 18px;
    line-height: 2.1;
    letter-spacing: 0.03em;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    opacity: 0.88;
  }

  .formula-detail .formula-facts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 14px;
    margin: 44px 0 0;
  }

  .formula-detail .formula-fact {
    min-width: 0;
    border-radius: 18px;
    padding: 16px 20px 18px;
    background: var(--formula-soft);
  }

  .formula-detail .formula-fact.is-wide {
    grid-column: 1 / -1;
  }

  .formula-detail .formula-fact dt {
    margin: 0 0 6px;
    color: var(--formula-muted);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.18em;
    line-height: 1.7;
  }

  .formula-detail .formula-fact dd {
    min-width: 0;
    margin: 0;
    color: var(--formula-text);
    font-family: var(--formula-serif);
    font-size: 18.5px;
    font-weight: 500;
    line-height: 1.8;
    letter-spacing: 0.03em;
  }

  .formula-detail .formula-fact .formula-body {
    color: inherit;
    font-size: inherit;
    line-height: inherit;
  }

  .formula-detail .formula-nav {
    position: sticky;
    top: 12px;
    z-index: 3;
    display: flex;
    gap: 6px;
    overflow-x: auto;
    border-radius: 999px;
    padding: 6px;
    background: color-mix(in srgb, var(--formula-surface) 86%, transparent);
    box-shadow: 0 14px 34px -26px rgb(70 62 55 / 45%);
    -webkit-backdrop-filter: blur(14px) saturate(1.3);
    backdrop-filter: blur(14px) saturate(1.3);
    scrollbar-width: none;
  }

  .formula-detail .formula-nav::-webkit-scrollbar {
    display: none;
  }

  .formula-detail .formula-nav-chip {
    flex-shrink: 0;
    border: 0;
    border-radius: 999px;
    padding: 8px 18px;
    background: transparent;
    color: var(--formula-muted);
    font-size: 14px;
    letter-spacing: 0.08em;
    line-height: 1.5;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color 160ms ease,
      color 160ms ease;
  }

  .formula-detail .formula-nav-chip:hover {
    background: var(--formula-soft);
    color: var(--formula-text);
  }

  .formula-detail .formula-section {
    min-width: 0;
    padding: 26px 0;
    scroll-margin-top: 84px;
  }

  .formula-detail .formula-section-title {
    margin: 0 0 14px;
    color: var(--formula-text);
    font-family: var(--formula-serif);
    font-size: 27px;
    font-weight: 700;
    line-height: 1.5;
    letter-spacing: 0.1em;
  }

  .formula-detail .formula-body {
    color: color-mix(in srgb, var(--formula-text) 78%, var(--formula-muted));
    font-size: 19px;
    line-height: 2.1;
    letter-spacing: 0.02em;
    overflow-wrap: anywhere;
  }

  .formula-detail .formula-line + .formula-line {
    margin-top: 8px;
  }

  .formula-detail .formula-blank {
    height: 12px;
  }

  .formula-detail .formula-numbered,
  .formula-detail .formula-bullet {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 12px;
  }

  .formula-detail .formula-number {
    min-width: 1.5em;
    color: var(--formula-accent);
    font-family: var(--formula-serif);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .formula-detail .formula-bullet-dot {
    color: var(--formula-accent);
    font-size: 0.55em;
    line-height: 3.9;
  }

  .formula-detail strong {
    color: var(--formula-text);
    font-weight: 700;
  }

  .formula-detail mark {
    border-radius: 5px;
    padding: 1px 6px;
    background: var(--formula-mark-bg);
    color: var(--formula-mark-text);
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }

  .formula-detail .formula-empty {
    color: var(--formula-muted);
    font-size: 15px;
    font-style: italic;
    line-height: 1.9;
    opacity: 0.75;
  }

  .formula-detail .formula-inset {
    border-radius: 22px;
    padding: 26px 30px;
    background: var(--formula-soft);
  }

  .formula-detail .formula-table-wrap {
    margin: 18px 0;
    overflow: hidden;
    border-radius: 18px;
    background: var(--formula-surface);
  }

  .formula-detail .formula-inset .formula-table-wrap {
    background: var(--formula-bg);
  }

  .formula-detail .formula-table-scroll {
    overflow-x: auto;
  }

  .formula-detail .formula-table {
    width: 100%;
    min-width: 520px;
    border-collapse: collapse;
    font-size: 15px;
    text-align: left;
  }

  .formula-detail .formula-table th {
    padding: 14px 16px;
    background: color-mix(in srgb, var(--formula-soft) 80%, var(--formula-border));
    color: var(--formula-text);
    font-weight: 600;
    letter-spacing: 0.06em;
    text-align: left;
  }

  .formula-detail .formula-table td {
    border-top: 1px solid var(--formula-border);
    padding: 14px 16px;
    vertical-align: top;
    color: var(--formula-muted);
    line-height: 1.9;
  }

  .formula-detail .formula-alert {
    margin: 26px 0 18px;
    border-radius: 22px;
    background: var(--formula-danger-bg);
    padding: 22px 28px;
    color: var(--formula-danger-text);
    font-size: 15px;
    line-height: 2;
    letter-spacing: 0.03em;
  }

  .formula-detail .formula-alert strong {
    color: inherit;
  }

  @media (min-width: 1200px) {
    .formula-detail .formula-hero {
      padding: 72px 72px 56px;
    }

    .formula-detail .formula-reading {
      padding: 12px 72px 20px;
    }
  }

  @media (max-width: 640px) {
    .formula-detail .formula-header-inner {
      gap: 12px;
      padding: 10px 16px;
    }

    .formula-detail .formula-header-name {
      font-size: 19px;
    }

    .formula-detail .formula-header-actions {
      gap: 8px;
    }

    .formula-detail .formula-back,
    .formula-detail .formula-print {
      padding: 8px 15px;
    }

    .formula-detail .formula-page {
      gap: 16px;
      padding: 16px 12px 56px;
    }

    .formula-detail .formula-panel {
      border-radius: 24px;
    }

    .formula-detail .formula-hero {
      padding: 44px 24px 32px;
    }

    .formula-detail .formula-hero::before {
      top: -120px;
      right: -130px;
    }

    .formula-detail .formula-hero::after {
      top: -70px;
      right: -90px;
    }

    .formula-detail .formula-lead {
      margin-top: 28px;
      font-size: 17px;
    }

    .formula-detail .formula-facts {
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
      margin-top: 34px;
    }

    .formula-detail .formula-fact {
      padding: 14px 16px 16px;
    }

    .formula-detail .formula-fact dd {
      font-size: 17px;
    }

    .formula-detail .formula-reading {
      padding: 4px 24px 8px;
    }

    .formula-detail .formula-section {
      padding: 20px 0;
    }

    .formula-detail .formula-section-title {
      margin-bottom: 12px;
      font-size: 21px;
    }

    .formula-detail .formula-body {
      font-size: 16.5px;
    }

    .formula-detail .formula-inset {
      padding: 20px;
    }

    .formula-detail .formula-alert {
      padding: 18px 20px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .formula-detail .formula-panel {
      animation: none;
    }

    .formula-detail .formula-scroll {
      scroll-behavior: auto;
    }

    .formula-detail .formula-back,
    .formula-detail .formula-print,
    .formula-detail .formula-nav-chip {
      transition: none;
    }
  }
    
  /* ===== 方劑頁：玻璃 ===== */
  .formula-detail.formula-detail {
    background:
      radial-gradient(ellipse 50% 40% at 12% 8%, rgb(160 190 170 / 0.55), transparent 70%),
      radial-gradient(ellipse 45% 38% at 92% 22%, rgb(214 196 170 / 0.5), transparent 70%),
      radial-gradient(ellipse 55% 42% at 70% 95%, rgb(170 186 200 / 0.45), transparent 70%),
      var(--formula-bg);
  }

  .formula-detail.formula-detail .formula-header {
    background: rgb(255 255 255 / 0.38);
    border-bottom: 1px solid rgb(255 255 255 / 0.5);
    -webkit-backdrop-filter: blur(18px) saturate(170%);
    backdrop-filter: blur(18px) saturate(170%);
  }

  .formula-detail.formula-detail .formula-nav {
    background: rgb(255 255 255 / 0.34);
    border: 1px solid rgb(255 255 255 / 0.6);
    -webkit-backdrop-filter: blur(16px) saturate(170%);
    backdrop-filter: blur(16px) saturate(170%);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.8),
      0 12px 32px -14px rgb(40 55 48 / 0.35);
  }

  .formula-detail.formula-detail .formula-panel {
    background: color-mix(in srgb, var(--formula-surface) 70%, transparent);
    border: 1px solid rgb(255 255 255 / 0.55);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.7),
      var(--formula-shadow);
  }

  .formula-detail.formula-detail .formula-back {
    background: rgb(255 255 255 / 0.4);
    border-color: rgb(255 255 255 / 0.6);
    -webkit-backdrop-filter: blur(10px) saturate(160%);
    backdrop-filter: blur(10px) saturate(160%);
  }

  :root[data-app-theme='dark'] .formula-detail.formula-detail {
    background:
      radial-gradient(ellipse 50% 40% at 12% 8%, rgb(90 120 105 / 0.5), transparent 70%),
      radial-gradient(ellipse 45% 38% at 92% 22%, rgb(120 100 80 / 0.4), transparent 70%),
      radial-gradient(ellipse 55% 42% at 70% 95%, rgb(80 100 125 / 0.4), transparent 70%),
      var(--formula-bg);
  }

  :root[data-app-theme='dark'] .formula-detail.formula-detail .formula-header,
  :root[data-app-theme='dark'] .formula-detail.formula-detail .formula-nav,
  :root[data-app-theme='dark'] .formula-detail.formula-detail .formula-back {
    background: rgb(50 56 54 / 0.45);
    border-color: rgb(255 255 255 / 0.12);
  }

  :root[data-app-theme='dark'] .formula-detail.formula-detail .formula-panel {
    background: color-mix(in srgb, var(--formula-surface) 68%, transparent);
    border-color: rgb(255 255 255 / 0.1);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.12),
      var(--formula-shadow);
  }

  @media (prefers-reduced-transparency: reduce) {
    .formula-detail.formula-detail .formula-header,
    .formula-detail.formula-detail .formula-nav,
    .formula-detail.formula-detail .formula-back {
      background: var(--formula-surface);
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }

  /* ===== 方劑頁：動畫 ===== */
  .formula-detail.formula-detail {
    animation: lg-page-in 360ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }

  .formula-detail.formula-detail .formula-header {
    animation: lg-slide-down 420ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }

  .formula-detail.formula-detail .formula-nav {
    animation: lg-slide-down 460ms 120ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }

  .formula-detail.formula-detail .formula-nav-chip,
  .formula-detail.formula-detail .formula-back,
  .formula-detail.formula-detail .formula-print {
    position: relative;
    overflow: hidden;
    transition:
      background-color 180ms ease,
      color 180ms ease,
      transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1),
      box-shadow 220ms ease;
  }

  .formula-detail.formula-detail .formula-nav-chip:hover,
  .formula-detail.formula-detail .formula-back:hover {
    transform: translateY(-1px);
    background: rgb(255 255 255 / 0.55);
    box-shadow: 0 6px 16px -8px rgb(40 55 48 / 0.4);
  }

  .formula-detail.formula-detail .formula-nav-chip:active,
  .formula-detail.formula-detail .formula-back:active,
  .formula-detail.formula-detail .formula-print:active {
    transform: scale(0.95);
  }

  .formula-detail.formula-detail .formula-nav-chip::after,
  .formula-detail.formula-detail .formula-back::after {
    position: absolute;
    inset: 0;
    background: linear-gradient(
      110deg,
      transparent 30%,
      rgb(255 255 255 / 0.55) 50%,
      transparent 70%
    );
    transform: translateX(-120%);
    pointer-events: none;
    content: "";
  }

  .formula-detail.formula-detail .formula-nav-chip:hover::after,
  .formula-detail.formula-detail .formula-back:hover::after {
    transform: translateX(120%);
    transition: transform 700ms ease;
  }

  @supports (animation-timeline: view()) {
    .formula-detail.formula-detail .formula-section {
      animation: lg-reveal linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 35%;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .formula-detail.formula-detail,
    .formula-detail.formula-detail .formula-header,
    .formula-detail.formula-detail .formula-nav,
    .formula-detail.formula-detail .formula-section {
      animation: none;
    }

    .formula-detail.formula-detail .formula-nav-chip,
    .formula-detail.formula-detail .formula-back,
    .formula-detail.formula-detail .formula-print {
      transition: none;
    }

    .formula-detail.formula-detail .formula-nav-chip::after,
    .formula-detail.formula-detail .formula-back::after {
      display: none;
    }
  }

  /* ===== 方劑頁：導覽列滑動底色 ===== */
  .formula-detail.formula-detail .formula-nav-chip {
    position: relative;
    z-index: 1;
  }

  .formula-detail.formula-detail .formula-nav-indicator {
    position: absolute;
    top: 6px;
    bottom: 6px;
    left: 0;
    z-index: 0;
    border-radius: 999px;
    background: rgb(255 255 255 / 0.75);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.9),
      0 6px 16px -8px rgb(40 55 48 / 0.5);
    pointer-events: none;
  }

  .formula-detail.formula-detail .formula-nav-indicator.is-ready {
    transition:
      transform 420ms cubic-bezier(0.34, 1.3, 0.64, 1),
      width 420ms cubic-bezier(0.34, 1.3, 0.64, 1);
  }

  .formula-detail.formula-detail .formula-nav-chip.is-active,
  .formula-detail.formula-detail .formula-nav-chip.is-active:hover {
    background: transparent;
    color: var(--formula-selected-text);
    box-shadow: none;
    transform: none;
  }

  :root[data-app-theme='dark'] .formula-detail.formula-detail .formula-nav-indicator {
    background: rgb(255 255 255 / 0.16);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.25),
      0 6px 16px -8px rgb(0 0 0 / 0.6);
  }

  @media (prefers-reduced-motion: reduce) {
    .formula-detail.formula-detail .formula-nav-indicator.is-ready {
      transition: none;
    }
  }

  /* ===== 對齊精油頁的字級與間距 ===== */
  .formula-detail .formula-eyebrow { font-size: 11px; }
  .formula-detail .formula-header-name { font-size: 23px; }

  .formula-detail .formula-back,
  .formula-detail .formula-print { font-size: 15px; }

  .formula-detail .formula-tag { font-size: 15px; }
  .formula-detail .formula-lead { font-size: 20px; }

  .formula-detail .formula-fact { border: 0; }
  .formula-detail .formula-fact dt { font-size: 13px; }
  .formula-detail .formula-fact dd { font-size: 20px; }

  .formula-detail .formula-nav-chip { font-size: 16px; }

  .formula-detail .formula-reading { padding: 12px 56px 24px; }
  .formula-detail .formula-section { padding: 36px 0; }

  .formula-detail .formula-section-title {
    margin: 0 0 18px;
    font-size: 30px;
  }

  .formula-detail .formula-body {
    color: color-mix(in srgb, var(--formula-text) 82%, var(--formula-muted));
    font-size: 21px;
    line-height: 2.15;
    letter-spacing: 0.03em;
  }

  .formula-detail .formula-empty { font-size: 17px; }
  .formula-detail .formula-inset { border: 0; }
  .formula-detail .formula-alert { font-size: 17px; }
  .formula-detail .formula-table { font-size: 17px; }

  @media (min-width: 1200px) {
    .formula-detail .formula-reading { padding: 16px 72px 32px; }
  }

  @media (max-width: 640px) {
    .formula-detail .formula-header-name { font-size: 21px; }
    .formula-detail .formula-lead { font-size: 18px; }
    .formula-detail .formula-fact dd { font-size: 19px; }
    .formula-detail .formula-reading { padding: 4px 24px 12px; }
    .formula-detail .formula-section { padding: 26px 0; }
    .formula-detail .formula-section-title { font-size: 24px; }
    .formula-detail .formula-body { font-size: 19px; }
    .formula-detail .formula-alert { font-size: 16px; }
    .formula-detail .formula-table { font-size: 15px; }
  }
`;

function asText(value) {
  if (Array.isArray(value)) {
    return value.map(asText).filter(Boolean).join('\n');
  }

  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }

  return '';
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
  const text = asText(value).replace(/\r\n?/g, '\n');

  if (!text.trim()) {
    return <span className="formula-empty">{emptyText}</span>;
  }

  const lines = text.split('\n');
  const tableBuffer = [];
  const result = [];

  const flushTable = (key) => {
    if (tableBuffer.length === 0) return;

    result.push(
      <div key={key} className="formula-table-wrap">
        <div className="formula-table-scroll">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              table: ({ children }) => (
                <table className="formula-table">{children}</table>
              ),
            }}
          >
            {tableBuffer.join('\n')}
          </ReactMarkdown>
        </div>
      </div>
    );

    tableBuffer.length = 0;
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    if (trimmed.startsWith('|')) {
      tableBuffer.push(trimmed);
      return;
    }

    flushTable(`table-${index}`);

    if (!trimmed) {
      result.push(
        <div
          key={index}
          className="formula-blank"
          aria-hidden="true"
        />
      );

      return;
    }

    const numbered = trimmed.match(
      /^(\d+[.、．]|[一二三四五六七八九十百]+[、.．])\s*(.*)$/
    );

    if (numbered) {
      result.push(
        <div key={index} className="formula-line formula-numbered">
          <span className="formula-number">{numbered[1]}</span>

          <div>{renderInline(numbered[2])}</div>
        </div>
      );

      return;
    }

    if (trimmed.startsWith('●')) {
      result.push(
        <div key={index} className="formula-line formula-bullet">
          <span className="formula-bullet-dot">●</span>

          <div>{renderInline(trimmed.slice(1).trim())}</div>
        </div>
      );

      return;
    }

    const colonIndex = emphasizeLabel
      ? trimmed.search(/[：:]/)
      : -1;

    if (colonIndex > 0) {
      result.push(
        <div key={index} className="formula-line">
          <strong>
            {renderInline(trimmed.slice(0, colonIndex + 1))}
          </strong>{' '}
          {renderInline(trimmed.slice(colonIndex + 1))}
        </div>
      );

      return;
    }

    result.push(
      <div key={index} className="formula-line">
        {renderInline(trimmed)}
      </div>
    );
  });

  flushTable('final-table');

  return <div className="formula-body">{result}</div>;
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
      id={id ? `formula-sec-${id}` : undefined}
      className="formula-section"
    >
      <h3 className="formula-section-title">{title}</h3>

      <div className={inset ? 'formula-inset' : undefined}>
        <FormattedText
          value={value}
          emptyText={emptyText}
          emphasizeLabel={emphasizeLabel}
        />
      </div>
    </section>
  );
}

export default function FormulaModal({
  item,
  onClose,
  onPrint,
  backLabel = '返回列表',
}) {
    const scrollRef = useRef(null);

  if (!item) return null;

  const handleClose = () => {
    if (typeof onClose === 'function') onClose();
  };

  const handlePrint = () => {
    if (typeof onPrint === 'function') onPrint();
  };

  const alertContent =
    item.alert ||
    (['中藥', '方劑', '穴道'].includes(item.category)
      ? '本資料庫的內容僅供學術參考，不作商業用途。有病請尋求合法的醫師，非專業人士請勿擅自處方服藥。'
      : '');

  const rows = [
    { label: '來源', value: item.source },
    { label: '功效', value: item.effect },
  ].filter((row) => asText(row.value).trim());

  const fields = [
    { title: '製法用量', value: item.preparation, inset: true },
    { title: '主治', value: item.indications },
    { title: '文獻別錄', value: item.literature, inset: true },
    { title: '方義分析', value: item.analysis },
    { title: '方論', value: item.discussion, inset: true },
    { title: '辨證要點', value: item.syndrome },
    { title: '加減變化', value: item.modifications, inset: true },
    { title: '注意禁忌', value: item.contraindication },
    { title: '現代應用', value: item.modernApp },
    { title: '現代藥理', value: item.modernPharmacology, inset: true },
    { title: '附方', value: item.prescription },
  ].map((field, index) => ({ ...field, id: `f${index}` }));

  const navItems = fields.filter((field) =>
    asText(field.value).trim()
  );

  const jumpTo = (id) => {
    const element = document.getElementById(`formula-sec-${id}`);

    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="formula-detail">
      <style>{FORMULA_STYLES}</style>

      <header className="formula-header">
        <div className="formula-header-inner">
          <div className="formula-header-text">
            <p className="formula-eyebrow">
              本草百科 / HERBAL FORMULA
            </p>

            <h1 className="formula-header-name">{item.name}</h1>
          </div>

          <div className="formula-header-actions">
            {typeof onPrint === 'function' && (
              <button
                type="button"
                onClick={handlePrint}
                className="formula-print"
              >
                列印
              </button>
            )}

            <button
              type="button"
              onClick={handleClose}
              className="formula-back"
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

            <main className="formula-scroll" ref={scrollRef}>
        <div className="formula-page">
          <section className="formula-panel formula-hero">
            <p className="formula-hero-eyebrow">
              HERBAL FORMULA · 方劑
            </p>

            <h2 className="formula-name">{item.name}</h2>

            {item.alias && (
              <p className="formula-alias">{item.alias}</p>
            )}

            {(item.category || item.tag) && (
              <div className="formula-tags">
                {item.category && (
                  <span className="formula-tag">{item.category}</span>
                )}

                {item.tag && item.tag !== item.category && (
                  <span className="formula-tag formula-tag--body">
                    {item.tag}
                  </span>
                )}
              </div>
            )}

            <p className="formula-lead">
              {item.description || '此條目目前尚未填寫簡介。'}
            </p>

            {rows.length > 0 && (
              <dl className="formula-facts">
                {rows.map((row) => (
                  <div
                    key={row.label}
                    className={`formula-fact${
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
              items={navItems.map((field) => ({
                id: field.id,
                label: field.title,
              }))}
              scrollRef={scrollRef}
              onJump={jumpTo}
              classPrefix="formula"
            />
          )}

          <div className="formula-panel formula-reading">
            {fields.map((field) => (
              <DetailSection
                key={field.id}
                id={field.id}
                title={field.title}
                value={field.value}
                inset={field.inset}
              />
            ))}

            {alertContent && (
              <div className="formula-alert">
                <strong>重要提醒：</strong> {alertContent}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}