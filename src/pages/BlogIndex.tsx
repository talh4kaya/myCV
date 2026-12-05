import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { readings, type Reading } from '../data/readings';
import { calcReadingTime } from '../components/blogBlocks';
import SiteHeader from '../components/sections/SiteHeader';
import SiteFooter from '../components/sections/SiteFooter';
import { Pyramid } from '../components/Pyramid';

/* Blog: solda kısa bir giriş cümlesi (gri, kayarken yerinde durur), sağda
   ince çizgilerle ayrılmış yazılar (başlık, özet, künye). Yazının üstüne
   gelince başlığın solunda küçük bir nokta belirir. Yazı boyutları Projeler
   ve Yarışmalarım listeleriyle aynı standartta. */

const readMinutes = (r: Reading) =>
    r.content?.length ? calcReadingTime(r.content) : Math.max(2, Math.round((r.excerpt.length + r.highlights.join(' ').length) / 900));

const BlogIndex = () => {
    useEffect(() => { window.scrollTo(0, 0); }, []);

    return (
        <>
            <SiteHeader />
            <main className="rs-page">
                <div className="bl-wrap">
                    <div className="bl-side">
                        <p className="bl-kicker">Research, Documents</p>
                        <h1 className="bl-intro">
                            <Pyramid text="Okuduğum makaleler üzerine notlarım: ne anlatıyorlar, neden önemliler, bende ne bıraktılar." />
                        </h1>
                    </div>
                    <ol className="bl-list">
                        {readings.map((r) => (
                            <li key={r.id}>
                                <Link to={`/blog/${r.id}`} className="bl-item">
                                    <h2 className="bl-title"><Pyramid text={r.title} /></h2>
                                    <p className="bl-desc">{r.excerpt}</p>
                                    <p className="bl-meta">
                                        {r.source} · {r.year} · {readMinutes(r)} dk okuma
                                    </p>
                                </Link>
                            </li>
                        ))}
                    </ol>
                </div>
            </main>
            <SiteFooter />
        </>
    );
};

export default BlogIndex;
