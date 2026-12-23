import { useEffect, useState } from 'react';
import {
  FaMountain,
  FaCity,
  FaTree,
  FaWater,
  FaLandmark,
  FaMapMarkerAlt,
  FaCompass,
  FaHiking,
  FaBinoculars,
} from 'react-icons/fa';
import SectionHeading from '../components/SectionHeading';
import Dialog from '../components/Dialog';
import { useSite, money } from '../context/SiteContext';

const search = (q) =>
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(q);
const directions = (q, o) =>
  'https://www.google.com/maps/dir/?api=1&destination=' +
  encodeURIComponent(q) +
  '&travelmode=driving' +
  (o ? '&origin=' + encodeURIComponent(o) : '');
const icons = {
  Adventure: FaMountain,
  'City & culture': FaCity,
  Wildlife: FaBinoculars,
  Nature: FaTree,
  Lakeside: FaWater,
  Heritage: FaLandmark,
};
const alternatives = {
  'Lake Kivu': [
    ['Rubavu', 'Rubavu, Rwanda'],
    ['Karongi', 'Karongi, Rwanda'],
  ],
  'Twin Lakes': [
    ['Lake Burera', 'Lake Burera, Rwanda'],
    ['Lake Ruhondo', 'Lake Ruhondo, Rwanda'],
  ],
  'Congo Nile Trail': [
    ['Rubavu trail start', 'Rubavu, Rwanda'],
    ['Rusizi trail end', 'Rusizi, Rwanda'],
  ],
};
const destinationImages = {
  'Volcanoes National Park': ['Vol.jpg.jpeg', 'Volca.jpg.jpeg'],
  Kigali: ['city.jpg.jpeg', 'radisson.jpg.jpeg'],
  'Akagera National Park': ['Akager.jpg.jpeg'],
  'Nyungwe National Park': [
    'Akag.jpg.jpeg',
    'Nyu.jpg.jpeg',
    'Nyungwe.jpg.jpeg',
  ],
  'Lake Kivu': ['kivu.jpg.jpeg'],
  'King’s Palace Museum': ['Ki.jpg.jpeg', 'Kings.jpeg', 'palace.jpg.jpeg'],
  'Ethnographic Museum': ['Muse.jpg.jpeg', 'Museum.jpg.jpeg'],
  'Twin Lakes': ['Twin lakes.jpg.jpeg', 'Twin.png'],
  'Congo Nile Trail': ['Congo.jpg.jpeg', 'Congo-Nile-Trail-Map.jpg.jpeg'],
};
const mapImage = (filename) =>
  process.env.PUBLIC_URL + '/Images/Mirror-Map/' + encodeURIComponent(filename);

function DestinationArtwork({ place }) {
  const [activeImage, setActiveImage] = useState(0);
  const images = destinationImages[place.name] || [];
  useEffect(() => {
    if (
      images.length < 2 ||
      (window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    ) {
      return;
    }

    const timer = setInterval(
      () => setActiveImage((current) => (current + 1) % images.length),
      5000
    );
    return () => clearInterval(timer);
  }, [images.length]);

  const Icon =
    place.name === 'Congo Nile Trail'
      ? FaHiking
      : icons[place.category] || FaCompass;

  if (images.length) {
    return (
      <span className="destination-slideshow" aria-hidden="true">
        {images.map((image, index) => (
          <img
            className={
              'destination-artwork' +
              (index === activeImage ? ' destination-artwork-active' : '')
            }
            key={image}
            src={mapImage(image)}
            alt=""
            loading="lazy"
          />
        ))}
      </span>
    );
  }

  if (place.image) {
    return (
      <img
        className="destination-artwork"
        src={place.image}
        alt=""
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={
        'destination-artwork destination-symbol ' +
        place.category.toLowerCase().replace(/[^a-z]+/g, '-')
      }
      aria-hidden="true"
    >
      <div className="symbol-orbit" />
      <Icon />
    </div>
  );
}

export default function Maps() {
  const s = useSite();
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [origin, setOrigin] = useState('');
  const [note, setNote] = useState('');
  const [point, setPoint] = useState('');
  const places = s.places.filter(
    (p) =>
      (filter === 'All' || p.category === filter) &&
      [p.name, p.region, p.category]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase())
  );
  const place = s.places.find((p) => p.name === selected);

  function open(p) {
    setSelected(p.name);
    setPoint(p.destination);
  }

  function close() {
    setSelected(null);
    setPoint('');
  }

  function locate() {
    if (!navigator.geolocation) {
      return setNote(
        'Location unavailable. You can enter your starting point in Google Maps.'
      );
    }

    setNote('Requesting your permission…');
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setOrigin(p.coords.latitude + ',' + p.coords.longitude);
        setNote(
          'Current location ready. Directions use your location when you open the route.'
        );
      },
      () =>
        setNote(
          'Location unavailable. You can choose a starting point in Google Maps.'
        ),
      { timeout: 10000 }
    );
  }

  const destination = point || place?.destination || '';

  return (
    <section className="section maps-page">
      <SectionHeading
        eyebrow="MIRROR MAPS · EXPLORE RWANDA"
        title="Where is my next stop?"
      >
        Choose a destination to discover its map, activities, routes and places
        to stay.
      </SectionHeading>
      <div className="map-toolbar">
        <label className="map-search">
          Find a destination
          <input
            type="search"
            placeholder="Search a place or region"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="map-location-control">
          <button className="button outline" onClick={locate}>
            <FaMapMarkerAlt aria-hidden="true" /> Use my current location
          </button>
          {note && (
            <p className="fine" role="status">
              {note}
            </p>
          )}
        </div>
      </div>
      <div
        className="filters maps-filters"
        aria-label="Filter destinations"
      >
        {['All', ...new Set(s.places.map((p) => p.category))].map((f) => (
          <button
            className="ghost"
            key={f}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>
      <div className="destination-grid">
        {places.map((p) => (
          <article className="destination-card" key={p.name}>
            <button
              className="destination-image-button"
              onClick={() => open(p)}
              aria-label={'Explore ' + p.name}
            >
              <DestinationArtwork place={p} />
            </button>
            <div className="destination-card-body">
              <p className="destination-region">
                <FaMapMarkerAlt aria-hidden="true" /> {p.region}{' '}
                <span>{p.category}</span>
              </p>
              <h2>
                <button onClick={() => open(p)}>{p.name}</button>
              </h2>
              <p className="destination-description">{p.description}</p>
              <button
                className="button destination-open"
                onClick={() => open(p)}
              >
                Explore destination <span>↗</span>
              </button>
            </div>
          </article>
        ))}
      </div>
      {places.length === 0 && (
        <div className="empty-destinations">
          <p>No places match your search.</p>
          <button
            className="ghost"
            onClick={() => {
              setFilter('All');
              setQuery('');
            }}
          >
            Show all destinations
          </button>
        </div>
      )}
      <Dialog
        open={!!place}
        onClose={close}
        title={place?.name || 'Destination'}
        wide
      >
        {place && (
          <div className="destination-dialog">
            <p className="eyebrow">
              {place.region} · {place.category}
            </p>
            <p>{place.description}</p>
            {alternatives[place.name] && (
              <label>
                Choose a map point
                <select
                  value={destination}
                  onChange={(e) => setPoint(e.target.value)}
                >
                  <option value={place.destination}>
                    Overview / main location
                  </option>
                  {alternatives[place.name]
                    .filter(([, q]) => q !== place.destination)
                    .map(([n, q]) => (
                      <option key={q} value={q}>
                        {n}
                      </option>
                    ))}
                </select>
              </label>
            )}
            <iframe
              key={destination}
              className="location-frame destination-map"
              title={'Map of ' + place.name}
              src={
                'https://www.google.com/maps?q=' +
                encodeURIComponent(destination) +
                '&output=embed'
              }
              loading="lazy"
              referrerPolicy="no-referrer"
            />
            <div className="actions">
              <a
                className="button"
                href={directions(destination, origin)}
                target="_blank"
                rel="noreferrer"
              >
                Get directions ↗
              </a>
              <a
                className="ghost"
                href={search(destination)}
                target="_blank"
                rel="noreferrer"
              >
                Open full map
              </a>
            </div>
            <div className="destination-stay">
              <h3>Where to stay</h3>
              <p>{place.stay}</p>
              <p className="price">
                {place.price == null
                  ? 'Check current rates'
                  : money(place.price) + ' / night (indicative)'}
              </p>
              <div className="actions">
                <a
                  className="ghost"
                  href={search('Hotels near ' + destination)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Find accommodation ↗
                </a>
                <a
                  className="text-link"
                  href="https://visitrwanda.com/tourism/destinations/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Official travel guide ↗
                </a>
              </div>
              <p className="fine">
                Check current rates, operating hours, guide requirements and
                permits before travelling.
              </p>
            </div>
          </div>
        )}
      </Dialog>
    </section>
  );
}
