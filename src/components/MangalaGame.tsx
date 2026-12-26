import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { type Board, type Player, DRAW, initialBoard, step, validMoves } from '../mangala/engine.ts';
import type { Level, WorkerIn, WorkerOut } from '../mangala/ai.worker.ts';
import './mangala.css';

/* Mangala oyunu: AlphaZero ile eğitilen modele (makapaka) karşı, tarayıcıda.
   Oyun başlamadan tahta soluk, üstünde oyun ayarları (zorluk, kim başlar).
   Mangala Bot'un proje sayfasında girişin altında durur; stili mangala.css'te.
   Sen hep alttaki oyuncusun (kuyular 0-5, hazine 6, sağda).
   Yapay zeka üstte: kuyuları soldan sağa 12..7, hazinesi (13) solda.
   Taşlar saat yönünün tersine dağıldığı için bu yerleşim gerçek tahtayla aynı. */
const HUMAN: Player = 0;
const AI: Player = 1;

type Phase = 'idle' | 'human' | 'ai' | 'animating' | 'over' | 'error';

const LEVEL_LABEL: Record<Level, string> = { kolay: 'Easy', orta: 'Medium', zor: 'Hard' };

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

// taşlar kareye yakın dizilir: 4 taş ikişer, 5 ve 6 taş üçer
const Stones = ({ n }: { n: number }) => (
    <span className="mg-stones" aria-hidden="true" style={{ '--per': Math.ceil(Math.sqrt(Math.min(n, 16))) } as CSSProperties}>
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
            setNote(mover === HUMAN ? 'Your last stone landed in your store, play again.' : 'The last stone landed in makapaka’s store, it plays again.');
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
    if (phase === 'idle') status = ready ? 'Pick a level and start.' : 'makapaka is getting ready.';
    else if (phase === 'error') status = 'makapaka could not load. Try refreshing the page.';
    else if (phase === 'over') {
        const diff = `${board[6]} to ${board[13]}`;
        status = winner === DRAW ? `It’s a draw, ${diff}.` : winner === HUMAN ? `You won, ${diff}.` : `makapaka won, ${diff}.`;
    } else if (phase === 'ai' || (phase === 'animating' && turn === AI)) status = 'makapaka is thinking.';
    else if (phase === 'animating') status = 'Sowing the stones.';
    else status = 'Your turn. Pick one of the pits at the bottom.';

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
                    aria-label={`${mine ? 'Your' : 'makapaka’s'} pit ${mine ? i + 1 : 13 - i}, ${board[i]} stones`}
                >
                    <Stones n={board[i]} />
                </button>
                <span className="mg-count" aria-hidden="true">{board[i]}</span>
            </div>
        );
    };

    const store = (i: number, label: string) => (
        <div className={`mg-store ${i === 6 ? 'is-mine' : 'is-ai'}${highlight === i ? ' is-last' : ''}`} aria-label={`${label}, store, ${board[i]} stones`}>
            <span className="mg-store-label">{label}</span>
            <Stones n={board[i]} />
            <span className="mg-store-count">{board[i]}</span>
        </div>
    );

    const aiPct = aiValue === null ? null : Math.round(((aiValue + 1) / 2) * 100);

    return (
        <section className="mg" aria-label="Play mangala against makapaka">
            <div className={`mg-board${phase === 'idle' ? ' is-idle' : ''}`}>
                <div className="mg-inner" inert={phase === 'idle'}>
                    {store(13, 'makapaka')}
                    <div className="mg-rows">
                        <div className="mg-row">{[12, 11, 10, 9, 8, 7].map(pit)}</div>
                        <div className="mg-row">{[0, 1, 2, 3, 4, 5].map(pit)}</div>
                    </div>
                    {store(6, 'You')}
                </div>

                {/* oyun başlamadan: tahta soluk, üstünde oyun ayarları */}
                {phase === 'idle' && (
                    <div className="mg-setup" role="group" aria-label="Game settings">
                        <div className="mg-seg" role="group" aria-label="Level">
                            {(Object.keys(LEVEL_LABEL) as Level[]).map((l) => (
                                <button key={l} type="button" onClick={() => setLevel(l)} aria-pressed={level === l}>{LEVEL_LABEL[l]}</button>
                            ))}
                        </div>
                        <div className="mg-seg" role="group" aria-label="Who starts">
                            <button type="button" onClick={() => setAiFirst(false)} aria-pressed={!aiFirst}>You start</button>
                            <button type="button" onClick={() => setAiFirst(true)} aria-pressed={aiFirst}>makapaka starts</button>
                        </div>
                        <button type="button" className="mg-start" onClick={start} disabled={!ready}>
                            {ready ? 'Play' : `Loading ${Math.round(progress * 100)}%`}
                        </button>
                    </div>
                )}
            </div>

            <div className="mg-status">
                <div aria-live="polite">
                    <p className="ab-md">{status}</p>
                    <p className="ab-md mg-dim">
                        {phase === 'over' || phase === 'idle' ? '' : note || (aiPct !== null ? `makapaka puts its chance to win at ${aiPct}%.` : '')}
                    </p>
                </div>
                {phase !== 'idle' && (
                    <button type="button" className="mg-new" onClick={newGame}>New game</button>
                )}
            </div>
        </section>
    );
};

export default MangalaGame;
