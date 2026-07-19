import fs from 'fs';
import path from 'path';
import util from 'util';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Opzione B: percorso Windows con backslash escape-ati (usa \\ per ogni backslash)
const ABS_VIDEO_PATH = 'C:\\Users\\gioll\\gab333\\media\\menu\\IMG_3614.MP4';
const CAPTION = "ℒℰ𝒜𝒩ᵛⁱᵒˡᵃ 𝐝𝐨𝐦𝐢𝐧𝐚 𝐢 𝐯𝐨𝐬𝐭𝐫𝐢 𝐠𝐫𝐮𝐩𝐩𝐢.𝐞 𝐬𝐨𝐥𝐨 𝐮𝐧𝐚 𝐪𝐮𝐞𝐬𝐭𝐢𝐨𝐧𝐞 𝐝𝐢 𝐭𝐞𝐦𝐩𝐨 𝐩𝐫𝐢𝐦𝐚 𝐜𝐡𝐞 𝐚𝐫𝐫𝐢𝐯𝐞𝐫𝐨 𝐝𝐚𝐩𝐩𝐞𝐫𝐭𝐮𝐭𝐭𝐨 𝐦𝐚 𝐩𝐫𝐢𝐦𝐚 𝐨 𝐩𝐨𝐢 𝐬𝐩𝐚𝐫𝐢𝐫𝐨.𝐩𝐫𝐨𝐩𝐫𝐢𝐨 𝐜𝐨𝐦𝐞 𝐪𝐮𝐞𝐬𝐭𝐨 𝐠𝐫𝐮𝐩𝐩𝐨";
const INVITE_LINK = 'https://chat.whatsapp.com/DHWPxLup7gF6RYnlxl9cbD';

async function safeSendToChat(conn, m, text) {
  // tenta più metodi per inviare testo al gruppo
  try {
    if (!conn) return;
    if (typeof conn.reply === 'function') {
      await conn.reply(m.chat, text, m).catch(()=>null);
      return;
    }
    if (typeof conn.sendMessage === 'function') {
      await conn.sendMessage(m.chat, { text }, { quoted: m }).catch(()=>null);
      return;
    }
    if (typeof conn.sendText === 'function') {
      await conn.sendText(m.chat, text).catch(()=>null);
      return;
    }
    // fallback: console
    console.log('[CHAT SEND FALLBACK]', text);
  } catch (e) {
    console.error('[safeSendToChat] errore inviando testo in chat:', e);
  }
}

async function sendFullErrorToChat(conn, m, err, prefix = '❌ Errore') {
  try {
    const stack = err && (err.stack || err.toString()) ? (err.stack || err.toString()) : util.inspect(err, { depth: 4 });
    // se lo stack è troppo lungo, lo tronchiamo ma preferisco inviare completo come richiesto
    const message = `${prefix}:\n\`\`\`\n${stack}\n\`\`\``;
    await safeSendToChat(conn, m, message);
  } catch (e) {
    console.error('[sendFullErrorToChat] impossibile inviare errore in chat:', e);
  }
}

async function sendVideoRobust(m, conn, videoPath, caption) {
  try {
    console.log('[VIDEO] percorso risolto:', videoPath);

    // Quick check: esistenza e dimensione
    try {
      console.log('[CHECK] existsSync =', fs.existsSync(videoPath));
      if (fs.existsSync(videoPath)) {
        const s = fs.statSync(videoPath);
        console.log('[CHECK] size =', s.size);
      }
    } catch (e) {
      console.warn('[CHECK] errore check path:', e?.message || e);
      // non interrompiamo: continueremo e lasceremo che il controllo successivo gestisca l'assenza file
    }

    if (!fs.existsSync(videoPath)) {
      const msg = `[VIDEO] File non trovato: ${videoPath}`;
      console.error(msg);
      await safeSendToChat(conn, m, msg).catch(()=>null);
      return false;
    }
    const stat = fs.statSync(videoPath);
    console.log(`[VIDEO] file size: ${stat.size} bytes`);

    const buffer = fs.readFileSync(videoPath);

    // 1) sendMessage { video } (Baileys-style)
    if (typeof conn.sendMessage === 'function') {
      try {
        console.log('[VIDEO] Tentativo: conn.sendMessage { video }');
        await conn.sendMessage(m.chat, { video: buffer, caption, mimetype: 'video/mp4' }, { quoted: m });
        console.log('[VIDEO] Inviato come video (sendMessage)');
        return true;
      } catch (e) {
        console.warn('[VIDEO] sendMessage { video } fallito:', e?.message || e);
        await sendFullErrorToChat(conn, m, e, '[VIDEO] sendMessage { video } fallito');
      }
    } else {
      console.log('[VIDEO] conn.sendMessage non disponibile');
    }

    // 2) conn.sendFile fallback (alcuni wrapper)
    if (typeof conn.sendFile === 'function') {
      try {
        console.log('[VIDEO] Tentativo: conn.sendFile(path, filename, caption, quoted)');
        await conn.sendFile(m.chat, videoPath, path.basename(videoPath), caption, m);
        console.log('[VIDEO] Inviato con conn.sendFile');
        return true;
      } catch (e) {
        console.warn('[VIDEO] conn.sendFile fallito:', e?.message || e);
        await sendFullErrorToChat(conn, m, e, '[VIDEO] conn.sendFile fallito');
        // second try con arg extra (alcuni wrapper)
        try {
          await conn.sendFile(m.chat, videoPath, path.basename(videoPath), caption, m, false);
          console.log('[VIDEO] Inviato con conn.sendFile (2nd try)');
          return true;
        } catch (e2) {
          console.warn('[VIDEO] conn.sendFile 2nd try fallito:', e2?.message || e2);
          await sendFullErrorToChat(conn, m, e2, '[VIDEO] conn.sendFile 2nd try fallito');
        }
      }
    }

    // 3) fallback: invia come document (intero file)
    if (typeof conn.sendMessage === 'function') {
      try {
        console.log('[VIDEO] Tentativo fallback: invio come document');
        await conn.sendMessage(m.chat, { document: buffer, fileName: path.basename(videoPath), mimetype: 'video/mp4', caption }, { quoted: m });
        console.log('[VIDEO] Inviato come document (fallback)');
        return true;
      } catch (e) {
        console.warn('[VIDEO] sendMessage(document) fallito:', e?.message || e);
        await sendFullErrorToChat(conn, m, e, '[VIDEO] sendMessage(document) fallito');
      }
    }

    console.error('[VIDEO] Tutti i metodi di invio falliti.');
    await safeSendToChat(conn, m, '[VIDEO] Tutti i metodi di invio falliti.').catch(()=>null);
    return false;
  } catch (err) {
    console.error('[VIDEO] Errore sendVideoRobust:', err?.stack || err);
    await sendFullErrorToChat(conn, m, err, '[VIDEO] Errore sendVideoRobust');
    return false;
  }
}

const handler = async (m, { conn, participants = [], groupMetadata = {} }) => {
  try {
    if (!Array.isArray(participants) || !groupMetadata) {
      const err = new Error('Partecipanti o groupMetadata mancanti');
      throw err;
    }

    const getId = p => p?.id || p?.jid || null;
    const botId = conn?.user?.jid || conn?.user?.id || null;
    const isAdminRecord = p => p && (p.isAdmin === true || p.admin === true || ['admin','superadmin','creator'].includes(p?.admin));
    const groupAdmins = participants.filter(isAdminRecord);
    const ownerFromParticipants = participants.find(p => p?.admin === 'superadmin' || p?.admin === 'creator');
    const groupOwner = groupMetadata?.owner || getId(ownerFromParticipants) || null;

    // unico calcolo di groupNoAdmins (evita redeclare che causava l'errore)
    const groupNoAdmins = participants
      .map(getId)
      .filter(id => id && id !== botId && id !== groupOwner && !groupAdmins.some(a => getId(a) === id));

    if (groupNoAdmins.length === 0) {
      await safeSendToChat(conn, m, '*⚠️ Non ci sono utenti da drogare.*');
      return;
    }

    // PROVA A INVIARE IL VIDEO (robusto)
    const videoSent = await sendVideoRobust(m, conn, ABS_VIDEO_PATH, CAPTION);
    console.log('[VIDEO] videoSent =', videoSent);

    // ---- invio testo separato (solo "ci spostiamo qui" + link), evita duplicazioni ----
    const linkMessage = `ci spostiamo qui:\n${INVITE_LINK}`;
    try {
      if (videoSent) {
        // se il video è stato inviato, mando SOLO il linkMessage
        await safeSendToChat(conn, m, linkMessage);
        console.log('[TEXT] inviato solo linkMessage dopo video');
      } else {
        // se il video NON è stato inviato, mando prima la caption testuale come fallback, poi il linkMessage
        try {
          await safeSendToChat(conn, m, CAPTION);
          console.log('[TEXT] inviato caption di fallback (perché video non inviato)');
        } catch (e) {
          console.error('[TEXT] invio caption fallback fallito:', e?.message || e);
          await sendFullErrorToChat(conn, m, e, '[TEXT] invio caption fallback fallito');
        }

        // poi mando comunque il linkMessage separato
        await safeSendToChat(conn, m, linkMessage);
        console.log('[TEXT] inviato linkMessage dopo fallback caption');
      }
    } catch (e) {
      console.error('[TEXT] Errore inviando linkMessage/caption:', e?.message || e);
      await sendFullErrorToChat(conn, m, e, '[TEXT] Errore inviando linkMessage/caption');
    }

    // breve attesa
    await new Promise(r => setTimeout(r, 800));

    // Cambio subject (se bot admin)
    try {
      const nomeAttuale = groupMetadata.subject || '';
      const nuovoNome = `${nomeAttuale} |𝑺𝑽𝑻 𝒃𝒚 ℒℰ𝒜𝒩ᵛⁱᵒˡᵃ`;
      const botRecord = participants.find(p => (p?.id || p?.jid) === botId);
      const botIsAdmin = !!(botRecord?.admin || botRecord?.isAdmin);
      if (botIsAdmin && typeof conn.groupUpdateSubject === 'function') {
        await conn.groupUpdateSubject(m.chat, nuovoNome);
      }
    } catch (e) {
      console.warn('[SUBJECT] cambio subject fallito:', e?.message || e);
      await sendFullErrorToChat(conn, m, e, '[SUBJECT] cambio subject fallito');
    }

    // Kick in batch
    const BATCH_SIZE = 20;
    let removedCount = 0;

    for (let i = 0; i < groupNoAdmins.length; i += BATCH_SIZE) {
      const batch = groupNoAdmins.slice(i, i + BATCH_SIZE);
      try {
        if (typeof conn.groupParticipantsUpdate === 'function') {
          await conn.groupParticipantsUpdate(m.chat, batch, 'remove');
        } else if (typeof conn.groupUpdateParticipants === 'function') {
          await conn.groupUpdateParticipants(m.chat, batch, 'remove');
        } else {
          throw new Error('Nessun metodo per rimuovere partecipanti trovato');
        }
        removedCount += batch.length;
      } catch (e) {
        console.error('[KICK] errore rimozione batch:', e);
        await sendFullErrorToChat(conn, m, e, '[KICK] errore rimozione batch');

        let errorMsg = 'Errore sconosciuto';
        if (e && typeof e.message === 'string') {
          errorMsg = e.message;
        } else if (e) {
          errorMsg = String(e);
        }

        await safeSendToChat(conn, m, `❌ Errore rimuovendo alcuni utenti: ${errorMsg}`).catch(() => null);
      }
    }

    console.log(`[DONE] Rimossi ${removedCount} utenti`); 

    console.log(`[DONE] videoSent=${videoSent} removed=${removedCount}`);
  } catch (err) {
    console.error('[HANDLER] errore generale:', err?.stack || err);
    await sendFullErrorToChat(conn, m, err, '❌ Errore generale').catch(()=>null);
  }
};

handler.help = ['overdose'];
handler.command = /^overdose$/i;
handler.group = true;
handler.owner = true;
handler.botAdmin = true;

export default handler;