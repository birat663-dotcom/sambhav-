import React, { useEffect, useState } from 'react';
import { CloudRain, CloudSun, RefreshCw, Wind } from 'lucide-react';
import { Lang, NEPAL_DISTRICTS } from '../data/farmData';
import { WeatherResponse } from '../utils/types';
import { describeWeatherCode } from '../utils/helpers';
import { PageHeader } from '../components/SharedUI';

interface MarketWeatherPageProps {
  lang: Lang;
  isSpeaking: boolean;
  onReadAloud: (text: string) => void;
  defaultDistrictId?: string;
}

export const MarketWeatherPage: React.FC<MarketWeatherPageProps> = ({
  lang,
  isSpeaking,
  onReadAloud,
  defaultDistrictId = 'kathmandu',
}) => {
  const [districtId, setDistrictId] = useState(defaultDistrictId);
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchWeather = async (dist: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/weather?district=${encodeURIComponent(dist)}`);
      const data = (await res.json()) as WeatherResponse;
      setWeather(data);
    } catch {
      setWeather({
        available: false,
        districtId: dist,
        districtName: dist,
        fetchedAt: new Date().toISOString(),
        source: 'Open-Meteo',
        errorMessage: {
          ne: 'मौसम सेवा अहिले उपलब्ध छैन। कृपया इन्टरनेट जाँच गर्नुहोस्।',
          en: 'Weather service is currently unavailable. Please check your internet connection.',
        },
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(districtId);
  }, [districtId]);

  const readText =
    weather?.available && weather.current && weather.advice
      ? lang === 'ne'
        ? `${weather.districtName} को मौसम: तापक्रम ${weather.current.temperature} डिग्री, हावा ${weather.current.windSpeed} किलोमिटर प्रति घण्टा। सल्लाह: ${weather.advice.ne}`
        : `Weather for ${weather.districtName}: ${weather.current.temperature} degrees, wind ${weather.current.windSpeed} km/h. Advice: ${weather.advice.en}`
      : lang === 'ne'
      ? 'मौसम सेवा अहिले उपलब्ध छैन। कृपया इन्टरनेट जाँच गर्नुहोस् वा आकाश र हावा हेरेर मात्र विषादी छर्नुहोस्।'
      : 'Weather service is currently unavailable. Check sky and wind before spraying.';

  return (
    <div className="space-y-6">
      <PageHeader
        title={lang === 'ne' ? 'मौसम र विषादी सल्लाह' : 'Weather & Spray Advice'}
        subtitle={
          lang === 'ne'
            ? 'आज विषादी छर्न र सिँचाइ गर्न ठीक छ कि छैन थाहा पाउनुहोस्'
            : 'Live forecast to help decide spraying and watering times'
        }
        lang={lang}
        isSpeaking={isSpeaking}
        onReadAloud={() => onReadAloud(readText)}
      />

      <section className="leaf-corner border border-[#E1DBC9] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#261E16]">
            <CloudSun className="h-5 w-5 text-[#236B38]" />
            <span>{lang === 'ne' ? 'लाइभ मौसम अवस्था' : 'Live Weather'}</span>
          </h2>
          <div className="flex items-center gap-2">
            <select
              aria-label={lang === 'ne' ? 'जिल्ला छान्नुहोस्' : 'Choose district'}
              value={districtId}
              onChange={(e) => setDistrictId(e.target.value)}
              className="min-h-[44px] rounded-xl border border-[#E1DBC9] bg-[#F7F5EE] px-3 text-sm font-semibold"
            >
              {NEPAL_DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name[lang]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => fetchWeather(districtId)}
              aria-label={lang === 'ne' ? 'ताजा गर्नुहोस्' : 'Refresh'}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E1DBC9] bg-[#EDF3EA] text-[#1B542C]"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {loading && (
          <p className="py-4 text-sm text-[#5A4D40]">
            {lang === 'ne' ? 'लाइभ मौसम तानिँदैछ...' : 'Loading live weather...'}
          </p>
        )}

        {!loading && weather && !weather.available && (
          <div className="rounded-xl border border-[#D97706]/40 bg-[#FFFBEB] p-4 text-sm text-[#78350F]">
            <p className="font-bold">
              {lang === 'ne' ? 'मौसम सेवा उपलब्ध छैन' : 'Weather Service Unavailable'}
            </p>
            <p className="mt-1">{weather.errorMessage?.[lang]}</p>
          </div>
        )}

        {!loading && weather && weather.available && weather.current && weather.advice && (
          <div className="space-y-4">
            <div
              className={`rounded-2xl p-4 ${
                weather.advice.canSpray
                  ? 'bg-[#EDF3EA] text-[#1B542C]'
                  : 'bg-[#FEF2F2] text-[#991B1B]'
              }`}
            >
              <p className="text-base font-bold sm:text-lg">{weather.advice[lang]}</p>
              <p className="mt-1 text-sm text-[#261E16]">
                {lang === 'ne' ? weather.advice.irrigationNe : weather.advice.irrigationEn}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 tabular-nums">
              <div className="rounded-xl bg-[#F7F5EE] p-3.5">
                <p className="text-xs text-[#5A4D40]">{lang === 'ne' ? 'तापक्रम' : 'Temperature'}</p>
                <p className="text-2xl font-bold text-[#261E16]">{weather.current.temperature}°C</p>
                <p className="text-xs text-[#5A4D40]">
                  {describeWeatherCode(weather.current.weatherCode, lang)}
                </p>
              </div>
              <div className="rounded-xl bg-[#F7F5EE] p-3.5">
                <p className="text-xs text-[#5A4D40]">{lang === 'ne' ? 'आर्द्रता' : 'Humidity'}</p>
                <p className="text-2xl font-bold text-[#261E16]">{weather.current.humidity}%</p>
              </div>
              <div className="rounded-xl bg-[#F7F5EE] p-3.5">
                <p className="flex items-center gap-1 text-xs text-[#5A4D40]">
                  <Wind className="h-3.5 w-3.5" />
                  <span>{lang === 'ne' ? 'हावा' : 'Wind'}</span>
                </p>
                <p className="text-2xl font-bold text-[#261E16]">{weather.current.windSpeed} km/h</p>
              </div>
              <div className="rounded-xl bg-[#F7F5EE] p-3.5">
                <p className="flex items-center gap-1 text-xs text-[#5A4D40]">
                  <CloudRain className="h-3.5 w-3.5" />
                  <span>{lang === 'ne' ? 'वर्षा' : 'Rain'}</span>
                </p>
                <p className="text-2xl font-bold text-[#261E16]">{weather.current.precipitation} mm</p>
              </div>
            </div>

            {weather.daily && (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5 tabular-nums">
                {weather.daily.map((d) => (
                  <div key={d.date} className="rounded-xl border border-[#EDE8DA] p-3 text-center">
                    <p className="text-xs font-semibold text-[#5A4D40]">{d.date.slice(5)}</p>
                    <p className="mt-1 text-sm font-bold text-[#261E16]">
                      {d.tempMax}° / {d.tempMin}°
                    </p>
                    <p className="mt-0.5 text-xs text-[#1B542C]">
                      {lang === 'ne' ? `वर्षा ${d.rainProb}%` : `Rain ${d.rainProb}%`}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <p className="text-xs text-[#5A4D40] tabular-nums">
              {weather.source} · {weather.fetchedAt.slice(0, 16).replace('T', ' ')}
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
