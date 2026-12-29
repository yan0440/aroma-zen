import React, { useState } from 'react';

const ORGAN_LABEL = {
  spleen: '脾',
  stomach: '胃',
  liver: '肝',
  kidney: '腎',
  heart: '心',
  lung: '肺',
  gallbladder: '膽',
  bladder: '膀胱',
  largeintestine: '大腸',
  smallintestine: '小腸',
  pericardium: '心包',
};

const STATUS_LABEL = {
  'editor-reviewed': '編輯審閱',
};

const STYLES = `
  .pat-detail {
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

  :root[data-app-theme='dark'] .pat-detail {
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

  .pat-detail *,
  .pat-detail *::before,
  .pat-detail *::after {
    box-sizing: border-box;
  }

  .pat-header {
    flex-shrink: 0;
    border-bottom: 1px solid var(--p-border);
    background: var(--p-surface);
  }

  .pat-header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
    padding: 12px 24px;
  }

  .pat-eyebrow {
    margin: 0;
    color: var(--p-accent);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.24em;
  }

  .pat-header-name {
    margin: 2px 0 0;
    font-family: var(--p-serif);
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 0.1em;
  }

  .pat-btn {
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

  .pat-btn:hover {
    border-color: var(--p-accent);
    background: var(--p-soft);
  }

  .pat-btn.is-on {
    border-color: transparent;
    background: var(--p-accent);
    color: var(--p-bg);
    font-weight: 600;
  }

  .pat-actions {
    display: flex;
    gap: 8px;
  }

  .pat-scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }

  .pat-page {
    display: grid;
    gap: 18px;
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
    padding: 28px 24px 72px;
  }

  .pat-card {
    border: 1px solid var(--p-border);
    border-radius: 28px;
    padding: 28px 32px;
    background: var(--p-surface);
  }

  .pat-hero {
    padding: 44px 40px 36px;
  }

  .pat-name {
    margin: 0;
    font-family: var(--p-serif);
    font-size: clamp(34px, 6vw, 56px);
    font-weight: 700;
    line-height: 1.3;
    letter-spacing: 0.1em;
  }

  .pat-pinyin {
    margin: 10px 0 0;
    color: var(--p-muted);
    font-size: 16px;
    letter-spacing: 0.08em;
  }

  .pat-english {
    margin: 4px 0 0;
    color: var(--p-muted);
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 20px;
    font-style: italic;
  }

  .pat-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 20px;
  }

  .pat-tag {
    border-radius: 999px;
    padding: 4px 14px;
    background: var(--p-soft);
    color: var(--p-muted);
    font-size: 14px;
  }

  .pat-tag.is-accent {
    background: var(--p-selected);
    color: var(--p-selected-text);
  }

  .pat-principle {
    margin-top: 24px;
    border-radius: 18px;
    padding: 16px 20px;
    background: var(--p-selected);
    color: var(--p-selected-text);
  }

  .pat-principle small {
    display: block;
    margin-bottom: 4px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.2em;
  }

  .pat-principle strong {
    font-family: var(--p-serif);
    font-size: 22px;
    letter-spacing: 0.08em;
  }

  .pat-principle em {
    display: block;
    margin-top: 4px;
    font-size: 14px;
    font-style: italic;
    opacity: 0.8;
  }

  .pat-title {
    margin: 0 0 16px;
    font-family: var(--p-serif);
    font-size: 22px;
    font-weight: 700;
    letter-spacing: 0.1em;
  }

  .pat-sub {
    margin: 18px 0 8px;
    color: var(--p-accent);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.18em;
  }

  .pat-sub:first-of-type {
    margin-top: 0;
  }

  .pat-list {
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .pat-item {
    display: flex;
    gap: 12px;
    border-radius: 14px;
    padding: 10px 14px;
    background: var(--p-soft);
  }

  .pat-dot {
    flex-shrink: 0;
    width: 9px;
    height: 9px;
    margin-top: 10px;
    border: 2px solid var(--p-accent);
    border-radius: 50%;
  }

  .pat-dot.is-primary {
    background: var(--p-accent);
  }

  .pat-zh {
    font-size: 17px;
    line-height: 1.8;
  }

  .pat-en {
    display: block;
    color: var(--p-muted);
    font-size: 13px;
    font-style: italic;
    line-height: 1.6;
  }

  .pat-two {
    display: grid;
    gap: 18px;
    grid-template-columns: minmax(0, 1fr);
  }

  .pat-text {
    margin: 0;
    font-family: var(--p-serif);
    font-size: 18px;
    line-height: 2;
    letter-spacing: 0.03em;
  }

  .pat-text-en {
    margin: 10px 0 0;
    color: var(--p-muted);
    font-size: 14px;
    line-height: 1.8;
  }

  .pat-verify {
    color: var(--p-muted);
    font-size: 13px;
    line-height: 1.9;
  }

  @media (min-width: 720px) {
    .pat-two {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 640px) {
    .pat-header-inner {
      padding: 10px 14px;
    }

    .pat-page {
      padding: 14px 12px 56px;
    }

    .pat-card {
      border-radius: 22px;
      padding: 22px 20px;
    }

    .pat-hero {
      padding: 32px 22px 26px;
    }
  }
`;

function Bi({ zh, en, showEn }) {
  if (!zh && !en) return null;

  return (
    <>
      <span className="pat-zh">{zh}</span>
      {showEn && en && <span className="pat-en">{en}</span>}
    </>
  );
}

function SymptomList({ title, items, showEn }) {
  if (!items || items.length === 0) return null;

  return (
    <>
      <h3 className="pat-sub">{title}</h3>
      <ul className="pat-list">
        {items.map((symptom, index) => (
          <li className="pat-item" key={`${symptom.zh}-${index}`}>
            <span
              className={`pat-dot ${symptom.is_primary ? 'is-primary' : ''}`}
              aria-hidden="true"
            />
            <span>
              <Bi zh={symptom.zh} en={symptom.en} showEn={showEn} />
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function TextCard({ title, zh, en, showEn }) {
  if (!zh && !(showEn && en)) return null;

  return (
    <section className="pat-card">
      <h2 className="pat-title">{title}</h2>
      {zh && <p className="pat-text">{zh}</p>}
      {showEn && en && <p className="pat-text-en">{en}</p>}
    </section>
  );
}

export default function PatternDetailPage({ item, onClose, backLabel = '返回' }) {
  const [showEn, setShowEn] = useState(true);

  if (!item) return null;

  const p = item.pattern || {};
  const organs = (p.organ_systems || []).map((key) => ORGAN_LABEL[key] || key);
  const verification = p.verification || {};
  const hasTonguePulse = p.tongue || p.pulse;

  return (
    <div className="pat-detail">
      <style>{STYLES}</style>

      <header className="pat-header">
        <div className="pat-header-inner">
          <div>
            <p className="pat-eyebrow">{p.category || '證型'}</p>
            <h1 className="pat-header-name">{item.name}</h1>
          </div>

          <div className="pat-actions">
            <button
              type="button"
              className={`pat-btn ${showEn ? 'is-on' : ''}`}
              onClick={() => setShowEn((value) => !value)}
              aria-pressed={showEn}
            >
              英文對照
            </button>

            <button type="button" className="pat-btn" onClick={onClose}>
              {backLabel}
            </button>
          </div>
        </div>
      </header>

      <main className="pat-scroll">
        <div className="pat-page">
          <section className="pat-card pat-hero">
            <h2 className="pat-name">{item.name}</h2>
            {p.name_pinyin && <p className="pat-pinyin">{p.name_pinyin}</p>}
            {p.name_en && <p className="pat-english">{p.name_en}</p>}

            <div className="pat-tags">
              {p.category && <span className="pat-tag is-accent">{p.category}</span>}
              {organs.map((organ) => (
                <span className="pat-tag" key={organ}>
                  {organ}
                </span>
              ))}
            </div>

            {p.treatment_principle?.zh && (
              <div className="pat-principle">
                <small>治法</small>
                <strong>{p.treatment_principle.zh}</strong>
                {showEn && p.treatment_principle.en && (
                  <em>{p.treatment_principle.en}</em>
                )}
              </div>
            )}
          </section>

          <TextCard
            title="證型說明"
            zh={p.description_zh}
            en={p.description_en}
            showEn={showEn}
          />

          <section className="pat-card">
            <h2 className="pat-title">辨證要點</h2>
            <SymptomList title="主症" items={p.cardinal_symptoms} showEn={showEn} />
            <SymptomList title="次症" items={p.secondary_symptoms} showEn={showEn} />
          </section>

          {hasTonguePulse && (
            <div className="pat-two">
              {p.tongue && (
                <section className="pat-card">
                  <h2 className="pat-title">舌象</h2>
                  <Bi zh={p.tongue.zh} en={p.tongue.en} showEn={showEn} />
                </section>
              )}

              {p.pulse && (
                <section className="pat-card">
                  <h2 className="pat-title">脈象</h2>
                  <Bi zh={p.pulse.zh} en={p.pulse.en} showEn={showEn} />
                </section>
              )}
            </div>
          )}

          <div className="pat-two">
            <TextCard
              title="病因"
              zh={p.etiology_zh}
              en={p.etiology_en}
              showEn={showEn}
            />
            <TextCard
              title="病機"
              zh={p.pathomechanism_zh}
              en={p.pathomechanism_en}
              showEn={showEn}
            />
          </div>

          {(verification.status || verification.reviewer) && (
            <p className="pat-verify">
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