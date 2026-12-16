export default class DomainEvent {
  constructor({ type, occurredAt = new Date() }) {
    this.type = type;
    this.occurredAt = occurredAt;
  }
}
