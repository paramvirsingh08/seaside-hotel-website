# Seaside Hotel Website

A responsive multi-page luxury hotel website built with HTML5, CSS3, Bootstrap, JavaScript/jQuery, and optional PHP form handling.

- **Live Demo (GitHub Pages):** https://paramvirsingh08.github.io/seaside-hotel-website/
- **Repository:** https://github.com/paramvirsingh08/seaside-hotel-website

## Features

- **iOS Liquid Glass Design & Smooth Motion**: Frosted-glass navbar, cards, buttons, and footer (`backdrop-filter: blur(20px) saturate(150%)`) with drifting ambient color blobs, `44x44px` line-art Instagram & Facebook glass buttons with full-color hover glow, sliding menu indicator pill, directional page transitions, scroll-reveal animations, and full `prefers-reduced-motion` support.
- **Modern Booking-Style Homepage (`index.html`)**: Clean persistent top navigation bar with `Register`, `Sign in`, `Offers`, and `INR ₹` over a 1080p looping coastal hero video (with Coastal View / Suite Lounge switch).
- **Interactive Stay Search Bar**: Destination selector, two-month linked check-in/check-out date range calendar, live guest & room occupancy popover, and flexible date pills pre-filling `booking.html`.
- **Live Price Calculator, Dynamic Room Backgrounds & Digital Booking Pass (`booking.html`)**: Automatically updates the full-screen background photo as you switch rooms, calculates nights × rate + promo discounts + 12% estimated taxes live, and generates a printable **Digital Booking Pass** (with QR code) saved to `My Bookings`.
- **Room Filtering & Side-by-Side Comparison (`room.html`)**: Filter by category (`All / Rooms / Suites`), guest capacity, and max budget, sort by price, and compare up to 3 rooms side-by-side.
- **My Bookings Dashboard (`bookings.html`)**: View saved reservations, open/print Digital Passes, rebook, cancel, or load a sample demo booking (`localStorage`).
- **Floating AI Hotel Concierge**: Liquid Glass chat assistant on every page answering questions on room tariffs, promo codes, cities, and bookings.
- **Exclusive Offers & Promo Codes (`offer.html`)**: Category filters, one-click promo code copy (`WELCOME15`, `WEEKEND20`, `EARLY25`, `FLASH40`, `GRILLNIGHT`, `SHABU2FOR1`), and `Apply & Book` links.
- **New User Registration & Sign In (`register.html`, `login.html`)**: Luxury split-screen signup & login pages (`localStorage` demo auth compatible with GitHub Pages).
- **PWA Support (`manifest.json`, `sw.js`)**: Installable web app manifest and network-first service worker with offline fallback.
- **Popular Destinations & Multiple Variants**: City cards (Mumbai, Goa, New Delhi, Jaipur), 2-column and 3-column room listings (`room-2-cols.html`, `room.html`), room details (`room-single.html`), About (`about.html`), Blog (`blog.html`, `blog-single.html`), Gallery (`gallery.html`), Contact with Mumbai map (`contact.html`), and alternate `02-*.html` layouts.
- **Responsive Design & Visual Effects**: Bootstrap grid, Owl Carousel testimonials, Jarallax parallax/video backgrounds, Isotope gallery filtering, and icon fonts (Font Awesome, Elegant Icons, ET-Line).

## Project Structure

```text
.
├── index.html                  # Redesigned homepage (search bar, offers, destinations, rooms)
├── register.html / login.html  # New user registration & sign-in pages (demo auth)
├── offer.html / 02-offer.html  # Offers & deals with category filter & promo codes
├── booking.html / 02-booking.html # Reservation form, live price card & digital booking pass
├── bookings.html               # My Bookings dashboard (view/print pass, cancel, rebook)
├── manifest.json / sw.js       # PWA manifest & network-first offline service worker
├── about.html / 02-about.html
├── room.html / room-2-cols.html / room-single.html
├── blog.html / blog-single.html
├── gallery.html / 02-gallery.html
├── contact.html / 02-contact.html
├── css/seaside-enhancements.css # Styles for top bar, search widget, offers & auth
├── js/seaside-app.js           # Demo auth, hero search, promo copy & booking pre-fill
├── css/                        # Base stylesheets, Bootstrap, color themes
├── js/                         # jQuery plugins and site scripts
├── fonts/                      # Font Awesome, Elegant Icons, ET-Line fonts
├── images/                     # Photography, SVGs, UI assets
├── video/                      # Background hero videos
├── form.js                     # AJAX form submission handler
├── handler.php                 # PHP form endpoint (Composer + PHPMailer)
├── email.php                   # Legacy standalone PHP mail endpoint
├── src/                        # FormHandler and ReCaptchaValidator classes
└── vendor/                     # Composer dependencies (PHPMailer, validator)
```

## Running Locally

### Option 1: PHP Built-in Server (Recommended)

```bash
php -S localhost:8000
```

Open `http://localhost:8000` in your browser.

### Option 2: Static Server (Frontend Preview Only)

```bash
python3 -m http.server 8000
```

> **Note:** On static hosting (including GitHub Pages), all pages and UI features work normally, while PHP form submission (`handler.php` / `email.php`) requires a PHP-enabled server.

## Contact & Booking Form Configuration

No credentials or personal email addresses are hardcoded in the repository. To enable email delivery on a PHP server, configure these environment variables before starting the server:

```bash
export CONTACT_EMAIL="your-email@example.com"
export MAIL_FROM_EMAIL="no-reply@your-domain.com"   # optional, used by email.php
export RECAPTCHA_SECRET_KEY="your-secret-key"        # optional
php -S localhost:8000
```

If you enable reCAPTCHA, also uncomment the reCAPTCHA widget and script tag in `booking.html`, `02-booking.html`, `contact.html`, and `02-contact.html`, and insert your public site key.

> **Compatibility note:** The bundled `vendor/phpmailer/phpmailer` package includes an unused legacy `PHPMailerAutoload.php` file (using `__autoload()`, removed in PHP 8). `handler.php` uses `vendor/autoload.php` via Composer and runs cleanly on PHP 8.x.

## Customization Checklist Before Deploying

- Replace placeholder copy (`Lorem ipsum` sections) with real hotel descriptions.
- Replace placeholder phone numbers, email addresses, and social media URLs (`instagram.com` / `facebook.com`) with your own hotel handles.
- Update the footer copyright text and room pricing as needed.
- Optionally remove unused layout variants (`02-*.html` or extra `index-*.html` files) if deploying a single layout.

## Credits

Based on the **Seaside Hotel** HTML template by **Designesia**.
