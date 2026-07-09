import Image from "next/image";
import Link from "next/link";
import NewsletterForm from "@/components/home/NewsletterForm";

const companyLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Blog", href: "/blog" },
  { label: "Our Client", href: "/our-client" },
  { label: "Contact", href: "/contact" },
];

const serviceLinks = [
  { label: "Refused Applications", href: "/services/refused-applications" },
  { label: "Humanitarian & Compassionate", href: "/services/humanitarian-compassionate" },
  { label: "Inadmissibility", href: "/services/inadmissibility" },
  { label: "Misrepresentation", href: "/services/misrepresentation" },
  { label: "Sponsorship", href: "/services/sponsorship" },
  { label: "Refugee Claim", href: "/services/refugee-claim" },
  { label: "IRB Hearings & Appeals", href: "/services/irb-hearings" },
  { label: "Temporary Residence", href: "/services/temporary-residence" },
  { label: "PR Card / Citizenship", href: "/services/pr-card-citizenship" },
  { label: "Permanent Residency", href: "/services/permanent-residency" },
];

const footerActionLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Free Assessment", href: "/free-assessment" },
  { label: "Book Consultation", href: "/book-consultation" },
  { label: "Contact", href: "/contact" },
];

export default function Footer() {
  return (
    <footer className="zfc-footer">
      {/* Map background texture */}
      <div className="zfc-footer__map-bg" aria-hidden="true">
        <Image
          src="/assets/footer-map.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>

      {/* ── Newsletter Card ── */}
      <div className="zfc-footer__newsletter-wrap">
        <div className="zfc-footer__newsletter-card">
          {/* Mailbox illustration — inside card, flush to bottom */}
          <div className="zfc-footer__mailbox">
            <Image
              src="/assets/mailbox.png"
              alt="Newsletter mailbox"
              width={273}
              height={273}
              className="zfc-footer__mailbox-img"
            />
          </div>

          {/* Newsletter text + form */}
          <div className="zfc-footer__newsletter-content">
            <h3 className="zfc-footer__newsletter-heading">
              Subscribe to our newsletter for the latest updates and insights.
            </h3>
            <NewsletterForm />
            <p className="zfc-footer__newsletter-sub">
              Stay ahead with the latest updates, insights, and events from ZF Canada.
            </p>
          </div>
        </div>
      </div>

      {/* ── Main body: logo col + 3 nav cols ── */}
      <div className="zfc-footer__body">
        {/* Logo + tagline + social */}
        <div>
          <Link href="/" className="zfc-footer__logo-wrap" aria-label="ZF Canada home" style={{ display: "block" }}>
            <Image
              src="/assets/zfc-logo-final-01-1-1_2.png"
              alt="ZF Canada"
              width={140}
              height={60}
              className="object-contain"
              style={{ height: "auto" }}
            />
          </Link>
          <p className="zfc-footer__tagline">
            We Speak for you, We make the<br />law work for you
          </p>
          <p className="zfc-footer__description">
            ZF Canada is a leading immigration<br />consultancy firm in Canada.
          </p>
        </div>

        {/* Company */}
        <div>
          <h4 className="zfc-footer__col-heading">Company</h4>
          <ul className="zfc-footer__nav">
            {companyLinks.map((item) => (
              <li key={item.href}><Link href={item.href}>{item.label}</Link></li>
            ))}
          </ul>
        </div>

        {/* Services */}
        <div>
          <h4 className="zfc-footer__col-heading">Services</h4>
          <ul className="zfc-footer__nav">
            {serviceLinks.map((item) => (
              <li key={item.href}><Link href={item.href}>{item.label}</Link></li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="zfc-footer__col-heading">Contact</h4>
          <ul className="zfc-footer__contact">
            <li className="zfc-footer__contact-item">
              <div className="zfc-footer__contact-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.11 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              </div>
              <a href="tel:+19058585589" className="zfc-footer__contact-text">+1 (905) 858-5589</a>
            </li>
            <li className="zfc-footer__contact-item">
              <div className="zfc-footer__contact-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <a href="mailto:info@zfcanada.com" className="zfc-footer__contact-text">info@zfcanada.com</a>
            </li>
          </ul>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="zfc-footer__bottom">
        <p className="zfc-footer__copyright">
          Copyright 2026 ZF Canada. All Right Reserved By Tapvera Technologies Pvt. Ltd.
        </p>
        <div className="zfc-footer__bottom-links">
          {footerActionLinks.map((item) => (
            <Link key={item.href} href={item.href}>{item.label}</Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
