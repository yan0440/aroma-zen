import React from 'react';
import { createPortal } from 'react-dom';
import { OilChartsForPrint } from './OilChemistryCharts';

const TEMPLATES = {
  精油: {
    meta: [
      ['別名', 'alias'],
      ['英文名稱', 'englishName'],
      ['拉丁學名', 'latin'],
      ['科名', 'family'],
      ['植物種類／萃取部位', 'typePart'],
      ['萃取方法', 'method'],
      ['性味', 'nature'],
      ['五行／陰陽屬性', 'property'],
      ['歸經', 'meridian'],
      ['脈輪', 'chakra'],
      ['主治', 'indications'],
      ['類比音符', 'noteAnalogy'],
      ['主宰星球', 'planet'],
      ['重要產地', 'origin'],
    ],
    sections: [
      ['簡介', 'description'],
      ['氣味', 'oilDetails.scent'],
      ['外觀描述', 'oilDetails.appearance'],
      ['應用歷史與相關神話', 'oilDetails.historyMyth'],
      ['化學結構', 'oilDetails.chemistry'],
      ['屬性補充', 'oilDetails.attribute'],
      ['注意事項', 'oilDetails.caution'],
      ['心靈療效', 'oilDetails.mindEffect'],
      ['身體療效', 'oilDetails.bodyEffect'],
      ['皮膚療效', 'oilDetails.skinEffect'],
      ['體質適用', 'oilDetails.constitution'],
      ['西醫角度', 'WesternMedicine'],
      ['中醫角度', 'ChineseMedicine'],
      ['適合調和的精油', 'oilDetails.blendingOils'],
      ['精油配方', 'oilDetails.formulas'],
      ['按摩基底油', 'oilDetails.carrierOils'],
      ['使用方法', 'oilDetails.usage'],
    ],
  },

  穴道: {
    meta: [
      ['國際代碼', 'acuTable.code'],
      ['經絡', 'acuTable.meridian'],
      ['別名', 'acuTable.alias'],
      ['英文名稱', 'englishName'],
    ],
    sections: [
      ['簡介', 'description'],
      ['主治', 'acuDetails.indications'],
      ['類別', 'acuDetails.type'],
      ['釋名', 'acuDetails.nameExpl'],
      ['位置', 'acuDetails.location'],
      ['解剖', 'acuDetails.anatomy'],
      ['操作', 'acuDetails.operation'],
      ['古代功效', 'acuDetails.effectAncient'],
      ['現代功效', 'acuDetails.effectModern'],
      ['配穴', 'acuDetails.matchingPoints'],
    ],
  },

  中藥: {
    meta: [
      ['別名', 'alias'],
      ['英文名稱', 'englishName'],
      ['科屬', 'family'],
      ['性味', 'nature'],
      ['歸經', 'meridian'],
    ],
    sections: [
      ['簡介', 'description'],
      ['品種來源', 'source'],
      ['性狀', 'traits'],
      ['功效', 'effect'],
      ['主治', 'indications'],
      ['用法用量', 'dosage'],
      ['現代藥理', 'pharmacology'],
      ['現代應用', 'contemporary'],
      ['選方', 'medicine'],
      ['文獻別錄', 'literature'],
      ['注意禁忌', 'contraindication'],
      ['炮製儲藏', 'preparation'],
      ['附藥說明', 'directions'],
      ['註', 'note'],
    ],
  },

  方劑: {
    meta: [
      ['別名', 'alias'],
      ['來源', 'source'],
      ['功效', 'effect'],
    ],
    sections: [
      ['簡介', 'description'],
      ['製法用量', 'preparation'],
      ['主治', 'indications'],
      ['文獻別錄', 'literature'],
      ['方義', 'analysis'],
      ['方論', 'discussion'],
      ['辨證要點', 'syndrome'],
      ['加減', 'modifications'],
      ['注意禁忌', 'contraindication'],
      ['現代應用', 'modernApp'],
      ['現代藥理', 'modernPharmacology'],
      ['附方', 'prescription'],
    ],
  },

  書籍: {
    meta: [
      ['作者／編著', 'bookDetails.author'],
      ['英文名稱', 'englishName'],
    ],
    sections: [['簡介', 'description']],
  },

  其他: {
    meta: [
      ['類型', 'type'],
      ['別名', 'alias'],
      ['英文名稱', 'englishName'],
    ],
    sections: [
      ['簡介', 'description'],
      ['詳細介紹', 'knowledgeDetails.introduction'],
    ],
    knowledgePath: 'knowledgeDetails.sections',
    tail: [
      ['補充說明', 'note'],
      ['注意事項', 'caution'],
    ],
  },
};

const TEMPLATE_ALIASES = {
  名詞材料: '其他',
};

const FALLBACK_SKIP = new Set([
  'id',
  'documentId',
  'firestoreId',
  'entryKey',
  'createdAt',
  'updatedAt',
  'name',
  'category',
]);

function getByPath(object, path) {
  return path
    .split('.')
    .reduce(
      (current, key) =>
        current === null || current === undefined
          ? undefined
          : current[key],
      object
    );
}

function getField(item, path) {
  const direct = getByPath(item, path);

  if (direct !== undefined && direct !== null && direct !== '') {
    return direct;
  }

  if (!path.includes('.')) {
    return (
      getByPath(item, `oilDetails.${path}`) ??
      getByPath(item, `oilTable.${path}`)
    );
  }

  return direct;
}

function toText(value) {
  if (value === null || value === undefined) return '';

  if (typeof value === 'string') {
    const text = value.trim();

    if (!text || text.startsWith('data:') || text.length > 8000) {
      return '';
    }

    return text;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => toText(item))
      .filter(Boolean)
      .join('、');
  }

  return '';
}

function longText(value) {
  if (value === null || value === undefined) return '';

  if (typeof value === 'string') {
    const text = value.trim();

    return text.startsWith('data:') ? '' : text;
  }

  if (typeof value === 'number') return String(value);

  if (Array.isArray(value)) {
    return value
      .map((item) => longText(item))
      .filter(Boolean)
      .join('\n');
  }

  return '';
}

function toList(value) {
  if (Array.isArray(value)) {
    return value.filter(
      (entry) => entry && typeof entry === 'object'
    );
  }

  if (value && typeof value === 'object') {
    return Object.values(value).filter(
      (entry) => entry && typeof entry === 'object'
    );
  }

  return [];
}

function flattenKnowledge(
  sections,
  parentNumber = '',
  level = 0,
  parentPath = []
) {
  return toList(sections).flatMap((section, index) => {
    const path = [...parentPath, index];

    const number = parentNumber
      ? `${parentNumber}.${index + 1}`
      : `${index + 1}`;

    let blocks = toList(section.blocks);

    if (!blocks.length) {
      const legacy = longText(section.text);

      blocks = legacy ? [{ type: 'text', text: legacy }] : [];
    }

    const normalizedBlocks = blocks
      .map((block) => {
        if (block.type === 'table') {
          const rows = toList(block.rows)
            .map((row) => ({
              left: longText(row.left),
              right: longText(row.right),
            }))
            .filter((row) => row.left || row.right);

          return rows.length ? { type: 'table', rows } : null;
        }

        const text = longText(
          block.text ?? block.content ?? block.description
        );

        return text
          ? {
              type: block.type === 'subtitle' ? 'subtitle' : 'text',
              text,
            }
          : null;
      })
      .filter(Boolean);

    return [
      {
        key: path.join('-'),
        number,
        level,
        title:
          longText(section.title || section.name) ||
          `第 ${index + 1} 節`,
        blocks: normalizedBlocks,
      },
      ...flattenKnowledge(section.children, number, level + 1, path),
    ];
  });
}

function splitTags(value) {
  if (value === null || value === undefined) return [];

  if (Array.isArray(value)) {
    return value.flatMap((entry) => splitTags(entry));
  }

  if (typeof value === 'string' || typeof value === 'number') {
    return String(value)
      .split(/[、,，;；/／\n]+/)
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

function getTags(item) {
  const sources = [
    item,
    item?.oilDetails,
    item?.oilTable,
    item?.acuTable,
    item?.acuDetails,
    item?.knowledgeDetails,
    item?.bookDetails,
  ];

  const tags = [];

  sources.forEach((source) => {
    if (!source || typeof source !== 'object') return;

    Object.entries(source).forEach(([key, value]) => {
      if (/tag/i.test(key)) {
        tags.push(...splitTags(value));
      }
    });
  });

  return Array.from(
    new Set([item?.category, ...tags].filter(Boolean))
  );
}

function PrintText({ text, className }) {
  const lines = String(text || '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/[ \t\u3000]+/g, ' ').trim())
    .filter(Boolean);

  return (
    <div className={className}>
      {lines.map((line, index) => {
        const match = line.match(
          /^(\d+[.、．)]|[一二三四五六七八九十百]+[、.．]|●|・)\s*(.*)$/
        );

        const rowStyle = {
          marginTop: index === 0 ? 0 : '5pt',
          whiteSpace: 'normal',
        };

        if (match) {
          return (
            <div
              key={index}
              style={{ ...rowStyle, display: 'flex', gap: '6pt' }}
            >
              <span style={{ flexShrink: 0 }}>{match[1]}</span>
              <span style={{ flex: 1 }}>{match[2]}</span>
            </div>
          );
        }

        return (
          <div key={index} style={rowStyle}>
            {line}
          </div>
        );
      })}
    </div>
  );
}

function buildFallback(item) {
  const rows = Object.entries(item)
    .filter(
      ([key]) => !key.startsWith('_') && !FALLBACK_SKIP.has(key)
    )
    .map(([key, value]) => [key, toText(value)])
    .filter(([, text]) => text);

  return { meta: [], sections: [], fallbackRows: rows };
}

export default function PrintTemplate({ item, options }) {
  if (!item || typeof document === 'undefined') return null;

  const tags = getTags(item);

  const englishName =
    toText(getField(item, 'englishName')) ||
    toText(getField(item, 'english'));

  const templateKey = TEMPLATE_ALIASES[item.category] || item.category;
  const template = TEMPLATES[templateKey];

  const bookChapters = Array.isArray(options?.bookChapters)
    ? options.bookChapters
    : null;

  const sectionKeys = Array.isArray(options?.sectionKeys)
    ? new Set(options.sectionKeys)
    : null;

  const config = template
    ? { ...template, fallbackRows: [] }
    : buildFallback(item);

  if (templateKey === '書籍' && bookChapters) {
    config.sections = [];
  }

  const metaRows = config.meta
    .filter(([, path]) => path !== 'englishName')
    .map(([label, path]) => ({
      label,
      text: toText(getField(item, path)),
    }))
    .filter((row) => row.text);

  const readRows = (list = []) =>
    list
      .map(([label, path]) => ({
        label,
        text: longText(getField(item, path)),
      }))
      .filter((row) => row.text);
  const showWarning = templateKey === '中藥' || templateKey === '方劑';
      const now = new Date();
  const printDate = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
  const printTime = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

    const chapterLabel = (chapter) =>
    `${
      chapter.type && chapter.type !== '內文' ? `${chapter.type} ` : ''
    }${chapter.title || ''}`.trim();

  
  const sectionRows = readRows(config.sections);
  const tailRows = readRows(config.tail);

    const isOil = templateKey === '精油';

  const chartProps = isOil
    ? {
        chemistryText: longText(
          getField(item, 'oilDetails.chemistry')
        ),
        chemistryData:
          item.oilDetails?.chemistryData ??
          item.oilTable?.chemistryData ??
          item.chemistryData,
        chemicalTag: getField(item, 'chemicalTag'),
        meridian: toText(getField(item, 'meridian')),
        constitution: `${toText(
          getField(item, 'constitutionTag')
        )} ${toText(getField(item, 'oilDetails.constitution'))}`,
      }
    : null;

  const hasChemistryRow = sectionRows.some(
    (row) => row.label === '化學結構'
  );

  const chartBlock = isOil ? (
    <section
      className="print-section"
      style={{ marginTop: '12pt' }}
    >
      <OilChartsForPrint {...chartProps} />
    </section>
  ) : null;

  let knowledge = config.knowledgePath
    ? flattenKnowledge(getByPath(item, config.knowledgePath))
    : [];

  if (sectionKeys) {
    knowledge = knowledge.filter((section) =>
      sectionKeys.has(section.key)
    );
  }

  return createPortal(
    <div id="print-root">
            <div
        className="print-stamp"
        style={{
          marginBottom: '8pt',
          fontSize: '9pt',
          color: '#666',
          textAlign: 'right',
        }}
      >
                {printDate} {printTime} 印製
      </div>
      <h1 className="print-title">
        {item.name}
        {englishName && (
          <span
            style={{
              marginLeft: '10pt',
              fontFamily: '"Times New Roman", Times, serif',
              fontSize: '1em',
              fontWeight: 400,
              letterSpacing: 'normal',
            }}
          >
            {englishName}
          </span>
        )}
      </h1>

      {tags.length > 0 && (
        <div className="print-tags">
          {tags.map((tag) => (
            <span key={tag} className="print-tag">
              {tag}
            </span>
          ))}
        </div>
      )}

      {metaRows.length > 0 && (
        <table className="print-meta">
          <tbody>
            {metaRows.map((row) => (
                            <tr key={row.label}>
                <th
                  style={{
                    textAlign: 'center',
                    verticalAlign: 'middle',
                  }}
                >
                  {row.label}
                </th>
                <td>{row.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

            {sectionRows.map((row) => (
        <React.Fragment key={row.label}>
          <section
            className="print-section"
            style={{ marginTop: '12pt' }}
          >
            <h2>{row.label}</h2>
            <PrintText text={row.text} />
          </section>

          {isOil && row.label === '化學結構' && chartBlock}
        </React.Fragment>
      ))}

      {isOil && !hasChemistryRow && chartBlock}

                  {templateKey === '書籍' && bookChapters && (
        <>
          {bookChapters.map((chapter) => (
            <section
              key={chapter.id}
              className="print-knowledge"
              style={{
                marginLeft: `${Math.min(chapter.level || 0, 4) * 12}pt`,
              }}
            >
              <h2 className="print-group-title">
                {chapterLabel(chapter) || '內容'}
              </h2>

              {chapter.text && (
                <PrintText
                  className="print-knowledge-text"
                  text={chapter.text}
                />
              )}
            </section>
          ))}
        </>
      )}

            {knowledge.map((section) => (
        <section
          key={section.key}
          className="print-knowledge"
          style={{
            marginLeft: `${Math.min(section.level, 4) * 12}pt`,
          }}
        >
          <h2 className="print-group-title">{section.title}</h2>

          {section.blocks.map((block, index) => {
            if (block.type === 'table') {
              return (
                <table
                  key={`${section.key}-b${index}`}
                  className="print-meta"
                >
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                                            <tr key={rowIndex}>
                        <th
                          style={{
                            textAlign: 'center',
                            verticalAlign: 'middle',
                          }}
                        >
                          {row.left}
                        </th>
                        <td style={{ whiteSpace: 'pre-wrap' }}>
                          {row.right}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              );
            }

            if (block.type === 'subtitle') {
              return (
                <h4
                  key={`${section.key}-b${index}`}
                  className="print-subtitle"
                >
                  {block.text}
                </h4>
              );
            }

            return (
              <PrintText
                key={`${section.key}-b${index}`}
                className="print-knowledge-text"
                text={block.text}
              />
            );
          })}
        </section>
      ))}

      {tailRows.map((row) => (
        <section
          key={row.label}
          className="print-section"
          style={{ marginTop: '12pt' }}
        >
          <h2>{row.label}</h2>
          <PrintText text={row.text} />
        </section>
      ))}

      {config.fallbackRows.map(([label, text]) => (
        <section
          key={label}
          className="print-section"
          style={{ marginTop: '12pt' }}
        >
          <h2>{label}</h2>
          <PrintText text={text} />
        </section>
      ))}
      {showWarning && (
        <section
          className="print-warning"
          style={{
            marginTop: '16pt',
            border: '1px solid #999',
            borderRadius: '4pt',
            padding: '8pt 10pt',
            breakInside: 'avoid',
            pageBreakInside: 'avoid',
          }}
        >
          <strong>⚠️ 重要提醒：</strong>
          本資料庫的內容僅供學術參考，不作商業用途。有病請尋求合法的醫師，非專業人士請勿擅自處方服藥。
        </section>
      )}
                  <footer className="print-footer">本草與芳香數位百科</footer>
    </div>,
    document.body
  );
}