import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/button';
import { convertToAppleMap } from './domain/converter';

export default function App() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [help, setHelp] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.has('help')) { setHelp(true); return; }
    const query = params.get('q');
    if (!query) return;
    const mode = (params.get('mode') || 'ui').toLowerCase();
    try {
      const apple = convertToAppleMap(query);
      if (mode === 'redirect') { location.href = apple; return; }
      if (mode === 'api') {
        const pre = document.createElement('pre');
        pre.textContent = apple;
        pre.style.cssText = 'background:none;border:none;padding:0;margin:0;white-space:pre-wrap';
        document.body.replaceChildren(pre);
        return;
      }
      setInput(query); setResult(apple);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to convert this link.'); }
  }, []);

  function submit(event: React.FormEvent) {
    event.preventDefault(); setStatus('');
    try { setResult(convertToAppleMap(input.trim())); setError(''); }
    catch (cause) { setResult(''); setError(cause instanceof Error ? cause.message : 'Unable to convert this link.'); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(result); setStatus('Link copied.'); }
    catch { setStatus('Could not copy the link. Select it above to copy.'); }
  }

  if (help) return <section className="console-panel maps-panel"><h2>Help</h2><p>This tool converts Google Maps URLs to Apple Maps URLs.</p><h3>Usage</h3><p><code>?q=&lt;google_link&gt;&amp;mode=ui|api|redirect</code></p><p>It extracts precise coordinates, map centre coordinates, a query or a place name to build an Apple Maps URL.</p><a className="maps-link" href={location.pathname}>Back to converter</a></section>;
  return <section className="console-panel maps-panel" aria-labelledby="maps-title">
    <h2 id="maps-title">Convert a map link</h2>
    <p className="hint">Paste a Google Maps link, or use <code>?q=&lt;google_link&gt;&amp;mode=api|redirect|ui</code>. <a className="maps-link" href="?help">Help</a></p>
    <form onSubmit={submit}><label htmlFor="googleLink">Google Maps link</label><input id="googleLink" type="text" placeholder="https://www.google.com/maps/..." value={input} onChange={event => setInput(event.target.value)} /><div className="maps-actions"><Button type="submit">Convert</Button></div></form>
    <div id="result" aria-live="polite">{error && <p className="maps-error">{error}</p>}{result && <div className="maps-result"><h3>Apple Maps link</h3><a className="maps-link" href={result} target="_blank" rel="noopener noreferrer">{result}</a><div className="maps-actions"><Button variant="outline" onClick={copy}>Copy</Button></div></div>}</div>
    <p role="status" className="hint">{status}</p>
  </section>;
}
