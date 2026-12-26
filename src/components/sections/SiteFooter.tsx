import { useEffect, useState } from 'react';
import { getVisitorCount } from '../../services/firebase';
import { LINKS } from '../../data/portfolio';

const formatTRT = () => {
    const now = new Date(Date.now() + 3 * 60 * 60 * 1000);
    return now.toISOString().slice(11, 19);
};

const SiteFooter = () => {
    const [clock, setClock] = useState(formatTRT);
    const [visitors, setVisitors] = useState<number | null>(null);

    useEffect(() => {
        const id = setInterval(() => setClock(formatTRT()), 1000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        let mounted = true;

        // 5 sn timeout — şirket firewall'ı Firebase'i bloklarsa hang etmesin
        const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 5000));

        Promise.race([getVisitorCount(), timeout])
            .then((result) => {
                if (mounted && typeof result === 'number') setVisitors(result);
            })
            .catch(() => {
                // sessiz fail — sayaç görünmez kalır
            });

        return () => {
            mounted = false;
        };
    }, []);

    return (
        <footer className="site-footer">
            <div className="footer-sign">
                <p className="footer-brand">
                    <img src="/me.png" alt="" className="logo-img footer-logo" />
                    Talha Kaya
                </p>
                <p className="footer-quote">“The past is data, the future is opportunity and possibility.”</p>
            </div>
            <div className="footer-time-block">
                <p className="footer-time">TRT <span>{clock}</span></p>
                <p className="footer-sub">111 163</p>
                {visitors !== null && (
                    <p className="footer-sub">
                        <span className="visitor-dot"></span>
                        {visitors} visitors
                    </p>
                )}
            </div>
            <div className="footer-links">
                <p><a href={`mailto:${LINKS.email}`}>{LINKS.email}</a></p>
                <p><a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></p>
                <p><a href={LINKS.github} target="_blank" rel="noopener noreferrer">GitHub</a></p>
            </div>
        </footer>
    );
};

export default SiteFooter;
