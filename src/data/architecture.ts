import type { TECH_ICONS } from '../components/techIcons';

/* Projelerin mimari şemaları: soldan sağa aşamalar (Kaynaklar, Veri alımı,
   Model...), her aşamada teknoloji kutuları; altta bütün aşamalara dokunan
   ortak bir şerit (yönetişim, izleme, eğitim...). Ana sayfadaki "Aktif
   kullanılan projelerim" ve her projenin kendi sayfası bu veriyi kullanır.
   Yalnızca bildiğimiz şeyler yazılır; şeması olmayan projenin kaydı yoktur. */

// logosu olmayan teknolojiler için sade çizgi ikonların adları (archChips.tsx)
export type IconKey =
    | 'db' | 'sheet' | 'doc' | 'flow' | 'box' | 'table' | 'book' | 'shield' | 'key' | 'chat' | 'hub'
    | 'plug' | 'link' | 'cube' | 'search' | 'eye' | 'scan' | 'text' | 'globe' | 'brain' | 'check' | 'tag';

// logo: simple-icons çizimi; img: public/icons/tech içindeki logo
export type ArchNode = { name: string; logo?: keyof typeof TECH_ICONS; img?: string; emoji?: string; icon?: IconKey };
export type ArchStage = { label: string; nodes: ArchNode[]; layers?: boolean };
export type Arch = {
    text: string;                         // şemanın altındaki açıklama
    stages: ArchStage[];
    band?: { label: string; nodes: ArchNode[] };
};

/* anahtar: hikâyesi olan projede proje kimliği, yarışmada yarışmanın slug'ı */
export const ARCH: Record<string, Arch> = {
    'kurumsal-data-lakehouse': {
        text: 'İştiraklerin veritabanı, Excel ve PDF belgeleri SeaTunnel ile otomatik çekiliyor, Airflow ile düzenli olarak işleniyor. Veri SeaweedFS üzerindeki Iceberg tablolarında Bronze, Silver ve Gold katmanlarından geçerek temizleniyor ve dbt ile modelleniyor. Trino ile tek yerden sorgulanıyor, OpenMetadata ile hangi verinin nerede olduğu kataloglanıyor; Keycloak ve Ranger sayesinde herkes yalnızca rolünün izin verdiği veriyi görüyor.',
        stages: [
            { label: 'Kaynaklar', nodes: [{ name: 'Veritabanları', icon: 'db' }, { name: 'Excel', img: 'excel.svg' }, { name: 'PDF belgeler', img: 'pdf.svg' }] },
            { label: 'Veri alımı', nodes: [{ name: 'SeaTunnel CDC', img: 'seatunnel' }, { name: 'Airflow', logo: 'apacheairflow' }] },
            { label: 'Depolama', nodes: [{ name: 'SeaweedFS', img: 'seaweedfs' }, { name: 'Iceberg', img: 'iceberg' }, { name: 'dbt', logo: 'dbt' }], layers: true },
            { label: 'Sorgu', nodes: [{ name: 'Trino', logo: 'trino' }, { name: 'Polaris katalog', img: 'polaris' }] },
        ],
        band: { label: 'Yönetişim ve güvenlik', nodes: [{ name: 'OpenMetadata', img: 'openmetadata' }, { name: 'Keycloak', logo: 'keycloak' }, { name: 'Ranger', img: 'ranger' }] },
    },
    'kurumsal-ai-agent-platformu': {
        text: "Lakehouse'taki veri buradaki agent'lara akıyor. Şirketteki herkes takip ettiği KPI'lara göre kendi agent'ını kurup kişiselleştirebiliyor. Agent'lar LangGraph ile çalışıyor, MCP üzerinden Trino, Cube ve belge arama araçlarına bağlanıyor; veriyi analiz edip grafiği sohbette çiziyor ve Superset panolarına kaydediyor. Her işlemi kullanıcının kendi yetkisiyle yapıyor, Langfuse ile her adım izleniyor.",
        stages: [
            { label: 'Sohbet', nodes: [{ name: 'LibreChat', img: 'librechat' }] },
            { label: 'Model geçidi', nodes: [{ name: 'LiteLLM', emoji: '🚅' }] },
            { label: 'Agent', nodes: [{ name: 'LangGraph', logo: 'langgraph' }, { name: 'A2A', icon: 'link' }] },
            { label: 'Araçlar (MCP)', nodes: [{ name: 'ContextForge', img: 'contextforge' }, { name: 'Trino', logo: 'trino' }, { name: 'Cube', img: 'cube' }, { name: 'WeKnora RAG', icon: 'search' }] },
            { label: 'Sonuç', nodes: [{ name: 'Superset', logo: 'apachesuperset' }] },
        ],
        band: { label: 'İzleme', nodes: [{ name: 'Langfuse', img: 'langfuse' }] },
    },
    'cok-dilli-belge-ocr': {
        text: "Reçetelerin hangi dilde yazıldığını kelime düzeyinde bulan bir sistem. 65 dilin her birinden 500'e yakın kelimeyle sentetik veri ürettim ve YOLOv11m nesne tespiti modelini bu veriyle eğittim; model kelimeleri birer nesne gibi bulup dillerini tespit ediyor. Tüm sayfayı OCR ile okumak çok uzun süreceği için dil tespitini nesne tespitiyle yaptım, böylece çok daha hızlı. 65 dilde %85 üzeri doğrulukla çalışıyor ve bir ilaç fabrikası hâlâ aktif olarak kullanıyor.",
        stages: [
            { label: 'Girdi', nodes: [{ name: 'Reçete görseli', icon: 'doc' }] },
            { label: 'Ön işleme', nodes: [{ name: 'OpenCV', logo: 'opencv' }] },
            { label: 'Dil tespiti', nodes: [{ name: 'YOLOv11m nesne tespiti', logo: 'yolo' }] },
            { label: 'Çıktı', nodes: [{ name: 'Kelimeler ve dilleri', icon: 'globe' }] },
        ],
        band: { label: 'Eğitim', nodes: [{ name: 'Sentetik veri: 65 dil, dil başına yaklaşık 500 kelime', icon: 'text' }, { name: 'Python', logo: 'python' }] },
    },
    'teknofest-saglikta-yapay-zeka': {
        text: "Dört hastalık panelinde DNA'daki tek nükleotid değişimlerinin hastalık yapıcı mı zararsız mı olduğunu tahmin ettik. Raporda 0.94 görünen skorun, test verisinin ters dağılımında 0.49'a düştüğünü fark edince karar eşiğini test dağılımına göre yeniden seçtik, küçük panelleri MASTER verisiyle besledik ve farklı hatalar yapan bir model ekledik. Panel ortalaması 0.563'ten 0.685'e çıktı ve finale kaldık.",
        stages: [
            { label: 'Veri', nodes: [{ name: 'MASTER, KANSER, CFTR, PAH', icon: 'table' }] },
            { label: 'Modeller', nodes: [{ name: 'LightGBM', icon: 'cube' }, { name: 'XGBoost', icon: 'cube' }, { name: 'CatBoost', icon: 'cube' }, { name: 'Lojistik regresyon', icon: 'flow' }] },
            { label: 'Ayar', nodes: [{ name: 'Optuna', icon: 'key' }, { name: 'Test dağılımına göre eşik', icon: 'tag' }] },
            { label: 'Sonuç', nodes: [{ name: 'Panel ortalaması 0.563 → 0.685', icon: 'check' }] },
        ],
        band: { label: 'Açıklama ve ölçüm', nodes: [{ name: 'SHAP', icon: 'eye' }, { name: 'Panel başına F1', icon: 'table' }, { name: 'Python', logo: 'python' }] },
    },
    dataleague: {
        text: '5 milyondan fazla sosyal medya postunda koordineli bot ağlarını ve yapay gündem oluşturan hesapları, etiketli veriye ihtiyaç duymadan yakaladık. Isolation Forest üzerine TF-IDF tabanlı bir kampanya hafızası ekledik; 31 metin özelliği, çok dilli doğallık analizi ve yapay zeka içerik tespitiyle kararlarını açıklayabilen bir sistem kurduk. Üniversiteler arası yarışmada Türkiye ikincisi olduk.',
        stages: [
            { label: 'Veri', nodes: [{ name: '5 milyondan fazla post', icon: 'chat' }] },
            { label: 'Özellikler', nodes: [{ name: '31 metin özelliği', icon: 'text' }, { name: 'TF-IDF kampanya hafızası', icon: 'search' }] },
            { label: 'Model', nodes: [{ name: 'Isolation Forest', icon: 'hub' }] },
            { label: 'Analiz', nodes: [{ name: 'Çok dilli doğallık', icon: 'globe' }, { name: 'Yapay zeka içerik tespiti', icon: 'brain' }] },
            { label: 'Sonuç', nodes: [{ name: 'Koordineli bot ağları', icon: 'link' }] },
        ],
        band: { label: 'Yaklaşım', nodes: [{ name: 'Etiketsiz öğrenme', icon: 'box' }, { name: 'Açıklanabilir karar', icon: 'check' }] },
    },
    'tubitak-2209b': {
        text: "Tekstil hattında kumaştaki leke, iplik kaçığı, delik ve kenar saçaklanmasını kamerayla bulan, aynı anda kumaşın genişliğini milimetre düzeyinde ölçen bir sistem tasarlıyoruz. Normal ve kızılötesi kameradan gelen görüntü kalibre edilip karolara bölünüyor, hatalar YOLO tabanlı bir modelle aranacak; her kare için kabul, red ya da inceleme kararı Modbus TCP ile hattı yöneten PLC'ye gidiyor. Arayüz ve yazılım altyapısı hazır, kamera gelince veri toplayıp modeli eğiteceğiz.",
        stages: [
            { label: 'Görüntü', nodes: [{ name: 'RGB kamera', icon: 'eye' }, { name: '850 nm NIR kamera', icon: 'scan' }] },
            { label: 'Ön işleme', nodes: [{ name: 'OpenCV kalibrasyon', logo: 'opencv' }, { name: 'Karolara bölme', icon: 'table' }] },
            { label: 'Analiz', nodes: [{ name: 'YOLO11n', logo: 'yolo' }, { name: 'PatchCore (yedek)', icon: 'search' }, { name: 'Homografiyle genişlik', icon: 'scan' }] },
            { label: 'Karar', nodes: [{ name: 'Kabul, red, incele', icon: 'check' }] },
            { label: 'Aktarım', nodes: [{ name: 'Modbus TCP ile PLC', icon: 'plug' }] },
        ],
        band: { label: 'Yazılım', nodes: [{ name: 'React arayüz', icon: 'cube' }, { name: 'FastAPI', icon: 'flow' }, { name: 'Python', logo: 'python' }] },
    },
    'bu-site-ve-makapaka': {
        text: 'Şablon kullanmadan sıfırdan tasarladığım kişisel sitem. Proje hikâyelerini, okuduğum makaleler üzerine notlarımdan oluşan bir blogu ve benimle ilgili soruları cevaplayan Gemini tabanlı asistan makapakayı içeriyor. Asistan akışlı yanıt veriyor, yüklenen dosyaları okuyabiliyor ve yalnızca portfolyodaki gerçek bilgilere dayanarak cevaplıyor.',
        stages: [
            { label: 'Arayüz', nodes: [{ name: 'React', icon: 'cube' }, { name: 'TypeScript', icon: 'text' }] },
            { label: 'Sunucu', nodes: [{ name: 'Netlify Functions', icon: 'flow' }] },
            { label: 'Model', nodes: [{ name: 'Gemini', icon: 'brain' }] },
            { label: 'Sonuç', nodes: [{ name: 'Akışlı yanıt', icon: 'chat' }, { name: 'Dosya okuma', icon: 'doc' }] },
        ],
        band: { label: 'İçerik', nodes: [{ name: 'Proje hikâyeleri', icon: 'book' }, { name: 'Makale notları', icon: 'doc' }] },
    },
};

// Yarışmalarım'daki TEKNOFEST, Teknofest hikâyesinin şemasını kullanır
const ALIAS: Record<string, string> = { teknofest: 'teknofest-saglikta-yapay-zeka' };
export const archFor = (id: string): Arch | undefined => ARCH[ALIAS[id] ?? id];
