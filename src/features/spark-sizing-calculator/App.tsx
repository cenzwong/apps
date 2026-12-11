import { useState } from 'react';
import { Button } from '../../components/ui/button';
import { calculateSpark, type SparkInputs } from './domain/calculator';

const defaults: SparkInputs = { nodes: 20, coresPerNode: 16, ramPerNode: 64, datasetGb: 2048, coresPerExecutor: 5, osCores: 1, osRam: 1, overheadPercent: 10, yarn: true };
type Tab = 'whiteboard' | 'visualizer' | 'terminal';
type NumericKey = Exclude<keyof SparkInputs, 'yarn'>;

export default function App() {
  const [input, setInput] = useState(defaults);
  const [tab, setTab] = useState<Tab>('whiteboard');
  const [notice, setNotice] = useState('');
  const result = calculateSpark(input);
  const number = (value: number) => value.toLocaleString('en-GB');
  const change = (key: NumericKey, value: string) => setInput(current => ({ ...current, [key]: Number(value) }));
  const fields: { key: NumericKey; id: string; label: string; min: number; max: number }[] = [
    { key: 'nodes', id: 'nodes-range', label: 'Number of nodes', min: 1, max: 200 },
    { key: 'coresPerNode', id: 'cores-range', label: 'vCPUs per node', min: 2, max: 128 },
    { key: 'ramPerNode', id: 'ram-range', label: 'RAM per node (GB)', min: 4, max: 1024 },
    { key: 'datasetGb', id: 'data-range', label: 'Dataset size (GB)', min: 10, max: 10000 },
    { key: 'overheadPercent', id: 'overhead-range', label: 'Memory overhead (%)', min: 7, max: 25 }
  ];
  const command = `spark-submit \\
  --class your.organization.main.EtlPipeline \\
  --master yarn \\
  --deploy-mode cluster \\
  --num-executors ${result.executors} \\
  --executor-cores ${input.coresPerExecutor} \\
  --executor-memory ${result.usableRam}g \\
  --executor-memoryOverhead ${result.overhead}g \\
  --driver-memory ${result.driverMemory}g \\
  --driver-cores 2 \\
  --conf spark.serializer=org.apache.spark.serializer.KryoSerializer \\
  --conf spark.sql.shuffle.partitions=${result.shufflePartitions} \\
  --conf spark.dynamicAllocation.enabled=false \\
  hdfs:///apps/deployments/your_etl_job.jar`;
  async function copy() {
    try { await navigator.clipboard.writeText(command); setNotice('Command copied.'); }
    catch { setNotice('Unable to copy. Select the command to copy it.'); }
  }
  return <div className="spark-layout">
    <section className="console-panel spark-controls" aria-labelledby="spark-controls-title">
      <h2 id="spark-controls-title">Cluster parameters</h2>
      {fields.map(field => <div className="spark-field" key={field.key}><label htmlFor={field.id}>{field.label} <output>{number(input[field.key])}</output></label><input id={field.id} type="range" min={field.min} max={field.max} value={input[field.key]} onChange={event => change(field.key, event.target.value)} /></div>)}
      <label htmlFor="exec-cores-select">Cores per executor</label><select id="exec-cores-select" value={input.coresPerExecutor} onChange={event => change('coresPerExecutor', event.target.value)}>{[2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}</select>
      <div className="spark-reservations"><div><label htmlFor="os-cores-input">OS cores reserved</label><input id="os-cores-input" type="number" min="0" max="8" value={input.osCores} onChange={event => change('osCores', event.target.value)} /></div><div><label htmlFor="os-ram-input">OS RAM reserved (GB)</label><input id="os-ram-input" type="number" min="0" max="64" value={input.osRam} onChange={event => change('osRam', event.target.value)} /></div></div>
      <p className="spark-label">Allocation mode</p><div className="spark-actions"><Button id="mode-raw" variant={!input.yarn ? 'default' : 'outline'} aria-pressed={!input.yarn} onClick={() => setInput({ ...input, yarn: false })}>Theoretical max</Button><Button id="mode-yarn" variant={input.yarn ? 'default' : 'outline'} aria-pressed={input.yarn} onClick={() => setInput({ ...input, yarn: true })}>YARN cluster</Button></div>
      <p className="hint">{input.yarn ? 'Reserves one executor for the application master.' : 'Uses the raw mathematical allocation.'}</p>
    </section>
    <section className="console-panel spark-results" aria-labelledby="spark-results-title">
      <h2 id="spark-results-title">Sizing results</h2>
      <fieldset className="spark-actions"><legend className="visually-hidden">Result view</legend>{([['whiteboard', 'Whiteboard steps'], ['visualizer', 'Node visualizer'], ['terminal', 'Spark submit command']] as const).map(([id, label]) => <Button key={id} id={`tab-btn-${id}`} variant={tab === id ? 'default' : 'outline'} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</Button>)}</fieldset>
      <div id="tab-whiteboard" hidden={tab !== 'whiteboard'} className="spark-view">
        <h3>Available resources</h3><dl className="spark-metrics"><div><dt>Per node</dt><dd>{result.availableCores} vCPUs · {result.availableRam} GB</dd></div><div><dt>Cluster cores</dt><dd id="wb-s1-total-cores">{number(result.totalCores)} vCPUs</dd></div><div><dt>Cluster memory</dt><dd id="wb-s1-total-ram">{number(result.totalRam)} GB</dd></div></dl>
        <h3>Executor allocation</h3><dl className="spark-metrics"><div><dt>Per node</dt><dd>{result.executorsPerNode} executors</dd></div><div><dt>Before reservation</dt><dd id="wb-s3-raw-exec">{input.nodes} × {result.executorsPerNode} = {result.rawExecutors} Executors</dd></div><div><dt>Available executors</dt><dd id="wb-s3-final-exec">{result.executors} Executors</dd></div><div><dt>Executor memory</dt><dd id="wb-s4-usable">{result.usableRam} GB usable</dd></div><div><dt>Memory overhead</dt><dd id="wb-s4-over-command">{result.overhead} GB (Overhead)</dd></div></dl>
        <h3>Dataset performance estimate</h3><p className="hint">Assumes 8 partitions per GB and 17 seconds per wave; actual workloads vary.</p><dl className="spark-metrics"><div><dt>Partitions</dt><dd id="perf-partitions">{number(result.partitions)}</dd></div><div><dt>Concurrent slots</dt><dd id="perf-slots">{number(result.slots)}</dd></div><div><dt>Waves</dt><dd id="perf-waves">{result.waves} Wave{result.waves > 1 ? 's' : ''}</dd></div><div><dt>Estimated duration</dt><dd>{result.estimatedSeconds < 60 ? `${result.estimatedSeconds} seconds` : `~${Math.ceil(result.estimatedSeconds / 60)} minutes`}</dd></div></dl>
      </div>
      <div id="tab-visualizer" hidden={tab !== 'visualizer'} className="spark-view"><h3>Single node resource mapping</h3><p>{input.coresPerNode} vCPUs · {input.ramPerNode} GB RAM; {input.osCores} cores and {input.osRam} GB reserved for the OS.</p>{result.executorsPerNode === 0 ? <p className="maps-error">Sizing blocked: cores per executor exceed the available cores per node.</p> : <div className="spark-executors">{Array.from({ length: result.executorsPerNode }, (_, index) => index + 1).map(executor => <div key={executor}><strong>Executor #{executor}</strong><span>{input.coresPerExecutor} vCPUs</span><span>{result.usableRam} GB memory</span><span>{result.overhead} GB overhead</span></div>)}</div>}{result.wastedCores > 0 && <p className="hint">{result.wastedCores} vCPUs remain unassigned on each node.</p>}<p>{number(result.slots)} concurrent threads · {number(result.executors * result.usableRam)} GB allocated · {result.coreEfficiency.toFixed(1)}% core efficiency</p></div>
      <div id="tab-terminal" hidden={tab !== 'terminal'} className="spark-view"><h3>Direct Spark-submit command</h3><p className="hint">Review the example class and paths before use.</p><pre id="terminal-code" className="spark-command">{command}</pre><Button id="copy-btn" variant="outline" onClick={copy}>Copy code</Button><p role="status" className="hint">{notice}</p><h3>Recommendation</h3><p>This profile allocates {result.executors} executors with {result.usableRam} GB memory and {result.overhead} GB overhead each. {result.wastedCores > 0 ? `${result.wastedCores} vCPUs per node remain unused.` : 'No vCPUs are left unused on each node.'}</p></div>
      <p className="hint">Estimates use the original sizing assumptions. <a className="maps-link" href="https://medium.com/towards-data-engineering/spark-interview-question-spark-executor-tuning-masterclass-process-2tb-parquet-like-a-pro-6fa0428b1237" target="_blank" rel="noopener noreferrer">Spark Executor Tuning Masterclass</a></p>
    </section>
  </div>;
}
