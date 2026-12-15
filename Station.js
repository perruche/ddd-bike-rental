import ArrivalStationReservation from "./ArrivalStationReservation.js";

export default class Station {
  constructor({ capacityMax }) {
    this.capacityMax = capacityMax;
  }

  capacityMax = 1;

  numberOfReservation = 0;

  arrivalStationReservations = [];

  book(userId) {
    if(!this.isAvailable()) {
      throw new Error('Station is full');
    }

   if(this.findReservation()) {
      throw new Error('User cannot book twice')
   }

   const arrivalStationReservation = new ArrivalStationReservation({ userId });
   this.arrivalStationReservations.push(arrivalStationReservation)
   ++this.numberOfReservation;
  }
  
  findReservation(userId) {
    this.arrivalStationReservations.find((reservation) => reservation.userId === userId)
  }

  availableBikeSlots() {
    return null;
  }

  isAvailable() {
    return Boolean(this.capacityMax - this.numberOfReservation);
  }
}