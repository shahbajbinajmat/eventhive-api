# EventHive – Event & Ticket Booking API

A RESTful backend application for managing community events and ticket reservations. EventHive allows users to register as attendees or organizers, explore events, book tickets, and manage their bookings. Organizers can create, update, and manage their own events.

## 🌐 Live API

**Base URL:** [https://eventhive-api-wpyz.onrender.com/api/v1](https://eventhive-api-wpyz.onrender.com/api/v1)

**GitHub Repository:** [https://github.com/shahbajbinajmat/eventhive-api](https://github.com/shahbajbinajmat/eventhive-api)

---

## ✨ Features

### Authentication & Authorization

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control (RBAC).
- Two roles: `attendee` and `organizer`.
- Protected routes using authentication middleware.

### Event Management

- Organizers can create events.
- Organizers can update and delete their own events.
- Public access to browse all events.
- Search events by title or description.
- View individual event details, including organizer information.
- Automatic available-seat initialization and adjustment.

### Ticket Booking

- Authenticated users can book event tickets.
- Automatic ticket price calculation.
- Available-seat validation and management.
- Users can view their own booking history.
- Users can cancel their own bookings.
- Cancelled tickets are automatically returned to event availability.
- Booking and seat updates are handled with database transactions.

### Security & Error Handling

- Parameterized SQL queries to prevent SQL injection.
- Centralized error handling using a custom `AppError` class.
- Input validation.
- Ownership verification for events and bookings.
- Secure password storage.
- Consistent API response structure.

---

## 🛠️ Technology Stack

| Technology   | Purpose                          |
| ------------ | -------------------------------- |
| Node.js      | JavaScript runtime               |
| TypeScript   | Type-safe development            |
| Express.js 5 | Backend web framework            |
| PostgreSQL   | Relational database              |
| pg (Pool)    | PostgreSQL database connectivity |
| bcrypt       | Password hashing                 |
| jsonwebtoken | JWT authentication               |
| dotenv       | Environment variable management  |
| cors         | Cross-origin resource sharing    |
| tsx          | TypeScript development runtime   |

---

## 👥 User Roles

### Attendee

- Register and log in.
- Browse and search events.
- Book tickets for events.
- View personal booking history.
- Cancel personal bookings.

### Organizer

- Register and log in.
- Browse and search events.
- Create events.
- Update and delete their own events.
- Book tickets for other organizers' events.
- View and cancel their own bookings.
- Cannot book tickets for their own events.

---

## 📂 Project Structure

The project follows a feature-based modular and layered architecture.

```text
eventhive/
├── README.md
├── package.json
├── package-lock.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   ├── db.ts
    │   └── env.ts
    ├── middleware/
    │   ├── auth.middleware.ts
    │   └── error.middleware.ts
    ├── utils/
    └── modules/
        ├── auth/
        ├── event/
        └── booking/
```

Each feature module contains its own routes, controllers, services, validation logic, and related files as needed.

### Architecture

The application follows a layered architecture:

`Route → Controller → Service → Database`

- **Route:** Defines API endpoints and attaches middleware.
- **Controller:** Handles HTTP requests and responses.
- **Service:** Contains business logic.
- **Middleware:** Handles authentication, authorization, and centralized errors.
- **Config:** Manages database and environment configuration.
- **Utils:** Contains reusable helper functions.

---

## ⚙️ Installation & Setup

### Prerequisites

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/shahbajbinajmat/eventhive-api.git
```

### 2. Navigate to the project directory

```bash
cd eventhive-api
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the project root directory.

```env
PORT=5000
DATABASE_URL=postgresql://username:password@host:5432/database_name
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
```

Replace the database connection details with your own PostgreSQL credentials and use a secure JWT secret.

### 5. Run the development server

```bash
npm run dev
```

The development server will start using `tsx watch`.

### 6. Build the project

```bash
npm run build
```

### 7. Start the production server

```bash
npm start
```

---

## 🔑 Environment Variables

| Variable         | Description                             |
| ---------------- | --------------------------------------- |
| `PORT`           | Port on which the server runs           |
| `DATABASE_URL`   | PostgreSQL connection string            |
| `JWT_SECRET`     | Secret key used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | JWT expiration duration (e.g. `7d`)     |

### `.env.example`

Create a `.env.example` file containing:

```env
PORT=5000
DATABASE_URL=postgresql://username:password@host:5432/database_name
JWT_SECRET=replace_with_your_secret
JWT_EXPIRES_IN=7d
```

**Important:** Never commit your actual `.env` file or expose database credentials and JWT secrets.

---

## 🔐 Authentication

EventHive uses JSON Web Tokens (JWT) for authentication.

After successful login, the API returns a token containing the authenticated user's ID and role.

### Authorization Header

Protected endpoints accept either:

```http
Authorization: Bearer <JWT_TOKEN>
```

or:

```http
Authorization: <JWT_TOKEN>
```

### Authentication Rules

- Missing or invalid token: `401 Unauthorized`
- Expired token: `401 Unauthorized`
- Insufficient permissions: `403 Forbidden`
- Resource ownership violations: `403 Forbidden`

---

# 🌐 API Documentation

**Base URL:**

```text
https://eventhive-api-wpyz.onrender.com/api/v1
```

All request bodies should use JSON where applicable.

## 1. Authentication Module

### 1.1 Register User

**POST** `/auth/signup`

Access: Public

Request body:

```json
{
  "name": "Sarah Connor",
  "email": "sarah@example.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

The `role` field is optional and defaults to `attendee`. Accepted roles are `attendee` and `organizer`.

Success response: `201 Created`

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@example.com",
    "role": "organizer",
    "created_at": "2026-12-22T10:00:00.000Z",
    "updated_at": "2026-12-22T10:00:00.000Z"
  }
}
```

Possible errors:

- `400` – Validation error.
- `409` – Email already registered.

### 1.2 Login User

**POST** `/auth/login`

Access: Public

Request body:

```json
{
  "email": "sarah@example.com",
  "password": "securePassword123"
}
```

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "<JWT_TOKEN>",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@example.com",
      "role": "organizer"
    }
  }
}
```

Possible errors:

- `400` – Validation error.
- `401` – Invalid email or password.

---

## 2. Events Module

### 2.1 Create Event

**POST** `/events`

Access: Organizer only.

Authorization: Required.

Request body:

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TypeScript patterns and modular design.",
  "category": "Technology",
  "date": "2027-03-20T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500
}
```

The organizer ID is obtained from the authenticated JWT. Available seats are initialized to the total number of seats.

Success response: `201 Created`

Possible errors:

- `400` – Validation error.
- `401` – Unauthorized.
- `403` – Organizer role required.

### 2.2 Get All Events

**GET** `/events`

Access: Public.

Optional search:

```text
GET /events?search=TypeScript
```

Search performs a case-insensitive partial match against event titles and descriptions.

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "A technology event for developers.",
      "category": "Technology",
      "date": "2027-03-20T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-12-22T10:00:00.000Z",
      "updated_at": "2026-12-22T10:00:00.000Z"
    }
  ]
}
```

Events are returned newest first. An empty result returns `200 OK` with an empty array.

### 2.3 Get Single Event

**GET** `/events/:id`

Access: Public.

Example:

```text
GET /events/1
```

Success response: `200 OK`

The response includes event details and nested organizer information:

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "A technology event for developers.",
    "category": "Technology",
    "date": "2027-03-20T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@example.com"
    },
    "created_at": "2026-12-22T10:00:00.000Z",
    "updated_at": "2026-12-22T10:00:00.000Z"
  }
}
```

Possible errors:

- `400` – Invalid event ID.
- `404` – Event not found.

### 2.4 Update Event

**PATCH** `/events/:id`

Access: Event-owning organizer only.

Authorization: Required.

Example:

```text
PATCH /events/1
```

Request body:

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60,
  "price": 1800
}
```

Supported fields:

- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `price`

Only supplied fields are updated.

**Seat adjustment rule:** When total seats change, available seats are recalculated by subtracting confirmed tickets already sold. The new total cannot be lower than the number of confirmed tickets sold.

Changing the event price affects future bookings only. Existing bookings retain their original total price.

Success response: `200 OK`

Possible errors:

- `400` – Validation error, empty body, or total seats lower than confirmed tickets sold.
- `401` – Unauthorized.
- `403` – Not the event owner.
- `404` – Event not found.

### 2.5 Delete Event

**DELETE** `/events/:id`

Access: Event-owning organizer only.

Authorization: Required.

An event cannot be deleted if it has confirmed bookings. Cancelled bookings may be removed with the event through cascade deletion.

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Possible errors:

- `400` – Event has confirmed bookings.
- `401` – Unauthorized.
- `403` – Not the event owner.
- `404` – Event not found.

---

## 3. Bookings Module

### 3.1 Book Event Tickets

**POST** `/bookings`

Access: Authenticated attendee or organizer.

Authorization: Required.

Request body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

Business rules:

- The event must exist.
- Organizers cannot book their own events.
- The event date must not have passed.
- Sufficient available seats must exist.
- Total price is calculated automatically.
- Available seats are decreased after a successful booking.

Success response: `201 Created`

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-12-22T11:00:00.000Z",
    "updated_at": "2026-12-22T11:00:00.000Z"
  }
}
```

Possible errors:

- `400` – Validation error, insufficient seats, or event already passed.
- `401` – Unauthorized.
- `403` – Organizer attempting to book their own event.
- `404` – Event not found.

### 3.2 Get User Bookings

**GET** `/bookings`

Access: Any authenticated user.

Authorization: Required.

Returns only the bookings belonging to the authenticated user, newest first.

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2027-03-20T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-12-22T11:00:00.000Z"
    }
  ]
}
```

An empty result returns `200 OK` with an empty array.

Possible errors:

- `401` – Unauthorized.

### 3.3 Cancel Booking

**PATCH** `/bookings/:id/cancel`

Access: Authenticated booking owner.

Authorization: Required.

Example:

```text
PATCH /bookings/1/cancel
```

Business rules:

- The booking must exist.
- The authenticated user must own the booking.
- Already cancelled bookings cannot be cancelled again.
- The event must not have passed.
- Booking status changes to `cancelled`.
- The cancelled tickets are returned to the event's available seats.

Success response: `200 OK`

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-12-22T11:00:00.000Z",
    "updated_at": "2026-12-22T12:00:00.000Z"
  }
}
```

Possible errors:

- `400` – Invalid ID or event already passed.
- `401` – Unauthorized.
- `403` – Booking belongs to another user.
- `404` – Booking not found.
- `409` – Booking already cancelled.

---

## 📋 API Response Structure

### Success Response

All successful API responses follow this general structure:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

### Error Response

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

The `errors` property is optional and may be omitted for business-rule errors.

### HTTP Status Codes

| Status | Description                                                             |
| ------ | ----------------------------------------------------------------------- |
| `200`  | Successful operation                                                    |
| `201`  | Resource created successfully                                           |
| `400`  | Invalid input or business-rule violation                                |
| `401`  | Missing or invalid authentication                                       |
| `403`  | Insufficient permissions or ownership violation                         |
| `404`  | Requested resource not found                                            |
| `409`  | Resource conflict, such as duplicate email or already-cancelled booking |
| `500`  | Unexpected server error                                                 |

---

## 🗄️ Database Design

EventHive uses PostgreSQL with three main relational tables.

### Users

Stores user accounts, password hashes, roles, and timestamps.

### Events

Stores event details, ticket capacity, availability, price, and organizer reference.

### Bookings

Stores ticket reservations, attendee references, total prices, booking status, and timestamps.

### Database Relationships

- One organizer can create multiple events.
- One event can have multiple bookings.
- One attendee can have multiple bookings.
- Each booking belongs to one event and one attendee.

---

## 🧪 Testing

The API was tested locally using **Thunder Client**.

Testing covered:

- User registration and login.
- JWT authentication.
- Role-based access control.
- Event creation, retrieval, searching, updating, and deletion.
- Ticket booking and price calculation.
- Booking history retrieval.
- Booking cancellation.
- Available-seat reduction and restoration.
- Invalid requests and error handling.
- Unauthorized and forbidden access.
- Resource ownership checks.

The TypeScript production build was also verified using:

```bash
npm run build
```

---

## 🚀 Deployment

The backend is deployed on **Render**.

**Live API:** [https://eventhive-api-wpyz.onrender.com](https://eventhive-api-wpyz.onrender.com)

**API Base URL:** [https://eventhive-api-wpyz.onrender.com/api/v1](https://eventhive-api-wpyz.onrender.com/api/v1)

The application connects to a PostgreSQL database using the native `pg` Pool driver.

---

## 🎤 Technical Interview Video

**Video Link: 1** [[(https://drive.google.com/file/d/1iiXX3tU4w25MzBozcZ3-CnAdOVZCyJo9/view?usp=sharing)]]
**Video Link: 2** [[(https://drive.google.com/file/d/16IFBwA6uND321-70Yd8nVxxXH8LPO00Z/view?usp=sharing)]]

The assignment requires answering any two of the following topics:

1. **JWT Authentication Flow:** How JWT works for stateless authentication and how Express middleware verifies tokens.
2. **Role-Based Authorization:** How RBAC restricts event creation to organizers.

---

## 👨‍💻 Author

**Shahbaj Bin Ajmat**

- GitHub: [https://github.com/shahbajbinajmat](https://github.com/shahbajbinajmat)
- Project Repository: [https://github.com/shahbajbinajmat/eventhive-api](https://github.com/shahbajbinajmat/eventhive-api)

---

## 📄 License

This project was developed as an educational backend development assignment.
