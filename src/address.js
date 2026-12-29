// Address detection only. Never accepts seeds/private keys: inputs that look
// like secrets are rejected before any network call.
export function assertNotSecret(input) {
  const s = String(input || '').trim();
  if (!s) throw new Error('empty address');
  if (s.split(/\s+/).length >= 12) throw new Error('looks like a seed phrase — never paste that here');
  if (/^(0x)?[0-9a-fA-F]{64}$/.test(s) && !/^0x[0-9a-fA-F]{40}$/.test(s))
    throw new Error('looks like a private key — never paste that here');
  return s;
}
export function detectAddress(input) {
  const s = assertNotSecret(input);
  if (/^0x[0-9a-fA-F]{40}$/.test(s)) return { chain: 'evm', address: s, type: 'evm-account' };
  const lower = s.toLowerCase();
  if (/^bc1p[ac-hj-np-z02-9]{58}$/.test(lower)) return { chain: 'btc', address: lower, type: 'P2TR' };
  if (/^bc1q[ac-hj-np-z02-9]{38}$/.test(lower)) return { chain: 'btc', address: lower, type: 'P2WPKH' };
  if (/^bc1q[ac-hj-np-z02-9]{58}$/.test(lower)) return { chain: 'btc', address: lower, type: 'P2WSH' };
  if (/^3[1-9A-HJ-NP-Za-km-z]{33}$/.test(s)) return { chain: 'btc', address: s, type: 'P2SH' };
  if (/^1[1-9A-HJ-NP-Za-km-z]{25,34}$/.test(s)) return { chain: 'btc', address: s, type: 'P2PKH' };
  throw new Error('unrecognized address format (supported: EVM 0x…, BTC 1…/3…/bc1q…/bc1p…)');
}
