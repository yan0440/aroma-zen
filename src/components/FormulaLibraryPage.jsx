import React, { useState } from 'react';
import { ROLE_LABEL, SOURCE_LABEL, herbName } from '../data/formulaData.js';

const STYLES = `
  .frm-detail {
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

  :root[data-app-theme='dark'] .frm-detail {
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

  .frm-detail *,
  .frm-detail *::before,
  .frm-detail *::after {
    box-sizing: border-box;
  }

  .frm-header {
    flex-shrink: 0;
    border-bottom: 1px solid var(--p-border);
    background: var(--p-surface);
  }

  .frm-header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
    padding: 12px 24px;
  }

  .frm-eyebrow {
    margin: 0;
    color: var(--p-accent);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.24em;
  }

  .frm-header-name {
    margin: 2px 0 0;
    font-family: var(--p-serif);
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 0.1em;
  }

  .frm-actions {
    display: flex;
    gap: 8px;
  }

  .frm-btn {
    display: inline-flex;
    min-height: 40px;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--p-border);
    border-radius: 999px;
    padding: 6px 18px;
    background: var(--p-surface);
    color: var(--p-text);
    font: inherit;
    font-size: 14px;
    letter-spacing: 0.06em;
    cursor: pointer;
  }

  .frm-btn:hover {
    border-color: var(--p-accent);
    background: var(--p-soft);
  }

  .frm-btn.is-on {
    border-color: transparent;
    background: var(--p-accent);
    color: var(--p-bg);
    font-weight: 600;
  }

  .frm-scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }

  .frm-page {
    display: grid;
    gap: 18px;
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
    padding: 28px 24px 72px;
  }

  .frm-card {
    border: 1px solid var(--p-border);
    border-radius: 28px;
    padding: 28px 32px;
    background: var(--p-surface);
  }

  .frm-hero {
    padding: 44px 40px 36px;
  }

  .frm-name {
    margin: 0;
    font-family: var(--p-serif);
    font-size: clamp(34px, 6vw, 56px);
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: 0.1em;
  }

  .frm-pinyin {
    margin: 10px 0 0;
    color: var(--p-muted);
    font-size: 16px;
    letter-spacing: 0.08em;
  }

  .frm-english {
    margin: 4px 0 0;
    color: var(--p-muted);
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 20px;
    font-style: italic;
  }

  .frm-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 20px;
  }

  .frm-tag {
    border-radius: 999px;
    padding: 4px 14px;
    background: var(--p-soft);
    color: var(--p-muted);
    font-size: 14px;
  }

  .frm-tag.is-accent {
    background: var(--p-selected);
    color: var(--p-selected-text);
  }

  .frm-principle {
    margin-top: 24px;
    border-radius: 18px;
    padding: 16px 20px;
    background: var(--p-selected);
    color: var(--p-selected-text);
  }

  .frm-principle small {
    display: block;
    margin-bottom: 4px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.2em;
  }

  .frm-principle strong {
    font-family: var(--p-serif);
    font-size: 22px;
    letter-spacing: 0.08em;
  }

  .frm-principle em {
    display: block;
    margin-top: 4px;
    font-size: 14px;
    font-style: italic;
    opacity: 0.8;
  }

  .frm-title {
    margin: 0 0 16px;
    font-family: var(--p-serif);
    font-size: 22px;
    font-weight: 700;
    letter-spacing: 0.1em;
  }

  .frm-text {
    margin: 0;
    font-family: var(--p-serif);
    font-size: 18px;
    line-height: 2;
    letter-spacing: 0.03em;
  }

  .frm-text-en {
    margin: 10px 0 0;
    color: var(--p-muted);
    font-size: 14px;
    line-height: 1.8;
  }

  .frm-herbs {
    display: grid;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .frm-herb {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) auto;
    align-items: start;
    gap: 14px;
    border-radius: 18px;
    padding: 14px 18px;
    background: var(--p-soft);
  }

  .frm-role {
    display: grid;
    width: 44px;
    height: 44px;
    place-items: center;
    border-radius: 50%;
    background: var(--p-accent);
    color: var(--p-bg);
    font-family: var(--p-serif);
    font-size: 20px;
    font-weight: 700;
  }

  .frm-herb-name {
    font-family: var(--p-serif);
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 0.08em;
  }

  .frm-dose {
    align-self: center;
    color: var(--p-accent);
    font-size: 16px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .frm-note {
    margin: 4px 0 0;
    font-size: 16px;
    line-height: 1.8;
  }

  .frm-note-en {
    display: block;
    color: var(--p-muted);
    font-size: 13px;
    font-style: italic;
    line-height: 1.6;
  }

  .frm-mods {
    display: grid;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .frm-mod {
    border-radius: 18px;
    padding: 14px 18px;
    background: var(--p-soft);
  }

  .frm-mod b {
    font-family: var(--p-serif);
    font-size: 17px;
  }

  .frm-mod p {
    margin: 4px 0 8px;
    color: var(--p-muted);
    font-size: 14px;
  }

  .frm-add {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .frm-add span:first-child {
    color: var(--p-accent);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.14em;
  }

  .frm-chip {
    border-radius: 999px;
    padding: 2px 12px;
    background: var(--p-selected);
    color: var(--p-selected-text);
    font-size: 14px;
  }

  .frm-verify {
    color: var(--p-muted);
    font-size: 13px;
    line-height: 1.9;
  }

  @media (max-width: 640px) {
    .frm-header-inner {
      padding: 10px 14px;
    }

    .frm-page {
      padding: 14px 12px 56px;
    }

    .frm-card {
      border-radius: 22px;
      padding: 22px 20px;
    }

    .frm-hero {
      padding: 32px 22px 26px;
    }

    .frm-herb {
      grid-template-columns: 40px minmax(0, 1fr);
    }

    .frm-dose {
      grid-column: 2;
    }
  }
`;

const STATUS_LABEL = { 'editor-reviewed': '編輯審閱' };

function TextCard({ title, zh, en, showEn }) {
  if (!zh && !(showEn && en)) return null;

  return (
    <section className="frm-card">
      <h2 className="frm-title">{title}</h2>
      {zh && <p className="frm-text">{zh}</p>}
      {showEn && en && <p className="frm-text-en">{en}</p>}
    </section>
  );
}

export default function FormulaLibraryPage({ item, onClose, backLabel = '返回' }) {
  const [showEn, setShowEn] = useState(true);

  if (!item) return null;

  const f = item.formula || {};
  const composition = f.composition || [];
  const modifications = f.modifications || [];
  const verification = f.verification || {};
  const source = SOURCE_LABEL[f.source_text_key] || '';

  return (
    <div className="frm-detail">
      <style>{STYLES}</style>

      <header className="frm-header">
        <div className="frm-header-inner">
          <div>
            <p className="frm-eyebrow">{f.category || '方劑'}</p>
            <h1 className="frm-header-name">{item.name}</h1>
          </div>

          <div className="frm-actions">
            <button
              type="button"
              className={`frm-btn ${showEn ? 'is-on' : ''}`}
              onClick={() => setShowEn((value) => !value)}
              aria-pressed={showEn}
            >
              英文對照
            </button>

            <button type="button" className="frm-btn" onClick={onClose}>
              {backLabel}
            </button>
          </div>
        </div>
      </header>

      <main className="frm-scroll">
        <div className="frm-page">
          <section className="frm-card frm-hero">
            <h2 className="frm-name">{item.name}</h2>
            {f.name_pinyin && <p className="frm-pinyin">{f.name_pinyin}</p>}
            {f.name_en && <p className="frm-english">{f.name_en}</p>}

            <div className="frm-tags">
              {f.category && <span className="frm-tag is-accent">{f.category}</span>}
              {f.subcategory && <span className="frm-tag">{f.subcategory}</span>}
              {source && <span className="frm-tag">出自《{source}》</span>}
              {f.source_chapter && <span className="frm-tag">{f.source_chapter}</span>}
            </div>

            {f.treatment_principle?.zh && (
              <div className="frm-principle">
                <small>治法</small>
                <strong>{f.treatment_principle.zh}</strong>
                {showEn && f.treatment_principle.en && (
                  <em>{f.treatment_principle.en}</em>
                )}
              </div>
            )}
          </section>

          <TextCard
            title="方義簡述"
            zh={f.description_zh}
            en={f.description_en}
            showEn={showEn}
          />

          {composition.length > 0 && (
            <section className="frm-card">
              <h2 className="frm-title">組成</h2>

              <ul className="frm-herbs">
                {composition.map((herb, index) => (
                  <li className="frm-herb" key={`${herb.herb_key}-${index}`}>
                    <span className="frm-role" title={herb.role}>
                      {ROLE_LABEL[herb.role] || '·'}
                    </span>

                    <div>
                      <div className="frm-herb-name">{herbName(herb.herb_key)}</div>

                      {herb.explanation_zh && (
                        <p className="frm-note">
                          {herb.explanation_zh}
                          {showEn && herb.explanation_en && (
                            <span className="frm-note-en">{herb.explanation_en}</span>
                          )}
                        </p>
                      )}
                    </div>

                    {herb.dosage && <span className="frm-dose">{herb.dosage}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <TextCard
            title="用法"
            zh={f.preparation_zh}
            en={f.preparation_en}
            showEn={showEn}
          />

          {modifications.length > 0 && (
            <section className="frm-card">
              <h2 className="frm-title">加減化裁</h2>

              <ul className="frm-mods">
                {modifications.map((mod, index) => (
                  <li className="frm-mod" key={`${mod.condition}-${index}`}>
                    <b>{mod.condition}</b>
                    {mod.rationale && <p>{mod.rationale}</p>}

                    {(mod.add || []).length > 0 && (
                      <div className="frm-add">
                        <span>加</span>
                        {mod.add.map((name) => (
                          <span className="frm-chip" key={name}>
                            {name}
                          </span>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(verification.status || verification.reviewer) && (
            <p className="frm-verify">
              審核狀態：{STATUS_LABEL[verification.status] || verification.status}
              {verification.reviewer ? `・${verification.reviewer}` : ''}
              {verification.last_reviewed
                ? `・最後審閱 ${verification.last_reviewed}`
                : ''}
            </p>
          )}
        </div>
      </main>
    </div>
  );
}