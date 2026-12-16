import { useEffect, useRef, useState } from 'react';

const weatherCodeMap = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Fog', 48: 'Depositing rime fog', 51: 'Light drizzle', 53: 'Moderate drizzle',
  55: 'Dense drizzle', 56: 'Freezing drizzle', 57: 'Dense freezing drizzle',
  61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain', 66: 'Freezing rain',
  67: 'Heavy freezing rain', 71: 'Slight snow', 73: 'Moderate snow', 75: 'Heavy snow',
  77: 'Snow grains', 80: 'Slight rain showers', 81: 'Moderate rain showers',
  82: 'Violent rain showers', 85: 'Slight snow showers', 86: 'Heavy snow showers',
  95: 'Thunderstorm', 96: 'Thunderstorm with slight hail', 99: 'Thunderstorm with heavy hail',
};

const weatherEmojiMap = {
  0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️', 45: '🌫️', 48: '🌫️',
  51: '🌧️', 53: '🌧️', 55: '🌧️', 56: '🌧️', 57: '🌧️',
  61: '🌦️', 63: '🌧️', 65: '⛈️', 66: '🌧️', 67: '🌧️',
  71: '🌨️', 73: '🌨️', 75: '❄️', 77: '❄️', 80: '🌦️',
  81: '🌧️', 82: '⛈️', 85: '🌨️', 86: '❄️', 95: '⛈️', 96: '⛈️', 99: '⛈️',
};

async function fetchJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Weather service is unavailable. Please try again.');
  return response.json();
}

export default function Weather() {
  const [query, setQuery] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const requestRef = useRef(null);

  useEffect(() => () => requestRef.current?.abort(), []);

  const fetchWeather = async (event) => {
    event.preventDefault();
    const search = query.trim();
    if (!search) {
      setError('Please enter a city or location name.');
      return;
    }

    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setLoading(true);
    setError('');
    setWeather(null);

    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(search)}&count=5&language=en&format=json`;
      const geoData = await fetchJson(geoUrl, controller.signal);
      const location = geoData?.results?.[0];

      if (!location || !Number.isFinite(location.latitude) || !Number.isFinite(location.longitude)) {
        throw new Error('Location not found. Check the spelling and try again.');
      }

      const params = new URLSearchParams({
        latitude: String(location.latitude),
        longitude: String(location.longitude),
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,pressure_msl,wind_speed_10m,weather_code',
        timezone: 'auto',
        wind_speed_unit: 'kmh',
      });
      const forecastData = await fetchJson(`https://api.open-meteo.com/v1/forecast?${params}`, controller.signal);
      const current = forecastData?.current;

      if (!current || !Number.isFinite(current.temperature_2m)) {
        throw new Error('Current weather data is not available for this location.');
      }

      setWeather({
        name: [location.name, location.admin1, location.country].filter(Boolean).filter((value, index, array) => array.indexOf(value) === index).join(', '),
        temperature: current.temperature_2m,
        feelsLike: current.apparent_temperature,
        humidity: current.relative_humidity_2m,
        pressure: current.pressure_msl,
        windSpeed: current.wind_speed_10m,
        weatherCode: current.weather_code,
        updatedAt: current.time,
      });
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        requestRef.current = null;
      }
    }
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-slate-950 p-4 font-sans text-slate-100 sm:p-6">
      <section className="w-full max-w-md overflow-hidden rounded-[28px] border border-slate-800/60 bg-slate-950/95 p-6 shadow-[0_30px_90px_rgba(0,0,0,0.45)] sm:p-7">
        <header className="mb-5">
          <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-sky-400">Weather tracker</p>
          <h1 className="mb-1 mt-2 text-4xl leading-tight text-white">Current weather</h1>
          <p className="text-sm leading-7 text-slate-300">Search for a city to see its latest weather conditions.</p>
        </header>

        <form onSubmit={fetchWeather}>
          <label className="mb-4 block">
            <span className="sr-only">City or location</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Enter a city or location"
              maxLength={100}
              autoComplete="off"
              className="w-full rounded-2xl border border-slate-400/20 bg-slate-900/90 px-4 py-3 text-sm text-slate-100 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20"
            />
          </label>
          <button type="submit" disabled={loading} className="w-full rounded-2xl bg-gradient-to-r from-indigo-500 to-cyan-400 px-4 py-3 font-bold text-white transition-transform duration-200 hover:scale-[1.01] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
            {loading ? 'Loading...' : 'Search weather'}
          </button>
        </form>

        {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 p-3 text-sm text-red-300">{error}</p>}

        {weather && (
          <section className="mt-7 rounded-[24px] border border-slate-400/14 bg-slate-900/55 p-5 sm:p-6" aria-live="polite">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="break-words text-[13px] uppercase tracking-[0.12em] text-sky-300">{weather.name}</p>
                <p className="mt-2 text-5xl font-semibold leading-none">{Math.round(weather.temperature)}°C</p>
                <p className="mt-2 text-sm text-slate-300">{weatherCodeMap[weather.weatherCode] ?? 'Unknown conditions'}</p>
              </div>
              <div aria-hidden="true" className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-slate-800/80 text-5xl">
                {weatherEmojiMap[weather.weatherCode] ?? '❔'}
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-slate-400/8 p-4 text-center">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-slate-400">Feels like</dt>
                <dd className="mt-2 text-2xl font-bold">{Number.isFinite(weather.feelsLike) ? `${Math.round(weather.feelsLike)}°C` : 'N/A'}</dd>
              </div>
              <div className="rounded-2xl bg-slate-400/8 p-4 text-center">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-slate-400">Humidity</dt>
                <dd className="mt-2 text-2xl font-bold">{Number.isFinite(weather.humidity) ? `${weather.humidity}%` : 'N/A'}</dd>
              </div>
              <div className="rounded-2xl bg-slate-400/8 p-4 text-center">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-slate-400">Wind</dt>
                <dd className="mt-2 text-2xl font-bold">{Number.isFinite(weather.windSpeed) ? `${Math.round(weather.windSpeed)} km/h` : 'N/A'}</dd>
              </div>
              <div className="rounded-2xl bg-slate-400/8 p-4 text-center">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-slate-400">Pressure</dt>
                <dd className="mt-2 text-2xl font-bold">{Number.isFinite(weather.pressure) ? `${Math.round(weather.pressure)} hPa` : 'N/A'}</dd>
              </div>
            </dl>
            <p className="mt-4 text-center text-xs text-slate-500">Local observation time: {weather.updatedAt}</p>
          </section>
        )}
      </section>
    </main>
  );
}
