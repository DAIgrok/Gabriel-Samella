import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

export type WeatherState = 'clear' | 'rain' | 'storm' | 'snow';
export type WeatherOverride = 'auto' | WeatherState;

interface CachedWeather {
  state: WeatherState;
  temperatureC: number | null;
  weatherCode: number | null;
  isDay: boolean;
  fetchedAt: number;
}

interface WeatherContextValue {
  /** Active weather rendered by the app (real Parelheiros or manual preview override). */
  weather: WeatherState;
  /** Raw real-time weather fetched for Parelheiros, Zona Sul (SP). */
  liveWeather: WeatherState;
  /** Whether the active weather comes from automatic Parelheiros data or creator preview override. */
  source: 'auto' | 'manual';
  /** Creator preview override (`auto` uses real Parelheiros weather). */
  override: WeatherOverride;
  setOverride: (next: WeatherOverride) => void;
  /** Current temperature in °C when available. */
  temperatureC: number | null;
  /** Whether Open-Meteo reports daytime in Parelheiros. */
  isDay: boolean;
  /** True while document.visibilityState === 'hidden' so CSS animations can pause cleanly. */
  isTabHidden: boolean;
  /** True when user prefers reduced motion. */
  prefersReducedMotion: boolean;
  /** Trigger a manual refresh of Parelheiros weather. */
  refreshWeather: () => void;
}

// Parelheiros, Zona Sul — São Paulo, SP
const PARELHEIROS_LAT = -23.8286;
const PARELHEIROS_LON = -46.7246;
const OPEN_METEO_URL =
  `https://api.open-meteo.com/v1/forecast?latitude=${PARELHEIROS_LAT}&longitude=${PARELHEIROS_LON}` +
  `&current=weather_code,temperature_2m,precipitation,is_day&timezone=America%2FSao_Paulo`;

const CACHE_KEY = 'nm_weather_cache_v1';
const OVERRIDE_KEY = 'nm_weather_override_v1';
const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes

export function mapWmoCodeToWeather(code: number | null | undefined, precipitation?: number | null): WeatherState {
  if (typeof code !== 'number' || !Number.isFinite(code)) {
    return typeof precipitation === 'number' && precipitation >= 0.3 ? 'rain' : 'clear';
  }
  // Thunderstorms (slight, moderate, with hail)
  if (code === 95 || code === 96 || code === 99) return 'storm';
  // Snow / ice pellets / snow grains / snow showers
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  // Drizzle, rain, freezing rain, rain showers
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  // If code is cloudy/clear but active precipitation sensor reports rain
  if (typeof precipitation === 'number' && precipitation >= 0.4) return 'rain';
  return 'clear';
}

function readCachedWeather(): CachedWeather | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedWeather>;
    if (
      parsed &&
      (parsed.state === 'clear' ||
        parsed.state === 'rain' ||
        parsed.state === 'storm' ||
        parsed.state === 'snow') &&
      typeof parsed.fetchedAt === 'number' &&
      Number.isFinite(parsed.fetchedAt) &&
      parsed.fetchedAt <= Date.now() + 60_000
    ) {
      return {
        state: parsed.state,
        temperatureC: typeof parsed.temperatureC === 'number' ? parsed.temperatureC : null,
        weatherCode: typeof parsed.weatherCode === 'number' ? parsed.weatherCode : null,
        isDay: typeof parsed.isDay === 'boolean' ? parsed.isDay : true,
        fetchedAt: parsed.fetchedAt,
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeCachedWeather(entry: CachedWeather): void {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(entry));
  } catch {
    // ignore quota errors
  }
}

function readOverride(): WeatherOverride {
  try {
    const val = window.localStorage.getItem(OVERRIDE_KEY);
    if (val === 'clear' || val === 'rain' || val === 'storm' || val === 'snow' || val === 'auto') {
      return val;
    }
  } catch {
    // ignore storage errors
  }
  return 'auto';
}

const WeatherContext = createContext<WeatherContextValue | null>(null);

export const WeatherProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialCache = useMemo(() => (typeof window !== 'undefined' ? readCachedWeather() : null), []);

  const [liveWeather, setLiveWeather] = useState<WeatherState>(initialCache?.state ?? 'clear');
  const [temperatureC, setTemperatureC] = useState<number | null>(initialCache?.temperatureC ?? null);
  const [isDay, setIsDay] = useState<boolean>(initialCache?.isDay ?? true);
  const [override, setOverrideState] = useState<WeatherOverride>(() =>
    typeof window !== 'undefined' ? readOverride() : 'auto'
  );
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const lastFetchedRef = useRef<number>(initialCache?.fetchedAt ?? 0);
  const abortRef = useRef<AbortController | null>(null);

  const fetchParelheirosWeather = useCallback(async (force = false) => {
    const now = Date.now();
    if (!force && lastFetchedRef.current > 0 && now - lastFetchedRef.current < CACHE_TTL_MS) {
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const timeoutHandle = window.setTimeout(() => controller.abort(), 8_000);

    try {
      const res = await fetch(OPEN_METEO_URL, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) return;

      const data = (await res.json()) as {
        current?: {
          weather_code?: number;
          temperature_2m?: number;
          precipitation?: number;
          is_day?: number;
        };
      };

      const current = data?.current;
      // Do not replace a valid cached state with a malformed or incomplete response.
      if (
        !current ||
        typeof current.weather_code !== 'number' ||
        !Number.isFinite(current.weather_code) ||
        (current.is_day !== 0 && current.is_day !== 1)
      ) {
        return;
      }

      const nextState = mapWmoCodeToWeather(current.weather_code, current.precipitation);
      const nextTemp =
        typeof current.temperature_2m === 'number' && Number.isFinite(current.temperature_2m)
          ? Math.round(current.temperature_2m)
          : null;
      const nextIsDay = current.is_day === 1;
      const fetchedAt = Date.now();

      const entry: CachedWeather = {
        state: nextState,
        temperatureC: nextTemp,
        weatherCode: current.weather_code,
        isDay: nextIsDay,
        fetchedAt,
      };
      lastFetchedRef.current = fetchedAt;
      setLiveWeather(nextState);
      setTemperatureC(nextTemp);
      setIsDay(nextIsDay);
      writeCachedWeather(entry);
    } catch {
      // Keep the last known weather when the API is offline, slow, or malformed.
    } finally {
      window.clearTimeout(timeoutHandle);
      if (abortRef.current === controller) abortRef.current = null;
    }
  }, []);

  const setOverride = useCallback((next: WeatherOverride) => {
    setOverrideState(next);
    try {
      if (next === 'auto') {
        window.localStorage.removeItem(OVERRIDE_KEY);
      } else {
        window.localStorage.setItem(OVERRIDE_KEY, next);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const refreshWeather = useCallback(() => {
    void fetchParelheirosWeather(true);
  }, [fetchParelheirosWeather]);

  // Initial fetch & periodic refresh every 20 minutes while visible
  useEffect(() => {
    void fetchParelheirosWeather(false);

    const interval = window.setInterval(() => {
      if (document.visibilityState !== 'hidden') {
        void fetchParelheirosWeather(false);
      }
    }, CACHE_TTL_MS);

    return () => {
      window.clearInterval(interval);
      abortRef.current?.abort();
    };
  }, [fetchParelheirosWeather]);

  // Pause state on document visibility change & re-check weather when returning
  useEffect(() => {
    const onVisibility = () => {
      const hidden = document.visibilityState === 'hidden';
      setIsTabHidden(hidden);
      if (!hidden) {
        void fetchParelheirosWeather(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [fetchParelheirosWeather]);

  // Watch prefers-reduced-motion live
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    setPrefersReducedMotion(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  const weather: WeatherState = override === 'auto' ? liveWeather : override;
  const source: 'auto' | 'manual' = override === 'auto' ? 'auto' : 'manual';

  // Mirror state on <html> so CSS selectors react cleanly app-wide
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-weather', weather);
    root.setAttribute('data-weather-day', isDay ? 'true' : 'false');
    root.setAttribute('data-weather-paused', isTabHidden ? 'true' : 'false');
    return () => {
      root.removeAttribute('data-weather');
      root.removeAttribute('data-weather-day');
      root.removeAttribute('data-weather-paused');
    };
  }, [weather, isDay, isTabHidden]);

  const value = useMemo<WeatherContextValue>(
    () => ({
      weather,
      liveWeather,
      source,
      override,
      setOverride,
      temperatureC,
      isDay,
      isTabHidden,
      prefersReducedMotion,
      refreshWeather,
    }),
    [
      weather,
      liveWeather,
      source,
      override,
      setOverride,
      temperatureC,
      isDay,
      isTabHidden,
      prefersReducedMotion,
      refreshWeather,
    ]
  );

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
};

export function useWeather(): WeatherContextValue {
  const ctx = useContext(WeatherContext);
  if (!ctx) {
    return {
      weather: 'clear',
      liveWeather: 'clear',
      source: 'auto',
      override: 'auto',
      setOverride: () => {},
      temperatureC: null,
      isDay: true,
      isTabHidden: false,
      prefersReducedMotion: false,
      refreshWeather: () => {},
    };
  }
  return ctx;
}
