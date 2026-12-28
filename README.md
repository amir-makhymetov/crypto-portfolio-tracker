# Crypto Portfolio Tracker

## Project Overview

Crypto Portfolio Tracker is a web application that allows users to manage
their cryptocurrency investments, track portfolio performance, and retrieve
current cryptocurrency prices.

The project was developed as part of the Web Technologies 2 (Back End)
course at Astana IT University.

## Assignment 3 – API and Database Integration

This assignment extends the previous version of the application by replacing
JSON file storage with PostgreSQL and integrating an external cryptocurrency API.

## Team Members

| Student | Responsibility |
|---------|----------------|
| Ali Toretay | Database Design and Configuration |
| Amir Makhymetov | PostgreSQL Repository and SQL Integration |
| Aibyn Mukhametsharip | External API and Error Handling |
| Aitzhan Nurzhas | Frontend Integration and Report |

## Technologies

- Node.js
- Express.js
- PostgreSQL
- pg
- dotenv
- HTML, CSS and JavaScript
- CoinGecko API
- Postman

## Features

- Create, read, update and delete cryptocurrencies
- PostgreSQL database storage
- Search cryptocurrencies by name or symbol
- Filter cryptocurrencies by category and activity status
- Sorting and pagination
- Portfolio statistics
- Category management through related database tables
- External cryptocurrency price retrieval
- Input validation
- Centralized error handling
- Parameterized SQL queries

## Project Structure

```text
crypto-portfolio-tracker/
├── config/
│   └── db.js
├── controllers/
│   ├── coinController.js
│   ├── categoryController.js
│   └── externalController.js
├── db/
│   ├── schema.sql
│   └── seed.sql
├── errors/
│   ├── appErrors.js
│   └── pgErrors.js
├── middleware/
│   ├── errorHandler.js
│   ├── logger.js
│   └── validation.js
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── repositories/
│   ├── coinRepository.js
│   └── categoryRepository.js
├── routes/
│   ├── coinRoutes.js
│   ├── categoryRoutes.js
│   └── externalRoutes.js
├── services/
│   ├── coinService.js
│   ├── categoryService.js
│   ├── externalService.js
│   └── queryService.js
├── .env.example
├── .gitignore
├── app.js
├── server.js
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/amir-makhymetov/crypto-portfolio-tracker.git
cd crypto-portfolio-tracker
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the PostgreSQL database

Create a new database using pgAdmin or psql.

```sql
CREATE DATABASE crypto_portfolio;
```

Connect to the newly created database and execute the following files
in order:

1. `db/schema.sql`
2. `db/seed.sql`

The database will contain 20 cryptocurrencies and 9 categories.

### 4. Configure environment variables

Create a `.env` file in the root directory using `.env.example` as a template.

```env
PORT=3000
DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/crypto_portfolio
```

Replace `YOUR_PASSWORD` with your PostgreSQL password.

The `.env` file should never be committed to GitHub.

### 5. Start the server

```bash
npm start
```

For development mode:

```bash
npm run dev
```

Open the application in your browser:

http://localhost:3000

## Database Design

The database consists of two related tables.

### Categories

| Column | Data Type | Constraints |
|--------|-----------|-------------|
| id | INTEGER | PRIMARY KEY, IDENTITY |
| name | VARCHAR(50) | NOT NULL, UNIQUE |

### Coins

| Column | Data Type | Constraints |
|--------|-----------|-------------|
| id | INTEGER | PRIMARY KEY, IDENTITY |
| name | VARCHAR(80) | NOT NULL, UNIQUE |
| symbol | VARCHAR(12) | NOT NULL, UNIQUE |
| category_id | INTEGER | NOT NULL, FOREIGN KEY |
| price | NUMERIC | NOT NULL, CHECK > 0 |
| purchase_price | NUMERIC | NOT NULL, CHECK > 0 |
| quantity | NUMERIC | NOT NULL, CHECK > 0 |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE |

### Entity Relationship Diagram

```mermaid
erDiagram
    CATEGORIES ||--o{ COINS : contains

    CATEGORIES {
        int id PK
        varchar name UK
    }

    COINS {
        int id PK
        varchar name UK
        varchar symbol UK
        int category_id FK
        numeric price
        numeric purchase_price
        numeric quantity
        boolean is_active
    }
```

The relationship between categories and coins is one-to-many.
One category can contain multiple cryptocurrencies, while each
cryptocurrency belongs to one category.

The foreign key uses ON DELETE RESTRICT to prevent the deletion of
categories that are still referenced by cryptocurrencies. This protects
referential integrity and prevents accidental data loss.

## API Endpoints

### Cryptocurrency Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/coins | Get all coins |
| GET | /api/coins/:id | Get a coin by ID |
| POST | /api/coins | Create a new coin |
| PUT | /api/coins/:id | Fully update a coin |
| PATCH | /api/coins/:id | Partially update a coin |
| DELETE | /api/coins/:id | Delete a coin |
| GET | /api/coins/stats | Get portfolio statistics |

### Additional Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/categories | Get all categories |
| GET | /api/external?query=bitcoin | Retrieve external market data |

## Query Parameters

| Parameter | Description | Example |
|-----------|-------------|---------|
| search | Search by name or symbol | search=bitcoin |
| symbol | Filter by symbol | symbol=BTC |
| category | Filter by category | category=DeFi |
| isActive | Filter by activity status | isActive=true |
| sort | Select sorting field | sort=price |
| order | Select sorting direction | order=desc |
| page | Select page number | page=2 |
| limit | Set records per page | limit=5 |

### Example Requests

```http
GET /api/coins?search=bitcoin
GET /api/coins?category=DeFi
GET /api/coins?isActive=true
GET /api/coins?sort=price&order=desc
GET /api/coins?page=2&limit=5
```

## Example Request Body

### POST /api/coins

```json
{
    "name": "Polkadot",
    "symbol": "DOT",
    "categoryId": 9,
    "price": 7.5,
    "purchasePrice": 6.2,
    "quantity": 100,
    "isActive": true
}
```

### PATCH /api/coins/:id

```json
{
    "price": 25
}
```

## Application Architecture

The application follows a layered architecture.

- Routes define API endpoints and HTTP methods.
- Controllers handle HTTP requests and responses.
- Services manage business logic, sorting and pagination.
- Repositories execute SQL queries and communicate with PostgreSQL.
- Middleware handles validation, logging and errors.

```mermaid
flowchart TD
    A[Client] --> B[Routes]
    B --> C[Controllers]
    C --> D[Services]
    D --> E[Repositories]
    E --> F[(PostgreSQL)]
    D --> G[External API]
```

## PostgreSQL Integration

All database operations are implemented using the pg package and
manually written SQL queries.

The application uses:

- SELECT for retrieving records
- INSERT for creating records
- UPDATE for modifying records
- DELETE for removing records
- JOIN for retrieving category names
- WHERE and ILIKE for filtering and searching
- RETURNING for retrieving generated IDs
- Parameterized queries to prevent SQL injection

Database records remain stored after the server is restarted.

## External API

The application integrates the CoinGecko API to retrieve cryptocurrency
market information.

The backend endpoint returns five fields:

- Cryptocurrency name
- Symbol
- Current price in USD
- 24-hour price change percentage
- Market capitalization in USD

## HTTP Status Codes

| Status Code | Description |
|-------------|-------------|
| 200 OK | Successful request |
| 201 Created | Record successfully created |
| 204 No Content | Record successfully deleted |
| 400 Bad Request | Invalid input or category |
| 404 Not Found | Resource does not exist |
| 405 Method Not Allowed | Unsupported HTTP method |
| 409 Conflict | Duplicate record |
| 500 Internal Server Error | Unexpected server or database error |
| 502 Bad Gateway | External API failure |

## Testing

Postman was used to test the cryptocurrency API endpoints.

Testing includes:

- CRUD operations
- Search and filtering
- Sorting and pagination
- Input validation
- Duplicate record handling
- Invalid category handling
- Category retrieval

## Course Information

- University: Astana IT University
- Course: Web Technologies 2 (Back End)
- Assignment: 3
- Project: Crypto Portfolio Tracker