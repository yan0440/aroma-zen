import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import DataCard from '../components/DataCard';

const NAV_ITEMS = [
  { key: 'all', label: '全部' },
  { key: '書籍', label: '書籍' },
  { key: '精油', label: '精油' },
  { key: '穴道', label: '穴道' },
  { key: '中藥', label: '中藥' },
  { key: '方劑', label: '方劑' },
  { key: '其他', label: '名詞材料' },
];

const STAT_ITEMS = [
  { key: 'total', label: '全部資料' },
  { key: 'books', label: '書籍' },
  { key: 'oils', label: '精油' },
  { key: 'points', label: '穴道' },
  { key: 'herbs', label: '中藥' },
  { key: 'formulas', label: '方劑' },
];

const ADMIN_STYLES = `
  .admin-page {
    --admin-max: 1320px;
    --admin-bg: #f1eeea;
    --admin-surface: #faf8f5;
    --admin-soft: #ebe6e0;
    --admin-input: #f4f1ed;
    --admin-text: #3f4642;
    --admin-muted: #7d827c;
    --admin-border: #ddd7cf;
    --admin-accent: #66786c;
    --admin-on-accent: #faf8f5;
    --admin-selected: #e0e5dc;
    --admin-selected-text: #4a5a4f;
    --admin-accent-wash: color-mix(in srgb, var(--admin-accent) 9%, transparent);
    --admin-danger-bg: #f1e6df;
    --admin-danger-text: #9a5f58;
    --admin-shadow: 0 24px 56px -40px rgb(70 62 55 / 35%);
    --admin-serif: "Noto Serif TC", "Source Han Serif TC", "Songti TC", "PMingLiU", serif;
    --admin-ease: cubic-bezier(0.2, 0.7, 0.2, 1);

    min-height: 100vh;
    width: 100%;
    overflow-x: hidden;
    background:
      radial-gradient(
        ellipse 70% 36% at 50% -8%,
        var(--admin-accent-wash),
        transparent 70%
      ),
      var(--admin-bg);
    color: var(--admin-text);
    color-scheme: light;
  }

  .admin-page,
  .admin-page *,
  .admin-page *::before,
  .admin-page *::after {
    box-sizing: border-box;
  }

  :root[data-app-theme='dark'] .admin-page {
    --admin-bg: #26292a;
    --admin-surface: #2e3233;
    --admin-soft: #373c3c;
    --admin-input: #262a2b;
    --admin-text: #e6e2db;
    --admin-muted: #a3a8a1;
    --admin-border: #454a49;
    --admin-accent: #9db0a2;
    --admin-on-accent: #26292a;
    --admin-selected: #3b4540;
    --admin-selected-text: #d3ddd5;
    --admin-danger-bg: #3d3330;
    --admin-danger-text: #e2b4ac;
    --admin-shadow: 0 24px 56px -36px rgb(0 0 0 / 75%);

    color-scheme: dark;
  }

  .admin-page button,
  .admin-page input {
    font: inherit;
  }

  .admin-page .admin-wrap {
    width: 100%;
    max-width: var(--admin-max);
    margin: 0 auto;
    padding: 0 24px;
  }

  .admin-page .admin-header {
    position: sticky;
    top: 0;
    z-index: 20;
    border-bottom: 1px solid var(--admin-border);
    background: color-mix(in srgb, var(--admin-surface) 90%, transparent);
    -webkit-backdrop-filter: blur(14px) saturate(1.3);
    backdrop-filter: blur(14px) saturate(1.3);
  }

  .admin-page .admin-header-inner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    padding-top: 14px;
    padding-bottom: 14px;
  }

  .admin-page .admin-brand {
    min-width: 0;
  }

  .admin-page .admin-eyebrow {
    margin: 0;
    color: var(--admin-accent);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.28em;
    line-height: 1.6;
  }

  .admin-page .admin-title {
    margin: 2px 0 0;
    color: var(--admin-text);
    font-family: var(--admin-serif);
    font-size: 26px;
    font-weight: 700;
    letter-spacing: 0.12em;
    line-height: 1.4;
  }

  .admin-page .admin-header-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  .admin-page .admin-button {
    display: inline-flex;
    min-height: 42px;
    align-items: center;
    justify-content: center;
    gap: 6px;
    border: 1px solid var(--admin-border);
    border-radius: 999px;
    padding: 8px 20px;
    background: var(--admin-surface);
    color: var(--admin-text);
    font-size: 15px;
    font-weight: 500;
    letter-spacing: 0.06em;
    line-height: 1.5;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      transform 180ms var(--admin-ease);
  }

  .admin-page .admin-button:hover {
    border-color: var(--admin-accent);
    background: var(--admin-soft);
  }

  .admin-page .admin-button:active {
    transform: scale(0.97);
  }

  .admin-page .admin-button:focus-visible,
  .admin-page .admin-search:focus-visible {
    outline: 2px solid var(--admin-accent);
    outline-offset: 3px;
  }

  .admin-page .admin-button:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  .admin-page .admin-button-primary,
  .admin-page .admin-button-primary:hover {
    border-color: var(--admin-accent);
    background: var(--admin-accent);
    color: var(--admin-on-accent);
    font-weight: 600;
  }

  .admin-page .admin-button-primary:hover {
    opacity: 0.92;
  }

  .admin-page .admin-button-selected,
  .admin-page .admin-button-selected:hover {
    border-color: transparent;
    background: var(--admin-accent);
    color: var(--admin-on-accent);
    font-weight: 600;
  }

  .admin-page .admin-button-edit {
    border-color: transparent;
    background: var(--admin-selected);
    color: var(--admin-selected-text);
  }

  .admin-page .admin-button-edit:hover {
    border-color: var(--admin-accent);
    background: var(--admin-selected);
  }

  .admin-page .admin-button-danger {
    border-color: transparent;
    background: var(--admin-danger-bg);
    color: var(--admin-danger-text);
  }

  .admin-page .admin-button-danger:hover {
    border-color: var(--admin-danger-text);
    background: var(--admin-danger-bg);
  }

  .admin-page .admin-main {
    padding-top: 32px;
    padding-bottom: 96px;
  }

  .admin-page .admin-dashboard {
    position: relative;
    overflow: hidden;
    isolation: isolate;
    margin-bottom: 24px;
    border: 1px solid var(--admin-border);
    border-radius: 32px;
    padding: 48px 44px;
    background:
      linear-gradient(
        155deg,
        var(--admin-accent-wash) 0%,
        transparent 60%
      ),
      var(--admin-surface);
    box-shadow: var(--admin-shadow);
  }

  .admin-page .admin-dashboard::before,
  .admin-page .admin-dashboard::after {
    position: absolute;
    z-index: -1;
    border-radius: 50%;
    background: var(--admin-accent-wash);
    pointer-events: none;
    content: "";
  }

  .admin-page .admin-dashboard::before {
    top: -150px;
    right: -120px;
    width: 440px;
    height: 440px;
    opacity: 0.5;
  }

  .admin-page .admin-dashboard::after {
    top: -80px;
    right: -50px;
    width: 300px;
    height: 300px;
    opacity: 0.9;
  }

  .admin-page .admin-dashboard-grid {
    display: grid;
    gap: 32px;
  }

  .admin-page .admin-dashboard-label {
    margin: 0 0 14px;
    color: var(--admin-accent);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.34em;
  }

  .admin-page .admin-dashboard-title {
    margin: 0;
    color: var(--admin-text);
    font-family: var(--admin-serif);
    font-size: clamp(30px, 4vw, 44px);
    font-weight: 700;
    line-height: 1.35;
    letter-spacing: 0.1em;
  }

  .admin-page .admin-dashboard-text {
    max-width: 34em;
    margin: 16px 0 0;
    color: var(--admin-muted);
    font-family: var(--admin-serif);
    font-size: 17px;
    line-height: 2;
    letter-spacing: 0.03em;
  }

  .admin-page .admin-stats {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .admin-page .admin-stat-card {
    min-width: 0;
    border-radius: 20px;
    padding: 18px 20px 20px;
    background: var(--admin-soft);
  }

  .admin-page .admin-stat-label {
    color: var(--admin-muted);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.18em;
  }

  .admin-page .admin-stat-number {
    margin-top: 8px;
    color: var(--admin-text);
    font-family: var(--admin-serif);
    font-size: 34px;
    font-weight: 700;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
  }

  .admin-page .admin-toolbar {
    display: flex;
    flex-direction: column;
    gap: 16px;
    margin-bottom: 28px;
    border: 1px solid var(--admin-border);
    border-radius: 28px;
    padding: 20px;
    background: var(--admin-surface);
    box-shadow: var(--admin-shadow);
  }

  .admin-page .admin-toolbar-row {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .admin-page .admin-search-wrap {
    position: relative;
    min-width: 0;
    flex: 1;
  }

  .admin-page .admin-search-icon {
    position: absolute;
    top: 50%;
    left: 20px;
    color: var(--admin-muted);
    pointer-events: none;
    transform: translateY(-50%);
  }

  .admin-page .admin-search {
    width: 100%;
    border: 1px solid transparent;
    border-radius: 999px;
    padding: 14px 22px 14px 52px;
    background: var(--admin-input);
    color: var(--admin-text);
    font-size: 17px;
    letter-spacing: 0.03em;
    outline: none;
    transition: border-color 160ms ease;
  }

  .admin-page .admin-search::placeholder {
    color: var(--admin-muted);
    opacity: 0.85;
  }

  .admin-page .admin-search:focus {
    border-color: var(--admin-accent);
  }

  .admin-page .admin-view-controls {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 8px;
  }

  .admin-page .admin-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .admin-page .admin-list-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 18px;
  }

  .admin-page .admin-list-title {
    margin: 0;
    color: var(--admin-text);
    font-family: var(--admin-serif);
    font-size: 26px;
    font-weight: 700;
    letter-spacing: 0.1em;
  }

  .admin-page .admin-list-count {
    margin-left: 12px;
    color: var(--admin-muted);
    font-family: inherit;
    font-size: 15px;
    font-weight: 400;
    letter-spacing: 0.06em;
    font-variant-numeric: tabular-nums;
  }

  .admin-page .admin-note {
    margin: 0;
    color: var(--admin-muted);
    font-size: 13px;
    letter-spacing: 0.06em;
  }

  .admin-page .admin-list {
    display: grid;
    gap: 14px;
  }

  .admin-page .admin-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
  }

  .admin-page .admin-entry {
    min-width: 0;
    border: 1px solid var(--admin-border);
    border-radius: 26px;
    background: var(--admin-surface);
    padding: 22px 26px;
    box-shadow: var(--admin-shadow);
    transition:
      border-color 180ms ease,
      transform 180ms var(--admin-ease);
  }

  .admin-page .admin-entry:hover {
    border-color: var(--admin-accent);
  }

  .admin-page .admin-entry-inner {
    display: flex;
    height: 100%;
    flex-direction: column;
    gap: 16px;
  }

  .admin-page .admin-entry-main {
    min-width: 0;
    flex: 1;
  }

  .admin-page .admin-entry-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-bottom: 6px;
  }

  .admin-page .admin-entry-name {
    margin: 0;
    color: var(--admin-text);
    font-family: var(--admin-serif);
    font-size: 22px;
    font-weight: 700;
    line-height: 1.6;
    letter-spacing: 0.06em;
    overflow-wrap: anywhere;
  }

  .admin-page .admin-entry-summary {
    display: -webkit-box;
    margin: 4px 0 0;
    overflow: hidden;
    color: var(--admin-muted);
    font-size: 16px;
    line-height: 1.9;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow-wrap: anywhere;
  }

  .admin-page .admin-updated {
    color: var(--admin-muted);
    font-size: 12px;
  }

  .admin-page .admin-entry-actions {
    display: flex;
    flex-shrink: 0;
    flex-wrap: wrap;
    gap: 8px;
  }

  .admin-page .admin-entry-actions .admin-button {
    min-height: 38px;
    padding: 6px 16px;
    font-size: 14px;
  }

  .admin-page .admin-card-actions {
    display: flex;
    width: 100%;
    flex-wrap: wrap;
    gap: 6px;
  }

  .admin-page .admin-card-actions .admin-button {
    min-height: 36px;
    flex: 1 1 auto;
    padding: 6px 12px;
    font-size: 14px;
  }

  .admin-page .admin-category {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border-radius: 999px;
    padding: 3px 14px 3px 11px;
    background: var(--admin-accent-wash);
    color: var(--admin-selected-text);
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.06em;
    line-height: 1.7;
  }

  .admin-page .admin-category::before {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--admin-accent);
    content: "";
  }

  :root[data-app-theme='dark'] .admin-page .admin-category {
    color: var(--admin-text);
  }

  .admin-page .admin-empty {
    margin-top: 8px;
    border-radius: 28px;
    padding: 64px 24px;
    background: var(--admin-soft);
    color: var(--admin-muted);
    font-size: 17px;
    line-height: 1.9;
    text-align: center;
  }

  .admin-page .admin-toast {
    position: fixed;
    bottom: 24px;
    left: 50%;
    z-index: 50;
    width: max-content;
    max-width: 90%;
    border-radius: 999px;
    padding: 12px 24px;
    background: var(--admin-accent);
    box-shadow: var(--admin-shadow);
    color: var(--admin-on-accent);
    font-size: 15px;
    font-weight: 500;
    letter-spacing: 0.04em;
    text-align: center;
    transform: translateX(-50%);
  }

  @media (min-width: 768px) {
    .admin-page .admin-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .admin-page .admin-stats {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (min-width: 1024px) {
    .admin-page .admin-toolbar-row {
      flex-direction: row;
      align-items: center;
    }

    .admin-page .admin-list .admin-entry-inner {
      flex-direction: row;
      align-items: center;
    }

    .admin-page .admin-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (min-width: 1200px) {
    .admin-page .admin-dashboard-grid {
      grid-template-columns: minmax(240px, 0.8fr) minmax(0, 2fr);
      align-items: center;
    }
  }

  @media (min-width: 1400px) {
    .admin-page .admin-stats {
      grid-template-columns: repeat(6, minmax(0, 1fr));
    }
  }

  @media (max-width: 640px) {
    .admin-page .admin-wrap {
      padding: 0 14px;
    }

    .admin-page .admin-title {
      font-size: 22px;
    }

    .admin-page .admin-main {
      padding-top: 20px;
    }

    .admin-page .admin-dashboard {
      border-radius: 24px;
      padding: 32px 24px;
    }

    .admin-page .admin-toolbar {
      border-radius: 24px;
      padding: 16px;
    }

    .admin-page .admin-entry {
      border-radius: 22px;
      padding: 18px 20px;
    }

    .admin-page .admin-list-title {
      font-size: 22px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .admin-page .admin-button,
    .admin-page .admin-entry,
    .admin-page .admin-search {
      transition: none;
    }
  }
  .admin-page .admin-dashboard::before,
  .admin-page .admin-dashboard::after {
    display: none;
  }

  .admin-page .admin-dashboard {
    padding: 44px 48px 40px;
    background:
      linear-gradient(
        160deg,
        var(--admin-accent-wash) 0%,
        transparent 55%
      ),
      var(--admin-surface);
  }

  .admin-page .admin-dashboard-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 30px;
  }

  .admin-page .admin-dashboard-title {
    max-width: 18em;
    font-size: clamp(30px, 3.6vw, 42px);
    text-wrap: balance;
  }

  .admin-page .admin-dashboard-text {
    max-width: 36em;
    text-wrap: pretty;
  }

  .admin-page .admin-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }

  .admin-page .admin-stat-card {
    background: color-mix(
      in srgb,
      var(--admin-soft) 55%,
      var(--admin-surface)
    );
  }

  @media (min-width: 640px) {
    .admin-page .admin-stats {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (min-width: 1000px) {
    .admin-page .admin-stats {
      grid-template-columns: repeat(6, minmax(0, 1fr));
    }
  }

  @media (max-width: 640px) {
    .admin-page .admin-dashboard {
      padding: 32px 22px 26px;
    }
  }    
`;

function normalizeCategory(category = '') {
  const value = String(category || '')
    .trim()
    .normalize('NFKC');

  if (value === '名詞材料') {
    return '其他';
  }

  if (['穴位', '腧穴', '經穴'].includes(value)) {
    return '穴道';
  }

  if (['藥材', '药材', '中医'].includes(value)) {
    return '中藥';
  }

  return value;
}

function getCategory(item) {
  return normalizeCategory(item?.category);
}

function getCategoryLabel(category) {
  return category === '其他'
    ? '名詞材料'
    : category || '未分類';
}

function normalizeText(value = '') {
  return String(value || '')
    .trim()
    .normalize('NFKC')
    .toLowerCase();
}

function asText(value) {
  if (Array.isArray(value)) {
    return value
      .map(asText)
      .filter(Boolean)
      .join('、');
  }

  if (
    typeof value === 'string' ||
    typeof value === 'number'
  ) {
    return String(value).trim();
  }

  return '';
}

function getSummary(item) {
  return [
    item?.englishName,
    item?.english,
    item?.alias,
    item?.description,
    item?.indications,
    item?.effect,
    item?.['主治功效'],
    item?.['功效'],
  ]
    .map(asText)
    .find(Boolean) || '尚無摘要';
}

function getEntryKey(item) {
  const category = getCategory(item);
  const name = normalizeText(item?.name);

  const documentId = String(
    item?.documentId ||
      item?.firestoreId ||
      item?.id ||
      ''
  ).trim();

  const entryKey = normalizeText(item?.entryKey);

  return JSON.stringify([
    category,
    name,
    documentId
      ? `document:${documentId}`
      : entryKey
        ? `entry:${entryKey}`
        : 'local',
  ]);
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M8 6h12M8 12h12M8 18h12" />
      <path d="M4 6h.01M4 12h.01M4 18h.01" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </svg>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="admin-stat-card">
      <div className="admin-stat-label">{label}</div>

      <div className="admin-stat-number">{value}</div>
    </div>
  );
}

export default function AdminPage({
  allData = [],
  onBack,
  onAdd,
  onView,
  onCard,
  onEdit,
  onDelete,
    onPrint,
  onLogout,
  onSettings,
}) {
  const [activeCategory, setActiveCategory] =
    useState('all');

  const [query, setQuery] = useState('');

  const [viewMode, setViewMode] = useState(() => {
    try {
      const saved = window.localStorage.getItem(
        'herbal-encyclopedia-admin-view'
      );

      return saved === 'grid' ? 'grid' : 'list';
    } catch {
      return 'list';
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'herbal-encyclopedia-admin-view',
        viewMode
      );
    } catch {
      // 無法儲存時，仍可在本次頁面使用期間切換。
    }
  }, [viewMode]);

  const [toast, setToast] = useState('');

  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const normalizedData = useMemo(() => {
    const uniqueItems = new Map();

    const source = Array.isArray(allData)
      ? allData
      : [];

    source.forEach((item) => {
      if (!item?.name) return;

      const key = getEntryKey(item);

      uniqueItems.set(key, item);
    });

    return Array.from(uniqueItems.values());
  }, [allData]);

  const stats = useMemo(() => {
    const counts = {
      total: normalizedData.length,
      books: 0,
      oils: 0,
      points: 0,
      herbs: 0,
      formulas: 0,
    };

    const categoryKeys = {
      書籍: 'books',
      精油: 'oils',
      穴道: 'points',
      中藥: 'herbs',
      方劑: 'formulas',
    };

    normalizedData.forEach((item) => {
      const key = categoryKeys[getCategory(item)];

      if (key) {
        counts[key] += 1;
      }
    });

    return counts;
  }, [normalizedData]);

  const filtered = useMemo(() => {
    const search = normalizeText(query);

    return normalizedData.filter((item) => {
      const category = getCategory(item);

      if (
        activeCategory !== 'all' &&
        category !== activeCategory
      ) {
        return false;
      }

      if (!search) return true;

      const text = normalizeText(
        [
          item?.name,
          item?.englishName,
          item?.english,
          item?.alias,
          item?.description,
          item?.effect,
          item?.indications,
          item?.['主治'],
          item?.['主治功效'],
          item?.['功效'],
          item?.meridian,
          item?.acuTable?.meridian,
          item?.acuTable?.code,
        ]
          .map(asText)
          .filter(Boolean)
          .join(' ')
      );

      return text.includes(search);
    });
  }, [
    normalizedData,
    activeCategory,
    query,
  ]);

  const activeLabel =
    activeCategory === 'all'
      ? '全部資料'
      : getCategoryLabel(activeCategory);

  const showToast = (message) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }

    setToast(message);

    toastTimerRef.current = window.setTimeout(() => {
      setToast('');
      toastTimerRef.current = null;
    }, 2200);
  };

  const handleDelete = (item) => {
    if (onDelete) {
      onDelete(item);
      return;
    }

    showToast('刪除功能請由原本流程處理');
  };

  const handlePrint = (item) => {
    if (onPrint) {
      onPrint(item);
      return;
    }

    showToast('列印功能尚未啟用');
  };

  const renderActions = (
    item,
    className = 'admin-entry-actions'
  ) => (
    <div className={className}>
      <button
        type="button"
        onClick={() => onView?.(item)}
        aria-label={`檢視${item.name}`}
        className="admin-button"
      >
        檢視
      </button>

      <button
        type="button"
        onClick={() => onCard?.(item)}
        aria-label={`預覽${item.name}圖卡`}
        className="admin-button"
      >
        圖卡
      </button>

      <button
        type="button"
        onClick={() => {
          handlePrint(item);
        }}
        aria-label={`列印${item.name}`}
        className="admin-button"
      >
        列印
      </button>

      <button
        type="button"
        onClick={() => onEdit?.(item)}
        aria-label={`編輯${item.name}`}
        className="admin-button admin-button-edit"
      >
        編輯
      </button>

      <button
        type="button"
        onClick={() => {
          handleDelete(item);
        }}
        aria-label={`刪除${item.name}`}
        className="admin-button admin-button-danger"
      >
        刪除
      </button>
    </div>
  );

  return (
    <div className="admin-page">
      <style>{ADMIN_STYLES}</style>

      <header className="admin-header">
        <div className="admin-wrap admin-header-inner">
          <div className="admin-brand">
            <p className="admin-eyebrow">KNOWLEDGE STUDIO</p>

            <h1 className="admin-title">開發者專區</h1>
          </div>

          <div className="admin-header-actions">
            <button
              type="button"
              onClick={onBack}
              className="admin-button"
            >
              首頁
            </button>

                        <button
              type="button"
              onClick={onSettings}
              aria-haspopup="dialog"
              className="admin-button"
            >
              設定
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="admin-button admin-button-danger"
            >
              登出
            </button>

            <button
              type="button"
              onClick={onAdd}
              className="admin-button admin-button-primary"
            >
              ＋ 新增百科
            </button>
          </div>
        </div>
      </header>

      <main className="admin-wrap admin-main">
        <section
          aria-labelledby="admin-dashboard-title"
          className="admin-dashboard"
        >
          <div className="admin-dashboard-grid">
            <div>
              <p className="admin-dashboard-label">
                CONTENT DASHBOARD
              </p>

              <h2
                id="admin-dashboard-title"
                className="admin-dashboard-title"
              >
                讓知識整理更從容
              </h2>

              <p className="admin-dashboard-text">
                集中管理本草、芳療、穴道與書籍資料，
                快速找到需要編輯的內容。
              </p>
            </div>

            <div className="admin-stats">
              {STAT_ITEMS.map((stat) => (
                <StatCard
                  key={stat.key}
                  label={stat.label}
                  value={stats[stat.key]}
                />
              ))}
            </div>
          </div>
        </section>

        <section
          aria-label="資料篩選與顯示方式"
          className="admin-toolbar"
        >
          <div className="admin-toolbar-row">
            <div className="admin-search-wrap">
              <span className="admin-search-icon">
                <SearchIcon />
              </span>

              <input
                type="search"
                aria-label="搜尋後台百科資料"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                }}
                placeholder="搜尋名稱、英文名稱或內容"
                className="admin-search"
              />
            </div>

            <div
              role="group"
              aria-label="資料顯示方式"
              className="admin-view-controls"
            >
              <button
                type="button"
                onClick={() => {
                  setViewMode('list');
                }}
                aria-label="列表模式"
                aria-pressed={viewMode === 'list'}
                title="列表模式"
                className={`admin-button ${
                  viewMode === 'list'
                    ? 'admin-button-selected'
                    : ''
                }`}
              >
                <ListIcon />
                <span>列表</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setViewMode('grid');
                }}
                aria-label="圖卡模式"
                aria-pressed={viewMode === 'grid'}
                title="圖卡模式"
                className={`admin-button ${
                  viewMode === 'grid'
                    ? 'admin-button-selected'
                    : ''
                }`}
              >
                <GridIcon />
                <span>圖卡</span>
              </button>
            </div>
          </div>

          <div
            role="group"
            aria-label="百科分類"
            className="admin-chips"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                activeCategory === item.key;

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveCategory(item.key);
                  }}
                  aria-pressed={isActive}
                  className={`admin-button ${
                    isActive
                      ? 'admin-button-selected'
                      : ''
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        <div className="admin-list-head">
          <h2 className="admin-list-title">
            {activeLabel}

            <span className="admin-list-count">
              {filtered.length} 筆
            </span>
          </h2>

          <p className="admin-note">與首頁共用外觀設定</p>
        </div>

        <section
          aria-label={`${activeLabel}清單`}
          className={
            viewMode === 'grid' ? 'admin-grid' : 'admin-list'
          }
        >
          {filtered.map((item) => {
            const category = getCategory(item);
            const entryKey = getEntryKey(item);

            if (viewMode === 'grid') {
              return (
                <DataCard
                  key={entryKey}
                  item={item}
                  onSelectItem={onView}
                  actions={renderActions(
                    item,
                    'admin-card-actions'
                  )}
                />
              );
            }

            return (
              <article key={entryKey} className="admin-entry">
                <div className="admin-entry-inner">
                  <div className="admin-entry-main">
                    <div className="admin-entry-meta">
                      <span
                        className="admin-category"
                        data-category={category}
                      >
                        {getCategoryLabel(category)}
                      </span>

                      {item?.updatedAt && (
                        <span className="admin-updated">
                          已更新
                        </span>
                      )}
                    </div>

                    <h3 className="admin-entry-name">
                      {item.name || '未命名'}
                    </h3>

                    <p className="admin-entry-summary">
                      {getSummary(item)}
                    </p>
                  </div>

                  {renderActions(item)}
                </div>
              </article>
            );
          })}
        </section>

        {filtered.length === 0 && (
          <div role="status" className="admin-empty">
            找不到符合條件的資料，請調整搜尋文字或分類。
          </div>
        )}
      </main>

      {toast && (
        <div role="status" className="admin-toast">
          {toast}
        </div>
      )}
    </div>
  );
}