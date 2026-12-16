export default class UserService {
  constructor({ userRepository }) {
    this.userRepository = userRepository;
  }

  notifyBikeBooking(id) {
    const user = this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    user.notifyBikeBooking();

    this.userRepository.save(user);
  }
}
