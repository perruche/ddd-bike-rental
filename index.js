import createApp from "./src/arrival-station-booking/infrastructure/http/app.js";
import FakeStationRepository from "./src/arrival-station-booking/infrastructure/inmemory/FakeStationRepository.js";
import FakeUserRepository from "./src/arrival-station-booking/infrastructure/inmemory/FakeUserRepository.js";
import StationService from "./src/arrival-station-booking/application/StationService.js";
import UserService from "./src/arrival-station-booking/application/UserService.js";
import subscribeToBikeBooked from "./src/arrival-station-booking/infrastructure/eventbus/subscribeToBikeBooked.js";
import Station from "./src/arrival-station-booking/domain/station/Station.js";
import User from "./src/arrival-station-booking/domain/user/User.js";
import createBikeBookingRouter from "./src/bike-booking/infrastructure/http/router.js";
import FakeBikeRepository from "./src/bike-booking/infrastructure/inmemory/FakeBikeRepository.js";
import BikeService from "./src/bike-booking/application/BikeService.js";
import Bike from "./src/bike-booking/domain/bike/Bike.js";
import InMemoryEventBus from "./src/shared/infrastructure/inmemory/InMemoryEventBus.js";

const eventBus = new InMemoryEventBus();

const stationRepository = new FakeStationRepository();
const userRepository = new FakeUserRepository();
const bikeRepository = new FakeBikeRepository();

stationRepository.save(new Station({id: 0, capacityMax: 0 }));
stationRepository.save(new Station({id: 1, capacityMax: 1 }));
stationRepository.save(new Station({id: 2, capacityMax: 2 }));
stationRepository.save(new Station({id: 3, capacityMax: 3 }));

userRepository.save(new User({ id: 0, isPremium: false }));
userRepository.save(new User({ id: 1, isPremium: true }));

bikeRepository.save(new Bike({ id: 0 }));
bikeRepository.save(new Bike({ id: 1 }));

const stationService = new StationService({ stationRepository, userRepository})
const userService = new UserService({ userRepository });
subscribeToBikeBooked({ eventBus, userService });

const bikeService = new BikeService({ bikeRepository, eventBus });

const app = createApp({ stationService });
app.use(createBikeBookingRouter({ bikeService }));
app.listen(3000);
