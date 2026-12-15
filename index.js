import createApp from "./app.js";
import FakeStationRepository from "./Repository/FakeStationRepository.js";
import FakeUserRepository from "./Repository/FakeUserRepository.js";
import StationService from "./Services/StationService.js";
import Station from "./Station.js";
import User from "./User.js";

const stationRepository = new FakeStationRepository();
const userRepository = new FakeUserRepository();

stationRepository.save(new Station({id: 0, capacityMax: 0 }));
stationRepository.save(new Station({id: 1, capacityMax: 1 }));
stationRepository.save(new Station({id: 2, capacityMax: 2 }));
stationRepository.save(new Station({id: 3, capacityMax: 3 }));

userRepository.save(new User({ id: 0, isPremium: false }));
userRepository.save(new User({ id: 1, isPremium: true }));

const stationService = new StationService({ stationRepository, userRepository})
createApp({ stationService }).listen(3000);