// EVM read-only checks via public JSON-RPC. No signing, no tx.
export const DEFAULT_EVM_RPC = 'https://ethereum-rpc.publicnode.com';
async function rpc(fetchFn, url, method, params) {
  const r = await fetchFn(url, { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) });
  if (!r.ok) throw new Error(`RPC HTTP ${r.status}`);
  const j = await r.json();
  if (j.error) throw new Error(`RPC error: ${j.error.message || 'unknown'}`);
  return j.result;
}
export async function scanEvm(address, { fetchFn = fetch, rpcUrl = DEFAULT_EVM_RPC } = {}) {
  const [nonceHex, code, balanceHex, chainHex] = await Promise.all([
    rpc(fetchFn, rpcUrl, 'eth_getTransactionCount', [address, 'latest']),
    rpc(fetchFn, rpcUrl, 'eth_getCode', [address, 'latest']),
    rpc(fetchFn, rpcUrl, 'eth_getBalance', [address, 'latest']),
    rpc(fetchFn, rpcUrl, 'eth_chainId', []),
  ]);
  const nonce = parseInt(nonceHex, 16);
  const balanceWei = BigInt(balanceHex);
  const isContract = code && code !== '0x';
  return { chain: 'evm', address, chainId: parseInt(chainHex, 16), nonce,
    isContract, codeBytes: isContract ? (code.length - 2) / 2 : 0,
    balanceWei: balanceWei.toString(), balanceEth: Number(balanceWei) / 1e18,
    // Any outgoing tx carries an ECDSA signature from which the public key is
    // recoverable (ecrecover). nonce>0 therefore means pubkey is public.
    pubkeyExposed: !isContract && nonce > 0,
    explorer: `https://etherscan.io/address/${address}` };
}
