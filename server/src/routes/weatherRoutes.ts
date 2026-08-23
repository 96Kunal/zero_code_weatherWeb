import { Router } from 'express';
import {
  getWeather,
  searchLocations,
  reverseGeocode,
  compareCities,
} from '../controllers/weatherController';

const router = Router();

router.get('/', getWeather);
router.get('/search', searchLocations);
router.get('/reverse-geocode', reverseGeocode);
router.get('/compare', compareCities);

export default router;
