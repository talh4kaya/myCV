export type AreaId = 'veri-bilimi' | 'makine-ogrenmesi' | 'llm' | 'goru' | 'pekistirmeli' | 'veri-muhendisligi' | 'urun';

/* Projeleri ve yarışmaları ayıran alanlar. Her alanın maskot tarzında bir ikonu ve
   kartlardaki çizim zemini için bir rengi var (sıcak, kâğıt tonları). */

export type Area = {
    id: AreaId;
    name: string;
    desc: string;
    tint: string; // kart zemininin rengi
};

export const AREAS: Area[] = [
    {
        id: 'veri-bilimi',
        name: 'Data Science',
        desc: 'Veri setlerinde örüntü bulma, anomali tespiti ve keşifçi analiz.',
        tint: '#e3dacc',
    },
    {
        id: 'makine-ogrenmesi',
        name: 'Machine Learning',
        desc: 'Sınıflandırma ve tahmin modelleri; federe ve pekiştirmeli öğrenme.',
        tint: '#bcd1ca',
    },
    {
        id: 'goru',
        name: 'Computer Vision',
        desc: 'Görüntüden metin, nesne ve hata çıkarma; belge ve kumaş analizi.',
        tint: '#cbcadb',
    },
    {
        id: 'veri-muhendisligi',
        name: 'Data Engineering',
        desc: 'Verinin toplandığı, işlendiği ve sorgulandığı lakehouse altyapısı.',
        tint: '#b7c4d6',
    },
    {
        id: 'llm',
        name: 'LLM',
        desc: 'Büyük dil modelleriyle çalışan ajanlar, asistanlar ve akıllı araçlar.',
        tint: '#d4a27f',
    },
    {
        id: 'pekistirmeli',
        name: 'Reinforcement Learning',
        desc: 'Kendi kendine oynayarak öğrenen ajanlar. AlphaZero ve PPO denemeleri.',
        tint: '#ebdbbc',
    },
    {
        id: 'urun',
        name: 'Product & Ideation',
        desc: 'Kısa sürede fikirden çalışan prototipe. Ideathon ve girişimcilik yarışmaları.',
        tint: '#ebcece',
    },
];
