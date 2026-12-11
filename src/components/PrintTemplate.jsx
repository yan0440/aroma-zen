import { createPortal } from 'react-dom';

const TEMPLATES = {
  精油: {
    meta: [
      ['別名', 'alias'],
      ['外文名', 'englishName'],
      ['拉丁學名', 'latin'],
      ['科名', 'family'],
      ['植物種類／萃取部位', 'typePart'],
      ['萃取方法', 'method'],
      ['性味', 'nature'],
      ['五行／陰陽屬性', 'property'],
      ['歸經', 'meridian'],
      ['主治', 'indications'],
      ['類比音符', 'noteAnalogy'],
      ['主宰星球', 'planet'],
      ['重要產地', 'origin'],
      ['適用體質標籤', 'constitutionTag'],
      ['化學屬性標籤', 'chemicalTag'],
    ],
    sections: [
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

  其他: {
    meta: [
      ['類型', 'type'],
      ['別名', 'alias'],
      ['英文名稱', 'englishName'],
    ],
    sections: [['詳細介紹', 'knowledgeDetails.introduction']],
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

function buildFallback(item) {
  const rows = Object.entries(item)
    .filter(
      ([key]) => !key.startsWith('_') && !FALLBACK_SKIP.has(key)
    )
    .map(([key, value]) => [key, toText(value)])
    .filter(([, text]) => text);

  return { meta: [], sections: [], fallbackRows: rows };
}

export default function PrintTemplate({ item }) {
  if (!item || typeof document === 'undefined') return null;

  const templateKey = TEMPLATE_ALIASES[item.category] || item.category;
  const template = TEMPLATES[templateKey];

  const config = template
    ? { ...template, fallbackRows: [] }
    : buildFallback(item);

  const metaRows = config.meta
    .map(([label, path]) => ({
      label,
      text: toText(getByPath(item, path)),
    }))
    .filter((row) => row.text);

  const sectionRows = config.sections
    .map(([label, path]) => ({
      label,
      text: toText(getByPath(item, path)),
    }))
    .filter((row) => row.text);

  return createPortal(
    <div id="print-root">
      <h1 className="print-title">{item.name}</h1>

      <p className="print-category">{item.category}</p>

      {metaRows.length > 0 && (
        <table className="print-meta">
          <tbody>
            {metaRows.map((row) => (
              <tr key={row.label}>
                <th>{row.label}</th>
                <td>{row.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {sectionRows.map((row) => (
        <section key={row.label} className="print-section">
          <h2>{row.label}</h2>
          <p>{row.text}</p>
        </section>
      ))}

      {config.fallbackRows.map(([label, text]) => (
        <section key={label} className="print-section">
          <h2>{label}</h2>
          <p>{text}</p>
        </section>
      ))}

      <footer className="print-footer">本草與芳香數位百科</footer>
    </div>,
    document.body
  );
}