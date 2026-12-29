import { useState, useEffect, useCallback, useRef } from 'react';
import {
  api,
  localDay,
  packages,
  gallery,
  photo,
  seasonLooks,
} from '../data/content';
import { upload as uploadBlob } from '@vercel/blob/client';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import { money } from '../context/SiteContext';
import SectionHeading from '../components/SectionHeading';

const times = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
];
const tabs = [
  'Overview',
  'Bookings',
  'Orders',
  'Notifications',
  'Messages',
  'Content & prices',
  'Media',
  'Stock',
  'Destinations',
  'Settings',
];
const blankPlace = {
  name: '',
  region: '',
  category: '',
  description: '',
  destination: '',
  stay: '',
  price: null,
};
const mirrorHubImages = [
  'Bof.jpeg',
  'Buildings.jpeg',
  'Car.jpeg',
  'Fanta.jpeg',
  'IMG_0538.JPG.jpeg',
  'IMG_2760.PNG',
  'IMG_2761.PNG',
  'IMG_2762.PNG',
  'IMG_2763.PNG',
  'IMG_2764.PNG',
  'IMG_3750.JPG.jpeg',
  'Mountains.jpeg',
  'Rain.jpeg',
  'Sis.jpeg',
  'Sky 2.jpeg',
  'Sky 3.jpeg',
  'Sky$Building.jpeg',
  'Sky1.jpeg',
  'Swamps.jpeg',
];
const galleryDetailsByFile = Object.fromEntries(
  gallery.map(([file, title, category, description, price]) => [
    file,
    { title, category, description, price },
  ])
);
const bundledMedia = [
  ...mirrorHubImages.map((file) => {
    const details = galleryDetailsByFile[file];
    return {
      url: photo(file),
      title:
        details?.title ||
        file.replace(/\.(?:JPG\.)?(?:jpeg|jpg|png)$/i, ''),
      section: 'Mirror Hub',
      detailKey: file,
      category: details?.category,
      description: details?.description || '',
      price: details?.price ?? null,
      bundled: true,
    };
  }),
];

function SiteEditor({ site, save, mode, busy }) {
  const [draft, setDraft] = useState(site);
  const field = (k, label = k) => (
    <label key={k}>
      {label}
      <input
        value={draft[k] || ''}
        onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.value }))}
      />
    </label>
  );
  const setPlace = (i, k, v) =>
    setDraft((d) => ({
      ...d,
      places: d.places.map((p, j) => (i === j ? { ...p, [k]: v } : p)),
    }));
  const galleryItems = [
    ...gallery.map(([file, title, category, description, price]) => ({
      key: file,
      title,
      category,
      description,
      price,
    })),
    ...draft.media
      .filter((item) => item.section === 'gallery')
      .map((item) => ({ ...item, key: item.url })),
  ];
  const setGalleryDetail = (key, field, value) =>
    setDraft((d) => ({
      ...d,
      galleryDetails: {
        ...d.galleryDetails,
        [key]: {
          ...d.galleryDetails?.[key],
          [field]: value,
        },
      },
    }));
  const hasUnsavedChanges = JSON.stringify(draft) !== JSON.stringify(site);

  return (
    <form
      className="form admin-panel"
      onSubmit={(e) => {
        e.preventDefault();
        save(draft);
      }}
    >
      {mode === 'Content & prices' ? (
        <>
          <h2>Website copy &amp; photography packages</h2>
          <label>
            Homepage headline (one line per row)
            <textarea
              rows={3}
              maxLength={250}
              value={draft.homeTitle}
              onChange={(e) =>
                setDraft((d) => ({ ...d, homeTitle: e.target.value }))
              }
            />
          </label>
          {[
            'aboutTitle',
            'galleryTitle',
            'seasonsTitle',
            'contactTitle',
          ].map((k) => field(k))}
          <label>
            About description
            <textarea
              rows={4}
              value={draft.aboutText}
              onChange={(e) =>
                setDraft((d) => ({ ...d, aboutText: e.target.value }))
              }
            />
          </label>
          <h2>Gallery photo descriptions &amp; costs</h2>
          <p className="fine">
            Gallery prices are illustrative USD amounts. Leave a
            description or price blank to request a custom quote.
          </p>
          <div className="admin-card-grid">
            {galleryItems.map((item) => {
              const details = draft.galleryDetails?.[item.key] || {};
              return (
                <div className="admin-sub" key={item.key}>
                  <h3>{item.title}</h3>
                  <p className="fine">{item.category}</p>
                  {item.key.includes('/') ? (
                    <img
                      className="admin-photo-preview"
                      src={item.url}
                      alt={item.title}
                    />
                  ) : (
                    <img
                      className="admin-photo-preview"
                      src={photo(item.key)}
                      alt={item.title}
                    />
                  )}
                  <label>
                    Description
                    <textarea
                      rows={2}
                      maxLength={500}
                      value={details.description ?? item.description ?? ''}
                      onChange={(e) =>
                        setGalleryDetail(
                          item.key,
                          'description',
                          e.target.value
                        )
                      }
                    />
                  </label>
                  <label>
                    Illustrative price (USD)
                    <input
                      type="number"
                      min="0"
                      max="100000000"
                      value={
                        details.price !== undefined
                          ? details.price ?? ''
                          : item.price ?? ''
                      }
                      onChange={(e) =>
                        setGalleryDetail(
                          item.key,
                          'price',
                          e.target.value === '' ? null : Number(e.target.value)
                        )
                      }
                    />
                  </label>
                </div>
              );
            })}
          </div>
          <div className="admin-card-grid">
            {packages.map((p) => (
              <div key={p.name} className="admin-sub">
                <h3>{p.name}</h3>
                <label>
                  Price (RWF)
                  <input
                    type="number"
                    min="0"
                    max="100000000"
                    required
                    value={draft.prices[p.name]}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        prices: {
                          ...d.prices,
                          [p.name]: Number(e.target.value),
                        },
                      }))
                    }
                  />
                </label>
                <label>
                  Package subtitle
                  <input
                    value={draft.packageDetails[p.name]?.tag ?? p.tag}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        packageDetails: {
                          ...d.packageDetails,
                          [p.name]: {
                            items: d.packageDetails[p.name]?.items || p.items,
                            tag: e.target.value,
                          },
                        },
                      }))
                    }
                  />
                </label>
                <label>
                  Included items (one per line)
                  <textarea
                    rows={5}
                    value={(draft.packageDetails[p.name]?.items || p.items).join(
                      '\n'
                    )}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        packageDetails: {
                          ...d.packageDetails,
                          [p.name]: {
                            tag: d.packageDetails[p.name]?.tag ?? p.tag,
                            items: e.target.value.split('\n'),
                          },
                        },
                      }))
                    }
                  />
                </label>
              </div>
            ))}
          </div>
          <label className="check-row">
            <input
              type="checkbox"
              checked={draft.pricesApproved}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  pricesApproved: e.target.checked,
                }))
              }
            />
            Approve prices and enable order requests
          </label>
        </>
      ) : mode === 'Destinations' ? (
        <>
          <h2>Travel destinations</h2>
          <div className="admin-destination-grid">
            {draft.places.map((p, i) => (
              <div className="admin-sub form" key={i}>
                {['name', 'region', 'category', 'destination', 'stay'].map(
                  (k) => (
                    <label key={k}>
                      {k}
                      <input
                        required
                        value={p[k]}
                        onChange={(e) => setPlace(i, k, e.target.value)}
                      />
                    </label>
                  )
                )}
                <label>
                  Description
                  <textarea
                    required
                    value={p.description}
                    onChange={(e) => setPlace(i, 'description', e.target.value)}
                  />
                </label>
                <label>
                  Indicative nightly accommodation price (RWF; blank = check
                  rates)
                  <input
                    type="number"
                    min="0"
                    value={p.price ?? ''}
                    onChange={(e) =>
                      setPlace(
                        i,
                        'price',
                        e.target.value === '' ? null : Number(e.target.value)
                      )
                    }
                  />
                </label>
                <label>
                  Destination photo
                  <select
                    value={p.image || ''}
                    onChange={(e) => setPlace(i, 'image', e.target.value)}
                  >
                    <option value="">Default illustrative landscape</option>
                    {draft.media
                      .filter((m) => m.section === 'maps')
                      .map((m) => (
                        <option key={m.url} value={m.url}>
                          {m.title}
                        </option>
                      ))}
                  </select>
                </label>
                <button
                  type="button"
                  className="ghost"
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      places: d.places.filter((_, j) => i !== j),
                    }))
                  }
                >
                  Remove destination
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="ghost"
            onClick={() =>
              setDraft((d) => ({
                ...d,
                places: [...d.places, { ...blankPlace }],
              }))
            }
          >
            + Add destination
          </button>
        </>
      ) : (
        <>
          <h2>Business settings</h2>
          {['email', 'phone', 'website', 'address'].map((k) => field(k))}
          <h3>Social profiles</h3>
          {Object.keys(draft.socials).map((k) => (
            <label key={k}>
              {k}
              <input
                type="url"
                value={draft.socials[k]}
                onChange={(e) =>
                  setDraft((d) => ({
                    ...d,
                    socials: { ...d.socials, [k]: e.target.value },
                  }))
                }
              />
            </label>
          ))}
          <h3>Regular opening hours</h3>
          <div className="check-grid">
            {times.map((t) => (
              <label className="check-row" key={t}>
                <input
                  type="checkbox"
                  checked={draft.hours.includes(t)}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      hours: e.target.checked
                        ? [...d.hours, t]
                        : d.hours.filter((x) => x !== t),
                    }))
                  }
                />
                {t}
              </label>
            ))}
          </div>
          <h3>Weekly closed days</h3>
          <div className="check-grid">
            {[
              'Sunday',
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
            ].map((d, i) => (
              <label className="check-row" key={d}>
                <input
                  type="checkbox"
                  checked={draft.closedDays.includes(i)}
                  onChange={(e) =>
                    setDraft((v) => ({
                      ...v,
                      closedDays: e.target.checked
                        ? [...v.closedDays, i]
                        : v.closedDays.filter((x) => x !== i),
                    }))
                  }
                />
                {d}
              </label>
            ))}
          </div>
          <p className="fine">
            Changing hours does not cancel existing reservations. Email delivery
            requires server environment configuration.
          </p>
        </>
      )}
      <button className="button" disabled={busy}>
        Save changes
      </button>
      {hasUnsavedChanges && (
        <p className="fine">You have unsaved changes. Save before leaving this tab.</p>
      )}
    </form>
  );
}

function InventoryEditor({ inventory = [], looks = [], save, busy }) {
  const [items, setItems] = useState(inventory);
  const formRef = useRef(null);
  const [draft, setDraft] = useState({
    outfit: '',
    collection: 'casual',
    audience: 'men',
    size: '',
    color: '',
    quantity: '',
    price: '',
  });
  const update = (id, field, value) =>
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const hasUnsavedChanges = JSON.stringify(items) !== JSON.stringify(inventory);

  return (
    <div className="admin-panel">
      <h2>Clothing stock</h2>
      <div className="values-grid admin-stats">
        <article>
          <span className="eyebrow">Variants tracked</span>
          <h3>{items.length}</h3>
        </article>
        <article>
          <span className="eyebrow">Units in stock</span>
          <h3>{totalUnits}</h3>
        </article>
        <article>
          <span className="eyebrow">Low stock (3 or less)</span>
          <h3>{items.filter((item) => item.quantity <= 3).length}</h3>
        </article>
      </div>
      <p className="fine">
        Each row tracks one outfit, size, and colour combination. Enter the
        physical count you have; prices are optional sample USD amounts.
      </p>
      {hasUnsavedChanges && (
        <p className="notice">
          Stock changes are not saved yet. Click “Save stock changes” before
          leaving this tab.
        </p>
      )}
      <h3>Seasons clothing looks</h3>
      <p className="fine">
        All dresses and suits from Seasons appear here. Add a size, colour, and
        quantity variant to track actual stock; photos do not imply inventory.
      </p>
      {looks.length ? (
        <div className="admin-card-grid stock-card-grid stock-look-grid">
          {looks.map((look) => {
            const variants = items.filter(
              (item) =>
                item.outfit === look.title &&
                item.collection === look.collection &&
                item.audience === look.audience
            );
            const units = variants.reduce(
              (total, variant) => total + variant.quantity,
              0
            );
            return (
              <article className="admin-sub" key={look.url}>
                <img src={look.url} alt={look.title} loading="lazy" />
                <h3>{look.title}</h3>
                <p className="fine">
                  {look.collection} · {look.audience}
                </p>
                <p className="fine">
                  {variants.length
                    ? `${variants.length} variant${variants.length === 1 ? '' : 's'} · ${units} unit${units === 1 ? '' : 's'} tracked`
                    : 'No stock variants tracked yet'}
                </p>
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    setDraft((current) => ({
                      ...current,
                      outfit: look.title,
                      collection: look.collection,
                      audience: look.audience,
                    }));
                    formRef.current?.scrollIntoView?.({
                      behavior: 'smooth',
                      block: 'center',
                    });
                  }}
                >
                  Add stock variant
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="notice">No Seasons clothing photos are available.</p>
      )}
      <form
        id="stock-variant-form"
        ref={formRef}
        className="form admin-sub"
        onSubmit={(event) => {
          event.preventDefault();
          setItems((current) => [
            ...current,
            {
              id: crypto.randomUUID(),
              ...draft,
              outfit: draft.outfit.trim(),
              size: draft.size.trim(),
              color: draft.color.trim(),
              quantity: Number(draft.quantity),
              price: draft.price === '' ? null : Number(draft.price),
            },
          ]);
          setDraft({
            outfit: '',
            collection: 'casual',
            audience: 'men',
            size: '',
            color: '',
            quantity: '',
            price: '',
          });
        }}
      >
        <h3>Add a clothing variant</h3>
        <label>
          Outfit / item name
          <input
            required
            maxLength={120}
            list="stock-outfits"
            value={draft.outfit}
            onChange={(event) => {
              const outfit = event.target.value;
              const look = looks.find((item) => item.title === outfit);
              setDraft((current) => ({
                ...current,
                outfit,
                ...(look
                  ? {
                      collection: look.collection,
                      audience: look.audience,
                    }
                  : {}),
              }));
            }}
          />
        </label>
        <datalist id="stock-outfits">
          {looks.map((look) => (
            <option
              key={look.url}
              value={look.title}
              label={look.collection + ' · ' + look.audience}
            />
          ))}
        </datalist>
        <div className="fields">
          <label>
            Collection
            <select
              value={draft.collection}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  collection: event.target.value,
                }))
              }
            >
              <option value="casual">Casual</option>
              <option value="wedding">Wedding</option>
            </select>
          </label>
          <label>
            Audience
            <select
              value={draft.audience}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  audience: event.target.value,
                }))
              }
            >
              <option value="men">Men</option>
              <option value="women">Women</option>
            </select>
          </label>
          <label>
            Size
            <input
              required
              maxLength={40}
              value={draft.size}
              onChange={(event) =>
                setDraft((current) => ({ ...current, size: event.target.value }))
              }
            />
          </label>
          <label>
            Colour
            <input
              required
              maxLength={40}
              value={draft.color}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  color: event.target.value,
                }))
              }
            />
          </label>
          <label>
            Quantity
            <input
              type="number"
              min="0"
              max="999999"
              required
              value={draft.quantity}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  quantity: event.target.value,
                }))
              }
            />
          </label>
          <label>
            Sample price (USD, optional)
            <input
              type="number"
              min="0"
              max="1000000"
              value={draft.price}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  price: event.target.value,
                }))
              }
            />
          </label>
        </div>
        <button className="ghost">Add variant</button>
      </form>
      {items.length ? (
        <div className="admin-card-grid stock-list stock-card-grid">
          {items.map((item) => (
            <div
              className="admin-sub stock-item"
              key={item.id || item.outfit + item.size + item.color}
            >
              <h3>{item.outfit}</h3>
              <div className="fields">
                <label>
                  Collection
                  <select
                    value={item.collection}
                    onChange={(event) =>
                      update(item.id, 'collection', event.target.value)
                    }
                  >
                    <option value="casual">Casual</option>
                    <option value="wedding">Wedding</option>
                  </select>
                </label>
                <label>
                  Audience
                  <select
                    value={item.audience}
                    onChange={(event) =>
                      update(item.id, 'audience', event.target.value)
                    }
                  >
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                  </select>
                </label>
                <label>
                  Size
                  <input
                    value={item.size}
                    onChange={(event) =>
                      update(item.id, 'size', event.target.value)
                    }
                  />
                </label>
                <label>
                  Colour
                  <input
                    value={item.color}
                    onChange={(event) =>
                      update(item.id, 'color', event.target.value)
                    }
                  />
                </label>
                <label>
                  Quantity
                  <input
                    type="number"
                    min="0"
                    max="999999"
                    value={item.quantity}
                    onChange={(event) =>
                      update(item.id, 'quantity', Number(event.target.value))
                    }
                  />
                </label>
                <label>
                  Sample price (USD)
                  <input
                    type="number"
                    min="0"
                    max="1000000"
                    value={item.price ?? ''}
                    onChange={(event) =>
                      update(
                        item.id,
                        'price',
                        event.target.value === '' ? null : Number(event.target.value)
                      )
                    }
                  />
                </label>
              </div>
              <button
                type="button"
                className="ghost"
                onClick={() =>
                  setItems((current) =>
                    current.filter((entry) => entry.id !== item.id)
                  )
                }
              >
                Remove variant
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="notice">No clothing variants added yet.</p>
      )}
      <button
        className="button"
        disabled={busy}
        onClick={() => save(items)}
      >
        Save stock changes
      </button>
    </div>
  );
}

function MediaCard({ item, db, change, busy }) {
  const [title, setTitle] = useState(item.title);
  const [category, setCategory] = useState(item.category || '');
  const [description, setDescription] = useState(item.description || '');
  const [price, setPrice] = useState(
    item.price == null ? '' : String(item.price)
  );
  const [saveError, setSaveError] = useState('');

  async function saveDetails() {
    const saved = await change('site', {
      galleryDetails: {
        ...db.site.galleryDetails,
        [item.detailKey]: {
          title,
          ...(category ? { category } : {}),
          description,
          price: price === '' ? null : Number(price),
        },
      },
    });
    setSaveError(saved ? '' : 'Details were not saved. Please try again.');
  }

  return (
    <article>
      <img src={item.url} alt={title} loading="lazy" />
      <p>
        {title} · {item.section}
      </p>
      {item.bundled ? (
        <span className="media-origin">Built in</span>
      ) : (
        <button
          className="ghost"
          disabled={busy}
          onClick={() => change('media/remove', { url: item.url })}
        >
          Unpublish
        </button>
      )}
      {item.detailKey && (
        <details className="media-details">
          <summary>Edit photo details</summary>
          <div className="form">
            <label>
              Title
              <input
                maxLength={120}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </label>
            {category && (
              <label>
                Category
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  {['Nature', 'Portraits', 'Architecture', 'Creative'].map(
                    (option) => (
                      <option key={option}>{option}</option>
                    )
                  )}
                </select>
              </label>
            )}
            <label>
              Description
              <textarea
                rows={3}
                maxLength={500}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
            <label>
              Illustrative price (USD; blank = ask for a quote)
              <input
                type="number"
                min="0"
                max="100000000"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
              />
            </label>
            <button
              type="button"
              className="ghost"
              disabled={busy}
              onClick={saveDetails}
            >
              Save photo details
            </button>
            {saveError && <p className="error">{saveError}</p>}
          </div>
        </details>
      )}
    </article>
  );
}

function Media({ db, change, busy, token }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [section, setSection] = useState('gallery');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Portraits');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [collection, setCollection] = useState('casual');
  const [audience, setAudience] = useState('women');
  const [err, setErr] = useState('');

  async function upload(e) {
    e.preventDefault();
    if (!file || file.size > 5 * 1024 * 1024) {
      return setErr('Choose an image up to 5 MB.');
    }

    const metadata = {
      section,
      title,
      category,
      description,
      price: price === '' ? null : Number(price),
      collection,
      audience,
    };
    if (process.env.REACT_APP_VERCEL_BLOB_UPLOAD === 'true') {
      setUploading(true);
      try {
        const blob = await uploadBlob('mirror-hub/' + file.name, file, {
          access: 'public',
          handleUploadUrl: '/api/admin/blob-upload',
          clientPayload: JSON.stringify({ adminToken: token }),
        });
        const saved = await change('media/register', {
          ...metadata,
          url: blob.url,
        });
        if (saved) {
          setErr('');
          setTitle('');
          setDescription('');
          setPrice('');
          setFile(null);
        } else {
          setErr('Image uploaded, but its details were not saved. Please try again.');
        }
      } catch (error) {
        setErr(error.message || 'Image upload failed. Please try again.');
      } finally {
        setUploading(false);
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string') {
        setErr('Unable to read image.');
        return;
      }
      const saved = await change('media', {
        ...metadata,
        data: reader.result,
      });
      if (saved) {
        setErr('');
        setTitle('');
        setDescription('');
        setPrice('');
        setFile(null);
      } else {
        setErr('Upload failed. See the dashboard message for details.');
      }
    };
    reader.onerror = () => setErr('Unable to read image.');
    reader.readAsDataURL(file);
  }

  const mediaItems = [
    ...bundledMedia.map((item) => ({
      ...item,
      ...db.site.galleryDetails?.[item.detailKey],
    })),
    ...db.site.media.map((item) => ({
      ...item,
      bundled: false,
      ...(item.section === 'gallery'
        ? {
            detailKey: item.url,
            ...db.site.galleryDetails?.[item.url],
          }
        : {}),
    })),
  ];

  return (
    <div className="admin-panel">
      <h2>Images on the site</h2>
      <p className="fine">
        Built-in Mirror Hub photos are part of the site. Uploaded images can be
        unpublished here.
      </p>
      <div className="admin-media">
        {mediaItems.map((item) => (
          <MediaCard
            key={item.url}
            item={item}
            db={db}
            change={change}
            busy={busy}
          />
        ))}
      </div>
      <h2>Upload photography</h2>
      <form className="form" onSubmit={upload}>
        <label>
          Title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>
        <label>
          Page
          <select
            value={section}
            onChange={(e) => setSection(e.target.value)}
          >
            <option value="gallery">Gallery</option>
            <option value="seasons">Seasons</option>
            <option value="maps">Mirror Maps</option>
          </select>
        </label>
        {section === 'gallery' ? (
          <label>
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {['Portraits', 'Nature', 'Architecture', 'Creative'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        ) : null}
        {section === 'seasons' && (
          <>
            <label>
              Outfit collection
              <select
                value={collection}
                onChange={(e) => setCollection(e.target.value)}
              >
                <option value="casual">Casual outfits</option>
                <option value="wedding">Wedding outfits</option>
              </select>
            </label>
            <label>
              For
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              >
                <option value="men">Men</option>
                <option value="women">Women</option>
              </select>
            </label>
          </>
        )}
        {section === 'gallery' && (
          <>
            <label>
              Description
              <textarea
                rows={3}
                required
                maxLength={500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
            <label>
              Illustrative price (USD; leave blank to ask for a quote)
              <input
                type="number"
                min="0"
                max="1000000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </label>
          </>
        )}
        <label>
          Image (JPEG, PNG, WebP)
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
            onChange={(e) => setFile(e.target.files?.[0] || null)}
          />
        </label>
        <button className="button" disabled={busy || uploading}>
          {uploading ? 'Uploading…' : 'Upload'}
        </button>
        {err && <p className="error">{err}</p>}
      </form>
    </div>
  );
}

export default function AdminDashboard() {
  const [token, setToken] = useState('');
  const [tokenVisible, setTokenVisible] = useState(false);
  const [db, setDb] = useState(null);
  const [tab, setTab] = useState('Overview');
  const [date, setDate] = useState(localDay);
  const [time, setTime] = useState(times[0]);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [chatId, setChatId] = useState('');
  const [reply, setReply] = useState('');
  const [revision, setRevision] = useState(0);

  const load = useCallback(
    async () =>
      api('/api/admin/bookings', {
        headers: { Authorization: 'Bearer ' + token },
      }),
    [token]
  );
  const logged = !!db;
  const editing = [
    'Content & prices',
    'Media',
    'Stock',
    'Destinations',
    'Settings',
  ].includes(tab);

  useEffect(() => {
    if (!logged || editing) return;
    const t = setInterval(
      () =>
        load()
          .then(setDb)
          .catch(() => {}),
      5000
    );
    return () => clearInterval(t);
  }, [logged, load, editing]);

  async function login(e) {
    e.preventDefault();
    setBusy(true);
    try {
      setDb(await load());
      setNotice('');
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function change(path, body) {
    setBusy(true);
    try {
      await api('/api/admin/' + path, {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + token },
        body: JSON.stringify(body),
      });
      setDb(await load());
      setNotice('Changes saved.');
      if (path === 'site' || path === 'inventory')
        setRevision((n) => n + 1);
      return true;
    } catch (e) {
      setNotice(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  const notifications = db
    ? [
        ...db.bookings.map((b) => ({
          id: b.reference,
          label: 'Booking · ' + b.service,
          detail: b.name + ' · ' + b.date + ' ' + b.time,
          at: b.createdAt,
        })),
        ...db.contacts.map((c) => ({
          id: c.id,
          label: 'Contact · ' + c.subject,
          detail: c.name + ' · ' + c.email,
          at: c.createdAt,
        })),
        ...db.orders.map((o) => ({
          id: o.id,
          label: 'Order · ' + money(o.total),
          detail: o.name,
          at: o.createdAt,
        })),
        ...Object.values(db.chats).flatMap((c) =>
          c.messages
            .filter((m) => m.by === 'visitor')
            .map((m) => ({
              id: m.id,
              label: 'Chat message',
              detail: m.text,
              at: m.createdAt,
            }))
        ),
      ].sort((a, b) => b.at.localeCompare(a.at))
    : [];
  const unread = notifications.filter((n) => !db.seen.includes(n.id));
  const views = db ? Object.entries(db.views).sort().slice(-14) : [];
  const count = (v) => Object.values(v).reduce((a, b) => a + b, 0);
  const maxViews = Math.max(1, ...views.map(([, v]) => count(v)));
  const chats = db ? Object.values(db.chats) : [];
  const chat = chats.find((c) => c.id === chatId);
  const salesDays = db
    ? [
        ...new Set(
          db.orders
            .filter((o) => o.status === 'paid')
            .map((o) => o.createdAt.slice(0, 10))
        ),
      ]
        .sort()
        .slice(-14)
        .map((d) => [
          d,
          db.orders
            .filter(
              (o) =>
                o.status === 'paid' && o.createdAt.slice(0, 10) === d
            )
            .reduce((a, o) => a + o.total, 0),
        ])
    : [];
  const maxSales = Math.max(1, ...salesDays.map(([, v]) => v));

  return (
    <section className="section dashboard">
      <SectionHeading
        eyebrow="Private staff workspace"
        title="Mirror Hub control center."
      >
        Manage content, availability, messages and business activity.
      </SectionHeading>
      {!db ? (
        <form className="form admin-login" onSubmit={login}>
          <label htmlFor="admin-token">
            Administrator token
          </label>
          <div className="token-input">
            <input
              id="admin-token"
              type={tokenVisible ? 'text' : 'password'}
              value={token}
              required
              onChange={(e) => setToken(e.target.value)}
              autoComplete="off"
            />
            <button
              type="button"
              className="token-visibility"
              aria-label={
                tokenVisible ? 'Hide administrator token' : 'Show administrator token'
              }
              aria-pressed={tokenVisible}
              title={tokenVisible ? 'Hide token' : 'Show token'}
              onClick={() => setTokenVisible((visible) => !visible)}
            >
              {tokenVisible ? (
                <FaEyeSlash aria-hidden="true" />
              ) : (
                <FaEye aria-hidden="true" />
              )}
            </button>
          </div>
          <button className="button" disabled={busy}>
            Unlock dashboard
          </button>
        </form>
      ) : (
        <>
          <div className="admin-top">
            <span className="eyebrow">
              ● Connected ·{' '}
              {editing ? 'live refresh paused while editing' : 'refreshes every 5 seconds'}
            </span>
            <button
              className="ghost"
              onClick={() => {
                setToken('');
                setDb(null);
                setNotice('');
              }}
            >
              Lock dashboard
            </button>
          </div>
          <div className="admin-layout">
            <nav className="admin-nav" aria-label="Dashboard sections">
              {tabs.map((t) => (
                <button
                  className="ghost"
                  key={t}
                  aria-pressed={tab === t}
                  onClick={() => setTab(t)}
                >
                  {t}
                  {t === 'Notifications' && unread.length > 0
                    ? ' (' + unread.length + ')'
                    : ''}
                </button>
              ))}
            </nav>
            <div className="admin-main">
              {notice && (
                <p className="notice" role="status">
                  {notice}
                </p>
              )}
              {tab === 'Overview' && (
                <section className="admin-overview">
                  <div className="values-grid admin-stats">
                    {[
                      ['Bookings', db.bookings.length],
                      [
                        'Pending bookings',
                        db.bookings.filter((b) => b.status === 'pending')
                          .length,
                      ],
                      ['Order requests', db.orders.length],
                      [
                        'Paid sales',
                        money(
                          db.orders
                            .filter((o) => o.status === 'paid')
                            .reduce((a, o) => a + o.total, 0)
                        ),
                      ],
                      [
                        'Page views',
                        Object.values(db.views).reduce(
                          (a, v) => a + count(v),
                          0
                        ),
                      ],
                      ['Unread alerts', unread.length],
                    ].map(([k, v]) => (
                      <article key={k}>
                        <span className="eyebrow">{k}</span>
                        <h3>{v}</h3>
                      </article>
                    ))}
                  </div>
                  <div className="overview-panels">
                    <div className="admin-panel">
                      <h2>Website visits</h2>
                      <p className="fine">
                        Anonymous page views, not unique visitors · last 14
                        recorded days.
                      </p>
                      {views.length ? (
                        views.map(([day, v]) => (
                          <div className="chart-row" key={day}>
                            <span>{day}</span>
                            <div className="chart-track">
                              <div
                                style={{
                                  width: (count(v) / maxViews) * 100 + '%',
                                }}
                              />
                            </div>
                            <strong>{count(v)}</strong>
                          </div>
                        ))
                      ) : (
                        <div className="overview-empty">
                          No page views recorded yet.
                        </div>
                      )}
                    </div>
                    <div className="admin-panel">
                      <h2>Paid sales by order date</h2>
                      {salesDays.length ? (
                        salesDays.map(([d, v]) => (
                          <div className="chart-row sales-row" key={d}>
                            <span>{d}</span>
                            <div className="chart-track">
                              <div
                                style={{ width: (v / maxSales) * 100 + '%' }}
                              />
                            </div>
                            <strong>{money(v)}</strong>
                          </div>
                        ))
                      ) : (
                        <div className="overview-empty">
                          No verified paid orders yet. Mark an order as paid
                          after confirming payment to see sales here.
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="admin-panel overview-summary">
                    <h2>Orders &amp; reservations</h2>
                    <div className="overview-status-grid">
                      {['pending', 'confirmed', 'cancelled'].map((status) => (
                        <article className="overview-status-card" key={status}>
                          <span>{status}</span>
                          <strong>
                            {db.bookings.filter((b) => b.status === status)
                              .length}{' '}
                            bookings ·{' '}
                            {db.orders.filter((o) => o.status === status).length}{' '}
                            orders
                          </strong>
                        </article>
                      ))}
                      <article className="overview-status-card">
                        <span>Paid orders</span>
                        <strong>
                          {db.orders.filter((o) => o.status === 'paid').length}
                        </strong>
                      </article>
                    </div>
                  </div>
                </section>
              )}
              {tab === 'Bookings' && (
                <>
                  <div className="admin-panel">
                    <h2>Block or reopen an appointment</h2>
                    <div className="fields">
                      <label>
                        Date
                        <input
                          type="date"
                          min={localDay()}
                          max={localDay(90)}
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                        />
                      </label>
                      <label>
                        Time
                        <select
                          value={time}
                          onChange={(e) => setTime(e.target.value)}
                        >
                          {times.map((t) => (
                            <option key={t}>{t}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="actions">
                      <button
                        className="button small"
                        disabled={busy}
                        onClick={() =>
                          change('block', { date, time, blocked: true })
                        }
                      >
                        Block time
                      </button>
                      <button
                        className="ghost"
                        disabled={busy}
                        onClick={() =>
                          change('block', { date, time, blocked: false })
                        }
                      >
                        Reopen time
                      </button>
                    </div>
                    <p className="fine">
                      Blocked:{' '}
                      {db.blocked
                        .map((b) => b.date + ' ' + b.time)
                        .join(' · ') || 'None'}
                    </p>
                  </div>
                  <div className="admin-card-grid">
                    {db.bookings
                      .slice()
                      .reverse()
                      .map((b) => (
                        <article
                          className="admin-sub booking-card"
                          key={b.reference}
                        >
                          <div className="booking-card-heading">
                            <h3>{b.reference}</h3>
                            <span className="booking-status">{b.status}</span>
                          </div>
                          <p>
                            <strong>Customer</strong>
                            <br />
                            {b.name} · {b.contact}
                          </p>
                          <p>
                            <strong>Experience</strong>
                            <br />
                            {b.service}
                          </p>
                          <p>
                            <strong>Appointment</strong>
                            <br />
                            {b.date} · {b.time}
                          </p>
                          {b.notes && (
                            <p className="preserve">
                              <strong>Notes</strong>
                              <br />
                              {b.notes}
                            </p>
                          )}
                          <p className="fine">
                            Email: {b.emailStatus || 'not tracked'}
                          </p>
                          <div className="actions">
                            <button
                              className="ghost"
                              disabled={busy || b.status !== 'pending'}
                              onClick={() =>
                                change('status', {
                                  reference: b.reference,
                                  status: 'confirmed',
                                })
                              }
                            >
                              Confirm
                            </button>
                            <button
                              className="ghost"
                              disabled={busy || b.status === 'cancelled'}
                              onClick={() =>
                                change('status', {
                                  reference: b.reference,
                                  status: 'cancelled',
                                })
                              }
                            >
                              Cancel
                            </button>
                          </div>
                        </article>
                      ))}
                    {!db.bookings.length && <p>No reservations yet.</p>}
                  </div>
                </>
              )}
              {tab === 'Orders' && (
                <div className="admin-panel">
                  <h2>Order requests</h2>
                  <div className="admin-card-grid">
                    {db.orders
                      .slice()
                      .reverse()
                      .map((o) => (
                        <article className="admin-sub" key={o.id}>
                          <h3>
                            {o.id} · {money(o.total)}
                          </h3>
                          <p>
                            {o.name} · {o.contact}
                          </p>
                          <p>
                            {o.items
                              .map((i) => i.name + ' ' + money(i.price))
                              .join(' · ')}
                          </p>
                          <label>
                            Status
                            <select
                              disabled={busy}
                              value={o.status}
                              onChange={(e) =>
                                change('order', {
                                  id: o.id,
                                  status: e.target.value,
                                })
                              }
                            >
                              {[
                                'pending',
                                'confirmed',
                                'paid',
                                'cancelled',
                              ].map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          </label>
                          <p className="fine">
                            Email notification: {o.emailStatus || 'not tracked'}
                          </p>
                          <p className="fine">
                            Mark paid only after independently verifying payment.
                          </p>
                        </article>
                      ))}
                  </div>
                  {!db.orders.length && <p>No orders yet.</p>}
                </div>
              )}
              {tab === 'Notifications' && (
                <div className="admin-panel">
                  <h2>Notifications ({unread.length} new)</h2>
                  <button
                    className="ghost"
                    disabled={busy || !unread.length}
                    onClick={() =>
                      change('seen', { ids: unread.map((x) => x.id) })
                    }
                  >
                    Mark all read
                  </button>
                  <div className="admin-card-grid">
                    {notifications.map((n) => (
                      <article className="admin-sub" key={n.id}>
                        <strong>
                          {!db.seen.includes(n.id) && '● '}
                          {n.label}
                        </strong>
                        <p>{n.detail}</p>
                        <small>{new Date(n.at).toLocaleString()}</small>
                      </article>
                    ))}
                  </div>
                </div>
              )}
              {tab === 'Messages' && (
                <>
                  <div className="admin-panel">
                    <h2>Contact inbox</h2>
                    <div className="admin-card-grid">
                      {db.contacts
                        .slice()
                        .reverse()
                        .map((c) => (
                          <article key={c.id} className="admin-sub">
                            <h3>{c.subject}</h3>
                            <p>
                              {c.name} · {c.email}
                            </p>
                            <p className="preserve">{c.message}</p>
                            <p className="fine">
                              Email forwarding: {c.emailStatus}
                            </p>
                            <a
                              className="ghost"
                              href={
                                'mailto:' +
                                c.email +
                                '?subject=' +
                                encodeURIComponent('Re: ' + c.subject)
                              }
                            >
                              Reply by email
                            </a>
                          </article>
                        ))}
                    </div>
                    {!db.contacts.length && <p>No contact messages yet.</p>}
                  </div>
                  <div className="admin-panel">
                    <h2>Website chat</h2>
                    <div className="fields">
                      <div className="chat-thread-list">
                        {chats.map((c) => (
                          <button
                            className="ghost chat-thread"
                            aria-pressed={chatId === c.id}
                            key={c.id}
                            onClick={() => setChatId(c.id)}
                          >
                            Visitor {c.id.slice(0, 8)} · {c.messages.length}{' '}
                            messages
                          </button>
                        ))}
                      </div>
                      <div>
                        {chat ? (
                          <>
                            <div className="chat-messages">
                              {chat.messages.map((m) => (
                                <div
                                  className={'bubble ' + m.by}
                                  key={m.id}
                                >
                                  <small>{m.by}</small>
                                  {m.text}
                                </div>
                              ))}
                            </div>
                            <form
                              className="form"
                              onSubmit={async (e) => {
                                e.preventDefault();
                                if (
                                  await change('chat', {
                                    id: chat.id,
                                    message: reply,
                                  })
                                ) {
                                  setReply('');
                                }
                              }}
                            >
                              <label>
                                Reply
                                <textarea
                                  value={reply}
                                  onChange={(e) => setReply(e.target.value)}
                                  required
                                  maxLength={1000}
                                />
                              </label>
                              <button className="button" disabled={busy}>
                                Send reply
                              </button>
                            </form>
                          </>
                        ) : (
                          <p>Select a conversation.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}
              {['Content & prices', 'Settings', 'Destinations'].includes(
                tab
              ) && (
                <SiteEditor
                  key={tab + revision}
                  site={db.site}
                  mode={tab}
                  busy={busy}
                  save={(d) => change('site', d)}
                />
              )}
              {tab === 'Media' && (
                <Media db={db} change={change} busy={busy} token={token} />
              )}
              {tab === 'Stock' && (
                <InventoryEditor
                  key={'stock-' + revision}
                  inventory={db.site.inventory || []}
                  looks={[
                    ...seasonLooks,
                    ...db.site.media.filter(
                      (item) =>
                        item.section === 'seasons' &&
                        item.collection &&
                        item.audience
                    ),
                  ]}
                  busy={busy}
                  save={(inventory) => change('inventory', { inventory })}
                />
              )}
            </div>
          </div>
        </>
      )}
      {!db && notice && <p className="notice">{notice}</p>}
    </section>
  );
}
