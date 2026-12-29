// Exposure score 0 (safest) – 100 (most exposed). Heuristic, evidence-first:
// every point is tied to a named finding so users can audit the number.
// This is NOT a probability of being hacked today: no quantum computer can
// break ECDSA/Schnorr yet. It measures how much a future CRQC would see.
export function scoreScan(s) {
  const findings = [];
  const add = (points, code, text) => findings.push({ points, code, text });
  if (s.chain === 'evm') {
    if (s.isContract) {
      add(20, 'contract', 'Contract account: safety depends on its admin/owner keys, which are usually plain ECDSA EOAs — audit those keys separately.');
      add(10, 'admin-key-note', 'ERC-20/contract admin keys are publicly known addresses; if that admin EOA has sent txs, its pubkey is exposed (scan it too).');
    } else {
      add(20, 'ecdsa', 'EOA uses ECDSA (secp256k1) — no post-quantum signature path on Ethereum today.');
      if (s.pubkeyExposed) add(45, 'pubkey-exposed', `Nonce ${s.nonce}: outgoing tx signatures make the public key recoverable by anyone.`);
      else add(0, 'pubkey-hidden', 'Nonce 0: no outgoing tx, public key not yet revealed on-chain.');
      if (s.nonce >= 100) add(15, 'heavy-reuse', `Nonce ${s.nonce}: heavy address reuse, long public history.`);
      else if (s.nonce >= 10) add(8, 'reuse', `Nonce ${s.nonce}: reused address.`);
    }
    if (s.balanceEth > 0) add(10, 'value', `Holds ${s.balanceEth} ETH on this chain — value at risk if keys fall.`);
  } else {
    if (s.alwaysExposed) add(55, 'always-exposed', `${s.type}: public key is exposed in the output itself, even before spending.`);
    else if (s.pubkeyExposed) add(45, 'pubkey-exposed', `${s.type}: address has spent before, so its public key is revealed on-chain.`);
    else add(5, 'pubkey-hidden', `${s.type}: hashed address, never spent — public key still hidden.`);
    add(15, 'schnorr-ecdsa', 'Bitcoin signatures (ECDSA/Schnorr) have no activated post-quantum replacement yet.');
    if (s.txCount > 1) add(15, 'reuse', `${s.txCount} txs: address reuse links history and confirms the key.`);
    if (s.balanceSats > 0) add(10, 'value', `Holds ${s.balanceSats} sats — value at risk if keys fall.`);
  }
  const score = Math.min(100, findings.reduce((a, f) => a + f.points, 0));
  const level = score >= 70 ? 'HIGH' : score >= 40 ? 'MEDIUM' : score >= 20 ? 'LOW' : 'MINIMAL';
  return { score, level, findings };
}
export function migrationChecklist(s, scored) {
  const steps = [
    'Never paste a seed phrase or private key into any scanner, including this one.',
    'Use a fresh address for long-term holdings; avoid reuse (one address per purpose).',
  ];
  if (s.pubkeyExposed) steps.push('This key is already public: plan to move long-term funds to a fresh, never-spent address before quantum risk is practical, and rotate any admin roles off this key.');
  else steps.push('Key not yet exposed: keep it that way — avoid spending from long-term savings addresses until you migrate.');
  if (s.chain === 'evm' && s.isContract) steps.push('Identify every admin/owner/upgrade key for this contract and scan each one; move admin control to a multisig with fresh keys.');
  if (s.chain === 'btc' && s.type === 'P2TR') steps.push('Taproot outputs expose the key: for cold storage prefer a hashed address type until PQ outputs exist.');
  steps.push('Watch for post-quantum migration paths (e.g. Parano1d proof-native PQ L1, Bitcoin PQ proposals, Ethereum PQ roadmap) and anchor an audit report hash as proof of when you checked.');
  steps.push('Re-scan after any migration and confirm the new address scores lower.');
  return steps;
}
