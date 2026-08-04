'use client';

import Image from "next/image";
import MixedHeadingText from "@/components/common/MixedHeadingText";
import DynamicForm from "@/components/forms/DynamicForm";

type ContactVisual =
  | { type: "map" }
  | { type: "image"; src: string; alt: string };

interface ContactSectionProps {
  id?: string;
  className?: string;
  heading?: string;
  headingHighlight?: string;
  subtitle?: string;
  showNda?: boolean;
  visual?: ContactVisual;
  idPrefix?: string;
}

export default function ContactSection({
  id,
  className,
  heading = "Get in",
  headingHighlight = "touch",
  subtitle = "Fill out the form below and our immigration team will contact you with the right guidance for your visa or PR application.",
  showNda = false,
  visual = { type: "map" },
  idPrefix = "contact",
}: ContactSectionProps) {
  const sectionClassName = ["zfc-contact", className].filter(Boolean).join(" ");
  void idPrefix; // kept in the prop signature for call-site compatibility; DynamicForm derives its own element ids

  return (
    <section id={id} className={sectionClassName} aria-label="Get in touch">
      <div className="zfc-contact__inner">

        {/* Left: Form */}
        <div className="zfc-contact__left">
          <h2 className="zfc-contact__heading zfc-heading-balanced">
            <MixedHeadingText text={heading} boldPhrases={["Get"]} />
            {headingHighlight && (
              <>
                {" "}
                <span className="zfc-contact__heading-red zfc-heading-bold">{headingHighlight}</span>
              </>
            )}
          </h2>
          <p className="zfc-contact__subtitle">{subtitle}</p>

          <DynamicForm
            slug="contact"
            classPrefix="zfc-contact"
            excludeFieldIds={showNda ? [] : ["nda"]}
          />

          <div className="zfc-contact__info-row">
            <div className="zfc-contact__info-item">
              <div className="zfc-contact__info-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 5.5C3 14.0604 9.93959 21 18.5 21c.3862 0 .7691-.0141 1.1483-.0419.4351-.0319.6526-.0478.8507-.1618.164-.0944.3195-.2618.4017-.4323C21 20.1582 21 19.9181 21 19.438v-2.8173c0-.4038 0-.6057-.0665-.7787a1.5 1.5 0 0 0-.6376-.6319c-.1399-.1216-.3297-.1906-.7091-.3286L16.74 13.9509c-.4415-.1605-.6623-.2408-.8717-.2272a1.5 1.5 0 0 0-.7234.2093c-.1712.1213-.2920.3227-.5337.7256L14 16c-2.6499-1.2001-4.7981-3.3511-6-6l1.36863-.82118c.40282-.24169.60423-.36254.72557-.53376A1.5 1.5 0 0 0 10.2763 8.1317c.0136-.20943-.0667-.4302-.2272-.8716L8.88299 4.05321C8.745 3.67376 8.676 3.48403 8.55442 3.3441A1.5 1.5 0 0 0 8.15802 3.06645C7.98496 3 7.78308 3 7.37932 3H4.56201c-.48013 0-.72020 0-.92603.09925C3.4655 3.18146 3.29814 3.33701 3.2037 3.50103 3.08968 3.69907 3.07375 3.91662 3.04189 4.35173 3.01413 4.73086 3 5.11378 3 5.5z"/>
                </svg>
              </div>
              <div className="zfc-contact__info-text">
                <span className="zfc-contact__info-label">Phone</span>
                <a href="tel:+19058585589" className="zfc-contact__info-value">+1 (905) 858-5589</a>
              </div>
            </div>

            <div className="zfc-contact__info-item">
              <div className="zfc-contact__info-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.4009 19.2C15.8965 20.3302 14.0265 21 12 21 7.02944 21 3 16.9706 3 12 3 7.02944 7.02944 3 12 3c4.9706 0 9 4.02944 9 9v1.5c0 1.3807-1.1193 2.5-2.5 2.5S16 13.8807 16 12.5V8M16 12c0 2.2091-1.7909 4-4 4s-4-1.7909-4-4 1.7909-4 4-4 4 1.7909 4 4z"/>
                </svg>
              </div>
              <div className="zfc-contact__info-text">
                <span className="zfc-contact__info-label">E-MAIL</span>
                <a href="mailto:info@zfcanada.com" className="zfc-contact__info-value">info@zfcanada.com</a>
              </div>
            </div>
          </div>
        </div>

        <div className={`zfc-contact__right zfc-contact__right--${visual.type}`}>
          <div className="zfc-contact__map-decor" aria-hidden="true" />
          <div className="zfc-contact__map-wrap">
            {visual.type === "image" ? (
              <Image
                src={visual.src}
                alt={visual.alt}
                fill
                sizes="(max-width: 900px) calc(100vw - 40px), 45vw"
                className="zfc-contact__image"
              />
            ) : (
              <iframe
                src="https://www.google.com/maps?q=214-808+Britannia+Rd+W,+Mississauga,+Ontario+L5V+0A7,+Canada&output=embed"
                className="zfc-contact__map"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="ZF Canada office location"
              />
            )}
          </div>
        </div>

      </div>
    </section>
  );
}
