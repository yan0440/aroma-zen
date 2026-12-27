import React, { useState, useRef, useEffect } from 'react';
import { loadBookChapters } from '../features/entries/services/addEntryFirestore';
import PrintSelectDialog from './PrintSelectDialog';

const LEVEL_TYPES = ['篇', '章', '節', '目', '子目'];
const CONTENT_TYPE = '內文';
const INTRODUCTION_TYPE = '簡介';
const INTRODUCTION_ID = '__book_introduction__';

const BOOK_STYLES = `
  .book-detail {
    --book-max: 1600px;
    --book-bg: #f1eeea;
    --book-surface: #faf8f5;
    --book-soft: #ebe6e0;
    --book-text: #3f4642;
    --book-muted: #7d827c;
    --book-border: #ddd7cf;
    --book-accent: #66786c;
    --book-selected: #e0e5dc;
    --book-selected-text: #4a5a4f;
    --book-on-accent: #faf8f5;
    --book-accent-wash: color-mix(in srgb, var(--book-accent) 9%, transparent);
    --book-mark-bg: #e6dcc9;
    --book-mark-text: #5a5040;
    --book-shadow: 0 24px 56px -40px rgb(70 62 55 / 35%);
    --book-serif: "Noto Serif TC", "Source Han Serif TC", "Songti TC", "PMingLiU", serif;
    --book-ease: cubic-bezier(0.2, 0.7, 0.2, 1);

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
        var(--book-accent-wash),
        transparent 70%
      ),
      var(--book-bg);
    color: var(--book-text);
    color-scheme: light;
  }

  .book-detail,
  .book-detail *,
  .book-detail *::before,
  .book-detail *::after {
    box-sizing: border-box;
  }

  :root[data-app-theme='dark'] .book-detail {
    --book-bg: #26292a;
    --book-surface: #2e3233;
    --book-soft: #373c3c;
    --book-text: #e6e2db;
    --book-muted: #a3a8a1;
    --book-border: #454a49;
    --book-accent: #9db0a2;
    --book-selected: #3b4540;
    --book-selected-text: #d3ddd5;
    --book-on-accent: #26292a;
    --book-mark-bg: #4d4637;
    --book-mark-text: #e6d9b8;
    --book-shadow: 0 24px 56px -36px rgb(0 0 0 / 75%);

    color-scheme: dark;
  }

  .book-detail button {
    font: inherit;
  }

  .book-detail .book-header {
    position: relative;
    z-index: 4;
    flex-shrink: 0;
    border-bottom: 1px solid var(--book-border);
    background: var(--book-surface);
    padding-top: env(safe-area-inset-top, 0px);
  }

  .book-detail .book-header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    width: 100%;
    max-width: var(--book-max);
    margin: 0 auto;
    padding: 12px 24px;
  }

  .book-detail .book-header-text {
    min-width: 0;
  }

  .book-detail .book-header-actions {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 10px;
  }

  .book-detail .book-eyebrow {
    margin: 0;
    color: var(--book-accent);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.24em;
    line-height: 1.6;
  }

  .book-detail .book-header-name {
    margin: 1px 0 0;
    overflow: hidden;
    color: var(--book-text);
    font-family: var(--book-serif);
    font-size: 23px;
    font-weight: 600;
    letter-spacing: 0.1em;
    line-height: 1.5;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .book-detail .book-back,
  .book-detail .book-print {
    display: inline-flex;
    min-height: 42px;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid var(--book-border);
    border-radius: 999px;
    padding: 8px 20px;
    background: var(--book-surface);
    color: var(--book-text);
    font-size: 15px;
    letter-spacing: 0.06em;
    line-height: 1.5;
    cursor: pointer;
    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      transform 180ms var(--book-ease);
  }

  .book-detail .book-print {
    border-color: var(--book-accent);
    background: var(--book-accent);
    color: var(--book-on-accent);
    font-weight: 600;
  }

  .book-detail .book-back:hover {
    border-color: var(--book-accent);
    background: var(--book-soft);
  }

  .book-detail .book-print:hover {
    opacity: 0.92;
  }

  .book-detail .book-back:active,
  .book-detail .book-print:active {
    transform: scale(0.97);
  }

  .book-detail button:focus-visible {
    outline: 2px solid var(--book-accent);
    outline-offset: 3px;
  }

  .book-detail .book-scroll {
    min-height: 0;
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
    scrollbar-color: var(--book-border) transparent;
  }

  .book-detail .book-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: start;
    gap: 22px;
    width: 100%;
    max-width: var(--book-max);
    margin: 0 auto;
    padding: 32px 16px;
    padding-bottom: max(72px, env(safe-area-inset-bottom, 0px));
  }

  .book-detail .book-panel {
    min-width: 0;
    border: 1px solid var(--book-border);
    border-radius: 32px;
    background: var(--book-surface);
    box-shadow: var(--book-shadow);
    animation: book-rise 480ms var(--book-ease) both;
  }

  @keyframes book-rise {
    from {
      opacity: 0;
      transform: translateY(14px);
    }

    to {
      opacity: 1;
      transform: none;
    }
  }

  .book-detail .book-directory {
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .book-detail .book-directory-head {
    padding: 28px 28px 12px;
  }

  .book-detail .book-directory-title {
    margin: 4px 0 0;
    color: var(--book-text);
    font-family: var(--book-serif);
    font-size: 26px;
    font-weight: 700;
    letter-spacing: 0.12em;
    line-height: 1.5;
  }

  .book-detail .book-directory-list {
    min-height: 0;
    max-height: 60vh;
    overflow-y: auto;
    padding: 8px 16px 20px;
    scrollbar-width: thin;
    scrollbar-color: var(--book-border) transparent;
  }

  .book-detail .book-item {
    width: 100%;
  }

  .book-detail .book-item + .book-item {
    margin-top: 2px;
  }

  .book-detail .book-item-row {
    display: flex;
    align-items: stretch;
    gap: 4px;
    width: 100%;
  }

  .book-detail .book-item-button {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    border: 0;
    border-radius: 14px;
    padding: 10px 12px;
    background: transparent;
    color: var(--book-muted);
    text-align: left;
    cursor: pointer;
    transition:
      background-color 160ms ease,
      color 160ms ease;
  }

  .book-detail .book-item-button:hover {
    background: var(--book-soft);
    color: var(--book-text);
  }

  .book-detail .book-item-button.is-active {
    background: var(--book-accent);
    color: var(--book-on-accent);
  }

  .book-detail .book-item-button:focus-visible,
  .book-detail .book-toggle:focus-visible {
    outline: 2px solid var(--book-accent);
    outline-offset: 2px;
  }

  .book-detail .book-item-main {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .book-detail .book-type {
    flex-shrink: 0;
    border-radius: 999px;
    padding: 2px 9px;
    background: var(--book-accent-wash);
    color: var(--book-accent);
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.06em;
    line-height: 1.7;
  }

  .book-detail .is-active .book-type {
    background: color-mix(in srgb, var(--book-on-accent) 22%, transparent);
    color: var(--book-on-accent);
  }

  .book-detail .book-item-title {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 17px;
    font-weight: 500;
    letter-spacing: 0.03em;
  }

  .book-detail .book-toggle {
    display: flex;
    width: 36px;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    border: 0;
    border-radius: 14px;
    background: transparent;
    color: var(--book-accent);
    font-size: 13px;
    cursor: pointer;
    transition: background-color 160ms ease;
  }

  .book-detail .book-toggle:hover {
    background: var(--book-soft);
  }

  .book-detail .book-toggle.is-active {
    background: var(--book-accent);
    color: var(--book-on-accent);
  }

  .book-detail .book-children {
    margin-top: 2px;
    padding-left: 16px;
  }

  .book-detail .book-reader {
    min-width: 0;
    padding: 8px 32px 24px;
    animation-delay: 90ms;
  }

  .book-detail .book-reader-head {
    padding: 44px 0 6px;
  }

  .book-detail .book-breadcrumb {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 14px;
    color: var(--book-accent);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.24em;
  }

  .book-detail .book-title {
    margin: 0;
    color: var(--book-text);
    font-family: var(--book-serif);
    font-size: clamp(32px, 4.4vw, 52px);
    font-weight: 700;
    line-height: 1.35;
    letter-spacing: 0.1em;
    overflow-wrap: anywhere;
  }

  .book-detail .book-alias {
    display: inline-flex;
    align-items: center;
    margin-top: 16px;
    border-radius: 999px;
    padding: 5px 15px;
    background: var(--book-soft);
    color: var(--book-muted);
    font-size: 15px;
    letter-spacing: 0.06em;
    line-height: 1.7;
  }

  .book-detail .book-meta {
    margin-bottom: 22px;
    border-radius: 22px;
    padding: 20px 26px;
    background: var(--book-soft);
  }

  .book-detail .book-meta-english {
    margin: 0;
    color: var(--book-muted);
    font-family: Georgia, "Times New Roman", serif;
    font-size: 21px;
    font-style: italic;
    line-height: 1.8;
  }

  .book-detail .book-meta-author {
    margin: 6px 0 0;
    color: var(--book-accent);
    font-weight: 600;
    letter-spacing: 0.04em;
  }

  .book-detail .book-article {
    padding: 24px 0 20px;
    color: color-mix(in srgb, var(--book-text) 82%, var(--book-muted));
    font-size: 21px;
    line-height: 2.15;
    letter-spacing: 0.03em;
    overflow-wrap: anywhere;
  }

  .book-detail .book-line + .book-line {
    margin-top: 8px;
  }

  .book-detail .book-blank {
    height: 12px;
  }

  .book-detail .book-numbered,
  .book-detail .book-bullet {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 12px;
  }
      .book-detail .book-bullet {
    padding-left: 1.2em;
  }

  .book-detail .book-number {
    min-width: 1.5em;
    color: var(--book-accent);
    font-family: var(--book-serif);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }

  .book-detail .book-bullet-dot {
    color: var(--book-accent);
    font-size: 0.55em;
    line-height: 3.9;
  }

  .book-detail strong {
    color: var(--book-text);
    font-weight: 700;
  }

  .book-detail mark {
    border-radius: 5px;
    padding: 1px 6px;
    background: var(--book-mark-bg);
    color: var(--book-mark-text);
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }

  .book-detail .book-heading {
    margin: 36px 0 14px;
    color: var(--book-text);
    font-family: var(--book-serif);
    font-size: 28px;
    font-weight: 700;
    line-height: 1.6;
    letter-spacing: 0.1em;
  }

  .book-detail .book-table-wrap {
    margin: 22px 0;
    overflow: hidden;
    border-radius: 18px;
    background: var(--book-soft);
  }

  .book-detail .book-table-scroll {
    overflow-x: auto;
  }

  .book-detail .book-table {
    width: 100%;
    min-width: 520px;
    border-collapse: collapse;
    font-size: 18px;
    text-align: left;
  }

  .book-detail .book-table td {
    border-top: 1px solid var(--book-border);
    padding: 13px 18px;
    vertical-align: top;
    color: color-mix(in srgb, var(--book-text) 78%, var(--book-muted));
    line-height: 1.9;
    white-space: pre-wrap;
  }

  .book-detail .book-table tr:first-child td {
    border-top: 0;
    background: color-mix(in srgb, var(--book-soft) 80%, var(--book-border));
    color: var(--book-text);
    font-weight: 600;
  }

  .book-detail .book-empty {
    color: var(--book-muted);
    font-size: 17px;
    font-style: italic;
    line-height: 1.9;
    opacity: 0.75;
  }

  .book-detail .book-empty-state {
    display: flex;
    min-height: 360px;
    align-items: center;
    justify-content: center;
    border-radius: 22px;
    background: var(--book-soft);
    padding: 32px 24px;
    text-align: center;
  }

  .book-detail .book-directory .book-empty-state {
    min-height: 160px;
  }

  .book-detail .book-empty-title {
    margin: 0;
    color: var(--book-text);
    font-family: var(--book-serif);
    font-size: 24px;
    font-weight: 700;
    letter-spacing: 0.1em;
  }

  .book-detail .book-empty-text {
    margin: 10px 0 0;
    color: var(--book-muted);
    font-size: 17px;
    line-height: 1.9;
  }

  .book-detail .book-footer {
    margin-top: 28px;
    color: var(--book-muted);
    font-size: 13px;
    letter-spacing: 0.2em;
    text-align: center;
    opacity: 0.7;
  }

  @media (min-width: 1024px) {
    .book-detail .book-layout {
      grid-template-columns: 340px minmax(0, 1fr);
      gap: 24px;
      padding-top: 32px;
    }

    .book-detail .book-directory {
      position: sticky;
      top: 0;
      max-height: calc(100dvh - 170px);
    }

    .book-detail .book-directory-list {
      flex: 1;
      max-height: none;
    }
  }

    @media (min-width: 1200px) {
    .book-detail .book-reader {
      padding: 12px 40px 28px;
    }
  }

  @media (max-width: 640px) {
    .book-detail .book-header-inner {
      gap: 12px;
      padding: 10px 16px;
    }

    .book-detail .book-header-name {
      font-size: 21px;
    }

    .book-detail .book-header-actions {
      gap: 8px;
    }

    .book-detail .book-back,
    .book-detail .book-print {
      padding: 8px 15px;
    }

    .book-detail .book-layout {
      gap: 16px;
      padding: 16px 12px 56px;
    }

    .book-detail .book-panel {
      border-radius: 24px;
    }

    .book-detail .book-directory-head {
      padding: 22px 22px 8px;
    }

    .book-detail .book-directory-list {
      max-height: 46vh;
      padding: 6px 12px 16px;
    }

    .book-detail .book-reader {
      padding: 4px 24px 16px;
    }

    .book-detail .book-reader-head {
      padding-top: 28px;
    }

    .book-detail .book-article {
      font-size: 19px;
    }

    .book-detail .book-heading {
      font-size: 24px;
    }

    .book-detail .book-meta {
      padding: 16px 20px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .book-detail .book-panel {
      animation: none;
    }

    .book-detail .book-back,
    .book-detail .book-print,
    .book-detail .book-item-button,
    .book-detail .book-toggle {
      transition: none;
    }
  }
    
  /* ===== 書籍頁：玻璃 ===== */
  .book-detail.book-detail {
    background:
      radial-gradient(ellipse 50% 40% at 12% 8%, rgb(160 190 170 / 0.55), transparent 70%),
      radial-gradient(ellipse 45% 38% at 92% 22%, rgb(214 196 170 / 0.5), transparent 70%),
      radial-gradient(ellipse 55% 42% at 70% 95%, rgb(170 186 200 / 0.45), transparent 70%),
      var(--book-bg);
  }

  .book-detail.book-detail .book-header {
    background: rgb(255 255 255 / 0.38);
    border-bottom: 1px solid rgb(255 255 255 / 0.5);
    -webkit-backdrop-filter: blur(18px) saturate(170%);
    backdrop-filter: blur(18px) saturate(170%);
  }

  .book-detail.book-detail .book-panel {
    background: color-mix(in srgb, var(--book-surface) 70%, transparent);
    border: 1px solid rgb(255 255 255 / 0.55);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.7),
      var(--book-shadow);
  }

  .book-detail.book-detail .book-back {
    background: rgb(255 255 255 / 0.4);
    border-color: rgb(255 255 255 / 0.6);
    -webkit-backdrop-filter: blur(10px) saturate(160%);
    backdrop-filter: blur(10px) saturate(160%);
  }

  .book-detail.book-detail .book-meta,
  .book-detail.book-detail .book-empty-state,
  .book-detail.book-detail .book-table-wrap {
    border: 1px solid rgb(255 255 255 / 0.4);
    background: color-mix(in srgb, var(--book-soft) 60%, transparent);
  }

  :root[data-app-theme='dark'] .book-detail.book-detail {
    background:
      radial-gradient(ellipse 50% 40% at 12% 8%, rgb(90 120 105 / 0.5), transparent 70%),
      radial-gradient(ellipse 45% 38% at 92% 22%, rgb(120 100 80 / 0.4), transparent 70%),
      radial-gradient(ellipse 55% 42% at 70% 95%, rgb(80 100 125 / 0.4), transparent 70%),
      var(--book-bg);
  }

  :root[data-app-theme='dark'] .book-detail.book-detail .book-header,
  :root[data-app-theme='dark'] .book-detail.book-detail .book-back {
    background: rgb(50 56 54 / 0.45);
    border-color: rgb(255 255 255 / 0.12);
  }

  :root[data-app-theme='dark'] .book-detail.book-detail .book-panel {
    background: color-mix(in srgb, var(--book-surface) 68%, transparent);
    border-color: rgb(255 255 255 / 0.1);
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.12),
      var(--book-shadow);
  }

  :root[data-app-theme='dark'] .book-detail.book-detail .book-meta,
  :root[data-app-theme='dark'] .book-detail.book-detail .book-empty-state,
  :root[data-app-theme='dark'] .book-detail.book-detail .book-table-wrap {
    border-color: rgb(255 255 255 / 0.08);
  }

  @media (prefers-reduced-transparency: reduce) {
    .book-detail.book-detail .book-header,
    .book-detail.book-detail .book-back {
      background: var(--book-surface);
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }

  /* ===== 書籍頁：動畫 ===== */
  .book-detail.book-detail {
    animation: lg-page-in 360ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }

  .book-detail.book-detail .book-header {
    animation: lg-slide-down 420ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }

  .book-detail.book-detail .book-back,
  .book-detail.book-detail .book-print {
    position: relative;
    overflow: hidden;
    transition:
      background-color 180ms ease,
      color 180ms ease,
      transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1),
      box-shadow 220ms ease;
  }

  .book-detail.book-detail .book-back:hover {
    transform: translateY(-1px);
    background: rgb(255 255 255 / 0.55);
    box-shadow: 0 6px 16px -8px rgb(40 55 48 / 0.4);
  }

  .book-detail.book-detail .book-back:active,
  .book-detail.book-detail .book-print:active {
    transform: scale(0.95);
  }

  .book-detail.book-detail .book-back::after {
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

  .book-detail.book-detail .book-back:hover::after {
    transform: translateX(120%);
    transition: transform 700ms ease;
  }

  /* 目錄項目：滑過時微微右移，按下有回饋 */
  .book-detail.book-detail .book-item-button {
    transition:
      background-color 160ms ease,
      color 160ms ease,
      transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .book-detail.book-detail .book-item-button:hover {
    transform: translateX(3px);
  }

  .book-detail.book-detail .book-item-button:active {
    transform: scale(0.98);
  }

  .book-detail.book-detail .book-item-button.is-active {
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 0.3),
      0 8px 18px -10px color-mix(in srgb, var(--book-accent) 70%, transparent);
  }

  /* 展開子目錄：淡入 */
  @keyframes book-children-in {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }

    to {
      opacity: 1;
      transform: none;
    }
  }

  .book-detail.book-detail .book-children {
    animation: book-children-in 260ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }

  /* 切換章節：內容淡入 */
  @keyframes book-content-in {
    from {
      opacity: 0;
      transform: translateY(12px);
    }

    to {
      opacity: 1;
      transform: none;
    }
  }

  .book-detail.book-detail .book-reader-content {
    animation: book-content-in 420ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }

  @media (prefers-reduced-motion: reduce) {
    .book-detail.book-detail,
    .book-detail.book-detail .book-header,
    .book-detail.book-detail .book-children,
    .book-detail.book-detail .book-reader-content {
      animation: none;
    }

    .book-detail.book-detail .book-back,
    .book-detail.book-detail .book-print,
    .book-detail.book-detail .book-item-button {
      transition: none;
    }

    .book-detail.book-detail .book-back::after {
      display: none;
    }
  }
    
  /* ===== 書籍頁：電腦版目錄固定、左右各自捲動 ===== */
  @media (min-width: 1024px) {
    .book-detail.book-detail .book-scroll {
      display: flex;
      overflow: hidden;
    }

    .book-detail.book-detail .book-layout {
      flex: 1;
      min-height: 0;
      align-items: stretch;
      grid-template-rows: minmax(0, 1fr);
      padding-bottom: 32px;
    }

    .book-detail.book-detail .book-directory {
      position: static;
      height: 100%;
      max-height: none;
    }

    .book-detail.book-detail .book-directory-list {
      flex: 1;
      min-height: 0;
      max-height: none;
      overflow-y: auto;
      overscroll-behavior: contain;
    }

    .book-detail.book-detail .book-reader {
      height: 100%;
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: thin;
      scrollbar-color: var(--book-border) transparent;
    }
  }
`;

function normalizeType(type, level = 0) {
  if (type === 'folder') {
    return LEVEL_TYPES[Math.min(level, LEVEL_TYPES.length - 1)];
  }

  if (type === 'content') {
    return CONTENT_TYPE;
  }

  if (LEVEL_TYPES.includes(type) || type === CONTENT_TYPE) {
    return type;
  }

  return level === 0
    ? '篇'
    : LEVEL_TYPES[Math.min(level, LEVEL_TYPES.length - 1)];
}

function getLevelLabel(type, level = 0) {
  if (type === INTRODUCTION_TYPE) {
    return INTRODUCTION_TYPE;
  }

  if (type === CONTENT_TYPE) {
    return CONTENT_TYPE;
  }

  return LEVEL_TYPES[Math.min(level, LEVEL_TYPES.length - 1)];
}

function getRawTitle(fullTitle = '') {
  const match = fullTitle.match(/(.*?)[（\(]別名[：:](.*?)[）\)]/);
  return match ? match[1].trim() : fullTitle;
}

function getAliasTitle(fullTitle = '') {
  const match = fullTitle.match(/(.*?)[（\(]別名[：:](.*?)[）\)]/);
  return match ? match[2].trim() : '';
}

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
    .split(/(\*\*.*?\*\*|==.*?==|【.*?】|《.*?》)/g)
    .map((part, index) => {
      if (!part) return null;

      if (part.startsWith('==') && part.endsWith('==')) {
        return <mark key={`inline-${index}`}>{part.slice(2, -2)}</mark>;
      }

      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={`inline-${index}`}>{part.slice(2, -2)}</strong>
        );
      }

      if (
        (part.startsWith('《') && part.endsWith('》')) ||
        (part.startsWith('【') && part.endsWith('】'))
      ) {
        return <strong key={`inline-${index}`}>{part}</strong>;
      }

      return part;
    });
}

function FormattedText({ value }) {
  const text = asText(value).replace(/\r\n?/g, '\n');

  if (!text.trim()) {
    return <span className="book-empty">無記載</span>;
  }

  return (
    <div className="book-article">
      {text.split('\n').map((line, index) => {
        const trimmed = line.trim();

        if (!trimmed) {
          return (
            <div
              key={index}
              className="book-blank"
              aria-hidden="true"
            />
          );
        }

        const numbered = trimmed.match(
          /^(\d+[.、．]|[一二三四五六七八九十百]+[、.．])\s*(.*)$/
        );

        if (numbered) {
          return (
            <div key={index} className="book-line book-numbered">
              <span className="book-number">{numbered[1]}</span>

              <div>{renderInline(numbered[2])}</div>
            </div>
          );
        }

        if (trimmed.startsWith('●')) {
          return (
            <div key={index} className="book-line book-bullet">
              <span className="book-bullet-dot">●</span>

              <div>{renderInline(trimmed.slice(1).trim())}</div>
            </div>
          );
        }

        const heading = trimmed.match(/^【([^】]+)】$/);

        if (heading) {
          return (
            <h3 key={index} className="book-heading">
              {heading[1].trim()}
            </h3>
          );
        }

        return (
          <div key={index} className="book-line">
            {renderInline(trimmed)}
          </div>
        );
      })}
    </div>
  );
}

export default function BookModal({
  item,
  onClose,
  onBack,
  onPrint,
  backLabel = '返回列表',
}) {
  const [selectedContent, setSelectedContent] = useState(null);
  const [expandedDirectories, setExpandedDirectories] = useState(
    () => new Set()
  );

  const scrollRef = useRef(null);
  const readerRef = useRef(null);

  const [chapterTree, setChapterTree] = useState(null);
  const [printDialogOpen, setPrintDialogOpen] = useState(false);

  useEffect(() => {
    const documentId =
      item?.documentId || item?.firestoreId || item?.id || '';

    if (!documentId) {
      setChapterTree(null);
      return undefined;
    }

    let cancelled = false;

    loadBookChapters(documentId, item?.bookDetails?.chapters)
      .then((tree) => {
        if (!cancelled) setChapterTree(tree);
      })
      .catch((error) => {
        console.error('讀取章節失敗：', error);
        if (!cancelled) setChapterTree(null);
      });

    return () => {
      cancelled = true;
    };
  }, [item?.documentId, item?.firestoreId, item?.id]);

  if (!item) return null;

  const handleBack =
    typeof onClose === 'function' ? onClose : onBack;

  const handlePrint = () => {
    if (typeof onPrint === 'function') {
      setPrintDialogOpen(true);
    }
  };

  const restoreArray = (value) => {
    if (!value) return [];

    if (Array.isArray(value)) return value;

    if (typeof value !== 'object') return [];

    return Object.keys(value)
      .filter((key) => /^\d+$/.test(key))
      .sort((a, b) => Number(a) - Number(b))
      .map((key) => value[key]);
  };

  const deepRestore = (node, level = 0) => {
    if (!node) return node;

    return {
      ...node,
      type: normalizeType(node.type, level),
      children: restoreArray(node.children).map((child) =>
        deepRestore(child, level + 1)
      ),
    };
  };

  const processedChapters = restoreArray(
    chapterTree || item.bookDetails?.chapters
  ).map((node) => deepRestore(node, 0));

  const bookDescription = String(
    item.description || item.knowledgeDetails?.introduction || ''
  ).trim();

  const bookAuthor = String(item.bookDetails?.author || '').trim();
  const bookEnglishName = String(item.englishName || '').trim();

  const introductionItem = {
    id: INTRODUCTION_ID,
    title: '簡介',
    type: INTRODUCTION_TYPE,
    text: bookDescription,
    children: [],
  };

  const directoryItems = [
    ...(bookDescription ? [introductionItem] : []),
    ...processedChapters,
  ];

  const printLookup = new Map();

  const toPrintNode = (node, level = 0) => {
    if (!node || !node.id) return null;

    const isIntro = node.id === INTRODUCTION_ID;
    const title = getRawTitle(node.title || '無標題內容');

    const type = isIntro
      ? INTRODUCTION_TYPE
      : node.type ||
        LEVEL_TYPES[Math.min(level, LEVEL_TYPES.length - 1)];

    printLookup.set(node.id, {
      id: node.id,
      title,
      type,
      level,
      text: String(node.text || '').trim(),
    });

    return {
      id: node.id,
      label: title,
      badge: type,
      children: (Array.isArray(node.children) ? node.children : [])
        .map((child) => toPrintNode(child, level + 1))
        .filter(Boolean),
    };
  };

  const printNodes = directoryItems
    .map((node) => toPrintNode(node, 0))
    .filter(Boolean);

  const handlePrintConfirm = (ids) => {
    const chapters = ids
      .map((id) => printLookup.get(id))
      .filter(Boolean);

    setPrintDialogOpen(false);

    if (typeof onPrint === 'function') {
      onPrint({ bookChapters: chapters });
    }
  };

  const scrollToReader = () => {
    requestAnimationFrame(() => {
      const isDesktop = window.matchMedia(
        '(min-width: 1024px)'
      ).matches;

            if (isDesktop) {
        readerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        readerRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    });
  };

  const renderDirectory = (items, level = 0) => (
    <div className="book-directory-list-inner">
      {items.map((directoryItem) => {
        if (!directoryItem || !directoryItem.id) return null;

        const children = Array.isArray(directoryItem.children)
          ? directoryItem.children
          : [];

        const hasChildren = children.length > 0;
        const isIntroduction = directoryItem.id === INTRODUCTION_ID;
        const isContent =
          isIntroduction || directoryItem.type === CONTENT_TYPE;
        const hasOwnText = Boolean(
          String(directoryItem.text || '').trim()
        );
        const canRead = isIntroduction || isContent || hasOwnText;
        const isExpandable = hasChildren;
        const isActive = selectedContent?.id === directoryItem.id;
        const isExpanded = expandedDirectories.has(directoryItem.id);

        const toggleExpanded = (event) => {
          event.stopPropagation();

          setExpandedDirectories((previous) => {
            const next = new Set(previous);

            if (next.has(directoryItem.id)) {
              next.delete(directoryItem.id);
            } else {
              next.add(directoryItem.id);
            }

            return next;
          });
        };

        const handleDirectoryClick = () => {
          if (canRead) {
            setSelectedContent(directoryItem);
            scrollToReader();
            return;
          }

          if (isExpandable) {
            toggleExpanded({ stopPropagation() {} });
          }
        };

        const typeLabel = isIntroduction
          ? INTRODUCTION_TYPE
          : isContent
            ? CONTENT_TYPE
            : directoryItem.type ||
              LEVEL_TYPES[Math.min(level, LEVEL_TYPES.length - 1)];

        return (
          <div key={directoryItem.id} className="book-item">
            <div className="book-item-row">
              <button
                type="button"
                onClick={handleDirectoryClick}
                className={`book-item-button ${
                  isActive ? 'is-active' : ''
                }`}
              >
                <div className="book-item-main">
                  <span className="book-type">{typeLabel}</span>

                  <span className="book-item-title">
                    {getRawTitle(directoryItem.title || '無標題內容')}
                  </span>
                </div>
              </button>

              {isExpandable && (
                <button
                  type="button"
                  onClick={toggleExpanded}
                  className={`book-toggle ${
                    isActive ? 'is-active' : ''
                  }`}
                  aria-label={
                    isExpanded ? '收合子內容' : '展開子內容'
                  }
                >
                  {isExpanded ? '▾' : '▸'}
                </button>
              )}
            </div>

            {isExpandable && isExpanded && (
              <div className="book-children">
                {renderDirectory(children, level + 1)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  const selectedIsIntroduction =
    selectedContent?.id === INTRODUCTION_ID;

  const selectedTitle = getRawTitle(selectedContent?.title || '');

  const selectedAlias = getAliasTitle(selectedContent?.title || '');

  return (
    <div className="book-detail">
      <style>{BOOK_STYLES}</style>

      {printDialogOpen && (
        <PrintSelectDialog
          title="列印書籍"
          nodes={printNodes}
          onConfirm={handlePrintConfirm}
          onCancel={() => setPrintDialogOpen(false)}
        />
      )}

      <header className="book-header">
        <div className="book-header-inner">
          <div className="book-header-text">
            <p className="book-eyebrow">本草百科 / BOOK READER</p>

            <h1 className="book-header-name">{item.name}</h1>
          </div>

          <div className="book-header-actions">
            {typeof onPrint === 'function' && (
              <button
                type="button"
                onClick={handlePrint}
                className="book-print"
              >
                列印
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                typeof handleBack === 'function' && handleBack()
              }
              className="book-back"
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

      <main className="book-scroll" ref={scrollRef}>
        <div className="book-layout">
          <aside className="book-panel book-directory">
            <div className="book-directory-head">
              <p className="book-eyebrow">CONTENTS</p>

              <h2 className="book-directory-title">目錄</h2>
            </div>

            <div className="book-directory-list">
              {directoryItems.length > 0 ? (
                renderDirectory(directoryItems)
              ) : (
                <div className="book-empty-state">
                  <p className="book-empty-text">目前沒有目錄內容</p>
                </div>
              )}
            </div>
          </aside>

          <section
            className="book-panel book-reader"
            ref={readerRef}
          >
                        {selectedContent ? (
              <div key={selectedContent.id} className="book-reader-content">
                <div className="book-reader-head">
                  <div className="book-breadcrumb">
                    <span>目錄</span>
                    <span>/</span>
                    <span>
                      {getLevelLabel(selectedContent.type, 0)}
                    </span>
                  </div>

                  <h2 className="book-title">
                    {selectedTitle || '無標題內容'}
                  </h2>

                  {selectedAlias && (
                    <span className="book-alias">
                      別名：{selectedAlias}
                    </span>
                  )}
                </div>

                {selectedIsIntroduction ? (
                  <div className="book-article">
                    {(bookEnglishName || bookAuthor) && (
                      <div className="book-meta">
                        {bookEnglishName && (
                          <p className="book-meta-english">
                            {bookEnglishName}
                          </p>
                        )}

                        {bookAuthor && (
                          <p className="book-meta-author">
                            作者／編著：{bookAuthor}
                          </p>
                        )}
                      </div>
                    )}

                    {bookDescription ? (
                      <div
                        style={{
                          whiteSpace: 'pre-wrap',
                          overflowWrap: 'anywhere',
                        }}
                      >
                        {renderInline(bookDescription)}
                      </div>
                    ) : (
                      <span className="book-empty">
                        尚無書籍簡介。
                      </span>
                    )}
                  </div>
                ) : selectedContent.text ? (
                  <FormattedText value={selectedContent.text} />
                ) : (
                  <div className="book-empty-state">
                    <div>
                      <h3 className="book-empty-title">尚無內容</h3>

                      <p className="book-empty-text">
                        此章節目前還沒有編輯內容。
                      </p>
                    </div>
                  </div>
                )}

                <div className="book-footer">本草與芳香數位百科</div>
              </div>
            ) : (
              <div className="book-empty-state" style={{ margin: '24px 0' }}>
                <div>
                  <h3 className="book-empty-title">開始閱讀</h3>

                  <p className="book-empty-text">
                    請從目錄選擇一個篇章
                    <br />
                    閱讀完整百科內容
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}