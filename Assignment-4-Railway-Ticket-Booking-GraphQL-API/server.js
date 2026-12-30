const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const {
  GraphQLSchema,
  GraphQLObjectType,
  GraphQLInputObjectType,
  GraphQLEnumType,
  GraphQLList,
  GraphQLNonNull,
  GraphQLID,
  GraphQLString,
  GraphQLInt
} = require('graphql');

const app = express();
const PORT = process.env.PORT || 4000;

// In-memory relational data store
const trains = [
  {
    id: '1',
    trainNumber: '12951',
    name: 'Mumbai Rajdhani Express',
    source: 'Mumbai',
    destination: 'Delhi',
    availableSeats: 5
  },
  {
    id: '2',
    trainNumber: '12301',
    name: 'Howrah Rajdhani Express',
    source: 'Kolkata',
    destination: 'Delhi',
    availableSeats: 3
  },
  {
    id: '3',
    trainNumber: '12009',
    name: 'Shatabdi Express',
    source: 'Mumbai',
    destination: 'Ahmedabad',
    availableSeats: 1
  },
  {
    id: '4',
    trainNumber: '12627',
    name: 'Karnataka Express',
    source: 'Bengaluru',
    destination: 'Delhi',
    availableSeats: 0
  }
];

const passengers = [
  { id: '1', name: 'Aarav Sharma', age: 28 },
  { id: '2', name: 'Priya Verma', age: 34 }
];

const bookings = [
  {
    pnr: 'PNR1001',
    trainId: '1',
    passengerId: '1',
    seatClass: 'AC_2',
    status: 'CONFIRMED'
  }
];

let pnrCounter = 1002;
let passengerCounter = 3;

// Enum: SeatClass
const SeatClassEnum = new GraphQLEnumType({
  name: 'SeatClass',
  values: {
    SLEEPER: { value: 'SLEEPER' },
    AC_3: { value: 'AC_3' },
    AC_2: { value: 'AC_2' }
  }
});

// Forward declarations for circular references
let TrainType;
let PassengerType;
let BookingType;

TrainType = new GraphQLObjectType({
  name: 'Train',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    trainNumber: { type: new GraphQLNonNull(GraphQLString) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    source: { type: new GraphQLNonNull(GraphQLString) },
    destination: { type: new GraphQLNonNull(GraphQLString) },
    availableSeats: { type: new GraphQLNonNull(GraphQLInt) }
  })
});

PassengerType = new GraphQLObjectType({
  name: 'Passenger',
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLID) },
    name: { type: new GraphQLNonNull(GraphQLString) },
    age: { type: new GraphQLNonNull(GraphQLInt) },
    bookings: {
      type: new GraphQLList(BookingType),
      resolve(passenger) {
        return bookings.filter((b) => b.passengerId === passenger.id);
      }
    }
  })
});

BookingType = new GraphQLObjectType({
  name: 'Booking',
  fields: () => ({
    pnr: { type: new GraphQLNonNull(GraphQLString) },
    train: {
      type: TrainType,
      resolve(booking) {
        return trains.find((t) => t.id === booking.trainId);
      }
    },
    passenger: {
      type: PassengerType,
      resolve(booking) {
        return passengers.find((p) => p.id === booking.passengerId);
      }
    },
    seatClass: { type: new GraphQLNonNull(SeatClassEnum) },
    status: { type: new GraphQLNonNull(GraphQLString) }
  })
});

const BookingInputType = new GraphQLInputObjectType({
  name: 'BookingInput',
  fields: {
    trainId: { type: new GraphQLNonNull(GraphQLID) },
    passengerId: { type: GraphQLID },
    passengerName: { type: GraphQLString },
    passengerAge: { type: GraphQLInt },
    seatClass: { type: new GraphQLNonNull(SeatClassEnum) }
  }
});

const RootQuery = new GraphQLObjectType({
  name: 'RootQueryType',
  fields: {
    searchTrains: {
      type: new GraphQLList(TrainType),
      args: {
        source: { type: new GraphQLNonNull(GraphQLString) },
        destination: { type: new GraphQLNonNull(GraphQLString) }
      },
      resolve(_, { source, destination }) {
        const src = source.trim().toLowerCase();
        const dest = destination.trim().toLowerCase();
        return trains.filter(
          (t) => t.source.toLowerCase() === src && t.destination.toLowerCase() === dest
        );
      }
    },
    bookingByPNR: {
      type: BookingType,
      args: {
        pnr: { type: new GraphQLNonNull(GraphQLString) }
      },
      resolve(_, { pnr }) {
        const booking = bookings.find((b) => b.pnr === pnr.trim());
        if (!booking) {
          throw new Error(`No booking found with PNR "${pnr}".`);
        }
        return booking;
      }
    }
  }
});

const Mutation = new GraphQLObjectType({
  name: 'Mutation',
  fields: {
    bookTicket: {
      type: BookingType,
      args: {
        input: { type: new GraphQLNonNull(BookingInputType) }
      },
      resolve(_, { input }) {
        const train = trains.find((t) => t.id === String(input.trainId));
        if (!train) {
          throw new Error(`Train with id "${input.trainId}" not found.`);
        }

        if (train.availableSeats <= 0) {
          throw new Error(
            `Booking failed: No seats available on ${train.name} (${train.trainNumber}).`
          );
        }

        let passenger;
        if (input.passengerId) {
          passenger = passengers.find((p) => p.id === String(input.passengerId));
          if (!passenger) {
            throw new Error(`Passenger with id "${input.passengerId}" not found.`);
          }
        } else if (input.passengerName && input.passengerAge) {
          passenger = {
            id: String(passengerCounter++),
            name: input.passengerName.trim(),
            age: input.passengerAge
          };
          passengers.push(passenger);
        } else {
          throw new Error('Provide either passengerId or both passengerName and passengerAge.');
        }

        // Deduct seat and create booking
        train.availableSeats -= 1;
        const newBooking = {
          pnr: `PNR${pnrCounter++}`,
          trainId: train.id,
          passengerId: passenger.id,
          seatClass: input.seatClass,
          status: 'CONFIRMED'
        };
        bookings.push(newBooking);
        return newBooking;
      }
    },
    cancelTicket: {
      type: BookingType,
      args: {
        pnr: { type: new GraphQLNonNull(GraphQLString) }
      },
      resolve(_, { pnr }) {
        const booking = bookings.find((b) => b.pnr === pnr.trim());
        if (!booking) {
          throw new Error(`No booking found with PNR "${pnr}".`);
        }
        if (booking.status === 'CANCELLED') {
          throw new Error(`Booking "${pnr}" is already cancelled.`);
        }

        booking.status = 'CANCELLED';
        const train = trains.find((t) => t.id === booking.trainId);
        if (train) {
          train.availableSeats += 1;
        }
        return booking;
      }
    }
  }
});

const schema = new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation
});

app.use(
  '/graphql',
  graphqlHTTP({
    schema,
    graphiql: true
  })
);

app.get('/', (req, res) => {
  res.redirect('/graphql');
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Railway Ticket Booking GraphQL API running at http://localhost:${PORT}/graphql`);
  });
}

module.exports = { app, schema };
