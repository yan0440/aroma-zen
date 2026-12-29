import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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
      f('別名', 'alias'),
      f('植物種類／萃取部位', 'typePart'),
      f('萃取方法', 'method'),
      f('學名', 'latin'),
      f('科名', 'family'),
      f('性味', 'nature'),
      f('五行', 'property'),
      f('歸經', 'meridian'),
      f('脈輪', 'chakra'),
      f('主治', 'indications'),
      f('音符', 'noteAnalogy'),
      f('星球', 'planet'),
      f('產地', 'origin'),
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
      f('西醫角度', 'WesternMedicine'),
      f('中醫角度', 'ChineseMedicine'),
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
      f('標籤', 'tag'),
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
      f('標籤', 'tag'),
    ],
  },
  書籍: {
    label: '書籍',
    fields: [
      f('名稱', 'name'),
      f('作者', 'bookDetails.author'),
      f('英文名稱', 'englishName'),
      f('簡介', 'description'),
      f('標籤', 'tag'),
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
      f('標籤', 'tag'),
    ],
  },
};

const MODE_LABEL = {
  add: '新增模式',
  fill: '補空格模式',
  overwrite: '覆蓋模式',
};

const MODE_VERB = { add: '匯入', fill: '補入', overwrite: '覆蓋' };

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

  return (
    item?.oilDetails?.[last] ??
    item?.acuDetails?.[last] ??
    item?.acuTable?.[last] ??
    direct
  );
};

const getExact = (item, path) => getPath(item, path);

const toText = (value) =>
  Array.isArray(value) ? value.join('、') : String(value ?? '').trim();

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

const STYLES = `
  .csvi-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: grid;
    place-items: center;
    padding: 16px;
    background: rgb(30 36 33 / 55%);
  }

  .csvi-overlay.csvi-confirm-layer {
    z-index: 1100;
    background: rgb(20 24 22 / 45%);
  }

  .csvi-panel {
    display: flex;
    flex-direction: column;
    width: min(920px, 100%);
    max-height: calc(100dvh - 32px);
    border: 1px solid var(--admin-border, #ddd7cf);
    border-radius: 24px;
    background: var(--admin-surface, #faf8f5);
    color: var(--admin-text, #3f4642);
    box-shadow: 0 24px 80px rgb(0 0 0 / 30%);
    overflow: hidden;
  }

  .csvi-confirm {
    width: min(460px, 100%);
    border: 1px solid var(--admin-border, #ddd7cf);
    border-radius: 22px;
    padding: 24px;
    background: var(--admin-surface, #faf8f5);
    color: var(--admin-text, #3f4642);
    box-shadow: 0 24px 80px rgb(0 0 0 / 35%);
  }

  .csvi-head,
  .csvi-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 16px 22px;
  }

  .csvi-head {
    border-bottom: 1px solid var(--admin-border, #ddd7cf);
  }

  .csvi-foot {
    border-top: 1px solid var(--admin-border, #ddd7cf);
    flex-wrap: wrap;
  }

  .csvi-title {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
    letter-spacing: 0.06em;
  }

  .csvi-body {
    display: grid;
    gap: 14px;
    padding: 18px 22px;
    overflow-y: auto;
  }

  .csvi-box {
    border: 1px solid var(--admin-border, #ddd7cf);
    border-radius: 18px;
    padding: 14px 16px;
    background: var(--admin-input, #f4f1ed);
  }

  .csvi-box-title {
    margin: 0 0 10px;
    color: var(--admin-muted, #7d827c);
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.18em;
  }

  .csvi-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
  }

  .csvi-row:last-child {
    margin-bottom: 0;
  }

  .csvi-label {
    min-width: 52px;
    color: var(--admin-muted, #7d827c);
    font-size: 13px;
  }

  .csvi-warn {
    margin: 0 0 10px;
    border-radius: 12px;
    padding: 10px 14px;
    background: var(--admin-danger-bg, #f1e6df);
    color: var(--admin-danger-text, #9a5f58);
    font-size: 13px;
    line-height: 1.8;
  }

  .csvi-textarea {
    box-sizing: border-box;
    width: 100%;
    min-height: 96px;
    resize: vertical;
    border: 1px solid var(--admin-border, #ddd7cf);
    border-radius: 12px;
    padding: 10px 12px;
    background: var(--admin-surface, #faf8f5);
    color: var(--admin-text, #3f4642);
    font: 13px/1.6 ui-monospace, Consolas, monospace;
  }

  .csvi-stats {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 10px;
  }

  .csvi-stat {
    border-radius: 999px;
    padding: 4px 12px;
    background: var(--admin-soft, #ebe6e0);
    font-size: 13px;
  }

  .csvi-stat.ok {
    background: var(--admin-selected, #e0e5dc);
    color: var(--admin-selected-text, #4a5a4f);
  }

  .csvi-stat.skip {
    background: var(--admin-danger-bg, #f1e6df);
    color: var(--admin-danger-text, #9a5f58);
  }

  .csvi-table-wrap {
    max-height: 260px;
    overflow: auto;
    border-radius: 12px;
  }

  .csvi-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
  }

  .csvi-table th,
  .csvi-table td {
    padding: 6px 10px;
    border-bottom: 1px solid var(--admin-border, #ddd7cf);
    text-align: left;
    vertical-align: top;
  }

  .csvi-table th {
    position: sticky;
    top: 0;
    background: var(--admin-input, #f4f1ed);
  }

  .csvi-status-ok {
    color: var(--admin-accent, #66786c);
  }

  .csvi-status-skip {
    color: var(--admin-danger-text, #9a5f58);
  }

  .csvi-result {
    margin: 0;
    font-size: 14px;
    line-height: 1.8;
    white-space: pre-wrap;
  }

  .csvi-confirm h3 {
    margin: 0 0 10px;
    font-size: 18px;
  }

  .csvi-confirm p {
    margin: 0 0 18px;
    font-size: 15px;
    line-height: 1.8;
  }

  .csvi-actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
`;

export default function ImportEntryCsv({
  existingItems = [],
  onImported,
}) {
  const inputRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [portalTarget, setPortalTarget] = useState(null);
  const [category, setCategory] = useState('精油');
  const [mode, setMode] = useState('add');
  const [rawRows, setRawRows] = useState([]);
  const [pasteText, setPasteText] = useState('');
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);

  const config = CONFIG[category];
  const verb = MODE_VERB[mode];

  useEffect(() => {
    if (open) {
      setPortalTarget(
        document.querySelector('.admin-page') || document.body
      );
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const onKey = (event) => {
      if (event.key !== 'Escape' || busy) return;

      if (confirmOpen) setConfirmOpen(false);
      else setOpen(false);
    };

    window.addEventListener('keydown', onKey);

    return () => window.removeEventListener('keydown', onKey);
  }, [open, confirmOpen, busy]);

  const existingMap = useMemo(() => {
    const map = new Map();

    existingItems
      .filter((item) => belongsTo(item, category))
      .forEach((item) => map.set(normalizeName(item.name), item));

    return map;
  }, [existingItems, category]);

  const resetInput = () => {
    setRawRows([]);
    setPasteText('');
    setFileName('');
    setResult('');
  };

  const changeCategory = (next) => {
    if (busy) return;

    setCategory(next);
    resetInput();
  };

  const changeMode = (next) => {
    if (busy) return;

    setMode(next);
    setResult('');
  };

  const parseText = (text) => {
    const parsed = Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.replace(/^\uFEFF/, '').trim(),
    });

    setRawRows(parsed.data);
    setResult(
      parsed.data.length === 0 ? '沒有讀到任何資料列，請確認第一列是欄位名稱。' : ''
    );
  };

  const handleFile = async (event) => {
    const file = event.target.files?.[0];

    event.target.value = '';

    if (!file) return;

    try {
      const text = await file.text();

      setFileName(file.name);
      setPasteText('');
      parseText(text);
    } catch (error) {
      setResult(`讀取失敗：${error?.message || error}`);
    }
  };

  const handleParsePaste = () => {
    if (!pasteText.trim()) {
      setResult('請先貼上 CSV 內容。');
      return;
    }

    setFileName('貼上的內容');
    parseText(pasteText);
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
      config.fields.map((field) => toText(readValue(item, field.path)))
    );

    downloadCsv([headers, ...body], `現有${config.label}資料.csv`);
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
          status: '內建資料，無法修改（需先轉入資料庫）',
          error: true,
        };
      }

      const patch = {};
      const changed = [];

      config.fields.forEach((field) => {
        if (field.path === 'name') return;

        const value = values[field.path];

        if (!value) return;

        if (mode === 'fill') {
          if (!isBlank(getExact(existing, field.path))) return;
        } else {
          const current = toText(readValue(existing, field.path));

          if (current === value) return;
        }

        patch[field.path] = value;
        changed.push(field.header);
      });

      if (changed.length === 0) {
        return {
          line,
          name,
          status: mode === 'fill' ? '沒有需要補的空格' : '內容相同，無需覆蓋',
          error: true,
        };
      }

      return {
        line,
        name,
        status: `${mode === 'fill' ? '補' : '覆蓋'}：${changed.join('、')}`,
        documentId,
        patch,
      };
    });
  }, [rawRows, mode, category, config, existingMap]);

  const validRows = rows.filter((row) => !row.error);
  const skippedCount = rows.length - validRows.length;

  const downloadBackup = () => {
    const headers = config.fields.map((field) => field.header);
    const body = validRows
      .map((row) => existingMap.get(normalizeName(row.name)))
      .filter(Boolean)
      .map((item) =>
        config.fields.map((field) => toText(readValue(item, field.path)))
      );

    downloadCsv(
      [headers, ...body],
      `覆蓋前備份_${config.label}_${Date.now()}.csv`
    );
  };

  const runImport = async () => {
    setConfirmOpen(false);

    if (validRows.length === 0 || busy) return;

    setBusy(true);
    setResult('開始處理…');

    let done = 0;

    try {
      if (mode === 'overwrite') downloadBackup();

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
        setResult(`處理中：${done} / ${validRows.length} 筆…`);
      }

      setRawRows([]);
      setPasteText('');
      setFileName('');
      setResult(
        `完成：${config.label}${verb} ${done} 筆，略過 ${skippedCount} 筆。` +
          (mode === 'overwrite' ? '\n覆蓋前的備份 CSV 已自動下載。' : '')
      );

      if (onImported) {
        onImported();
      } else {
        window.setTimeout(() => window.location.reload(), 1200);
      }
    } catch (error) {
      console.error(error);
      setResult(`中斷：已成功 ${done} 筆。\n錯誤：${error?.message || error}`);
    } finally {
      setBusy(false);
    }
  };

  const closePanel = () => {
    if (busy) return;

    setOpen(false);
    setConfirmOpen(false);
  };

  const chip = (active) =>
    `admin-button ${active ? 'admin-button-selected' : ''}`;

  const modal = (
    <>
      <div className="csvi-overlay" role="presentation">
        <div
          className="csvi-panel"
          role="dialog"
          aria-modal="true"
          aria-label="CSV 批次匯入"
        >
          <div className="csvi-head">
            <h2 className="csvi-title">CSV 批次匯入</h2>

            <button
              type="button"
              className="admin-button"
              onClick={closePanel}
              disabled={busy}
            >
              關閉
            </button>
          </div>

          <div className="csvi-body">
            <section className="csvi-box">
              <h3 className="csvi-box-title">輸入</h3>

              <div className="csvi-row">
                <span className="csvi-label">分類</span>

                {Object.entries(CONFIG).map(([key, value]) => (
                  <button
                    key={key}
                    type="button"
                    className={chip(category === key)}
                    onClick={() => changeCategory(key)}
                  >
                    {value.label}
                  </button>
                ))}
              </div>

              <div className="csvi-row">
                <span className="csvi-label">模式</span>

                {Object.entries(MODE_LABEL).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={chip(mode === key)}
                    onClick={() => changeMode(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {mode === 'overwrite' && (
                <p className="csvi-warn">
                  覆蓋模式會用 CSV 內有填的格子取代資料庫的舊內容；CSV 留空的格子不會動。
                  不想覆蓋的欄位，請直接把那一欄從 CSV 刪掉。寫入前會自動下載一份備份 CSV。
                </p>
              )}

              <div className="csvi-row">
                <span className="csvi-label">檔案</span>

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
                  disabled={busy}
                >
                  選擇 CSV 檔
                </button>

                <input
                  ref={inputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFile}
                  style={{ display: 'none' }}
                />

                {fileName && <span className="csvi-label">已讀取：{fileName}</span>}
              </div>

              <textarea
                className="csvi-textarea"
                value={pasteText}
                onChange={(event) => setPasteText(event.target.value)}
                placeholder="也可以直接貼上 CSV 內容（第一列為欄位名稱），再按「解析貼上內容」"
                disabled={busy}
              />

              <div className="csvi-row" style={{ marginTop: 10 }}>
                <button
                  type="button"
                  className="admin-button"
                  onClick={handleParsePaste}
                  disabled={busy}
                >
                  解析貼上內容
                </button>

                <button
                  type="button"
                  className="admin-button"
                  onClick={resetInput}
                  disabled={busy}
                >
                  清除
                </button>
              </div>
            </section>

            <section className="csvi-box">
              <h3 className="csvi-box-title">預覽結果</h3>

              {rows.length === 0 ? (
                <p className="csvi-result">尚未讀取資料。</p>
              ) : (
                <>
                  <div className="csvi-stats">
                    <span className="csvi-stat">共 {rows.length} 列</span>
                    <span className="csvi-stat ok">
                      可{verb} {validRows.length} 筆
                    </span>
                    <span className="csvi-stat skip">略過 {skippedCount} 筆</span>
                  </div>

                  <div className="csvi-table-wrap">
                    <table className="csvi-table">
                      <thead>
                        <tr>
                          <th>列</th>
                          <th>名稱</th>
                          <th>狀態</th>
                        </tr>
                      </thead>

                      <tbody>
                        {rows.map((row) => (
                          <tr key={row.line}>
                            <td>{row.line}</td>
                            <td>{row.name || '—'}</td>
                            <td
                              className={
                                row.error ? 'csvi-status-skip' : 'csvi-status-ok'
                              }
                            >
                              {row.status}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>

            {result && (
              <section className="csvi-box">
                <h3 className="csvi-box-title">處理結果</h3>
                <p className="csvi-result">{result}</p>
              </section>
            )}
          </div>

          <div className="csvi-foot">
            <span className="csvi-label">
              {config.label}・{MODE_LABEL[mode]}
            </span>

            <button
              type="button"
              className="admin-button admin-button-primary"
              onClick={() => setConfirmOpen(true)}
              disabled={busy || validRows.length === 0}
            >
              {busy ? '處理中…' : `確認${verb} ${validRows.length} 筆`}
            </button>
          </div>
        </div>
      </div>

      {confirmOpen && (
        <div className="csvi-overlay csvi-confirm-layer" role="presentation">
          <div
            className="csvi-confirm"
            role="alertdialog"
            aria-modal="true"
            aria-label="確認寫入資料庫"
          >
            <h3>確認寫入資料庫？</h3>

            <p>
              分類：{config.label}
              <br />
              模式：{MODE_LABEL[mode]}
              <br />
              將{verb} {validRows.length} 筆資料，略過 {skippedCount} 筆。
              <br />
              {mode === 'overwrite'
                ? '舊內容會被取代；系統會先自動下載一份覆蓋前備份。'
                : '此動作會直接修改 Firestore，無法一鍵還原。'}
            </p>

            <div className="csvi-actions">
              <button
                type="button"
                className="admin-button"
                onClick={() => setConfirmOpen(false)}
              >
                取消
              </button>

              <button
                type="button"
                className={`admin-button ${
                  mode === 'overwrite'
                    ? 'admin-button-danger'
                    : 'admin-button-primary'
                }`}
                onClick={runImport}
              >
                確定寫入
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );

  return (
    <>
      <style>{STYLES}</style>

      <button
        type="button"
        className="admin-button"
        onClick={() => setOpen(true)}
      >
        CSV 批次匯入
      </button>

      {open && portalTarget && createPortal(modal, portalTarget)}
    </>
  );
}