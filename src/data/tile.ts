export type Tile = {
    id: string;
    logo?: string;
    note: string;      // sağ üstteki küçük yazı: durum ya da tür
    lead?: string;     // büyük yazılan sonuç (yarışmalarda)
    org?: string;
    name: string;
    text: string;
    to: string;        // /... site içi sayfa, https://... yeni sekme
};
