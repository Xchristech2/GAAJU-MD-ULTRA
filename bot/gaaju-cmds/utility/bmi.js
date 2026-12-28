'use strict';
module.exports = {
  name: "bmi", aliases: [], description: "Calculate BMI", category: "utility",
  async execute(sock, msg, args) {
    const jid = msg.key.remoteJid;
    const w = parseFloat(args[0]);
    const h = parseFloat(args[1]);
    if (!w || !h) return sock.sendMessage(jid, { text: "❌ Usage: .bmi weight(kg) height(m)" }, { quoted: msg });
    const bmi = (w / (h * h)).toFixed(1);
    const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
    await sock.sendMessage(jid, { text: `⚖️ BMI: ${bmi}\n📊 Category: ${cat}` }, { quoted: msg });
  }
};
