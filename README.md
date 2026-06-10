# 🌌 ShopSphere — Professional MERN eCommerce Platform

ShopSphere is a professional full-stack MERN (MongoDB, Express.js, React.js, Node.js) eCommerce application designed for showcasing in a software engineering portfolio. It features secure JWT access token authentication, custom light/dark theme styling using Vanilla CSS, a persistent shopping cart, Stripe payment integration with demo fallbacks, and a comprehensive admin control panel showing real-time statistics and item CRUD tools.

---

## 🚀 Key Features

- **Authentication System:** Secure registration and login routes with password hashing (`bcryptjs`) and JWT access tokens passed via request authorization headers.
- **Product Management:** Search, sorting, page pagination, category sidebar filters, and item reviews (ratings & comments).
- **Persistent Shopping Cart:** Items are added, removed, and adjusted in quantity, with calculations persisted to `localStorage`.
- **Stripe Checkout Integration:** End-to-end payment intent setup with card entry processing via Stripe Elements, alongside a demo mock payment fallback.
- **Role-Based Access Control:** Differentiated capabilities for standard customers and administrators.
- **Admin Control Panel:** Analytics dashboards showing revenue summaries, order counts, product quantities, user totals, custom progress-bar charts, and admin CRUD controls.
- **Vanilla CSS Design System:** Modern look with glassmorphic cards, custom scrollbars, loading skeletons, and theme switching without external styling libraries.

---

## 📂 Project Structure

```
shopshere/
├── backend/
│   ├── config/              # DB connection config
│   │   └── db.js
│   ├── controllers/         # MVC Controllers (Auth, Products, Orders)
│   │   ├── orderController.js
│   │   ├── productController.js
│   │   └── userController.js
│   ├── data/                # Sample data & DB Seeder script
│   │   ├── products.js
│   │   └── seeder.js
│   ├── middleware/          # Protected auth and error middlewares
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/              # Mongoose DB Schemas
│   │   ├── orderModel.js
│   │   ├── productModel.js
│   │   └── userModel.js
│   ├── routes/              # Express REST endpoints
│   │   ├── orderRoutes.js
│   │   ├── productRoutes.js
│   │   └── userRoutes.js
│   ├── utils/               # JWT token helper
│   │   └── generateToken.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/      # Reusable Layout components
    │   │   ├── CheckoutSteps.jsx
    │   │   ├── Footer.jsx
    │   │   ├── Loader.jsx
    │   │   ├── Navbar.jsx
    │   │   ├── ProductCard.jsx
    │   │   ├── Rating.jsx
    │   │   └── Skeleton.jsx
    │   ├── pages/           # Storefront and Control Panel views
    │   │   ├── AdminDashboard.jsx
    │   │   ├── AdminOrders.jsx
    │   │   ├── AdminProducts.jsx
    │   │   ├── AdminUsers.jsx
    │   │   ├── Cart.jsx
    │   │   ├── Home.jsx
    │   │   ├── Login.jsx
    │   │   ├── OrderDetails.jsx
    │   │   ├── Payment.jsx
    │   │   ├── PlaceOrder.jsx
    │   │   ├── ProductDetails.jsx
    │   │   ├── Profile.jsx
    │   │   ├── Register.jsx
    │   │   └── Wishlist.jsx
    │   ├── store/           # Redux Toolkit Config & Slices
    │   │   ├── slices/
    │   │   │   ├── authSlice.js
    │   │   │   ├── cartSlice.js
    │   │   │   ├── orderSlice.js
    │   │   │   ├── productSlice.js
    │   │   │   └── themeSlice.js
    │   │   └── index.js
    │   ├── styles/          # Vanilla CSS Design System
    │   │   ├── components.css
    │   │   ├── global.css
    │   │   ├── pages.css
    │   │   └── variables.css
    │   ├── App.jsx          # Route mapping & Axios configuration
    │   ├── index.css
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## 🛠️ Installation & Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org/) installed on your machine.
- [MongoDB](https://www.mongodb.com/try/download/community) running locally, or a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account connection URI.

### 2. Backend Environment Variables
Navigate to the `backend` folder and create a `.env` file based on `.env.example`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/shopsphere
JWT_SECRET=your_jwt_secret_token_here
STRIPE_SECRET_KEY=your_stripe_secret_key_here
```
*(Note: If no Stripe secret key is set, the application will activate a simulated payment flow).*

### 3. Installation Steps
Run the following in separate terminal shells to install node modules:

```bash
# In the backend directory
cd backend
npm install

# In the frontend directory
cd ../frontend
npm install
```

### 4. Seed Database (Optional)
Run the seeder tool to load the default catalog and test user accounts:
```bash
# Inside the backend directory
npm run data:import
```

---

## 🔑 Sample Test Users

After running the seeder script, you can log in using these accounts:

| Role | Email | Password | Access Rights |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@shopsphere.com` | `password123` | Can access Admin Panel, perform Product CRUD, edit User Roles, dispatch Orders |
| **User** | `jane@shopsphere.com` | `password123` | Can search products, write reviews, wishlist items, place orders, complete payments |

---

## 📡 REST API Documentation

### Users & Wishlist (`/api/users`)
- `POST /api/users` - Register a new customer
- `POST /api/users/login` - Authenticate user & retrieve JWT access token
- `GET /api/users/profile` - Retrieve logged-in user details *(Protected)*
- `PUT /api/users/profile` - Update user email, name, or password *(Protected)*
- `GET /api/users/wishlist` - View user wishlisted items *(Protected)*
- `POST /api/users/wishlist` - Save product to wishlist *(Protected)*
- `DELETE /api/users/wishlist/:id` - Remove product from wishlist *(Protected)*
- `GET /api/users` - List all users *(Admin Only)*
- `DELETE /api/users/:id` - Delete user account *(Admin Only)*
- `PUT /api/users/:id` - Update user role role *(Admin Only)*

### Products (`/api/products`)
- `GET /api/products` - List products (includes keyword search, pagination, category & price filters)
- `GET /api/products/:id` - Retrieve product details
- `POST /api/products/:id/reviews` - Post rating & comment review *(Protected)*
- `POST /api/products` - Create dummy product placeholder *(Admin Only)*
- `PUT /api/products/:id` - Edit product details *(Admin Only)*
- `DELETE /api/products/:id` - Delete product from catalog *(Admin Only)*

### Orders (`/api/orders`)
- `POST /api/orders` - Place order & create Stripe PaymentIntent *(Protected)*
- `GET /api/orders/myorders` - Fetch logged-in user order history *(Protected)*
- `GET /api/orders/stats` - Fetch aggregate sales & category distribution metrics *(Admin Only)*
- `GET /api/orders/:id` - Fetch order status and totals by ID *(Protected / Owner)*
- `PUT /api/orders/:id/pay` - Record successful checkout transaction *(Protected)*
- `PUT /api/orders/:id/deliver` - Mark order as shipped *(Admin Only)*

---

## 🔒 JWT Authentication Design

```
[Client (React)]                                    [Server (Express)]
  │                                                      │
  │─── POST /api/users/login (Credentials) ─────────────>│
  │                                                      │ (Verify credentials)
  │<── Respond with User Info + JWT (AccessToken) ───────│ (Sign token with JWT_SECRET)
  │                                                      │
  │ (Save token in Redux / LocalStorage)                 │
  │                                                      │
  │─── GET /api/users/profile (Headers: Bearer <JWT>) ──>│
  │                                                      │ (authMiddleware: jwt.verify)
  │                                                      │ (Attach user payload to req.user)
  │<── Respond with Private Profile Data ────────────────│
```

---

## 💳 Stripe payment checkout flow

1. **Calculate Order Total:** When a customer completes checkout details, items details are sent to `POST /api/orders`. The backend re-calculates the grand total from database values to avoid client-side price injections.
2. **Intent Creation:** The backend contacts Stripe's API to construct a `PaymentIntent` matching the total. Stripe returns a `clientSecret`.
3. **Save Pending State:** The order is stored in MongoDB as unpaid (`isPaid: false`) with the payment intent ID recorded. The backend returns the `order` and `clientSecret` to React.
4. **Collect Card Entry:** The client uses `@stripe/react-stripe-js` to render a secure `CardElement` iframe. When clicking pay, the client calls `stripe.confirmCardPayment(clientSecret, { payment_method: { card: elements.getElement(CardElement) } })`.
5. **Mark Completed:** Once verified by Stripe, the client notifies the backend `PUT /api/orders/:id/pay`. The server updates the record in MongoDB (`isPaid: true`), records transaction identifiers, and decrements product inventory levels in the database.
