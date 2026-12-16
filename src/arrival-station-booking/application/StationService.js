export default class StationService {
  constructor({ stationRepository, userRepository }) {
    this.stationRepository = stationRepository;
    this.userRepository = userRepository;
  }

  book(stationId, userId) {
    const user = this.userRepository.findById(userId);

    if (!user.isBikeBookingActive) {
      throw new Error("User has no active bike booking");
    }

    const station = this.stationRepository.findById(stationId);
    
    station.book(userId, user.isPremium);
    this.stationRepository.save(station);
  }
}
