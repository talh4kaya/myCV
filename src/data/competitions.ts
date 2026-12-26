import type { ProjectId } from './projects';

/* Yarışmalar sayfasındaki kartlar, sırasıyla: önce derece alınanlar, sonra finaller,
   sonra katılınanlar. Kart yarışmada yapılan projenin sayfasını açar (project);
   projesi olmayan (Kaggle) kendi adresine gider (url). */
export type CompKind = 'veri' | 'arastirma' | 'hackathon' | 'girisim';

export type Competition = {
    slug: string;
    kind: CompKind;
    outcome: 'derece' | 'final' | 'katilim';
    logo: string;
    result: string;      // kartta büyük yazılan sonuç
    name: string;
    text: string;
    project?: ProjectId;
    url?: string;
};

/* yarışma türleri, süzgeçteki sırasıyla */
export const COMP_KINDS: { id: CompKind; name: string }[] = [
    { id: 'veri', name: 'Datathon' },
    { id: 'arastirma', name: 'Research' },
    { id: 'hackathon', name: 'Hackathon' },
    { id: 'girisim', name: 'Entrepreneurship' },
];

export const COMPETITIONS: Competition[] = [
    {
        slug: 'dataleague', kind: 'veri', outcome: 'derece', logo: 'dataleague.png', project: 'dataleague',
        result: '2nd in Türkiye',
        name: 'Data League',
        text: 'Caught coordinated bot networks in more than 5 million posts, without labeled data.',
    },
    {
        slug: 'hsd', kind: 'hackathon', outcome: 'derece', logo: 'hsd.png', project: 'hsd',
        result: '2nd place',
        name: 'HSD Ideathon',
        text: 'A coordination app that keeps institutions connected during a disaster.',
    },
    {
        slug: 'teknofest', kind: 'veri', outcome: 'final', logo: 'teknofest.png', project: 'teknofest-saglikta-yapay-zeka',
        result: 'Finalist',
        name: 'TEKNOFEST, AI in Healthcare',
        text: 'Predicted which DNA changes cause disease, across four disease panels.',
    },
    {
        slug: 'gfast', kind: 'girisim', outcome: 'final', logo: 'gfast.png', project: 'gfast',
        result: 'Finalist, top 10',
        name: 'GFAST',
        text: 'Presented a predictive maintenance design and its business model to industry partners.',
    },
    {
        slug: 'tubitak', kind: 'arastirma', outcome: 'katilim', logo: 'tubitak-belge.svg', project: 'tubitak',
        result: 'Not accepted',
        name: 'TÜBİTAK 2209-A',
        text: 'A federated learning proposal for data privacy, turned down for limited originality and benefit.',
    },
    {
        slug: 'tubitak-2209b', kind: 'arastirma', outcome: 'katilim', logo: 'tubitak-belge.svg', project: 'tubitak-2209b',
        result: 'Under review',
        name: 'TÜBİTAK 2209-B',
        text: 'A camera system to find fabric flaws and measure width on the production line.',
    },
    {
        slug: 'kaggle', kind: 'veri', outcome: 'katilim', logo: 'kaggle.png', url: 'https://www.kaggle.com/talh4kaya',
        result: 'Active',
        name: 'Kaggle',
        text: 'Ongoing competitions on real world datasets, with public notebooks along the way.',
    },
    {
        slug: 'btk', kind: 'hackathon', outcome: 'katilim', logo: 'btk.png', project: 'btk',
        result: 'Took part',
        name: 'BTK Academy Hackathon 2026',
        text: 'An AI advisor that suggests size and style from product details and reviews.',
    },
];
