import { useSite, money, moneyUsd } from '../context/SiteContext';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { gallery, photo, coverage, extraServices } from '../data/content';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductContext';
import SectionHeading from '../components/SectionHeading';
import Dialog from '../components/Dialog';

export default function Gallery({ onBook }) {
  const site = useSite();
  const allPhotos = [
    ...gallery.map(([file, title, category, description, price]) => ({
      url: photo(file),
      key: file,
      title,
      category,
      description,
      price,
      ...site.galleryDetails?.[file],
    })),
    ...site.media
      .filter((x) => x.section === 'gallery')
      .map((x) => ({
        ...x,
        key: x.url,
        ...site.galleryDetails?.[x.url],
        category: x.category || 'Creative',
      })),
  ];
  const [params, setParams] = useSearchParams();
  const tab = params.get('view') === 'coverage' ? 'coverage' : 'gallery';
  const [filter, setFilter] = useState('All');
  const [preview, setPreview] = useState(null);
  const { saved, add, remove } = useCart();
  const packages = useProducts();

  return (
    <section className="section">
      <SectionHeading eyebrow="Through our lens" title={site.galleryTitle}>
        Explore the portfolio or find the perfect photography coverage for your
        occasion.
      </SectionHeading>
      <div className="tabs" aria-label="Gallery sections">
        <button
          aria-pressed={tab === 'gallery'}
          onClick={() => setParams({})}
        >
          Photo gallery
        </button>
        <button
          aria-pressed={tab === 'coverage'}
          onClick={() => setParams({ view: 'coverage' })}
        >
          Photoshoots &amp; coverage
        </button>
      </div>

      {tab === 'gallery' ? (
        <>
          <div className="filters">
            {['All', 'Nature', 'Portraits', 'Architecture', 'Creative'].map(
              (f) => (
                <button
                  className="ghost"
                  aria-pressed={f === filter}
                  key={f}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              )
            )}
          </div>
          <div className="photo-grid">
            {allPhotos
              .filter((x) => filter === 'All' || x.category === filter)
              .map((item) => (
                <article className="photo-tile" key={item.url}>
                  <button
                    className="photo-open"
                    onClick={() => setPreview(item)}
                    aria-label={'View ' + item.title}
                  >
                    <img src={item.url} alt={item.title} loading="lazy" />
                  </button>
                  <div className="photo-caption">
                    <strong>{item.title}</strong>
                    <small>{item.category}</small>
                    <p>{item.description || 'Description coming soon'}</p>
                    <button
                      className="photo-cost"
                      onClick={() => setPreview(item)}
                      aria-label={'Ask for price for ' + item.title}
                    >
                      Ask for price
                    </button>
                  </div>
                </article>
              ))}
          </div>
        </>
      ) : (
        <>
          <div className="intro coverage-title">
            <span className="eyebrow">Wedding photography · 2026</span>
            <h2>For your forever.</h2>
            <p>
              Three signature coverage packages. Contact us for a tailored
              quotation.
            </p>
          </div>
          <div className="package-grid">
            {packages.map((p) => (
              <article
                className={'package ' + p.name.toLowerCase()}
                key={p.name}
              >
                <img
                  src={coverage(p.name.toLowerCase())}
                  alt={'Illustrative ' + p.name + ' wedding coverage reference'}
                  loading="lazy"
                />
                <div className="package-body">
                  <span className="eyebrow">
                    {site.packageDetails[p.name]?.tag || p.tag}
                  </span>
                  <h2>{p.name}</h2>
                  <p className="price">{money(site.prices[p.name])}</p>
                  {!site.pricesApproved && (
                    <p className="fine">
                      Illustrative price · awaiting approval
                    </p>
                  )}
                  <ul>
                    {(site.packageDetails[p.name]?.items || p.items).map(
                      (x) => (
                        <li key={x}>{x}</li>
                      )
                    )}
                  </ul>
                  <div className="actions">
                    <button
                      className="button small"
                      onClick={() => onBook(p.name + ' wedding package')}
                    >
                      Request booking
                    </button>
                    <button
                      className="ghost"
                      aria-pressed={saved.includes(p.name)}
                      onClick={() =>
                        saved.includes(p.name)
                          ? remove(p.name)
                          : add(p.name)
                      }
                    >
                      {saved.includes(p.name) ? 'In cart ✓' : 'Add to cart'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="fine">
            Wedding photographs shown are package reference illustrations, not
            a claim of Mirror Hub client work.
          </p>
          <div className="coverage-title">
            <span className="eyebrow">More occasions</span>
            <h2>Beyond weddings.</h2>
          </div>
          <div className="service-grid">
            {extraServices.map(([t, d, img, s]) => (
              <article key={t}>
                <img
                  src={photo(img)}
                  alt="Creative portfolio reference"
                  loading="lazy"
                />
                <h3>{t}</h3>
                <p>{d}</p>
                <button className="text-button" onClick={() => onBook(s)}>
                  Enquire ↗
                </button>
              </article>
            ))}
          </div>
        </>
      )}

      <Dialog
        open={!!preview}
        onClose={() => setPreview(null)}
        title={preview?.title || 'Photo'}
        wide
      >
        {preview && (
          <>
            <img
              className="lightbox-image"
              src={preview.url}
              alt={preview.title}
            />
            <p>{preview.description || 'Description coming soon'}</p>
            <p className="fine">Illustrative price · USD</p>
            <p className="price">
              {preview.price == null
                ? 'Ask for a quote'
                : moneyUsd(preview.price)}
            </p>
          </>
        )}
      </Dialog>
    </section>
  );
}
