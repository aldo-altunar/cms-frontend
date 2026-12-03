import Link from 'next/link';

export default function LandingContent({ config }) {
  const primaryHref = config.ctaHref || '/blog';
  const isExternalPrimary = /^https?:\/\//.test(primaryHref);

  return (
    <main>
      <section className="hero">
        <div className="container">
          <div className="status-badge">
            <span className="status-dot"></span>
            {config.heroBadge}
          </div>
          <h1>{config.heroTitle}</h1>
          <p>{config.heroSubtitle}</p>
          <div className="hero-actions">
            {isExternalPrimary ? (
              <a href={primaryHref} className="btn btn-primary" target="_blank" rel="noreferrer">
                {config.ctaText}
              </a>
            ) : (
              <Link href={primaryHref} className="btn btn-primary">
                {config.ctaText}
              </Link>
            )}
            <a href={config.secondaryCtaHref || '#contacto'} className="btn btn-secondary">
              {config.secondaryCtaText}
            </a>
          </div>
        </div>
      </section>

      <section id="sobre-mi" className="section">
        <div className="container">
          <span className="section-tag">{config.aboutEyebrow}</span>
          <h2 className="section-title">{config.aboutHeading}</h2>
          <div className="grid-2">
            {config.aboutItems.map((item, index) => (
              <article key={item.id ?? index} className="card">
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="habilidades" className="section">
        <div className="container">
          <span className="section-tag">{config.stackEyebrow}</span>
          <h2 className="section-title">{config.stackHeading}</h2>
          <div className="grid-2">
            {config.stackItems.map((item, index) => (
              <article key={item.id ?? index} className="card">
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                {item.techs.length > 0 && (
                  <div className="tag-list">
                    {item.techs.map((tech, techIndex) => (
                      <span key={techIndex} className="tech-tag">{tech}</span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <span className="section-tag">{config.blogEyebrow}</span>
          <div className="blog-cta-box">
            <div>
              <h2 className="blog-cta-title">{config.blogCardTitle}</h2>
              <p className="blog-cta-description">
                {config.blogCardBody}
              </p>
            </div>
            <Link href="/blog" className="btn btn-primary">
              {config.blogCardCta}
            </Link>
          </div>
        </div>
      </section>

      <section id="contacto" className="section">
        <div className="container">
          <span className="section-tag">{config.contactEyebrow}</span>
          <h2 className="section-title">{config.contactHeading}</h2>
          <p className="contact-description">
            {config.contactBody}
          </p>
          <a href={config.contactHref || 'mailto:contacto@aldoaltunar.dev'} className="btn btn-secondary">
            {config.contactCtaText}
          </a>
        </div>
      </section>
    </main>
  );
}
