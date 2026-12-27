'use strict';

const { getBotName } = require('../../lib/botname');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const fs = require('fs');
const path = require('path');

module.exports = {
    name: 'text2pdf',
    aliases: ['topdf', 'pdf'],
    description: 'Convert text to PDF file',
    category: 'utility',

    async execute(sock, msg, args) {
        const chatId = msg.key.remoteJid;
        const botName = getBotName();

        // Get text content (supports both args parameter and direct message text parsing)
        let content = '';
        if (args && args.length > 0) {
            content = args.join(' ');
        } else {
            const text = msg.message?.conversation || 
                         msg.message?.extendedTextMessage?.text || '';
            const parts = text.split(' ');
            parts.shift(); // Remove command itself
            content = parts.join(' ').trim();
        }

        if (!content) {
            await sock.sendMessage(chatId, {
                text: `*${botName}*\nUsage: .text2pdf <text content>\nExample: .text2pdf Hello World`
            }, { quoted: msg });
            return;
        }

        // React to indicate processing
        await sock.sendMessage(chatId, {
            react: { text: '📄', key: msg.key }
        });

        try {
            // Create PDF document
            const pdfDoc = await PDFDocument.create();
            const page = pdfDoc.addPage([595.28, 841.89]); // A4 size
            const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
            const fontSize = 12;
            const lineHeight = 18;
            const margin = 50;
            const maxWidth = page.getWidth() - margin * 2;

            // Split text by lines and wrap automatically
            const lines = content.split('\n');
            let y = page.getHeight() - margin;

            for (const line of lines) {
                // Simple word wrap
                const words = line.split(' ');
                let currentLine = '';

                for (const word of words) {
                    const testLine = currentLine ? currentLine + ' ' + word : word;
                    const width = font.widthOfTextAtSize(testLine, fontSize);

                    if (width > maxWidth && currentLine) {
                        // Current line full, draw it
                        if (y < margin + lineHeight) {
                            // Need new page
                            const newPage = pdfDoc.addPage([595.28, 841.89]);
                            y = newPage.getHeight() - margin;
                            newPage.drawText(currentLine, {
                                x: margin, y, size: fontSize, font, color: rgb(0, 0, 0)
                            });
                            y -= lineHeight;
                        } else {
                            page.drawText(currentLine, {
                                x: margin, y, size: fontSize, font, color: rgb(0, 0, 0)
                            });
                            y -= lineHeight;
                        }
                        currentLine = word;
                    } else {
                        currentLine = testLine;
                    }
                }

                // Draw remaining text of last line
                if (currentLine) {
                    if (y < margin + lineHeight) {
                        const newPage = pdfDoc.addPage([595.28, 841.89]);
                        y = newPage.getHeight() - margin;
                        newPage.drawText(currentLine, {
                            x: margin, y, size: fontSize, font, color: rgb(0, 0, 0)
                        });
                        y -= lineHeight;
                    } else {
                        page.drawText(currentLine, {
                            x: margin, y, size: fontSize, font, color: rgb(0, 0, 0)
                        });
                        y -= lineHeight;
                    }
                }
            }

            // Save PDF
            const pdfBytes = await pdfDoc.save();
            const tmpDir = path.join(__dirname, '../../tmp');
            if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
            const filePath = path.join(tmpDir, `text2pdf_${Date.now()}.pdf`);
            fs.writeFileSync(filePath, pdfBytes);

            // Send PDF file
            await sock.sendMessage(chatId, {
                document: fs.readFileSync(filePath),
                mimetype: 'application/pdf',
                fileName: `note_${Date.now()}.pdf`,
                caption: `*${botName}* ✅ PDF generated`
            }, { quoted: msg });

            // Clean up temporary file
            fs.unlinkSync(filePath);

        } catch (err) {
            console.error('text2pdf error:', err);
            await sock.sendMessage(chatId, {
                text: `*${botName}*\n❌ Generation failed: ${err.message}`
            }, { quoted: msg });
        }
    },
};
