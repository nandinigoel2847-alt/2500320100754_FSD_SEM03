# Student Records REST API (MongoDB + Express.js)

A persistent Student Record Management REST API built with **Node.js**, **Express.js**, and **MongoDB (Mongoose)**.

## Project Structure

```text
Assignment-5-Student-Records-REST-API/
├── config/
│   └── db.js
├── controllers/
│   └── studentController.js
├── models/
│   └── Student.js
├── routes/
│   └── studentRoutes.js
├── .env
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env` (see `.env.example`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/student_records_db
   ```
3. Ensure MongoDB (`mongod`) is running locally or provide a MongoDB Atlas URI in `.env`.
4. Start the server:
   ```bash
   npm start
   ```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/students` | Add a new student record (`201 Created`) |
| `GET` | `/students` | Get all students (optional `?minAge=20` filter) |
| `GET` | `/students/:id` | Fetch a student by ID (`404` if not found) |
| `PUT` | `/students/:id` | Update a student's details using `$set` |
| `DELETE` | `/students/:id` | Delete a student record |

### Example Request (`POST /students`)

```json
{
  "name": "Rohan Mehta",
  "email": "rohan.mehta@example.com",
  "age": 21,
  "course": "Computer Science"
}
```

### Validation & Error Handling
- Enforces required fields (`name`, `email`, `age`, `course`) and `age >= 18`.
- Rejects duplicate emails with `400 Bad Request`.
- Validates MongoDB `ObjectId` format on `/:id` routes and returns `400 Bad Request` for invalid IDs or `404 Not Found` when no matching record exists.
