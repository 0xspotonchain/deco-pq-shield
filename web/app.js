import { scan, formatReport } from '../src/scan.js';
const out = document.getElementById('out');
document.getElementById('go').addEventListener('click', async () => {
  const v = document.getElementById('addr').value;
  out.textContent = 'Scanning…';
  try { out.textContent = formatReport(await scan(v)); }
  catch (e) { out.textContent = `Error: ${e.message}`; }
});
