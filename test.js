import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import Station from './src/arrival-station-booking/domain/station/Station.js';
import User from './src/arrival-station-booking/domain/user/User.js';
import StationService from './src/arrival-station-booking/application/StationService.js';
import FakeStationRepository from './src/arrival-station-booking/infrastructure/inmemory/FakeStationRepository.js';
import FakeUserRepository from './src/arrival-station-booking/infrastructure/inmemory/FakeUserRepository.js';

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
    userRepository.save(new User({ id: userId, isPremium: true }));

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
    userRepository.save(new User({ id: userId, isPremium: false }));

    const stationService = new StationService({stationRepository, userRepository});

    assert.throws(() => stationService.book(stationId, userId), { message: 'User is not premium' } )
    assert.equal(station.isAvailable(), true);
  });
});