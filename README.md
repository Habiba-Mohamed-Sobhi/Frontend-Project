# Glow Beauty

An online beauty store for skincare, makeup, hair care and body care products. Visitors browse products, open product details, use a cart and wishlist, and send messages to the store. Products can be added, edited and deleted from the Manage page.

## Team

| # | Full name | Student ID | Phase 1 (Front-end) | Phase 2 (Back-end + API) |
|---|-----------|------------|---------------------|--------------------------|
| 1 | Habiba Mohamed Sobhi | 2401243006 | CSS design system, navbar, footer, toast, modal, theme | API config, shared fetch helpers, theme, navbar (Admin link), toast |
| 2 | Habiba Alaa Mohamed | 2401247550 | Cart and Wishlist pages | Manage page: add, edit, delete products (POST, PUT, DELETE) |
| 3 | Sama Safwat Mohamed | 2401242927 | API/data layer functions and localStorage handling | Cart and Wishlist compatibility with MongoDB `_id` |
| 4 | Sama Ashraf Ismail | 2401241592 | Checkout page: form, order summary, validation | Product details page using `GET /api/products/:id`, add to cart by `_id` |
| 5 | Haya Tarek Ahmed | 2401242104 | Product details page: images, price, quantity, add to cart | Mongoose models (Product, Message), `data.js`, `seed.js` |
| 6 | Rokia Alaa Mohamed | 2401243689 | Login and Register pages | Express server, MongoDB connection, Products API, status codes |
| 7 | Shrouk Ahmed Abdelfattah | 2401242799 | Products data (JSON), images/assets, testing checklist | Contact form connected to `POST /api/messages` |
| 8 | Malak Kamal Abd-ElQader | 2401242790 | Shop page: cards, categories, search, filter, sort | Shop page connected to `GET /api/products` (search, filter, sort) |
| 9 | Salma Ahmed Harraz | 2401242523 | Landing page (Figma, light/dark), page linking | Home page connected to the Products API (featured products), integration |
| 10 | Menna tallah Hamdi | 2401245947 | About, Contact and 404 pages | Testing, README, `.gitignore`, final QA |

## Tech stack

- **Front-end:** HTML, CSS, vanilla JavaScript (ES modules), `fetch()`
- **Back-end:** Node.js, Express, MongoDB, Mongoose, cors, dotenv, nodemon

## How to run

Install [Node.js](https://nodejs.org) 18 or newer and [MongoDB Community Server](https://www.mongodb.com/try/download/community) (or use a MongoDB Atlas cluster).

```bash
cd backend
cp .env.example .env    # Windows: copy .env.example .env
npm install
npm run seed
npm run dev
```

The API now runs on **http://localhost:5000/api**. The Express server only serves the API, so open the front-end separately:

- **VS Code Live Server (recommended):** open the `frontend/` folder, right-click `index.html` and choose **Open with Live Server** (usually `http://127.0.0.1:5500`).
- **Or any static server**, for example: `cd frontend` then `npx serve .`

The front-end calls the API at `http://localhost:5000/api` (set in `frontend/js/api/config.js`), and the back-end has CORS enabled, so the two can run on different ports. Keep the back-end running while you use the site.

`npm run seed` replaces all products with the 24 sample products. It does not delete messages.

### Environment variables (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port. The front-end expects 5000 (`frontend/js/api/config.js`). | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/glow_beauty` |

## API routes

Base URL: `http://localhost:5000/api`

| Method | Route | What it does |
|--------|-------|--------------|
| GET | `/products` | Get all products. Optional: `category`, `featured=true`, `search`, `sort` (`price_asc`, `price_desc`, `name`) |
| GET | `/products/:id` | Get one product |
| POST | `/products` | Add a product |
| PUT | `/products/:id` | Edit a product |
| DELETE | `/products/:id` | Delete a product |
| GET | `/messages` | Get all messages, newest first |
| POST | `/messages` | Create a message from the contact form |

Errors: `400` for missing or invalid data or an invalid id, `404` if the product is not found, `500` for server errors.

## Database

- **Product** (main): name, category, price, description and image are required; also brand, oldPrice, gallery, rating, stock, isFeatured and more.
- **Message** (created by visitors): name, email, subject and message are required; phone is optional.

Cart, wishlist, accounts and orders are stored in the browser's `localStorage`.

## Testing

With the server running, in a second terminal:

```bash
cd backend
node test-api.js
```

To test against another address, set `API_URL`, for example `API_URL=http://localhost:5000/api node test-api.js`.

The manual checklist is in [TESTING.md](TESTING.md).

## Screenshots

| Page | Light | Dark |
|------|-------|------|
| Landing | ![Landing light](screenshots/home-light.jpg) | ![Landing dark](screenshots/home-dark.jpg) |
| Shop | ![Shop light](screenshots/shop-light.jpg) | ![Shop dark](screenshots/shop-dark.jpg) |
| Product details | ![Product details light](screenshots/product-light.jpg) | ![Product details dark](screenshots/product-dark.jpg) |
| Manage products | ![Manage products light](screenshots/admin-light.jpg) | ![Manage products dark](screenshots/admin-dark.jpg) |
| Contact | ![Contact light](screenshots/contact-light.jpg) | ![Contact dark](screenshots/contact-dark.jpg) |
| Cart | ![Cart light](screenshots/cart-light.jpg) | ![Cart dark](screenshots/cart-dark.jpg) |
| Wishlist | ![Wishlist light](screenshots/wishlist-light.jpg) | ![Wishlist dark](screenshots/wishlist-dark.jpg) |
| Checkout | ![Checkout light](screenshots/checkout-light.jpg) | ![Checkout dark](screenshots/checkout-dark.jpg) |
| About | ![About light](screenshots/about-light.jpg) | ![About dark](screenshots/about-dark.jpg) |