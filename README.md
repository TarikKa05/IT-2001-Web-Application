# IT-2001-Web-Application

## Gym Club – Supplement Shop

Gym Club is a web application for a gym that sells fitness supplements (whey protein, creatine, omega 3). Users can register, log in, browse products, add them to a cart, place orders and view their profile and order history.

## Project Structure

```
backend/
  config/
    config.example.php   # settings template 
    config.php           # (excluded from Git)
  logs/                  # info.log, error.log (excluded from Git)
  middleware/            # Auth, Role, Error and RequestLog middleware
  public/v1/docs/        # Swagger UI + OpenAPI documentation
  rest/
    dao/                 # data access (PDO)
    routes/              # FlightPHP routes
    services/            # business logic
  utils/                 # exceptions, Validator, Roles, Logger
  vendor/                # Composer packages (excluded from Git)
  composer.json
  index.php              # API entry point
database/
  gym_web_app.sql        # schema + sample data
frontend/
  assets/       # images, video
  css/
  js/
    config.js       # API base URL, roles
    auth.js         # JWT in localStorage, current user and role
    rest-client.js  # the only $.ajax: token in every request, 401/403 handling
    utils.js, cart.js
    pages/          # one script per view: init, load, render, save
    app.js          # view -> page script, login guard, role class on <body>
    router.js       # SPA routing
  views/        # HTML templates loaded by the router
  index.html
server.php      # router for PHP's built-in web server
```

## Pages (SPA)

Navigation is hash-based (`#/route`); views are loaded into `index.html` without full page reloads.

- `#/landing` – home page (gallery, FAQ, weather) – public
- `#/signup`, `#/signin` – registration and login – public
- `#/products` – products with a category filter – logged-in users
- `#/product?id=1` – product details – logged-in users
- `#/cart` – shopping cart and placing an order – logged-in users
- `#/profile` – personal dashboard: profile, statistics and order history – logged-in users
- `#/admin` – admin panel: dashboard and CRUD for all entities – admins only

## Database (Draft ERD)

![ERD](ERD_Draft.png)

MySQL database `gym_web_app`.

- **users** 
- **products** 
- **categories** 
- **product_categories**
- **orders**
- **order_products** 

## DAO Layer

The DAO layer is in `backend/rest/dao` and uses PDO with prepared statements.

- **BaseDao** – one shared PDO connection and the generic methods `get_all()`, `get_by_id()`, `count_all()`, `add()`, `update()`, `delete()` and transactions. 
- **UserDao** – `get_by_email()`; `get_all()` and `get_by_id()` never return the password hash
- **ProductDao** – `get_by_category()`, `change_stock()`
- **CategoryDao** – `count_products_per_category()`
- **ProductCategoryDao**
- **OrderDao** – `get_by_user()`
- **OrderProductDao** – `get_by_order()`

## Business Logic

One service per entity in `backend/rest/services`. Services validate the input, check the business rules and are the only layer that calls the DAOs. A broken rule throws an exception with an HTTP status (400, 401, 403, 404, 503).

- **UserService** – unique email and username, strong password stored only as a bcrypt hash; a user with orders cannot be deleted
- **CategoryService** – unique name; a category with products cannot be deleted
- **ProductService** – price and stock cannot be negative; a product that is part of an order is not deleted but removed from the shop (`is_available = 0`)
- **ProductCategoryService** – a product can be in a category only once
- **OrderService** – the total is always calculated by the server; `place_order()` checks the stock and saves the order in one transaction
- **OrderProductService** – the price comes from the product; stock and order total change together in one transaction

## REST API

FlightPHP routes in `backend/rest/routes`, base URL `http://localhost:8000/backend`. Every entity has full CRUD (`GET`, `POST`, `PUT`, `DELETE`):

`/users` · `/categories` · `/products` · `/product-categories` · `/orders` · `/order-products`

Extra endpoints: `GET /users/{id}/orders`, `GET /categories/{id}/products`, `GET /categories/stats`, `GET /orders/{id}/products`, `POST /orders/place`.

Errors are returned as JSON: `{"status": 404, "error": "Product not found."}`.

## API Documentation

OpenAPI documentation with Swagger UI: `http://localhost:8000/backend/public/v1/docs/`

## External API

`GET /weather/current?city=Sarajevo` (public) returns the current weather from **OpenWeatherMap**. The landing page uses it: enter a city and click "Check Your Weather". The API key is kept in `backend/config/config.php`. Timeouts and errors of the external service return `503`, an unknown city returns `404`.

## Authentication

- `POST /auth/register` and `POST /auth/login` are public. Passwords are stored only as bcrypt hashes; a new account is always a `customer`.
- Login returns a **JWT** (firebase/php-jwt, HS256, valid 24 hours) with the user id, email and role.
- **AuthMiddleware** checks the token (`Authorization: Bearer <token>`) on every protected route; a missing, invalid or expired token answers `401`.
- `GET /auth/me` and `PUT /auth/me` read and update the profile of the logged-in user.

## Authorization

**RoleMiddleware** (`->addMiddleware(new RoleMiddleware([Roles::ADMIN]))`) answers `403` for a wrong role. Ownership is checked in the services with `check_owner()`; the user id is always taken from the token.

| Resource | customer | admin |
|---|---|---|
| products, categories, product categories | read | full CRUD |
| users | only own profile (`/auth/me`) | add, read, delete (not own account) |
| orders | own orders: list, details, place an order | full CRUD |
| order products | only through own orders | full CRUD |

## Middleware and Logging

- **ErrorMiddleware** – every exception becomes JSON with the right status; 401, 403, 404 (unknown URL) and 500 are written to `logs/error.log`, for a 500 with the class, file and line.
- **RequestLogMiddleware** – one line per request in `logs/info.log`: method, URL, status, user, role and duration.
- Logins, registrations and every create, update and delete are also written to `logs/info.log`. Passwords and tokens are never logged.

```
[2026-12-20 17:10:32] INFO PRODUCT CREATED id=9 user=1
[2026-12-20 17:10:32] INFO POST /products 201 user=1 role=admin 12ms
[2026-12-20 17:10:31] ERROR POST /products 403 user=2 role=customer You do not have permission to do this.
```

## Connected Frontend

Every view loads its data from the API with Ajax through `RestClient`; no static data is left in the frontend. The JWT is saved in `localStorage` and sent with every request. On `401` the user is logged out and sent to the login page, on `403` a message is shown. The navbar, the pages and the buttons depend on the role (`role-guest`, `role-customer`, `role-admin` on `<body>`); admins have an admin panel, customers a personal dashboard on their profile page.

## Setup

1. Start MySQL in XAMPP (PHP 8.2 or newer) and import `database/gym_web_app.sql`.
2. Copy `backend/config/config.example.php` to `backend/config/config.php` and set the database settings, your OpenWeatherMap API key and your own `JWT_SECRET` (at least 32 characters).
3. Install the packages in the `backend` folder: `composer install`
4. Start the server in the project folder: `php -S localhost:8000 server.php`
5. Open the app at `http://localhost:8000/frontend/` and the API docs at `http://localhost:8000/backend/public/v1/docs/`

Test accounts from `gym_web_app.sql`: `admin@gymclub.ba` / `admin123` (admin), `tarik@gymclub.ba` / `tarik123` and `amina@gymclub.ba` / `amina123` (customers).