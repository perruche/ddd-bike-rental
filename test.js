import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import Station from './src/arrival-station-booking/domain/station/Station.js';
import User from './src/arrival-station-booking/domain/user/User.js';
import StationService from './src/arrival-station-booking/application/StationService.js';
import UserService from './src/arrival-station-booking/application/UserService.js';
import subscribeToBikeBooked from './src/arrival-station-booking/infrastructure/eventbus/subscribeToBikeBooked.js';
import FakeStationRepository from './src/arrival-station-booking/infrastructure/inmemory/FakeStationRepository.js';
import FakeUserRepository from './src/arrival-station-booking/infrastructure/inmemory/FakeUserRepository.js';
import Bike from './src/bike-booking/domain/bike/Bike.js';
import BikeBooked from './src/bike-booking/domain/bike/BikeBooked.js';
import BikeService from './src/bike-booking/application/BikeService.js';
import FakeBikeRepository from './src/bike-booking/infrastructure/inmemory/FakeBikeRepository.js';
import InMemoryEventBus from './src/shared/infrastructure/inmemory/InMemoryEventBus.js';

describe('Booking station aggregate', () => {
  it('Should not be available when only 1 available slots and a booking', () => {
    const station = new Station({
      capacityMax: 1,
    });
    const userId = 0;
    const isUserPremium = true;
    station.book(userId, isUserPremium);
    assert.equal(station.isAvailable(), false);
  });

  it('Should be available after a booking when two slots are available', () => {
    const station = new Station({
      capacityMax: 2,
    });
    const userId = 0;
    const isUserPremium = true;
    station.book(userId, isUserPremium);

    assert.equal(station.isAvailable(), true);
  });

  it('Should refuse booking when no slot is available', () => {
    const station = new Station({
      capacityMax: 0,
    });
    const userId = 0;
    const isUserPremium = true;
    assert.throws(() => station.book(userId, isUserPremium), { message: 'Station is full' });
    assert.equal(station.isAvailable(), false);
  });

  it('Should refuse a user to have multiple bookings', () => {
    const station = new Station({
      capacityMax: 2,
    });

    const userId = 0 
    const isUserPremium = true;
    station.book(userId, isUserPremium);

    assert.throws(() => station.book(userId), { message: 'User cannot book twice' });
    assert.equal(station.isAvailable(), true);
  })

  it('Should refuse a arrival station reservation to a non premium user', () => {
    const station = new Station({
      capacityMax: 1,
    });
    
    const isUserPremium = false;
    const userId = 0;

    assert.throws(() => station.book(userId, isUserPremium), { message: 'User is not premium' } )
    assert.equal(station.isAvailable(), true);
  })
});


describe('Station Service', () => {
  it('Should persist a succesful booking', () => {
    const stationRepository = new FakeStationRepository();
    const userRepository = new FakeUserRepository();
    
    const stationId = 0;
    stationRepository.save(new Station({ id: stationId, capacityMax: 1 }));

    const userId = 2;
    const user = new User({ id: userId, isPremium: true });
    user.notifyBikeBooking();
    userRepository.save(user);

    const stationService = new StationService({stationRepository, userRepository});

    stationRepository.numberOfCallToSave = 0;
    stationService.book(stationId, userId);

    const station = stationRepository.findById(stationId);

    assert.equal(stationRepository.numberOfCallToSave, 1);
    assert.equal(station.isAvailable(), false);
  });

  it('Should prevent non premium user to book a station', () => {
    const stationRepository = new FakeStationRepository();
    const userRepository = new FakeUserRepository();
    
    const stationId = 0;
    const station = new Station({ id: stationId, capacityMax: 1 })
    stationRepository.save(station);

    const userId = 2;
    const user = new User({ id: userId, isPremium: false });
    user.notifyBikeBooking();
    userRepository.save(user);

    const stationService = new StationService({stationRepository, userRepository});

    assert.throws(() => stationService.book(stationId, userId), { message: 'User is not premium' } )
    assert.equal(station.isAvailable(), true);
  });

  it('Should prevent a user without an active bike booking to book a station', () => {
    const stationRepository = new FakeStationRepository();
    const userRepository = new FakeUserRepository();

    const stationId = 0;
    const station = new Station({ id: stationId, capacityMax: 1 });
    stationRepository.save(station);

    const userId = 2;
    userRepository.save(new User({ id: userId, isPremium: true }));

    const stationService = new StationService({ stationRepository, userRepository });

    assert.throws(() => stationService.book(stationId, userId), { message: 'User has no active bike booking' });
    assert.equal(station.isAvailable(), true);
  });
});


describe('User Service', () => {
  it('Should activate and persist the bike booking of a user', () => {
    const userRepository = new FakeUserRepository();
    const userId = 1;
    userRepository.save(new User({ id: userId, isPremium: true }));

    new UserService({ userRepository }).notifyBikeBooking(userId);

    assert.equal(userRepository.findById(userId).isBikeBookingActive, true);
  });

  it('Should refuse to notify an unknown user', () => {
    const userService = new UserService({ userRepository: new FakeUserRepository() });

    assert.throws(() => userService.notifyBikeBooking(42), { message: 'User not found' });
  });
});


describe('Bike booking to arrival station booking integration', () => {
  it('Should let a premium user book an arrival station once a bike is booked', () => {
    const eventBus = new InMemoryEventBus();
    const bikeRepository = new FakeBikeRepository();
    const stationRepository = new FakeStationRepository();
    const userRepository = new FakeUserRepository();
    const bikeService = new BikeService({ bikeRepository, eventBus });
    const stationService = new StationService({ stationRepository, userRepository });
    subscribeToBikeBooked({ eventBus, userService: new UserService({ userRepository }) });

    const userId = 1;
    const stationId = 3;
    userRepository.save(new User({ id: userId, isPremium: true }));
    stationRepository.save(new Station({ id: stationId, capacityMax: 1 }));
    bikeRepository.save(new Bike({ id: 0 }));

    assert.throws(() => stationService.book(stationId, userId), { message: 'User has no active bike booking' });

    bikeService.book(0, userId, 2);
    stationService.book(stationId, userId);

    assert.equal(stationRepository.findById(stationId).isAvailable(), false);
  });
});

describe('Bike aggregate', () => {
  it('Should be booked after a booking', () => {
    const bike = new Bike({ id: 0 });

    bike.book(1, 2);

    assert.equal(bike.isBooked(), true);
  });

  it('Should refuse to be booked twice', () => {
    const bike = new Bike({ id: 0 });
    bike.book(1, 2);
    bike.pullDomainEvents();

    assert.throws(() => bike.book(3, 2), { message: 'Bike is already booked' });
    assert.deepEqual(bike.pullDomainEvents(), []);
  });

  it('Should record a BikeBooked domain event when booked', () => {
    const bike = new Bike({ id: 0 });
    const userId = 1;
    const departureStationId = 2;

    bike.book(userId, departureStationId);

    const [event, ...others] = bike.pullDomainEvents();
    assert.equal(others.length, 0);
    assert.ok(event instanceof BikeBooked);
    assert.equal(event.type, 'BikeBooked');
    assert.equal(event.bikeId, 0);
    assert.equal(event.userId, userId);
    assert.equal(event.departureStationId, departureStationId);
    assert.ok(event.occurredAt instanceof Date);
    assert.ok(Object.isFrozen(event));
  });

  it('Should clear domain events once pulled', () => {
    const bike = new Bike({ id: 0 });
    bike.book(1, 2);

    bike.pullDomainEvents();

    assert.deepEqual(bike.pullDomainEvents(), []);
  });
});


describe('Bike Service', () => {
  it('Should persist a booking and publish a BikeBooked event on the event bus', () => {
    const bikeRepository = new FakeBikeRepository();
    const eventBus = new InMemoryEventBus();
    const receivedEvents = [];
    eventBus.subscribe('BikeBooked', (event) => receivedEvents.push(event));
    const bikeId = 0;
    bikeRepository.save(new Bike({ id: bikeId }));
    bikeRepository.numberOfCallToSave = 0;

    const bikeService = new BikeService({ bikeRepository, eventBus });
    bikeService.book(bikeId, 1, 2);

    assert.equal(bikeRepository.numberOfCallToSave, 1);
    assert.equal(bikeRepository.findById(bikeId).isBooked(), true);
    assert.equal(receivedEvents.length, 1);
    assert.deepEqual(
      { ...receivedEvents[0], occurredAt: undefined },
      { type: 'BikeBooked', bikeId, userId: 1, departureStationId: 2, occurredAt: undefined },
    );
  });

  it('Should neither persist nor publish when the booking fails', () => {
    const bikeRepository = new FakeBikeRepository();
    const eventBus = new InMemoryEventBus();
    const receivedEvents = [];
    eventBus.subscribe('BikeBooked', (event) => receivedEvents.push(event));
    const bikeId = 0;
    const bike = new Bike({ id: bikeId });
    bike.book(1, 2);
    bike.pullDomainEvents();
    bikeRepository.save(bike);
    bikeRepository.numberOfCallToSave = 0;

    const bikeService = new BikeService({ bikeRepository, eventBus });

    assert.throws(() => bikeService.book(bikeId, 3, 2), { message: 'Bike is already booked' });
    assert.equal(bikeRepository.numberOfCallToSave, 0);
    assert.equal(receivedEvents.length, 0);
  });

  it('Should refuse to book an unknown bike', () => {
    const bikeService = new BikeService({
      bikeRepository: new FakeBikeRepository(),
      eventBus: new InMemoryEventBus(),
    });

    assert.throws(() => bikeService.book(42, 1, 2), { message: 'Bike not found' });
  });
});


describe('In memory event bus', () => {
  const event = (type) => ({ type });

  it('Should deliver an event to every subscriber of its type', () => {
    const eventBus = new InMemoryEventBus();
    const first = [];
    const second = [];
    eventBus.subscribe('BikeBooked', (e) => first.push(e));
    eventBus.subscribe('BikeBooked', (e) => second.push(e));

    const bikeBooked = event('BikeBooked');
    eventBus.publish([bikeBooked]);

    assert.deepEqual(first, [bikeBooked]);
    assert.deepEqual(second, [bikeBooked]);
  });

  it('Should not deliver an event to subscribers of another type', () => {
    const eventBus = new InMemoryEventBus();
    const received = [];
    eventBus.subscribe('OtherEvent', (e) => received.push(e));

    eventBus.publish([event('BikeBooked')]);

    assert.deepEqual(received, []);
  });

  it('Should accept events without any subscriber', () => {
    const eventBus = new InMemoryEventBus();

    assert.doesNotThrow(() => eventBus.publish([event('BikeBooked')]));
  });

  it('Should isolate a failing subscriber from the others and from the publisher', () => {
    const errors = [];
    const eventBus = new InMemoryEventBus({ onError: (error, e) => errors.push({ error, e }) });
    const received = [];
    eventBus.subscribe('BikeBooked', () => { throw new Error('boom'); });
    eventBus.subscribe('BikeBooked', (e) => received.push(e));

    const bikeBooked = event('BikeBooked');
    assert.doesNotThrow(() => eventBus.publish([bikeBooked]));

    assert.deepEqual(received, [bikeBooked]);
    assert.equal(errors.length, 1);
    assert.equal(errors[0].error.message, 'boom');
    assert.equal(errors[0].e, bikeBooked);
  });
});
