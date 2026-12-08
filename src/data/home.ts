/* Ana sayfanın metinleri. Hem ana sayfa (src/pages/Home.tsx) hem de build
   sırasında yapay zeka ajanları için üretilen Markdown dosyaları
   (build/agentDocs.ts) buradan okur. */

// Projeler alanlarına göre kümelenmiş dört sütun (jaeyi'deki "Specialties" gibi).
// İsimler ve linkler GitHub'daki repolara göre; repo'su olan etikete tıklayınca
// GitHub'da açılır. Kurum içi projelerin (Lakehouse, Agent, OCR) repo'su yok.
const GH = 'https://github.com/talh4kaya/';
export const SPECIALTIES: { name: string; desc: string; projects: { label: string; href?: string }[] }[] = [
    {
        name: 'Veri mühendisliği',
        desc: 'Dağınık veriyi toplayan, temizleyen ve herkese yalnızca yetkisi olanı gösteren veri platformları.',
        projects: [
            { label: 'Kurumsal Data Lakehouse' },
            { label: 'Uçtan Uca Big Data Pipeline', href: GH + 'big-data-pipeline' },
            { label: 'Guardian-Flow: Uçtan Uca MLOps', href: GH + 'Data-Sci-end-to-end-MLops' },
        ],
    },
    {
        name: 'Yapay zekâ ajanları ve LLM',
        desc: 'Veriyle çalışan, soru cevaplayan ve kullanıcının yetkisiyle iş yapan LLM tabanlı sistemler.',
        projects: [
            { label: 'Kurumsal AI Agent Platformu' },
            { label: 'Kalem: Raporcu Agent', href: GH + 'kalem' },
            { label: 'Repo-Chat: Lokal Kod Asistanı (RAG)', href: GH + 'repo-chat' },
            { label: 'DSiyasi: Çok Ajanlı Siyasi Simülasyon', href: GH + 'dsiyasi' },
            { label: 'AI Search: Prompta Göre Ürün Önerisi', href: GH + 'AI--Search' },
            { label: 'makapaka: Bu Sitenin Asistanı', href: GH + 'myCV' },
        ],
    },
    {
        name: 'Makine öğrenmesi',
        desc: 'Tablo verisinden tahmin üreten, deney yöneten ve kendi kendine oynayarak öğrenen modeller.',
        projects: [
            { label: 'Mangala AI: AlphaZero ve PPO', href: GH + 'reinforcement-Learning-Mangala' },
            { label: 'Dönüşüm Optimizasyonu (Multi-Armed Bandit)', href: GH + 'conversion-optimizer' },
            { label: 'Promo-Pulse: Kampanya Uplift Analizi', href: GH + 'Promo-Pulse-Uplift' },
            { label: 'Home Credit Kredi Riski Analizi', href: GH + 'home-credit-analiz' },
            { label: 'ML Destekli Görsel Bileşen Editörü', href: GH + 'react-visual-editor-ml-project' },
            { label: 'TEKNOFEST Mutasyon Tahmini' },
            { label: 'Data League Dezenformasyon Tespiti' },
        ],
    },
    {
        name: 'Görüntü işleme',
        desc: 'Belgeleri ve görüntüleri okuyup dilini tespit eden, metne dönüştüren sistemler.',
        projects: [
            { label: 'Çok Dilli Belge OCR ve Dil Tespiti' },
            { label: 'Gazete Arşivi VLM OCR' },
        ],
    },
];

// Deneyimlerim yol haritası: soldan sağa, eskiden bugüne
export const ROADMAP: { label: string; org: string; role: string; when: string; text: string; current?: boolean; next?: boolean }[] = [
    {
        label: 'Arvasis',
        org: 'Arvasis Yazılım Danışmanlık',
        role: 'Makine Öğrenmesi Stajyeri',
        when: '2025',
        text: "Görüntü işleme ve nesne tespiti alanlarında çalıştım. 65 farklı dil için kelime seviyesinde dil tespiti yapabilen bir model geliştirdim. Standart Tesseract'ın yetersiz kaldığı çok dilli belgelerde YOLOv11 ile metin tespiti uygulayarak doğruluk oranını %40'tan %85'in üzerine çıkardım; gürültü temizleme, perspektif düzeltme ve veri çoğaltma gibi ön işleme adımlarını uyguladım.",
    },
    {
        label: 'Dijital Varlıklar',
        org: 'Dijital Varlıklar A.Ş.',
        role: 'Yazılım Mühendisi Stajyeri',
        when: '2026',
        text: "Türkiye Gazetesi'nin dijital arşivi için VLM tabanlı OCR modelleriyle çalıştım. Kurumsal bir yazılım için native RAG yapısı kurdum; PDF ve web verisini otomatik çıkarma, temizleme ve anlamlı parçalara bölme için bir veri işleme hattı geliştirdim. BGE-M3 ve Qdrant ile 400'den fazla doküman parçasını semantik aramaya hazır hale getirdim, iki katmanlı bir mükerrer tespit algoritmasıyla veri kalitesini artırdım.",
    },
    {
        label: 'İhlas Holding',
        org: 'İhlas Holding A.Ş.',
        role: 'Yapay Zekâ ve Veri Mühendisliği',
        when: '2026, devam ediyor',
        text: "Holdingin uçtan uca veri, yetki ve yapay zekâ platformunu kuruyorum. İştiraklerin verisini katmanlı bir lakehouse'ta topladım; satır, kolon ve belge düzeyinde merkezî yetkilendirmeyi kurdum. Üstüne, kullanıcının kendi yetkisiyle çalışan; MCP araçları, RAG ve A2A agent'larından oluşan kurumsal yapay zekâ katmanını geliştirdim.",
        current: true,
    },
    {
        label: 'Sıradaki',
        org: 'Sıradaki durak',
        role: 'Yeni projeler',
        when: 'Yakında',
        text: 'Yeni projelere ve iş birliklerine açığım. Veriyle ilgili çözmek istediğin bir problem varsa birlikte bakalım.',
        next: true,
    },
];

// Ana başlık (Notion'daki gibi kısa, en az iki satır, alta doğru uzayan
// piramit); tanıtım cümlesi altındaki açıklamada
export const HEADLINE = 'I turn raw data into intelligent AI solutions.';

// Kartın altındaki logo duvarı: katıldığım yarışmalar (Notion'daki müşteri logoları gibi)
export const HOME_COMPETITIONS = [
    { name: 'TEKNOFEST', rank: 'Finalist', medal: 'gold', logo: '/icons/comp/teknofest.png', desc: 'Sağlıkta Yapay Zeka kategorisinde DNA mutasyonlarını sınıflandıran modellerimizle 0.93 ile 0.97 arası AUPRC aldık ve finale kaldık.' },
    { name: 'Data League', rank: 'Türkiye 2.', medal: 'silver', logo: '/icons/comp/dataleague.png', desc: 'Sosyal medyadaki koordineli dezenformasyonu etiketsiz veriyle tespit eden sistemimizle 5 milyondan fazla postu analiz ettik.' },
    { name: 'GFAST', rank: 'Finalist, son 10', logo: '/icons/comp/gfast.png', desc: 'Kestirimci bakım projemizle final etabına kalan son 10 takım arasına girdik ve projeyi gerçek sanayi ortaklarına sunduk.' },
    { name: 'HSD Ideathon', rank: 'İkincilik', medal: 'silver', logo: '/icons/comp/hsd.png', desc: 'Afet koordinasyonu üzerine geliştirdiğimiz fikirle ikinci olduk.' },
    { name: 'TÜBİTAK 2209-A', rank: 'Reddedildi', logo: '/icons/comp/tubitak-belge.svg', desc: "Federe öğrenme projemizi TÜBİTAK 2209-A'ya sunduk; özgün bulunmadığı gerekçesiyle reddedildi." },
    { name: 'TÜBİTAK 2209-B', rank: 'Değerlendirme aşamasında', logo: '/icons/comp/tubitak-belge.svg', desc: 'Kumaştaki hataları kamerayla bulan görüntü işleme projemizi sunduk, değerlendirme aşamasında.' },
    { name: 'Kaggle', rank: 'Aktif', logo: '/icons/comp/kaggle.png', desc: 'Veri bilimi yarışmalarına düzenli olarak katılıp her yarışmada yeni bir şey öğreniyorum.' },
    { name: 'BTK Hackathon', rank: 'Katılım', logo: '/icons/comp/btk.svg', desc: "BTK Akademi 2026 Hackathon'unda AjanPazar ve FitAI projesiyle takım olarak yer aldık." },
];
