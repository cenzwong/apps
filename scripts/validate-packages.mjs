import { generateRegistry } from './package-registry.mjs';

try {
  const { registry } = await generateRegistry();
  console.log(`Validated ${registry.apps.length} application package(s); wrote public/registry.json.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
