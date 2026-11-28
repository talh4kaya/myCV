import type { ChatAttachment } from '../components/useChatbot';

// makapakaya eklenebilecek dosyalar. Görseller tarayıcıda küçültülüp JPEG'e
// çevrilir (hem hızlı gider hem sunucu sınırına takılmaz); PDF ve metin
// dosyaları olduğu gibi base64 olarak gönderilir.
export const ACCEPT = 'image/png,image/jpeg,image/webp,application/pdf,text/plain,text/markdown,text/csv,.md,.txt,.csv';
export const MAX_FILE_BYTES = 3 * 1024 * 1024;
export const MAX_TOTAL_BYTES = 4 * 1024 * 1024;
export const MAX_FILES = 4;
const MAX_IMAGE_SIDE = 1400;

export type AttachError = 'type' | 'size' | 'read' | 'count' | 'total';

const TEXT_TYPES: Record<string, string> = { md: 'text/plain', txt: 'text/plain', csv: 'text/csv' };

const readAsDataUrl = (blob: Blob) =>
    new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(r.error);
        r.readAsDataURL(blob);
    });

const base64Of = (dataUrl: string) => dataUrl.slice(dataUrl.indexOf(',') + 1);

const shrinkImage = async (file: File): Promise<string> => {
    const url = URL.createObjectURL(file);
    try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
            const el = new Image();
            el.onload = () => resolve(el);
            el.onerror = reject;
            el.src = url;
        });
        const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.naturalWidth * scale);
        canvas.height = Math.round(img.naturalHeight * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('canvas');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg', 0.85);
    } finally {
        URL.revokeObjectURL(url);
    }
};

export const readAttachment = async (file: File): Promise<ChatAttachment | AttachError> => {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const isImage = /^image\/(png|jpeg|webp)$/.test(file.type);
    const isPdf = file.type === 'application/pdf' || ext === 'pdf';
    const textMime = TEXT_TYPES[ext] ?? (file.type === 'text/plain' || file.type === 'text/csv' ? file.type : undefined);

    if (!isImage && !isPdf && !textMime) return 'type';

    try {
        if (isImage) {
            const dataUrl = await shrinkImage(file);
            if (dataUrl.length * 0.75 > MAX_FILE_BYTES) return 'size';
            return { name: file.name, mime: 'image/jpeg', data: base64Of(dataUrl), preview: dataUrl };
        }
        if (file.size > MAX_FILE_BYTES) return 'size';
        const dataUrl = await readAsDataUrl(file);
        return { name: file.name, mime: isPdf ? 'application/pdf' : textMime!, data: base64Of(dataUrl) };
    } catch {
        return 'read';
    }
};

export const ATTACH_ERROR_TEXT: Record<AttachError, string> = {
    type: 'Bu dosya türü desteklenmiyor. Görsel, PDF veya metin dosyası ekleyebilirsin.',
    size: 'Dosya çok büyük, en fazla 3 MB olabilir.',
    read: 'Dosya okunamadı, başka bir dosya dene.',
    count: 'En fazla 4 dosya ekleyebilirsin.',
    total: 'Dosyaların toplamı çok büyük, en fazla 4 MB olabilir.',
};

// base64 uzunluğundan yaklaşık dosya boyutu
export const attachmentBytes = (a: ChatAttachment) => a.data.length * 0.75;
