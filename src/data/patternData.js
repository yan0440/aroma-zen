import patterns from './patterns.json';

const tw = (text) => text;

export const patternEntries = patterns.map((raw) => {
  const pattern = JSON.parse(tw(JSON.stringify(raw)));

  return {
    category: '其他',
    viewer: 'pattern',
    entryKey: `pattern:${pattern.key}`,
    name: pattern.name_zh || '',
    englishName: pattern.name_en || '',
    alias: pattern.name_pinyin || '',
    type: pattern.category || '辨證',
    description: pattern.description_zh || '',
    pattern,
  };
});