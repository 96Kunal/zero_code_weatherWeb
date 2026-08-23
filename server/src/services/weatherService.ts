import axios from 'axios';
import NodeCache from 'node-cache';

// Cache weather responses for 5 minutes (300 seconds)
const weatherCache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

export interface WeatherConditionInfo {
  code: number;
  label: string;
  category: 'clear' | 'cloudy' | 'rain' | 'snow' | 'thunderstorm' | 'fog';
  icon: string;
  isDay?: boolean;
}

export function getWeatherConditionInfo(code: number, isDay: boolean = true): WeatherConditionInfo {
  // WMO Weather interpretation codes (WW)
  switch (code) {
    case 0:
      return {
        code,
        label: isDay ? 'Clear Sky' : 'Clear Night',
        category: 'clear',
        icon: isDay ? 'sun' : 'moon',
        isDay,
      };
    case 1:
      return {
        code,
        label: isDay ? 'Mainly Clear' : 'Mainly Clear',
        category: 'clear',
        icon: isDay ? 'sun-dim' : 'moon-dim',
        isDay,
      };
    case 2:
      return {
        code,
        label: 'Partly Cloudy',
        category: 'cloudy',
        icon: isDay ? 'cloud-sun' : 'cloud-moon',
        isDay,
      };
    case 3:
      return {
        code,
        label: 'Overcast',
        category: 'cloudy',
        icon: 'cloud',
        isDay,
      };
    case 45:
    case 48:
      return {
        code,
        label: code === 45 ? 'Foggy' : 'Depositing Rime Fog',
        category: 'fog',
        icon: 'cloud-fog',
        isDay,
      };
    case 51:
    case 53:
    case 55:
      return {
        code,
        label: code === 51 ? 'Light Drizzle' : code === 53 ? 'Moderate Drizzle' : 'Dense Drizzle',
        category: 'rain',
        icon: 'cloud-drizzle',
        isDay,
      };
    case 56:
    case 57:
      return {
        code,
        label: 'Freezing Drizzle',
        category: 'snow',
        icon: 'cloud-snow',
        isDay,
      };
    case 61:
    case 63:
    case 65:
      return {
        code,
        label: code === 61 ? 'Slight Rain' : code === 63 ? 'Moderate Rain' : 'Heavy Rain',
        category: 'rain',
        icon: 'cloud-rain',
        isDay,
      };
    case 66:
    case 67:
      return {
        code,
        label: 'Freezing Rain',
        category: 'snow',
        icon: 'cloud-snow',
        isDay,
      };
    case 71:
    case 73:
    case 75:
      return {
        code,
        label: code === 71 ? 'Slight Snow Fall' : code === 73 ? 'Moderate Snow Fall' : 'Heavy Snow Fall',
        category: 'snow',
        icon: 'snowflake',
        isDay,
      };
    case 77:
      return {
        code,
        label: 'Snow Grains',
        category: 'snow',
        icon: 'snowflake',
        isDay,
      };
    case 80:
    case 81:
    case 82:
      return {
        code,
        label: code === 80 ? 'Slight Rain Showers' : code === 81 ? 'Moderate Rain Showers' : 'Violent Rain Showers',
        category: 'rain',
        icon: 'cloud-rain-wind',
        isDay,
      };
    case 85:
    case 86:
      return {
        code,
        label: 'Snow Showers',
        category: 'snow',
        icon: 'cloud-snow',
        isDay,
      };
    case 95:
      return {
        code,
        label: 'Thunderstorm',
        category: 'thunderstorm',
        icon: 'cloud-lightning',
        isDay,
      };
    case 96:
    case 99:
      return {
        code,
        label: 'Thunderstorm with Hail',
        category: 'thunderstorm',
        icon: 'cloud-hail',
        isDay,
      };
    default:
      return {
        code,
        label: 'Clear Sky',
        category: 'clear',
        icon: isDay ? 'sun' : 'moon',
        isDay,
      };
  }
}

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  admin2?: string;
  timezone: string;
}

export class WeatherService {
  private static instance: WeatherService;

  private constructor() {}

  public static getInstance(): WeatherService {
    if (!WeatherService.instance) {
      WeatherService.instance = new WeatherService();
    }
    return WeatherService.instance;
  }

  /**
   * Search for locations matching query text
   */
  public async searchLocations(query: string): Promise<GeocodingResult[]> {
    if (!query || query.trim().length < 2) return [];

    const cacheKey = `geo_${query.toLowerCase().trim()}`;
    const cached = weatherCache.get<GeocodingResult[]>(cacheKey);
    if (cached) return cached;

    try {
      const response = await axios.get('https://geocoding-api.open-meteo.com/v1/search', {
        params: {
          name: query.trim(),
          count: 10,
          language: 'en',
          format: 'json',
        },
        timeout: 8000,
      });

      const results: GeocodingResult[] = response.data.results || [];
      weatherCache.set(cacheKey, results, 600); // 10 minutes cache
      return results;
    } catch (error) {
      console.error('Error searching locations:', error);
      return [];
    }
  }

  /**
   * Reverse geocode latitude and longitude to get city name
   */
  public async reverseGeocode(latitude: number, longitude: number): Promise<{
    name: string;
    country: string;
    admin1?: string;
  }> {
    const cacheKey = `revgeo_${latitude.toFixed(3)}_${longitude.toFixed(3)}`;
    const cached = weatherCache.get<{ name: string; country: string; admin1?: string }>(cacheKey);
    if (cached) return cached;

    try {
      const response = await axios.get('https://nominatim.openstreetmap.org/reverse', {
        params: {
          lat: latitude,
          lon: longitude,
          format: 'json',
          zoom: 10,
        },
        headers: {
          'User-Agent': 'WeatherSphereApp/1.0',
        },
        timeout: 8000,
      });

      const address = response.data.address || {};
      const cityName =
        address.city ||
        address.town ||
        address.village ||
        address.suburb ||
        address.municipality ||
        address.county ||
        'Current Location';
      const country = address.country || '';
      const admin1 = address.state || address.region || '';

      const result = { name: cityName, country, admin1 };
      weatherCache.set(cacheKey, result, 3600);
      return result;
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      return { name: 'Current Location', country: '', admin1: '' };
    }
  }

  /**
   * Fetch comprehensive current weather and forecast for given coordinates
   */
  public async getWeather(
    latitude: number,
    longitude: number,
    cityName?: string,
    country?: string,
    admin1?: string
  ): Promise<any> {
    const cacheKey = `weather_${latitude.toFixed(4)}_${longitude.toFixed(4)}`;
    const cached = weatherCache.get(cacheKey);
    if (cached) return cached;

    try {
      const [forecastRes, airRes] = await Promise.all([
        axios.get('https://api.open-meteo.com/v1/forecast', {
          params: {
            latitude,
            longitude,
            current: [
              'temperature_2m',
              'relative_humidity_2m',
              'apparent_temperature',
              'is_day',
              'precipitation',
              'rain',
              'showers',
              'snowfall',
              'weather_code',
              'cloud_cover',
              'pressure_msl',
              'surface_pressure',
              'wind_speed_10m',
              'wind_direction_10m',
              'wind_gusts_10m',
            ].join(','),
            hourly: [
              'temperature_2m',
              'relative_humidity_2m',
              'dew_point_2m',
              'apparent_temperature',
              'precipitation_probability',
              'precipitation',
              'weather_code',
              'pressure_msl',
              'surface_pressure',
              'cloud_cover',
              'visibility',
              'wind_speed_10m',
              'wind_direction_10m',
              'wind_gusts_10m',
              'uv_index',
              'is_day',
            ].join(','),
            daily: [
              'weather_code',
              'temperature_2m_max',
              'temperature_2m_min',
              'apparent_temperature_max',
              'apparent_temperature_min',
              'sunrise',
              'sunset',
              'daylight_duration',
              'sunshine_duration',
              'uv_index_max',
              'precipitation_sum',
              'rain_sum',
              'showers_sum',
              'snowfall_sum',
              'precipitation_hours',
              'precipitation_probability_max',
              'wind_speed_10m_max',
              'wind_gusts_10m_max',
              'wind_direction_10m_dominant',
            ].join(','),
            timezone: 'auto',
            forecast_days: 14,
          },
          timeout: 10000,
        }),
        axios.get('https://air-quality-api.open-meteo.com/v1/air-quality', {
          params: {
            latitude,
            longitude,
            current: [
              'european_aqi',
              'us_aqi',
              'pm10',
              'pm2_5',
              'carbon_monoxide',
              'nitrogen_dioxide',
              'sulphur_dioxide',
              'ozone',
              'uv_index',
            ].join(','),
            hourly: ['european_aqi', 'us_aqi', 'pm10', 'pm2_5', 'ozone', 'nitrogen_dioxide'].join(','),
            timezone: 'auto',
          },
          timeout: 10000,
        }).catch((err) => {
          console.warn('Air quality API failed or unavailable for coords:', err.message);
          return { data: { current: null, hourly: null } };
        }),
      ]);

      const data = forecastRes.data;
      const airData = airRes.data;

      // Extract current data
      const currentRaw = data.current;
      const isDay = currentRaw.is_day === 1;
      const condition = getWeatherConditionInfo(currentRaw.weather_code, isDay);

      // Hourly data transformation (next 48 hours)
      const hourly = [];
      const currentIso = currentRaw.time;
      let startIndex = data.hourly.time.findIndex((t: string) => t >= currentIso);
      if (startIndex === -1) startIndex = 0;

      const hourlyLimit = Math.min(startIndex + 48, data.hourly.time.length);
      for (let i = startIndex; i < hourlyLimit; i++) {
        const hTime = data.hourly.time[i];
        const hIsDay = data.hourly.is_day ? data.hourly.is_day[i] === 1 : true;
        const hCondition = getWeatherConditionInfo(data.hourly.weather_code[i], hIsDay);
        const hDewPoint = data.hourly.dew_point_2m
          ? Math.round(data.hourly.dew_point_2m[i])
          : Math.round(data.hourly.temperature_2m[i] - ((100 - data.hourly.relative_humidity_2m[i]) / 5));

        hourly.push({
          time: hTime,
          temperature: Math.round(data.hourly.temperature_2m[i]),
          apparentTemperature: Math.round(data.hourly.apparent_temperature[i]),
          humidity: data.hourly.relative_humidity_2m[i],
          precipitationProbability: data.hourly.precipitation_probability[i] || 0,
          precipitation: data.hourly.precipitation[i] || 0,
          weatherCode: data.hourly.weather_code[i],
          condition: hCondition,
          cloudCover: data.hourly.cloud_cover[i],
          windSpeed: Math.round(data.hourly.wind_speed_10m[i]),
          windDirection: data.hourly.wind_direction_10m[i],
          windGusts: Math.round(data.hourly.wind_gusts_10m[i]),
          uvIndex: data.hourly.uv_index ? data.hourly.uv_index[i] : 0,
          visibility: data.hourly.visibility ? Math.round(data.hourly.visibility[i] / 1000) : 10, // km
          pressure: Math.round(data.hourly.pressure_msl ? data.hourly.pressure_msl[i] : data.hourly.surface_pressure[i]),
          dewPoint: hDewPoint,
          isDay: hIsDay,
        });
      }

      // Daily data transformation
      const daily = [];
      const dailyLen = data.daily.time.length;
      for (let i = 0; i < dailyLen; i++) {
        const dCode = data.daily.weather_code[i];
        const dCondition = getWeatherConditionInfo(dCode, true);
        daily.push({
          date: data.daily.time[i],
          tempMax: Math.round(data.daily.temperature_2m_max[i]),
          tempMin: Math.round(data.daily.temperature_2m_min[i]),
          apparentTempMax: Math.round(data.daily.apparent_temperature_max[i]),
          apparentTempMin: Math.round(data.daily.apparent_temperature_min[i]),
          weatherCode: dCode,
          condition: dCondition,
          sunrise: data.daily.sunrise[i],
          sunset: data.daily.sunset[i],
          daylightDuration: data.daily.daylight_duration[i],
          sunshineDuration: data.daily.sunshine_duration[i],
          uvIndexMax: data.daily.uv_index_max[i],
          precipitationSum: data.daily.precipitation_sum[i],
          precipitationProbabilityMax: data.daily.precipitation_probability_max[i] || 0,
          windSpeedMax: Math.round(data.daily.wind_speed_10m_max[i]),
          windDirectionDominant: data.daily.wind_direction_10m_dominant[i],
        });
      }

      // Current UV and Visibility from nearest hourly
      const currentHourly = hourly[0] || { uvIndex: 0, visibility: 10, dewPoint: 0 };
      const currentUV = currentHourly.uvIndex || (daily[0] ? daily[0].uvIndexMax : 0);
      const currentVisibility = currentHourly.visibility || 10;

      // Air Quality
      const airCurrent = airData.current || {};
      const aqiUs = airCurrent.us_aqi || Math.round((airCurrent.pm2_5 || 10) * 3);
      
      let aqiStatus = 'Good';
      let aqiColor = '#10b981';
      let aqiDescription = 'Air quality is considered satisfactory, and air pollution poses little or no risk.';

      if (aqiUs > 300) {
        aqiStatus = 'Hazardous';
        aqiColor = '#7f1d1d';
        aqiDescription = 'Health alert: everyone may experience more serious health effects. Avoid outdoor activities.';
      } else if (aqiUs > 200) {
        aqiStatus = 'Very Unhealthy';
        aqiColor = '#9333ea';
        aqiDescription = 'Health warnings of emergency conditions. The entire population is more likely to be affected.';
      } else if (aqiUs > 150) {
        aqiStatus = 'Unhealthy';
        aqiColor = '#ef4444';
        aqiDescription = 'Everyone may begin to experience health effects; members of sensitive groups may experience more serious health effects.';
      } else if (aqiUs > 100) {
        aqiStatus = 'Moderate / Sensitive';
        aqiColor = '#f97316';
        aqiDescription = 'Members of sensitive groups may experience health effects. The general public is less likely to be affected.';
      } else if (aqiUs > 50) {
        aqiStatus = 'Moderate';
        aqiColor = '#eab308';
        aqiDescription = 'Air quality is acceptable; however, there may be some concern for people who are sensitive to air pollution.';
      }

      // Generate severe weather alerts if extreme conditions detected
      const alerts = [];
      if (currentRaw.wind_speed_10m > 60 || currentRaw.wind_gusts_10m > 80) {
        alerts.push({
          id: 'alert-wind',
          severity: 'warning',
          title: 'High Wind Warning',
          description: `Damaging winds with gusts up to ${Math.round(currentRaw.wind_gusts_10m)} km/h detected. Secure loose objects.`,
          effective: new Date().toISOString(),
        });
      }
      if (condition.category === 'thunderstorm') {
        alerts.push({
          id: 'alert-storm',
          severity: 'danger',
          title: 'Severe Thunderstorm Advisory',
          description: 'Lightning, strong gusts, and potential hail in the area. Seek indoor shelter immediately.',
          effective: new Date().toISOString(),
        });
      }
      if (currentUV >= 8) {
        alerts.push({
          id: 'alert-uv',
          severity: 'info',
          title: 'Very High UV Warning',
          description: `UV index is currently at ${currentUV}. Protect eyes and skin from direct sun exposure.`,
          effective: new Date().toISOString(),
        });
      }
      if (aqiUs > 150) {
        alerts.push({
          id: 'alert-air',
          severity: 'warning',
          title: 'Poor Air Quality Warning',
          description: `Air Quality Index is ${aqiUs} (${aqiStatus}). Wear an N95 mask outdoors and limit strenuous exercise.`,
          effective: new Date().toISOString(),
        });
      }

      const weatherResult = {
        location: {
          name: cityName || 'Selected Location',
          country: country || '',
          admin1: admin1 || '',
          latitude,
          longitude,
          timezone: data.timezone,
          elevation: data.elevation,
        },
        current: {
          time: currentRaw.time,
          temperature: Math.round(currentRaw.temperature_2m),
          apparentTemperature: Math.round(currentRaw.apparent_temperature),
          humidity: currentRaw.relative_humidity_2m,
          isDay,
          precipitation: currentRaw.precipitation,
          rain: currentRaw.rain,
          snowfall: currentRaw.snowfall,
          weatherCode: currentRaw.weather_code,
          condition,
          cloudCover: currentRaw.cloud_cover,
          pressure: Math.round(currentRaw.pressure_msl || currentRaw.surface_pressure),
          windSpeed: Math.round(currentRaw.wind_speed_10m),
          windDirection: currentRaw.wind_direction_10m,
          windGusts: Math.round(currentRaw.wind_gusts_10m),
          uvIndex: currentUV,
          visibility: currentVisibility,
          dewPoint: currentHourly.dewPoint || Math.round(currentRaw.temperature_2m - ((100 - currentRaw.relative_humidity_2m) / 5)),
        },
        sunDetails: {
          sunrise: daily[0]?.sunrise || '',
          sunset: daily[0]?.sunset || '',
          daylightDuration: daily[0]?.daylightDuration || 0,
        },
        airQuality: {
          usAqi: aqiUs,
          europeanAqi: airCurrent.european_aqi || 30,
          pm25: airCurrent.pm2_5 ? Number(airCurrent.pm2_5.toFixed(1)) : 12.0,
          pm10: airCurrent.pm10 ? Number(airCurrent.pm10.toFixed(1)) : 22.0,
          ozone: airCurrent.ozone ? Number(airCurrent.ozone.toFixed(1)) : 45.0,
          nitrogenDioxide: airCurrent.nitrogen_dioxide ? Number(airCurrent.nitrogen_dioxide.toFixed(1)) : 18.0,
          sulphurDioxide: airCurrent.sulphur_dioxide ? Number(airCurrent.sulphur_dioxide.toFixed(1)) : 5.0,
          carbonMonoxide: airCurrent.carbon_monoxide ? Number(airCurrent.carbon_monoxide.toFixed(1)) : 200.0,
          status: aqiStatus,
          color: aqiColor,
          description: aqiDescription,
        },
        hourly,
        daily,
        alerts,
        lastUpdated: new Date().toISOString(),
      };

      // Cache for 5 minutes
      weatherCache.set(cacheKey, weatherResult, 300);
      return weatherResult;
    } catch (error: any) {
      console.error('Error fetching weather data:', error.message);
      throw new Error(`Failed to fetch weather data: ${error.message}`);
    }
  }
}
