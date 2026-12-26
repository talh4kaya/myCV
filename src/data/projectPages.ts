import type { ProjectId } from './projects';
import type { TechLogo } from './techLogos';
import type { PartIcon } from './partIcons';

/* Proje sayfalarının içeriği (/projeler/:id), İngilizce. Yalnızca bildiğimiz şeyler yazılır.
     sub      başlığın soluk ikinci satırı: nerede kullanılıyor ya da ne sonuç aldı
     intro    başlığın yanındaki giriş
     layers   diyagramın sütunları, soldan sağa: katmanın adı ve içindeki parçalar
     base     sütunların altındaki ortak katman (yetki, eğitim...); her parçası altında
              durduğu sütuna (col, 0'dan başlar; 0 olamaz, orada katmanın adı durur) dik bir
              çizgiyle bağlanır; loose ise bağlanmaz
     links    parçalar arasındaki çizgiler, "Trino > Teams" gibi adlarıyla. Aynı sütundakiler
              alt alta komşu olmalı. Adlar bir projede tek olmalı
     today    diyagramın altındaki tek paragraf: projenin tamamı ve bugünkü durumu
     rules    yalnızca Mangala: oyunun altındaki kurallar */
/* her parçanın ya kendi logosu ya da Material ikonu olur */
export type Part = { name: string; note?: string } & ({ logo: TechLogo; icon?: never } | { icon: PartIcon; logo?: never });
export type Layer = { name: string; parts: Part[] };
export type BaseLayer = { name: string; parts: (Part & { col: number; loose?: boolean })[] };
export type Block = { title: string; text: string };
export type ProjectPage = { sub: string; intro: string; layers: Layer[]; base?: BaseLayer; links: string[]; today: string; rules?: Block };

export const PROJECT_PAGES: Record<ProjectId, ProjectPage> = {
    'kurumsal-data-lakehouse': {
        sub: 'In use at İhlas Holding.',
        intro: 'The data of İhlas Holding subsidiaries was scattered across databases, Excel files and PDFs. I brought it together in one platform, where it is collected, cleaned and queried, and where everyone sees only what their role allows.',
        layers: [
            { name: 'Sources', parts: [{ name: 'Databases', note: 'of the subsidiaries', icon: 'database' }, { name: 'Excel', note: 'tables', logo: 'excel' }, { name: 'PDF', note: 'documents', logo: 'pdf' }] },
            { name: 'Ingestion', parts: [{ name: 'Airflow', note: 'schedules the jobs', logo: 'airflow' }, { name: 'SeaTunnel', note: 'pulls the data', logo: 'seatunnel' }] },
            { name: 'Lakehouse', parts: [{ name: 'dbt', note: 'Bronze, Silver, Gold', logo: 'dbt' }, { name: 'Iceberg', note: 'table format', logo: 'iceberg' }, { name: 'SeaweedFS', note: 'file storage', logo: 'seaweedfs' }] },
            { name: 'Query', parts: [{ name: 'Polaris', note: 'table catalog', logo: 'polaris' }, { name: 'Trino', note: 'SQL in one place', logo: 'trino' }] },
            { name: 'Users', parts: [{ name: 'Teams', note: 'in the company', icon: 'groups' }, { name: 'LibreChat', note: 'AI Agent Platform', logo: 'librechat' }] },
        ],
        base: { name: 'Access', parts: [{ name: 'OpenMetadata', note: 'which data is where', logo: 'openmetadata', col: 2 }, { name: 'Ranger', note: 'access by role', logo: 'ranger', col: 3 }, { name: 'Keycloak', note: 'sign in', logo: 'keycloak', col: 4 }] },
        links: ['Databases > SeaTunnel', 'Excel > SeaTunnel', 'PDF > SeaTunnel', 'Airflow > SeaTunnel', 'SeaTunnel > SeaweedFS', 'SeaweedFS > Iceberg', 'Iceberg > dbt', 'Iceberg > Trino', 'Polaris > Trino', 'Trino > Teams', 'Trino > LibreChat'],
        today: 'The platform is in active use at İhlas Holding. SeaTunnel pulls the data in from databases, Excel files and PDFs, and from databases it takes only the rows that changed. Airflow decides when each job runs. The files sit in SeaweedFS, Iceberg makes them readable as tables, and dbt takes them from raw to clean to ready for questions. Teams and AI agents query everything from one place with Trino. OpenMetadata shows which data is where, people sign in with Keycloak, and Ranger lets each of them see only what their role allows.',
    },
    'kurumsal-ai-agent-platformu': {
        sub: 'In use at İhlas Holding.',
        intro: 'A platform where everyone in the company can build their own AI agent around the KPIs they follow. Agents analyze company data, draw charts inside the chat and save them to personal dashboards.',
        layers: [
            { name: 'Chat', parts: [{ name: 'LibreChat', note: 'where people ask', logo: 'librechat' }] },
            { name: 'Agent', parts: [{ name: 'LangGraph', note: 'runs the agent', logo: 'langgraph' }, { name: 'A2A', note: 'between agents', logo: 'a2a' }] },
            { name: 'Gateways', parts: [{ name: 'ContextForge', note: 'to the tools, MCP', logo: 'contextforge' }, { name: 'LiteLLM', note: 'to the models', logo: 'litellm' }] },
            { name: 'Tools', parts: [{ name: 'Trino', note: 'lakehouse data', logo: 'trino' }, { name: 'Cube', note: 'defined metrics', logo: 'cube' }, { name: 'WeKnora', note: 'document search', logo: 'weknora' }] },
            { name: 'Dashboards', parts: [{ name: 'Superset', note: 'personal dashboards', logo: 'superset' }] },
        ],
        base: { name: 'Control', parts: [{ name: 'Langfuse', note: 'traces each step', logo: 'langfuse', col: 1 }, { name: 'User permissions', note: 'only your own data', icon: 'lock', col: 3 }] },
        links: ['LibreChat > LangGraph', 'LangGraph > A2A', 'LangGraph > ContextForge', 'LangGraph > LiteLLM', 'ContextForge > Trino', 'ContextForge > Cube', 'ContextForge > WeKnora', 'Trino > Superset', 'Cube > Superset'],
        today: 'The platform is in active use at İhlas Holding. People ask their questions in LibreChat, and an agent running on LangGraph answers them. It reaches the tools through ContextForge and the models through LiteLLM. Trino brings the data from the lakehouse, Cube holds the defined metrics and WeKnora searches documents. The answer and its chart appear in the same conversation, and the chart can be saved to a personal Superset dashboard. Every action runs with the user’s own permissions, and Langfuse traces each step.',
    },
    'cok-dilli-belge-ocr': {
        sub: 'Built at Arvasis, still in use.',
        intro: 'A system that finds which language a prescription is written in, built at Arvasis for a pharmaceutical factory. Instead of reading the whole page first, it finds each word like an object and tells its language right away.',
        layers: [
            { name: 'Input', parts: [{ name: 'Prescription', note: 'as an image', icon: 'receipt_long' }] },
            { name: 'Preparation', parts: [{ name: 'OpenCV', note: 'prepares the image', logo: 'opencv' }] },
            { name: 'Detection', parts: [{ name: 'YOLOv11m', note: 'every word is an object', logo: 'yolo' }] },
            { name: 'Output', parts: [{ name: 'Words', note: 'and where they are', icon: 'text_fields' }, { name: 'Languages', note: '65, over 85% accuracy', icon: 'translate' }] },
        ],
        base: { name: 'Training', parts: [{ name: 'Synthetic dataset', note: 'about 500 words per language', icon: 'dataset', col: 1, loose: true }, { name: 'Model size', note: 'n, m and l compared', logo: 'yolo', col: 2 }] },
        links: ['Prescription > OpenCV', 'OpenCV > YOLOv11m', 'YOLOv11m > Words', 'YOLOv11m > Languages', 'Synthetic dataset > Model size'],
        today: 'The system works in 65 languages with over 85% accuracy, and the factory still uses it. Reading a full page with OCR and then looking for its language took too long, so the model treats every word as an object and finds its place and its language in one step. There were not enough real prescriptions for every language, so I generated a synthetic dataset with about 500 words for each. I trained the n, m and l sizes of YOLOv11 on it, and m gave the best balance of speed and accuracy.',
    },
    'teknofest-saglikta-yapay-zeka': {
        sub: 'Finalist at TEKNOFEST 2026.',
        intro: 'We built models that predict whether a single change in DNA causes disease or is harmless. We reached the final, then learned that the test data would have the opposite class balance, and rebuilt the models around it.',
        layers: [
            { name: 'Data', parts: [{ name: 'MASTER', note: '2,931 rows', icon: 'table_chart' }, { name: 'Cancer', note: 'panel', icon: 'table_chart' }, { name: 'CFTR', note: '111 rows', icon: 'table_chart' }, { name: 'PAH', note: 'panel', icon: 'table_chart' }] },
            { name: 'Features', parts: [{ name: 'Feature groups', note: 'frequency, flag, count', icon: 'category' }] },
            { name: 'Models', parts: [{ name: 'LightGBM', logo: 'lightgbm' }, { name: 'XGBoost', logo: 'xgboost' }, { name: 'CatBoost', logo: 'catboost' }, { name: 'TabPFN', icon: 'backup_table' }, { name: 'Logistic regression', icon: 'show_chart' }] },
            { name: 'Decision', parts: [{ name: 'Threshold', note: 'for the test data', icon: 'tune' }] },
            { name: 'Output', parts: [{ name: 'Predictions', note: 'four panels, 25 seconds', icon: 'fact_check' }] },
        ],
        base: { name: 'Checks', parts: [{ name: 'Optuna', note: 'tunes the models', logo: 'optuna', col: 2 }, { name: 'Nested F1', note: 'measures every idea', icon: 'speed', col: 3 }, { name: 'SHAP', note: 'explains the model', logo: 'shap', col: 4 }] },
        links: ['MASTER > Feature groups', 'Cancer > Feature groups', 'CFTR > Feature groups', 'PAH > Feature groups', 'Feature groups > LightGBM', 'Feature groups > XGBoost', 'Feature groups > CatBoost', 'Feature groups > TabPFN', 'Feature groups > Logistic regression', 'LightGBM > Threshold', 'XGBoost > Threshold', 'CatBoost > Threshold', 'TabPFN > Threshold', 'Logistic regression > Threshold', 'Threshold > Predictions'],
        today: 'We were finalists. In our report the models reached 0.93 to 0.97 PR AUC, but about 80% of those variants caused disease. In the test data it would be about 20%, and on that mix the F1 of our MASTER model dropped from 0.934 to 0.487. We chose the decision threshold for the test data, found that 77 of the 334 columns were flags and not frequencies, and added logistic regression because it makes different mistakes than the tree models. Every idea was measured with nested F1, so the score always came from data the threshold had not seen. The average F1 of the four panels rose from 0.563 to 0.685. A single file now gives the predictions for all four panels in about 25 seconds.',
    },
    'mangala-botu': {
        sub: 'Play against it below.',
        intro: 'An AI that taught itself mangala, a traditional Turkish board game. It never saw a human game. It played against itself with AlphaZero and PPO, and learned from the moves that won and lost each game.',
        rules: { title: 'Rules', text: 'Pick up the stones of one of your pits, drop the first one back into the same pit and sow the rest counterclockwise. If the last stone lands in your store, you play again. If it makes the count of an opponent’s pit even, those stones are yours. If it lands in your own empty pit, you take it together with the stones across from it. The game ends when one side is empty, and that side also takes the stones left on the other.' },
        layers: [
            { name: 'Training', parts: [{ name: 'Self play', note: 'AlphaZero', icon: 'sports_esports' }] },
            { name: 'Network', parts: [{ name: 'Transformer', note: 'moves and chances', icon: 'hub' }] },
            { name: 'Search', parts: [{ name: 'Tree search', note: 'Monte Carlo', icon: 'account_tree' }, { name: 'Endgame table', note: '2.7 million positions', icon: 'grid_on' }] },
            { name: 'Move', parts: [{ name: 'Next move', note: 'on the board above', icon: 'touch_app' }] },
        ],
        base: { name: 'Browser', parts: [{ name: 'ONNX', note: 'the trained model', logo: 'onnx', col: 1 }, { name: 'Web worker', note: 'runs beside the page', icon: 'memory', col: 2 }] },
        links: ['Self play > Transformer', 'Transformer > Tree search', 'Tree search > Endgame table', 'Tree search > Next move', 'Endgame table > Next move', 'ONNX > Web worker'],
        today: 'The bot runs on this page, and you can play against it on three levels. It learned by playing hundreds of thousands of games against itself. Before each move it tries possible continuations, and a Transformer tells it which ones are worth following. When 12 or fewer stones are left in the pits, it looks the position up in a table of 2.7 million solved positions and plays perfectly. The model runs on your own device, so no move is sent to a server.',
    },
    'bu-site-ve-makapaka': {
        sub: 'You are looking at it.',
        intro: 'My personal site, designed from scratch without a template. It comes with makapaka, an assistant that answers questions about me and my projects.',
        layers: [
            { name: 'Interface', parts: [{ name: 'Chat window', note: 'React and TypeScript', logo: 'react' }, { name: 'Your files', note: 'images, PDF, text', icon: 'attach_file' }] },
            { name: 'Server', parts: [{ name: 'Netlify Functions', note: 'passes the question on', logo: 'netlify' }] },
            { name: 'Model', parts: [{ name: 'Gemini', note: 'writes the answer', logo: 'gemini' }] },
            { name: 'Answer', parts: [{ name: 'Streamed reply', note: 'word by word', icon: 'chat' }] },
        ],
        base: { name: 'Knowledge', parts: [{ name: 'Portfolio data', note: 'projects and internships', icon: 'folder', col: 2 }] },
        links: ['Chat window > Netlify Functions', 'Your files > Netlify Functions', 'Netlify Functions > Gemini', 'Gemini > Streamed reply'],
        today: 'The site is live, and you are on it now. It is written in React and TypeScript. When you ask makapaka a question or add a file, a small function on Netlify passes it to Gemini, and the answer shows up while it is being written. makapaka answers only from the real information in this portfolio. Press Chatbot in the menu to try it.',
    },
    dataleague: {
        sub: '2nd in Türkiye at Data League.',
        intro: 'A system that catches coordinated bot networks and accounts pushing artificial trends on social media. It does this without labeled data, and it can explain its decisions.',
        layers: [
            { name: 'Data', parts: [{ name: 'Posts', note: 'over 5 million', icon: 'forum' }] },
            { name: 'Features', parts: [{ name: 'Text features', note: '31 of them', icon: 'text_fields' }, { name: 'Campaign memory', note: 'TF-IDF', icon: 'campaign' }] },
            { name: 'Model', parts: [{ name: 'Isolation Forest', note: 'needs no labels', icon: 'forest' }] },
            { name: 'Analysis', parts: [{ name: 'Naturalness', note: 'in several languages', icon: 'language' }, { name: 'AI content', note: 'detection', icon: 'smart_toy' }] },
            { name: 'Decision', parts: [{ name: 'Bot networks', note: 'with the reasons', icon: 'hub' }] },
        ],
        links: ['Posts > Text features', 'Posts > Campaign memory', 'Text features > Isolation Forest', 'Campaign memory > Isolation Forest', 'Isolation Forest > Naturalness', 'Isolation Forest > AI content', 'Naturalness > Bot networks', 'AI content > Bot networks'],
        today: 'We finished 2nd in Türkiye in this data competition between universities. We described more than 5 million posts with 31 text features and a campaign memory based on TF-IDF. Isolation Forest then looks for accounts that behave differently from the rest, so nobody has to label examples by hand. A naturalness analysis in several languages and AI content detection support the decision, and the system can show why it was made.',
    },
    gfast: {
        sub: 'Finalist at GFAST, top 10.',
        intro: 'A predictive maintenance system for industry, designed to see machine failures before they happen. We prepared the technical approach and the business model, and presented how we would build it.',
        layers: [
            { name: 'Machines', parts: [{ name: 'Sensor data', note: 'from production machines', icon: 'sensors' }] },
            { name: 'Approach', parts: [{ name: 'Anomaly detection', note: 'machine learning', icon: 'query_stats' }] },
            { name: 'Output', parts: [{ name: 'Failure warning', note: 'before it happens', icon: 'warning' }] },
        ],
        base: { name: 'Business', parts: [{ name: 'Business model', note: 'for industry', icon: 'business_center', col: 2 }] },
        links: ['Sensor data > Anomaly detection', 'Anomaly detection > Failure warning'],
        today: 'We were among the last ten teams and presented the project to real industry partners. Waiting for a machine to break means high costs and lost production. Our design follows the sensor data of production machines, looks for unusual patterns with machine learning and warns before the failure. We prepared the business model together with the technical solution. We did not build the full model. What we presented was the design.',
    },
    tubitak: {
        sub: 'TÜBİTAK 2209-A, not accepted.',
        intro: 'In fields like health and finance, data cannot leave the institution, which makes it hard to train a shared model. We prepared a federated learning proposal that leaves the data where it is and shares only what the model learned.',
        layers: [
            { name: 'Institutions', parts: [{ name: 'Institution A', note: 'data stays inside', icon: 'apartment' }, { name: 'Institution B', note: 'data stays inside', icon: 'apartment' }, { name: 'Institution C', note: 'data stays inside', icon: 'apartment' }] },
            { name: 'Local training', parts: [{ name: 'Local model A', icon: 'model_training' }, { name: 'Local model B', icon: 'model_training' }, { name: 'Local model C', icon: 'model_training' }] },
            { name: 'Center', parts: [{ name: 'Combining', note: 'only model updates', icon: 'call_merge' }] },
            { name: 'Shared model', parts: [{ name: 'One model', note: 'back to everyone', icon: 'share' }] },
        ],
        links: ['Institution A > Local model A', 'Institution B > Local model B', 'Institution C > Local model C', 'Local model A > Combining', 'Local model B > Combining', 'Local model C > Combining', 'Combining > One model'],
        today: 'We submitted the project to TÜBİTAK 2209-A, and it was not accepted. It was not found original enough, and its benefit to people was seen as limited. In our design every institution trains the model on its own data, and the raw data never leaves it. Only the updates of the model reach the center, where they are combined. The combined model then returns to all institutions, and nobody sees another institution’s data.',
    },
    'tubitak-2209b': {
        sub: 'TÜBİTAK 2209-B, under review.',
        intro: 'A camera system for textile lines that finds flaws in the fabric and measures its width at the same time. Today flaws are mostly searched for by eye, which is slow and changes with the person and the light.',
        layers: [
            { name: 'Cameras', parts: [{ name: 'RGB camera', note: 'normal image', icon: 'photo_camera' }, { name: 'NIR camera', note: '850 nm infrared', icon: 'camera' }] },
            { name: 'Preparation', parts: [{ name: 'OpenCV', note: 'calibration', logo: 'opencv' }, { name: 'Tiles', note: 'small pieces', icon: 'grid_view' }] },
            { name: 'Analysis', parts: [{ name: 'Homography', note: 'width in millimeters', icon: 'straighten' }, { name: 'YOLO11n', note: 'flaws', logo: 'yolo' }, { name: 'PatchCore', note: 'backup method', icon: 'grain' }] },
            { name: 'Decision', parts: [{ name: 'Every frame', note: 'accept, reject, review', icon: 'fact_check' }] },
            { name: 'Line', parts: [{ name: 'PLC', note: 'over Modbus TCP', icon: 'precision_manufacturing' }] },
        ],
        base: { name: 'Software', parts: [{ name: 'FastAPI', note: 'Python backend', logo: 'fastapi', col: 2 }, { name: 'React', note: 'operator screens', logo: 'react', col: 3 }] },
        links: ['RGB camera > OpenCV', 'NIR camera > OpenCV', 'OpenCV > Tiles', 'OpenCV > Homography', 'Tiles > YOLO11n', 'Tiles > PatchCore', 'Homography > Every frame', 'YOLO11n > Every frame', 'PatchCore > Every frame', 'Every frame > PLC', 'FastAPI > React'],
        today: 'Our TÜBİTAK 2209-B application is under review. The operator screens and the backend skeleton are ready, and when the camera arrives our team of three will collect data and train the model. It will look for stains, missing threads, holes or tears, and frayed edges, while the width of the fabric is measured in millimeters. Every frame will be accepted, rejected or sent to review, and the decision will go to the controller that runs the production line.',
    },
    hsd: {
        sub: '2nd place at HSD Ideathon.',
        intro: 'When institutions lose contact in a disaster, help arrives later. We developed a software idea that brings them together on one coordination layer and turned it into a working demo.',
        layers: [
            { name: 'Problem', parts: [{ name: 'Institutions', note: 'lose contact', icon: 'apartment' }] },
            { name: 'Research', parts: [{ name: 'User research', note: 'what is needed', icon: 'person_search' }] },
            { name: 'Solution', parts: [{ name: 'Coordination layer', note: 'shared by all', icon: 'layers' }] },
            { name: 'Output', parts: [{ name: 'Working demo', note: 'fast prototype', icon: 'play_circle' }] },
        ],
        links: ['Institutions > User research', 'User research > Coordination layer', 'Coordination layer > Working demo'],
        today: 'We finished 2nd at HSD Ideathon. During a disaster data stops flowing between institutions, and the response takes longer. We started with user research, shaped a shared software layer that brings the institutions together, and took it to a working demo in a short time with fast prototyping. We presented it as a team.',
    },
    btk: {
        sub: 'BTK Academy Hackathon 2026.',
        intro: 'Choosing the right size and style is hard when you shop online. We built a web app that reads product descriptions and user reviews and gives advice, on top of the Gemini API.',
        layers: [
            { name: 'Input', parts: [{ name: 'Product description', icon: 'description' }, { name: 'User reviews', icon: 'rate_review' }, { name: 'Personal style', icon: 'checkroom' }] },
            { name: 'Analysis', parts: [{ name: 'Gemini API', note: 'reads the texts', logo: 'gemini' }] },
            { name: 'Advice', parts: [{ name: 'Size', note: 'which one to buy', icon: 'straighten' }, { name: 'Style match', note: 'does it suit you', icon: 'thumb_up' }] },
        ],
        links: ['Product description > Gemini API', 'User reviews > Gemini API', 'Personal style > Gemini API', 'Gemini API > Size', 'Gemini API > Style match'],
        today: 'We took part in the BTK Academy Hackathon 2026 as a team, with a project called AjanPazar × FitAI. The app takes the product description, the user reviews and the person’s own style. Gemini reads these texts and picks out what they say about size and style. The app then suggests a size and says whether the product suits the person.',
    },
};
