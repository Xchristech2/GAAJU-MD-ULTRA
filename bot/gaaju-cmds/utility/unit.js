'use strict';
const UNITS = {
  km: 1000, m: 1, cm: 0.01, mm: 0.001, mi: 1609.34, ft: 0.3048,
  kg: 1, g: 0.001, lb: 0.453592, oz: 0.0283495,
};
module.exports = {
  name: "unit", aliases: [], description: "Convert between units", category: "utility",
  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    const [val, from, to] = [parseFloat(args[0]), args[1]?.toLowerCase(), args[2]?.toLowerCase()];
    if (!val || !UNITS[from] || !UNITS[to])
      return sock.sendMessage(jid, { text: "❌ Usage: .unit 5 km m\nSupported: km,m,cm,mm,mi,ft,kg,g,lb,oz" }, { quoted: msg });
    const result = val * UNITS[from] / UNITS[to];
    await sock.sendMessage(jid, { text: `📏 ${val} ${from} = ${result.toFixed(4)} ${to}` }, { quoted: msg });
  }
};
