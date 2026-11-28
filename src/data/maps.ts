import type { ArchNode } from './architecture';

/* Proje sayfasındaki mimari şema. Araştırmadan çıkan kurallar:
     - tek bir hikâye ve tek bir ayrıntı seviyesi (C4'teki "container" seviyesi)
     - ana akış tek yönde, soldan sağa düz oklarla; okların üstünde ne aktığı
     - sorumluluğa göre başlıklı gruplar (Uber'in Source / Writers / Readers'ı gibi)
     - platformun kendisi katman katman, depolama en altta (Uber'in Hudi şeması)
     - yardımcı ilişkiler kesik çizgiyle (Anthropic'in şemaları gibi), bir lejant
     - her kutuda teknolojinin adı ve logosu; renk yalnızca logolarda
   Yalnızca bildiğimiz şeyler yazılır. */

export type MapItem = { node: ArchNode; note?: string };
export type MapColumn = {
    title: string;
    items: MapItem[];
    tiers?: string[];        // katmanlı sütunda en üstte soldan sağa veri katmanları
    wide?: boolean;          // platformun kendisi: daha geniş sütun
    guarded?: boolean;       // alttaki denetim şeridine kesik çizgiyle bağlı
};
export type ProjectMap = {
    columns: MapColumn[];    // soldan sağa ana akış
    edges: string[];         // sütunlar arasındaki okların üstündeki yazı
    band: { title: string; items: MapItem[] };
    // şemanın altındaki başlıklı bölümler; şemanın üstündeki giriş projenin özetinden gelir
    story: { parts: { title: string; text: string }[] };
};

export const MAPS: Record<string, ProjectMap> = {
    'kurumsal-data-lakehouse': {
        columns: [
            {
                title: 'Kaynaklar',
                items: [
                    { node: { name: 'Veritabanları', icon: 'db' }, note: 'iştirak sistemleri' },
                    { node: { name: 'Excel', img: 'excel.svg' }, note: 'tablolar' },
                    { node: { name: 'PDF belgeler', img: 'pdf.svg' }, note: 'belgeler' },
                ],
            },
            {
                title: 'Veri alımı',
                items: [
                    { node: { name: 'SeaTunnel CDC', img: 'seatunnel' }, note: 'otomatik çekme' },
                    { node: { name: 'Airflow', logo: 'apacheairflow' }, note: 'düzenli işleme' },
                ],
            },
            {
                title: 'Lakehouse',
                wide: true,
                guarded: true,
                tiers: ['Bronze', 'Silver', 'Gold'],
                items: [
                    { node: { name: 'dbt', logo: 'dbt' }, note: 'modelleme' },
                    { node: { name: 'Iceberg', img: 'iceberg' }, note: 'tablo biçimi' },
                    { node: { name: 'SeaweedFS', img: 'seaweedfs' }, note: 'nesne depolama' },
                ],
            },
            {
                title: 'Sorgu',
                guarded: true,
                items: [
                    { node: { name: 'Trino', logo: 'trino' }, note: 'tek yerden SQL' },
                    { node: { name: 'Polaris', img: 'polaris' }, note: 'katalog' },
                ],
            },
            {
                title: 'Kullananlar',
                items: [
                    { node: { name: 'Ekipler', icon: 'hub' }, note: 'rolüne göre' },
                    { node: { name: 'LibreChat', img: 'librechat' }, note: 'AI Agent Platformu' },
                ],
            },
        ],
        edges: ['CDC, dosya', 'ham veri', 'SQL', 'sonuç'],
        band: {
            title: 'Yönetişim ve güvenlik',
            items: [
                { node: { name: 'OpenMetadata', img: 'openmetadata' }, note: 'hangi veri nerede' },
                { node: { name: 'Keycloak', logo: 'keycloak' }, note: 'kimlik' },
                { node: { name: 'Ranger', img: 'ranger' }, note: 'role göre erişim' },
            ],
        },
        story: {
            parts: [
                {
                    title: 'Veri alımı.',
                    text: "Kaynakların her biri farklı biçimde: tablolar, dosyalar, belgeler. Hepsini SeaTunnel ile çekiyorum. Veritabanlarında CDC kullanıyorum; her seferinde tabloyu baştan kopyalamak yerine yalnızca değişen satırlar geliyor. Bu işlerin ne zaman ve hangi sırayla çalışacağını Airflow belirliyor, böylece veri elle taşınmadan düzenli olarak güncelleniyor.",
                },
                {
                    title: 'Lakehouse.',
                    text: "Veri SeaweedFS'te dosya olarak duruyor, Iceberg bu dosyaları tablo olarak okunabilir hâle getiriyor. Iceberg açık bir tablo biçimi olduğu için aynı tabloları Trino gibi farklı motorlar ortak kullanabiliyor. Veri üç katmandan geçiyor: Bronze'da kaynaktan geldiği gibi ham, Silver'da temizlenmiş, Gold'da sorulara hazır. Katmanlar arasındaki dönüşümleri dbt ile SQL olarak yazdım; her dönüşüm kodda duruyor ve gerektiğinde baştan çalıştırılabiliyor.",
                },
                {
                    title: 'Sorgu.',
                    text: "Veriye Trino üzerinden SQL ile erişiliyor. Trino bütün tablolara tek bir yerden bakmayı sağlıyor, hangi tablonun nerede olduğunu da Polaris katalog tutuyor. Şirketteki ekipler veriyi buradan okuyor; AI Agent Platformu'ndaki agentlar da LibreChat üzerinden sorulan soruları bu veriyle cevaplıyor.",
                },
                {
                    title: 'Yönetişim ve güvenlik.',
                    text: "Bu kadar veri tek bir yerde toplanınca iki soru önem kazanıyor: hangi veri nerede ve kim neyi görebilir. İlkine OpenMetadata cevap veriyor; hangi tablonun nerede olduğunu ve ne içerdiğini katalogluyor. İkincisi için kullanıcılar Keycloak ile giriş yapıyor, Ranger da her kullanıcının yalnızca rolünün izin verdiği veriyi görmesini sağlıyor.",
                },
                {
                    title: 'Bugün.',
                    text: "Platform İhlas Holding'de aktif olarak kullanılıyor. Dağınık duran veri artık tek bir yerde, temizlenmiş olarak ve yetkiye göre erişilebilir şekilde duruyor.",
                },
            ],
        },
    },
    'kurumsal-ai-agent-platformu': {
        columns: [
            { title: 'Sohbet', items: [{ node: { name: 'LibreChat', img: 'librechat' }, note: 'kullanıcının ekranı' }] },
            { title: 'Model geçidi', items: [{ node: { name: 'LiteLLM', emoji: '🚅' }, note: 'modellere tek kapı' }] },
            { title: 'Agent', guarded: true, items: [{ node: { name: 'LangGraph', logo: 'langgraph' }, note: 'agent akışı' }, { node: { name: 'A2A', icon: 'link' }, note: 'agentlar arası' }] },
            {
                title: 'Araçlar (MCP)',
                wide: true,
                guarded: true,
                items: [
                    { node: { name: 'ContextForge', img: 'contextforge' }, note: 'MCP geçidi' },
                    { node: { name: 'Trino', logo: 'trino' }, note: 'lakehouse verisi' },
                    { node: { name: 'Cube', img: 'cube' }, note: 'metrikler' },
                    { node: { name: 'WeKnora RAG', icon: 'search' }, note: 'belge arama' },
                ],
            },
            { title: 'Sonuç', items: [{ node: { name: 'Superset', logo: 'apachesuperset' }, note: 'kişisel panolar' }] },
        ],
        edges: ['soru', 'çağrı', 'araç çağrısı', 'grafik, pano'],
        band: {
            title: 'İzleme ve yetki',
            items: [
                { node: { name: 'Langfuse', img: 'langfuse' }, note: 'her adımın izi' },
                { node: { name: 'Kullanıcı yetkisi', icon: 'key' }, note: 'işlem kişinin yetkisiyle' },
            ],
        },
        story: {
            parts: [
                { title: 'Agent.', text: "Agent'lar LangGraph ile çalışıyor ve modellere LiteLLM üzerinden erişiyor. Sohbet ekranı LibreChat; kullanıcı soruyu orada soruyor, cevabı ve grafiği orada görüyor." },
                { title: 'Araçlar.', text: "Agent'lar araçlara MCP üzerinden, ContextForge geçidinden bağlanıyor: Trino ile Lakehouse'taki veriyi sorguluyor, Cube ile tanımlı metriklere bakıyor, WeKnora ile belgelerde arama yapıyor." },
                { title: 'Yetki ve izleme.', text: "Her işlem kullanıcının kendi yetkisiyle yapılıyor; agent, kişinin göremeyeceği veriyi de göremiyor. Langfuse ile her adım izleniyor." },
            ],
        },
    },
    'cok-dilli-belge-ocr': {
        columns: [
            { title: 'Girdi', items: [{ node: { name: 'Reçete görseli', icon: 'doc' }, note: 'ilaç fabrikası' }] },
            { title: 'Ön işleme', items: [{ node: { name: 'OpenCV', logo: 'opencv' }, note: 'görüntüyü hazırlar' }] },
            { title: 'Dil tespiti', wide: true, items: [{ node: { name: 'YOLOv11m', logo: 'yolo' }, note: 'kelime bir nesne gibi' }] },
            { title: 'Çıktı', items: [{ node: { name: 'Kelimeler ve dilleri', icon: 'globe' }, note: '65 dil' }] },
        ],
        edges: ['görsel', 'görüntü', 'kutular'],
        band: {
            title: 'Eğitim',
            items: [
                { node: { name: 'Sentetik veri', icon: 'text' }, note: "dil başına 500'e yakın kelime" },
                { node: { name: 'Python', logo: 'python' }, note: 'eğitim kodu' },
            ],
        },
        story: {
            parts: [
                { title: 'Neden nesne tespiti?', text: 'Bütün sayfayı OCR ile okuyup sonra dilini bulmak çok uzun sürüyordu. Bunun yerine her kelimeyi bir nesne gibi ele aldım: model kelimenin yerini ve dilini tek adımda buluyor.' },
                { title: 'Veri seti.', text: "Gerçek reçetelerden her dil için yeterince örnek yoktu. 65 dilin her biri için 500'e yakın kelimeyle sentetik bir veri seti ürettim ve modeli bu veriyle eğittim." },
                { title: 'Model.', text: "YOLOv11'in n, m ve l boyutlarını aynı veri setiyle eğitip hız ve doğruluk açısından karşılaştırdım. Hız ve doğruluk dengesinde bizim için en uygunu m oldu." },
                { title: 'Bugün.', text: "Sistem 65 dilde %85'in üzerinde doğrulukla çalışıyor ve fabrika hâlâ aktif olarak kullanıyor." },
            ],
        },
    },
    'teknofest-saglikta-yapay-zeka': {
        columns: [
            {
                title: 'Veri',
                items: [
                    { node: { name: 'MASTER', icon: 'table' }, note: '2931 satır' },
                    { node: { name: 'KANSER', icon: 'table' }, note: 'panel' },
                    { node: { name: 'CFTR', icon: 'table' }, note: '111 satır' },
                    { node: { name: 'PAH', icon: 'table' }, note: 'panel' },
                ],
            },
            {
                title: 'Modeller',
                wide: true,
                items: [
                    { node: { name: 'LightGBM', icon: 'cube' }, note: 'gradient boosting' },
                    { node: { name: 'XGBoost', icon: 'cube' }, note: 'gradient boosting' },
                    { node: { name: 'CatBoost', icon: 'cube' }, note: 'gradient boosting' },
                    { node: { name: 'TabPFN', icon: 'brain' }, note: 'önceden eğitilmiş model' },
                    { node: { name: 'Lojistik regresyon', icon: 'flow' }, note: 'doğrusal model' },
                ],
            },
            { title: 'Ayar', items: [{ node: { name: 'Optuna', icon: 'key' }, note: 'hiperparametre' }, { node: { name: 'Karar eşiği', icon: 'tag' }, note: 'test dağılımına göre' }] },
            { title: 'Sonuç', items: [{ node: { name: 'Panel ortalaması', icon: 'check' }, note: '0.563 → 0.685' }] },
        ],
        edges: ['varyantlar', 'olasılıklar', 'karar'],
        band: {
            title: 'Açıklama ve ölçüm',
            items: [
                { node: { name: 'SHAP', icon: 'eye' }, note: 'modelin gerekçesi' },
                { node: { name: 'F1', icon: 'table' }, note: 'panel başına' },
                { node: { name: 'Python', logo: 'python' }, note: 'bütün kod' },
            ],
        },
        story: {
            parts: [
                { title: 'Görev.', text: "DNA'daki bir varyantın hastalık yapıcı mı, zararsız mı olduğunu tahmin ettik. Veri dört panel halinde geliyordu: MASTER, kanser, CFTR ve PAH. Her panele ayrı model kurduk; sıralama dört panelin F1 ortalamasıyla yapıldı." },
                { title: 'Değerlendirme.', text: "Raporda 0.93 ile 0.97 arası AUPRC alıyorduk. Finalden önce test verisinde patojenik oranın %80 değil yaklaşık %20 olacağını öğrendik; bu dağılımda MASTER 0.934'ten 0.487'ye düştü. Karar eşiğini %15 ile %30 arası bir banda göre seçtik ve her fikri nested F1 ile, birden çok tohumda ölçtük." },
                { title: 'Veri.', text: "334 kolonun 77'sinin aslında bayrak olduğunu bulup özellikleri frekans, bayrak ve sayım diye ayırdık. Küçük panelleri MASTER satırlarıyla besledik, ama yalnızca kazandırdığı yerde: CFTR 0.566'dan 0.731'e çıktı." },
                { title: 'Model.', text: "LightGBM, XGBoost, CatBoost ve TabPFN kullandık. Ağaç modellerinin hataları örtüştüğü için topluluğa farklı hatalar yapan lojistik regresyonu ekledik ve her panele en iyi sonucu veren modeli atadık. Tek bir dosya dört panelin tahminini yaklaşık 25 saniyede üretiyor." },
                { title: 'Sonuç.', text: "Panel ortalaması adım adım 0.563'ten 0.685'e çıktı. Sayı 0.94'ten küçük görünüyor, ama bu sefer gerçek test koşulunda ölçülmüş bir sayı." },
            ],
        },
    },
    'mangala-botu': {
        columns: [
            { title: 'Eğitim', items: [{ node: { name: 'AlphaZero', icon: 'brain' }, note: 'eğitim yöntemi' }, { node: { name: 'Kendine karşı', icon: 'box' }, note: 'yüz binlerce oyun' }] },
            { title: 'Model', items: [{ node: { name: 'Transformer', icon: 'hub' }, note: 'hamle ve değer' }] },
            { title: 'Hamle seçimi', items: [{ node: { name: 'Ağaç araması', icon: 'search' }, note: 'Monte Carlo' }] },
            { title: 'Oyun sonu', items: [{ node: { name: 'Oyun sonu tablosu', icon: 'table' }, note: '2,7 milyon pozisyon' }] },
            { title: 'Tarayıcı', items: [{ node: { name: 'ONNX modeli', icon: 'cube' }, note: 'ayrı bir worker' }] },
        ],
        edges: ['ağırlıklar', 'olasılıklar', '12 taş ve altı', 'tarayıcıda'],
        band: {
            title: 'Zorluk',
            items: [
                { node: { name: 'Kolay', icon: 'tag' } },
                { node: { name: 'Orta', icon: 'tag' } },
                { node: { name: 'Zor', icon: 'tag' } },
            ],
        },
        story: {
            parts: [
                { title: 'Nasıl karar veriyor?', text: 'Model AlphaZero yöntemiyle eğitildi. Her hamleden önce yüzlerce olası devamı deniyor; hangi dalın umut verici olduğunu bir Transformer ağı söylüyor.' },
                { title: 'Oyun sonu.', text: 'Kuyularda 12 ya da daha az taş kalınca önceden hesaplanmış 2,7 milyon pozisyonluk tabloya bakıyor. Bu noktadan sonra kusursuz oynuyor.' },
                { title: 'Siteye nasıl taşıdım?', text: "Eğitilen modeli ONNX biçimine çevirip siteye koydum. Tarayıcıda onnxruntime-web ile WebAssembly üzerinde, sayfayı dondurmasın diye ayrı bir worker'da çalışıyor. Oyun sonu tablosu sıkıştırılmış bir dosya olarak modelle birlikte geliyor; ikisi de yalnızca bu sayfa açılınca yükleniyor ve hamleler hiçbir sunucuya gitmiyor." },
                { title: 'Kurallar.', text: 'Kuyudaki taşları alıp ilkini aynı kuyuya bırakarak saat yönünün tersine dağıtırsın. Son taş hazinene düşerse tekrar oynarsın. Rakip kuyusunu çift yaparsan o taşlar senin olur. Son taş kendi boş kuyuna düşerse karşısındaki taşlarla birlikte alırsın. Bir tarafın kuyuları boşalınca oyun biter; kuyuları ilk boşalan, rakibin kuyularında kalan taşları da alır.' },
            ],
        },
    },
    'bu-site-ve-makapaka': {
        columns: [
            { title: 'Arayüz', items: [{ node: { name: 'React', icon: 'cube' }, note: 'sayfalar' }, { node: { name: 'TypeScript', icon: 'text' }, note: 'bütün kod' }] },
            { title: 'Sunucu', items: [{ node: { name: 'Netlify Functions', icon: 'flow' }, note: 'sohbet ucu' }] },
            { title: 'Model', items: [{ node: { name: 'Gemini', icon: 'brain' }, note: 'makapaka' }] },
            { title: 'Sonuç', items: [{ node: { name: 'Akışlı yanıt', icon: 'chat' }, note: 'yazıldıkça gelir' }, { node: { name: 'Dosya okuma', icon: 'doc' }, note: 'yüklenen dosyalar' }] },
        ],
        edges: ['soru', 'istek', 'yanıt'],
        band: {
            title: 'İçerik',
            items: [
                { node: { name: 'Proje hikâyeleri', icon: 'book' }, note: 'makapakanın kaynağı' },
                { node: { name: 'Makale notları', icon: 'doc' }, note: 'blog' },
            ],
        },
        story: {
            parts: [
                { title: 'makapaka.', text: "Sorular Netlify Functions üzerinden Gemini'ye gidiyor; cevap akış hâlinde, yazıldıkça geliyor. makapaka yüklenen dosyaları okuyabiliyor ve yalnızca portfolyodaki gerçek bilgilere dayanarak cevaplıyor." },
            ],
        },
    },
    dataleague: {
        columns: [
            { title: 'Veri', items: [{ node: { name: 'Postlar', icon: 'chat' }, note: '5 milyondan fazla' }] },
            { title: 'Özellikler', items: [{ node: { name: '31 metin özelliği', icon: 'text' } }, { node: { name: 'TF-IDF', icon: 'search' }, note: 'kampanya hafızası' }] },
            { title: 'Model', items: [{ node: { name: 'Isolation Forest', icon: 'hub' }, note: 'etiket gerektirmez' }] },
            { title: 'Analiz', items: [{ node: { name: 'Çok dilli doğallık', icon: 'globe' } }, { node: { name: 'İçerik tespiti', icon: 'brain' }, note: 'yapay zeka içeriği' }] },
            { title: 'Sonuç', items: [{ node: { name: 'Bot ağları', icon: 'link' }, note: 'açıklamalı karar' }] },
        ],
        edges: ['postlar', 'özellikler', 'şüpheliler', 'karar'],
        band: {
            title: 'Yaklaşım',
            items: [
                { node: { name: 'Etiketsiz öğrenme', icon: 'box' }, note: 'etiketli veri yok' },
                { node: { name: 'Açıklanabilirlik', icon: 'check' }, note: 'her kararın nedeni' },
            ],
        },
        story: {
            parts: [
                { title: 'Neden etiketsiz?', text: 'Koordineli kampanyaları etiketli veri gerektirmeden yakalamak istedik; bu yüzden olağandışı davranan hesapları Isolation Forest ile aradık.' },
                { title: 'Neye bakıyor?', text: "Isolation Forest'a TF-IDF tabanlı bir kampanya hafızası ekledik. Bunu 31 metin özelliği, çok dilli doğallık analizi ve yapay zeka içerik tespitiyle destekledik; sistem her kararının nedenini gösterebiliyor." },
                { title: 'Sonuç.', text: 'Üniversiteler arası yarışmada Türkiye ikincisi olduk.' },
            ],
        },
    },
    'tubitak-2209b': {
        columns: [
            { title: 'Görüntü', items: [{ node: { name: 'RGB kamera', icon: 'eye' }, note: 'renkli görüntü' }, { node: { name: 'NIR kamera', icon: 'scan' }, note: '850 nm kızılötesi' }] },
            { title: 'Ön işleme', items: [{ node: { name: 'OpenCV', logo: 'opencv' }, note: 'kalibrasyon' }, { node: { name: 'Karolara bölme', icon: 'table' }, note: 'küçük parçalar' }] },
            {
                title: 'Analiz',
                wide: true,
                items: [
                    { node: { name: 'YOLO11n', logo: 'yolo' }, note: 'kusur tespiti' },
                    { node: { name: 'PatchCore', icon: 'search' }, note: 'yedek yöntem' },
                    { node: { name: 'Homografi', icon: 'scan' }, note: 'genişlik, mm' },
                ],
            },
            { title: 'Karar', items: [{ node: { name: 'Karar', icon: 'check' }, note: 'kabul, red, incele' }] },
            { title: 'Aktarım', items: [{ node: { name: 'Modbus TCP', icon: 'plug' }, note: "hattın PLC'si" }] },
        ],
        edges: ['kareler', 'görüntü', 'sonuçlar', 'karar'],
        band: {
            title: 'Yazılım',
            items: [
                { node: { name: 'React', icon: 'cube' }, note: 'operatör ekranları' },
                { node: { name: 'FastAPI', icon: 'flow' }, note: 'arka uç' },
                { node: { name: 'Python', logo: 'python' }, note: 'analiz kodu' },
            ],
        },
        story: {
            parts: [
                { title: 'Kusurlar.', text: 'Dört kusur sınıfı arıyoruz: yağ ya da boya lekesi, atkı ya da çözgü kaçığı, delik ya da yırtık ve kenar saçaklanması. Görüntü karolara bölünüyor, YOLO11n her karoda kusurun yerini ve sınıfını buluyor; PatchCore yedek yöntem.' },
                { title: 'Genişlik ve karar.', text: "Kumaşın genişliği kenarlardan ve homografiyle milimetre cinsinden ölçülüyor. Her kare için kabul, red, inceleme ya da geçersiz kararı veriliyor ve Modbus TCP ile PLC'ye yazılıyor." },
                { title: 'Durum.', text: 'Arayüz ve arka uç iskeleti hazır; kamera gelince veri toplayıp modeli eğiteceğiz. TÜBİTAK 2209-B başvurumuz değerlendirme aşamasında.' },
            ],
        },
    },
    gfast: {
        columns: [
            { title: 'Veri', items: [{ node: { name: 'Sensör akışları', icon: 'flow' }, note: 'üretim makineleri' }] },
            { title: 'Yaklaşım', items: [{ node: { name: 'Anomali tespiti', icon: 'brain' }, note: 'makine öğrenmesi' }] },
            { title: 'Sonuç', items: [{ node: { name: 'Arıza tahmini', icon: 'check' }, note: 'arızadan önce' }] },
        ],
        edges: ['ölçümler', 'anomaliler'],
        band: {
            title: 'Sunum',
            items: [
                { node: { name: 'Proje önerisi', icon: 'doc' }, note: 'neyi nasıl yapacağımız' },
                { node: { name: 'İş modeli', icon: 'hub' }, note: 'sanayiye yönelik' },
            ],
        },
        story: {
            parts: [
                { title: 'Nasıl?', text: 'Sensör akışlarından anomali tespiti yapacak bir makine öğrenmesi yaklaşımı ve iş modeli tasarladık. Modeli tam olarak geliştirmedik; yarışmada neyi nasıl yapacağımızı sunduk.' },
                { title: 'Sonuç.', text: 'Finale kalan son 10 takım arasına girdik ve projeyi gerçek sanayi ortaklarına sunduk.' },
            ],
        },
    },
    tubitak: {
        columns: [
            { title: 'Kurumlar', items: [{ node: { name: 'Yerel veri', icon: 'db' }, note: 'kurumda kalır' }] },
            { title: 'Yerel eğitim', items: [{ node: { name: 'Model', icon: 'cube' }, note: 'kurumun içinde' }] },
            { title: 'Merkez', items: [{ node: { name: 'Birleştirme', icon: 'hub' }, note: 'yalnızca güncellemeler' }] },
            { title: 'Sonuç', items: [{ node: { name: 'Ortak model', icon: 'check' }, note: 'herkese geri döner' }] },
        ],
        edges: ['eğitim', 'güncelleme', 'yeni model'],
        band: {
            title: 'Gizlilik',
            items: [{ node: { name: 'Ham veri paylaşılmaz', icon: 'shield' }, note: 'yalnızca öğrenme paylaşılır' }],
        },
        story: {
            parts: [
                { title: 'Nasıl?', text: 'Model kurumların içinde eğitiliyor, merkezde yalnızca model güncellemeleri birleştiriliyor; ham veri hiçbir zaman paylaşılmıyor. Bu yapıyı proje önerisi olarak kurguladık.' },
                { title: 'Durum.', text: "Projeyi TÜBİTAK 2209-A'ya sunduk; özgün bulunmadığı gerekçesiyle reddedildi." },
            ],
        },
    },
    hsd: {
        columns: [
            { title: 'Sorun', items: [{ node: { name: 'Veri kopukluğu', icon: 'link' }, note: 'kurumlar arasında' }] },
            { title: 'Çözüm', items: [{ node: { name: 'Koordinasyon katmanı', icon: 'hub' }, note: 'kurumları buluşturur' }] },
            { title: 'Sonuç', items: [{ node: { name: 'Çalışan demo', icon: 'check' }, note: 'ideathonda ikinci' }] },
        ],
        edges: ['ihtiyaç', 'prototip'],
        band: {
            title: 'Süreç',
            items: [
                { node: { name: 'Kullanıcı araştırması', icon: 'search' } },
                { node: { name: 'Hızlı prototip', icon: 'cube' } },
                { node: { name: 'Ekip sunumu', icon: 'chat' } },
            ],
        },
        story: {
            parts: [
                { title: 'Nasıl?', text: 'Kullanıcı araştırması, hızlı prototipleme ve ekip sunumu aşamalarını kısa sürede tamamlayarak fikri çalışan bir demoya taşıdık.' },
                { title: 'Sonuç.', text: "HSD Ideathon'da ikinci olduk." },
            ],
        },
    },
    btk: {
        columns: [
            {
                title: 'Girdi',
                items: [
                    { node: { name: 'Ürün açıklaması', icon: 'doc' } },
                    { node: { name: 'Kullanıcı yorumları', icon: 'chat' } },
                    { node: { name: 'Kullanıcının tarzı', icon: 'tag' } },
                ],
            },
            { title: 'Model', items: [{ node: { name: 'Gemini API', icon: 'brain' }, note: 'metinleri analiz eder' }] },
            { title: 'Çıktı', items: [{ node: { name: 'Beden önerisi', icon: 'check' } }, { node: { name: 'Stil uyumu', icon: 'eye' } }] },
        ],
        edges: ['metinler', 'öneri'],
        band: {
            title: 'Uygulama',
            items: [{ node: { name: 'Web uygulaması', icon: 'globe' }, note: 'AjanPazar × FitAI' }],
        },
        story: {
            parts: [
                { title: 'Nasıl?', text: 'Uygulama ürün açıklamalarını ve kullanıcı yorumlarını Gemini API ile analiz edip beden önerisi çıkarıyor, ürünün kişinin tarzına uyup uymadığını söylüyor.' },
                { title: 'Sonuç.', text: 'Hackathona AjanPazar × FitAI projesiyle takım olarak katıldık.' },
            ],
        },
    },
};
