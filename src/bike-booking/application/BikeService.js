export default class BikeService {
  constructor({ bikeRepository, eventBus }) {
    this.bikeRepository = bikeRepository;
    this.eventBus = eventBus;
  }

  book(bikeId, userId, departureStationId) {
    const bike = this.bikeRepository.findById(bikeId);
    if (!bike) {
      throw new Error('Bike not found');
    }

    bike.book(userId, departureStationId);
    this.bikeRepository.save(bike);
    this.eventBus.publish(bike.pullDomainEvents());
  }
}
