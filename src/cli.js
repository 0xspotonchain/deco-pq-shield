#!/usr/bin/env node
import { scan, formatReport } from './scan.js';
const args = process.argv.slice(2).filter(a => a !== '--json');
if (!args.length) { console.error('Usage: node src/cli.js [--json] <EVM-or-BTC-address>'); process.exit(2); }
try {
  const r = await scan(args[0]);
  console.log(process.argv.includes('--json') ? JSON.stringify(r, null, 2) : formatReport(r));
} catch (e) { console.error(`Error: ${e.message}`); process.exit(1); }
