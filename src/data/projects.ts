/* Bütün projeler, sitedeki sırasıyla: ana sayfadaki kartlar, Projeler sayfası ve
   proje sayfalarının altındaki "More projects" buradan okur. Yeni proje eklenince
   sayfasının içeriği de projectPages.ts'e yazılmalı (yazılmazsa derleme uyarır). */

// alanlar data/fields.ts'teki dört başlığa bağlanır
export type AreaId = 'veri-bilimi' | 'makine-ogrenmesi' | 'goru' | 'llm' | 'veri-muhendisligi';

const LIST = [
    {
        id: 'kurumsal-data-lakehouse', area: 'veri-muhendisligi', logo: 'ihlas.png',
        org: 'İhlas Holding', status: 'In use',
        name: 'Enterprise Data Lakehouse',
        text: 'Company data from databases, Excel and PDF files, in one platform with access by role.',
    },
    {
        id: 'teknofest-saglikta-yapay-zeka', area: 'makine-ogrenmesi', logo: 'teknofest.png',
        org: 'TEKNOFEST', status: 'Finalist',
        name: 'Gene Mutation Prediction',
        text: 'Predicts whether a single nucleotide change in DNA causes disease, across four disease panels.',
    },
    {
        id: 'mangala-botu', area: 'makine-ogrenmesi', logo: 'mangala.svg',
        org: 'Personal project', status: '2026',
        name: 'Mangala Bot with Reinforcement Learning',
        text: 'An agent that learns the traditional Turkish game by playing against itself, without seeing a single human game.',
    },
    {
        id: 'cok-dilli-belge-ocr', area: 'goru', logo: 'arvasis.png',
        org: 'Arvasis', status: 'In use',
        name: 'Multilingual Document OCR',
        text: 'Finds which of 65 languages a prescription is written in, with over 85% accuracy.',
    },
    {
        id: 'dataleague', area: 'veri-bilimi', logo: 'dataleague.png',
        org: 'Data League', status: '2nd in Türkiye',
        name: 'Coordinated Bot Network Detection',
        text: 'Catches coordinated bot accounts across more than 5 million social media posts, without labeled data.',
    },
    {
        id: 'gfast', area: 'makine-ogrenmesi', logo: 'gfast.png',
        org: 'GFAST', status: 'Finalist, top 10',
        name: 'Predictive Maintenance for Industry',
        text: 'A system design that predicts machine failures from sensor data before they happen.',
    },
    {
        id: 'tubitak', area: 'makine-ogrenmesi', logo: 'tubitak-belge.svg',
        org: 'TÜBİTAK 2209-A', status: 'Not accepted',
        name: 'Data Privacy with Federated Learning',
        text: 'A research proposal to train shared models while health and finance data stays where it is.',
    },
    {
        id: 'tubitak-2209b', area: 'goru', logo: 'tubitak-belge.svg',
        org: 'TÜBİTAK 2209-B', status: 'Under review',
        name: 'Fabric Defect Detection',
        text: 'A camera system designed to find fabric flaws and measure fabric width on the production line.',
    },
    {
        id: 'kurumsal-ai-agent-platformu', area: 'llm', logo: 'ihlas.png',
        org: 'İhlas Holding', status: 'In use',
        name: 'Enterprise AI Agent Platform',
        text: 'Everyone in the company can build their own AI agent, and it queries data with that person’s own permissions.',
    },
    {
        id: 'bu-site-ve-makapaka', area: 'llm', logo: 'makapaka.svg',
        org: 'Personal project', status: 'Live',
        name: 'This Portfolio and Makapaka',
        text: 'A site designed from scratch, with an assistant that answers questions about me.',
    },
    {
        id: 'hsd', area: 'veri-muhendisligi', logo: 'hsd.png',
        org: 'HSD Ideathon', status: '2nd place',
        name: 'Disaster Coordination App',
        text: 'Brings institutions together on one layer when communication breaks down in a disaster.',
    },
    {
        id: 'btk', area: 'llm', logo: 'btk.png',
        org: 'BTK Hackathon', status: '2026',
        name: 'AI Style Advisor',
        text: 'Suggests the right size and style from product descriptions and user reviews.',
    },
] as const satisfies readonly { id: string; area: AreaId; logo: string; org: string; status: string; name: string; text: string }[];

export type ProjectId = (typeof LIST)[number]['id'];
export type Project = { id: ProjectId; area: AreaId; logo: string; org: string; status: string; name: string; text: string };

export const PROJECTS: readonly Project[] = LIST;
export const projectById = (id: string | undefined) => PROJECTS.find((p) => p.id === id);
