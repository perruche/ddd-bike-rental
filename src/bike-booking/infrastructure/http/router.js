import express from 'express';

export default function createBikeBookingRouter({ bikeService }) {
  const router = express.Router();

  router.use(express.json());

  router.post('/bikes/:bikeId/bookings', (request, response) => {
    try {
      bikeService.book(
        Number(request.params.bikeId),
        Number(request.body?.userId),
        Number(request.body?.departureStationId),
      );
      response.status(204).end();
    } catch (error) {
      response.status(400).json({ error: error.message });
    }
  });

  return router;
}
