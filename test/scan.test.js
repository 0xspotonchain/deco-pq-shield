import test from 'node:test';
import assert from 'node:assert';
import { detectAddress } from '../src/address.js';
import { scoreScan } from '../src/score.js';
import { scan } from '../src/scan.js';

test('detects EVM and BTC types, rejects secrets', () => {
  assert.equal(detectAddress('0xF1d949ed9B0b62508203AB0B91Bf01E73309Ad31').chain, 'evm');
  assert.equal(detectAddress('bc1q9473rsxyha0pl8w2sjcawy6ulyumpr4xch7822').type, 'P2WPKH');
  assert.throws(() => detectAddress('word '.repeat(12)), /seed/);
  assert.throws(() => detectAddress('a'.repeat(64)), /private key/);
  assert.throws(() => detectAddress('hello'), /unrecognized/);
});
test('EVM nonce 0 scores lower than reused exposed EOA', () => {
  const fresh = scoreScan({ chain:'evm', isContract:false, nonce:0, pubkeyExposed:false, balanceEth:0 });
  const used = scoreScan({ chain:'evm', isContract:false, nonce:500, pubkeyExposed:true, balanceEth:1 });
  assert.ok(fresh.score < used.score); assert.equal(used.level, 'HIGH');
});
test('BTC unspent hashed < spent < taproot exposure', () => {
  const a = scoreScan({ chain:'btc', type:'P2WPKH', alwaysExposed:false, pubkeyExposed:false, txCount:1, balanceSats:1000 });
  const b = scoreScan({ chain:'btc', type:'P2WPKH', alwaysExposed:false, pubkeyExposed:true, txCount:5, balanceSats:1000 });
  const c = scoreScan({ chain:'btc', type:'P2TR', alwaysExposed:true, pubkeyExposed:true, txCount:5, balanceSats:1000 });
  assert.ok(a.score < b.score && b.score <= c.score);
});
test('scan with injected fetch (honest fixture, no network)', async () => {
  const fetchFn = async (url, opts) => {
    if (String(url).includes('blockstream')) return { ok:true, json: async () => ({ chain_stats:{ funded_txo_sum:5000, spent_txo_sum:0, tx_count:1 } }) };
    const { method } = JSON.parse(opts.body);
    const result = { eth_getTransactionCount:'0x0', eth_getCode:'0x', eth_getBalance:'0x0', eth_chainId:'0x1' }[method];
    return { ok:true, json: async () => ({ result }) };
  };
  const evm = await scan('0xF1d949ed9B0b62508203AB0B91Bf01E73309Ad31', { fetchFn });
  assert.equal(evm.pubkeyExposed, false); assert.ok(evm.checklist.length >= 3);
  const btc = await scan('bc1q9473rsxyha0pl8w2sjcawy6ulyumpr4xch7822', { fetchFn });
  assert.equal(btc.balanceSats, 5000); assert.equal(btc.pubkeyExposed, false);
});
