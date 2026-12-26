import React, { useRef } from 'react';
import SectionNav from './SectionNav';

const HERB_STYLES = `
  .herb-detail {
    --herb-max: 1320px;
    --herb-bg: #f1eeea;
    --herb-surface: #faf8f5;
    --herb-soft: #ebe6e0;
    --herb-text: #3f4642;
    --herb-muted: #7d827c;
    --herb-border: #ddd7cf;
    --herb-accent: #66786c;
    --herb-selected: #e0e5dc;
    --herb-selected-text: #4a5a4f;
    --herb-accent-soft: color-mix(in srgb, var(--herb-accent) 38%, transparent);
    --herb-accent-wash: color-mix(in srgb, var(--herb-accent) 9%, transparent);
    --herb-mark-bg: #e6dcc9;
    --herb-mark-text: #5a5040;
    --herb-danger-bg: #f1e6df;
    --herb-danger-text: #9a5f58;
    --herb-shadow: 0 24px 56px -40px rgb(70 62 55 / 35%);
    --herb-serif: "Noto Serif TC", "Source Han Serif TC", "Songti TC", "PMingLiU", serif;
    --herb-ease: cubic-bezier(0.2, 0.7, 0.2, 1);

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
        var(--herb-accent-wash),
        transparent 70%
      ),
      var(--herb-bg);
    color: var(--herb-text);
    color-scheme: light;
  }

  .herb-detail,
  .herb-detail *,
  .herb-detail *::before,
  .herb-detail *::after {
    box-sizing: border-box;
  }

  :root[data-app-theme='dark'] .herb-detail {
    --herb-bg: #26292a;
    --herb-surface: #2e3233;
    --herb-soft: #373c3c;
    --herb-text: #e6e2db;
    --herb-muted: #a3a8a1;
    --herb-border: #454a49;
    --herb-accent: #9db0a2;
    --herb-selected: #3b4540;
    --herb-selected-text: #d3ddd5;
    --herb-mark-bg: #4d4637;
    --herb-mark-text: #e6d9b8;
    --herb-danger-bg: #3d3330;
    --herb-danger-text: #e2b4ac;
    --herb-shadow: 0 24px 56px -36px rgb(0 0 0 / 75%);

    color-scheme: dark;
  }

  .herb-detail .herb-header {
    position: relative;
    z-index: 4;
    flex-shrink: 0;
    border-bottom: 1px solid var(--herb-border);
    background: var(--herb-surface);
    padding-top: env(safe-area-inset-top, 0px);
  }

  .herb-detail .herb-header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    width: 100%;
    max-width: var(--herb-max);
    margin: 0 auto;
    padding: 12px 24px;
  }

  .herb-detail .herb-header-text {
    min-width: 0;
  }

  .herb-detail .herb-header-actions {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 10px;
  }

  .herb-detail .herb-eyebrow {
    margin: 0;
    color: var(--herb-accent);
    font-size: 10.5px;
    font-weight: 600;
    letter-spacing: 0.24em;
    line-height: 1.6;
  }

  .herb-detail .herb-header-name {
    margin: 1px 0 0;
    overflow: hidden;
    color: var(--herb-text);
    font-family: var(--herb-serif);
    font-size: 21px;
    font-weight: 600;
    letter-spacing: 0.1em;
    line-height: 1.5;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .herb-detail .herb-back,
  .herb-detail .herb-print {
    display: inline-flex;
    min-height: 42px;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid var(--herb-border);
    border-radius: 999px;
    padding: 8px 20px;
    background: var(--herb-surface);
    color: var(--herb-text);
    font-size: 14px;
    letter-spacing: 0.06em;
    line-height: 1.5;
    cursor: pointer;
    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      transform 180ms var(--herb-ease);
  }

  .herb-detail .herb-print {
    border-color: var(--herb-accent);
    background: var(--herb-accent);
    color: var(--herb-surface);
    font-weight: 600;
  }

  .herb-detail .herb-back:hover {
    border-color: var(--herb-accent);
    background: var(--herb-soft);
  }

  .herb-detail .herb-print:hover {
    opacity: 0.92;
  }

  .herb-detail .herb-back:active,
  .herb-detail .herb-print:active {
    transform: scale(0.97);
  }

  .herb-detail .herb-back:focus-visible,
  .herb-detail .herb-print:focus-visible,
  .herb-detail .herb-nav-chip:focus-visible {
    outline: 2px solid var(--herb-accent);
    outline-offset: 3px;
  }

  .herb-detail .herb-scroll {
    min-height: 0;
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
    scroll-behavior: smooth;
    scrollbar-width: thin;
    scrollbar-color: var(--herb-border) transparent;
  }

  .herb-detail .herb-page {
    display: grid;
    gap: 22px;
    width: 100%;
    max-width: var(--herb-max);
    margin: 0 auto;
    padding: 32px 24px;
    padding-bottom: max(72px, env(safe-area-inset-bottom, 0px));
  }

  .herb-detail .herb-panel {
    min-width: 0;
    border: 1px solid var(--herb-border);
    border-radius: 32px;
    background: var(--herb-surface);
    box-shadow: var(--herb-shadow);
    animation: herb-rise 480ms var(--herb-ease) both;
  }

  .herb-detail .herb-reading {
    padding: 8px 56px 16px;
    animation-delay: 90ms;
  }

  @keyframes herb-rise {
    from {
      opacity: 0;
      transform: translateY(14px);
    }

    to {
      opacity: 1;
      transform: none;
    }
  }

  .herb-detail .herb-hero {
    position: relative;
    overflow: hidden;
    padding: 64px 56px 48px;
    background:
      linear-gradient(
        155deg,
        var(--herb-accent-wash) 0%,
        transparent 60%
      ),
      var(--herb-surface);
  }

  .herb-detail .herb-hero::before,
  .herb-detail .herb-hero::after {
    position: absolute;
    border-radius: 50%;
    pointer-events: none;
    content: "";
  }

  .herb-detail .herb-hero::before {
    top: -150px;
    right: -120px;
    width: 440px;
    height: 440px;
    background: var(--herb-accent-wash);
    opacity: 0.5;
  }

  .herb-detail .herb-hero::after {
    top: -80px;
    right: -50px;
    width: 300px;
    height: 300px;
    background: var(--herb-accent-wash);
    opacity: 0.9;
  }

  .herb-detail .herb-hero > * {
    position: relative;
    z-index: 1;
  }

  .herb-detail .herb-hero-eyebrow {
    margin: 0 0 18px;
    color: var(--herb-accent);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.34em;
  }

  .herb-detail .herb-name {
    margin: 0;
    color: var(--herb-text);
    font-family: var(--herb-serif);
    font-size: clamp(44px, 6.4vw, 72px);
    font-weight: 700;
    line-height: 1.25;
    letter-spacing: 0.12em;
    overflow-wrap: anywhere;
  }

  .herb-detail .herb-english {
    margin: 14px 0 0;
    color: var(--herb-muted);
    font-family: Georgia, "Times New Roman", serif;
    font-size: clamp(18px, 2vw, 24px);
    font-style: italic;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .herb-detail .herb-tags {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-top: 26px;
  }

  .herb-detail .herb-tag {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: 0;
    border-radius: 999px;
    padding: 5px 15px 5px 12px;
    background: var(--herb-soft);
    color: var(--herb-muted);
    font-size: 14px;
    letter-spacing: 0.06em;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }

  .herb-detail .herb-tag::before {
    width: 7px;
    height: 7px;
    flex-shrink: 0;
    border-radius: 50%;
    background: var(--herb-muted);
    opacity: 0.5;
    content: "";
  }

  .herb-detail .herb-tag--body {
    background: var(--herb-accent-wash);
    color: var(--herb-selected-text);
  }

  .herb-detail .herb-tag--body::before {
    background: var(--herb-accent);
    opacity: 1;
  }

  :root[data-app-theme='dark'] .herb-detail .herb-tag--body {
    color: var(--herb-text);
  }

  .herb-detail .herb-lead {
    max-width: 74ch;
    margin: 34px 0 0;
    color: var(--herb-text);
    font-family: var(--herb-serif);
    font-size: 18px;
    line-height: 2.1;
    letter-spacing: 0.03em;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    opacity: 0.88;
  }

  .herb-detail .herb-facts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 14px;
    margin: 44px 0 0;
  }

  .herb-detail .herb-fact {
    min-width: 0;
    border-radius: 18px;
    padding: 16px 20px 18px;
    background: var(--herb-soft);
  }

  .herb-detail .herb-fact.is-wide {
    grid-column: 1 / -1;
  }

  .herb-detail .herb-fact dt {
    margin: 0 0 6px;
    color: var(--herb-muted);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.18em;
    line-height: 1.7;
  }

  .herb-detail .herb-fact dd {
    min-width: 0;
    margin: 0;
    color: var(--herb-text);
    font-family: var(--herb-serif);
    font-size: 18.5px;
    font-weight: 500;
    line-height: 1.8;
    letter-spacing: 0.03em;
  }

  .herb-detail .herb-fact .herb-body {
    color: inherit;
    font-size: inherit;
    line-height: inherit;
  }

  .herb-detail .herb-nav {
    position: sticky;
    top: 12px;
    z-index: 3;
    display: flex;
    gap: 6px;
    overflow-x: auto;
    border-radius: 999px;
    padding: 6px;
    background: color-mix(in srgb, var(--herb-surface) 86%, transparent);
    box-shadow: 0 14px 34px -26px rgb(70 62 55 / 45%);
    -webkit-backdrop-filter: blur(14px) saturate(1.3);
    backdrop-filter: blur(14px) saturate(1.3);
    scrollbar-width: none;
  }

  .herb-detail .herb-nav::-webkit-scrollbar {
    display: none;
  }

  .herb-detail .herb-nav-chip {
    flex-shrink: 0;
    border: 0;
    border-radius: 999px;
    padding: 8px 18px;
    background: transparent;
    color: var(--herb-muted);
    font-size: 14px;
    letter-spacing: 0.08em;
    line-height: 1.5;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color 160ms ease,
      color 160ms ease;
  }

  .herb-detail .herb-nav-chip:hover {
    background: var(--herb-soft);
    color: var(--herb-text);
  }

  .herb-detail .herb-section {
    min-width: 0;
    padding: 26px 0;
    scroll-margin-top: 84px;
  }

  .herb-detail .herb-section-title {
    margin: 0 0 14px;
    color: var(--herb-text);
    font-family: var(--herb-serif);
    font-size: 27px;
    font-weight: 700;
    line-height: 1.5;
    letter-spacing: 0.1em;
  }

  .herb-detail .herb-body {
    color: color-mix(in srgb, var(--herb-text) 78%, var(--herb-muted));
    font-size: 19px;
    line-height: 2.1;
    letter-spacing: 0.02em;
    overflow-wrap: anywhere;
  }

  .herb-detail .herb-line + .herb-line {
    margin-top: 8px;
  }

  .herb-detail .herb-blank {
    height: 12px;
  }

  .herb-detail .herb-numbered,
  .herb-detail .herb-bullet {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 12px;
  }

  .herb-detail .herb-number {
    min-width: 1.5em;
    color: var(--herb-accent);
    font-family: var(--herb-serif);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .herb-detail .herb-bullet-dot {
    color: var(--herb-accent);
    font-size: 0.55em;
    line-height: 3.9;
  }

  .herb-detail strong {
    color: var(--herb-text);
    font-weight: 700;
  }

  .herb-detail mark {
    border-radius: 5px;
    padding: 1px 6px;
    background: var(--herb-mark-bg);
    color: var(--herb-mark-text);
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }

  .herb-detail .herb-empty {
    color: var(--herb-muted);
    font-size: 15px;
    font-style: italic;
    line-height: 1.9;
    opacity: 0.75;
  }

  .herb-detail .herb-inset {
    border-radius: 22px;
    padding: 26px 30px;
    background: var(--herb-soft);
  }

  .herb-detail .herb-alert {
    margin: 26px 0 18px;
    border-radius: 22px;
    background: var(--herb-danger-bg);
    padding: 22px 28px;
    color: var(--herb-danger-text);
    font-size: 15px;
    line-height: 2;
    letter-spacing: 0.03em;
  }

  .herb-detail .herb-alert strong {
    color: inherit;
  }

  @media (min-width: 1200px) {
    .herb-detail .herb-hero {
      padding: 72px 72px 56px;
    }

    .herb-detail .herb-reading {
      padding: 12px 72px 20px;
    }
  }

  @media (max-width: 640px) {
    .herb-detail .herb-header-inner {
      gap: 12px;
      padding: 10px 16px;
    }

    .herb-detail .herb-header-name {
      font-size: 19px;
    }

    .herb-detail .herb-header-actions {
      gap: 8px;
    }

    .herb-detail .herb-back,
    .herb-detail .herb-print {
      padding: 8px 15px;
    }

    .herb-detail .herb-page {
      gap: 16px;
      padding: 16px 12px 56px;
    }

    .herb-detail .herb-panel {
      border-radius: 24px;
    }

    .herb-detail .herb-hero {
      padding: 44px 24px 32px;
    }

    .herb-detail .herb-hero::before {
      top: -120px;
      right: -130px;
    }

    .herb-detail .herb-hero::after {
      top: -70px;
      right: -90px;
    }

    .herb-detail .herb-lead {
      margin-top: 28px;
      font-size: 17px;
    }

    .herb-detail .herb-facts {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-top: 34px;
    }

    .herb-detail .herb-fact {
      padding: 14px 16px 16px;
    }

    .herb-detail .herb-fact dd {
      font-size: 17px;
    }

    .herb-detail .herb-reading {
      padding: 4px 24px 8px;
    }

    .herb-detail .herb-section {
      padding: 20px 0;
    }

    .herb-detail .herb-section-title {
      margin-bottom: 12px;
      font-size: 21px;
    }

    .herb-detail .herb-body {
      font-size: 16.5px;
    }

    .herb-detail .herb-inset {
      padding: 20px;
    }

    .herb-detail .herb-alert {
      padding: 18px 20px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .herb-detail .herb-panel {
      animation: none;
    }

    .herb-detail .herb-scroll {
      scroll-behavior: auto;
    }

    .herb-detail .herb-back,
    .herb-detail .herb-print,
    .herb-detail .herb-nav-chip {
      transition: none;
    }
  }
    /* ===== 中藥頁：玻璃（同精油頁） ===== */
.herb-detail.herb-detail {
  background:
    radial-gradient(ellipse 50% 40% at 12% 8%, rgb(160 190 170 / 0.55), transparent 70%),
    radial-gradient(ellipse 45% 38% at 92% 22%, rgb(214 196 170 / 0.5), transparent 70%),
    radial-gradient(ellipse 55% 42% at 70% 95%, rgb(170 186 200 / 0.45), transparent 70%),
    var(--herb-bg);
}

.herb-detail.herb-detail .herb-header {
  background: rgb(255 255 255 / 0.38);
  border-bottom: 1px solid rgb(255 255 255 / 0.5);
  -webkit-backdrop-filter: blur(18px) saturate(170%);
  backdrop-filter: blur(18px) saturate(170%);
}

.herb-detail.herb-detail .herb-nav {
  background: rgb(255 255 255 / 0.34);
  border: 1px solid rgb(255 255 255 / 0.6);
  -webkit-backdrop-filter: blur(16px) saturate(170%);
  backdrop-filter: blur(16px) saturate(170%);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.8),
    0 12px 32px -14px rgb(40 55 48 / 0.35);
}

.herb-detail.herb-detail .herb-panel {
  background: color-mix(in srgb, var(--herb-surface) 70%, transparent);
  border: 1px solid rgb(255 255 255 / 0.55);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.7),
    var(--herb-shadow);
}

.herb-detail.herb-detail .herb-back {
  background: rgb(255 255 255 / 0.4);
  border-color: rgb(255 255 255 / 0.6);
  -webkit-backdrop-filter: blur(10px) saturate(160%);
  backdrop-filter: blur(10px) saturate(160%);
}

/* 夜晚模式 */
:root[data-app-theme='dark'] .herb-detail.herb-detail {
  background:
    radial-gradient(ellipse 50% 40% at 12% 8%, rgb(90 120 105 / 0.5), transparent 70%),
    radial-gradient(ellipse 45% 38% at 92% 22%, rgb(120 100 80 / 0.4), transparent 70%),
    radial-gradient(ellipse 55% 42% at 70% 95%, rgb(80 100 125 / 0.4), transparent 70%),
    var(--herb-bg);
}

:root[data-app-theme='dark'] .herb-detail.herb-detail .herb-header,
:root[data-app-theme='dark'] .herb-detail.herb-detail .herb-nav,
:root[data-app-theme='dark'] .herb-detail.herb-detail .herb-back {
  background: rgb(50 56 54 / 0.45);
  border-color: rgb(255 255 255 / 0.12);
}

:root[data-app-theme='dark'] .herb-detail.herb-detail .herb-panel {
  background: color-mix(in srgb, var(--herb-surface) 68%, transparent);
  border-color: rgb(255 255 255 / 0.1);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.12),
    var(--herb-shadow);
}

/* 減少透明度時改回實色 */
@media (prefers-reduced-transparency: reduce) {
  .herb-detail.herb-detail .herb-header,
  .herb-detail.herb-detail .herb-nav,
  .herb-detail.herb-detail .herb-back {
    background: var(--herb-surface);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}

/* ===== 中藥頁：動畫 ===== */
.herb-detail.herb-detail {
  animation: lg-page-in 360ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.herb-detail.herb-detail .herb-header {
  animation: lg-slide-down 420ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.herb-detail.herb-detail .herb-nav {
  animation: lg-slide-down 460ms 120ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.herb-detail.herb-detail .herb-nav-chip,
.herb-detail.herb-detail .herb-back,
.herb-detail.herb-detail .herb-print {
  position: relative;
  overflow: hidden;
  transition:
    background-color 180ms ease,
    color 180ms ease,
    transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1),
    box-shadow 220ms ease;
}

.herb-detail.herb-detail .herb-nav-chip:hover,
.herb-detail.herb-detail .herb-back:hover {
  transform: translateY(-1px);
  background: rgb(255 255 255 / 0.55);
  box-shadow: 0 6px 16px -8px rgb(40 55 48 / 0.4);
}

.herb-detail.herb-detail .herb-nav-chip:active,
.herb-detail.herb-detail .herb-back:active,
.herb-detail.herb-detail .herb-print:active {
  transform: scale(0.95);
}

.herb-detail.herb-detail .herb-nav-chip::after,
.herb-detail.herb-detail .herb-back::after {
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

.herb-detail.herb-detail .herb-nav-chip:hover::after,
.herb-detail.herb-detail .herb-back:hover::after {
  transform: translateX(120%);
  transition: transform 700ms ease;
}

@supports (animation-timeline: view()) {
  .herb-detail.herb-detail .herb-section {
    animation: lg-reveal linear both;
    animation-timeline: view();
    animation-range: entry 0% entry 35%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .herb-detail.herb-detail,
  .herb-detail.herb-detail .herb-header,
  .herb-detail.herb-detail .herb-nav,
  .herb-detail.herb-detail .herb-section {
    animation: none;
  }

  .herb-detail.herb-detail .herb-nav-chip,
  .herb-detail.herb-detail .herb-back,
  .herb-detail.herb-detail .herb-print {
    transition: none;
  }

  .herb-detail.herb-detail .herb-nav-chip::after,
  .herb-detail.herb-detail .herb-back::after {
    display: none;
  }
}

/* ===== 中藥頁：導覽列滑動底色 ===== */
.herb-detail.herb-detail .herb-nav-chip {
  position: relative;
  z-index: 1;
}

.herb-detail.herb-detail .herb-nav-indicator {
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

.herb-detail.herb-detail .herb-nav-indicator.is-ready {
  transition:
    transform 420ms cubic-bezier(0.34, 1.3, 0.64, 1),
    width 420ms cubic-bezier(0.34, 1.3, 0.64, 1);
}

.herb-detail.herb-detail .herb-nav-chip.is-active,
.herb-detail.herb-detail .herb-nav-chip.is-active:hover {
  background: transparent;
  color: var(--herb-selected-text);
  box-shadow: none;
  transform: none;
}

:root[data-app-theme='dark'] .herb-detail.herb-detail .herb-nav-indicator {
  background: rgb(255 255 255 / 0.16);
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.25),
    0 6px 16px -8px rgb(0 0 0 / 0.6);
}

@media (prefers-reduced-motion: reduce) {
  .herb-detail.herb-detail .herb-nav-indicator.is-ready {
    transition: none;
  }
}


  /* ===== 對齊精油頁的字級與間距 ===== */
  .herb-detail .herb-eyebrow { font-size: 11px; }
  .herb-detail .herb-header-name { font-size: 23px; }

  .herb-detail .herb-back,
  .herb-detail .herb-print { font-size: 15px; }

  .herb-detail .herb-tag { font-size: 15px; }
  .herb-detail .herb-lead { font-size: 20px; }

  .herb-detail .herb-fact { border: 0; }
  .herb-detail .herb-fact dt { font-size: 13px; }
  .herb-detail .herb-fact dd { font-size: 20px; }

  .herb-detail .herb-nav-chip { font-size: 16px; }

  .herb-detail .herb-reading { padding: 12px 56px 24px; }
  .herb-detail .herb-section { padding: 36px 0; }

  .herb-detail .herb-section-title {
    margin: 0 0 18px;
    font-size: 30px;
  }

  .herb-detail .herb-body {
    color: color-mix(in srgb, var(--herb-text) 82%, var(--herb-muted));
    font-size: 21px;
    line-height: 2.15;
    letter-spacing: 0.03em;
  }

  .herb-detail .herb-empty { font-size: 17px; }
  .herb-detail .herb-inset { border: 0; }
  .herb-detail .herb-alert { font-size: 17px; }

  @media (min-width: 1200px) {
    .herb-detail .herb-reading { padding: 16px 72px 32px; }
  }

  @media (max-width: 640px) {
    .herb-detail .herb-header-name { font-size: 21px; }
    .herb-detail .herb-lead { font-size: 18px; }
    .herb-detail .herb-fact dd { font-size: 19px; }
    .herb-detail .herb-reading { padding: 4px 24px 12px; }
    .herb-detail .herb-section { padding: 26px 0; }
    .herb-detail .herb-section-title { font-size: 24px; }
    .herb-detail .herb-body { font-size: 19px; }
    .herb-detail .herb-alert { font-size: 16px; }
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
    return <span className="herb-empty">{emptyText}</span>;
  }

  return (
    <div className="herb-body">
      {text.split('\n').map((line, index) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return (
            <div
              key={index}
              className="herb-blank"
              aria-hidden="true"
            />
          );
        }

        const numbered = trimmed.match(
          /^(\d+[.、．]|[一二三四五六七八九十百]+[、.．])\s*(.*)$/
        );

        if (numbered) {
          return (
            <div key={index} className="herb-line herb-numbered">
              <span className="herb-number">{numbered[1]}</span>

              <div>{renderInline(numbered[2])}</div>
            </div>
          );
        }

        if (trimmed.startsWith('●')) {
          return (
            <div key={index} className="herb-line herb-bullet">
              <span className="herb-bullet-dot">●</span>

              <div>{renderInline(trimmed.slice(1).trim())}</div>
            </div>
          );
        }

        const colonIndex = emphasizeLabel
          ? trimmed.search(/[：:]/)
          : -1;

        if (colonIndex > 0) {
          return (
            <div key={index} className="herb-line">
              <strong>
                {renderInline(trimmed.slice(0, colonIndex + 1))}
              </strong>{' '}
              {renderInline(trimmed.slice(colonIndex + 1))}
            </div>
          );
        }

        return (
          <div key={index} className="herb-line">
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
      id={id ? `herb-sec-${id}` : undefined}
      className="herb-section"
    >
      <h3 className="herb-section-title">{title}</h3>

      <div className={inset ? 'herb-inset' : undefined}>
        <FormattedText
          value={value}
          emptyText={emptyText}
          emphasizeLabel={emphasizeLabel}
        />
      </div>
    </section>
  );
}

export default function HerbModal({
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

  const displayAlert =
    item.alert ||
    (['中藥', '方劑'].includes(item.category)
      ? '本資料庫的內容僅供學術參考，不作商業用途。有病請尋求合法的醫師，非中醫師請勿擅自處方服藥。'
      : '');

  const rows = [
    { label: '別名', value: item.alias },
    { label: '科屬', value: item.family },
    { label: '性味', value: item.nature },
    { label: '歸經', value: item.meridian },
  ].filter((row) => asText(row.value).trim());

  const fields = [
    { title: '品種來源', value: item.source, inset: true },
    { title: '性狀', value: item.traits },
    { title: '功效', value: item.effect },
    { title: '主治', value: item.indications },
    { title: '用法用量', value: item.dosage, inset: true },
    { title: '現代藥理', value: item.pharmacology },
    { title: '現代應用', value: item.contemporary },
    { title: '選方', value: item.medicine, inset: true },
    { title: '文獻別錄', value: item.literature },
    { title: '注意禁忌', value: item.contraindication },
    { title: '炮製儲藏', value: item.preparation, inset: true },
    { title: '附藥說明', value: item.directions },
    { title: '註', value: item.note },
  ].map((field, index) => ({ ...field, id: `f${index}` }));

  const navItems = fields.filter((field) =>
    asText(field.value).trim()
  );

  const jumpTo = (id) => {
    const element = document.getElementById(`herb-sec-${id}`);

    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="herb-detail">
      <style>{HERB_STYLES}</style>

      <header className="herb-header">
        <div className="herb-header-inner">
          <div className="herb-header-text">
            <p className="herb-eyebrow">
              本草百科 / HERBAL MEDICINE
            </p>

            <h1 className="herb-header-name">{item.name}</h1>
          </div>

          <div className="herb-header-actions">
            {typeof onPrint === 'function' && (
              <button
                type="button"
                onClick={handlePrint}
                className="herb-print"
              >
                列印
              </button>
            )}

            <button
              type="button"
              onClick={handleClose}
              className="herb-back"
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

      <main className="herb-scroll" ref={scrollRef}>
        <div className="herb-page">
          <section className="herb-panel herb-hero">
            <p className="herb-hero-eyebrow">
              HERBAL MEDICINE · 中藥
            </p>

            <h2 className="herb-name">{item.name}</h2>

            {item.englishName && (
              <p className="herb-english">{item.englishName}</p>
            )}

            {(item.category || item.tag) && (
              <div className="herb-tags">
                {item.category && (
                  <span className="herb-tag">{item.category}</span>
                )}

                {item.tag && item.tag !== item.category && (
                  <span className="herb-tag herb-tag--body">
                    {item.tag}
                  </span>
                )}
              </div>
            )}

            <p className="herb-lead">
              {item.description || '此條目目前尚未填寫簡介。'}
            </p>

            {rows.length > 0 && (
              <dl className="herb-facts">
                {rows.map((row) => (
                  <div
                    key={row.label}
                    className={`herb-fact${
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
              classPrefix="herb"
            />
          )}

          <div className="herb-panel herb-reading">
            {fields.map((field) => (
              <DetailSection
                key={field.id}
                id={field.id}
                title={field.title}
                value={field.value}
                inset={field.inset}
              />
            ))}

            {displayAlert && (
              <div className="herb-alert">
                <strong>重要提醒：</strong> {displayAlert}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}