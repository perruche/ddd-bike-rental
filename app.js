import express from 'express';

export default function createApp({ stationService }) {
  const app = express();

  app.use(express.json());

  app.post('/stations/:stationId/reservations', (request, response) => {    
    try {
      stationService.book(Number(request.params.stationId), Number(request.body?.userId));
      response.status(204).end();
    } catch (error) {
      response.status(400).json({ error: error.message });
    }
  });

  return app;
}