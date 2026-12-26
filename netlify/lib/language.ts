/* Sorunun dilini modele açıkça söyler. Model bunu kendi seçince, içinde TÜBİTAK ya da
   TEKNOFEST geçen İngilizce sorulara Türkçe cevap veriyordu. Yalnızca emin olunan iki
   dil (Türkçe, İngilizce) burada tanınır; ötekileri model kendisi anlar. */
const TURKISH = new Set('ne nedir neler neden niye nasıl nasil kim kimdir kaç kac hangi hangisi nerede nereden mi mı mu mü midir mıdır var yok bir bu şu ve ile için icin hakkında hakkinda peki selam merhaba projesi projeleri projelerini yaptı yapti yapmış yaptılar aldı aldi biliyor çalışıyor calisiyor anlat anlatır söyle bilgi'.split(' '));
// Almancada ya da başka bir dilde de geçenler (was, in, of, do) bilerek yok
const ENGLISH = new Set("the what what's whats did does how why which who his are tell about where when can has have with and this that show give work worked built project projects he's is".split(' '));

const detect = (message: string): 'Turkish' | 'English' | null => {
  // Türkçe büyük harfler: I ı'ya, İ i'ye iner; İngilizce kelimeler için ayrıca düz küçültülür
  const words = (text: string) => text.match(/[\p{L}']+/gu) ?? [];
  const count = (list: string[], set: Set<string>) => list.filter((w) => set.has(w)).length;
  // ğ ve ı yalnızca Türkçede var; şirket adındaki sayılmaz
  const letters = /[ğı]/.test(message.replace(/Varlıklar/g, '')) ? 1 : 0;
  const turkish = count(words(message.toLocaleLowerCase('tr')), TURKISH) + letters;
  const english = count(words(message.toLowerCase().replace(/’/g, "'")), ENGLISH);
  if (turkish > english) return 'Turkish';
  if (english > turkish) return 'English';
  return null;
};

// Sorunun hemen ardından gider: başta duran dil kuralı uzun metnin arkasında unutuluyor
export const languageNote = (message: string) => {
  const language = detect(message);
  return language
    ? `(Note from the site, not from the visitor: write the thinking steps and the answer in ${language}.)`
    : "(Note from the site, not from the visitor: write the thinking steps and the answer in the language of the visitor's message above. Names like Talha, TÜBİTAK, TEKNOFEST or İhlas Holding do not count when you decide the language. Earlier turns do not count either.)";
};
