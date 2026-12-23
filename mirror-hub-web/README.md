# Mirror Hub Studio. — Luxury Edition 3 — Updated

This is the updated React project from Luxury Edition 3, including its original media. This update uses the original golden sun logo, twice-sized Imigongo, a floating glass navigation bar, compact desktop headings, a four-column footer with both official Instagram accounts, and the requested three-line MIRRORHUB homepage with Seen → Gallery and Worn → SEA5ONS links. The original Edition 3 homepage layout, imagery, service cards, booking and other features are retained. No build output, node_modules, private credentials or customer database are bundled.

## Run locally (Windows PowerShell)

Install Node.js 20 or 22 and npm, extract the archive, and open the `mirror-hub-web` folder in VS Code. Stop any previous server on ports 3000 and 4000.

```powershell
npm ci
$env:ADMIN_TOKEN = "replace-with-a-long-random-secret"
npm start
```

Website: http://localhost:3000/ ; staff dashboard: http://localhost:3000/admin ; API: http://localhost:4000. The start script launches both frontend and API. Enter the token in the staff login. Don't share this token or put it in a React environment variable.

## Owner setup

- Settings: enter the approved contact email, phone, website, social profile URLs, regular opening hours, closed weekdays and office address. Norrsken House Kigali is prefilled as requested; verify the owner's office and visitor instructions before publishing.
- Content & prices: review public headlines and copy, package inclusions, and illustrative wedding rates (Silver 350,000 RWF, Gold 650,000 RWF, Diamond 1,000,000 RWF). Tick the approval box only after rates are confirmed. Checkout is an order request, not a payment or a reservation.
- Media: upload authorized JPEG/PNG/WebP images up to 5 MB to Gallery, SEA5ONS or destination media. Select destination images in Destinations. All seven supplied SEA5ONS images are shown; upload additional original photos here. Uploaded images can be unpublished; the files remain on disk for backup. Existing bundled media is managed in source.
- Clothing stock: add one row per outfit, size and colour combination. Enter the actual quantity on hand; no stock counts are prefilled. Optional prices are illustrative USD values, not approved retail prices.
- Destinations: ten starter Rwanda destinations in the requested order, based on the official Visit Rwanda guide. Click a destination card to load its map and directions in a dialog; maps are not embedded until selected. Search and category filters are included. Modify names, descriptions, accommodation suggestions, indicative nightly rates and Google Maps destination queries. Rates are not live hotel quotes. The default cards use category artwork rather than unverified photographs. Add approved actual destination photos in Media and assign them in Destinations. Directions open Google Maps; optionally use browser geolocation with permission (HTTPS or localhost required). Maps and external directions require internet access.
- Bookings: confirm or cancel existing bookings, block individual slots, set business hours and weekly closures in Settings. Appointments use one shared resource, not separate crew calendars or full-day wedding availability.
- Orders: mark confirmed, cancelled or paid after independently verifying payment. Analytics count page views (not unique visitors), booking/order status and manually verified paid sales by order creation date.
- Messages: view contact inbox and chat conversations, reply to chats within the dashboard or use email reply. Chat is persistent per browser, polls every five seconds, and works without an external chat service. New contact messages, bookings and order requests appear in the dashboard and are forwarded by email when configured (not OS push or SMS).

## Direct email delivery (optional, required for automatic forwarding)

Contact messages, new bookings and order requests are saved even when email is unavailable. To forward these alerts to the owner's email, configure a Resend account and verified sending domain. Set environment variables **before** npm start or npm run serve. The recipient can also be set in dashboard Settings; MAIL_TO overrides that setting. Delivery status is recorded for each message, booking and order; "sent" means accepted by Resend, not guaranteed inbox delivery.

```powershell
$env:RESEND_API_KEY = "your-server-side-api-key"
$env:MAIL_FROM = "Mirror Hub <contact@your-verified-domain.example>"
$env:MAIL_TO = "owner@example.com"
```

Replace the placeholders with real credentials. Restart the server. A successful provider response is recorded as sent; this means provider acceptance, not guaranteed inbox delivery. If not configured or forwarding fails, messages remain saved and the UI reports that email delivery isn't confirmed. External delivery was not tested with real credentials.

## Build and test

```powershell
npm run test:booking
npm run build
npm run serve
```

The build script disables inline runtime chunks to support the production server's content security policy. The production server defaults to localhost:3000. Backend integration tests cover bookings, persistence, inventory validation, dashboard authorization and site-data migration. Run frontend component tests with `npm test -- --watchAll=false --runInBand`.

## Data and deployment

Runtime records live in `data/bookings.json` and uploaded images in `data/uploads/` by default. If upgrading an existing deployment, stop the old process and back up/copy its data directory (do not overwrite a live database). The server upgrades the legacy six-place list to the requested ten while retaining customized destination fields, rates, images and custom entries. It preserves bookings and other records. The old default homepage headline is upgraded; independently edited titles are retained. Both Instagram links are prefilled in Settings. Changes persist on the next database write. Use BOOKING_DATA to point to another persistent file. Back up the whole data folder. No sample bookings, payments, contacts or analytics are preloaded.

This is a single-process starter implementation, not a hardened multi-instance production system. Before public launch, add HTTPS, database/storage backups, stronger staff accounts and roles, rate limiting and anti-spam, retention/privacy policy, monitoring, and production browser/mobile QA. Use approved media and confirm public contact details. There is no live payment gateway, hotel price feed or verified email credentials. Do not expose port 4000 directly to the internet.

Sources for destination content: https://visitrwanda.com/tourism/destinations/ and https://visitrwanda.com/tourism/plan-a-trip/accommodation/ ; Norrsken: https://www.norrsken.org/houses/kigali .

## Upgrade with the source-only ZIP

Extract it over a BACKUP COPY of Edition 3, retaining the original public/Images folder and any runtime data. Run npm ci and restart. The full archive contains all original media. Do not overwrite data/bookings.json or uploaded photos.
