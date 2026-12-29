import { useSite } from '../context/SiteContext';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { photo, fashion } from '../data/content';
import Dialog from '../components/Dialog';

export default function Home({ onBook }) {
  const site = useSite();
  const [story, setStory] = useState(false);
  const title = site.homeTitle.split('\n');

  return (
    <>
      <section
        className="hero hero-edition3"
        style={{
          backgroundImage: `linear-gradient(90deg,rgba(12,11,10,.86),rgba(12,11,10,.35)),url('${photo(
            'Sky 3.jpeg'
          )}')`,
        }}
      >
        <div className="hero-content">
          <h1>
            {title.map((line, i) => (
              <span className={'hero-title-line hero-title-line-' + i} key={i}>
                {line}
              </span>
            ))}
          </h1>
          {/*
          <p>
            Mirror Hub Resort & Creative Center. A space to create, celebrate
            and capture the moments that matter.
          </p>*/}
          <div className="actions hero-discovery">
            <Link className="button" to="/gallery">
              Seen <span>↗</span>
            </Link>
            <Link className="button outline" to="/seasons">
              Worn <span>↗</span>
            </Link>
          </div>
          <div className="hero-secondary">
            <button className="text-button" onClick={() => onBook()}>
              Book your experience ↗
            </button>
            <button className="text-button" onClick={() => setStory(true)}>
              ▷ Watch our story
            </button>
          </div>
        </div>
        {/*<div className="hero-index">
          <span>01 / THE MIRROR HUB EXPERIENCE</span>
          <span>Scroll to discover ↓</span>
        </div> */}
      </section>

      <section className="section intro">
        <span className="eyebrow">More than a moment</span>
        <h2>
          A place for <em>your story.</em>
        </h2>
        <p>
          Discover photography, creative experiences and fashion under one
          vision — inspired by the beauty of Rwanda.
        </p>
      </section>

      <section className="section experience-grid">
        <article className="feature">
          <img
            src={photo('Sis.jpeg')}
            alt="Portrait surrounded by lush foliage"
          />
          <div>
            <span className="eyebrow">01 / STUDIO</span>
            <h2>Timeless imagery</h2>
            <p>Portraits, weddings and creative coverage.</p>
            <Link className="text-link" to="/gallery">
              Explore the gallery ↗
            </Link>
          </div>
        </article>
        <article className="feature">
          <img
            src={fashion(6)}
            alt="Gold-toned fashion editorial"
            loading="lazy"
          />
          <div>
            <span className="eyebrow">02 / HOUSE OF SEASONS</span>
            <h2>Wear your story</h2>
            <p>A golden expression of style and creativity.</p>
            <Link className="text-link" to="/seasons">
              Discover Seasons ↗
            </Link>
          </div>
        </article>
        <article className="feature">
          <img
            src={photo('Mountains.jpeg')}
            alt="A person looking over Rwanda's hills"
            loading="lazy"
          />
          <div>
            <span className="eyebrow">03 / EXPERIENCE</span>
            <h2>Beyond the frame</h2>
            <p>Make time for a memorable creative experience.</p>
            <button
              className="text-button"
              onClick={() => onBook('Resort experience')}
            >
              Plan an experience ↗
            </button>
          </div>
        </article>
      </section>

      <Dialog
        open={story}
        onClose={() => setStory(false)}
        title="Our story"
        wide
      >
        {story && (
          <video
            controls
            autoPlay
            playsInline
            preload="metadata"
            className="story-video"
            src={photo('Intro_Mirrorhub.MOV')}
          />
        )}
      </Dialog>
    </>
  );
}
