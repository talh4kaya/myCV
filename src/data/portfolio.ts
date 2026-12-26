/* Kişisel bağlantılar ve eski proje adresleri. Projelerin, yarışmaların ve
   deneyimlerin metinleri projects.ts, projectPages.ts, competitions.ts ve home.ts'te;
   sohbetin ek bilgisi netlify/lib/knowledge.ts'te. */
export const LINKS = {
    github: 'https://github.com/talh4kaya',
    linkedin: 'https://www.linkedin.com/in/talha-kaya-aa5255340',
    kaggle: 'https://www.kaggle.com/talh4kaya',
    huggingface: 'https://huggingface.co/talh4kaya',
    email: 'talh4kaya@gmail.com',
};

/* Eskiden paylaşılmış /project/<id> adresleri kırılmasın diye nereye gidecekleri */
export const OLD_PROJECT_URLS: Record<string, string> = {
    'ai-portfolio': `${LINKS.github}/myCV`,
    dsiyasi: `${LINKS.github}/dsiyasi`,
    'mangala-ai': `${LINKS.github}/reinforcement-Learning-Mangala`,
    'repo-chat': `${LINKS.github}/repo-chat`,
    'guardian-flow': `${LINKS.github}/Data-Sci-end-to-end-MLops`,
    'multilingual-ocr': '/projeler',
};
