import ContactForm from './ContactForm';

/* Ana sayfanın sonu: ortada başlık, altında hep açık form (pages.css) */
const ContactSection = () => (
    <section className="ab-contact ab-grid" id="contact" aria-labelledby="ab-contact-title">
        <h2 className="ab-xl ab-contact-title" id="ab-contact-title">Get in touch.</h2>
        <div className="ab-contact-form"><ContactForm /></div>
    </section>
);

export default ContactSection;
