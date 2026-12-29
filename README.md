# DECO PQ Shield — Post-Quantum Wallet Exposure Scanner

Paste a wallet **address** (never a seed phrase or private key) and see how exposed its keys are to a future quantum computer: exposure score, the evidence behind every point, and a plain-language migration checklist.

Built for the Parano1d hackathon (Developer Tools & Data track), project: https://hackathon.parano1d.org/projects/deco-pq-shield-3c6a9a2d
Built with Muse · https://muse.ai · invite code 3TPA8I
Motto: DYOR, don't trust — verify, not your keys, not your coins.

## What it checks (real, read-only)
- **EVM** (public Ethereum JSON-RPC): nonce (any outgoing tx ⇒ public key recoverable from its ECDSA signature), contract vs EOA, balance, heavy reuse. Contract results flag the admin/owner-key audit (ERC-20 admin keys are public EOAs — scan them too).
- **BTC** (Blockstream public API): address type (P2PKH/P2SH/P2WPKH/P2WSH/P2TR), funded/spent/tx count. Hashed types hide the pubkey until first spend; Taproot exposes it in the output.
- **Score 0–100** with named findings per point. Heuristic: it measures what a future cryptographically-relevant quantum computer would see. **No quantum computer can break ECDSA/Schnorr today** — this is migration planning, not a hack probability.

## Safety
Read-only by design: no signing, no transactions, no wallet connection. Inputs that look like a seed phrase or private key are rejected before any network call.

## Setup
Requires Node 18+ (uses global fetch, ES modules, `node --test`). No dependencies.
```bash
npm test
node src/cli.js 0xF1d949ed9B0b62508203AB0B91Bf01E73309Ad31
node src/cli.js bc1q9473rsxyha0pl8w2sjcawy6ulyumpr4xch7822
node src/cli.js --json <address>
# Web UI: serve this folder statically, e.g.
npx serve .   # then open index.html
```

## Layout
- `src/address.js` detection + secret rejection · `src/evm.js` RPC checks · `src/btc.js` BTC API checks
- `src/score.js` scoring + migration checklist · `src/scan.js` orchestration/report · `src/cli.js`
- `index.html` + `web/` static UI (imports the same `src/` modules — no duplicated logic)
- `test/scan.test.js` unit tests with injected-fetch fixtures (no network in tests)

## Limits / roadmap (Jan 1–14 build window)
- EVM check is Ethereum mainnet by default; multi-chain RPC + token-admin lookup (owner() probing) next.
- BTC: address-level only; UTXO-level P2PK detection and xpub-free reuse graph next.
- Parano1d integration: anchor report hash as an audit proof, migration path to a fresh PQ Parano1d wallet, developer API warning before signing with an exposed admin key.
