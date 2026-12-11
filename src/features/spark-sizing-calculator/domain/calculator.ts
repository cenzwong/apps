/** Source-derived calculations from the legacy Spark sizing whiteboard.
 * These are estimates and deliberately retain the original assumptions. */
export interface SparkInputs {
  nodes: number;
  coresPerNode: number;
  ramPerNode: number;
  datasetGb: number;
  coresPerExecutor: number;
  osCores: number;
  osRam: number;
  overheadPercent: number;
  yarn: boolean;
}

export function calculateSpark(input: SparkInputs) {
  const availableCores = Math.max(1, input.coresPerNode - Math.max(0, input.osCores));
  const availableRam = Math.max(1, input.ramPerNode - Math.max(0, input.osRam));
  const executorsPerNode = Math.floor(availableCores / input.coresPerExecutor);
  const wastedCores = availableCores - executorsPerNode * input.coresPerExecutor;
  const rawExecutors = input.nodes * executorsPerNode;
  const executors = input.yarn ? Math.max(0, rawExecutors - 1) : rawExecutors;
  const rawRamPerExecutor = executorsPerNode > 0 ? availableRam / executorsPerNode : 0;
  const usableRam = Math.floor(rawRamPerExecutor * (1 - input.overheadPercent / 100));
  const overhead = Math.ceil(rawRamPerExecutor - usableRam);
  const partitions = input.datasetGb * 8;
  const slots = executors * input.coresPerExecutor;
  const waves = Math.ceil(partitions / (slots > 0 ? slots : 1));
  const estimatedSeconds = waves * 17;
  const rawClusterCores = input.nodes * input.coresPerNode;
  return {
    availableCores, availableRam, totalCores: input.nodes * availableCores,
    totalRam: input.nodes * availableRam, executorsPerNode, wastedCores, rawExecutors,
    executors, rawRamPerExecutor, usableRam, overhead, partitions, slots, waves,
    estimatedSeconds, coreEfficiency: rawClusterCores > 0 ? slots / rawClusterCores * 100 : 0,
    driverMemory: Math.max(2, Math.floor(input.ramPerNode * 0.15)),
    shufflePartitions: partitions > 100 ? partitions : 200
  };
}
