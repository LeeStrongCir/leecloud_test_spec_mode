// Aggregate spec artifacts from feature directories into cumulative views.
// Usage: node scripts/aggregate-specs.js
// Input:  specs/source/[###-feature]/
// Output: specs/aggregated/

const fs = require('fs');
const path = require('path');

const SPECS_SOURCE = path.resolve(__dirname, '..', 'specs', 'source');
const SPECS_AGGREGATED = path.resolve(__dirname, '..', 'specs', 'aggregated');
const TIMESTAMP = new Date().toISOString().split('T')[0];

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function read(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch {
    return null;
  }
}

function listFeatureDirs(baseDir) {
  if (!fs.existsSync(baseDir)) return [];
  return fs
    .readdirSync(baseDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((name) => /^\d{3}-/.test(name))
    .sort();
}

function extractEndpoint(content) {
  const match = content.match(/\*\*Endpoint\*\*:\s*`([A-Z]+\s+\/[^\s`]+)`/);
  return match ? match[1] : null;
}

function collectContracts(features) {
  const contracts = new Map();

  for (const feature of features) {
    const dir = path.join(SPECS_SOURCE, feature, 'contracts');
    if (!fs.existsSync(dir)) continue;

    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.md'));

    for (const file of files) {
      const filePath = path.join(dir, file);
      const content = read(filePath);
      if (!content) continue;

      const endpoint = extractEndpoint(content);
      const key = endpoint || `${feature}/${file}`;

      if (contracts.has(key)) {
        console.warn(`[WARN] Contract conflict: ${key} defined in both ${contracts.get(key).feature} and ${feature}. Using ${feature}.`);
      }
      contracts.set(key, { content, source: file, feature });
    }
  }

  return contracts;
}

function writeContracts(contracts) {
  const outDir = path.join(SPECS_AGGREGATED, 'contracts');
  ensureDir(outDir);

  const indexRows = [];

  for (const [key, entry] of contracts) {
    fs.writeFileSync(path.join(outDir, entry.source), entry.content, 'utf-8');

    indexRows.push({
      endpoint: key,
      method: key.match(/^([A-Z]+)\s/)?.[1] || '—',
      source: entry.feature,
    });
  }

  const index = `# API Contracts Registry

> Auto-generated on ${TIMESTAMP}
> Source features: ${[...new Set([...contracts.values()].map((e) => e.feature))].join(', ')}

| # | Endpoint | Method | Source Feature |
|---|----------|--------|----------------|
${indexRows.map((r, i) => `| ${i + 1} | ${r.endpoint} | ${r.method} | ${r.source} |`).join('\n')}
`;

  fs.writeFileSync(path.join(outDir, '_index.md'), index, 'utf-8');
  console.log(`[OK] Contracts: ${indexRows.length} endpoints → ${outDir}`);
}

function collectDataModels(features) {
  const entities = new Map();

  for (const feature of features) {
    const dmPath = path.join(SPECS_SOURCE, feature, 'data-model.md');
    const content = read(dmPath);
    if (!content) continue;

    const sections = content.split(/^(?=## Entity:\s)/m);
    for (const section of sections) {
      const match = section.match(/## Entity:\s+(\S+)/);
      if (!match) continue;

      const entityName = match[1];
      if (entities.has(entityName)) {
        console.warn(`[WARN] Entity conflict: ${entityName} defined in both ${entities.get(entityName).feature} and ${feature}. Using ${feature}.`);
      }
      entities.set(entityName, { section, feature });
    }
  }

  return entities;
}

function writeDataModels(entities) {
  const outPath = path.join(SPECS_AGGREGATED, 'data-model.md');

  const inventoryRows = [...entities.entries()].map(([name, entry]) => ({
    name,
    feature: entry.feature,
    type: entry.section.includes('Prisma') ? 'Persistent' : 'In-Memory',
  }));

  let output = `# Global Data Model

> Auto-generated on ${TIMESTAMP}
> Entities from: ${[...new Set([...entities.values()].map((e) => e.feature))].join(', ')}

## Entity Inventory

| Entity | Source Feature | Type |
|--------|----------------|------|
${inventoryRows.map((r) => `| ${r.name} | ${r.feature} | ${r.type} |`).join('\n')}

---

`;

  for (const [name, entry] of entities) {
    output += `<!-- Source: ${entry.feature} -->\n`;
    output += entry.section + '\n\n---\n\n';
  }

  fs.writeFileSync(outPath, output, 'utf-8');
  console.log(`[OK] Data Model: ${entities.size} entities → ${outPath}`);
}

function collectTestIds(features) {
  const testids = new Map();

  for (const feature of features) {
    const invPath = path.join(SPECS_SOURCE, feature, 'testids', 'inventory.md');
    const content = read(invPath);
    if (!content) continue;

    let currentPage = 'Unknown';
    const lines = content.split('\n');

    for (const line of lines) {
      const pageMatch = line.match(/^##\s+(.+)/);
      if (pageMatch) {
        currentPage = pageMatch[1];
        continue;
      }

      const rowMatch = line.match(/^\|\s*`([^`]+)`\s*\|(.*)/);
      if (rowMatch) {
        const testid = rowMatch[1];
        if (testids.has(testid)) {
          console.warn(`[WARN] TestID conflict: ${testid} in both ${testids.get(testid).feature} and ${feature}.`);
        }
        testids.set(testid, { feature, page: currentPage });
      }
    }
  }

  return testids;
}

function writeTestIds(testids) {
  const outPath = path.join(SPECS_AGGREGATED, 'testids-inventory.md');
  const sorted = [...testids.entries()].sort((a, b) => a[0].localeCompare(b[0]));

  const output = `# Global TestID Inventory

> Auto-generated on ${TIMESTAMP}
> Total unique testids: ${sorted.length}

| # | data-testid | Source Feature | Page |
|---|-------------|----------------|------|
${sorted.map(([id, entry], i) => `| ${i + 1} | ${id} | ${entry.feature} | ${entry.page} |`).join('\n')}
`;

  fs.writeFileSync(outPath, output, 'utf-8');
  console.log(`[OK] TestIDs: ${sorted.length} unique IDs → ${outPath}`);
}

async function run() {
  console.log(`\n🔄 Aggregating specs from: ${SPECS_SOURCE}\n`);

  const features = listFeatureDirs(SPECS_SOURCE);
  if (features.length === 0) {
    console.error('[ERROR] No feature directories found. Expected pattern: specs/source/[###-feature]/');
    process.exit(1);
  }

  console.log(`Found ${features.length} feature(s): ${features.join(', ')}\n`);
  ensureDir(SPECS_AGGREGATED);

  const contracts = collectContracts(features);
  writeContracts(contracts);

  const dataModels = collectDataModels(features);
  writeDataModels(dataModels);

  const testIds = collectTestIds(features);
  writeTestIds(testIds);

  console.log('\n✅ Aggregation complete!');
  console.log(`Output directory: ${SPECS_AGGREGATED}\n`);
}

run().catch((err) => {
  console.error('[FATAL]', err);
  process.exit(1);
});