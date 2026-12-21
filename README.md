# Jacket Masters

Jacket Masters is a demo online store for puffer jackets. The store is set in Nairobi, Kenya and sells four signature jackets. Customers can browse, add to cart, check out with M-Pesa, and track an order.

## Features

- Home page with hero section and featured products
- Product list and product detail pages
- Shopping cart and checkout flow
- M-Pesa payment step and order success page
- Seller dashboard page
- About page with company story, stats, and an interactive map of Kenya delivery hubs
- Contact page with WhatsApp, email, studio address, a demo message form, and FAQs
- Glassmorphic navigation bar with cart and wishlist icons

## Tech stack

- React 19 and React Router 7
- Vite 6
- Tailwind CSS 4
- Framer Motion
- Lucide React and React Icons

## Getting started

You need Node.js and npm.

Install dependencies:

```
npm install
```

Run the development server:

```
npm run dev
```

Build for production:

```
npm run build
```

Preview the production build:

```
npm run preview
```

## Pages

| Path | Page |
| --- | --- |
| `/` | Home |
| `/shop` | All products |
| `/product/:id` | Product detail |
| `/cart` | Cart |
| `/checkout` | Checkout |
| `/order-success` | Order success |
| `/seller` | Seller dashboard |
| `/about` | About |
| `/contact` | Contact |
| `/seller` | Seller dashboard (login required) |

## Notes

- This is a demo store. Contact details, delivery times, and stats are sample data.
- Payments are simulated. No real money is charged.
- The Kenya delivery map uses real country and lake outlines from Natural Earth data.