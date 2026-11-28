// PC primary navigation is curated here. Category names must match real catalog
// values; missing categories are omitted without changing the database taxonomy.
export const primaryNavigation = [
  { id: 'living', label: '家居生活', categories: ['家居', '家具', '家饰', '厨房', '锅具', '寝具', '床品件套', '灯具', '日用'] },
  { id: 'fashion', label: '服饰箱包', categories: ['服饰', '箱包', '功能箱包', '配件', '内裤', '通勤'] },
  { id: 'care', label: '个护美妆', categories: ['个护', '美妆', '清洁', '毛巾'] },
  { id: 'digital', label: '数码家电', categories: ['数码', '家电', '办公', '文具', '游戏'] },
  { id: 'outdoor', label: '运动户外', categories: ['运动', '户外', '健身'] },
];

export function resolvePrimaryNavigation(categories, entries = primaryNavigation) {
  const available = new Set(categories);
  return entries.filter(entry => entry.enabled !== false).flatMap(entry => {
    const matches = [...new Set(entry.categories)].filter(category => available.has(category));
    return matches.length ? [{ ...entry, categories: matches }] : [];
  });
}
