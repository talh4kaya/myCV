import { createContext, useContext } from 'react';

export type ThinkingStep = {
    text: string;
    // Modelin inceleyip elediği olasılık ("ruled out")
    ruledOut: boolean;
};

// Ziyaretçinin + ile eklediği dosya. data: base64 (sunucuya gider);
// preview: görsellerde sohbette gösterilen küçük resim (data URL).
export type ChatAttachment = {
    name: string;
    mime: string;
    data: string;
    preview?: string;
};

export type ChatMessage = {
    role: 'bot' | 'user';
    content: string;
    attachments?: Omit<ChatAttachment, 'data'>[];
    // Sadece Gemini'den gelen cevaplarda dolu
    thinking?: {
        steps: ThinkingStep[];
        startedAt: number;
        // Cevabın ilk parçası geldiği an dolar; o ana kadar "düşünüyor" gösterilir
        durationMs?: number;
    };
};

// ekranda bir yer, sol üst köşesiyle
export type Point = { left: number; top: number };

type ChatbotContextValue = {
    messages: ChatMessage[];
    isTyping: boolean;
    sendMessage: (text: string, attachments?: ChatAttachment[]) => Promise<void>;
    // yazılmakta olan cevabı durdurur
    stop: () => void;
    isChatOpen: boolean;
    openChat: () => void;
    closeChat: () => void;
    // makapaka topu: sohbetin topa dönüştüğü yer, top yoksa null (FloatingChat çizer)
    ball: (Point & { id: number }) | null;   // id: her dönüşüm yeni bir top
    // sohbeti, yüzünün ekrandaki yerinde topa dönüştürür
    shrinkChat: (face: DOMRect) => void;
};

export const ChatbotContext = createContext<ChatbotContextValue | undefined>(undefined);

export const useChatbot = () => {
    const ctx = useContext(ChatbotContext);
    if (!ctx) throw new Error('useChatbot must be used within ChatbotProvider');
    return ctx;
};
