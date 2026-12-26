/* Ana sayfanın metinleri. Hem sayfa (src/pages/Home.tsx) hem de build sırasında
   yapay zeka ajanları için üretilen Markdown (build/agentDocs.ts) buradan okur. */

// Başlık ve alt başlık. Açıklama 98 harf: her ekran boyunda aynı satır sayısını tutar
export const TITLE: [string, string] = ["Hello, I'm Talha Kaya", 'Turning data into smart solutions.'];
export const INTRO = 'Data scientist and ML engineer building the data platforms, agents and models companies use daily.';

// Deneyimler: soldan sağa, eskiden bugüne. current: şu anki iş, sayfa onunla açılır
export const ROADMAP: { name: string; org: string; role: string; when: string; text: string; current?: boolean; next?: boolean }[] = [
    {
        name: 'Arvasis',
        org: 'Arvasis Yazılım Danışmanlık',
        role: 'Machine Learning Intern',
        when: '2025',
        text: 'I worked on image processing and object detection. I built a model that detects the language of each word across 65 languages. On multilingual documents where standard Tesseract fell short, I used YOLOv11 for text detection and raised accuracy from 40% to over 85%, with denoising, perspective correction and data augmentation in preprocessing.',
    },
    {
        name: 'Dijital Varlıklar',
        org: 'Dijital Varlıklar A.Ş.',
        role: 'Software Engineering Intern',
        when: '2026',
        text: 'I worked with VLM based OCR models for the digital archive of Türkiye Gazetesi. I built a native RAG setup for an enterprise product, with a pipeline that extracts, cleans and chunks PDF and web data. With BGE-M3 and Qdrant I made more than 400 document chunks ready for semantic search, and raised data quality with a two layer duplicate detection algorithm.',
    },
    {
        name: 'İhlas Holding',
        org: 'İhlas Holding A.Ş.',
        role: 'AI and Data Engineering',
        when: '2026, ongoing',
        text: "I am building the holding's end to end data, access and AI platform. I brought the subsidiaries' data into a layered lakehouse and set up central authorization at row, column and document level. On top of it I built the enterprise AI layer of MCP tools, RAG and A2A agents that works with each user's own permissions.",
        current: true,
    },
    {
        name: 'Next',
        org: 'Next',
        role: 'New projects',
        when: 'Soon',
        text: "I am open to new projects and collaborations. If you have a data problem you want to solve, let's look at it together.",
        next: true,
    },
];
