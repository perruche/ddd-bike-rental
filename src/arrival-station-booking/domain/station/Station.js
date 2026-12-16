import ArrivalStationReservation from "./ArrivalStationReservation.js";

export default class Station {
  id = null; 

  constructor({ id, capacityMax }) {
    this.capacityMax = capacityMax;
    this.id = id;
  }

  capacityMax = 1;

  arrivalStationReservations = [];

  book(userId, isUserPremium) {
    if(!this.isAvailable()) {
      throw new Error('Station is full');
    }

   if(this.findReservation(userId)) {
      throw new Error('User cannot book twice')
   }

   if(!isUserPremium){
      throw new Error('User is not premium')
   }

   const arrivalStationReservation = new ArrivalStationReservation({ userId });
   this.arrivalStationReservations.push(arrivalStationReservation)
  }
  
  findReservation(userId) {
    return this.arrivalStationReservations.find((reservation) => reservation.userId === userId)
  }

  isAvailable() {
    return Boolean(this.capacityMax - this.arrivalStationReservations.length);
  }
}