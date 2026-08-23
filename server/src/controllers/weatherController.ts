import { Request, Response } from 'express';
import { WeatherService } from '../services/weatherService';

const weatherService = WeatherService.getInstance();

export const getWeather = async (req: Request, res: Response): Promise<void> => {
  try {
    const { lat, lon, city } = req.query;

    let targetLat: number;
    let targetLon: number;
    let cityName: string | undefined;
    let country: string | undefined;
    let admin1: string | undefined;

    if (lat && lon) {
      targetLat = parseFloat(lat as string);
      targetLon = parseFloat(lon as string);

      if (isNaN(targetLat) || isNaN(targetLon)) {
        res.status(400).json({ success: false, message: 'Invalid latitude or longitude provided.' });
        return;
      }

      if (req.query.cityName) {
        cityName = req.query.cityName as string;
        country = (req.query.country as string) || '';
        admin1 = (req.query.admin1 as string) || '';
      } else {
        const rev = await weatherService.reverseGeocode(targetLat, targetLon);
        cityName = rev.name;
        country = rev.country;
        admin1 = rev.admin1;
      }
    } else if (city) {
      const searchResults = await weatherService.searchLocations(city as string);
      if (!searchResults || searchResults.length === 0) {
        res.status(404).json({ success: false, message: `Location '${city}' not found.` });
        return;
      }

      const topResult = searchResults[0];
      targetLat = topResult.latitude;
      targetLon = topResult.longitude;
      cityName = topResult.name;
      country = topResult.country;
      admin1 = topResult.admin1;
    } else {
      // Default to London if nothing specified
      targetLat = 51.5074;
      targetLon = -0.1278;
      cityName = 'London';
      country = 'United Kingdom';
    }

    const weatherData = await weatherService.getWeather(
      targetLat,
      targetLon,
      cityName,
      country,
      admin1
    );

    res.json({
      success: true,
      data: weatherData,
    });
  } catch (error: any) {
    console.error('Weather controller error:', error);
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch weather data.' });
  }
};

export const searchLocations = async (req: Request, res: Response): Promise<void> => {
  try {
    const query = req.query.q as string;
    if (!query || query.trim().length < 2) {
      res.json({ success: true, results: [] });
      return;
    }

    const results = await weatherService.searchLocations(query);
    res.json({
      success: true,
      results,
    });
  } catch (error: any) {
    console.error('Search locations error:', error);
    res.status(500).json({ success: false, message: 'Failed to search locations.' });
  }
};

export const reverseGeocode = async (req: Request, res: Response): Promise<void> => {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lon = parseFloat(req.query.lon as string);

    if (isNaN(lat) || isNaN(lon)) {
      res.status(400).json({ success: false, message: 'Invalid latitude or longitude.' });
      return;
    }

    const result = await weatherService.reverseGeocode(lat, lon);
    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Reverse geocode error:', error);
    res.status(500).json({ success: false, message: 'Failed to reverse geocode coordinates.' });
  }
};

export const compareCities = async (req: Request, res: Response): Promise<void> => {
  try {
    const citiesQuery = req.query.cities as string;
    if (!citiesQuery) {
      res.status(400).json({ success: false, message: 'Please provide comma-separated cities to compare.' });
      return;
    }

    const cityList = citiesQuery
      .split(',')
      .map((c) => c.trim())
      .filter((c) => c.length > 0)
      .slice(0, 4); // Max 4 cities

    if (cityList.length === 0) {
      res.status(400).json({ success: false, message: 'No valid cities provided.' });
      return;
    }

    const results = await Promise.allSettled(
      cityList.map(async (cityName) => {
        const geo = await weatherService.searchLocations(cityName);
        if (!geo || geo.length === 0) {
          throw new Error(`City not found: ${cityName}`);
        }
        const top = geo[0];
        const weather = await weatherService.getWeather(
          top.latitude,
          top.longitude,
          top.name,
          top.country,
          top.admin1
        );
        return weather;
      })
    );

    const comparisonData = results
      .filter((r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled')
      .map((r) => r.value);

    res.json({
      success: true,
      data: comparisonData,
    });
  } catch (error: any) {
    console.error('Compare cities error:', error);
    res.status(500).json({ success: false, message: 'Failed to compare cities.' });
  }
};
