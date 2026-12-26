import { useLayoutEffect } from 'react';

// Yeni tasarımdaki sayfa: kenar 16 ve ince kaydırma çubuğu (pages.css). Boyamadan önce, sayfadan çıkınca geri
export const usePageFrame = () => useLayoutEffect(() => {
    document.documentElement.dataset.page = 'yeni';
    return () => { delete document.documentElement.dataset.page; };
}, []);
