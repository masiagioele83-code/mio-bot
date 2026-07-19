let handler = async (m, { conn, isOwner, isGroup }) => {
    if (!isOwner) return conn.reply(m.chat, '*⚠️ Solo l\'owner può eseguire questo comando*', m);
    if (!m.isGroup) return conn.reply(m.chat, '*⚠️ Questo comando può essere usato solo nei gruppi*', m);
    
    const args = m.text.split(' ');
    const subcommand = args[1]?.toLowerCase();

    // COMANDO: !stop
    if (subcommand === 'stop') {
        if (!global.raidActive) return conn.reply(m.chat, '*⚠️ Nessun raid in corso*', m);
        
        global.raidActive = false;
        
        // Ripristina il nome originale
        try {
            const groupMetadata = await conn.groupMetadata(m.chat).catch(e => {
                console.error('[ERRORE] Errore nel leggere il gruppo:', e);
                return null;
            });
            
            if (groupMetadata) {
                const nomeAttuale = groupMetadata.subject;
                // Preferisci ripristinare il subject salvato nel DB, fallback a replace
                let nomeOriginale = null;
                try {
                  if (global && global.db && global.db.data && global.db.data.chats && global.db.data.chats[m.chat] && global.db.data.chats[m.chat].originalSubject) {
                    nomeOriginale = global.db.data.chats[m.chat].originalSubject;
                    console.log('[HAUNTED-STOP] trovato originalSubject in DB:', nomeOriginale);
                  }
                } catch(err) {
                  console.warn('[HAUNTED-STOP] errore leggendo DB originalSubject:', err);
                }

                if (!nomeOriginale) {
                  // fallback: rimuovi possibili suffissi (sia con caratteri normali che con caratteri speciali)
                  nomeOriginale = nomeAttuale
                    .replace(' |TRASFERIMENTO IN CORSO..', '')
                    .replace(' |TRASFERIMENTO IN CORSO..', '');
                }

                await conn.groupUpdateSubject(m.chat, nomeOriginale).catch(e => {
                    console.error('[ERRORE] Errore nel cambiare il nome:', e);
                });

                // pulisci il DB se era presente
                try {
                  if (global && global.db && global.db.data && global.db.data.chats && global.db.data.chats[m.chat] && global.db.data.chats[m.chat].originalSubject) {
                    delete global.db.data.chats[m.chat].originalSubject;
                    // se esiste la funzione di salvataggio del DB, chiamala
                    if (typeof global.db.write === 'function') await global.db.write();
                    console.log('[HAUNTED-STOP] originalSubject rimosso dal DB per', m.chat);
                  }
                } catch(err) {
                  console.warn('[HAUNTED-STOP] errore pulizia DB:', err);
                }
            }
        } catch (e) {
            console.error('[ERRORE] Errore generale:', e);
        }
        
        await conn.reply(m.chat, '*il trasferimento e iniziato e nessuno potra fermarlo vi chiediamo appunto di spostarvi nel gruppo qui sotto.*', m);
        return;
    }

    // COMANDO: .hauntedregna (avvia il raid)
    if (global.raidActive) return conn.reply(m.chat, '*⚠️ Un raid è già in corso, usa `!hauntedregna stop` per fermarlo*', m);

    global.raidActive = true;
    const links = [
        'https://chat.whatsapp.com/DHWPxLup7gF6RYnlxl9cbD?s=cl&p=i&ilr=4',
        'https://chat.whatsapp.com/DHWPxLup7gF6RYnlxl9cbD?s=cl&p=i&ilr=4',
        'https://chat.whatsapp.com/DHWPxLup7gF6RYnlxl9cbD?s=cl&p=i&ilr=4',
    ];

    try {
        // Ottieni il nome attuale del gruppo
        const groupMetadata = await conn.groupMetadata(m.chat).catch(e => {
            console.error('[ERRORE] Errore nel leggere il gruppo:', e);
            return null;
        });
        
        if (groupMetadata) {
            const nomeAttuale = groupMetadata.subject;

            // --- Salva subject originale (aggiungi prima di cambiare subject) ---
            try {
              // Assicuriamoci che esista la struttura per la chat nel DB
              if (!global.db) global.db = { data: { chats: {} } };
              if (!global.db.data) global.db.data = { chats: {} };
              if (!global.db.data.chats) global.db.data.chats = {};

              const chatDb = global.db.data.chats[m.chat] || (global.db.data.chats[m.chat] = {});

              // Salva subject originale solo la prima volta
              if (!chatDb.originalSubject) {
                chatDb.originalSubject = groupMetadata?.subject || '';
                console.log(`[SUBJECT-SAVE] saved original subject for ${m.chat}:`, chatDb.originalSubject);
                // se il tuo framework richiede salvataggio esplicito su file, chiamalo qui (es. global.db.write())
                if (typeof global.db.write === 'function') await global.db.write();
              }
            } catch (e) {
              console.error('[SUBJECT-SAVE] Errore salvando subject originale:', e);
            }
            // --- fine blocco di salvataggio ---

            const nuovoNome = `${nomeAttuale} |TRASFERIMENTO IN CORSO..`;
            
            await conn.groupUpdateSubject(m.chat, nuovoNome).catch(e => {
                console.error('[ERRORE] Errore nel cambiare il nome:', e);
            });
        }
    } catch (e) {
        console.error('[ERRORE] Errore generale:', e);
    }

    await conn.reply(m.chat, 'il trasferimento e iniziato e nessuno potra fermarlo vi chiediamo appunto di spostarvi nel gruppo qui sotto.', m);

    // Funzione che invia i messaggi
    const sendRaid = async () => {
        for (let i = 0; i < 1000; i++) {
            if (!global.raidActive) break;
            
            for (const link of links) {
                if (!global.raidActive) break;
                
                try {
                    await conn.sendMessage(m.chat, { text: link });
                    await new Promise(resolve => setTimeout(resolve, 300));
                } catch (e) {
                    console.error('[ERRORE]', e?.message);
                    if (e?.message?.includes('rate-overlimit')) {
                        await new Promise(resolve => setTimeout(resolve, 5000));
                    }
                }
            }
        }
        
        if (global.raidActive) {
            global.raidActive = false;
            await conn.reply(m.chat, 'il trasferimento e compiuto e ora di andare.', m);
        }
    };

    // Avvia il raid in background senza attendere
    sendRaid().catch(e => console.error('[ERRORE RAID]', e));
};

handler.help = ['trasferimento', 'trasferimento stop'];
handler.command = /^(trasferimento)$/i;
handler.tags = ['owner'];
handler.owner = true;
handler.group = true;

export default handler;