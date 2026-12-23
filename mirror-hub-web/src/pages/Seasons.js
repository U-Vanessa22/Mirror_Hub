import { useState } from 'react';
import { fashion, seasonLooks } from '../data/content';
import { useSite } from '../context/SiteContext';
import Dialog from '../components/Dialog';

export default function Seasons({ onBook }) {
  const site = useSite();
  const [collection, setCollection] = useState('casual');
  const [audience, setAudience] = useState('women');
  const [active, setActive] = useState(null);
  const uploadedLooks = site.media.filter(
    (item) =>
      item.section === 'seasons' &&
      item.collection === collection &&
      item.audience === audience
  );
  const taggedLooks = [
    ...seasonLooks.filter(
      (item) => item.collection === collection && item.audience === audience
    ),
    ...uploadedLooks,
  ];
  const archive = [
    ...Array.from({ length: 7 }, (_, index) => ({
      url: fashion(index + 1),
      title: 'Seasons editorial ' + (index + 1),
    })),
    ...site.media.filter(
      (item) =>
        item.section === 'seasons' && (!item.collection || !item.audience)
    ),
  ];

  return (
    <>
      <section className="seasons-hero">
        <div>
          <span className="eyebrow">THE HOUSE OF</span>
          <h1>SEASONS</h1>
          <p className="season-script">house of seasons</p>
          <span className="gold-rule" />
          <button
            className="button"
            onClick={() => onBook('Seasons enquiry')}
          >
            Enquire about the collection
          </button>
        </div>
        <img src={fashion(1)} alt="Seasons fashion editorial" />
      </section>

      <section className="section seasons-collections">
        <div
          className="tabs"
          role="group"
          aria-label="Outfit collection"
        >
          <button
            aria-pressed={collection === 'casual'}
            onClick={() => setCollection('casual')}
          >
            Casual outfits
          </button>
          <button
            aria-pressed={collection === 'wedding'}
            onClick={() => setCollection('wedding')}
          >
            Wedding outfits
          </button>
        </div>
        <div
          className="filters"
          role="group"
          aria-label="Outfit for"
        >
          <button
            className="ghost"
            aria-pressed={audience === 'men'}
            onClick={() => setAudience('men')}
          >
            Men
          </button>
          <button
            className="ghost"
            aria-pressed={audience === 'women'}
            onClick={() => setAudience('women')}
          >
            Women
          </button>
        </div>
        {taggedLooks.length ? (
          <div className="fashion-grid">
            {taggedLooks.map((item) => (
              <button
                className="photo-tile"
                key={item.url}
                onClick={() => setActive(item)}
              >
                <img src={item.url} alt={item.title} loading="lazy" />
                <span>{item.title}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="empty-outfits" role="status">
            No {audience}&apos;s {collection} outfits have been added yet. Add
            them from Staff access under Media.
          </p>
        )}

        <div className="intro coverage-title">
          <span className="eyebrow">Editorial lookbook</span>
          <h2>{site.seasonsTitle}</h2>
          <p>Explore our existing collection imagery.</p>
        </div>
        <div className="fashion-grid">
          {archive.map((item) => (
            <button
              className="photo-tile"
              key={item.url}
              onClick={() => setActive(item)}
            >
              <img src={item.url} alt={item.title} loading="lazy" />
              <span>{item.title}</span>
            </button>
          ))}
        </div>
      </section>

      <Dialog
        open={!!active}
        onClose={() => setActive(null)}
        title={active?.title || 'Collection'}
        wide
      >
        {active && (
          <img
            className="lightbox-image"
            src={active.url}
            alt={active.title}
          />
        )}
      </Dialog>
    </>
  );
}
