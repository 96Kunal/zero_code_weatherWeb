# 🌐 WeatherSphere — Real-Time Atmospheric Intelligence

[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61dafb.svg)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-6.1-646CFF.svg)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38bdf8.svg)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-4.21-white.svg)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.4-2D3748.svg)](https://www.prisma.io/)

**WeatherSphere** is a modern, visually stunning, full-stack weather application built for precision atmospheric monitoring, interactive forecasting, and rich dynamic animations.

---

## ✨ Key Features

- ☀️ **Real-Time Dynamic Weather Particle Canvas**: Background shifts smoothly with live atmospheric physics (Sun flares, Rain streaks & ripples, Volumetric Drifting Clouds, Snow flakes, and Thunderstorm lightning flashes).
- 🧭 **Complete Atmospheric Telemetry**: Temperature, Feels-like, Humidity, Wind speed & gusts with rotating interactive compass, Atmospheric pressure, Visibility, Dew point, and Precipitation volume.
- 🌞 **Celestial Cycle & Sun Tracker**: Animated quadratic bezier celestial arc showing sunrise/sunset times, daylight duration, and live sun position.
- 🟣 **Interactive UV Index Gauge**: Semicircular SVG gauge with danger levels and tailored dermatological advice.
- 🍃 **Air Quality Index (AQI) Breakdown**: US AQI & European AQI with fine particulate telemetry (PM2.5, PM10, Ozone $O_3$, Nitrogen Dioxide $NO_2$).
- 📊 **Atmospheric Analytics Charts**: Interactive Recharts graphs with Temperature curves, Rain probability bars, Wind speed, and Humidity trends.
- ⏱️ **48-Hour Hourly & 14-Day Extended Outlook**: Horizontal scrolling forecast and 14-day temperature range bars with collapsible accordion details.
- 🔍 **Real-Time Autocomplete Search**: Search any city or meteorological station across the globe with keyboard navigation (`Cmd+K` / `Ctrl+K`), country badges, and recent search history.
- ⚖️ **Multi-City Comparison Matrix**: Compare up to 4 cities side-by-side (temperature, wind, AQI, UV index, humidity) with warmest city badges.
- 🗺️ **Interactive Leaflet Radar & Map**: Click anywhere on the globe to inspect real-time weather at that exact coordinate; switch between Dark, Satellite, and Precipitation terrain modes.
- 🔖 **Favorites & Cloud Sync**: Save favorite stations; authenticated users have their favorites instantly synchronized to the database.
- 🔐 **JWT User Authentication**: Secure registration, login, bcrypt password hashing, and user profile management.
- 📸 **Shareable Weather Card**: Export high-resolution PNG weather graphics and formatted clipboard summaries.
- 🔄 **Unit Conversion**: One-click toggle between Celsius (°C) and Fahrenheit (°F), km/h, mph, m/s, and pressure units.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, Recharts, Leaflet, React-Leaflet, html2canvas, Axios |
| **Backend** | Node.js, Express.js, TypeScript, Prisma ORM, SQLite / PostgreSQL, JWT (`jsonwebtoken`), `bcryptjs`, `node-cache`, Axios |
| **Weather APIs** | Open-Meteo High Resolution Forecast & Air Quality API (Zero API key required out of the box), OpenStreetMap Reverse Geocoding |

---

## 🚀 Getting Started & Local Setup

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (v9 or higher)

### 1. Clone & Install Dependencies

From the project root:

```bash
# Install root, backend, and frontend dependencies
npm run setup
```

Or manually:

```bash
# Root
npm install

# Backend
cd server
npm install
npx prisma generate
npx prisma db push
cd ..

# Frontend
cd client
npm install
cd ..
```

### 2. Configure Environment Variables

The server includes default development settings in `server/.env.example`:

```bash
cp server/.env.example server/.env
```

`server/.env`:
```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="weathersphere-super-secret-jwt-key-2026-secure"
JWT_EXPIRES_IN="7d"
```

### 3. Run Development Servers

Run both frontend (port 3000) and backend (port 5000) concurrently with a single command:

```bash
npm run dev
```

- **Frontend Application**: [http://localhost:3000](http://localhost:3000)
- **Backend API**: [http://localhost:5000](http://localhost:5000)
- **API Health Check**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 📡 REST API Documentation

### Weather Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/weather?city=London` | Get complete current weather, hourly, and daily forecast by city name |
| `GET` | `/api/weather?lat=51.5&lon=-0.12` | Get weather by latitude & longitude coordinates |
| `GET` | `/api/weather/search?q=Tokyo` | Search cities with live geocoding autocomplete |
| `GET` | `/api/weather/reverse-geocode?lat=...&lon=...` | Reverse geocode coordinates to location name |
| `GET` | `/api/weather/compare?cities=London,Tokyo,Paris` | Fetch side-by-side weather telemetry for multiple cities |

### Authentication Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new user account (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Log in and receive JWT token (`email`, `password`) |
| `GET` | `/api/auth/profile` | Get authenticated user profile (`Bearer <token>`) |

### Favorites & History Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/favorites` | List user's saved favorite locations (`Bearer <token>`) |
| `POST` | `/api/favorites` | Add location to user favorites |
| `DELETE` | `/api/favorites/:id` | Remove location from favorites |
| `GET` | `/api/history` | Get recent search history |
| `DELETE` | `/api/history` | Clear search history |

---

## 🏛️ Database Schema

Managed effortlessly with **Prisma ORM**:

```prisma
model User {
  id               String             @id @default(uuid())
  email            String             @unique
  name             String
  passwordHash     String
  createdAt        DateTime           @default(now())
  updatedAt        DateTime           @updatedAt
  favoriteLocations FavoriteLocation[]
  searchHistories  SearchHistory[]
}

model FavoriteLocation {
  id        String   @id @default(uuid())
  userId    String
  cityName  String
  country   String?
  state     String?
  latitude  Float
  longitude Float
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}
```

---

## 🧪 Production Build

To test production builds:

```bash
# Build both frontend and backend
npm run build

# Start production server
cd server && npm start
```

---

## 📄 License

MIT License — built with care by WeatherSphere team.
