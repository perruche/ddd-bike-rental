export default class Station {

  constructor({ capacityMax }) {
    this.capacityMax = capacityMax;
  }

  book() {
   ++this.numberOfReservation;
  }
  
  availableBikeSlots() {
    return null;
  }

  capacityMax = 1;

  numberOfReservation = 0;


  isAvailable() {
    return Boolean(this.capacityMax - this.numberOfReservation);
  }
}