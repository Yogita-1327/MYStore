# MYStore: Amazon-style store (React + Express + MySQL)

## Features
Register/login, product list, search, category filter, price sorting, product page,
cart, checkout (Cash on Delivery), order history, admin panel (products and order status).

## Folders
    backend/   Express API   (src/routes = APIs, sql = tables and sample data)
    frontend/  React app     (src/pages = screens, src/api.js = connection to backend)

## 1. Run on your computer
Install Node.js (current LTS) and MySQL Server 8.

Backend (terminal 1):

    cd backend
    npm install
    cp .env.example .env      (Windows: copy .env.example .env)
    # open .env, set DB_PASSWORD and JWT_SECRET
    npm run db:init
    npm run dev

Check http://localhost:5000/api/health shows {"ok":true}

Frontend (terminal 2):

    cd frontend
    npm install
    cp .env.example .env      (Windows: copy .env.example .env)
    npm run dev

Open http://localhost:5173

Admin: register on the website, then in backend run
`npm run make-admin -- your@email.com` and log in again.

## 2. How frontend and backend connect
1. React calls `api('/products')` (frontend/src/api.js).
2. That sends a request to VITE_API_URL + /api/products.
3. Express allows that website through CORS (CLIENT_URL in backend .env).
4. Express queries MySQL and returns JSON.
5. After login, a JWT token is sent in the Authorization header.

## API list
| Method | URL | Who |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | anyone |
| GET | /api/products, /api/products/categories, /api/products/:id | anyone |
| POST, PUT, DELETE | /api/products[/:id] | admin |
| GET | /api/cart | logged in |
| PUT, DELETE | /api/cart/:productId | logged in |
| POST, GET | /api/orders | logged in |
| GET, PATCH | /api/orders/all, /api/orders/:id | admin |

## 3. Deploy (free plans; limits can change)
Upload the project to GitHub first. Never upload .env (.gitignore already skips it).

### A. Database: TiDB Cloud Starter (MySQL-compatible)
1. Sign up at https://tidbcloud.com and create a Starter instance.
2. Click Connect and copy host, port (usually 4000), user and password.
3. In your local backend/.env put those values, with DB_NAME=mystore and DB_SSL=true.
4. Run `npm run db:init`. This creates the tables online.

### B. Backend: Render (https://render.com)
1. New > Web Service > choose your GitHub repo.
2. Root Directory: backend | Build: npm install | Start: npm start | Instance: Free
3. Add environment variables: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME,
   DB_SSL=true, JWT_SECRET, CLIENT_URL (fill after step C).
4. Deploy and open https://YOUR-API.onrender.com/api/health

### C. Frontend: Vercel (https://vercel.com)
1. Add New > Project > same repo. Root Directory: frontend (framework: Vite).
2. Environment variable: VITE_API_URL=https://YOUR-API.onrender.com  (no slash at end)
3. Deploy, copy the website address.

### D. Join them
In Render set CLIENT_URL to your Vercel address (no slash at end) and redeploy.
For admin on the live site: register there, then run make-admin locally while
backend/.env still points to TiDB.

The free Render service sleeps after 15 minutes without traffic, so the first
request can take about a minute. Open the site before showing it to anyone.

## Common errors
- ECONNREFUSED: MySQL is not running, or wrong DB_HOST/DB_PORT.
- Access denied: wrong DB_USER/DB_PASSWORD.
- CORS error in browser: CLIENT_URL does not exactly match the website address.
- Live site calls localhost: set VITE_API_URL in Vercel, then redeploy.

## References
- React: https://react.dev/learn
- React Router: https://reactrouter.com
- Vite: https://vite.dev/guide/
- Node.js: https://nodejs.org/en/learn
- Express: https://expressjs.com
- MySQL: https://dev.mysql.com/doc/
- mysql2 package: https://sidorares.github.io/node-mysql2/docs
- JWT: https://jwt.io/introduction
- TiDB Cloud Starter: https://docs.pingcap.com/tidbcloud/starter/
- Render free plan: https://render.com/docs/free
- Vite on Vercel: https://vercel.com/docs/frameworks/frontend/vite
