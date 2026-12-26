import { ROADMAP, INTRO } from '../../src/data/home';
import { PROJECTS, type ProjectId } from '../../src/data/projects';
import { PROJECT_PAGES } from '../../src/data/projectPages';
import { COMPETITIONS, COMP_KINDS } from '../../src/data/competitions';
import { fieldOf } from '../../src/data/fields';
import { LINKS } from '../../src/data/portfolio';

/* makapakanın bildiği her şey. Projeler, yarışmalar ve deneyimler sitenin kendi
   veri dosyalarından gelir: siteye proje eklenince ya da bir metin değişince
   sohbet de aynısını söyler. Burada yalnızca sitede yazmayan ayrıntılar durur.
   Sitedeki bir sayıyı ya da durumu burada tekrar yazma; ikisi ayrışır. */

/* Proje sayfasında yer almayan ayrıntılar */
const MORE: Partial<Record<ProjectId, string[]>> = {
    'kurumsal-data-lakehouse': [
        'SeaTunnel uses CDC (change data capture) on databases, so only changed rows are copied and not the whole table.',
        'Bronze keeps the data raw, as it came. Silver is cleaned. Gold is ready for questions. The dbt transformations between them are SQL kept in code, so they can be run again.',
        'Iceberg is an open table format, so different engines can use the same tables. Polaris is the catalog that knows where each table is.',
        'Access is limited at row and column level with Ranger, and at document level with OpenFGA.',
        'Talha also built one admin screen that manages these permissions.',
    ],
    'kurumsal-ai-agent-platformu': [
        'The agents reach their tools over MCP, and talk to each other over A2A.',
        'An agent cannot see data its user is not allowed to see.',
        'Sign in is connected to Active Directory (single sign-on), and permissions come from the department and title.',
        'A layer Talha added to the model gateway masks personal data in Turkish texts before it reaches the language model, in line with KVKK, the Turkish data protection law.',
        'He also built an HR leave assistant: an employee asks for leave in plain language, and the record is created only after the employee approves it.',
        'A new subsidiary can be connected to the assistant in about an hour without writing code.',
    ],
    'cok-dilli-belge-ocr': [
        'It reads medical prescriptions (Turkish: ilaç reçetesi). It has nothing to do with cooking recipes or glasses.',
        'The output is where each word is and which language it is in. It works in one step. It does not first read the whole page and it is not a two stage pipeline.',
        'With standard Tesseract the accuracy on these multilingual documents was about 40%. With the YOLOv11 approach it is over 85%.',
        'OpenCV preprocessing: noise removal, perspective correction. Data augmentation was used in training.',
        'It was built in 2025, during the internship at Arvasis.',
    ],
    'teknofest-saglikta-yapay-zeka': [
        'Task: decide if a DNA variant is pathogenic (causes disease) or benign (harmless). Four panels: MASTER (general), hereditary cancer, CFTR (cystic fibrosis) and PAH (phenylketonuria). The ranking used the average of the F1 scores of the four panels.',
        'The scores, in short. PR AUC (also written AUPRC, the area under the precision recall curve): 0.93 to 0.97, in the report stage, on data where about 80% of the variants were pathogenic. Average F1 of the four panels, measured with nested F1: 0.685, up from 0.563, for the real test condition with about 20% pathogenic. 0.685 looks smaller but it is the realistic number. When asked for the score or points, give both and say what each one measures.',
        'Do not mix the average with single panels. 0.563 and 0.685 are averages of four panels. 0.934 and 0.487 are the old MASTER model alone, before and after looking at it on the 20% mix. The final F1 of MASTER alone is not given here.',
        'Nested F1 is how every idea was measured: the decision threshold is chosen on the inner folds and the score is measured on the outer fold, which the choice never saw. Choosing the threshold on the same data inflated the small CFTR panel by up to 20 points. An idea also had to win in at least 80% of several random seeds.',
        'Steps of the average F1: 0.563 for the old model, 0.654 with the new threshold and corrected features, 0.667 after tuning, 0.677 with logistic regression added, 0.685 in the end. The first number is from a holdout set and the others are from nested cross validation, so they are not perfectly comparable.',
        'On the 20% mix the F1 of the old PAH model fell from 0.936 to 0.436.',
        'The threshold was chosen for a band of 15% to 30% pathogenic variants, not for one single point.',
        'The CFTR panel has 111 rows and only 21 benign ones. Adding MASTER rows to its training raised its F1 from 0.566 to 0.731. The same trick made the cancer and PAH panels worse, so it was not used there.',
        'Final choice per panel: the ensemble for MASTER and cancer, XGBoost for CFTR (0.836), CatBoost for PAH (0.588).',
    ],
    'mangala-botu': [
        'Visitors can play against it on the Mangala Bot page under Projects, not inside this chat.',
        'Talha first trained a PPO agent, then an AlphaZero one: a Transformer that reads the board and a Monte Carlo tree search that looks ahead. The AlphaZero model beat the PPO agent 32 to 16.',
        'The model is written in PyTorch, exported to ONNX and runs in the browser with WebAssembly, in a separate worker so the page does not freeze.',
        `Code: ${LINKS.github}/reinforcement-Learning-Mangala`,
    ],
    'bu-site-ve-makapaka': [
        'No UI library or ready theme is used. Talha is not a web developer by trade, so he built it with a lot of help from Claude Code, and looked at other portfolio sites for inspiration.',
        'Messages from the contact form, the visitor count and the questions asked to makapaka are stored in Firebase.',
        'makapaka gets the portfolio information together with every question. There is no blog on the site.',
        `Code: ${LINKS.github}/myCV`,
    ],
    dataleague: [
        'The system has two layers: Isolation Forest finds unusual accounts from the features, and the TF-IDF campaign memory finds texts that repeat each other.',
        'The features also cover URL and hashtag manipulation signals. Feature importance was studied with Cohen’s d, and a rule based layer explains each decision.',
        'Tools: Python, scikit-learn, pandas.',
    ],
    tubitak: [
        'Reasons for the rejection: the project was not found original, and its benefit to people was seen as limited.',
        'It stayed a proposal. No model was built.',
    ],
    'tubitak-2209b': [
        'It is a different project from TÜBİTAK 2209-A. 2209-A (federated learning) was rejected. 2209-B (fabric) is still being reviewed.',
        'Four kinds of flaws: oil or paint stains, missing warp or weft threads, holes or tears, frayed edges.',
        'The model is not trained yet, so there is no accuracy to report.',
    ],
    hsd: ['The result is 2nd place at the HSD Ideathon. It is not a ranking of Türkiye. Only Data League is 2nd in Türkiye.'],
    gfast: ['Being in the top 10 is not a ranking like 1st or 2nd. The team was one of the ten that reached the final.'],
};

/* Sitede ayrı sayfası olmayan, GitHub'daki işler */
const GITHUB_ONLY = [
    `DSiyasi, also called DPolitic (${LINKS.github}/dsiyasi): a political simulation with many AI agents. 6 politicians and 20 kinds of voters, each with its own persona and memory. Every round an event happens, politicians speak, voters react, and scores change. After 20 rounds the highest score wins. The user can watch, or join as a voter. Runs fully on a local Llama model with FastAPI. Inspired by the Generative Agents paper from Stanford.`,
    `Repo-Chat (${LINKS.github}/repo-chat): ask questions about a GitHub repository on your own computer. The code is split into parts, stored in ChromaDB and searched by meaning, and a local Llama 3 (Ollama) answers. No code leaves the computer. Built with LangChain and React.`,
    `Guardian-Flow (${LINKS.github}/Data-Sci-end-to-end-MLops): a prototype that watches a machine learning model after it goes live. Evidently AI compares live data with training data and warns when it drifts. FastAPI, Grafana, Docker.`,
];

/* Deneyimlerin sitede yazmayan yanı; adlar home.ts'teki ROADMAP ile aynı */
const JOB_NOTES: Record<string, string> = {
    'İhlas Holding': 'Talha is here through the applied engineering training of the university (Turkish: Uygulamalı Mühendislik Eğitimi, UMDE), while still a student. It is ongoing. The two İhlas Holding projects below are the work done here.',
    'Dijital Varlıklar': 'An internship. The work was on VLM based OCR and RAG. Tools: Python, LangChain, BGE-M3 (multilingual embeddings), Qdrant (vector database). This is a different job from Arvasis and from the OCR project there.',
    Arvasis: 'A two month internship. The Multilingual Document OCR project was built here.',
};

const READINGS = [
    'Generative Agents: Interactive Simulacra of Human Behavior (Stanford and Google, 2023). 25 AI agents live in a small simulated town. It inspired DSiyasi.',
    'VOYAGER: An Open-Ended Embodied Agent with Large Language Models (NVIDIA and Caltech, 2023). A GPT-4 agent explores Minecraft, writes its own code and keeps the skills it learns.',
    '∞-former: Infinite Memory Transformer (Instituto de Telecomunicações and DeepMind, 2022). Handles long texts by treating the past as a continuous signal.',
    'CogniPair: GNWT-Based Multi-Agent Digital Twins (University of Maryland). Uses Global Workspace Theory from consciousness research to build digital twins with separate agents for emotion, memory and social norms.',
    'Distilling the Knowledge in a Neural Network (Google, 2015, Hinton and others). A small model learns from the outputs of a large one.',
];

/* En çok sorulanların kısa ve kesin cevapları. Küçük modeller uzun metinde en çok
   burada yanılıyordu; sayılar proje sayfalarıyla aynı olmalı. */
const OFTEN_ASKED = [
    'What was the TEKNOFEST score? Two scores. In the report stage 0.93 to 0.97 PR AUC, on data where about 80% of the variants cause disease. For the real test condition, about 20%, the average nested F1 of the four panels is 0.685, up from 0.563. The team was a finalist.',
    'Which prizes and rankings? 2nd in Türkiye at Data League. 2nd place at HSD Ideathon. Finalist at TEKNOFEST. Finalist, top 10, at GFAST. The others (BTK Hackathon, Kaggle) are participation, and the two TÜBİTAK entries are research applications.',
    'Why was TÜBİTAK 2209-A rejected? It was not found original, and its benefit to people was seen as limited.',
    'Is there a fabric project? Yes, Fabric Defect Detection for TÜBİTAK 2209-B, under review.',
    'Is Talha a student? Yes, Computer Engineering at Sakarya University until 2027, and at the same time working at İhlas Holding.',
    'Real systems or prototypes? The two İhlas Holding platforms and the OCR system at Arvasis are in use at companies. The rest are competition, research or personal projects.',
    'How was this site made? Written in React and TypeScript with a lot of help from Claude Code, without a ready theme. A question to makapaka goes through a Netlify function to Google Gemini together with the information about Talha.',
];

const list = (items: readonly string[]) => items.map((x) => `- ${x}`).join('\n');

const project = (p: (typeof PROJECTS)[number]) => {
    const page = PROJECT_PAGES[p.id];
    const parts = [...page.layers, ...(page.base ? [page.base] : [])]
        .map((l) => `${l.name}: ${l.parts.map((x) => (x.note ? `${x.name} (${x.note})` : x.name)).join(', ')}`);
    return [
        `### ${p.name}`,
        `For: ${p.org}. Status: ${p.status}. Field: ${fieldOf(p.area)}.`,
        page.intro,
        page.today,
        ...(page.rules ? [`Rules of the game: ${page.rules.text}`] : []),
        `Parts: ${parts.join('. ')}.`,
        ...(MORE[p.id] ? [list(MORE[p.id]!)] : []),
    ].join('\n');
};

const competition = (c: (typeof COMPETITIONS)[number]) => {
    const kind = COMP_KINDS.find((k) => k.id === c.kind)?.name;
    const made = PROJECTS.find((p) => p.id === c.project)?.name;
    return `${c.name} (${kind}). Result: ${c.result}. ${c.text}${made ? ` Project: ${made}.` : ''}`;
};

export const KNOWLEDGE = [
    '# TALHA KAYA',
    INTRO,
    list([
        'Studies Computer Engineering at Sakarya University, 2022 to 2027 (one year of English preparation and four years of study). Has not graduated yet, and works while studying.',
        'Lives in Istanbul, Türkiye.',
        'Languages: Turkish (native), English (B2).',
        'Likes research and wants to know why and how things work. Enjoys Python and C++ most.',
        'Interests: AI papers, open source, strategy games and game theory, data science competitions.',
        'Programming languages: Python, C++, SQL, TypeScript.',
        'Libraries: PyTorch, TensorFlow, scikit-learn, pandas, NumPy, OpenCV, LangChain.',
        'Tools: Git, Docker, FastAPI, Qdrant, Airflow, dbt, Trino, Apache Iceberg, Keycloak, LangGraph, React.',
        'Fields: machine learning, computer vision, reinforcement learning, RAG, LLM agents, data engineering.',
        `Contact: the form at the bottom of the home page, or ${LINKS.email}. GitHub ${LINKS.github}, LinkedIn ${LINKS.linkedin}, Kaggle ${LINKS.kaggle}, Hugging Face ${LINKS.huggingface}. The resume (PDF, in Turkish) opens from Resume in the menu.`,
    ]),
    '# EXPERIENCE (oldest first)',
    ...ROADMAP.map((r) => (r.next ? `Next: ${r.text}` : `### ${r.org}\n${r.role}, ${r.when}\n${r.text}\n${JOB_NOTES[r.name] ?? ''}`)),
    `# PROJECTS ON THE SITE (${PROJECTS.length})`,
    `Used by companies today: ${PROJECTS.filter((p) => p.status === 'In use').map((p) => `${p.name} (${p.org})`).join(', ')}.`,
    ...PROJECTS.map(project),
    '# OTHER PROJECTS (only on GitHub, no page on the site)',
    list(GITHUB_ONLY),
    '# COMPETITIONS AND RESEARCH APPLICATIONS',
    list(COMPETITIONS.map(competition)),
    '# PAPERS TALHA HAS READ',
    list(READINGS),
    '# OFTEN ASKED',
    list(OFTEN_ASKED),
].join('\n\n');
