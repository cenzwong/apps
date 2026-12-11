import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { convertSpeed, degreesToCardinal, formatDistance, formatDuration, getGpsAccuracyStatus, haversineDistance, readSettings, smoothSpeed, smoothingWindow, type GpsSettings, type SpeedUnit } from './domain/telemetry';
import './styles.css';

type LocationFix = { latitude: number; longitude: number; accuracy: number | null; altitude: number | null; altitudeAccuracy: number | null; heading: number | null };
type Sample = { timestamp: number; speedMs: number };
type Trip = { active: boolean; elapsedSeconds: number; distanceMeters: number; maxSpeedMs: number; averageSpeedMs: number };
type MotionState = { x: number; y: number; z: number; lateralG: number; longitudinalG: number; verticalG: number };
type GpsError = { code: number; message?: string };
const emptyLocation: LocationFix = { latitude: 0, longitude: 0, accuracy: null, altitude: null, altitudeAccuracy: null, heading: null };
const emptyTrip: Trip = { active: false, elapsedSeconds: 0, distanceMeters: 0, maxSpeedMs: 0, averageSpeedMs: 0 };
const emptyMotion: MotionState = { x: 0, y: 0, z: 0, lateralG: 0, longitudinalG: 0, verticalG: 0 };
const historyWindow = 60_000;

export default function GpsSpeedometer() {
  const [settings, setSettings] = useState<GpsSettings>(readSettings);
  const [screen, setScreen] = useState<'start' | 'dashboard'>('start');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [gpsStatus, setGpsStatus] = useState('Waiting');
  const [gpsPermission, setGpsPermission] = useState('unknown');
  const [motionPermission, setMotionPermission] = useState('unknown');
  const [location, setLocation] = useState<LocationFix>(emptyLocation);
  const [speedMs, setSpeedMs] = useState(0);
  const [speedSource, setSpeedSource] = useState('none');
  const [motion, setMotion] = useState<MotionState>(emptyMotion);
  const [trip, setTrip] = useState<Trip>(emptyTrip);
  const [history, setHistory] = useState<Sample[]>([]);
  const [demo, setDemo] = useState(false);
  const watchId = useRef<number | null>(null);
  const previousFix = useRef<{ lat: number; lon: number; timestamp: number } | null>(null);
  const speedSamples = useRef<number[]>([]);
  const demoClock = useRef(0);
  const demoPosition = useRef({ latitude: 37.7749, longitude: -122.4194 });
  const rawMotion = useRef({ x: 0, y: 0, z: 0 });
  const calibration = useRef({ x: 0, y: 0, z: 0 });
  const wakeLock = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    try { localStorage.setItem('gps_speedometer_settings_v1', JSON.stringify(settings)); } catch { /* Storage may be disabled by the browser. */ }
  }, [settings]);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      const root = new URL('./', window.location.href);
      navigator.serviceWorker.register(new URL('service-worker.js', root), { scope: root.pathname }).catch(error => console.warn('Speedometer offline support could not be registered.', error));
    }
    if (new URLSearchParams(window.location.search).get('demo') === 'true') { setDemo(true); setGpsStatus('Demo Mode'); setGpsPermission('granted'); setMotionPermission('granted'); setScreen('dashboard'); }
    return () => { if (watchId.current !== null) navigator.geolocation?.clearWatch(watchId.current); void wakeLock.current?.release(); };
  }, []);

  useEffect(() => {
    if (!trip.active) return;
    const timer = window.setInterval(() => setTrip(current => ({ ...current, elapsedSeconds: current.elapsedSeconds + 1, averageSpeedMs: (current.elapsedSeconds + 1) > 0 ? current.distanceMeters / (current.elapsedSeconds + 1) : 0 })), 1000);
    return () => window.clearInterval(timer);
  }, [trip.active]);

  useEffect(() => {
    if (screen !== 'dashboard' || !settings.motionEnabled || demo) return;
    const handleMotion = (event: DeviceMotionEvent) => {
      const acceleration = event.acceleration ?? event.accelerationIncludingGravity;
      if (!acceleration) return;
      const x = (acceleration.x ?? 0) - calibration.current.x;
      const y = (acceleration.y ?? 0) - calibration.current.y;
      const z = (acceleration.z ?? 0) - calibration.current.z;
      rawMotion.current = { x: acceleration.x ?? 0, y: acceleration.y ?? 0, z: acceleration.z ?? 0 };
      setMotion({ x, y, z, lateralG: x / 9.80665, longitudinalG: y / 9.80665, verticalG: z / 9.80665 });
      setMotionPermission('granted');
    };
    window.addEventListener('devicemotion', handleMotion, true);
    return () => window.removeEventListener('devicemotion', handleMotion, true);
  }, [screen, settings.motionEnabled, demo]);

  function saveSettings(patch: Partial<GpsSettings>) { setSettings(current => ({ ...current, ...patch })); }

  async function requestWakeLock() {
    if (!settings.keepScreenAwake || !('wakeLock' in navigator)) return;
    try { wakeLock.current = await navigator.wakeLock.request('screen'); } catch { /* Wake lock is optional and may be denied. */ }
  }

  const recordFix = useCallback((fix: LocationFix, rawMs: number, movedMeters: number, source: string) => {
    const status = fix.accuracy !== null && fix.accuracy <= 10 ? 'Good' : fix.accuracy !== null && fix.accuracy <= 25 ? 'Fair' : 'Poor';
    const safeSpeed = fix.accuracy !== null && fix.accuracy > 25 && rawMs < 1 ? 0 : Math.max(0, rawMs);
    speedSamples.current = smoothSpeed(speedSamples.current, smoothingWindow(settings.smoothingLevel));
    speedSamples.current.push(safeSpeed);
    const mean = speedSamples.current.reduce((sum, value) => sum + value, 0) / speedSamples.current.length;
    const smoothed = mean < .3 ? 0 : mean;
    setLocation(fix); setGpsStatus(demo ? 'Demo Mode' : status); setGpsPermission('granted'); setSpeedMs(smoothed); setSpeedSource(source);
    const timestamp = Date.now();
    setHistory(current => [...current.filter(sample => sample.timestamp >= timestamp - historyWindow), { timestamp, speedMs: smoothed }]);
    setTrip(current => current.active ? { ...current, distanceMeters: fix.accuracy !== null && fix.accuracy <= 30 && movedMeters > .5 && safeSpeed > .5 ? current.distanceMeters + movedMeters : current.distanceMeters, maxSpeedMs: Math.max(current.maxSpeedMs, smoothed) } : current);
  }, [demo, settings.smoothingLevel]);

  function handleGpsError(error: GpsError) {
    if (error.code === 1) { setGpsStatus('Permission Denied'); setGpsPermission('denied'); }
    else if (error.code === 2 || error.code === -1) setGpsStatus('Unavailable');
    else if (error.code === 3) setGpsStatus('Timeout');
    else setGpsStatus(error.message ?? 'Unavailable');
  }

  async function enableMotion() {
    const motionEvent = DeviceMotionEvent as typeof DeviceMotionEvent & { requestPermission?: () => Promise<'granted' | 'denied'> };
    if (typeof motionEvent.requestPermission === 'function') {
      try { const result = await motionEvent.requestPermission(); setMotionPermission(result); }
      catch { setMotionPermission('denied'); }
    } else if ('DeviceMotionEvent' in window) setMotionPermission('granted');
    else setMotionPermission('unsupported');
  }

  async function startDashboard() {
    setDemo(false); setScreen('dashboard'); setGpsStatus('Waiting'); void requestWakeLock();
    if (!('geolocation' in navigator)) { setGpsPermission('unsupported'); setGpsStatus('Unavailable'); }
    else watchId.current = navigator.geolocation.watchPosition(position => {
      const { latitude, longitude, accuracy, altitude, altitudeAccuracy, heading, speed } = position.coords;
      const timestamp = position.timestamp || Date.now();
      let moved = 0; let calculated: number | null = null;
      if (previousFix.current) { const seconds = (timestamp - previousFix.current.timestamp) / 1000; if (seconds > 0) { moved = haversineDistance(previousFix.current.lat, previousFix.current.lon, latitude, longitude); calculated = moved / seconds; } }
      previousFix.current = { lat: latitude, lon: longitude, timestamp };
      const rawSpeed = speed !== null && Number.isFinite(speed) && speed >= 0 ? speed : calculated ?? 0;
      recordFix({ latitude, longitude, accuracy, altitude, altitudeAccuracy, heading }, rawSpeed, moved, speed !== null ? 'native' : calculated !== null ? 'calculated' : 'none');
    }, handleGpsError, { enableHighAccuracy: true, maximumAge: 0, timeout: 10_000 });
    if (settings.motionEnabled) await enableMotion();
  }

  function startDemoMode() {
    if (watchId.current !== null) { navigator.geolocation?.clearWatch(watchId.current); watchId.current = null; }
    previousFix.current = null; setScreen('dashboard'); setDemo(true); setGpsStatus('Demo Mode'); setGpsPermission('granted'); setMotionPermission('granted'); void requestWakeLock();
  }

  useEffect(() => {
    if (!demo) return;
    const timer = window.setInterval(() => {
      demoClock.current += .5;
      const time = demoClock.current;
      const speed = Math.max(0, (45 + 35 * Math.sin(time * .1) + 10 * Math.cos(time * .25)) / 3.6);
      const heading = (120 + Math.sin(time * .05) * 60 + 360) % 360;
      const position = demoPosition.current;
      position.latitude += (speed * .5 * Math.cos(heading * Math.PI / 180)) / 111111;
      position.longitude += (speed * .5 * Math.sin(heading * Math.PI / 180)) / (111111 * Math.cos(position.latitude * Math.PI / 180));
      recordFix({ latitude: position.latitude, longitude: position.longitude, accuracy: 4 + Math.sin(time) * 2, altitude: 150 + Math.sin(time * .02) * 20, altitudeAccuracy: 3, heading }, speed, speed * .5, 'demo');
      const lateralG = Math.sin(time * .2) * .45; const longitudinalG = Math.cos(time * .1) * .35;
      setMotion({ x: lateralG * 9.80665, y: longitudinalG * 9.80665, z: 9.80665, lateralG, longitudinalG, verticalG: 1 });
    }, 500);
    return () => window.clearInterval(timer);
  }, [demo, recordFix]);

  function toggleTrip() { setTrip(current => current.active ? { ...current, active: false } : { ...emptyTrip, active: true }); }
  function resetTrip() { setTrip(emptyTrip); }
  function calibrateMotion() { calibration.current = { ...rawMotion.current }; setMotion(emptyMotion); }
  function toggleUnit() { saveSettings({ unit: settings.unit === 'kmh' ? 'mph' : 'kmh' }); }
  function endDashboard() {
    if (watchId.current !== null) { navigator.geolocation?.clearWatch(watchId.current); watchId.current = null; }
    setDemo(false); setScreen('start'); setGpsStatus('Waiting'); previousFix.current = null;
    void wakeLock.current?.release(); wakeLock.current = null;
  }

  const speed = convertSpeed(speedMs, settings.unit);
  const speedLabel = settings.unit === 'mph' ? 'mph' : 'km/h';
  const maxSpeed = convertSpeed(trip.maxSpeedMs, settings.unit);
  const avgSpeed = convertSpeed(trip.averageSpeedMs, settings.unit);
  const accuracyLabel = getGpsAccuracyStatus(location.accuracy);
  const gaugeFraction = Math.min(speed / settings.maxGaugeSpeed, 1);
  const ticks = Array.from({ length: 6 }, (_, index) => ({ value: Math.round(index / 5 * settings.maxGaugeSpeed), angle: -210 + index / 5 * 240 }));

  return <div className="gps-app">
    <header className="gps-toolbar"><div className="gps-status" data-status={gpsStatus.toLowerCase().replaceAll(' ', '-')}><i aria-hidden="true" /><span>GPS · {gpsStatus}</span></div><div className="gps-toolbar-actions"><Button variant="outline" size="small" aria-label="Toggle Speed Units" onClick={toggleUnit}>{speedLabel.toUpperCase()}</Button><Button variant="outline" size="icon" aria-label="Settings" onClick={() => setSettingsOpen(true)}>⚙</Button></div></header>
    {screen === 'start' ? <main className="gps-start"><Card><span className="gps-hero-icon" aria-hidden="true">◉</span><span className="gps-eyebrow">ON DEVICE · NO ACCOUNT REQUIRED</span><h2>GPS Speedometer</h2><p>Real-time driving telemetry powered by your phone’s location and motion sensors. Location and sensor data stay on your device.</p><Button onClick={() => void startDashboard()}>Start Dashboard</Button><Button variant="outline" onClick={startDemoMode}>Demo / Simulation Mode</Button></Card></main> : <main className="gps-dashboard">
      <Card className="gps-speed-card"><Gauge speed={speed} unit={speedLabel} max={settings.maxGaugeSpeed} fraction={gaugeFraction} ticks={ticks} /><div className="gps-speed-reading"><strong>{speed.toFixed(0)}</strong><span>{speedLabel}</span><span className="gps-source">{speedSource === 'native' ? 'GPS speed' : speedSource === 'calculated' ? 'Calculated speed' : speedSource === 'demo' ? 'Simulation' : 'Waiting for sensor'}</span></div></Card>
      <div className="gps-telemetry-grid"><Telemetry label="Heading" value={location.heading === null ? '—' : `${Math.round(location.heading)}°`} sub={degreesToCardinal(location.heading)} /><Telemetry label="Altitude" value={location.altitude === null ? '—' : `${location.altitude.toFixed(0)} m`} sub="MSL" /><Telemetry label="Accuracy" value={location.accuracy === null ? '—' : `${Math.round(location.accuracy)} m`} sub={accuracyLabel} /><Telemetry label="Accel / Brake" value={`${motion.longitudinalG >= 0 ? '+' : ''}${motion.longitudinalG.toFixed(2)} g`} sub="Longitudinal" /><Telemetry label="Lateral G" value={`${motion.lateralG >= 0 ? '+' : ''}${motion.lateralG.toFixed(2)} g`} sub="Cornering" /><div className="gps-telemetry-card"><span>Calibration</span><Button variant="outline" onClick={calibrateMotion}>Calibrate</Button></div></div>
      <div className="gps-viz-grid"><Card><h3>G-Force Plot</h3><GForcePlot lateral={motion.lateralG} longitudinal={motion.longitudinalG} /></Card><Card><h3>60s Speed</h3><SpeedHistory samples={history} unit={settings.unit} max={settings.maxGaugeSpeed} /></Card></div>
      <div className="gps-telemetry-grid gps-trip-grid"><Telemetry label="Max Speed" value={`${maxSpeed.toFixed(0)} ${speedLabel}`} /><Telemetry label="Avg Speed" value={`${avgSpeed.toFixed(0)} ${speedLabel}`} /><Telemetry label="Distance" value={formatDistance(trip.distanceMeters, settings.unit)} /><Telemetry label="Elapsed Time" value={formatDuration(trip.elapsedSeconds)} /><div className="gps-telemetry-card"><span>Trip actions</span><Button variant="outline" onClick={resetTrip}>Reset</Button></div></div>
      <div className="gps-trip-action"><Button variant={trip.active ? 'destructive' : 'default'} onClick={toggleTrip}>{trip.active ? 'Stop Trip' : 'Start Trip'}</Button><Button variant="outline" onClick={endDashboard}>End Dashboard</Button></div>
      <p className="gps-permissions">Location: {gpsPermission} · Motion: {motionPermission}{demo ? ' · Simulation data is generated locally.' : ''}</p>
    </main>}
    <SettingsDialog open={settingsOpen} settings={settings} onChange={saveSettings} onClose={() => setSettingsOpen(false)} />
  </div>;
}

function Gauge({ speed, unit, max, fraction, ticks }: { speed: number; unit: string; max: number; fraction: number; ticks: { value: number; angle: number }[] }) {
  return <svg className="gps-gauge" viewBox="0 0 200 200" role="img" aria-label={`Speed ${speed.toFixed(0)} ${unit}, gauge maximum ${max}`}><defs><linearGradient id="gps-gauge-gradient"><stop stopColor="var(--chart-1)" /><stop offset="1" stopColor="var(--primary)" /></linearGradient></defs><path d="M 30,135 A 80,80 0 1,1 170,135" fill="none" className="gps-gauge-track" strokeWidth="12" strokeLinecap="round" /><path d="M 30,135 A 80,80 0 1,1 170,135" fill="none" stroke="url(#gps-gauge-gradient)" strokeWidth="12" strokeLinecap="round" strokeDasharray="335.1" strokeDashoffset={335.1 * (1 - fraction)} /><g>{ticks.map(tick => { const r = tick.angle * Math.PI / 180; return <g key={tick.value}><line x1={100 + 70 * Math.cos(r)} y1={100 + 70 * Math.sin(r)} x2={100 + 82 * Math.cos(r)} y2={100 + 82 * Math.sin(r)} className="gps-gauge-tick" /><text x={100 + 57 * Math.cos(r)} y={104 + 57 * Math.sin(r)} className="gps-gauge-label" textAnchor="middle">{tick.value}</text></g>; })}</g><line x1="100" y1="100" x2="100" y2="37" className="gps-gauge-needle" transform={`rotate(${-210 + fraction * 240} 100 100)`} /><circle cx="100" cy="100" r="6" className="gps-gauge-centre" /></svg>;
}

function Telemetry({ label, value, sub }: { label: string; value: string; sub?: string }) { return <div className="gps-telemetry-card"><span>{label}</span><strong>{value}</strong>{sub ? <small>{sub}</small> : null}</div>; }

function GForcePlot({ lateral, longitudinal }: { lateral: number; longitudinal: number }) {
  const clamp = (value: number) => Math.min(1.2, Math.max(-1.2, value));
  const px = 120 + clamp(lateral) * 70; const py = 120 - clamp(longitudinal) * 70;
  return <svg className="gps-viz" viewBox="0 0 240 240" role="img" aria-label={`G force, lateral ${lateral.toFixed(2)}, longitudinal ${longitudinal.toFixed(2)}`}><line x1="120" y1="16" x2="120" y2="224" className="gps-viz-axis" /><line x1="16" y1="120" x2="224" y2="120" className="gps-viz-axis" /><circle cx="120" cy="120" r="42" className="gps-viz-ring" /><circle cx="120" cy="120" r="84" className="gps-viz-ring" /><text x="120" y="14" textAnchor="middle">Brake</text><text x="120" y="238" textAnchor="middle">Accel</text><text x="3" y="124">Left</text><text x="237" y="124" textAnchor="end">Right</text><circle cx={px} cy={py} r="7" className="gps-viz-dot" /></svg>;
}

function SpeedHistory({ samples, unit, max }: { samples: Sample[]; unit: SpeedUnit; max: number }) {
  const recent = samples.filter(sample => sample.timestamp >= Date.now() - historyWindow);
  const path = recent.map((sample, index) => { const x = 8 + index / Math.max(1, recent.length - 1) * 284; const y = 116 - Math.min(convertSpeed(sample.speedMs, unit), max) / max * 100; return `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' ');
  return <svg className="gps-history" viewBox="0 0 300 130" role="img" aria-label="Speed history for the last 60 seconds"><line x1="8" y1="16" x2="292" y2="16" className="gps-viz-ring" /><line x1="8" y1="66" x2="292" y2="66" className="gps-viz-ring" /><line x1="8" y1="116" x2="292" y2="116" className="gps-viz-ring" />{path ? <path d={path} className="gps-history-line" /> : <text x="150" y="68" textAnchor="middle">Waiting for speed data…</text>}<text x="8" y="128">60 sec ago</text><text x="292" y="128" textAnchor="end">Now</text></svg>;
}

function SettingsDialog({ open, settings, onChange, onClose }: { open: boolean; settings: GpsSettings; onChange: (patch: Partial<GpsSettings>) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const dialog = ref.current; if (!dialog) return; if (open && !dialog.open) dialog.showModal(); if (!open && dialog.open) dialog.close(); }, [open]);
  return <dialog ref={ref} className="gps-settings" aria-labelledby="gps-settings-title" onClose={onClose} onCancel={onClose}><div className="gps-settings-head"><h2 id="gps-settings-title">Settings</h2><Button variant="ghost" size="icon" aria-label="Close settings" onClick={onClose}>×</Button></div><label>Speed Unit<select value={settings.unit} onChange={event => onChange({ unit: event.target.value as SpeedUnit })}><option value="kmh">km/h</option><option value="mph">mph</option></select></label><label>Gauge Max Speed<select value={settings.maxGaugeSpeed} onChange={event => onChange({ maxGaugeSpeed: Number(event.target.value) as GpsSettings['maxGaugeSpeed'] })}>{[120, 160, 200, 240].map(value => <option key={value} value={value}>{value}</option>)}</select></label><label>Speed Smoothing<select value={settings.smoothingLevel} onChange={event => onChange({ smoothingLevel: event.target.value as GpsSettings['smoothingLevel'] })}><option value="low">Low (3 samples)</option><option value="medium">Medium (5 samples)</option><option value="high">High (8 samples)</option></select></label><label className="gps-setting-switch">Keep Screen Awake<input type="checkbox" checked={settings.keepScreenAwake} onChange={event => onChange({ keepScreenAwake: event.target.checked })} /></label><label className="gps-setting-switch">Motion Sensors<input type="checkbox" checked={settings.motionEnabled} onChange={event => onChange({ motionEnabled: event.target.checked })} /></label><p>Privacy: location and sensor measurements are processed on this device and are not transmitted by this app.</p></dialog>;
}
