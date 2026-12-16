export default class User {
  id = 0;

  _isPremium = false;

  _isBikeBookingActive = false;

  constructor({ id, isPremium }) {
    this.id = id;
    this._isPremium = isPremium;
  }

  get isPremium() {
    return this._isPremium;
  }

  get isBikeBookingActive() {
    return this._isBikeBookingActive;
  }

  notifyBikeBooking() {
    this._isBikeBookingActive = true;
  }
}
