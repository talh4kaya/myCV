import type { AreaId } from './projects';

/* Yeni tasarımdaki dört alan (ana sayfadaki liste ve Projeler'deki süzgeç).
     areas  projenin asıl alanı; ana sayfada her proje yalnızca burada, bir kez durur
     also   Projeler'deki süzgeçte bu alanda da görünenler */
export const FIELDS: { name: string; icon: 'analytics' | 'memory' | 'mind' | 'database'; areas: AreaId[]; also?: AreaId[] }[] = [
    { name: 'Data Science', icon: 'analytics', areas: ['veri-bilimi'], also: ['makine-ogrenmesi', 'goru'] },
    { name: 'Machine Learning', icon: 'memory', areas: ['makine-ogrenmesi', 'goru'] },
    { name: 'AI Solutions', icon: 'mind', areas: ['llm'] },
    { name: 'Data Engineering', icon: 'database', areas: ['veri-muhendisligi'] },
];
export const fieldOf = (area: AreaId) => FIELDS.find((f) => f.areas.includes(area))?.name ?? '';
export const filtersOf = (area: AreaId) => FIELDS.filter((f) => f.areas.includes(area) || f.also?.includes(area)).map((f) => f.name);
