import React, {
  lazy,
  Suspense,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from 'react';


import { patternEntries } from './data/patternData.js';

import SlidingNav from './components/SlidingNav';
import './styles/appearance.css';
import './styles/print.css';
import PrintTemplate from './components/PrintTemplate';
import {
  collection,
  deleteDoc,
  disableNetwork,
  doc,
  enableNetwork,
  getDocs,
} from 'firebase/firestore';

import { db } from './firebase';
import { oilData } from './data/oilData.js';
import { acuData } from './data/acuData.js';
import { herbData } from './data/herbData.js';
import { formulaData } from './data/formulaData.js';
import { bookData } from './data/bookData.js';

import OtherCategoryView from './components/OtherCategoryView';
import DataCard from './components/DataCard';
import AppearanceSettings from './components/AppearanceSettings';
import EntryListItem from './components/EntryListItem';

import {
  EmptyState,
  PageLoading,
  SessionNotice,
  StatusMessage,
} from './components/AppStatus';

import {
  CATEGORIES,
  getCategoryLabel,
} from './config/categories';

import {
  OTHER_CATEGORY_VALUES,
  addItemToMap,
  getBookSearchText,
  getCreatedTime,
  getItemIdentity,
  getSearchText,
  normalizeCategory,
} from './utils/entryData';

import { normalizeText } from './utils/text';

import useAppearance from './hooks/useAppearance';
import useAdminAuth from './hooks/useAdminAuth';

const LoginPage = lazy(
  () => import('./components/LoginPage.jsx')
);

const EncyclopediaViewer = lazy(
  () => import('./components/EncyclopediaViewer.jsx')
);

const CardViewer = lazy(
  () => import('./components/CardViewer.jsx')
);

const OilModal = lazy(
  () => import('./components/OilModal')
);
const TcmLibrary = lazy(() => import('./library/TcmLibrary.jsx'));
const PatternDetailPage = lazy(() => import('./components/PatternDetailPage.jsx'));
const FormulaLibraryPage = lazy(() => import('./components/FormulaLibraryPage.jsx'));
const AcuModal = lazy(
  () => import('./components/AcuModal')
);

const HerbModal = lazy(
  () => import('./components/HerbModal')
);

const VIEWERS = {
  pattern: PatternDetailPage,
  formula: FormulaLibraryPage,
};

const FormulaModal = lazy(
  () => import('./components/FormulaModal')
);

const BookModal = lazy(
  () => import('./components/BookModal')
);

const AdminPage = lazy(
  () => import('./pages/AdminPage.jsx')
);

const OtherDetailPage = lazy(
  () => import('./components/OtherDetailPage')
);

const AddEntryPage = lazy(
  () => import('./features/entries/pages/AddEntryPage.jsx')
);

const AcupointAtlasPage = lazy(
  () => import('./components/AcupointAtlasPage.jsx')
);

const toSearchString = (value) => {
  if (Array.isArray(value)) {
    return value.map(toSearchString).filter(Boolean).join(' ');
  }

  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }

  return '';
};

const pick = (item, key) =>
  item?.[key] ??
  item?.oilDetails?.[key] ??
  item?.acuDetails?.[key];

const SEARCH_FIELDS = [
  { get: (item) => item?.name, weight: 100 },
  { get: (item) => pick(item, 'alias'), weight: 70 },
  { get: (item) => pick(item, 'englishName'), weight: 70 },
  { get: (item) => pick(item, 'english'), weight: 70 },
  { get: (item) => pick(item, 'latin'), weight: 65 },
  { get: (item) => item?.acuTable?.code || item?.code, weight: 60 },
  { get: (item) => item?.constitutionTag, weight: 45 },
  { get: (item) => item?.chemicalTag, weight: 45 },
  { get: (item) => pick(item, 'tag'), weight: 40 },
  { get: (item) => pick(item, 'type'), weight: 40 },
  { get: (item) => pick(item, 'meridian') || item?.acuTable?.meridian, weight: 35 },
  { get: (item) => pick(item, 'family'), weight: 30 },
  { get: (item) => pick(item, 'attribute'), weight: 25 },
  { get: (item) => pick(item, 'effect'), weight: 20 },
  { get: (item) => pick(item, 'indications'), weight: 20 },
];

const SPLIT_PATTERN = /[、,，;；/／|｜\s]+/;

const scoreTerm = (item, term) => {
  let best = 0;

  for (const field of SEARCH_FIELDS) {
    const text = normalizeText(toSearchString(field.get(item)));

    if (!text) continue;

    const parts = text.split(SPLIT_PATTERN).filter(Boolean);

    let score = 0;

    if (text === term || parts.includes(term)) {
      score = field.weight + 50;
    } else if (
      text.startsWith(term) ||
      parts.some((part) => part.startsWith(term))
    ) {
      score = field.weight + 30;
    } else if (text.includes(term)) {
      score = field.weight + 10;
    }

    if (score > best) best = score;
  }

  if (best === 0 && term.length >= 2) {
    if ((item._searchText || '').includes(term)) {
      best = 1;
    }
  }

  return best;
};

const scoreItem = (item, terms) => {
  let total = 0;

  for (const term of terms) {
    const score = scoreTerm(item, term);

    if (score === 0) return 0;

    total += score;
  }

  return total;
};

const PAGE_SIZE = 20;

const MODAL_COMPONENTS = {
  精油: OilModal,
  穴道: AcuModal,
  中藥: HerbModal,
  方劑: FormulaModal,
  書籍: BookModal,
  其他: OtherDetailPage,
  名詞材料: OtherDetailPage,
};

const HOME_STYLES = `
  .home {
    --home-max: 1320px;
    --home-bg: #f1eeea;
    --home-surface: #faf8f5;
    --home-soft: #ebe6e0;
    --home-text: #3f4642;
    --home-muted: #7d827c;
    --home-border: #ddd7cf;
    --home-accent: #66786c;
    --home-on-accent: #faf8f5;
    --home-accent-wash: color-mix(in srgb, var(--home-accent) 9%, transparent);
    --home-shadow: 0 24px 56px -40px rgb(70 62 55 / 35%);
    --home-serif: "Noto Serif TC", "Source Han Serif TC", "Songti TC", "PMingLiU", serif;
    --home-ease: cubic-bezier(0.2, 0.7, 0.2, 1);

    min-height: 100vh;
    background:
      radial-gradient(
        ellipse 70% 36% at 50% -8%,
        var(--home-accent-wash),
        transparent 70%
      ),
      var(--home-bg);
    color: var(--home-text);
  }

  .home,
  .home *,
  .home *::before,
  .home *::after {
    box-sizing: border-box;
  }

  .home[data-theme='dark'] {
    --home-bg: #26292a;
    --home-surface: #2e3233;
    --home-soft: #373c3c;
    --home-text: #e6e2db;
    --home-muted: #a3a8a1;
    --home-border: #454a49;
    --home-accent: #9db0a2;
    --home-on-accent: #26292a;
    --home-shadow: 0 24px 56px -36px rgb(0 0 0 / 75%);
  }

  .home button {
    font: inherit;
  }

  .home button:focus-visible,
  .home input:focus-visible {
    outline: 2px solid var(--home-accent);
    outline-offset: 3px;
  }

  .home .home-hero {
    position: relative;
    overflow: hidden;
    isolation: isolate;
  }

  .home .home-hero::before,
  .home .home-hero::after {
    position: absolute;
    z-index: -1;
    border-radius: 50%;
    pointer-events: none;
    background: var(--home-accent-wash);
    content: "";
  }

  .home .home-hero::before {
    top: -200px;
    right: -140px;
    width: 560px;
    height: 560px;
    opacity: 0.5;
  }

  .home .home-hero::after {
    top: -110px;
    right: -50px;
    width: 380px;
    height: 380px;
    opacity: 0.9;
  }

  .home .home-wrap {
    width: 100%;
    max-width: var(--home-max);
    margin: 0 auto;
    padding: 0 24px;
  }

  .home .home-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 22px 0;
  }

  .home .home-brand {
    color: var(--home-accent);
    font-family: var(--home-serif);
    font-size: 17px;
    font-weight: 700;
    letter-spacing: 0.24em;
  }

  .home .home-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .home .home-pill {
    display: inline-flex;
    min-height: 42px;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid var(--home-border);
    border-radius: 999px;
    padding: 8px 20px;
    background: var(--home-surface);
    color: var(--home-text);
    font-size: 15px;
    letter-spacing: 0.06em;
    line-height: 1.5;
    cursor: pointer;
    transition:
      background-color 180ms ease,
      border-color 180ms ease,
      transform 180ms var(--home-ease);
  }

  .home .home-pill:hover {
    border-color: var(--home-accent);
    background: var(--home-soft);
  }

  .home .home-pill:active {
    transform: scale(0.97);
  }

  .home .home-pill--primary {
    border-color: var(--home-accent);
    background: var(--home-accent);
    color: var(--home-on-accent);
    font-weight: 600;
  }

  .home .home-pill--primary:hover {
    background: var(--home-accent);
    opacity: 0.92;
  }

  .home .home-hero-body {
    padding: 56px 0 56px;
  }

  .home .home-eyebrow {
    margin: 0 0 20px;
    color: var(--home-accent);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.34em;
  }

  .home .home-title {
    margin: 0;
    color: var(--home-text);
    font-family: var(--home-serif);
    font-size: clamp(44px, 7vw, 78px);
    font-weight: 700;
    line-height: 1.25;
    letter-spacing: 0.12em;
  }

  .home .home-lead {
    max-width: 34em;
    margin: 28px 0 0;
    color: var(--home-muted);
    font-family: var(--home-serif);
    font-size: 18px;
    line-height: 2.1;
    letter-spacing: 0.04em;
  }

  .home .home-search {
    position: relative;
    max-width: 640px;
    margin-top: 40px;
  }

  .home .home-search-icon {
    position: absolute;
    top: 50%;
    left: 22px;
    width: 20px;
    height: 20px;
    color: var(--home-muted);
    pointer-events: none;
    transform: translateY(-50%);
  }

  .home .home-search-input {
    width: 100%;
    border: 1px solid var(--home-border);
    border-radius: 999px;
    padding: 17px 52px 17px 54px;
    background: var(--home-surface);
    box-shadow: var(--home-shadow);
    color: var(--home-text);
    font-size: 17px;
    letter-spacing: 0.03em;
    outline: none;
    transition: border-color 180ms ease;
  }

  .home .home-search-input::placeholder {
    color: var(--home-muted);
    opacity: 0.8;
  }

  .home .home-search-input:focus {
    border-color: var(--home-accent);
  }

  .home .home-search-clear {
    position: absolute;
    top: 50%;
    right: 12px;
    display: grid;
    width: 34px;
    height: 34px;
    place-items: center;
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--home-muted);
    cursor: pointer;
    transform: translateY(-50%);
    transition: background-color 160ms ease;
  }

  .home .home-search-clear:hover {
    background: var(--home-soft);
    color: var(--home-text);
  }

  .home .home-nav-wrap {
    position: sticky;
    top: 12px;
    z-index: 40;
    padding: 0 24px;
  }

  .home .home-nav {
    display: flex;
    gap: 6px;
    width: fit-content;
    max-width: min(100%, var(--home-max));
    margin: 0 auto;
    overflow-x: auto;
    border-radius: 999px;
    padding: 6px;
    background: color-mix(in srgb, var(--home-surface) 86%, transparent);
    box-shadow: 0 14px 34px -26px rgb(70 62 55 / 45%);
    -webkit-backdrop-filter: blur(14px) saturate(1.3);
    backdrop-filter: blur(14px) saturate(1.3);
    scrollbar-width: none;
  }

  .home .home-nav::-webkit-scrollbar {
    display: none;
  }

  .home .home-nav-chip {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: 8px;
    border: 0;
    border-radius: 999px;
    padding: 9px 20px;
    background: transparent;
    color: var(--home-muted);
    font-size: 16px;
    letter-spacing: 0.08em;
    line-height: 1.5;
    white-space: nowrap;
    cursor: pointer;
    transition:
      background-color 160ms ease,
      color 160ms ease;
  }

  .home .home-nav-chip:hover {
    background: var(--home-soft);
    color: var(--home-text);
  }

  .home .home-nav-chip.is-active {
    background: var(--home-accent);
    color: var(--home-on-accent);
    font-weight: 600;
  }

  .home .home-nav-count {
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    opacity: 0.7;
  }

  .home .home-content {
    width: 100%;
    max-width: var(--home-max);
    margin: 0 auto;
    padding: 0 24px 96px;
  }

  .home .home-section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 44px 0 22px;
  }

  .home .home-section-title {
    margin: 0;
    color: var(--home-text);
    font-family: var(--home-serif);
    font-size: 28px;
    font-weight: 700;
    letter-spacing: 0.1em;
    line-height: 1.5;
  }

  .home .home-section-side {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    gap: 14px;
  }

  .home .home-count {
    color: var(--home-muted);
    font-size: 15px;
    letter-spacing: 0.06em;
    font-variant-numeric: tabular-nums;
  }

  .home .home-list {
    display: grid;
    gap: 14px;
  }

  .home .home-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 22px;
  }

  .home .home-more {
    margin-top: 40px;
    text-align: center;
  }

  .home .home-notfound {
    max-width: 640px;
    margin: 40px auto 0;
    border-radius: 28px;
    padding: 48px 28px;
    background: var(--home-surface);
    box-shadow: var(--home-shadow);
    color: var(--home-muted);
    font-size: 17px;
    text-align: center;
  }

  @media (min-width: 768px) {
    .home .home-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 24px;
    }
  }

  @media (max-width: 640px) {
    .home .home-wrap,
    .home .home-content {
      padding-right: 16px;
      padding-left: 16px;
    }

    .home .home-nav-wrap {
      padding: 0 12px;
    }

    .home .home-topbar {
      padding: 16px 0;
    }

    .home .home-pill {
      padding: 8px 15px;
      font-size: 14px;
    }

    .home .home-hero-body {
      padding: 36px 0 40px;
    }

    .home .home-lead {
      font-size: 17px;
    }

    .home .home-search {
      margin-top: 30px;
    }

    .home .home-section-head {
      padding: 34px 0 18px;
    }

    .home .home-section-title {
      font-size: 23px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .home .home-pill,
    .home .home-nav-chip,
    .home .home-search-input,
    .home .home-search-clear {
      transition: none;
    }
  }
      .home,
  .home.encyclopedia-home[data-theme='light'] {
    --app-bg: #f1eeea;
    --app-surface: #faf8f5;
    --app-surface-soft: #ebe6e0;
    --app-input: #f4f1ed;
    --app-text: #3f4642;
    --app-muted: #7d827c;
    --app-border: #ddd7cf;
    --app-accent: #66786c;
    --app-selected: #e0e5dc;
    --app-selected-text: #4a5a4f;
  }

  .home.encyclopedia-home[data-theme='dark'] {
    --app-bg: #26292a;
    --app-surface: #2e3233;
    --app-surface-soft: #373c3c;
    --app-input: #262a2b;
    --app-text: #e6e2db;
    --app-muted: #a3a8a1;
    --app-border: #454a49;
    --app-accent: #9db0a2;
    --app-selected: #3b4540;
    --app-selected-text: #d3ddd5;
  }

  .home.encyclopedia-home[data-theme='dark'] .home-search-input {
    background: var(--home-surface);
    border-color: var(--home-border);
  }

  .home.encyclopedia-home[data-theme='dark'] .home-nav {
    background: color-mix(in srgb, var(--home-surface) 88%, transparent);
  }

  .home .home-list > * {
    border-radius: 26px;
    box-shadow: var(--home-shadow);
  }

  .home ::selection {
    background: color-mix(in srgb, var(--home-accent) 32%, transparent);
    color: inherit;
  }
      .home .home-nav-wrap .home-nav {
    background: color-mix(
      in srgb,
      var(--home-surface) 88%,
      transparent
    ) !important;
    border: 0 !important;
    box-shadow: 0 14px 34px -26px rgb(0 0 0 / 45%) !important;
  }

  .home .home-nav-wrap .home-nav-chip {
    background: transparent !important;
    color: var(--home-muted) !important;
    border: 0 !important;
    box-shadow: none !important;
  }

  .home .home-nav-wrap .home-nav-chip:hover {
    background: var(--home-soft) !important;
    color: var(--home-text) !important;
  }

  .home .home-nav-wrap .home-nav-chip.is-active {
    background: var(--home-accent) !important;
    color: var(--home-on-accent) !important;
  }

  .home .home-nav-wrap .home-nav-chip .home-nav-count {
    color: inherit !important;
    opacity: 0.7;
  }

  .home .home-search .home-search-input {
    background: var(--home-surface) !important;
    border: 1px solid var(--home-border) !important;
    color: var(--home-text) !important;
  }

  .home .home-search .home-search-input:focus {
    border-color: var(--home-accent) !important;
  }
`;

const getAcuCode = (item) =>
  String(item?.acuTable?.code || item?.code || '').trim();

const BASE_TITLE =
  typeof document !== 'undefined' ? document.title : '';

async function printWithTitle(name) {
  const safeName = String(name || '')
    .replace(/[\\/:*?"<>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  try {
    await disableNetwork(db);
  } catch (error) {
    console.error(error);
  }

  if (safeName) {
    document.title = safeName;
  }

  let titleRestored = false;
  let networkRestored = false;
  let networkTimer = null;
  let fallbackTimer = null;

  const restoreTitle = () => {
    if (titleRestored) return;

    titleRestored = true;
    document.title = BASE_TITLE;
  };

  const restoreNetwork = () => {
    if (networkRestored) return;

    networkRestored = true;
    enableNetwork(db).catch((error) => console.error(error));
    clearTimeout(fallbackTimer);
  };

  const handleAfterPrint = () => {
    window.removeEventListener('afterprint', handleAfterPrint);
    restoreTitle();
    networkTimer = setTimeout(restoreNetwork, 3000);
  };

  window.addEventListener('afterprint', handleAfterPrint);

  fallbackTimer = setTimeout(() => {
    window.removeEventListener('afterprint', handleAfterPrint);
    clearTimeout(networkTimer);
    restoreTitle();
    restoreNetwork();
  }, 30000);

  window.print();
}

export default function App() {
  const {
    appearance,
    resolvedTheme,
    updateAppearance,
  } = useAppearance();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const closeSettings = useCallback(() => {
    setIsSettingsOpen(false);
  }, []);

  const [dbData, setDbData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const [
    debouncedSearchQuery,
    setDebouncedSearchQuery,
  ] = useState('');

  const [selectedCategory, setSelectedCategory] =
    useState('書籍');

  const [activeItem, setActiveItem] = useState(null);
  const [printItem, setPrintItem] = useState(null);
  const [printOptions, setPrintOptions] = useState(null);
  const [printRequest, setPrintRequest] = useState(0);
  const [atlasOpen, setAtlasOpen] = useState(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [adminAction, setAdminAction] = useState(null);
  const printNameRef = useRef('');

  printNameRef.current =
    adminAction?.type === 'view'
      ? adminAction.item?.name || ''
      : activeItem?.name || '';

  const [sessionNotice, setSessionNotice] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined'
      ? navigator.onLine
      : true
  );

  const [dataError, setDataError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const handleIdleLogout = useCallback(() => {
    setAdminAction(null);
    setActiveItem(null);
    setAtlasOpen(null);
    setIsAdminMode(false);
    setSessionNotice('閒置超過五分鐘，已自動登出。');
  }, []);

  const {
    isAdminAuthenticated,
    authReady,
    logout,
  } = useAdminAuth({ onIdleLogout: handleIdleLogout });

  useEffect(() => {
    if (authReady && !isAdminAuthenticated) {
      setAdminAction((previous) =>
        previous ? null : previous
      );
    }
  }, [authReady, isAdminAuthenticated]);

  useEffect(() => {
    if (!sessionNotice) return undefined;

    const timer = window.setTimeout(() => {
      setSessionNotice('');
    }, 6000);

    return () => window.clearTimeout(timer);
  }, [sessionNotice]);

  const staticData = useMemo(
    () => [
      ...(oilData || []),
      ...(acuData || []),
      ...(herbData || []),
      ...(formulaData || []),
      ...(bookData || []),
      
    ],
    []
  );

  const loadEntries = useCallback(async () => {
    try {
      const snapshot = await getDocs(collection(db, 'entries'));

      setDbData(
        snapshot.docs.map((entryDoc) => ({
          ...entryDoc.data(),
          id: entryDoc.id,
          documentId: entryDoc.id,
          firestoreId: entryDoc.id,
        }))
      );

      setDataError('');
    } catch (error) {
      console.error('百科資料讀取失敗：', error);

      setDataError(
        `百科資料讀取失敗：${
          error?.code ||
          error?.message ||
          '未知錯誤'
        }`
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  useEffect(() => {
    const online = () => {
      setIsOnline(true);
      setDataError('');
    };

    const offline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', online);
    window.addEventListener('offline', offline);

    return () => {
      window.removeEventListener('online', online);
      window.removeEventListener('offline', offline);
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(
      () => setDebouncedSearchQuery(searchQuery),
      250
    );

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedCategory, debouncedSearchQuery]);

  const allData = useMemo(() => {
    const map = new Map();

    staticData.forEach((item) => {
      addItemToMap(map, item, 'static');
    });

    dbData.forEach((item) => {
      addItemToMap(map, item, 'firestore');
    });

    return Array.from(map.values())
      .filter(
        (item) =>
          item &&
          item.name &&
          item.category
      )
      .sort((a, b) => {
        const timeA = getCreatedTime(a);
        const timeB = getCreatedTime(b);

        if (timeA !== timeB) {
          return timeB - timeA;
        }

        return String(a.name).localeCompare(
          String(b.name),
          'zh-Hant'
        );
      })
      .map((item) => {
        const cleanItem = { ...item };
        delete cleanItem._source;

        return {
          ...cleanItem,
          _searchText:
            cleanItem.category === '書籍'
              ? getBookSearchText(cleanItem)
              : getSearchText(cleanItem),
        };
      });
  }, [staticData, dbData]);

    const filteredData = useMemo(() => {
    const terms = normalizeText(debouncedSearchQuery)
      .split(/\s+/)
      .filter(Boolean);

    const scored = [];

    allData.forEach((item) => {
      if (!item || !item.name) return;

      const category = normalizeCategory(item.category);

      if (selectedCategory === '其他') {
        if (
          !OTHER_CATEGORY_VALUES.includes(item.category) &&
          category !== '其他'
        ) {
          return;
        }
      } else if (category !== selectedCategory) {
        return;
      }

      if (terms.length === 0) {
        scored.push({ item, score: 0 });
        return;
      }

      const score = scoreItem(item, terms);

      if (score > 0) {
        scored.push({ item, score });
      }
    });

    if (terms.length > 0) {
      scored.sort((a, b) => b.score - a.score);
    }

    return scored.map((entry) => entry.item);
  }, [
    allData,
    debouncedSearchQuery,
    selectedCategory,
  ]);

  const visibleData = useMemo(
    () => filteredData.slice(0, visibleCount),
    [filteredData, visibleCount]
  );

  const categoryCounts = useMemo(() => {
    const counts = {};

    allData.forEach((item) => {
      const key = normalizeCategory(item.category);

      counts[key] = (counts[key] || 0) + 1;
    });

    return counts;
  }, [allData]);

  const canLoadMore = visibleCount < filteredData.length;

  const handleSelectItem = useCallback((item) => {
    setActiveItem(item);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setActiveItem(null);
  }, []);

  const handleEnterAdmin = useCallback(() => {
    setIsSettingsOpen(false);
    setIsAdminMode(true);
  }, []);

  const handleLeaveAdmin = useCallback(() => {
    setIsAdminMode(false);
    setAdminAction(null);
  }, []);

  const handleLogout = useCallback(async () => {
    await logout();
    setAdminAction(null);
    setActiveItem(null);
    setAtlasOpen(null);
    setIsAdminMode(false);
  }, [logout]);

  const handleCategoryChange = useCallback((category) => {
    setSelectedCategory(category);
    setSearchQuery('');
    setDebouncedSearchQuery('');
    setActiveItem(null);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleLoadMore = useCallback(() => {
    setVisibleCount((previous) => previous + PAGE_SIZE);
  }, []);

  const openAdminAction = useCallback((type, item) => {
    if (type !== 'add' && !item) return;

    setAdminAction({ type, item });
    setActiveItem(null);
    setIsAdminMode(false);
  }, []);

  const handleAdminView = useCallback(
    (item) => openAdminAction('view', item),
    [openAdminAction]
  );

  const handleAdminCard = useCallback(
    (item) => openAdminAction('card', item),
    [openAdminAction]
  );

  const handleAdminEdit = useCallback(
    (item) => openAdminAction('edit', item),
    [openAdminAction]
  );

  const handleAdminAdd = useCallback(
    () => openAdminAction('add'),
    [openAdminAction]
  );

  const handleAdminPrint = useCallback((item) => {
    if (!item) return;

    const category = normalizeCategory(item.category);

    setPrintItem({ ...item, category });
  }, []);

  const handlePrintCurrent = useCallback((options) => {
    const valid =
      options &&
      typeof options === 'object' &&
      !options.nativeEvent &&
      (Array.isArray(options.bookChapters) ||
        Array.isArray(options.sectionKeys))
        ? options
        : null;

    setPrintOptions(valid);
    setPrintRequest((previous) => previous + 1);
  }, []);

  useEffect(() => {
    if (!printRequest) return undefined;

    const clear = () => setPrintOptions(null);

    window.addEventListener('afterprint', clear);

    const timer = setTimeout(
      () => printWithTitle(printNameRef.current),
      150
    );

    return () => {
      clearTimeout(timer);
      window.removeEventListener('afterprint', clear);
    };
  }, [printRequest]);

  useEffect(() => {
    if (!printItem) return undefined;

    const clear = () => setPrintItem(null);

    window.addEventListener('afterprint', clear);

    const timer = setTimeout(
      () => printWithTitle(printItem.name),
      150
    );

    return () => {
      clearTimeout(timer);
      window.removeEventListener('afterprint', clear);
    };
  }, [printItem]);

  const handleAdminDelete = useCallback(async (item) => {
    if (!item) return;

    const documentId =
      item.documentId ||
      item.firestoreId ||
      item.id;

    if (!documentId) {
      window.alert('找不到要刪除的資料 ID。');
      return;
    }

    const confirmed = window.confirm(
      `確定要刪除「${item.name || '未命名'}」嗎？`
    );

    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, 'entries', documentId));

      setDbData((previous) =>
        previous.filter(
          (entry) =>
            (entry.documentId ||
              entry.firestoreId ||
              entry.id) !== documentId
        )
      );

      window.alert('資料已成功刪除！');
    } catch (error) {
      console.error('刪除資料失敗：', error);

      window.alert(
        `刪除資料失敗：${
          error?.code ||
          error?.message ||
          '未知錯誤'
        }`
      );
    }
  }, []);

  const returnToAdmin = useCallback(() => {
    setActiveItem(null);
    setAdminAction(null);
    setIsAdminMode(true);
  }, []);

  const handleSaved = useCallback(() => {
    loadEntries();
    returnToAdmin();
  }, [loadEntries, returnToAdmin]);

  const renderLoadMoreButton = () => {
    if (!canLoadMore) return null;

    return (
      <div className="home-more">
        <button
          type="button"
          onClick={handleLoadMore}
          className="home-pill home-pill--primary"
        >
          載入更多
        </button>
      </div>
    );
  };

if (libraryOpen) {
  return (
    <Suspense fallback={<PageLoading />}>
      <TcmLibrary onClose={() => setLibraryOpen(false)} />
    </Suspense>
  );
}

  if (atlasOpen) {
    return (
      <Suspense fallback={<PageLoading />}>
        <AcupointAtlasPage
          initialCode={atlasOpen.code}
          canEdit={isAdminAuthenticated}
          onClose={() => setAtlasOpen(null)}
        />
      </Suspense>
    );
  }

  if (adminAction?.type === 'view') {
    const viewItem = adminAction.item;

    const viewCategory = normalizeCategory(
      viewItem?.category
    );

    const ViewComponent =
  viewItem?.viewer === 'pattern'
    ? PatternDetailPage
    : MODAL_COMPONENTS[viewCategory];

    if (ViewComponent) {
      return (
        <Suspense fallback={<PageLoading />}>
          <ViewComponent
            item={{
              ...viewItem,
              category: viewCategory,
            }}
            onClose={returnToAdmin}
            onPrint={handlePrintCurrent}
            backLabel="返回後台列表"
          />

          <PrintTemplate
            item={{ ...viewItem, category: viewCategory }}
            options={printOptions}
          />
        </Suspense>
      );
    }

    return (
      <Suspense fallback={<PageLoading />}>
        <EncyclopediaViewer
          item={viewItem}
          onClose={returnToAdmin}
          onBack={returnToAdmin}
          onPrint={handlePrintCurrent}
          closeLabel="返回後台列表"
          backLabel="返回後台列表"
        />

        <PrintTemplate
          item={{ ...viewItem, category: viewCategory }}
          options={printOptions}
        />
      </Suspense>
    );
  }

  if (adminAction?.type === 'card') {
    return (
      <Suspense fallback={<PageLoading />}>
        <CardViewer
          item={adminAction.item}
          onClose={returnToAdmin}
          closeLabel="返回後台列表"
          isAdminPreview
        />
      </Suspense>
    );
  }

  if (adminAction?.type === 'edit') {
    return (
      <Suspense fallback={<PageLoading />}>
        <AddEntryPage
          editingItem={adminAction.item}
          closeLabel="返回開發者專區"
          onClose={returnToAdmin}
          onSaved={handleSaved}
        />
      </Suspense>
    );
  }

  if (adminAction?.type === 'add') {
    return (
      <Suspense fallback={<PageLoading />}>
        <AddEntryPage
          closeLabel="返回開發者專區"
          onClose={returnToAdmin}
          onSaved={handleSaved}
        />
      </Suspense>
    );
  }

  if (isAdminMode && !authReady) {
    return <PageLoading />;
  }

  if (isAdminMode && !isAdminAuthenticated) {
    return (
      <Suspense fallback={<PageLoading />}>
        <LoginPage
          onLogin={() => {
            setIsAdminMode(true);
          }}
          onClose={handleLeaveAdmin}
        />
      </Suspense>
    );
  }

  if (isAdminMode) {
    return (
      <Suspense fallback={<PageLoading />}>
        <StatusMessage
          isOnline={isOnline}
          dataError={dataError}
        />

        <AdminPage
          allData={allData}
  onRefresh={loadEntries}
  onBack={handleLeaveAdmin}
          onAdd={handleAdminAdd}
          onView={handleAdminView}
          onCard={handleAdminCard}
          onEdit={handleAdminEdit}
          onDelete={handleAdminDelete}
          onPrint={handleAdminPrint}
                    onLogout={handleLogout}
          onSettings={() => setIsSettingsOpen(true)}
          
        />
        <AppearanceSettings
          open={isSettingsOpen}
          onClose={closeSettings}
          appearance={appearance}
          onChange={updateAppearance}
        />
        
      </Suspense>
    );
  }

  if (activeItem) {
    const activeCategory = normalizeCategory(
      activeItem.category
    );

    const ModalComponent =
  activeItem?.viewer === 'pattern'
    ? PatternDetailPage
    : MODAL_COMPONENTS[activeCategory];

    if (ModalComponent) {
      return (
        <Suspense fallback={<PageLoading />}>
          <ModalComponent
            item={{
              ...activeItem,
              category: activeCategory,
            }}
            onClose={handleCloseDetail}
            onPrint={handlePrintCurrent}
            backLabel="返回列表"
          />

          {activeCategory === '穴道' && (
            <>
              <style>{HOME_STYLES}</style>

              <div className="home" data-theme={resolvedTheme} style={{ position: 'fixed', right: 24, bottom: 24, zIndex: 9999, minHeight: 0, background: 'none' }}>
                <button
                  type="button"
                  onClick={() =>
                    setAtlasOpen({ code: getAcuCode(activeItem) })
                  }
                  className="home-pill home-pill--primary"
                  style={{ boxShadow: 'var(--home-shadow)' }}
                >
                  在地圖中查看
                </button>
              </div>
            </>
          )}

          <PrintTemplate
            item={{ ...activeItem, category: activeCategory }}
            options={printOptions}
          />
        </Suspense>
      );
    }

    return (
      <div className="home" data-theme={resolvedTheme}>
        <style>{HOME_STYLES}</style>

        <StatusMessage
          isOnline={isOnline}
          dataError={dataError}
        />

        <div className="home-wrap" style={{ paddingTop: 32 }}>
          <button
            type="button"
            onClick={handleCloseDetail}
            className="home-pill"
          >
            返回列表
          </button>

          <div className="home-notfound">
            找不到此百科的詳細頁面。
          </div>
        </div>
      </div>
    );
  }

  const trimmedQuery = debouncedSearchQuery.trim();

  const categoryLabel = getCategoryLabel(selectedCategory);

  return (
    <div
      className="home encyclopedia-home"
      data-theme={resolvedTheme}
    >
      <style>{HOME_STYLES}</style>

      <AppearanceSettings
        open={isSettingsOpen}
        onClose={closeSettings}
        appearance={appearance}
        onChange={updateAppearance}
      />

      <StatusMessage
        isOnline={isOnline}
        dataError={dataError}
      />

      <SessionNotice message={sessionNotice} />

      <header className="home-hero">
        <div className="home-wrap">
          <div className="home-topbar">
            <span className="home-brand">本草百科</span>

            <div className="home-actions">
              <button
                type="button"
                onClick={() => {
                  setIsSettingsOpen(true);
                }}
                aria-haspopup="dialog"
                aria-expanded={isSettingsOpen}
                aria-controls="appearance-settings"
                className="home-pill"
              >
                設定
              </button>

              <button
                type="button"
                onClick={handleEnterAdmin}
                className="home-pill"
              >
                開發者專區
              </button>

              <button
  type="button"
  onClick={() => setLibraryOpen(true)}
  className="home-pill"
>
  中醫庫
</button>
            </div>
          </div>

          <div className="home-hero-body">
            <p className="home-eyebrow">
              HERBAL &amp; AROMA ENCYCLOPEDIA
            </p>

            <h1 className="home-title">
              本草與芳香
              <br />
              數位百科
            </h1>

            <p className="home-lead">
              從東方經絡到西方芳療，收錄精油、穴道、中藥與方劑。
            </p>

            <div className="home-search">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="home-search-icon"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>

              <input
                type="text"
                aria-label="搜尋百科"
                placeholder="搜尋名稱、英文、經絡或功效標籤"
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                }}
                className="home-search-input"
              />

              {searchQuery && (
                <button
                  type="button"
                  aria-label="清除搜尋"
                  onClick={() => {
                    setSearchQuery('');
                    setDebouncedSearchQuery('');
                  }}
                  className="home-search-clear"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="home-nav-wrap">
                  <div className="home-nav-wrap">
            <SlidingNav
              className="home-nav"
              chipClassName="home-nav-chip"
              indicatorClassName="home-nav-indicator"
              ariaLabel="分類"
              activeKey={selectedCategory}
              onSelect={handleCategoryChange}
              items={CATEGORIES.map((category) => ({
                key: category,
                label: getCategoryLabel(category),
                count: categoryCounts[normalizeCategory(category)] || 0,
              }))}
            />
          </div>
      </div>

      <div className="home-content">
        <div className="home-section-head">
          <h2 className="home-section-title">
            {trimmedQuery
              ? `在${categoryLabel}中搜尋「${trimmedQuery}」`
              : categoryLabel}
          </h2>

          <div className="home-section-side">
            {selectedCategory === '穴道' && (
              <button
                type="button"
                onClick={() => setAtlasOpen({ code: '' })}
                className="home-pill"
              >
                穴道地圖
              </button>
            )}

            <p className="home-count">
              {isLoading && filteredData.length === 0
                ? '讀取中'
                : `${filteredData.length} 筆`}
            </p>
          </div>
        </div>

        <main>
          {filteredData.length === 0 ? (
            <EmptyState
              isLoading={isLoading}
              query={trimmedQuery}
            />
          ) : (
            <>
              {appearance.view === 'list' ? (
                <div className="home-list">
                  {visibleData.map((item) => (
                    <EntryListItem
                      key={getItemIdentity(item)}
                      item={item}
                      onSelectItem={handleSelectItem}
                    />
                  ))}
                </div>
              ) : selectedCategory === '其他' ? (
                <OtherCategoryView
                  allData={visibleData}
                  onSelectItem={handleSelectItem}
                />
              ) : (
                <div className="home-grid">
                  {visibleData.map((item) => (
                    <div
                      key={getItemIdentity(item)}
                      className="appearance-card-shell"
                      style={{ height: '100%', minWidth: 0 }}
                    >
                      <DataCard
                        item={item}
                        onSelectItem={handleSelectItem}
                      />
                    </div>
                  ))}
                </div>
              )}

              {renderLoadMoreButton()}
            </>
          )}
        </main>
      </div>
    </div>
  );
}