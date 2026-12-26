import { useState } from 'react';
import { saveContactMessage, CONTACT_LIMITS } from '../../services/firebase';
import { LINKS } from '../../data/portfolio';

type Status = 'idle' | 'sending' | 'success' | 'error';

const emptyForm = { firstName: '', lastName: '', email: '', message: '' };

const t = { first: 'First name', last: 'Last name', email: 'Email', message: 'Your message', ok: '✓ Your message is on its way, I will get back to you soon.', fail: 'The message could not be sent. You can reach me at talh4kaya@gmail.com.', sending: 'Sending…', send: 'Send message' };

const ContactForm = () => {
    const [form, setForm] = useState(emptyForm);
    const [status, setStatus] = useState<Status>('idle');
    // Bot tuzağı: gerçek kullanıcılar bu gizli alanı görmez/doldurmaz
    const [honeypot, setHoneypot] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (status === 'sending') return;

        setStatus('sending');
        // Bot doldurduysa kaydetmeden başarılı gibi davran
        const ok = honeypot ? true : await saveContactMessage(form);

        if (ok) {
            setStatus('success');
            setForm(emptyForm);
        } else {
            setStatus('error');
        }
        setTimeout(() => setStatus('idle'), 4000);
    };

    const disabled = status === 'sending';

    return (
        <div className="contact-panel">
            <form className="contact-form" onSubmit={handleSubmit}>
                <div className="contact-form-row">
                    <input
                        type="text"
                        name="first_name"
                        placeholder={t.first}
                        autoComplete="given-name"
                        maxLength={CONTACT_LIMITS.name}
                        required
                        disabled={disabled}
                        value={form.firstName}
                        onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    />
                    <input
                        type="text"
                        name="last_name"
                        placeholder={t.last}
                        autoComplete="family-name"
                        maxLength={CONTACT_LIMITS.name}
                        required
                        disabled={disabled}
                        value={form.lastName}
                        onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    />
                </div>
                <input
                    type="email"
                    name="email"
                    placeholder={t.email}
                    autoComplete="email"
                    maxLength={CONTACT_LIMITS.email}
                    required
                    disabled={disabled}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                <textarea
                    name="message"
                    placeholder={t.message}
                    rows={5}
                    maxLength={CONTACT_LIMITS.message}
                    required
                    disabled={disabled}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                />

                <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
                />

                {status === 'success' && (
                    <p className="form-status form-status-success">{t.ok}</p>
                )}
                {status === 'error' && (
                    <p className="form-status form-status-error">{t.fail}</p>
                )}

                <div className="contact-form-foot">
                    <p className="contact-form-links">
                        <a href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                        <a href={LINKS.github} target="_blank" rel="noopener noreferrer">GitHub</a>
                    </p>
                    <button type="submit" className="btn btn-primary" disabled={disabled}>
                        {disabled ? t.sending : (
                            <>
                                {t.send}
                                <span className="btn-dot" aria-hidden="true">
                                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M5 11 11 5M6 5h5v5" />
                                    </svg>
                                </span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ContactForm;
