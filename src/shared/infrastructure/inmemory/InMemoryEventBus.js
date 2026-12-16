import EventBus from "../../domain/EventBus.js";

export default class InMemoryEventBus extends EventBus {
  #handlers = new Map();

  #onError;

  constructor({ onError = (error, event) => console.error(`Failed to handle ${event.type}`, error) } = {}) {
    super();
    this.#onError = onError;
  }

  subscribe(eventType, handler) {
    if (!this.#handlers.has(eventType)) {
      this.#handlers.set(eventType, []);
    }
    this.#handlers.get(eventType).push(handler);
  }

  publish(events) {
    for (const event of events) {
      for (const handler of this.#handlers.get(event.type) ?? []) {
        try {
          handler(event);
        } catch (error) {
          this.#onError(error, event);
        }
      }
    }
  }
}
