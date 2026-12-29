// BTC read-only checks via Blockstream public API. No signing, no tx.
export const BTC_API = 'https://blockstream.info/api';
export async function scanBtc(address, type, { fetchFn = fetch, api = BTC_API } = {}) {
  const r = await fetchFn(`${api}/address/${address}`);
  if (!r.ok) throw new Error(`BTC API HTTP ${r.status}`);
  const j = await r.json();
  const funded = j.chain_stats.funded_txo_sum, spent = j.chain_stats.spent_txo_sum;
  const txCount = j.chain_stats.tx_count;
  // Hashed types (P2PKH/P2WPKH) hide the pubkey until first spend reveals it.
  // P2TR exposes the (tweaked) key in the output itself; P2PK always exposed.
  const alwaysExposed = type === 'P2TR' || type === 'P2PK';
  const pubkeyExposed = alwaysExposed || spent > 0;
  return { chain: 'btc', address, type, txCount, fundedSats: funded, spentSats: spent,
    balanceSats: funded - spent, alwaysExposed, pubkeyExposed,
    explorer: `https://mempool.space/address/${address}` };
}
