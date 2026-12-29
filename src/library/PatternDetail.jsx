import React from 'react';

const STATUS_LABEL = { 'editor-reviewed': '編輯審閱' };

function Bi({ zh, en, showEn }) {
  if (!zh && !en) return null;

  return (
    <>
      <span className="tl-zh">{zh}</span>
      {showEn && en && <span className="tl-en">{en}</span>}
    </>
  );
}

function SymptomList({ title, items, showEn, onSearch }) {
  if (!items || items.length === 0) return null;

  return (
    <>
      <h3 className="tl-sub">{title}</h3>
      <ul className="tl-list">
        {items.map((symptom, index) => (
          <li key={`${symptom.zh}-${index}`}>
            <button
              type="button"
              className="tl-symptom"
              onClick={() => onSearch(symptom.zh)}
              title="搜尋同樣症狀的證型"
            >
              <span
                className={`tl-dot ${symptom.is_primary ? 'is-primary' : ''}`}
                aria-hidden="true"
              />
              <span>
                <Bi zh={symptom.zh} en={symptom.en} showEn={showEn} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function TextCard({ title, zh, en, showEn }) {
  if (!zh && !(showEn && en)) return null;

  return (
    <section className="tl-card">
      <h2 className="tl-title">{title}</h2>
      {zh && <p className="tl-text">{zh}</p>}
      {showEn && en && <p className="tl-text-en">{en}</p>}
    </section>
  );
}

export default function PatternDetail({ entry, showEn, onFilter, onSearch }) {
  const p = entry.raw;
  const verification = p.verification || {};

  return (
    <>
      <section className="tl-card tl-hero">
        <h2 className="tl-name">{entry.title}</h2>
        {entry.pinyin && <p className="tl-pinyin">{entry.pinyin}</p>}
        {entry.english && <p className="tl-english">{entry.english}</p>}

        <div className="tl-tags">
          <button
            type="button"
            className="tl-tag is-accent"
            onClick={() => onFilter('group', entry.group)}
          >
            {entry.group}
          </button>

          {entry.tags.map((tag) => (
            <button
              type="button"
              className="tl-tag"
              key={tag}
              onClick={() => onFilter('tag', tag)}
            >
              {tag}
            </button>
          ))}
        </div>

        {p.treatment_principle?.zh && (
          <div className="tl-principle">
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

      <section className="tl-card">
        <h2 className="tl-title">辨證要點</h2>
        <SymptomList
          title="主症"
          items={p.cardinal_symptoms}
          showEn={showEn}
          onSearch={onSearch}
        />
        <SymptomList
          title="次症"
          items={p.secondary_symptoms}
          showEn={showEn}
          onSearch={onSearch}
        />
      </section>

      {(p.tongue || p.pulse) && (
        <div className="tl-two">
          {p.tongue && (
            <section className="tl-card">
              <h2 className="tl-title">舌象</h2>
              <Bi zh={p.tongue.zh} en={p.tongue.en} showEn={showEn} />
            </section>
          )}

          {p.pulse && (
            <section className="tl-card">
              <h2 className="tl-title">脈象</h2>
              <Bi zh={p.pulse.zh} en={p.pulse.en} showEn={showEn} />
            </section>
          )}
        </div>
      )}

      <div className="tl-two">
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
        <p className="tl-verify">
          審核狀態：{STATUS_LABEL[verification.status] || verification.status}
          {verification.reviewer ? `・${verification.reviewer}` : ''}
          {verification.last_reviewed
            ? `・最後審閱 ${verification.last_reviewed}`
            : ''}
        </p>
      )}
    </>
  );
}