import { useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { readings } from '../data/readings';
import { calcReadingTime, headingSlug, renderBlock } from '../components/blogBlocks';
import BlogToc, { type TocItem } from '../components/BlogToc';
import SiteHeader from '../components/sections/SiteHeader';
import SiteFooter from '../components/sections/SiteFooter';
import { Pyramid } from '../components/Pyramid';

/* ---------- main component ---------- */
// Bir yazıdan diğerine geçerken her yazı temiz başlasın diye key={id}
const BlogDetail = () => {
    const { id } = useParams<{ id: string }>();
    return <BlogPost key={id} id={id} />;
};

const BlogPost = ({ id }: { id: string | undefined }) => {
    const post = readings.find((r) => r.id === id);

    // id değişince (bir blogdan diğerine geçince) bileşen yeniden mount olmaz,
    // bu yüzden id'yi bağımlılığa eklemek gerekiyor — yoksa eski scroll konumunda kalır.
    useEffect(() => { window.scrollTo(0, 0); }, [id]);

    // başlıkların kimlikleri (aynı adlı iki başlık olursa sonuna sayı eklenir)
    // ve yandaki bölüm menüsünün listesi
    const { ids, toc } = useMemo(() => {
        const seen = new Map<string, number>();
        const ids: (string | undefined)[] = [];
        const toc: TocItem[] = [];
        (post?.content ?? []).forEach((b, i) => {
            if (b.type !== 'h2' && b.type !== 'h3') return;
            const base = headingSlug(b.text) || `bolum-${i}`;
            const n = (seen.get(base) ?? 0) + 1;
            seen.set(base, n);
            const hid = n > 1 ? `${base}-${n}` : base;
            ids[i] = hid;
            // yan menüde yalnızca bölüm başlıkları; alt başlıklar listeyi kalabalıklaştırıyor
            if (b.type === 'h2') toc.push({ id: hid, text: b.text, level: 2 });
        });
        return { ids, toc };
    }, [post]);

    if (!post) {
        return (
            <>
                <div className="blog-detail-page">
                    <SiteHeader />
                    <div className="blog-detail-inner" style={{ textAlign: 'center', paddingTop: 160 }}>
                        <p style={{ color: 'var(--gray)' }}>Makale bulunamadı.</p>
                        <Link to="/blog" className="bdetail-paper-link">← Blog'a Dön</Link>
                    </div>
                </div>
            </>
        );
    }

    const readingTime = post.content && post.content.length > 0 ? calcReadingTime(post.content) : null;
    const hasComment = Boolean(post.comment?.trim());

    return (
        <>
            <div className="blog-detail-page">
                <SiteHeader />

                <div className="blog-detail-inner">


                    {/* Başlık */}
                    <header className="bdetail-head">
                        <p className="bdetail-tags">{post.tags.join(' · ')}</p>
                        <h1 className="bdetail-title"><Pyramid text={post.title} /></h1>
                        <p className="bdetail-source">{post.source} · {post.year}</p>
                        <p className="bdetail-authors">{post.authors}</p>

                        {/* Yazar + okuma süresi + makale bağlantısı */}
                        <div className="bdetail-meta-row">
                            <div className="bdetail-byline">
                                <span className="bdetail-byline-name">Talha Kaya</span>
                                {readingTime && (
                                    <span className="bdetail-reading-time">· {readingTime} dk okuma</span>
                                )}
                            </div>
                            <a href={post.url} target="_blank" rel="noopener noreferrer" className="bdetail-paper-link">
                                Makaleyi Oku
                                <span className="btn-dot" aria-hidden="true">
                                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M5 11 11 5M6 5h5v5" />
                                    </svg>
                                </span>
                            </a>
                        </div>
                    </header>

                    {/* Kapak */}
                    <div className={`bdetail-cover ${post.color}`}>
                        {post.image && (
                            <img
                                key={post.id}
                                src={post.image}
                                alt=""
                                aria-hidden="true"
                                className="bdetail-cover-img"
                                loading="eager"
                            />
                        )}
                    </div>

                    {/* Özet */}
                    <div className="bdetail-section">
                        <h2 className="bdetail-section-title">Ne Hakkında?</h2>
                        {post.excerpt && <p className="bdetail-excerpt"><Pyramid text={post.excerpt} /></p>}
                    </div>

                    {/* Uzun blog yazısı varsa */}
                    {post.content && post.content.length > 0 && (
                        <div className="bdetail-section bdetail-article">
                            {post.content.map((block, i) => renderBlock(block, i, ids[i]))}
                        </div>
                    )}

                    {/* Dikkat çekici noktalar — content yoksa göster */}
                    {(!post.content || post.content.length === 0) && (
                        <div className="bdetail-section">
                            <h2 className="bdetail-section-title">Dikkat Çekici Noktalar</h2>
                            <ul className="bdetail-highlights">
                                {post.highlights.map((h, i) => (
                                    <li key={i} className="bdetail-highlight-item">
                                        <span className="bdetail-highlight-num">{String(i + 1).padStart(2, '0')}</span>
                                        <span>{h}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Yorum */}
                    {hasComment && (
                        <div className="bdetail-section">
                            <h2 className="bdetail-section-title">Düşüncelerim</h2>
                            <blockquote className="bdetail-comment">
                                {post.comment}
                            </blockquote>
                        </div>
                    )}

                    {/* Diğer yazılar */}
                    <div className="bdetail-more">
                        <h3 className="bdetail-more-title">Diğer Yazılar</h3>
                        <div className="bdetail-more-grid">
                            {readings
                                .filter((r) => r.id !== post.id)
                                .slice(0, 3)
                                .map((r) => (
                                    <Link to={`/blog/${r.id}`} key={r.id} className="bdetail-more-card">
                                        <div className={`bdetail-more-cover ${r.color}`}>
                                            {r.image && (
                                                <img
                                                    src={r.image}
                                                    alt={r.title}
                                                    className="bdetail-more-cover-img"
                                                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                                                />
                                            )}
                                        </div>
                                        <p className="bdetail-more-card-title">{r.title}</p>
                                    </Link>
                                ))}
                        </div>
                    </div>

                </div>
            </div>
            <SiteFooter />
            <BlogToc items={toc} />
        </>
    );
};

export default BlogDetail;
