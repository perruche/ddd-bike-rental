import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import Station from './Station.js';
import User from './User.js';


describe('Booking station', () => {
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