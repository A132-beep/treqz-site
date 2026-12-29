// Weather and air for Treqz Today (/today/) and the trek guides. Data: Open-Meteo (weather models, CAMS air quality model): no key, no account.
// What leaves the browser: the coordinates of the city or trek picked, never the visitor's own position.
(function (root) {
  // India's National AQI breakpoints for 24-hour PM2.5 and PM10: [from, to µg/m³, index from, to]. Source: https://ies.gov.in/arthapedia/concept/national-air-quality-index
  const BP = { pm25: [[0, 30, 0, 50], [31, 60, 51, 100], [61, 90, 101, 200], [91, 120, 201, 300], [121, 250, 301, 400]],
               pm10: [[0, 50, 0, 50], [51, 100, 51, 100], [101, 250, 101, 200], [251, 350, 201, 300], [351, 430, 301, 400]] };
  const BANDS = ['Good', 'Satisfactory', 'Moderately polluted', 'Poor', 'Very poor', 'Severe'];
  // Our reading of the bands for runners, the same as in /blog/running-and-air-quality-india/: not an official rule.
  const CALL = ['Good to run', 'Good to run', 'Go easy', 'Better indoors', 'Better indoors', 'Better indoors'];
  const PLAIN = ['Clean', 'Okay', 'Polluted', 'Bad', 'Very bad', 'Severe'];
  const IN = 'The air is bad today. Use a treadmill, or rest.';
  const ADVICE = ['Run as planned.', 'Run as planned.', 'The air is a bit polluted. Go shorter and slower. Skip it with children or older adults, or with a lung or heart problem.', IN, IN, IN];
  // Sub-index for one pollutant: linear inside its band; above the last band the scale only says "over 400".
  function sub(kind, c) {
    c = Math.round(c);
    for (const [lo, hi, ilo, ihi] of BP[kind]) if (c <= hi) return Math.round(ilo + (c - lo) * (ihi - ilo) / (hi - lo));
    return 401;
  }
  // The air index from the two particle sizes: the worse sub-index wins, as in the national method.
  function aqi(pm25, pm10) {
    const n = Math.max(sub('pm25', pm25), sub('pm10', pm10)), k = n > 400 ? 5 : n > 300 ? 4 : n > 200 ? 3 : n > 100 ? 2 : n > 50 ? 1 : 0;
    return { n, k, over: n > 400, band: BANDS[k], plain: PLAIN[k], call: CALL[k], advice: ADVICE[k], lead: sub('pm25', pm25) >= sub('pm10', pm10) ? 'PM2.5' : 'PM10' };
  }
  console.assert(sub('pm25', 45) === 75 && sub('pm25', 30) === 50 && sub('pm10', 100) === 100 && aqi(300, 10).over && aqi(20, 20).band === 'Good', 'aqi self-check');

  // The run call for now. Lightning first (NDMA: put off outdoor activity before a thunderstorm), then heat (40 degrees is IMD's heat wave level in the plains), then the air.
  function verdict(d) {
    if (d.hours.slice(0, 3).some((h) => h.code >= 95)) return { k: 5, call: 'Wait it out', advice: 'A storm may come in the next 3 hours. Wait until 30 minutes after the last thunder.' };
    if (d.air && d.air.k >= 3) return { k: d.air.k, call: d.air.call, advice: d.air.advice };
    if (Math.max(d.now.temp, d.now.feels) >= 40) return { k: 3, call: 'Too hot now', advice: 'It feels like ' + Math.round(d.now.feels) + '\u00b0. Wait for a cooler hour, or run indoors.' };
    return d.air ? { k: d.air.k, call: d.air.call, advice: d.air.advice } : { k: '', call: 'Not sure', advice: 'We have no air data right now. Check the CPCB Sameer app before you run.' };
  }
  const T0 = (temp, code, pm) => verdict({ now: { temp, feels: temp }, hours: [{ code }], air: aqi(pm, pm) }).call;
  console.assert(T0(25, 0, 20) === 'Good to run' && T0(42, 0, 20) === 'Too hot now' && T0(25, 95, 20) === 'Wait it out' && T0(42, 0, 100) === 'Better indoors', 'verdict self-check');

  // The best hour to run: the cleanest one between 5 am and 9 pm that is dry, has no storm and feels under 40 degrees: today if any is left, else tomorrow. null when there is none.
  function best(hours) {
    const ok = hours.filter((h) => { const n = +h.t.slice(11, 13); return n >= 5 && n <= 21 && h.pm25 != null && h.code < 95 && (h.rain ?? 0) < 50 && h.feels < 40; });
    const day = ok.filter((h) => h.t.slice(0, 10) === hours[0].t.slice(0, 10)), l = day.length ? day : ok;
    return l.length ? l.reduce((x, y) => (y.pm25 < x.pm25 ? y : x)) : null;
  }
  const BH = (n, pm25, o) => ({ t: '2026-01-01T' + n + ':00', pm25, code: 0, rain: 0, feels: 20, ...o });
  console.assert(best([BH('03', 1), BH('07', 9), BH('08', 2, { rain: 90 }), BH('17', 5), BH('09', 1, { t: '2026-01-02T09:00' })]).pm25 === 5 && best([BH('23', 1), BH('07', 6, { t: '2026-01-02T07:00' })]).pm25 === 6 && best([BH('12', 5, { feels: 41 })]) === null, 'best hour self-check');

  // WMO weather codes, in plain words
  const SKY = (c) => c === 0 ? 'Clear' : c <= 2 ? 'Partly cloudy' : c === 3 ? 'Cloudy' : c <= 48 ? 'Fog' : c <= 57 ? 'Drizzle' : c <= 67 ? 'Rain' : c <= 77 ? 'Snow' : c <= 82 ? 'Showers' : c <= 86 ? 'Snow showers' : 'Thunderstorm';
  const get = async (u) => { let r = await fetch(u); if (r.status >= 500) { await new Promise((ok) => setTimeout(ok, 1000)); r = await fetch(u); }   // the free service sometimes answers 503 for a moment
    if (!r.ok) throw new Error('weather ' + r.status); return r.json(); };
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;

  // One city: now, the next 24 hours, and the air index from the last 24 hours of PM2.5 and PM10.
  async function city(lat, lon) {
    const q = `latitude=${lat}&longitude=${lon}&timezone=auto`;
    const [w, a] = await Promise.all([
      get(`https://api.open-meteo.com/v1/forecast?${q}&current=temperature_2m,apparent_temperature,wind_speed_10m,weather_code&hourly=temperature_2m,apparent_temperature,precipitation_probability,weather_code&forecast_days=2`),
      get(`https://air-quality-api.open-meteo.com/v1/air-quality?${q}&hourly=pm2_5,pm10&past_days=1&forecast_days=2`)]);
    const hr = w.current.time.slice(0, 13), wi = w.hourly.time.findIndex((t) => t.startsWith(hr)), ai = a.hourly.time.findIndex((t) => t.startsWith(hr));
    const last = (k) => a.hourly[k].slice(Math.max(0, ai - 23), ai + 1).filter((v) => v != null);
    const p25 = last('pm2_5'), p10 = last('pm10');
    const hours = [];
    for (let i = 0; i < 24 && wi + i < w.hourly.time.length; i++) hours.push({ t: w.hourly.time[wi + i], temp: w.hourly.temperature_2m[wi + i],
      feels: w.hourly.apparent_temperature[wi + i], rain: w.hourly.precipitation_probability[wi + i], code: w.hourly.weather_code[wi + i], pm25: a.hourly.pm2_5[ai + i] });
    return { now: { temp: w.current.temperature_2m, feels: w.current.apparent_temperature, wind: w.current.wind_speed_10m, sky: SKY(w.current.weather_code), time: w.current.time },
      air: p25.length >= 16 && p10.length >= 16 ? Object.assign(aqi(mean(p25), mean(p10)), { pm25: Math.round(mean(p25)), pm10: Math.round(mean(p10)) }) : null,   // the national method wants 16 hours of readings
      hours };
  }

  // One trek: seven days at its highest point. Temperature and wind are the model's own air at that height, read between pressure levels:
  // correcting the valley's temperature for height instead gave nights 15 degrees too cold on winter peaks, because cold air pools in valleys.
  const LEVELS = [1000, 925, 850, 700, 600, 500, 400];   // hPa: about 100 m to 7,200 m, above every trek here
  function at(alt, z, v) {   // z and v: height and value per level, lowest first
    for (let i = 0; i < z.length - 1; i++) if (alt >= z[i] && alt <= z[i + 1]) return v[i] + (v[i + 1] - v[i]) * (alt - z[i]) / (z[i + 1] - z[i]);
    return null;
  }
  console.assert(at(1500, [0, 1000, 2000], [20, 10, 0]) === 5 && at(9000, [0, 1], [1, 2]) === null, 'height self-check');
  async function trek(lat, lon, alt) {
    const vars = LEVELS.flatMap((p) => ['temperature', 'wind_speed', 'geopotential_height'].map((k) => `${k}_${p}hPa`));
    const { daily: d, hourly: h } = await get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=auto&forecast_days=7`
      + '&daily=weather_code,precipitation_sum,snowfall_sum&hourly=' + vars.join());
    const top = (k) => h.time.map((_, i) => at(+alt, LEVELS.map((p) => h[`geopotential_height_${p}hPa`][i]), LEVELS.map((p) => h[`${k}_${p}hPa`][i])));
    const T = top('temperature'), W = top('wind_speed');
    return d.time.map((t, i) => { const day = (a) => a.filter((v, n) => v != null && h.time[n].startsWith(t));
      return { t, sky: SKY(d.weather_code[i]), max: Math.max(...day(T)), min: Math.min(...day(T)), wind: Math.max(...day(W)), rain: d.precipitation_sum[i], snow: d.snowfall_sum[i] }; });
  }

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const deg = (v) => Math.round(v) + '°';
  // Fill a <div data-wx data-lat data-lon data-alt> with the week at the top of a trek.
  async function week(box) {
    box.textContent = 'Loading the forecast…';
    try {
      const days = await trek(box.dataset.lat, box.dataset.lon, box.dataset.alt), row = el('div', 'wxw');
      days.forEach((d) => { const c = el('div', 'wxd' + (d.snow > 0 ? ' sn' : ''));
        c.append(el('b', '', new Date(d.t + 'T12:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })), el('span', 'sk', d.sky), el('span', 'tp', deg(d.max) + ' / ' + deg(d.min)),
          el('small', '', d.snow > 0 ? d.snow.toFixed(1) + ' cm snow' : d.rain >= 0.1 ? d.rain.toFixed(1) + (d.max <= 0 ? ' mm, likely snow' : ' mm rain') : 'Dry'), el('small', '', 'Wind to ' + Math.round(d.wind) + ' km/h'));
        row.append(c); });
      box.textContent = ''; box.append(row);
    } catch { box.textContent = 'The forecast did not load. Check your connection and reload.'; }
  }
  root.TQW = { aqi, sub, verdict, best, city, trek, week, el, deg };
  if (root.document) document.querySelectorAll('[data-wx]').forEach(week);
})(typeof window === 'undefined' ? globalThis : window);
