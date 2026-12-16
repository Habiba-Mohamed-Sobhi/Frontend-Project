# Testing checklist

Mark each row Pass or Fail after testing on a real machine with MongoDB.

| # | Area | Test | Result |
|---|------|------|--------|
| 1 | Setup | `npm install`, `npm run seed`, `npm run dev` all succeed; seed reports 24 products |pass |
| 2 | API | `npm run test:api` shows 0 failed | pass|
| 3 | Landing | Featured products and slider load from the API | pass|
| 4 | Shop | All products show; category filter, search, price filter and sort work |pass |
| 5 | Details | Clicking a product opens its page |pass |
| 6 | Details | `product.html?id=123` shows "Product not found" | pass|
| 7 | Manage | Add, edit and delete a product; each change stays after refresh |pass |
| 8 | Manage | Saving an empty form shows field errors | pass|
| 9 | Contact | Empty or invalid form is blocked |pass |
| 10 | Contact | Valid message shows success and appears at `/api/messages` | pass|
| 11 | Cart | Add, change quantity, remove; total is correct after refresh | pass|
| 12 | Wishlist | Add, remove, move to cart | pass|
| 13 | Checkout | Register or log in, then place a cash order and a card order |pass |
| 14 | Persistence | Stop and restart the server: added product and message are still there |pass |
| 15 | Errors | With the server stopped, pages show a connection error |pass |
| 16 | Theme | Light and dark mode on every page; choice is kept |pass |
| 17 | Navigation | Navbar and footer links open the right pages |pass |
| 18 | Design | Landing page matches Figma in light and dark |pass |
| 19 | GitHub | Repository opens in incognito; no `node_modules` or `.env` | |
