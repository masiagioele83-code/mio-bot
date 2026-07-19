import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ABS_MENU_IMAGE = 'C:\\Users\\gioll\\gab333\\media\\menu\\menu.jpg'; // percorso immagine richiesto

let handler = async (m, { conn, usedPrefix }) => {
  const senderName = await conn.getName(m.sender);
  const targetJid = m.mentionedJid?.[0] || m.quoted?.sender || m.sender;

  let profilePicBuffer;
  try {
    const url = await conn.profilePictureUrl(targetJid, 'image');
    profilePicBuffer = await (await fetch(url)).buffer();
  } catch {
    profilePicBuffer = await (await fetch('https://telegra.ph/file/22b3e3d2a7b9f346e21b3.png')).buffer();
  }

  const botName = global.db.data.nomedelbot || " ꙰ 𝐋𝐄𝐀𝐍𝐁𝐎𝐓 ꙰";
  const botVersion = global.db.data.version || "𝟏𝟎.𝟏";

  const fake = {
    key: {
      participants: '0@s.whatsapp.net',
      fromMe: false,
      id: '333Menu'
    },
    message: {
      contactMessage: {
        displayName: `⚡️ 𝐌𝐞𝐧𝐮 𝐏𝐫𝐢𝐧𝐜𝐢𝐩𝐚𝐥𝐞`,
        vcard: `BEGIN:VCARD\nVERSION:3.0\nN:Sy;Bot;;;\nFN:y\nitem1.TEL;waid=${targetJid.split('@')[0]}:${targetJid.split('@')[0]}\nitem1.X-ABLabel:Ponsel\nEND:VCARD`
      }
    },
    participant: '0@s.whatsapp.net'
  }

  const commandList = `
╭─────────╮  
┃ ⚡️ 𝐌𝐄𝐍𝐔 𝐏𝐑𝐈𝐍𝐂𝐈𝐏𝐀𝐋𝐄 𝐃𝐈\n┃ ꙰ 𝐋𝐄𝐀𝐍𝐁𝐎𝐓    ꙰
┃━━━━━━━━━━━━━━
┃⮕ ${usedPrefix}𝐒𝐓𝐀𝐅𝐅
┃⮕ ${usedPrefix}𝐅𝐔𝐍𝐙𝐈𝐎𝐍𝐈
┃⮕ ${usedPrefix}𝐀𝐃𝐌𝐈𝐍
┃⮕ ${usedPrefix}𝐆𝐈𝐎𝐂𝐇𝐈
┃⮕ ${usedPrefix}𝐑𝐏𝐆
┃⮕ ${usedPrefix}𝐀𝐔𝐃𝐈𝐎
┃⮕ ${usedPrefix}𝐎𝐖𝐍𝐄𝐑
╰─────────╯
🚀 𝑩𝒐𝒕: ${botName}
🌟 *𝑽𝑬𝑹𝑺𝑰𝑶𝑵𝑬:* ${botVersion}
`.trim();

  const buttons = [
    { buttonId: `${usedPrefix}funzioni`, buttonText: { displayText: "⚙️ 𝐅𝐔𝐍𝐙𝐈𝐎𝐍𝐈" }, type: 1 },
    { buttonId: `${usedPrefix}admin`, buttonText: { displayText: "👑 𝐀𝐃𝐌𝐈𝐍" }, type: 1 },
    { buttonId: `${usedPrefix}giochi`, buttonText: { displayText: "🎮 𝐆𝐈𝐎𝐂𝐇𝐈" }, type: 1 },
    { buttonId: `${usedPrefix}rpg`, buttonText: { displayText: "🎰 𝐑𝐏𝐆" }, type: 1 },
    { buttonId: `${usedPrefix}menuaudio`, buttonText: { displayText: "🎵 𝐀𝐔𝐃𝐈𝐎" }, type: 1 },
    { buttonId: `${usedPrefix}owner`, buttonText: { displayText: "🔐 𝐎𝐖𝐍𝐄𝐑" }, type: 1 }
  ];

  // Prova ad inviare il menu con l'immagine come header (caption = commandList)
  try {
    if (fs.existsSync(ABS_MENU_IMAGE)) {
      const imgBuffer = fs.readFileSync(ABS_MENU_IMAGE);

      // Primo tentativo: invio combinato (image + buttons) — compatibile con Baileys-style
      if (typeof conn.sendMessage === 'function') {
        try {
          await conn.sendMessage(m.chat, {
            image: imgBuffer,
            caption: commandList,
            footer: `💡 𝐒𝐜𝐡𝐢𝐚𝐜𝐜𝐢𝐚 𝐢𝐥 𝐛𝐨𝐭𝐭𝐨𝐧𝐞 𝐝𝐞𝐥 𝐦𝐞𝐧𝐮 𝐝𝐞𝐬𝐢𝐝𝐞𝐫𝐚𝐭𝐨.`,
            buttons: buttons,
            headerType: 4,
            mentions: [targetJid]
          }, { quoted: fake });
          // piccolo delay per stabilità
          await new Promise(r => setTimeout(r, 300));
          return;
        } catch (e) {
          console.warn('[MENU] Invio combinato (image+buttons) fallito:', e?.message || e);
          // fallback: invia immagine separata e poi il menu a pulsanti testuale
        }
      }

      // Fallback 1: invia immagine separata (sendFile) se disponibile
      if (typeof conn.sendFile === 'function') {
        try {
          await conn.sendFile(m.chat, ABS_MENU_IMAGE, path.basename(ABS_MENU_IMAGE), '', fake);
          await new Promise(r => setTimeout(r, 300));
        } catch (e) {
          console.warn('[MENU] sendFile immagine fallito:', e?.message || e);
        }
      } else if (typeof conn.sendMessage === 'function') {
        // Fallback 2: invia immagine come document se niente di meglio
        try {
          await conn.sendMessage(m.chat, { document: imgBuffer, fileName: path.basename(ABS_MENU_IMAGE), mimetype: 'image/jpeg' }, { quoted: fake });
          await new Promise(r => setTimeout(r, 300));
        } catch (e) {
          console.warn('[MENU] sendMessage(document) immagine fallito:', e?.message || e);
        }
      }
    } else {
      console.warn('[MENU] Immagine menu non trovata in:', ABS_MENU_IMAGE);
    }
  } catch (err) {
    console.error('[MENU] Errore inviando immagine:', err?.stack || err);
  }

  // Invia i bottoni testuali (se la combinazione non è stata fatta o comunque per sicurezza)
  try {
    await conn.sendMessage(m.chat, {
      text: commandList,
      footer: `💡 𝐒𝐜𝐡𝐢𝐚𝐜𝐜𝐢𝐚 𝐢𝐥 𝐛𝐨𝐭𝐭𝐨𝐧𝐞 𝐝𝐞𝐥 𝐦𝐞𝐧𝐮 𝐝𝐞𝐬𝐢𝐝𝐞𝐫𝐚𝐭𝐨.`,
      buttons: buttons,
      headerType: 1,
      mentions: [targetJid]
    }, { quoted: fake });
  } catch (err) {
    console.error('[MENU] Errore inviando menu a pulsanti:', err?.stack || err);
    // se anche questo fallisce, prova ad inviare il testo semplice
    try {
      await conn.reply?.(m.chat, commandList, fake);
    } catch (e) {
      console.error('[MENU] Errore fallback invio testo:', e?.stack || e);
    }
  }
};

handler.help = ["menu"];
handler.tags = ['menu'];
handler.command = /^(menu|comandi)$/i;

export default handler;