import type { AreaId } from './areas';

/* Yarışmalarım sayfasının verisi. Yarışmalar türüne göre dört bölümde
   durur (kind: süzgeç kartları ve listedeki bölüm başlıkları buradan).
   Her bölümün içinde sonuca göre sıralı: önce derece alınanlar, sonra
   finale kalınanlar, sonra katılınanlar (outcome). */

export type CompKind = 'girisim' | 'hackathon' | 'veri' | 'arastirma';
export type CompOutcome = 'derece' | 'final' | 'katilim';

/* yarışmada yapılan iş, Projeler sayfasında da proje olarak durur (ad ve
   alan buradan; açıklaması yarışmanın summary alanı) */
export type CompProject = { name: string; area: AreaId };

export type Competition = {
    slug: string;
    kind: CompKind;
    outcome: CompOutcome;
    logo: string;
    title: string;
    sub: string;
    summary: string;              // listede görünen açıklama; hepsi yaklaşık 300 karakter
    what: string;
    why: string;
    how: string;
    result: string;
    rank: string;                 // satırın üstündeki derece yazısı
    tier?: 'gold' | 'silver';     // verilirse derece metalik parıltıyla yazılır
    project?: CompProject;        // Projeler sayfasında görünsün diye
    logoText?: string;            // logo dosyası kötüyse resim yerine yazıyla gösterilir
};

/* yarışma türleri, sayfadaki sırasıyla */
export const COMP_KINDS: { id: CompKind; name: string; desc: string }[] = [
    { id: 'veri', name: 'Datathon', desc: 'Gerçek veri setleri üzerinde model kurup skorla sıralandığım veri bilimi yarışmaları.' },
    { id: 'arastirma', name: 'Araştırma', desc: 'Araştırma fikirlerimi proje önerisi olarak sunduğum TÜBİTAK programları.' },
    { id: 'hackathon', name: 'Ideathon & Hackathon', desc: 'Bir iki gün içinde bir fikri ekipçe çalışan bir prototipe dönüştürdüğüm yarışmalar.' },
    { id: 'girisim', name: 'Girişimcilik', desc: 'Teknik çözümü bir iş modeliyle birlikte jüriye ve sanayiye sunduğum girişim yarışmaları.' },
];

export const COMPETITIONS: Competition[] = [
    {
        slug: 'dataleague',
        project: { name: 'Data League: Sosyal Medyada Koordineli Bot Ağı Tespiti', area: 'veri-bilimi' },
        kind: 'veri',
        outcome: 'derece',
        logo: '/icons/comp/dataleague.png',
        rank: 'Türkiye 2.',
        tier: 'silver',
        title: 'Data League',
        sub: 'Üniversiteler Arası Data Yarışması',
        summary: "Sosyal medyada koordineli bot ağlarını ve yapay gündem oluşturan hesapları, etiketli veriye ihtiyaç duymadan yakalayan bir sistem geliştirdik. Isolation Forest üzerine kampanya hafızası ve 31 metin özelliği ekleyip 5 milyondan fazla postu analiz ettik. Üniversiteler arası yarışmada Türkiye ikincisi olduk.",
        what: '5 milyondan fazla sosyal medya postunda koordineli bot ağlarını ve yapay gündem oluşturma faaliyetlerini tespit eden denetimsiz bir sistem geliştirdik.',
        why: 'Sosyal medyadaki koordineli dezenformasyon kampanyaları kamuoyu algısını manipüle ettiğinden bu tür ağları etiketli veri gerektirmeden yakalamak istedik.',
        how: 'Isolation Forest algoritmasına TF-IDF tabanlı kampanya hafızası entegre ettik; 31 metin özelliği, çok dilli doğallık analizi ve AI içerik tespitiyle açıklanabilir bir mimari kurduk.',
        result: 'Üniversiteler arası yarışmada Türkiye ikincisi olduk.',
    },
    {
        slug: 'hsd',
        project: { name: 'HSD Ideathon: Doğal Afet Koordinasyon Uygulaması', area: 'veri-muhendisligi' },
        kind: 'hackathon',
        outcome: 'derece',
        logo: '/icons/comp/hsd.png',
        rank: 'İkincilik',
        tier: 'silver',
        title: 'HSD Ideathon',
        sub: 'Fikir & Prototip Yarışması',
        summary: "Afet anında kurumlar arasındaki veri iletişimi koptuğunda müdahale gecikiyor. Bu sorunu çözmek için kurumları ortak bir koordinasyon katmanında buluşturan bir yazılım fikri geliştirdik. Kullanıcı araştırması ve hızlı prototiplemeyle fikri çalışan bir demoya taşıdık ve HSD Ideathon'da ikinci olduk.",
        what: 'Doğal afet koordinasyonunu iyileştirmeye yönelik bir yazılım fikri geliştirip çalışan bir prototipe dönüştürdük.',
        why: 'Afet anında kuruluşlar arası veri iletişim kopukluğu müdahale süresini uzatıyor, bu sorunu çözen akıllı bir koordinasyon katmanı tasarlamak istedik.',
        how: 'Kullanıcı araştırması, hızlı prototipleme ve ekip sunumu aşamalarını kısa sürede tamamlayarak fikri somut bir demo ürüne taşıdık.',
        result: "HSD Ideathon'da 2. sırayı elde ettik.",
    },
    {
        slug: 'teknofest',
        kind: 'veri',
        outcome: 'final',
        logo: '/icons/comp/teknofest.png',
        rank: 'Finalist',
        tier: 'gold',
        title: 'TEKNOFEST Finalisti',
        sub: 'Sağlıkta Yapay Zeka, Mutasyon Tahmini',
        summary: "DNA'daki tek nükleotid değişimlerinin hastalık yapıcı mı zararsız mı olduğunu tahmin eden modeller kurduk. Dört hastalık paneli için LightGBM, XGBoost ve CatBoost topluluğu eğittik. Test verisinin ters dağılımda geleceğini fark edip karar eşiğini yeniden seçtik, ortalamayı 0.563'ten 0.685'e çıkarıp finale kaldık.",
        what: 'Dört farklı hastalık paneli için DNA dizilerindeki tek nükleotid varyantlarını sınıflandıran makine öğrenmesi modelleri geliştirdik.',
        why: 'Genetik varyantların klinik yorumlanması uzmanlık ve zaman gerektiriyor, bu süreci otomatikleştiren açıklanabilir bir karar destek aracı oluşturmak istedik.',
        how: 'LightGBM, XGBoost ve CatBoost ile ensemble yaklaşım kurduk; Optuna ile hiperparametre optimizasyonu, SHAP ile model açıklanabilirliği ve iki aşamalı karar eşiği stratejisi uyguladık.',
        result: 'Dört panelde 0.93 ile 0.97 arasında AUPRC skoru elde ettik ve TEKNOFEST Sağlıkta Yapay Zeka finaline kalmayı başardık.',
    },
    {
        slug: 'gfast',
        project: { name: 'GFAST: Sanayi için Kestirimci Bakım Sistemi', area: 'makine-ogrenmesi' },
        kind: 'girisim',
        outcome: 'final',
        logo: '/icons/comp/gfast.png',
        logoText: 'GFAST',
        rank: 'Finalist, son 10',
        title: 'GFAST',
        sub: 'Girişimcilik Yarışması',
        summary: "Üretim makinelerinin arızasını olmadan önce tahmin edecek, sanayi odaklı bir kestirimci bakım sistemi tasarladık. Sensör verisindeki anormallikleri yakalayacak yaklaşımı ve iş modelini hazırlayıp neyi nasıl yapacağımızı sunduk. Finale kalan son 10 takım arasına girip projeyi sanayi ortaklarına sunduk.",
        what: 'Üretim makinelerinin arızasını önceden tahmin eden, sanayi odaklı bir kestirimci bakım sistemi tasarladık.',
        why: 'Reaktif bakım anlayışı yüksek maliyet ve üretim kaybına yol açıyor; makine öğrenmesiyle arızaları önceden tespit eden proaktif bir çözüm sunmak istedik.',
        how: 'Sensör akışlarından anomali tespiti yapacak bir makine öğrenmesi yaklaşımı ve iş modeli tasarladık; modeli tam olarak geliştirmedik, yarışmada neyi nasıl yapacağımızı sunduk.',
        result: 'Final etabına kalan son 10 takım arasına girdik ve projeyi gerçek sanayi ortaklarına sunma fırsatı bulduk.',
    },
    {
        slug: 'tubitak',
        project: { name: 'TÜBİTAK 2209-A: Federe Öğrenme ile Veri Gizliliği', area: 'makine-ogrenmesi' },
        kind: 'arastirma',
        outcome: 'katilim',
        logo: '/icons/comp/tubitak-belge.svg',
        rank: 'Reddedildi',
        title: 'TÜBİTAK 2209-A',
        sub: 'Federe Öğrenme ile Veri Gizliliği',
        summary: "Sağlık ve finans gibi alanlarda veri kurum dışına çıkamadığı için ortak model eğitmek zor. Federe öğrenmeyle veriyi yerinde bırakıp yalnızca model güncellemelerini merkezde birleştiren bir proje önerisi hazırladık. TÜBİTAK 2209-A'ya sunduk; özgün bulunmadığı gerekçesiyle reddedildi.",
        what: 'Veriyi merkezde toplamadan model eğitmeyi mümkün kılan, federe öğrenme (federated learning) temelli bir veri gizliliği projesi hazırlayıp sunduk.',
        why: 'Sağlık ve finans gibi alanlarda veriler kurum dışına çıkamıyor; bu da ortak model eğitimini imkansız hale getiriyor. Veriyi yerinde bırakıp yalnızca öğrenmeyi paylaşan bir yaklaşımı denemek istedik.',
        how: 'Model kullanıcı cihazlarında/kurum içinde eğitilip yalnızca model güncellemeleri merkezde birleştiriliyor; ham veri hiçbir zaman paylaşılmıyor. Bu mimariyi proje önerisi olarak kurguladık.',
        result: "Projeyi TÜBİTAK 2209-A'ya sunduk; özgün bulunmadığı gerekçesiyle reddedildi.",
    },
    {
        slug: 'tubitak-2209b',
        project: { name: 'TÜBİTAK 2209-B: Kumaş Hatası Tespiti', area: 'goru' },
        kind: 'arastirma',
        outcome: 'katilim',
        logo: '/icons/comp/tubitak-belge.svg',
        rank: 'Değerlendirme aşamasında',
        title: 'TÜBİTAK 2209-B',
        sub: 'Kumaş Hatası Tespiti ve Genişlik Ölçümü',
        summary: "Tekstil fabrikasında kumaştaki leke, iplik kaçığı, delik ve kenar saçaklanmasını kamerayla otomatik bulan, aynı anda kumaşın genişliğini milimetre hassasiyetinde ölçen bir sistem tasarlıyoruz. Sonuç hattı yöneten PLC'ye gidiyor. Yazılım altyapısı hazır, kamera gelince modeli eğiteceğiz. Başvurumuz değerlendirmede.",
        what: 'Tekstil fabrikasında kumaştaki lekeleri, iplik kaçıklarını, delikleri ve kenar saçaklanmasını kamerayla otomatik bulan bir sistem tasarlıyoruz. Sistem aynı anda kumaşın genişliğini milimetre hassasiyetinde ölçüyor ve sonucu hattı yöneten kontrol cihazına (PLC) gönderiyor. Böylece hatalı kumaş, gözle kontrolü beklemeden hattan ayrılabiliyor.',
        why: 'Kumaş hataları bugün çoğunlukla gözle aranıyor. Bu hem yavaş hem de kişiye ve ışığa göre değişiyor; gözden kaçan her hata fire ve maliyet demek.',
        how: 'Normal bir kamerayla kızılötesi bir kamerayı birlikte kullanıp hataları YOLO tabanlı bir modelle bulmayı, genişliği ise kalibre edilmiş kamera görüntüsünden ölçmeyi planlıyoruz. Operatörün kullanacağı arayüz ve yazılım altyapısı hazır; kamera gelince veri toplayıp modeli eğiteceğiz.',
        result: 'Üç kişilik ekibimizle yürüttüğümüz projenin arayüzü ve yazılım altyapısı hazır, kamera gelince veri toplayıp modeli eğiteceğiz. TÜBİTAK 2209-B başvurumuz değerlendirme aşamasında.',
    },
    {
        slug: 'kaggle',
        kind: 'veri',
        outcome: 'katilim',
        logo: '/icons/comp/kaggle.png',
        rank: 'Aktif',
        title: 'Kaggle',
        sub: 'Veri Bilimi Yarışmaları',
        summary: "Farklı alanlardaki gerçek dünya veri setleriyle çok sayıda yarışmaya katıldım ve katılmaya devam ediyorum. Her yarışmada keşifçi analiz, özellik mühendisliği, model seçimi ve topluluk yöntemlerini sistematik biçimde uyguluyorum. Paylaştığım açık notebook'larla veri bilimi topluluğuna da katkı veriyorum.",
        what: "Farklı alanlarda gerçek dünya veri setleriyle çok sayıda yarışmaya katıldım ve aktif olarak katılmaya devam ediyorum.",
        why: 'Farklı problem türlerinde pratik deneyim kazanmak, yeni teknikleri hızla denemek ve küresel veri bilimcilerle rekabet ederek kendimi ölçmek istedim.',
        how: "EDA, feature engineering, model seçimi ve ensemble yöntemlerini sistematik biçimde uygulayarak çözümler geliştirdim; public kernel'larla topluluğa katkı sağladım.",
        result: 'Süregelen aktif katılım; her yarışmada portföye ve teknik birikime somut katkı sağlamaya çalışıyorum.',
    },
    {
        slug: 'btk',
        project: { name: 'BTK Hackathon: AjanPazar × FitAI Stil Danışmanı', area: 'llm' },
        kind: 'hackathon',
        outcome: 'katilim',
        logo: '/icons/comp/btk.svg',
        rank: 'Katılım',
        title: 'BTK Akademi 2026 Hackathon',
        sub: 'AjanPazar × FitAI',
        summary: "Online alışverişte doğru bedeni ve tarzı seçmeyi kolaylaştıran, Gemini API destekli bir stil danışmanı geliştirdik. Uygulama ürün açıklamalarını ve kullanıcı yorumlarını analiz edip beden önerisi çıkarıyor, ürünün kişinin tarzına uyup uymadığını söylüyor. BTK Akademi 2026 Hackathon'unda takım olarak yarıştık.",
        what: 'Kullanıcının seçtiği ürünü kişiliğiyle uyumlu mu diye analiz eden, stil ve beden tavsiyesi veren, Gemini API destekli bir dolap/stil danışmanı web uygulaması geliştirdik.',
        why: 'Online alışverişte doğru bedeni ve tarzı seçmek zor; ürün yorumlarından ve açıklamasından anlamlı öneri çıkaran akıllı bir asistan eksikliğini gidermek istedik.',
        how: 'Gemini API ile ürün açıklamalarını ve kullanıcı yorumlarını analiz ederek beden önerisi çıkaran, kullanıcının stil tercihiyle ürünü eşleştiren bir kullanıcı arayüzü tasarladık.',
        result: "BTK Akademi 2026 Hackathon'unda AjanPazar × FitAI projesiyle takım olarak yer aldık.",
    },
];
