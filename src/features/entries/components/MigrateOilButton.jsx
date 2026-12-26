import React, { useState } from 'react';
import { oilData } from '../../../data/oilData';
import { acuData } from '../../../data/acuData';
import { saveEntry } from '../services/addEntryFirestore';
import { getDefaultFormData } from '../utils/addEntryDefaults';

const OIL_TOP_LEVEL_KEYS = [
  'alias',
  'typePart',
  'method',
  'latin',
  'family',
  'nature',
  'property',
  'meridian',
  'chakra',
  'indications',
  'noteAnalogy',
  'planet',
  'origin',
  'WesternMedicine',
  'ChineseMedicine',
];

const DUPLICATE_MESSAGES = [
  '已有相同分類與名稱的百科資料',
  '已存在相同分類與名稱的百科資料',
];

function buildOilFormData(item) {
  const defaults = getDefaultFormData();
  const { id, oilDetails = {}, oilTable = {}, ...rest } = item;
  const details = { ...oilDetails };
  const top = {};

  OIL_TOP_LEVEL_KEYS.forEach((key) => {
    const value = details[key] ?? oilTable[key];
    if (value !== undefined) top[key] = value;
    delete details[key];
  });

  return {
    ...defaults,
    ...rest,
    ...top,
    category: '精油',
    oilDetails: { ...(defaults.oilDetails || {}), ...details },
  };
}

function buildAcuFormData(item) {
  const defaults = getDefaultFormData();
  const { id, acuTable = {}, acuDetails = {}, ...rest } = item;

  return {
    ...defaults,
    ...rest,
    category: '穴道',
    acuTable: { ...(defaults.acuTable || {}), ...acuTable },
    acuDetails: { ...(defaults.acuDetails || {}), ...acuDetails },
  };
}

const DATASETS = [
  { label: '精油', list: oilData, build: buildOilFormData },
  { label: '穴道', list: acuData, build: buildAcuFormData },
];

export default function MigrateOilButton() {
  const [running, setRunning] = useState(false);

  const run = async (dataset, limit) => {
    const list = limit ? dataset.list.slice(0, limit) : dataset.list;

    if (
      !window.confirm(
        `確定要把 ${list.length} 筆「${dataset.label}」寫入 Firestore 嗎？`
      )
    ) {
      return;
    }

    setRunning(true);
    let created = 0;
    let skipped = 0;
    const failed = [];

    for (const item of list) {
      try {
        await saveEntry({
          formData: dataset.build(item),
          editingItem: null,
          originalDocumentId: '',
          originalEntryKey: '',
        });
        created += 1;
      } catch (error) {
        if (DUPLICATE_MESSAGES.includes(error?.message)) {
          skipped += 1;
        } else {
          console.error('匯入失敗：', item.name, error);
          failed.push(item.name);
        }
      }
    }

    setRunning(false);
    window.alert(
      `${dataset.label}完成。新增 ${created} 筆，已存在略過 ${skipped} 筆，` +
        `失敗 ${failed.length} 筆（共 ${list.length} 筆）。\n` +
        (failed.length ? `失敗：${failed.join('、')}` : '')
    );
  };

  return (
    <div
      style={{
        position: 'fixed',
        right: 16,
        bottom: 16,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
      }}
    >
      {DATASETS.map((dataset) => (
        <div key={dataset.label} style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            disabled={running}
            onClick={() => run(dataset, 1)}
            style={{
              padding: '10px 16px',
              borderRadius: 999,
              background: '#fff',
              border: '1px solid #999',
            }}
          >
            測試 {dataset.label} 1 筆
          </button>

          <button
            type="button"
            disabled={running}
            onClick={() => run(dataset)}
            style={{
              padding: '10px 16px',
              borderRadius: 999,
              background: '#3A4F3F',
              color: '#fff',
            }}
          >
            {running
              ? '匯入中…'
              : `匯入全部${dataset.label}（${dataset.list.length}）`}
          </button>
        </div>
      ))}
    </div>
  );
}