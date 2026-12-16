import StationRepository from "../../domain/station/StationRepository.js";

export default class FakeStationRepository extends StationRepository {
  stations = new Map();

  numberOfCallToSave = 0;

  findById(id) {
    return this.stations.get(id);
  }

  save(station) {
    ++this.numberOfCallToSave;
    this.stations.set(station.id, station);
  }
}