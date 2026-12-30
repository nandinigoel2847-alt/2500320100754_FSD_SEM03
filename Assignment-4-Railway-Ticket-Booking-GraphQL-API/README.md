# Assignment 4: Railway Ticket Booking GraphQL API

A multi-relational GraphQL API built with **Express** and **express-graphql** (GraphiQL enabled) to manage trains, passengers, and ticket bookings.

## Schema Types
- `Train`: `id`, `trainNumber`, `name`, `source`, `destination`, `availableSeats`
- `Passenger`: `id`, `name`, `age`, `bookings`
- `Booking`: `pnr`, `train`, `passenger`, `seatClass` (`SLEEPER`, `AC_3`, `AC_2`), `status`

## Operations
- **Query `searchTrains(source, destination)`**: Filter trains by route & check live seats
- **Query `bookingByPNR(pnr)`**: Fetch nested ticket, train, and passenger info
- **Mutation `bookTicket(input)`**: Validate seat availability, deduct seat, and generate PNR
- **Mutation `cancelTicket(pnr)`**: Cancel booking and restore available seat count

## Run Locally
```bash
npm install
npm start
```
Open GraphiQL at `http://localhost:4000/graphql`.
