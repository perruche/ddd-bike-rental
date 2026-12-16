import DomainEvent from "../../../shared/domain/DomainEvent.js";

export default class BikeBooked extends DomainEvent {
  static TYPE = 'BikeBooked';

  constructor({ bikeId, userId, departureStationId, occurredAt }) {
    super({ type: BikeBooked.TYPE, occurredAt });
    this.bikeId = bikeId;
    this.userId = userId;
    this.departureStationId = departureStationId;
    Object.freeze(this);
  }
}
