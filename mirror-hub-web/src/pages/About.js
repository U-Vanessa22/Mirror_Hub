import { useSite } from '../context/SiteContext';
import SectionHeading from '../components/SectionHeading';
import { photo } from '../data/content';

const values = [
  ['01', 'Creativity', 'Make space for new ideas and meaningful expression.'],
  ['02', 'Authenticity', 'Celebrate identity and tell stories with care.'],
  ['03', 'Excellence', 'Bring intention to every detail and experience.'],
  ['04', 'Culture', 'Honor the inspiration of Rwandan heritage.'],
  ['05', 'Connection', 'Create experiences that bring people together.'],
];

export default function About({ onBook }) {
  const s = useSite();

  return (
    <>
      <section className="section about-page">
        <SectionHeading
          eyebrow="The story behind the mirror"
          title={s.aboutTitle}
        >
          A creative identity shaped by art, culture and memorable experiences.
        </SectionHeading>
        <div className="split">
          <video
            className="about-video"
            src={photo('Intro_Mirrorhub.MOV')}
            controls
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-label="Mirror Hub studio story"
          />
          <div>
            <span className="eyebrow">Our vision</span>
            <h2>Creativity with purpose.</h2>
            <p>{s.aboutText}</p>
            <button className="button" onClick={() => onBook()}>
              Meet us through an experience
            </button>
          </div>
        </div>
      </section>
      <section className="section values">
        <span className="eyebrow">What guides us</span>
        <h2>Our core values</h2>
        <div className="values-grid">
          {values.map(([n, t, d]) => (
            <article key={n}>
              <span className="eyebrow">{n}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
