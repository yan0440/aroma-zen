import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LIBRARIES } from './registry.js';

const norm = (value) => String(value || '').normalize('NFKC').toLowerCase();

const STYLES = `
  .tl-root {
    --p-bg: #f1eeea;
    --p-surface: #faf8f5;
    --p-soft: #ebe6e0;
    --p-text: #3f4642;
    --p-muted: #7d827c;
    --p-border: #ddd7cf;
    --p-accent: #66786c;
    --p-selected: #e0e5dc;
    --p-selected-text: #4a5a4f;
    --p-serif: 'Noto Serif TC', 'Source Han Serif TC', 'Songti TC', 'PMingLiU', serif;
    position: fixed;
    inset: 0;
    z-index: 200;
    display: flex;
    flex-direction: column;
    background: var(--p-bg);
    color: var(--p-text);
    color-scheme: light;
  }

  :root[data-app-theme='dark'] .tl-root {
    --p-bg: #26292a;
    --p-surface: #2e3233;
    --p-soft: #373c3c;
    --p-text: #e6e2db;
    --p-muted: #a3a8a1;
    --p-border: #454a49;
    --p-accent: #9db0a2;
    --p-selected: #3b4540;
    --p-selected-text: #d3ddd5;
    color-scheme: dark;
  }

  .tl-root *,
  .tl-root *::before,
  .tl-root *::after {
    box-sizing: border-box;
  }

  .tl-root button,
  .tl-root input {
    font: inherit;
  }

  .tl-header {
    flex-shrink: 0;
    border-bottom: 1px solid var(--p-border);
    background: var(--p-surface);
  }

  .tl-header-inner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    max-width: 1040px;
    margin: 0 auto;
    padding: 12px 24px;
  }

  .tl-eyebrow {
    margin: 0;
    color: var(--p-accent);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.24em;
  }

  .tl-header-title {
    margin: 2px 0 0;
    font-family: var(--p-serif);
    font-size: 22px;
    font-weight: 700;
    letter-spacing: 0.1em;
  }

  .tl-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .tl-btn {
    display: inline-flex;
    min-height: 40px;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--p-border);
    border-radius: 999px;
    padding: 6px 18px;
    background: var(--p-surface);
    color: var(--p-text);
    font-size: 14px;
    letter-spacing: 0.06em;
    cursor: pointer;
  }

  .tl-btn:hover:not(:disabled) {
    border-color: var(--p-accent);
    background: var(--p-soft);
  }

  .tl-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .tl-btn.is-on {
    border-color: transparent;
    background: var(--p-accent);
    color: var(--p-bg);
    font-weight: 600;
  }

  .tl-scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }

  .tl-page {
    display: grid;
    gap: 18px;
    width: 100%;
    max-width: 1040px;
    margin: 0 auto;
    padding: 28px 24px 72px;
  }

  .tl-card {
    border: 1px solid var(--p-border);
    border-radius: 28px;
    padding: 28px 32px;
    background: var(--p-surface);
  }

  .tl-lib-row {
    display: flex;
    align-items: center;
    gap: 20px;
    width: 100%;
    border: 1px solid var(--p-border);
    border-radius: 24px;
    padding: 24px 28px;
    background: var(--p-surface);
    color: var(--p-text);
    text-align: left;
    cursor: pointer;
  }

  .tl-lib-row:hover {
    border-color: var(--p-accent);
    background: var(--p-soft);
  }

  .tl-lib-main {
    flex: 1;
    min-width: 0;
  }

  .tl-lib-sub {
    margin: 0;
    color: var(--p-accent);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.24em;
  }

  .tl-lib-title {
    margin: 4px 0 0;
    font-family: var(--p-serif);
    font-size: 26px;
    font-weight: 700;
    letter-spacing: 0.1em;
  }

  .tl-lib-desc {
    margin: 8px 0 0;
    color: var(--p-muted);
    font-size: 15px;
    line-height: 1.8;
  }

  .tl-lib-count {
    flex-shrink: 0;
    color: var(--p-muted);
    font-size: 14px;
    text-align: right;
  }

  .tl-lib-count strong {
    display: block;
    color: var(--p-text);
    font-family: var(--p-serif);
    font-size: 32px;
  }

  .tl-search {
    width: 100%;
    border: 1px solid var(--p-border);
    border-radius: 999px;
    padding: 14px 22px;
    background: var(--p-surface);
    color: var(--p-text);
    font-size: 17px;
    outline: none;
  }

  .tl-search:focus {
    border-color: var(--p-accent);
  }

  .tl-filter {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .tl-filter-label {
    min-width: 72px;
    color: var(--p-muted);
    font-size: 13px;
  }

  .tl-chip {
    border: 1px solid var(--p-border);
    border-radius: 999px;
    padding: 4px 14px;
    background: var(--p-surface);
    color: var(--p-text);
    font-size: 14px;
    cursor: pointer;
  }

  .tl-chip:hover {
    border-color: var(--p-accent);
  }

  .tl-chip.is-on {
    border-color: transparent;
    background: var(--p-accent);
    color: var(--p-bg);
    font-weight: 600;
  }

  .tl-count {
    margin: 0;
    color: var(--p-muted);
    font-size: 14px;
  }

  .tl-rows {
    display: grid;
    gap: 8px;
  }

  .tl-row {
    display: grid;
    grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) auto;
    align-items: center;
    gap: 16px;
    width: 100%;
    border: 1px solid var(--p-border);
    border-radius: 18px;
    padding: 14px 20px;
    background: var(--p-surface);
    color: var(--p-text);
    text-align: left;
    cursor: pointer;
  }

  .tl-row:hover {
    border-color: var(--p-accent);
    background: var(--p-soft);
  }

  .tl-row-name {
    font-family: var(--p-serif);
    font-size: 19px;
    font-weight: 700;
    letter-spacing: 0.06em;
  }

  .tl-row-sub {
    display: block;
    margin-top: 2px;
    color: var(--p-muted);
    font-size: 13px;
  }

  .tl-row-summary {
    color: var(--p-muted);
    font-size: 14px;
    line-height: 1.7;
  }

  .tl-row-meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 6px;
  }

  .tl-badge {
    border-radius: 999px;
    padding: 2px 10px;
    background: var(--p-soft);
    color: var(--p-muted);
    font-size: 12px;
    white-space: nowrap;
  }

  .tl-badge.is-accent {
    background: var(--p-selected);
    color: var(--p-selected-text);
  }

  .tl-empty {
    border-radius: 24px;
    padding: 48px 24px;
    background: var(--p-soft);
    color: var(--p-muted);
    text-align: center;
  }

  .tl-hero {
    padding: 44px 40px 36px;
  }

  .tl-name {
    margin: 0;
    font-family: var(--p-serif);
    font-size: clamp(34px, 6vw, 56px);
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: 0.1em;
  }

  .tl-pinyin {
    margin: 10px 0 0;
    color: var(--p-muted);
    font-size: 16px;
    letter-spacing: 0.08em;
  }

  .tl-english {
    margin: 4px 0 0;
    color: var(--p-muted);
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 20px;
    font-style: italic;
  }

  .tl-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 20px;
  }

  .tl-tag {
    border: 0;
    border-radius: 999px;
    padding: 4px 14px;
    background: var(--p-soft);
    color: var(--p-muted);
    font-size: 14px;
    cursor: pointer;
  }

  .tl-tag:hover {
    outline: 2px solid var(--p-accent);
  }

  .tl-tag.is-accent {
    background: var(--p-selected);
    color: var(--p-selected-text);
  }

  .tl-principle {
    margin-top: 24px;
    border-radius: 18px;
    padding: 16px 20px;
    background: var(--p-selected);
    color: var(--p-selected-text);
  }

  .tl-principle small {
    display: block;
    margin-bottom: 4px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.2em;
  }

  .tl-principle strong {
    font-family: var(--p-serif);
    font-size: 22px;
    letter-spacing: 0.08em;
  }

  .tl-principle em {
    display: block;
    margin-top: 4px;
    font-size: 14px;
    opacity: 0.8;
  }

  .tl-title {
    margin: 0 0 16px;
    font-family: var(--p-serif);
    font-size: 22px;
    font-weight: 700;
    letter-spacing: 0.1em;
  }

  .tl-sub {
    margin: 18px 0 8px;
    color: var(--p-accent);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.18em;
  }

  .tl-sub:first-of-type {
    margin-top: 0;
  }

  .tl-list {
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .tl-symptom {
    display: flex;
    gap: 12px;
    width: 100%;
    border: 0;
    border-radius: 14px;
    padding: 10px 14px;
    background: var(--p-soft);
    color: var(--p-text);
    text-align: left;
    cursor: pointer;
  }

  .tl-symptom:hover {
    outline: 2px solid var(--p-accent);
  }

  .tl-dot {
    flex-shrink: 0;
    width: 9px;
    height: 9px;
    margin-top: 10px;
    border: 2px solid var(--p-accent);
    border-radius: 50%;
  }

  .tl-dot.is-primary {
    background: var(--p-accent);
  }

  .tl-zh {
    font-size: 17px;
    line-height: 1.8;
  }

  .tl-en {
    display: block;
    color: var(--p-muted);
    font-size: 13px;
    font-style: italic;
    line-height: 1.6;
  }

  .tl-two {
    display: grid;
    gap: 18px;
    grid-template-columns: minmax(0, 1fr);
  }

  .tl-text {
    margin: 0;
    font-family: var(--p-serif);
    font-size: 18px;
    line-height: 2;
    letter-spacing: 0.03em;
  }

  .tl-text-en {
    margin: 10px 0 0;
    color: var(--p-muted);
    font-size: 14px;
    line-height: 1.8;
  }

  .tl-verify {
    margin: 0;
    color: var(--p-muted);
    font-size: 13px;
    line-height: 1.9;
  }

  @media (min-width: 720px) {
    .tl-two {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 720px) {
    .tl-header-inner {
      padding: 10px 14px;
    }

    .tl-page {
      padding: 14px 12px 56px;
    }

    .tl-card {
      border-radius: 22px;
      padding: 22px 20px;
    }

    .tl-hero {
      padding: 32px 22px 26px;
    }

    .tl-row {
      grid-template-columns: minmax(0, 1fr);
      gap: 6px;
    }

    .tl-row-meta {
      justify-content: flex-start;
    }

    .tl-lib-row {
      padding: 18px;
    }
  }
`;

export default function TcmLibrary({ onClose }) {
  const scrollRef = useRef(null);
  const [libId, setLibId] = useState(null);
  const [entryId, setEntryId] = useState(null);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('');
  const [tag, setTag] = useState('');
  const [showEn, setShowEn] = useState(true);

  const library = LIBRARIES.find((item) => item.id === libId) || null;
  const entry = library?.entries.find((item) => item.id === entryId) || null;

  const filtered = useMemo(() => {
    if (!library) return [];

    const terms = norm(query).split(/\s+/).filter(Boolean);

    return library.entries.filter(
      (item) =>
        (!group || item.group === group) &&
        (!tag || item.tags.includes(tag)) &&
        terms.every((term) => item.searchText.includes(term))
    );
  }, [library, query, group, tag]);

  const countBy = (getter) => {
    const map = new Map();

    (library?.entries || []).forEach((item) => {
      getter(item).forEach((key) => map.set(key, (map.get(key) || 0) + 1));
    });

    return [...map.entries()];
  };

  const groups = useMemo(() => countBy((item) => [item.group]), [library]);
  const tags = useMemo(() => countBy((item) => item.tags), [library]);

  const index = entry ? filtered.findIndex((item) => item.id === entry.id) : -1;
  const prev = index > 0 ? filtered[index - 1] : null;
  const next = index >= 0 && index < filtered.length - 1 ? filtered[index + 1] : null;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [libId, entryId]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== 'Escape') return;

      if (entryId) setEntryId(null);
      else if (libId) setLibId(null);
      else onClose();
    };

    window.addEventListener('keydown', onKey);

    return () => window.removeEventListener('keydown', onKey);
  }, [entryId, libId, onClose]);

  const openLibrary = (id) => {
    setLibId(id);
    setEntryId(null);
    setQuery('');
    setGroup('');
    setTag('');
  };

  const handleFilter = (kind, value) => {
    setQuery('');
    setGroup(kind === 'group' ? value : '');
    setTag(kind === 'tag' ? value : '');
    setEntryId(null);
  };

  const handleSearch = (text) => {
    setQuery(text);
    setGroup('');
    setTag('');
    setEntryId(null);
  };

  const Detail = library?.Detail;

  let header;

  if (!library) {
    header = (
      <>
        <div>
          <p className="tl-eyebrow">TCM LIBRARY</p>
          <h1 className="tl-header-title">中醫庫</h1>
        </div>
        <div className="tl-actions">
          <button type="button" className="tl-btn" onClick={onClose}>
            返回首頁
          </button>
        </div>
      </>
    );
  } else if (!entry) {
    header = (
      <>
        <div>
          <p className="tl-eyebrow">{library.subtitle}</p>
          <h1 className="tl-header-title">{library.title}</h1>
        </div>
        <div className="tl-actions">
          <button type="button" className="tl-btn" onClick={() => setLibId(null)}>
            返回中醫庫
          </button>
        </div>
      </>
    );
  } else {
    header = (
      <>
        <div>
          <p className="tl-eyebrow">{library.title}</p>
          <h1 className="tl-header-title">{entry.title}</h1>
        </div>
        <div className="tl-actions">
          <button
            type="button"
            className={`tl-btn ${showEn ? 'is-on' : ''}`}
            aria-pressed={showEn}
            onClick={() => setShowEn((value) => !value)}
          >
            英文對照
          </button>
          <button
            type="button"
            className="tl-btn"
            disabled={!prev}
            onClick={() => prev && setEntryId(prev.id)}
          >
            上一個
          </button>
          <button
            type="button"
            className="tl-btn"
            disabled={!next}
            onClick={() => next && setEntryId(next.id)}
          >
            下一個
          </button>
          <button type="button" className="tl-btn" onClick={() => setEntryId(null)}>
            返回列表
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="tl-root">
      <style>{STYLES}</style>

      <header className="tl-header">
        <div className="tl-header-inner">{header}</div>
      </header>

      <main className="tl-scroll" ref={scrollRef}>
        <div className="tl-page">
          {!library &&
            LIBRARIES.map((item) => (
              <button
                key={item.id}
                type="button"
                className="tl-lib-row"
                onClick={() => openLibrary(item.id)}
              >
                <span className="tl-lib-main">
                  <p className="tl-lib-sub">{item.subtitle}</p>
                  <h2 className="tl-lib-title">{item.title}</h2>
                  <p className="tl-lib-desc">{item.description}</p>
                </span>
                <span className="tl-lib-count">
                  <strong>{item.entries.length}</strong>
                  筆
                </span>
              </button>
            ))}

          {library && !entry && (
            <>
              <input
                className="tl-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜尋名稱、症狀、舌脈、病機、治法…（多個關鍵字用空格分開）"
                aria-label={`搜尋${library.title}`}
              />

              <div className="tl-filter">
                <span className="tl-filter-label">{library.groupLabel}</span>
                <button
                  type="button"
                  className={`tl-chip ${!group ? 'is-on' : ''}`}
                  onClick={() => setGroup('')}
                >
                  全部
                </button>
                {groups.map(([name, count]) => (
                  <button
                    key={name}
                    type="button"
                    className={`tl-chip ${group === name ? 'is-on' : ''}`}
                    onClick={() => setGroup(group === name ? '' : name)}
                  >
                    {name} {count}
                  </button>
                ))}
              </div>

              {tags.length > 0 && (
                <div className="tl-filter">
                  <span className="tl-filter-label">{library.tagLabel}</span>
                  <button
                    type="button"
                    className={`tl-chip ${!tag ? 'is-on' : ''}`}
                    onClick={() => setTag('')}
                  >
                    全部
                  </button>
                  {tags.map(([name, count]) => (
                    <button
                      key={name}
                      type="button"
                      className={`tl-chip ${tag === name ? 'is-on' : ''}`}
                      onClick={() => setTag(tag === name ? '' : name)}
                    >
                      {name} {count}
                    </button>
                  ))}
                </div>
              )}

              <p className="tl-count">
                共 {filtered.length} 筆
                {filtered.length !== library.entries.length
                  ? `（全庫 ${library.entries.length} 筆）`
                  : ''}
              </p>

              {filtered.length === 0 ? (
                <div className="tl-empty">沒有符合的資料，換個關鍵字或清除篩選看看。</div>
              ) : (
                <div className="tl-rows">
                  {filtered.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="tl-row"
                      onClick={() => setEntryId(item.id)}
                    >
                      <span>
                        <span className="tl-row-name">{item.title}</span>
                        <span className="tl-row-sub">
                          {item.pinyin}
                          {item.english ? `・${item.english}` : ''}
                        </span>
                      </span>
                      <span className="tl-row-summary">
                        {item.summary ? `治法：${item.summary}` : ''}
                      </span>
                      <span className="tl-row-meta">
                        <span className="tl-badge is-accent">{item.group}</span>
                        {item.tags.map((name) => (
                          <span className="tl-badge" key={name}>
                            {name}
                          </span>
                        ))}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {library && entry && Detail && (
            <Detail
              entry={entry}
              showEn={showEn}
              onFilter={handleFilter}
              onSearch={handleSearch}
            />
          )}
        </div>
      </main>
    </div>
  );
}