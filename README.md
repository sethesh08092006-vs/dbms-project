## Customer Service Portal

Simple web-based customer service portal built with **Node.js**, **Express**, **MySQL**, and **JWT**.

- **Customers**: Register, log in, create service requests, and track request status.
- **Admins**: Log in to a dashboard to view and update all customer requests.

### Project structure

- `index.js` – Node.js entry, starts the Express server.
- `backend/` – Express app, routes, middleware, and DB access.
  - `server.js` – Configures Express, mounts routes.
  - `routes/auth.js` – Customer registration/login and admin login.
  - `routes/customer.js` – Customer request creation and status listing.
  - `routes/admin.js` – Admin dashboard endpoints for listing and updating requests.
  - `models/db.js` – MySQL connection pool (using `mysql2/promise`).
  - `middleware/auth.js` – JWT generation + protection and role-based guard.
- `frontend/` – Static HTML/CSS UI.
  - `index.html` – Landing page with customer & admin flows and dashboards.
  - `styles.css` – Simple modern styling.
- `sql/` – Database schema and seed scripts.
  - `schema.sql` – Creates `customers`, `admins`, and `service_requests`.
  - `seed_admin.sql` – Seeds a default admin user.

### Prerequisites

- Node.js 18+ and npm.
- MySQL server.

### Setup

1. **Install dependencies**

   ```bash
   cd /Users/aathiswarsudhakar/Desktop/project
   npm install
   ```

2. **Configure environment**

   Copy the example env file and adjust values:

   ```bash
   cp .env.example .env
   ```

   Set `DB_USER`, `DB_PASSWORD`, and optionally tweak `PORT` and `JWT_SECRET`.

3. **Initialize the database**

   In your MySQL client:

   ```sql
   SOURCE /Users/aathiswarsudhakar/Desktop/project/sql/schema.sql;
   SOURCE /Users/aathiswarsudhakar/Desktop/project/sql/seed_admin.sql;
   ```

   This creates:

   - `customers` – customer profile + hashed password.
   - `admins` – admin accounts (default user: `admin`, password: `admin123`).
   - `service_requests` – customer service request records.

4. **Run the backend**

   ```bash
   npm run dev
   # or
   npm start
   ```

   The API will listen on `http://localhost:4000` by default.

### Frontend usage

Open `frontend/index.html` directly in your browser (or serve it via any static server).

- **Customer flow**
  - Register with name, email, and password.
  - On success, a JWT is stored in `localStorage` and the customer dashboard appears.
  - Create new requests and view all your requests with live status.

- **Admin flow**
  - Log in using the seeded credentials (`admin` / `admin123`).
  - View all customer requests with customer details.
  - Update request status between `Open`, `In Progress`, `Resolved`, and `Closed`.

### Security notes

- Passwords are stored using **bcrypt** hashes.
- Auth uses **JWT** tokens; the frontend stores them in `localStorage` and sends them via the `Authorization: Bearer <token>` header.
- For production, you should:
  - Use HTTPS.
  - Rotate and strengthen `JWT_SECRET`.
  - Harden CORS and hosting for the frontend (e.g. deploy API and static assets behind the same origin).

