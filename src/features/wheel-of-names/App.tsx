import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDownAZ, Clock3, RotateCcw, Share2, Shuffle, Sparkles, Trash, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { Button } from '../../components/ui/button';
import {
  buildWheelUrl,
  chooseWinnerIndex,
  getTargetAngle,
  getWinnerIndex,
  parseWheelUrl,
  removeFirstName,
  shuffleNames,
  WHEEL_PALETTE
} from './domain/wheel';

interface ToastMessage { text: string; error?: boolean }

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  alpha: number;
}

const CONFETTI_COLORS = ['#f43f5e', '#ec4899', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b'];

export default function App() {
  const [initialState] = useState(() => parseWheelUrl(window.location.search));
  const [names, setNames] = useState(initialState.names);
  const [duration, setDuration] = useState(initialState.duration);
  const [removeOnWin, setRemoveOnWin] = useState(initialState.removeOnWin);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [recentWinners, setRecentWinners] = useState<Array<{ id: number; name: string }>>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const confettiRef = useRef<HTMLCanvasElement>(null);
  const namesRef = useRef(names);
  const durationRef = useRef(duration);
  const removeOnWinRef = useRef(removeOnWin);
  const angleRef = useRef(0);
  const spinActiveRef = useRef(false);
  const animationRef = useRef<number | null>(null);
  const confettiAnimationRef = useRef<number | null>(null);
  const urlTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const recentWinnerId = useRef(0);
  const skipInitialUrlWriteRef = useRef(true);
  namesRef.current = names;
  durationRef.current = duration;
  removeOnWinRef.current = removeOnWin;

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const size = canvas.getBoundingClientRect().width;
    if (!size) return;
    const pixelRatio = window.devicePixelRatio || 1;
    const pixelSize = Math.round(size * pixelRatio);
    if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
      canvas.width = pixelSize;
      canvas.height = pixelSize;
    }
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, size, size);

    const center = size / 2;
    const radius = center - 8;
    const currentNames = namesRef.current;
    if (currentNames.length === 0) {
      context.beginPath();
      context.arc(center, center, radius, 0, Math.PI * 2);
      context.fillStyle = '#202936';
      context.fill();
      context.lineWidth = 4;
      context.strokeStyle = '#333d4b';
      context.stroke();
      context.fillStyle = '#c0cad8';
      context.font = '600 15px Inter, system-ui, sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText('Please add names to spin', center, center, radius * 1.4);
      return;
    }

    const arcSize = (Math.PI * 2) / currentNames.length;
    currentNames.forEach((name, index) => {
      const startAngle = angleRef.current + index * arcSize;
      context.beginPath();
      context.moveTo(center, center);
      context.arc(center, center, radius, startAngle, startAngle + arcSize);
      context.closePath();
      context.fillStyle = WHEEL_PALETTE[index % WHEEL_PALETTE.length];
      context.fill();
      context.lineWidth = 2;
      context.strokeStyle = '#10141b';
      context.stroke();

      context.save();
      context.translate(center, center);
      context.rotate(startAngle + arcSize / 2);
      context.textAlign = 'right';
      context.textBaseline = 'middle';
      context.fillStyle = '#ffffff';
      const fontSize = Math.min(18, Math.max(11, Math.floor(340 / currentNames.length)));
      context.font = `700 ${fontSize}px Inter, system-ui, sans-serif`;
      context.shadowColor = 'rgb(0 0 0 / .4)';
      context.shadowBlur = 4;
      context.shadowOffsetX = 1;
      context.shadowOffsetY = 1;
      const maxWidth = radius * 0.65;
      let label = name;
      while (context.measureText(label).width > maxWidth && Array.from(label).length > 3) {
        label = `${Array.from(label).slice(0, -2).join('')}…`;
      }
      context.fillText(label, radius - 20, 0);
      context.restore();
    });

    context.beginPath();
    context.arc(center, center, radius, 0, Math.PI * 2);
    context.lineWidth = 8;
    context.strokeStyle = '#202936';
    context.stroke();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(drawWheel);
    observer.observe(canvas);
    window.addEventListener('resize', drawWheel);
    drawWheel();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', drawWheel);
    };
  }, [drawWheel]);

  useEffect(() => { drawWheel(); }, [drawWheel]);

  const showToast = useCallback((text: string, error = false) => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast({ text, error });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const commitUrl = useCallback(() => {
    if (urlTimerRef.current !== null) window.clearTimeout(urlTimerRef.current);
    urlTimerRef.current = null;
    const updated = buildWheelUrl(window.location.href, {
      names,
      duration,
      removeOnWin
    });
    window.history.replaceState({}, '', updated);
  }, [duration, names, removeOnWin]);

  useEffect(() => {
    if (skipInitialUrlWriteRef.current) {
      skipInitialUrlWriteRef.current = false;
      return;
    }
    if (urlTimerRef.current !== null) window.clearTimeout(urlTimerRef.current);
    urlTimerRef.current = window.setTimeout(commitUrl, 250);
  }, [commitUrl]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (winner && !dialog.open) dialog.showModal();
    else if (!winner && dialog.open) dialog.close();
  }, [winner]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select, button, [role="button"]'))) return;
      event.preventDefault();
      spinRef.current();
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  useEffect(() => () => {
    if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
    if (confettiAnimationRef.current !== null) cancelAnimationFrame(confettiAnimationRef.current);
    if (urlTimerRef.current !== null) window.clearTimeout(urlTimerRef.current);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    void audioContextRef.current?.close();
  }, []);

  const getAudioContext = () => {
    if (!audioContextRef.current) {
      const AudioContextConstructor = window.AudioContext;
      if (AudioContextConstructor) audioContextRef.current = new AudioContextConstructor();
    }
    if (audioContextRef.current?.state === 'suspended') void audioContextRef.current.resume();
    return audioContextRef.current;
  };

  const playTick = () => {
    if (!soundEnabled) return;
    try {
      const context = getAudioContext();
      if (!context) return;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(440, context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(120, context.currentTime + 0.04);
      gain.gain.setValueAtTime(0.18, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.04);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.04);
    } catch { /* Audio may be unavailable until the first user gesture. */ }
  };

  const playVictory = () => {
    if (!soundEnabled) return;
    try {
      const context = getAudioContext();
      if (!context) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        const start = context.currentTime + index * 0.08;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.12, start);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.5);
      });
    } catch { /* Keep winner selection usable when audio is unavailable. */ }
  };

  const stopConfetti = useCallback(() => {
    if (confettiAnimationRef.current !== null) cancelAnimationFrame(confettiAnimationRef.current);
    confettiAnimationRef.current = null;
    const canvas = confettiRef.current;
    const context = canvas?.getContext('2d');
    if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height);
  }, []);

  const launchConfetti = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = confettiRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    let particles: ConfettiParticle[] = Array.from({ length: 90 }, () => ({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.8) * 16,
      size: Math.random() * 8 + 4,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      alpha: 1
    }));
    const render = () => {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particles = particles.filter(particle => particle.alpha > 0 && particle.y < window.innerHeight);
      for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.35;
        particle.rotation += particle.rotationSpeed;
        particle.alpha -= 0.008;
        context.save();
        context.translate(particle.x, particle.y);
        context.rotate((particle.rotation * Math.PI) / 180);
        context.globalAlpha = Math.max(particle.alpha, 0);
        context.fillStyle = particle.color;
        context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
        context.restore();
      }
      if (particles.length > 0) confettiAnimationRef.current = requestAnimationFrame(render);
      else stopConfetti();
    };
    stopConfetti();
    render();
  }, [stopConfetti]);

  const finishSpin = (selectedName: string) => {
    spinActiveRef.current = false;
    setSpinning(false);
    setRecentWinners(previous => [{ id: recentWinnerId.current++, name: selectedName }, ...previous].slice(0, 10));
    setWinner(selectedName);
    playVictory();
    launchConfetti();
    if (removeOnWinRef.current) setNames(current => removeFirstName(current, selectedName));
  };

  const spinRef = useRef<() => void>(() => undefined);
  spinRef.current = () => {
    if (spinActiveRef.current) return;
    const spinNames = namesRef.current;
    if (spinNames.length === 0) {
      showToast('Please add at least one name first.', true);
      return;
    }
    spinActiveRef.current = true;
    setSpinning(true);
    const selectedIndex = chooseWinnerIndex(spinNames.length);
    const selectedName = spinNames[selectedIndex];
    const target = getTargetAngle(selectedIndex, spinNames.length);
    const spinDuration = durationRef.current;

    if (spinDuration <= 0) {
      angleRef.current = target;
      drawWheel();
      finishSpin(selectedName);
      return;
    }

    const durationMs = spinDuration * 1000;
    const fullRotations = Math.max(2, Math.round(spinDuration * 2)) * Math.PI * 2;
    const currentAngle = angleRef.current % (Math.PI * 2);
    let delta = target - currentAngle;
    while (delta < 0) delta += Math.PI * 2;
    const totalAngle = fullRotations + delta;
    const startAngle = angleRef.current;
    const startTime = performance.now();
    let lastSegment = -1;

    const animate = (now: number) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      const easeOut = 1 - (1 - progress) ** 3;
      angleRef.current = startAngle + totalAngle * easeOut;
      const segment = getWinnerIndex(angleRef.current, spinNames.length);
      if (segment !== lastSegment) {
        playTick();
        lastSegment = segment;
      }
      drawWheel();
      if (progress < 1) animationRef.current = requestAnimationFrame(animate);
      else finishSpin(selectedName);
    };
    animationRef.current = requestAnimationFrame(animate);
  };

  const closeWinner = () => {
    setWinner(null);
    stopConfetti();
  };

  const removeWinner = () => {
    if (!winner) return;
    if (namesRef.current.includes(winner)) {
      setNames(current => removeFirstName(current, winner));
      showToast(`Removed “${winner}”.`);
    }
    closeWinner();
  };

  const updateNamesFromText = (value: string) => {
    setNames(value.split('\n').map(name => name.trim()).filter(Boolean));
  };

  const copyShareUrl = async () => {
    commitUrl();
    const currentUrl = window.location.href;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard is unavailable.');
      await navigator.clipboard.writeText(currentUrl);
      showToast('Shareable link copied to clipboard.');
    } catch {
      const temporary = document.createElement('input');
      temporary.value = currentUrl;
      temporary.setAttribute('readonly', '');
      temporary.style.position = 'fixed';
      temporary.style.opacity = '0';
      document.body.append(temporary);
      temporary.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { copied = false; }
      temporary.remove();
      showToast(copied ? 'Shareable link copied to clipboard.' : 'Could not copy the link.', !copied);
    }
  };

  const closeDialogFromNative = () => {
    setWinner(null);
    stopConfetti();
  };

  return <div className="wheel-workspace">
    <section className="console-panel wheel-stage" aria-label="Name picker wheel">
      <div className="wheel-visual">
        <div className="wheel-canvas" aria-hidden="true"><canvas ref={canvasRef} /></div>
        <span className="wheel-pointer" aria-hidden="true" />
        <button className="wheel-hub" id="btnSpinCenter" type="button" onClick={() => spinRef.current()} disabled={spinning} aria-label="Spin the wheel">
          SPIN<span>or Space</span>
        </button>
      </div>
      <div className="wheel-actions">
        <Button onClick={() => spinRef.current()} disabled={spinning}><Sparkles size={16} aria-hidden="true" />Spin wheel</Button>
        <Button variant="outline" onClick={() => { setNames(current => shuffleNames(current)); showToast('Names shuffled.'); }} disabled={spinning || names.length < 2}>
          <Shuffle size={16} aria-hidden="true" />Shuffle
        </Button>
      </div>
      <p className="hint">{names.length === 0 ? 'Add names in the list to start.' : 'Choose randomly from the names in your list.'}</p>
    </section>

    <aside className="wheel-panel">
      <section className="console-panel wheel-panel" aria-labelledby="duration-heading">
        <div className="wheel-panel-heading">
          <div><h2 id="duration-heading">Spin duration</h2><p className="hint">Set to zero for an immediate pick.</p></div>
          <span className="wheel-badge" id="speedValueBadge">{duration === 0 ? 'Instant (0s)' : `${duration}s`}</span>
        </div>
        <label className="visually-hidden" htmlFor="speedSlider">Spin duration in seconds</label>
        <div className="wheel-control-row">
          <Clock3 size={16} aria-hidden="true" />
          <input id="speedSlider" type="range" min="0" max="30" step="0.5" value={duration}
            onChange={event => setDuration(Number.parseFloat(event.currentTarget.value))} />
        </div>
        <fieldset className="wheel-presets"><legend className="visually-hidden">Spin duration presets</legend>
          {[0, 1, 3, 6].map(seconds => <Button key={seconds} variant="outline" size="small" data-time={seconds}
            aria-pressed={duration === seconds} onClick={() => { setDuration(seconds); showToast(`Duration set to ${seconds === 0 ? 'instant' : `${seconds}s`}.`); }}>
            {seconds === 0 ? '0s instant' : `${seconds}s`}
          </Button>)}
        </fieldset>
      </section>

      <section className="console-panel wheel-panel" aria-labelledby="names-heading">
        <div className="wheel-panel-heading">
          <div><h2 id="names-heading">Names list</h2><p className="hint">One name per line. This list is saved in the shareable URL.</p></div>
          <span className="wheel-badge" id="nameCountBadge" aria-live="polite">{names.length} {names.length === 1 ? 'name' : 'names'}</span>
        </div>
        <textarea id="namesTextarea" rows={8} value={names.join('\n')} onChange={event => updateNamesFromText(event.currentTarget.value)} placeholder={'Alice\nBob\nCharlie\nDavid'} aria-label="Names, one per line" />
        <div className="wheel-actions">
          <Button variant="outline" size="small" id="btnSortAZ" title="Sort alphabetically" onClick={() => setNames(current => [...current].sort((a, b) => a.localeCompare(b)))} disabled={spinning || names.length < 2}>
            <ArrowDownAZ size={16} aria-hidden="true" />A–Z
          </Button>
        <Button variant="outline" size="small" id="btnClearNames" onClick={() => { setNames([]); showToast('Names list cleared.'); }} disabled={spinning || names.length === 0}>
            <Trash size={16} aria-hidden="true" />Clear
          </Button>
          <Button variant="outline" size="small" id="btnSampleNames" onClick={() => { setNames(parseWheelUrl('').names); showToast('Sample names loaded.'); }} disabled={spinning}>
            <RotateCcw size={16} aria-hidden="true" />Sample
          </Button>
        </div>
        <label className="wheel-control-row" htmlFor="chkRemoveOnWin">
          <input id="chkRemoveOnWin" type="checkbox" checked={removeOnWin} onChange={event => setRemoveOnWin(event.currentTarget.checked)} />
          <span>Remove winner after each spin</span>
        </label>
      </section>

      <section className="console-panel wheel-panel" aria-labelledby="history-heading">
        <div className="wheel-panel-heading">
          <div><h2 id="history-heading">Recent picks</h2><p className="hint">Your last ten picks in this visit.</p></div>
          <Button variant="ghost" size="small" id="btnClearHistory" onClick={() => setRecentWinners([])} disabled={recentWinners.length === 0}>Clear</Button>
        </div>
        {recentWinners.length === 0
          ? <p className="wheel-empty">No winners yet. Give the wheel a spin.</p>
          : <div className="wheel-history" id="historyList" aria-live="polite">{recentWinners.map(entry => <span key={entry.id}>{entry.name}</span>)}</div>}
      </section>

      <section className="console-panel wheel-panel" aria-label="Sharing and sound settings">
        <div className="wheel-actions">
          <Button variant="outline" id="btnShareUrl" onClick={() => void copyShareUrl()}><Share2 size={16} aria-hidden="true" />Copy share link</Button>
          <Button variant="outline" id="btnSoundToggle" aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'} aria-pressed={soundEnabled}
            onClick={() => { setSoundEnabled(current => !current); showToast(soundEnabled ? 'Sound muted.' : 'Sound enabled.'); }}>
            {soundEnabled ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
            {soundEnabled ? 'Sound on' : 'Sound off'}
          </Button>
        </div>
      </section>
    </aside>

    <div className="wheel-confetti" aria-hidden="true"><canvas ref={confettiRef} /></div>

    <dialog ref={dialogRef} id="winnerModal" className="wheel-dialog" aria-labelledby="winner-heading" onClose={closeDialogFromNative} onCancel={closeDialogFromNative}>
      <button type="button" className="dialog-close" aria-label="Close dialog" onClick={closeWinner}><X size={18} /></button>
      <Trophy size={44} aria-hidden="true" />
      <h2 id="winner-heading">We have a winner</h2>
      <p className="wheel-winner" id="winnerDisplay">{winner}</p>
      <p className="hint">Selected randomly from the current list.</p>
      <div className="wheel-dialog-actions">
        <Button variant="outline" id="btnModalClose" onClick={closeWinner}>Close</Button>
        <Button variant="destructive" id="btnModalRemoveWinner" onClick={removeWinner}><Trash size={16} aria-hidden="true" />Remove name</Button>
      </div>
    </dialog>

    {toast && <div className="wheel-toast" role={toast.error ? 'alert' : 'status'}>{toast.text}</div>}
  </div>;
}
