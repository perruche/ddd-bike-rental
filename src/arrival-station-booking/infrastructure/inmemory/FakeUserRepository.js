import UserRepository from "../../domain/user/UserRepository.js";

export default class FakeUserRepository extends UserRepository {
  users = new Map();

  findById(id) {
    return this.users.get(id);
  }

  save(user) {
    this.users.set(user.id, user);
  }
}