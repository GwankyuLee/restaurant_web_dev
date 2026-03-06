# Restaurant Web App

A full-stack restaurant ordering web application with user authentication, authorization, and order management.

## Architecture & Features

### Technology Stack
- **Backend**: Node.js + Express.js
- **Database**: MongoDB + Mongoose
- **Frontend**: Pug (templating engine) + JavaScript (client-side)
- **Authentication**: Session-based with bcrypt password hashing
- **Session Management**: express-session (in-memory)

### Database Models

#### User Model
- Username (unique, required)
- Password (hashed with bcrypt)
- Privacy flag (public/private profile)

#### Restaurant Model
- Restaurant name (unique, required)
- Minimum order amount
- Delivery fee
- Menu with hierarchical categories and items
- Each menu item includes: name, description, price

#### Order Model
- User ID (reference)
- Restaurant ID (reference)
- Restaurant name (stored for historical purposes)
- Items ordered (name, quantity)
- Subtotal, tax, delivery fee, total
- Order status (pending, confirmed, shipped, delivered)
- Timestamp

### Core Features

#### 1. User Authentication & Authorization
- User registration with password hashing
- Secure login with session management
- Authorization checks on protected routes (/order, /users/:id/privacy)
- 401 Unauthorized responses for unauthenticated requests

#### 2. User Management
- Public user directory with search functionality
- User profiles with order history
- Privacy toggle to make profiles private/public
- Profile privacy enforcement

#### 3. Restaurant & Menu Management
- RESTful API endpoints for restaurants
- `/api/restaurants` - List all restaurants (without menu data)
- `/api/restaurants/:id` - Get full restaurant details with menu
- Dynamic menu loading from server
- Support for menu categories and items

#### 4. Order Management
- Dynamic order interface that loads restaurants from server
- Add/remove items from order
- Real-time order total calculation (subtotal, tax, delivery fee)
- Order submission with validation
- Order history tracking per user
- Order detail page with privacy controls

#### 5. Session Management
- Express-session for user sessions
- Session persistence across requests
- Automatic logout functionality
- Session user accessible in all templates via res.locals

## Project Structure
```
main/
├── models/
│   ├── user.js           # User schema with bcrypt methods
│   ├── Order.js          # Order schema with references
│   └── Restaurant.js     # Restaurant schema with menu structure
├── views/
│   ├── layout.pug        # Base layout with navigation
│   ├── index.pug         # Home page
│   ├── login.pug         # Login form
│   ├── register.pug      # Registration form
│   ├── orderform.pug     # Order interface
│   ├── profile.pug       # User profile with order history
│   ├── users.pug         # User directory
│   └── order-summary.pug # Order details
├── public/
│   └── orderform.js      # Client-side order management
├── server.js             # Main Express application
├── database-initializer.js  # Seed script for initial data
└── package.json          # Dependencies
```

## Setup Instructions

### Prerequisites
- Node.js installed
- MongoDB running locally (default: mongodb://127.0.0.1:27017/restaurantDB)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start MongoDB (if not already running):
```bash
mongod
```

3. Seed the database with initial data:
```bash
node database-initializer.js
```
This will:
- Clear the existing database
- Create 10 test users (passwords = usernames)
- Create 3 restaurants with menu items

4. Start the server:
```bash
npm start
```
or directly:
```bash
node server.js
```

The server will run on http://localhost:3000

## Key Improvements Made

### Security
✓ Passwords hashed with bcrypt (10 salt rounds)
✓ Password comparison using bcrypt
✓ Session-based authentication with requireLogin middleware
✓ Authorization checks for user-specific operations

### Architecture
✓ Separated models into individual files (User.js, Order.js, Restaurant.js)
✓ Proper middleware setup and request/response handling
✓ RESTful API endpoints for restaurant data
✓ Clean separation of server-side and client-side concerns

### Data Management
✓ Menu data centralized in database instead of hardcoded in client
✓ Three restaurants pre-seeded with full menu data
✓ Order data properly linked via user and restaurant references
✓ Order status tracking

### User Experience
✓ Dynamic restaurant selector with server data
✓ Real-time order calculation and validation
✓ User profiles with privacy controls
✓ Order history for each user
✓ Responsive navigation with conditional login/logout links

## Test Users

After running database-initializer.js, you can login with:
- Username: winnifred, Password: winnifred
- Username: lorene, Password: lorene
- Username: cyril, Password: cyril
- (and 7 more... see database-initializer.js)

## API Endpoints

### Authentication
- `GET /register` - Registration page
- `POST /register` - Register new user
- `GET /login` - Login page
- `POST /login` - Submit login credentials
- `GET /logout` - Logout and destroy session

### Users
- `GET /users` - List public profiles (searchable)
- `GET /users/:id` - View user profile with order history
- `POST /users/:id/privacy` - Toggle user profile privacy

### Orders
- `GET /order` - Order form (requires login)
- `POST /orders` - Submit order (requires login)
- `GET /orders/:id` - View order details

### Restaurants & Menu (JSON API)
- `GET /api/restaurants` - List all restaurants (limited info)
- `GET /api/restaurants/:id` - Get restaurant with full menu

## Notes

- Session data is stored in memory (can be upgraded to MongoDB store)
- Passwords in test users are intentionally simple for development
- Menu data is hierarchical: Restaurant > Categories > Items
- All user interactions require proper authentication/authorization
run `npm install` to install all the depencies needed,
then run `node database-initializer.js` to initialize the database that the server is going to used
and then run `node server.js` to start the server
now the webpage is set for users.