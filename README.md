# Glow Beauty

An online beauty store for skincare, makeup, hair care and body care products. Visitors browse products, open product details, use a cart and wishlist, and send messages to the store. Products can be added, edited and deleted from the Manage page, and customer messages can be reviewed from the Messages page (admin only).

## Team

| Full name | Student ID | Role |
|-----------|------------|------|
| Haya Tarek Ahmed | 2401242104 | Front-end: Landing Page & Integration |
| Malak Kamal Abd-ElQader | 2401242790 | Front-end: Shop & Product Details |
| Sama Safwat Mohamed | 2401242927 | Front-end: Admin / Manage Products |
| Sama Ashraf Ismail | 2401241592 | Front-end: Cart & Wishlist |
| Menna tallah Hamdi | 2401245947 | Front-end: Checkout & Auth (Login, Register) |
| Shrouk Ahmed Abdelfattah | 2401242799 | Front-end: Contact, About & 404 |
| Habiba Mohamed Sobhi | 2401243006 | Front-end: Design System & Shared Components |
| Habiba Alaa Mohamed | 2401247550 | Back-end: Database, Seeding & Users |
| Rokia Alaa Mohamed | 2401243689 | Back-end: Server, API Routes & Auth |
| Salma Ahmed Harraz | 2401242523 | Back-end: Setup, Config, API Testing & Front-end: Figma to LP |

## Tech stack

- **Front-end:** HTML, CSS, vanilla JavaScript (ES modules), `fetch()`
- **Back-end:** Node.js, Express, MongoDB, Mongoose, bcryptjs, jsonwebtoken, cors, dotenv, nodemon

## How to run

Install [Node.js](https://nodejs.org/) 18 or newer and [MongoDB Community Server](https://www.mongodb.com/try/download/community) (or run MongoDB via Docker / a MongoDB Atlas cluster).

```bash
cd backend
cp .env.example .env    # Windows: copy .env.example .env
npm install
npm run seed
npm run dev
```

The server runs on **http://localhost:5000** and serves both the front-end (`express.static`) and the API (`/api`). Open **http://localhost:5000** in your browser.

You can also open the `frontend/` folder separately with **VS Code Live Server** or `npx serve .` — CORS is enabled on the back-end, and the front-end calls `http://localhost:5000/api` (`frontend/js/api/config.js`).

`npm run seed` replaces all products with the 24 sample products and creates or updates the admin account configured in `backend/.env`. It does not delete messages.

### Using MongoDB Atlas

Create a free cluster and a database user in Atlas, allow your IP address in Network Access, then set `MONGO_URI` in `backend/.env` to your connection string with the database name `glow_beauty`:

```
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/glow_beauty?retryWrites=true&w=majority
```

Do not commit the `.env` file or put real passwords in `.env.example`.

### Environment variables (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` before running `npm run seed`, `npm run dev`, or `npm run test:api`.

| Variable | Description | Example / Default |
|----------|-------------|-------------------|
| `PORT` | Server port. The front-end expects 5000 (`frontend/js/api/config.js`). | `5000` (optional, defaults to `5000`) |
| `MONGO_URI` | MongoDB connection string (required in `.env`). | `mongodb://127.0.0.1:27017/glow_beauty` in `.env.example` |
| `JWT_SECRET` | Secret used to sign login tokens (required in `.env`). | `glow-beauty-demo-secret` in `.env.example` |
| `ADMIN_EMAIL` | Admin account created by `npm run seed` (required for seed/tests). | `admin@glowbeauty.com` in `.env.example` |
| `ADMIN_PASSWORD` | Password for that account (required for seed/tests). | `Admin12345` in `.env.example` |

## Admin login

The Manage and Messages pages are for the admin only. After `npm run seed`, open the Login page and sign in with the credentials set in `backend/.env` (from `.env.example`):

- **Email:** `admin@glowbeauty.com`
- **Password:** `Admin12345`

Then open any inner page (for example Shop) and choose **Admin** or **Messages** in the navbar. If you are already logged in as a customer, log out first. These are demo values for local use; if you change them in `.env`, run `npm run seed` again.

## API routes

Base URL: `http://localhost:5000/api`

| Method | Route | Admin token | What it does |
|--------|-------|-------------|--------------|
| POST | `/auth/login` | No | Log in with `email` and `password`; returns a token |
| GET | `/products` | No | Get all products. Optional: `category`, `featured=true`, `search`, `sort` (`price_asc`, `price_desc`, `name`) |
| GET | `/products/:id` | No | Get one product |
| POST | `/products` | Yes | Add a product |
| PUT | `/products/:id` | Yes | Edit a product |
| DELETE | `/products/:id` | Yes | Delete a product |
| POST | `/products/:id/purchase` | No | Reduce stock by `quantity` (used by Checkout) |
| GET | `/messages` | Yes | Get all messages, newest first |
| POST | `/messages` | No | Create a message from the contact form |

For routes that need a token, send the header `Authorization: Bearer <token>` with the token returned by `/auth/login`. It expires after 8 hours.

Errors: `400` for missing or invalid data, an invalid id or not enough stock, `401` for a missing or invalid token or wrong login, `403` for a non-admin token, `404` if the product is not found, `500` for server errors.

## Database

- **Product** (main): name, category, price, description and image are required; also brand, oldPrice, gallery, rating, stock, isFeatured and more.
- **Message** (created by visitors): name, email, subject and message are required; phone is optional.
- **User** (admin account): name, email, password (hashed with bcrypt) and role.

Cart, wishlist, customer accounts and orders are stored in the browser's `localStorage`. Customer accounts are for demo only and are not secured.

## Testing

With the server running, in a second terminal:

```bash
cd backend
npm run test:api
```

The script logs in with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `backend/.env`. Each run adds one test message to the database.

To test against another address, set `API_URL`, for example `API_URL=http://localhost:5000/api npm run test:api`.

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
