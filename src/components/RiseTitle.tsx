import { Fragment, type CSSProperties } from 'react';

/* Yeni tasarımdaki sayfaların iki satırlık başlığı: önce birinci satır kelime kelime,
   o oturunca soluk ikinci satır gelir. Süreler pages.css'te (--rise-*). */
const RiseTitle = ({ lines: [first, second] }: { lines: [string, string] }) => {
    const n = first.split(' ').length;
    const line = (text: string, from: number, turn: number) => text.split(' ').map((word, k) => (
        <Fragment key={k}>{k > 0 && ' '}<span className="ab-w" style={{ '--i': from + k, '--turn': turn } as CSSProperties}>{word}</span></Fragment>
    ));
    return (
        <h1 className="ab-xl ab-title" aria-label={`${first} ${second}`}>
            <span aria-hidden="true">{line(first, 0, 0)}</span>
            <span className="ab-sub" aria-hidden="true">{line(second, n, 1)}</span>
        </h1>
    );
};

export default RiseTitle;
