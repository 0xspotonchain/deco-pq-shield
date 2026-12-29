import { detectAddress } from './address.js';
import { scanEvm } from './evm.js';
import { scanBtc } from './btc.js';
import { scoreScan, migrationChecklist } from './score.js';

export async function scan(input, opts = {}) {
  const d = detectAddress(input);
  const raw = d.chain === 'evm' ? await scanEvm(d.address, opts) : await scanBtc(d.address, d.type, opts);
  const scored = scoreScan(raw);
  return { input: d, ...raw, ...scored, checklist: migrationChecklist(raw, scored),
    scannedAt: new Date().toISOString(),
    disclaimer: 'Heuristic exposure audit only. No quantum computer can break these signatures today; score = what a future CRQC would see, not a hack probability.' };
}
export function formatReport(r) {
  const lines = [
    `DECO PQ Shield — ${r.chain.toUpperCase()} ${r.address}`,
    `Score: ${r.score}/100 (${r.level} exposure)  scanned ${r.scannedAt}`,
    `Explorer: ${r.explorer}`,
  ];
  if (r.chain === 'evm') lines.push(`ChainId ${r.chainId} · nonce ${r.nonce} · contract ${r.isContract} · balance ${r.balanceEth} ETH · pubkeyExposed ${r.pubkeyExposed}`);
  else lines.push(`Type ${r.type} · txs ${r.txCount} · balance ${r.balanceSats} sats · pubkeyExposed ${r.pubkeyExposed}`);
  lines.push('Findings:');
  for (const f of r.findings) lines.push(`  +${f.points} [${f.code}] ${f.text}`);
  lines.push('Migration checklist:');
  r.checklist.forEach((s, i) => lines.push(`  ${i + 1}. ${s}`));
  lines.push(r.disclaimer);
  return lines.join('\n');
}
