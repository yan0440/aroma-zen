import formulas from './formulas.json';

const tw = (text) => text;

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

export const herbName = (key) =>
  HERB_NAME[key] ||
  String(key || '')
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export const formulaEntries = formulas.map((raw) => {
  const formula = JSON.parse(tw(JSON.stringify(raw)));

  return {
    category: '其他',
    viewer: 'formula',
    entryKey: `formula-lib:${formula.key}`,
    name: formula.name_zh || '',
    englishName: formula.name_en || '',
    alias: formula.name_pinyin || '',
    type: formula.category || '方劑',
    description: formula.description_zh || '',
    herbSearch: (formula.composition || [])
      .map((item) => herbName(item.herb_key))
      .join(' '),
    formula,
  };
});