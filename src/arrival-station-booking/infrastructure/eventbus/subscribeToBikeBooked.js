// Anti-corruption layer: translates the bike-booking BikeBooked event
// into this context's own vocabulary, without depending on its classes.
export const BIKE_BOOKED_EVENT_TYPE = 'BikeBooked';

export default function subscribeToBikeBooked({ eventBus, userService }) {
  eventBus.subscribe(BIKE_BOOKED_EVENT_TYPE, (event) => {
    userService.notifyBikeBooking(event.userId);
  });
}
