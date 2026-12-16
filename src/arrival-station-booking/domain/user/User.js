export default class User {
  id = 0;

  _isPremium = false;

  constructor({ id, isPremium }) {
    this.id = id;
    this._isPremium = isPremium;
  }

  get isPremium() {
    return this._isPremium;
  }
}