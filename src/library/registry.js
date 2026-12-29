import patterns from '../data/patterns.json';
import formulas from '../data/formulas.json';
import PatternDetail from './PatternDetail.jsx';
import { buildFormulaLibrary } from './formulaLibrary.jsx';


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


// 簡轉繁要接在這裡；目前原樣輸出
const tw = (text) => text;


const collectText = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.map(collectText).join(' ');
  if (typeof value === 'object') return Object.values(value).map(collectText).join(' ');
  return '';
};


const normalizePattern = (source) => {
  const raw = JSON.parse(tw(JSON.stringify(source)));
  const tags = (raw.organ_systems || []).map((key) => ORGAN_LABEL[key] || key);


  return {
    id: raw.key,
    title: raw.name_zh || '',
    pinyin: raw.name_pinyin || '',
    english: raw.name_en || '',
    group: raw.category || '未分類',
    tags,
    summary: raw.treatment_principle?.zh || '',
    searchText: collectText(raw).normalize('NFKC').toLowerCase(),
    raw,
  };
};


export const LIBRARIES = [
  {
    id: 'patterns',
    title: '證型庫',
    subtitle: 'PATTERN DIFFERENTIATION',
    description:
      '臟腑、六經、衛氣營血、三焦等辨證證型，含主症次症、舌脈、病因病機與治法。',
    groupLabel: '辨證類別',
    tagLabel: '相關臟腑',
    entries: patterns.map(normalizePattern),
    Detail: PatternDetail,
  },
  buildFormulaLibrary(formulas),
];