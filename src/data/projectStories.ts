import type { BlogBlock } from './readings';
import type { AreaId } from './areas';

/* Proje hikâyeleri: her projenin ayrı bir sayfası var (blog gibi). Listede
   önce kart, içeride üstte başlık ve künye (kategori, görev, veri, ölçüt,
   sonuç), ardından hikâye: sorun, dönüm noktası, çözüm, sonuç, öğrendiklerim.
   İçerik blog yazılarıyla aynı blokları kullanır (tablo, akış, görsel...).
   content'i olmayan projeler listede "hikâyesi yakında" olarak durur. */

export type ProjectStory = {
    id: string;
    title: string;
    kicker: string;          // kartın üstündeki kısa etiket (örn. TEKNOFEST · 2026)
    org: string;             // başlığın altındaki satır
    year: number;
    tags: string[];
    status?: string;         // Finalist, Canlıda, Aktif kullanımda...
    category: 'Yarışma' | 'İş' | 'Kişisel';
    area: AreaId;            // projeler sayfasındaki alan (ikon ve renk buradan)
    name: string;            // projeler listesindeki ve menüdeki ad
    summary: string;         // projeler listesinde adın altındaki açıklama (ne olduğu)
    quote: string;           // kartta serif alıntı olarak duran tek cümlelik özet
    headline: string;        // kartın üstündeki teknik, kapsayıcı başlık
    subhead: string;         // başlığın altındaki küçük başlık
    short: string;           // kartın altındaki kısa proje adı
    logo?: string;           // varsa adın solunda küçük logo
    cover?: string;
    coverAlt?: string;
    excerpt: string;
    meta: { label: string; value: string }[];
    links?: { label: string; url: string }[];
    content?: BlogBlock[];
};

export const projectStories: ProjectStory[] = [
    {
        id: 'teknofest-saglikta-yapay-zeka',
        summary: "DNA'daki tek nükleotid değişimlerinin hastalık yapıcı mı zararsız mı olduğunu tahmin eden modeller kurduk. Dört hastalık paneli için LightGBM, XGBoost ve CatBoost topluluğu eğittik. Test verisinin ters dağılımda geleceğini fark edip karar eşiğini yeniden seçtik, ortalamayı 0.563'ten 0.685'e çıkarıp finale kaldık.",
        name: 'Teknofest Sağlıkta Yapay Zeka: Gen Mutasyonu Tahmini',
        area: 'makine-ogrenmesi',
        title: 'Teknofest Sağlıkta Yapay Zeka: 0.94 bir yanılsamaydı',
        kicker: 'TEKNOFEST · 2026',
        org: 'TEKNOFEST 2026 · Sağlıkta Yapay Zeka',
        year: 2026,
        tags: ['Genomik', 'Sınıflandırma', 'LightGBM', 'XGBoost', 'CatBoost'],
        status: 'Finalist',
        category: 'Yarışma',
        headline: 'Genomik Varyant Sınıflandırma',
        subhead: 'Gradient boosting topluluğu ve test dağılımına göre eşik',
        short: 'Teknofest Sağlıkta Yapay Zeka',
        logo: '/icons/comp/teknofest.png',
        quote: 'Rapordaki 0.94’ün gerçek test koşulunda 0.49 olduğunu fark ettik ve modeli o noktadan baştan kurduk.',
        excerpt:
            'DNA varyantlarının hastalık yapıcı mı zararsız mı olduğunu tahmin eden modellerle finale kaldık. Sonra test verisinin eğitim verisinin tam tersi dağılımda geleceğini öğrendik ve 0.94 görünen skorlarımızın gerçekte 0.49 olduğunu fark ettik. Bu sayfa, modeli o noktadan baştan nasıl kurduğumuzun hikâyesi.',
        meta: [
            { label: 'Kategori', value: 'Sağlıkta Yapay Zeka' },
            { label: 'Görev', value: 'Varyant sınıflandırma: patojenik (1) ya da benign (0)' },
            { label: 'Veri', value: '4 panel: MASTER (2931 satır), KANSER, CFTR (111 satır), PAH' },
            { label: 'Ölçüt', value: 'Panel başına F1, dört panelin ortalaması' },
            { label: 'Modeller', value: 'LightGBM, XGBoost, CatBoost, lojistik regresyon' },
            { label: 'Sonuç', value: 'Finalist · panel ortalaması 0.563 → 0.685' },
        ],
        content: [
            { type: 'h2', text: 'Başlangıç: her şey yolunda görünüyordu' },
            {
                type: 'p',
                text: 'Görevimiz, DNA’daki bir varyantın (mutasyonun) hastalık yapıcı yani patojenik mi, yoksa zararsız yani benign mi olduğunu tahmin etmekti. Veri dört ayrı panel halinde geliyordu: genel MASTER paneli, kanser genleri, CFTR (kistik fibrozis) ve PAH. Her panel için ayrı model istendi ve sıralama dört panelin F1 ortalamasıyla yapılacaktı.',
            },
            {
                type: 'p',
                text: 'Rapor aşamasında modellerimiz 0.93 ile 0.97 arası AUPRC alıyordu, F1 değerlerimiz 0.90’ın üstündeydi ve finale kaldık. Kâğıt üzerinde her şey çok iyi görünüyordu.',
            },

            { type: 'h2', text: 'Dönüm noktası: 40 dakikalık bir toplantı' },
            {
                type: 'p',
                text: 'Finalden önce yarışma ekibinin yaptığı resmi soru cevap toplantısını baştan sona yazıya döktük ve her kuralı modeldeki karşılığıyla eşleştirdik. Toplantıda üç ayrı yerde aynı şey söylendi: eğitim verisinde varyantların yaklaşık %80’i patojenikti, ama test verisinde bu oran yaklaşık %20 olacaktı.',
            },
            { type: 'quote', text: 'Test setinde yaklaşık %20 patojenik %80 benign olacak. Ona göre hazırlanmanızı tavsiye ediyorum.' },
            {
                type: 'p',
                text: 'Bu tek cümle her şeyi değiştirdi. Çünkü F1 bir modelin tek başına özelliği değil, model ile test verisinin sınıf dağılımının ortak özelliği. Hiçbir şey öğrenmeyen, her varyanta “patojenik” diyen bir model bile %80 patojenik veride 0.889 F1 alıyor. Aynı modellerimizi hiç değiştirmeden %20 dağılımında ölçtüğümüzde eski MASTER şampiyonumuz 0.934’ten 0.487’ye, PAH şampiyonumuz 0.936’dan 0.436’ya düştü. Her şeye “patojenik” diyen model ise 0.333’e indi. %20 dağılımda 0.94 almak için 0.985 specificity gerekiyordu; bu alanda böyle bir değer gerçekçi değil.',
            },
            {
                type: 'p',
                text: 'Yani raporumuzdaki 0.94’ler beceriyi değil, eğitim verisinin dağılımını ölçüyordu. Eşiğini eğitim dağılımına göre bırakan takımların finalde 0.45 ile 0.55 arasında kalacağını tahmin ettik. Hedefimiz artık yüksek bir sayı değil, gerçek test koşulunda o farkı açmaktı.',
            },

            { type: 'h2', text: 'Önce kurallar: kendimizi kandırmamak' },
            {
                type: 'p',
                text: 'Bu kadar küçük panellerde (CFTR’de yalnızca 21 benign örnek vardı) neredeyse her fikir bir ölçümde iyi görünebiliyordu. Bu yüzden herhangi bir değişikliği denemeden önce karar kurallarımızı yazdık:',
            },
            {
                type: 'ordered',
                items: [
                    'Bir fikir “nested F1” ile kazanmalı: eşik iç katlarda seçilir, skor dış katta ölçülür. Eşiği seçtiğin veride skor ölçmek CFTR’de sonucu 20 puana kadar şişiriyordu.',
                    'Her fikir birden çok CV tohumunda ölçülmeli ve tohumların en az %80’inde kazanmalı.',
                    'Kazanan fikir koda ölçümüyle birlikte yazılır; kaybeden fikir de neden kaybettiğiyle birlikte yazılır, böylece kimse aynı denemeyi tekrar açmaz.',
                ],
            },
            {
                type: 'callout',
                variant: 'info',
                label: 'Neden bu kadar katı?',
                text: 'Bir fikir 6 tohumda +0.012 kazandırıyor görünürken 12 tohumda −0.008’e döndü, yani işaret değiştirdi. Bu kurallar birçok umut verici fikri eledi ama iki kez bizi gerçek bir hatadan kurtardı.',
            },

            { type: 'h2', text: 'Çözüm: modeli baştan kurmak' },

            { type: 'h3', text: '1. Eşiği test dağılımına göre seçmek' },
            {
                type: 'p',
                text: 'Modelin eğitim sırasında görmediği veri üzerindeki tahminlerini (OOF) test dağılımına göre yeniden ağırlıklandırdık ve karar eşiğini buna göre seçtik. Yetkili “yaklaşık %20” dediği için tek bir noktaya değil, %15, %20, %25 ve %30’luk bir banda göre seçtik. Ölçtük: eşiği bu bant içinde hangi orana göre kurarsak kuralım ortalama F1 neredeyse aynı kalıyordu; asıl kayıp, eşiği eğitim dağılımına göre bırakmaktı. Tek başına en büyük kazanç buradan geldi: +0.091.',
            },
            {
                type: 'p',
                text: 'Alternatif olarak “en yüksek skorlu %R’yi patojenik say” şeklinde yüzdelik eşik de denedik. %20’de biraz daha iyiydi ama gerçek oran %50 çıkarsa skoru 0.22 puana kadar düşürüyordu. Küçük bir kazanç için bu riski almadık.',
            },

            { type: 'h3', text: '2. Küçük panelleri MASTER ile beslemek' },
            {
                type: 'p',
                text: 'F1 panel başına ortalandığı için 111 satırlık CFTR, 2931 satırlık MASTER kadar değerliydi. Ama CFTR’de yalnızca 21 benign örnek vardı ve model benign sınıfını öğrenemiyordu. Küçük panellerin eğitim katlarına MASTER satırlarını ekledik; doğrulama katı her zaman saf panel verisi kaldı ve sızıntı olmasın diye panelde geçen varyantları MASTER havuzundan çıkardık. Bunu her panele körü körüne uygulamadık, ölçerek karar verdik: CFTR 0.566’dan 0.731’e çıktı, ama aynı yöntem KANSER’i 0.723’ten 0.687’ye, PAH’ı 0.562’den 0.533’e düşürüyordu. Hepsine uygulasaydık iki panelde puan kaybedecektik; bu yüzden yalnızca kazandırdığı yerde kullandık.',
            },

            { type: 'h3', text: '3. Verideki gizli hataları bulmak' },
            {
                type: 'p',
                text: 'Eski modelde 334 kolonun hepsi “allel frekansı” sayılıyordu. Tek tek baktığımızda 77’sinin aslında yalnızca 0 ve 1 içeren bayrak kolonları olduğunu gördük. Bu yüzden en önemli sanılan frekans özelliği satırların %88.8’inde tam olarak 1.0 çıkıyordu, yani hiçbir şey ölçmüyordu. Üstüne bu özelliğe “frekans arttıkça benign” diye bir monotonluk kısıtı konmuştu, oysa veride ilişki tam tersi yöndeydi. Model veriye ters bir kuralla eğitiliyordu.',
            },
            {
                type: 'p',
                text: 'Kolonları frekans, bayrak ve sayım diye üçe ayırdık, frekans özetlerini yalnızca 0 ile 1 arasındaki gerçek değerlerden hesapladık ve monotonluk kısıtlarını dört panelde de aynı yönde çıkan korunmuşluk kolonlarına taşıdık.',
            },

            { type: 'h3', text: '4. Farklı hatalar yapan bir model eklemek' },
            {
                type: 'p',
                text: 'LightGBM, XGBoost ve CatBoost yapısal olarak aynı şeyi yapıyor; hataları da örtüşüyor. Topluluğa doğrusal bir model olan lojistik regresyonu ekledik. Tek başına çok daha kötüydü (CFTR’de 0.52, üç ağaç modeli 0.75), ama farklı hatalar yaptığı için topluluğa CFTR’de 6 tohumun 6’sında, PAH’ta 6’nın 5’inde kazandırdı. Daha fazla ağaç modeli eklemek ise ters tepti: ExtraTrees ve RandomForest CFTR’yi 0.043 düşürdü.',
            },

            { type: 'h3', text: '5. Yarışma günü için sağlamlık' },
            {
                type: 'p',
                text: 'Yarışma gününde donanım verilmeyecek ve süre kısa olacaktı. Özellik şemasını bir kez öğrenip dosyaya dondurduk, böylece test verisi biraz farklı gelse bile sessizce farklı özellikler üretilmiyor. Eğitimde görülmemiş bir kategori gelirse sistem çökmek yerine onu “bilinmeyen” olarak işaretliyor. Yarışma günü yalnızca tek bir dosya çalışıyor ve dört panelin tahminini yaklaşık 25 saniyede üretiyor.',
            },
            {
                type: 'pipeline',
                steps: [
                    { label: 'Test dosyaları', sub: '4 panel, etiketsiz' },
                    { label: 'Donmuş şema', sub: '394 özellik' },
                    { label: 'Topluluk', sub: '3 ağaç modeli ve lojistik' },
                    { label: 'Bant eşiği', sub: '%15 ile %30 arası' },
                    { label: 'Tahmin', sub: '0 ya da 1, panel başına' },
                ],
                note: 'Eşik ve modeller eğitimde bir kez seçilip pakete yazılıyor; yarışma günü hiçbir şey yeniden eğitilmiyor.',
            },

            { type: 'h2', text: 'Sonuç' },
            {
                type: 'p',
                text: 'Puanın yolculuğu adım adım şöyle oldu: eski model 0.563 ile başladı. Eşiği test dağılımına göre seçmek ve özellik düzeltmeleri 0.654’e, hiperparametre ayarı 0.667’ye, lojistik regresyonla çeşitlilik 0.677’ye, K-Means özellikleri, Optuna ve panel başına en iyi model seçimi de 0.685’e taşıdı. İlk sayı holdout ölçümünden, diğerleri nested CV’den geliyor; birebir karşılaştırılabilir değiller ama aradaki fark bu belirsizlikten büyük.',
            },
            {
                type: 'p',
                text: 'Son pakette her panele en iyi iş yapan modeli atadık: MASTER ve KANSER’de topluluk, CFTR’de XGBoost (0.836), PAH’ta CatBoost (0.588). Dört panelin ortalaması, hiçbir şekilde ezber yapmadan ölçülen 0.685 oldu. Sayı 0.94’ten küçük görünüyor; ama bu sefer gerçek test koşulunda ölçülmüş bir sayı.',
            },

            { type: 'h2', text: 'Öğrendiklerim' },
            {
                type: 'list',
                items: [
                    'Bir skor, ölçüldüğü dağılımdan bağımsız değildir. Model kurmadan önce test koşulunu anlamak, en iyi modelden daha çok puan kazandırdı.',
                    'Kuralları okumak da veri bilimi. 40 dakikalık bir toplantıyı yazıya dökmek, haftalarca yapılan model ayarından daha değerli çıktı.',
                    'Küçük veride tek bir ölçüme güvenilmez. Çok tohumlu ve nested ölçüm, yanlış pozitif bulguları ayıklamanın tek yolu.',
                    'Reddedilen fikirleri nedeniyle birlikte yazmak, takımın aynı yanlışa iki kez düşmesini engelliyor.',
                ],
            },
        ],
    },
    {
        id: 'kurumsal-data-lakehouse',
        summary: "İhlas Holding iştiraklerinin veritabanlarında, Excel ve PDF dosyalarında dağınık duran veriyi tek bir platformda topladım. Veri SeaTunnel ile çekiliyor, Airflow ile işleniyor, Iceberg katmanlarından geçip dbt ile modelleniyor. Trino ile tek yerden sorgulanıyor ve herkes yalnızca rolünün izin verdiği veriyi görüyor.",
        name: 'Kurumsal Data Lakehouse',
        area: 'veri-muhendisligi',
        title: 'Kurumsal Data Lakehouse',
        kicker: 'İhlas Holding · 2026',
        org: 'İhlas Holding',
        year: 2026,
        tags: ['Veri Mühendisliği', 'Iceberg', 'Trino', 'Airflow'],
        status: 'Aktif kullanımda',
        category: 'İş',
        headline: 'Data Lakehouse Mimarisi',
        subhead: 'Iceberg, Trino ve rol bazlı yetkilendirme',
        short: 'Kurumsal Data Lakehouse',
        logo: '/icons/comp/ihlas.png',
        quote: 'İştiraklerin dağınık verisini tek bir yerde topladık; artık herkes yalnızca rolünün izin verdiği veriyi görüyor.',
        excerpt: 'İştiraklerin dağınık verisini tek bir güvenilir platformda toplayan, rol bazlı yetkiyle sorgulanabilen lakehouse.',
        meta: [],
    },
    {
        id: 'kurumsal-ai-agent-platformu',
        summary: "Şirkette herkesin takip ettiği KPI'lara göre kendi yapay zeka agent'ını kurup kişiselleştirebildiği platform. Agent'lar Data Lakehouse'taki veriyi analiz edip grafikleri sohbetin içinde çiziyor ve kişisel panolara kaydediyor. LangGraph ve MCP üzerine kurulu, her sorguyu kullanıcının kendi yetkisiyle yapıyor.",
        name: 'Kurumsal AI Agent Platformu',
        area: 'llm',
        title: 'Kurumsal AI Agent Platformu',
        kicker: 'İhlas Holding · 2026',
        org: 'İhlas Holding',
        year: 2026,
        tags: ['LLM', 'Agent', 'MCP', 'LangGraph'],
        status: 'Aktif kullanımda',
        category: 'İş',
        headline: 'Çok Ajanlı LLM Platformu',
        subhead: 'LangGraph, MCP ve kişiye özel KPI agentları',
        short: 'Kurumsal AI Agent Platformu',
        logo: '/icons/comp/ihlas.png',
        quote: 'Çalışanlar kendi takip ettikleri KPI’lara göre agent kuruyor ve şirket verisini kendi yetkileriyle sorguluyor.',
        excerpt: 'Çalışanların kendi KPI’larına göre agent kurup şirket verisini kendi yetkileriyle sorguladığı platform.',
        meta: [],
    },
    {
        id: 'cok-dilli-belge-ocr',
        summary: "Arvasis'te bir ilaç fabrikası için reçetelerin hangi dilde yazıldığını bulan sistemi geliştirdim. Sayfayı OCR ile okumak yerine kelimeleri YOLOv11m ile birer nesne gibi tespit edip dillerini sınıflandırdım, eğitim için her dilden sentetik veri ürettim. Sistem 65 dilde %85'in üzerinde doğrulukla hâlâ kullanılıyor.",
        name: 'Çok Dilli Belge OCR',
        area: 'goru',
        title: 'Çok Dilli Belge OCR',
        kicker: 'Arvasis · 2025',
        org: 'Arvasis',
        year: 2025,
        tags: ['Görüntü İşleme', 'YOLO', 'OpenCV'],
        status: 'Aktif kullanımda',
        category: 'İş',
        headline: 'Nesne Tespitiyle Dil Tanıma',
        subhead: 'YOLOv11m ile 65 dilde kelime düzeyinde tespit',
        short: 'Çok Dilli Belge OCR',
        logo: '/icons/comp/arvasis.png',
        quote: 'Tüm sayfayı okumak yerine kelimeleri birer nesne gibi bulduk; sistem 65 dilde %85’in üzerinde doğrulukla çalışıyor.',
        excerpt: 'Reçetelerdeki her kelimenin dilini 65 dilde nesne tespitiyle bulan sistem.',
        meta: [],
    },
    {
        id: 'bu-site-ve-makapaka',
        summary: "Şablon kullanmadan sıfırdan tasarladığım kişisel portfolyo sitem. Proje hikâyelerini, okuduğum makalelerden notlarımı ve benimle ilgili soruları cevaplayan Gemini tabanlı asistan makapakayı içeriyor. Makapaka akışlı yanıt veriyor, yüklenen dosyaları okuyor ve yalnızca portfolyodaki gerçek bilgilere dayanıyor.",
        name: 'Kişisel Portfolyo Sitem',
        area: 'llm',
        title: 'Bu Site ve Makapaka',
        kicker: 'Kişisel · 2026',
        org: 'Kişisel proje',
        year: 2026,
        tags: ['LLM', 'React', 'Gemini'],
        status: 'Canlıda',
        category: 'Kişisel',
        headline: 'LLM Tabanlı Portfolyo Asistanı',
        subhead: 'Gemini, akışlı yanıt ve dosya okuma',
        short: 'Bu Site ve Makapaka',
        logo: '/icons/comp/makapaka.svg',
        quote: 'Ziyaretçilerin benimle ilgili her şeyi sorabildiği bir yapay zeka asistanıyla birlikte bu siteyi kurdum.',
        excerpt: 'Ziyaretçilerin benimle ilgili her şeyi sorabildiği yapay zeka asistanıyla birlikte bu portfolyo sitesi.',
        meta: [],
    },
    {
        id: 'mangala-botu',
        summary: "Geleneksel Türk oyunu mangalayı oynamayı kendi kendine öğrenen bir yapay zeka. Ajan hiçbir insan oyunu görmeden, AlphaZero ve PPO yöntemleriyle kendine karşı oynayarak strateji geliştiriyor. Her oyunun sonunda kazandıran ve kaybettiren hamlelerden ders çıkarıp bir sonraki oyunda daha iyi oynuyor.",
        name: 'Reinforcement Learning ile Mangala Bot',
        area: 'makine-ogrenmesi',
        title: 'Mangala Bot',
        kicker: 'Kişisel · 2026',
        org: 'Kişisel proje',
        year: 2026,
        tags: ['Pekiştirmeli Öğrenme', 'AlphaZero', 'PPO'],
        category: 'Kişisel',
        headline: 'Reinforcement Learning ile Mangala Botu',
        subhead: 'AlphaZero ve PPO ile kendi kendine oynayarak öğrenme',
        short: 'Mangala Bot',
        logo: '/icons/comp/mangala.svg',
        quote: 'Geleneksel mangala oyununu bir yapay zekaya AlphaZero ve PPO ile kendi kendine oynayarak öğrettim.',
        excerpt: 'Geleneksel mangala oyununu oynamayı öğrenen yapay zeka.',
        meta: [],
    },
];
