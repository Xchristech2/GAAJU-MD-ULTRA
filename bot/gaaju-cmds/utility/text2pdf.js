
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

        let filePath;

        try {
            // Get text content
            let content = '';

            if (args && args.length > 0) {
                content = args.join(' ').trim();
            } else {
                const message =
                    msg.message?.conversation ||
                    msg.message?.extendedTextMessage?.text ||
                    msg.message?.imageMessage?.caption ||
                    msg.message?.videoMessage?.caption ||
                    '';

                content = message.replace(/^[.!#/]?\S+\s*/, '').trim();
            }

            if (!content) {
                await sock.sendMessage(chatId, {
                    text: `*${botName}*\n\n📄 Send text to convert into PDF.\n\nUsage: .text2pdf Hello World\n\nExample: .pdf This is my first PDF`
                }, { quoted: msg });
                return;
            }

            // React to the user's message
            await sock.sendMessage(chatId, {
                react: {
                    text: '📄',
                    key: msg.key
                }
            });

            // Processing message
            const sent = await sock.sendMessage(chatId, {
                text: `*${botName} is creating your PDF... ⏳*`
            }, { quoted: msg });

            // Create PDF document
            const pdfDoc = await PDFDocument.create();

            const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
            const fontSize = 12;
            const lineHeight = 18;
            const margin = 50;
            const pageWidth = 595.28;
            const pageHeight = 841.89;

            let page = pdfDoc.addPage([pageWidth, pageHeight]);
            let y = pageHeight - margin;

            const maxWidth = pageWidth - margin * 2;

            // Draw text with automatic page creation
            function drawLine(text) {
                if (y < margin + lineHeight) {
                    page = pdfDoc.addPage([pageWidth, pageHeight]);
                    y = pageHeight - margin;
                }

                page.drawText(text, {
                    x: margin,
                    y,
                    size: fontSize,
                    font,
                    color: rgb(0, 0, 0)
                });

                y -= lineHeight;
            }

            // Wrap text
            for (const paragraph of content.split(/\r?\n/)) {
                const words = paragraph.split(/\s+/);
                let currentLine = '';

                for (const word of words) {
                    let remainingWord = word;

                    while (remainingWord.length > 0) {
                        let testLine = currentLine
                            ? currentLine + ' ' + remainingWord
                            : remainingWord;

                        if (font.widthOfTextAtSize(testLine, fontSize) <= maxWidth) {
                            currentLine = testLine;
                            break;
                        }

                        if (currentLine) {
                            drawLine(currentLine);
                            currentLine = '';
                            continue;
                        }

                        // Handle unusually long words
                        let part = '';

                        for (const char of remainingWord) {
                            if (
                                font.widthOfTextAtSize(part + char, fontSize) > maxWidth &&
                                part
                            ) {
                                drawLine(part);
                                part = char;
                            } else {
                                part += char;
                            }
                        }

                        currentLine = part;
                        remainingWord = '';
                    }
                }

                if (currentLine) {
                    drawLine(currentLine);
                } else {
                    drawLine('');
                }
            }

            // Save PDF
            const pdfBytes = await pdfDoc.save();

            // Create temporary directory
            const tmpDir = path.join(__dirname, '../../tmp');

            if (!fs.existsSync(tmpDir)) {
                fs.mkdirSync(tmpDir, { recursive: true });
            }

            filePath = path.join(
                tmpDir,
                `text2pdf_${Date.now()}.pdf`
            );

            fs.writeFileSync(filePath, pdfBytes);

            // Send PDF
            await sock.sendMessage(chatId, {
                document: fs.readFileSync(filePath),
                mimetype: 'application/pdf',
                fileName: `GAAJU_Note_${Date.now()}.pdf`,
                caption: `*${botName}* ✅\n\n📄 Your PDF has been generated successfully!`
            }, { quoted: msg });

            // Update processing message
            await sock.sendMessage(chatId, {
                text: `*${botName}*\n\n✅ PDF generated successfully!`,
                edit: sent.key
            });

        } catch (err) {
            console.error('text2pdf error:', err);

            await sock.sendMessage(chatId, {
                text: `*${botName}*\n\n❌ PDF generation failed.\n\nError: ${err.message}`
            }, { quoted: msg });

        } finally {
            // Always clean up temporary file
            if (filePath && fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }
    }
};
