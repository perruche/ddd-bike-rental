import BikeBooked from "./BikeBooked.js";

export default class Bike {
  id = null;

  bookedBy = null;

  #domainEvents = [];

  constructor({ id }) {
    this.id = id;
  }

  book(userId, departureStationId) {
    if (this.isBooked()) {
      throw new Error('Bike is already booked');
    }

    this.bookedBy = userId;
    this.#domainEvents.push(new BikeBooked({ bikeId: this.id, userId, departureStationId }));
  }

  isBooked() {
    return this.bookedBy !== null;
  }

  pullDomainEvents() {
    const events = this.#domainEvents;
    this.#domainEvents = [];
    return events;
  }
}
