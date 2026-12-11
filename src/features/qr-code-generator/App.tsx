import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/ui/button';
import { makeQR, MAX_BYTES } from './domain/qr';

function hashContent() { return new URLSearchParams(location.hash.slice(1)).get('text') || ''; }
function shareURL(text: string) { return `${location.href.split('#')[0]}#text=${encodeURIComponent(text)}`; }

export default function App() {
  const [text, setText] = useState('');
  const [mode, setMode] = useState<'edit' | 'viewer'>('edit');
  const [valid, setValid] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [link, setLink] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const bytes = new TextEncoder().encode(text).length;

  useEffect(() => {
    const restore = () => { const content = hashContent(); setText(content); setMode(content ? 'viewer' : 'edit'); };
    restore();
    window.addEventListener('hashchange', restore);
    return () => window.removeEventListener('hashchange', restore);
  }, []);
  useEffect(() => {
    setLink(text ? shareURL(text) : '');
    setValid(false);
    setError('');
    if (!text) return;
    if (bytes > MAX_BYTES) { setError(`Content is too long (${bytes.toLocaleString()} bytes). Try a shorter string; maximum is ${MAX_BYTES.toLocaleString()} bytes.`); return; }
    try {
      const result = makeQR(text);
      const element = canvas.current;
      if (!result || !element) return;
      const quiet = 4, cell = 12, side = (result.matrix.length + quiet * 2) * cell;
      element.width = side; element.height = side;
      const ctx = element.getContext('2d', { alpha: false });
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, side, side);
      ctx.fillStyle = '#11131b';
      result.matrix.forEach((row, y) => {
        row.forEach((dark, x) => { if (dark) ctx.fillRect((x + quiet) * cell, (y + quiet) * cell, cell, cell); });
      });
      setValid(true);
    } catch { setError('Unable to encode this content. Please try a shorter string.'); }
  }, [text, bytes]);

  function update(value: string) {
    setText(value);
    const base = location.href.split('#')[0];
    history.replaceState(history.state, '', value ? shareURL(value) : base);
  }
  async function copy() {
    if (!text.trim() || !valid) { setNotice('Enter some QR content first'); return; }
    try { await navigator.clipboard.writeText(shareURL(text)); setNotice('QR link copied!'); }
    catch {
      const fallback = document.createElement('textarea'); fallback.value = shareURL(text); document.body.appendChild(fallback); fallback.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch {}
      fallback.remove(); setNotice(copied ? 'QR link copied!' : 'Select and copy the link shown in the text field');
    }
  }
  function edit() { setMode('edit'); requestAnimationFrame(() => area.current?.focus()); }
  function fresh() { update(''); edit(); }
  function download() {
    if (!valid || !canvas.current) return;
    const anchor = document.createElement('a'); anchor.download = 'qr-code.png'; anchor.href = canvas.current.toDataURL('image/png'); anchor.click();
  }

  return <div className={`qr-layout ${mode}`} id="workspace">
    <section className="console-panel qr-editor" aria-labelledby="qr-input-title">
      <h2 id="qr-input-title">QR content</h2>
      <label htmlFor="content">Text or link</label>
      <textarea ref={area} id="content" spellCheck={false} placeholder="Paste a website, ticket code, Wi-Fi details, or any text…" value={text} onChange={event => update(event.target.value)} onKeyDown={event => { if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); void copy(); } }} />
      <p id="counter" className="hint">{bytes.toLocaleString()} / {MAX_BYTES.toLocaleString()} UTF-8 bytes</p>
      <div className="qr-actions"><Button id="copyEdit" disabled={!valid} onClick={copy}>Copy QR link</Button><Button id="openQr" variant="outline" disabled={!valid} onClick={() => setMode('viewer')}>Open QR view</Button></div>
      <label htmlFor="shareUrl">Shareable link</label><input id="shareUrl" readOnly value={link} /><div className="qr-actions"><Button id="copySmall" variant="ghost" disabled={!valid} onClick={copy}>Copy link</Button></div>
      <p className="hint">The QR content is encoded in the link. Anyone with the link can read it.</p>
    </section>
    <section className="console-panel qr-preview" aria-labelledby="previewTitle">
      <h2 id="previewTitle">{mode === 'viewer' ? 'Your QR code' : 'Live preview'}</h2>
      <div className="qr-stage" id="qrStage"><canvas ref={canvas} id="qrCanvas" role="img" aria-label="QR code generated from your input" hidden={!valid} />{!valid && <p id="empty">{error ? 'Could not generate QR' : 'Your QR code appears here'}</p>}</div>
      {text && <p className="qr-payload" id="qrPayload">{text}</p>}
      <p id="error" className="maps-error" role="alert">{error}</p>
      {mode === 'viewer' && <div className="qr-actions"><Button id="copyViewer" disabled={!valid} onClick={copy}>Copy link</Button><Button id="edit" variant="outline" onClick={edit}>Edit content</Button><Button id="fresh" variant="ghost" onClick={fresh}>New QR</Button></div>}
      <div className="qr-actions"><Button id="savePng" variant="outline" disabled={!valid} onClick={download}>Download PNG (optional)</Button></div>
    </section>
    <p className="hint" role="status">{notice}</p>
  </div>;
}
