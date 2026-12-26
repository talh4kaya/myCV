import { useState } from 'react';
import type { ChatAttachment } from './useChatbot';
import { ATTACH_ERROR_TEXT, MAX_FILES, MAX_TOTAL_BYTES, attachmentBytes, readAttachment } from '../services/attachment';

/* + ile eklenen dosyalar (görsel, PDF, metin; en fazla 4). Ana sayfadaki soru
   çubuğu ve sohbet penceresi aynı sınırları ve aynı uyarıları kullanır. */
export function useAttachments() {
    const [files, setFiles] = useState<ChatAttachment[]>([]);
    const [error, setError] = useState('');

    const pick = async (list: FileList | null) => {
        if (!list?.length) return;
        const next = [...files];
        let problem = '';
        for (const f of Array.from(list)) {
            if (next.length >= MAX_FILES) {
                problem = ATTACH_ERROR_TEXT.count;
                break;
            }
            const res = await readAttachment(f);
            if (typeof res === 'string') {
                problem = ATTACH_ERROR_TEXT[res];
                continue;
            }
            if (next.reduce((n, x) => n + attachmentBytes(x), 0) + attachmentBytes(res) > MAX_TOTAL_BYTES) {
                problem = ATTACH_ERROR_TEXT.total;
                continue;
            }
            next.push(res);
        }
        setFiles(next);
        setError(problem);
    };

    return {
        files,
        error,
        full: files.length >= MAX_FILES,
        pick,
        remove: (i: number) => setFiles((all) => all.filter((_, k) => k !== i)),
        clear: () => { setFiles([]); setError(''); },
        clearError: () => setError(''),
    };
}
