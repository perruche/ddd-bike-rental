import createApp from "./src/arrival-station-booking/infrastructure/http/app.js";
import FakeStationRepository from "./src/arrival-station-booking/infrastructure/inmemory/FakeStationRepository.js";
import FakeUserRepository from "./src/arrival-station-booking/infrastructure/inmemory/FakeUserRepository.js";
import StationService from "./src/arrival-station-booking/application/StationService.js";
import Station from "./src/arrival-station-booking/domain/station/Station.js";
import User from "./src/arrival-station-booking/domain/user/User.js";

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