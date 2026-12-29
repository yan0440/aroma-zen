import React from 'react';

const norm = (value) =>
  String(value || '').normalize('NFKC').toLowerCase();

export const ROLE_LABEL = { jun: '君', chen: '臣', zuo: '佐', shi: '使' };

export const SOURCE_LABEL = {
  tai_ping_hui_min_he_ji_ju_fang: '太平惠民和劑局方',
};

export const HERB_NAME = {
  ren_shen: '人參',
  bai_zhu: '白朮',
  fu_ling: '茯苓',
  gan_cao: '甘草',
};

const herbName = (key) =>
  HERB_NAME[key] ||
  String(key || '')
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const collect = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(collect).join(' ');
  if (typeof value === 'object') return Object.values(value).map(collect).join(' ');
  return '';
};

const FL_STYLES = `
  .fl-herbs {
    display: grid;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .fl-herb {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) auto;
    align-items: start;
    gap: 14px;
    width: 100%;
    border: 0;
    border-radius: 18px;
    padding: 14px 18px;
    background: var(--p-soft);
    color: var(--p-text);
    text-align: left;
    cursor: pointer;
  }

  .fl-herb:hover {
    outline: 2px solid var(--p-accent);
  }

  .fl-role {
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

  .fl-herb-name {
    font-family: var(--p-serif);
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 0.08em;
  }

  .fl-dose {
    align-self: center;
    color: var(--p-accent);
    font-size: 16px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .fl-note {
    display: block;
    margin: 4px 0 0;
    font-size: 16px;
    line-height: 1.8;
  }

  .fl-mods {
    display: grid;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .fl-mod {
    border-radius: 18px;
    padding: 14px 18px;
    background: var(--p-soft);
  }

  .fl-mod b {
    font-family: var(--p-serif);
    font-size: 17px;
  }

  .fl-mod p {
    margin: 4px 0 8px;
    color: var(--p-muted);
    font-size: 14px;
  }

  .fl-add {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  .fl-add > span {
    color: var(--p-accent);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.14em;
  }

  @media (max-width: 720px) {
    .fl-herb {
      grid-template-columns: 40px minmax(0, 1fr);
    }

    .fl-dose {
      grid-column: 2;
    }
  }
`;

const STATUS_LABEL = { 'editor-reviewed': '編輯審閱' };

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

function FormulaDetail({ entry, showEn, onFilter, onSearch }) {
  const f = entry.formula || {};
  const composition = f.composition || [];
  const modifications = f.modifications || [];
  const verification = f.verification || {};
  const source = SOURCE_LABEL[f.source_text_key] || '';

  return (
    <>
      <style>{FL_STYLES}</style>

      <section className="tl-card tl-hero">
        <h2 className="tl-name">{f.name_zh}</h2>
        {f.name_pinyin && <p className="tl-pinyin">{f.name_pinyin}</p>}
        {f.name_en && <p className="tl-english">{f.name_en}</p>}

        <div className="tl-tags">
          {f.category && (
            <button
              type="button"
              className="tl-tag is-accent"
              onClick={() => onFilter('group', f.category)}
            >
              {f.category}
            </button>
          )}

          {f.subcategory && (
            <button
              type="button"
              className="tl-tag"
              onClick={() => onFilter('tag', f.subcategory)}
            >
              {f.subcategory}
            </button>
          )}

          {source && <span className="tl-badge">出自《{source}》</span>}
          {f.source_chapter && <span className="tl-badge">{f.source_chapter}</span>}
        </div>

        {f.treatment_principle?.zh && (
          <div className="tl-principle">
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
        <section className="tl-card">
          <h2 className="tl-title">組成</h2>

          <ul className="fl-herbs">
            {composition.map((herb, index) => (
              <li key={`${herb.herb_key}-${index}`}>
                <button
                  type="button"
                  className="fl-herb"
                  onClick={() => onSearch(herbName(herb.herb_key))}
                  title="搜尋含此藥的方劑"
                >
                  <span className="fl-role">{ROLE_LABEL[herb.role] || '·'}</span>

                  <span>
                    <span className="fl-herb-name">{herbName(herb.herb_key)}</span>

                    {herb.explanation_zh && (
                      <span className="fl-note tl-zh">
                        {herb.explanation_zh}
                        {showEn && herb.explanation_en && (
                          <span className="tl-en">{herb.explanation_en}</span>
                        )}
                      </span>
                    )}
                  </span>

                  {herb.dosage && <span className="fl-dose">{herb.dosage}</span>}
                </button>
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
        <section className="tl-card">
          <h2 className="tl-title">加減化裁</h2>

          <ul className="fl-mods">
            {modifications.map((mod, index) => (
              <li className="fl-mod" key={`${mod.condition}-${index}`}>
                <b>{mod.condition}</b>
                {mod.rationale && <p>{mod.rationale}</p>}

                {(mod.add || []).length > 0 && (
                  <div className="fl-add">
                    <span>加</span>
                    {mod.add.map((name) => (
                      <button
                        type="button"
                        className="tl-chip"
                        key={name}
                        onClick={() => onSearch(name)}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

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

export function buildFormulaLibrary(formulas) {
  const entries = (Array.isArray(formulas) ? formulas : [])
    .filter((f) => f && f.key)
    .map((f) => {
      const herbs = (f.composition || []).map((h) => herbName(h.herb_key));

      return {
        id: `formula-${f.key}`,
        title: f.name_zh || f.name_en || f.key,
        pinyin: f.name_pinyin || '',
        english: f.name_en || '',
        summary: f.treatment_principle?.zh || '',
        group: f.category || '未分類',
        tags: f.subcategory ? [f.subcategory] : [],
        searchText: norm(`${collect(f)} ${herbs.join(' ')}`),
        formula: f,
      };
    });

  return {
    id: 'formulas',
    title: '方劑庫',
    subtitle: 'FORMULA LIBRARY',
    description: '依方劑分類與細分類整理的方劑百科，含組成、君臣佐使、用法與加減化裁。',
    groupLabel: '方劑分類',
    tagLabel: '細分類',
    entries,
    Detail: FormulaDetail,
  };
}