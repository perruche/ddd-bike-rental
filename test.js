import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import Station from './Station.js';


describe('Booking station', () => {
  it('Should not be available when only 1 available slots and a booking', () => {
    const station = new Station({
      capacityMax: 1,
    });
    station.book();
    assert.equal(station.isAvailable(), false);
  });

  it('Should be available after a booking when two slots are available', () => {
    const station = new Station({
      capacityMax: 2,
    });
    station.book();

    assert.equal(station.isAvailable(), true);
  });
});