import { useCallback, useEffect, useRef, useState } from 'react';
import { type Board, type Player, DRAW, initialBoard, step, validMoves } from '../mangala/engine.ts';
import type { Level, WorkerIn, WorkerOut } from '../mangala/ai.worker.ts';

/* Mangala oyunu: AlphaZero ile eğitilen modele (makapaka) karşı, tarayıcıda.
   Oyun başlamadan tahta bulanık, üstünde oyun ayarları (zorluk, kim başlar).
   Mangala Bot'un proje sayfasında şemanın üstünde durur.
   Sen hep alttaki oyuncusun (kuyular 0-5, hazine 6, sağda).
   Yapay zeka üstte: kuyuları soldan sağa 12..7, hazinesi (13) solda.
   Taşlar saat yönünün tersine dağıldığı için bu yerleşim gerçek tahtayla aynı. */
const HUMAN: Player = 0;
const AI: Player = 1;

type Phase = 'idle' | 'human' | 'ai' | 'animating' | 'over' | 'error';

const LEVEL_LABEL: Record<Level, string> = { kolay: 'Kolay', orta: 'Orta', zor: 'Zor' };

/* hamlenin taş taş animasyonu için ara tahtalar: taşlar alınır, sonra birer birer bırakılır */
const sowFrames = (board: Board, player: Player, action: number): { board: Board; at: number }[] => {
    const b = board.slice();
    const k = (player === 0 ? 0 : 7) + action;
    const stones = b[k];
    let hand = stones === 1 ? 1 : stones - 1;
    b[k] = stones === 1 ? 0 : 1;
    const frames = [{ board: b.slice(), at: k }];
    let pos = k;
    while (hand > 0) {
        pos = (pos + 1) % 14;
        if ((player === 0 && pos === 13) || (player === 1 && pos === 6)) continue;
        b[pos] += 1;
        hand -= 1;
        frames.push({ board: b.slice(), at: pos });
    }
    return frames;
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const Stones = ({ n }: { n: number }) => (
    <span className="mg-stones" aria-hidden="true">
        {Array.from({ length: Math.min(n, 16) }, (_, i) => (
            <i key={i} />
        ))}
    </span>
);

const MangalaGame = () => {
    const [board, setBoard] = useState<Board>(initialBoard);
    const [turn, setTurn] = useState<Player>(HUMAN);
    const [phase, setPhase] = useState<Phase>('idle');
    const [ready, setReady] = useState(false);
    const [progress, setProgress] = useState(0);
    const [level, setLevel] = useState<Level>('orta');
    const [aiFirst, setAiFirst] = useState(false);
    const [note, setNote] = useState('');
    const [aiValue, setAiValue] = useState<number | null>(null);
    const [highlight, setHighlight] = useState<number | null>(null);
    const [captured, setCaptured] = useState<number[]>([]);
    const [winner, setWinner] = useState<number | null>(null);

    const workerRef = useRef<Worker | null>(null);
    // yeni oyun başlayınca eski oyundan gelen cevaplar ve animasyonlar yok sayılır
    const gameRef = useRef(0);
    const readyRef = useRef(false);
    const turnRef = useRef<Player>(HUMAN);
    useEffect(() => {
        turnRef.current = turn;
    }, [turn]);
    const pendingRef = useRef<((msg: WorkerOut) => void) | null>(null);

    useEffect(() => {
        const worker = new Worker(new URL('../mangala/ai.worker.ts', import.meta.url), { type: 'module' });
        workerRef.current = worker;
        worker.onmessage = (e: MessageEvent<WorkerOut>) => {
            const msg = e.data;
            if (msg.type === 'progress') setProgress(msg.ratio);
            else if (msg.type === 'ready') {
                readyRef.current = true;
                setReady(true);
            } else if (msg.type === 'error') {
                setPhase('error');
                setNote(msg.message);
            } else if (msg.type === 'move') {
                pendingRef.current?.(msg);
            }
        };
        worker.postMessage({ type: 'init' } satisfies WorkerIn);
        return () => worker.terminate();
    }, []);

    /* bir hamleyi animasyonla oynatır, sonucu döndürür */
    const playMove = useCallback(async (b: Board, player: Player, action: number, game: number) => {
        const frames = sowFrames(b, player, action);
        const per = Math.max(55, Math.min(150, 1500 / frames.length));
        setPhase('animating');
        setCaptured([]);
        for (const f of frames) {
            if (gameRef.current !== game) return null;
            setBoard(f.board);
            setHighlight(f.at);
            await wait(per);
        }
        const r = step(b, player, action);
        if (gameRef.current !== game) return null;
        if (r.captured.length > 0) {
            setCaptured(r.captured);
            await wait(260);
        }
        setBoard(r.board);
        return r;
    }, []);

    const afterMove = useCallback((r: ReturnType<typeof step>, mover: Player) => {
        if (r.done) {
            setWinner(r.winner);
            setPhase('over');
            setTurn(r.next);
            return;
        }
        if (r.next === mover) {
            setNote(mover === HUMAN ? 'Son taş hazinene düştü, bir hamle daha senin.' : "makapaka'nın son taşı hazinesine düştü, tekrar oynuyor.");
        } else {
            setNote('');
        }
        setTurn(r.next);
        setPhase(r.next === HUMAN ? 'human' : 'ai');
    }, []);

    // yapay zekanın sırası: worker'a sor, en az biraz "düşünüyormuş" gibi beklet
    useEffect(() => {
        if (phase !== 'ai' || !readyRef.current) return;
        const game = gameRef.current;
        const worker = workerRef.current;
        if (!worker) return;
        let cancelled = false;
        const id = Math.random();
        const t0 = performance.now();
        pendingRef.current = async (msg) => {
            if (msg.type !== 'move' || msg.id !== id || cancelled || gameRef.current !== game) return;
            pendingRef.current = null;
            setAiValue(msg.value);
            const elapsed = performance.now() - t0;
            if (elapsed < 450) await wait(450 - elapsed);
            if (cancelled || gameRef.current !== game) return;
            const r = await playMove(board, AI, msg.action, game);
            if (r) afterMove(r, AI);
        };
        worker.postMessage({ type: 'think', id, board, player: AI, level } satisfies WorkerIn);
        return () => {
            cancelled = true;
        };
        // tahta ve seviye bu turun başındaki halleriyle kullanılır
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase]);

    const onPit = async (action: number) => {
        if (phase !== 'human' || turn !== HUMAN || board[action] === 0) return;
        const game = gameRef.current;
        setNote('');
        const r = await playMove(board, HUMAN, action, game);
        if (r) afterMove(r, HUMAN);
    };

    // tahtayı sıfırlar ve oyun ayarlarına döner
    const newGame = () => {
        gameRef.current += 1;
        pendingRef.current = null;
        setBoard(initialBoard());
        setHighlight(null);
        setCaptured([]);
        setWinner(null);
        setAiValue(null);
        setNote('');
        setTurn(HUMAN);
        setPhase('idle');
    };

    // seçilen zorluk ve başlayan oyuncuyla oyunu başlatır
    const start = () => {
        if (!readyRef.current) return;
        const starter = aiFirst ? AI : HUMAN;
        setTurn(starter);
        setPhase(starter === HUMAN ? 'human' : 'ai');
    };

    const humanMoves = phase === 'human' ? validMoves(board, HUMAN) : [];

    let status: string;
    if (phase === 'idle') status = ready ? 'Oyun ayarlarını seç ve başla.' : `makapaka hazırlanıyor… %${Math.round(progress * 100)}`;
    else if (phase === 'error') status = 'makapaka yüklenemedi. Sayfayı yenilemeyi dene.';
    else if (phase === 'over') {
        const diff = `${board[6]} - ${board[13]}`;
        status = winner === DRAW ? `Berabere bitti (${diff}).` : winner === HUMAN ? `Kazandın! (${diff})` : `makapaka kazandı (${diff}).`;
    } else if (phase === 'ai' || (phase === 'animating' && turn === AI)) status = 'makapaka düşünüyor…';
    else if (phase === 'animating') status = 'Taşlar dağılıyor…';
    else status = 'Sıra sende. Alttaki kuyulardan birini seç.';

    // kuyu: taşlar içinde; taş sayısı kuyunun altında ve dışında
    const pit = (i: number) => {
        const mine = i <= 5;
        const playable = mine && humanMoves.includes(i);
        const cls = [
            'mg-pit',
            mine ? 'is-mine' : 'is-ai',
            playable ? 'is-playable' : '',
            highlight === i ? 'is-last' : '',
            captured.includes(i) ? 'is-captured' : '',
        ].join(' ');
        return (
            <div className="mg-cell" key={i}>
                <button
                    type="button"
                    className={cls}
                    disabled={!playable}
                    onClick={() => onPit(i)}
                    aria-label={`${mine ? 'Senin' : "makapaka'nın"} ${mine ? i + 1 : 13 - i}. kuyusu, ${board[i]} taş`}
                >
                    <Stones n={board[i]} />
                </button>
                <span className="mg-count" aria-hidden="true">{board[i]}</span>
            </div>
        );
    };

    const store = (i: number, label: string) => (
        <div className={`mg-store ${i === 6 ? 'is-mine' : 'is-ai'}${highlight === i ? ' is-last' : ''}`} aria-label={`${label} hazinesi, ${board[i]} taş`}>
            <span className="mg-store-label">{label}</span>
            <Stones n={board[i]} />
            <span className="mg-store-count">{board[i]}</span>
        </div>
    );

    const aiPct = aiValue === null ? null : Math.round(((aiValue + 1) / 2) * 100);

    return (
        <div className="pd-game">
                <section className="mg-wrap">
                    {phase !== 'idle' && (
                        <div className="mg-bar">
                            <p className="mg-mode">
                                {LEVEL_LABEL[level]} · {aiFirst ? 'Önce makapaka' : 'Önce sen'}
                            </p>
                            <button type="button" className="mg-new" onClick={newGame}>Yeni oyun</button>
                        </div>
                    )}

                    <div className={`mg-board${phase === 'idle' ? ' is-idle' : ''}`}>
                        <div className="mg-board-inner">
                            {store(13, 'makapaka')}
                            <div className="mg-rows">
                                <div className="mg-row">{[12, 11, 10, 9, 8, 7].map(pit)}</div>
                                <div className="mg-row">{[0, 1, 2, 3, 4, 5].map(pit)}</div>
                            </div>
                            {store(6, 'Sen')}
                        </div>

                        {/* oyun başlamadan: tahta bulanık, üstünde oyun ayarları */}
                        {phase === 'idle' && (
                            <div className="mg-setup" role="group" aria-labelledby="mg-setup-title">
                                <p className="mg-setup-title" id="mg-setup-title">Oyun ayarları</p>
                                <p className="mg-setup-label">Zorluk</p>
                                <div className="mg-seg">
                                    {(Object.keys(LEVEL_LABEL) as Level[]).map((l) => (
                                        <button key={l} type="button" className={level === l ? 'is-on' : ''} onClick={() => setLevel(l)} aria-pressed={level === l}>
                                            {LEVEL_LABEL[l]}
                                        </button>
                                    ))}
                                </div>
                                <p className="mg-setup-label">Kim başlasın</p>
                                <div className="mg-seg">
                                    <button type="button" className={!aiFirst ? 'is-on' : ''} onClick={() => setAiFirst(false)} aria-pressed={!aiFirst}>Önce sen</button>
                                    <button type="button" className={aiFirst ? 'is-on' : ''} onClick={() => setAiFirst(true)} aria-pressed={aiFirst}>Önce makapaka</button>
                                </div>
                                <button type="button" className="mg-start" onClick={start} disabled={!ready}>
                                    {ready ? 'Başla' : `Hazırlanıyor… %${Math.round(progress * 100)}`}
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="mg-status" aria-live="polite">
                        <p className="mg-status-main">{status}</p>
                        {note && phase !== 'over' && <p className="mg-status-note">{note}</p>}
                        {aiPct !== null && phase !== 'over' && (
                            <p className="mg-status-note">makapaka'nın kendi kazanma beklentisi: %{aiPct}</p>
                        )}
                    </div>
                </section>
        </div>
    );
};

export default MangalaGame;
