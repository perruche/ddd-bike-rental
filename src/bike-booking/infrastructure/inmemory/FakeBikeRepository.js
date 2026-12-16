import BikeRepository from "../../domain/bike/BikeRepository.js";

export default class FakeBikeRepository extends BikeRepository {
  bikes = new Map();

  numberOfCallToSave = 0;

  findById(id) {
    return this.bikes.get(id);
  }

  save(bike) {
    ++this.numberOfCallToSave;
    this.bikes.set(bike.id, bike);
  }
}
