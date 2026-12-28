import React, { useMemo, useRef, useState } from 'react';
import Papa from 'papaparse';
import {
  collection,
  doc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';

const BATCH_SIZE = 200;
const MAIN_CATEGORIES = ['書籍', '精油', '穴道', '中藥', '方劑'];

const f = (header, path) => ({ header, path });

const CONFIG = {
  精油: {
    label: '精油',
    fields: [
      f('名稱', 'name'),
      f('英文名稱', 'englishName'),
      f('簡介', 'description'),
      f('體質標籤', 'constitutionTag'),
      f('化學標籤', 'chemicalTag'),
      f('別名', 'oilDetails.alias'),
      f('植物種類／萃取部位', 'oilDetails.typePart'),
      f('萃取方法', 'oilDetails.method'),
      f('學名', 'oilDetails.latin'),
      f('科名', 'oilDetails.family'),
      f('性味', 'oilDetails.nature'),
      f('五行', 'oilDetails.property'),
      f('歸經', 'oilDetails.meridian'),
      f('脈輪', 'oilDetails.chakra'),
      f('主治', 'oilDetails.indications'),
      f('音符', 'oilDetails.noteAnalogy'),
      f('星球', 'oilDetails.planet'),
      f('產地', 'oilDetails.origin'),
      f('氣味', 'oilDetails.scent'),
      f('外觀', 'oilDetails.appearance'),
      f('歷史神話', 'oilDetails.historyMyth'),
      f('化學結構', 'oilDetails.chemistry'),
      f('屬性補充', 'oilDetails.attribute'),
      f('注意事項', 'oilDetails.caution'),
      f('心靈療效', 'oilDetails.mindEffect'),
      f('身體療效', 'oilDetails.bodyEffect'),
      f('皮膚療效', 'oilDetails.skinEffect'),
      f('體質適用', 'oilDetails.constitution'),
      f('西醫角度', 'oilDetails.WesternMedicine'),
      f('中醫角度', 'oilDetails.ChineseMedicine'),
      f('適合調和的精油', 'oilDetails.blendingOils'),
      f('精油配方', 'oilDetails.formulas'),
      f('按摩基底油', 'oilDetails.carrierOils'),
      f('使用方法', 'oilDetails.usage'),
    ],
  },
  穴道: {
    label: '穴道',
    fields: [
      f('名稱', 'name'),
      f('穴位代碼', 'acuTable.code'),
      f('經絡', 'acuTable.meridian'),
      f('別名', 'acuTable.alias'),
      f('英文名稱', 'englishName'),
      f('簡介', 'description'),
      f('主治', 'acuDetails.indications'),
      f('類型', 'acuDetails.type'),
      f('釋名', 'acuDetails.nameExpl'),
      f('位置', 'acuDetails.location'),
      f('解剖', 'acuDetails.anatomy'),
      f('操作', 'acuDetails.operation'),
      f('古代功效', 'acuDetails.effectAncient'),
      f('現代功效', 'acuDetails.effectModern'),
      f('配穴', 'acuDetails.matchingPoints'),
    ],
  },
  中藥: {
    label: '中藥',
    fields: [
      f('名稱', 'name'),
      f('別名', 'alias'),
      f('英文名稱', 'englishName'),
      f('科名', 'family'),
      f('性味', 'nature'),
      f('歸經', 'meridian'),
      f('簡介', 'description'),
      f('出處', 'source'),
      f('性狀', 'traits'),
      f('功效', 'effect'),
      f('主治', 'indications'),
      f('用量用法', 'dosage'),
      f('藥理', 'pharmacology'),
      f('現代應用', 'contemporary'),
      f('醫藥記載', 'medicine'),
      f('文獻', 'literature'),
      f('禁忌', 'contraindication'),
      f('炮製', 'preparation'),
      f('服法', 'directions'),
      f('備註', 'note'),
    ],
  },
  方劑: {
    label: '方劑',
    fields: [
      f('名稱', 'name'),
      f('別名', 'alias'),
      f('出處', 'source'),
      f('功效', 'effect'),
      f('簡介', 'description'),
      f('組成', 'prescription'),
      f('製法', 'preparation'),
      f('主治', 'indications'),
      f('文獻', 'literature'),
      f('方解', 'analysis'),
      f('討論', 'discussion'),
      f('證候', 'syndrome'),
      f('加減', 'modifications'),
      f('禁忌', 'contraindication'),
      f('現代應用', 'modernApp'),
      f('現代藥理', 'modernPharmacology'),
    ],
  },
  書籍: {
    label: '書籍',
    fields: [
      f('名稱', 'name'),
      f('作者', 'bookDetails.author'),
      f('英文名稱', 'englishName'),
      f('簡介', 'description'),
    ],
  },
  其他: {
    label: '名詞材料',
    fields: [
      f('名稱', 'name'),
      f('類型', 'type'),
      f('別名', 'alias'),
      f('英文名稱', 'englishName'),
      f('簡介', 'description'),
      f('導言', 'knowledgeDetails.introduction'),
      f('備註', 'note'),
      f('注意', 'caution'),
    ],
  },
};

const normalizeName = (value) =>
  String(value || '')
    .trim()
    .normalize('NFKC')
    .replace(/\s+/g, '')
    .toLowerCase();

const isBlank = (value) =>
  Array.isArray(value) ? value.length === 0 : String(value ?? '').trim() === '';

const getPath = (obj, path) =>
  path.split('.').reduce((acc, key) => acc?.[key], obj);

const setPath = (obj, path, value) => {
  const keys = path.split('.');
  let cursor = obj;

  keys.slice(0, -1).forEach((key) => {
    cursor[key] = cursor[key] || {};
    cursor = cursor[key];
  });

  cursor[keys[keys.length - 1]] = value;
};

const readValue = (item, path) => {
  const direct = getPath(item, path);

  if (!isBlank(direct)) return direct;

  const keys = path.split('.');
  const last = keys[keys.length - 1];

  if (keys.length > 1) {
    return item?.[last] ?? item?.[keys[0]]?.[last];
  }

  return direct;
};

const belongsTo = (item, category) =>
  category === '其他'
    ? !MAIN_CATEGORIES.includes(item?.category)
    : item?.category === category;

function downloadCsv(rows, filename) {
  const csv = Papa.unparse(rows);
  const blob = new Blob(['\uFEFF', csv], {
    type: 'text/csv;charset=utf-8',
  });
  const link = document.createElement('a');

  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function ImportEntryCsv({
  existingItems = [],
  onImported,
}) {
  const inputRef = useRef(null);
  const [category, setCategory] = useState('精油');
  const [mode, setMode] = useState('add');
  const [rawRows, setRawRows] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const config = CONFIG[category];

  const existingMap = useMemo(() => {
    const map = new Map();

    existingItems
      .filter((item) => belongsTo(item, category))
      .forEach((item) => map.set(normalizeName(item.name), item));

    return map;
  }, [existingItems, category]);

  const changeCategory = (next) => {
    setCategory(next);
    setRawRows([]);
    setMessage('');
  };

  const handleTemplate = () => {
    const headers = config.fields.map((field) => field.header);
    const sample = config.fields.map((field) =>
      field.path === 'name' ? `範例${config.label}` : ''
    );

    downloadCsv([headers, sample], `${config.label}匯入範本.csv`);
  };

  const handleExport = () => {
    const headers = config.fields.map((field) => field.header);
    const body = [...existingMap.values()].map((item) =>
      config.fields.map((field) => {
        const value = readValue(item, field.path);

        return Array.isArray(value) ? value.join('、') : value ?? '';
      })
    );

    downloadCsv([headers, ...body], `現有${config.label}資料.csv`);
  };

  const handleFile = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.replace(/^\uFEFF/, '').trim(),
      complete: (result) => {
        setRawRows(result.data);
        setMessage('');
      },
      error: (error) => setMessage(`讀取失敗：${error.message}`),
    });

    event.target.value = '';
  };

  const rows = useMemo(() => {
    const seen = new Set();

    return rawRows.map((raw, index) => {
      const line = index + 2;
      const values = {};

      config.fields.forEach((field) => {
        const value = String(raw[field.header] ?? '').trim();

        if (value) values[field.path] = value;
      });

      const name = values.name;
      const key = normalizeName(name);

      if (!name) return { line, name: '', status: '缺少名稱', error: true };

      if (seen.has(key)) {
        return { line, name, status: '檔案內名稱重複', error: true };
      }

      seen.add(key);

      const existing = existingMap.get(key);

      if (mode === 'add') {
        if (existing) {
          return { line, name, status: '資料庫已有同名資料', error: true };
        }

        const entry = { category };

        Object.entries(values).forEach(([path, value]) =>
          setPath(entry, path, value)
        );

        return { line, name, status: '可新增', entry };
      }

      if (!existing) {
        return { line, name, status: '找不到同名資料', error: true };
      }

      const documentId = existing.documentId || existing.firestoreId;

      if (!documentId) {
        return {
          line,
          name,
          status: '內建資料，無法補（需先轉入資料庫）',
          error: true,
        };
      }

      const patch = {};
      const filled = [];

      config.fields.forEach((field) => {
        if (field.path === 'name') return;

        const value = values[field.path];

        if (!value || !isBlank(readValue(existing, field.path))) return;

        patch[field.path] = value;
        filled.push(field.header);
      });

      if (filled.length === 0) {
        return { line, name, status: '沒有需要補的空格', error: true };
      }

      return {
        line,
        name,
        status: `補：${filled.join('、')}`,
        documentId,
        patch,
      };
    });
  }, [rawRows, mode, category, config, existingMap]);

  const validRows = rows.filter((row) => !row.error);

  const handleImport = async () => {
    if (validRows.length === 0 || busy) return;

    setBusy(true);
    setMessage('');

    let done = 0;

    try {
      for (let i = 0; i < validRows.length; i += BATCH_SIZE) {
        const batch = writeBatch(db);

        validRows.slice(i, i + BATCH_SIZE).forEach((row) => {
          if (mode === 'add') {
            batch.set(doc(collection(db, 'entries')), {
              ...row.entry,
              createdAt: serverTimestamp(),
            });
          } else {
            batch.update(doc(db, 'entries', row.documentId), {
              ...row.patch,
              updatedAt: serverTimestamp(),
            });
          }
        });

        await batch.commit();
        done += Math.min(BATCH_SIZE, validRows.length - i);
        setMessage(`已處理 ${done} / ${validRows.length} 筆…`);
      }

      setMessage(`完成，共處理 ${done} 筆，請按 Ctrl+Shift+R 重新整理。`);
      setRawRows([]);
      onImported?.();
    } catch (error) {
      console.error(error);
      setMessage(`中斷，已成功 ${done} 筆。錯誤：${error?.message || error}`);
    } finally {
      setBusy(false);
    }
  };

  const buttonClass = (active) =>
    `admin-button ${active ? 'admin-button-selected' : ''}`;

  return (
    <section style={{ display: 'grid', gap: 12, padding: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {Object.entries(CONFIG).map(([key, value]) => (
          <button
            key={key}
            type="button"
            className={buttonClass(category === key)}
            onClick={() => changeCategory(key)}
          >
            {value.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button
          type="button"
          className={buttonClass(mode === 'add')}
          onClick={() => { setMode('add'); setMessage(''); }}
        >
          新增模式
        </button>

        <button
          type="button"
          className={buttonClass(mode === 'fill')}
          onClick={() => { setMode('fill'); setMessage(''); }}
        >
          補空格模式
        </button>

        <button type="button" className="admin-button" onClick={handleTemplate}>
          下載範本
        </button>

        <button type="button" className="admin-button" onClick={handleExport}>
          匯出現有資料
        </button>

        <button
          type="button"
          className="admin-button"
          onClick={() => inputRef.current?.click()}
        >
          選擇 CSV
        </button>

        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          onChange={handleFile}
          style={{ display: 'none' }}
        />

        <button
          type="button"
          className="admin-button admin-button-primary"
          onClick={handleImport}
          disabled={busy || validRows.length === 0}
        >
          {busy ? '處理中…' : `${mode === 'add' ? '匯入' : '補入'} ${validRows.length} 筆`}
        </button>
      </div>

      {message && <p>{message}</p>}

      {rows.length > 0 && (
        <div style={{ maxHeight: 320, overflow: 'auto' }}>
          <table style={{ width: '100%', fontSize: 14 }}>
            <thead>
              <tr>
                <th align="left">列</th>
                <th align="left">名稱</th>
                <th align="left">狀態</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row) => (
                <tr key={row.line}>
                  <td>{row.line}</td>
                  <td>{row.name || '—'}</td>
                  <td>{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}