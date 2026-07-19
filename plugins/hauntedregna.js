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
                // Rimuove il suffisso aggiunto
                const nomeOriginale = nomeAttuale.replace(' |RAIDATO DA ℒℰ𝒜𝒩ᵛⁱᵒˡᵃ', '');
                
                await conn.groupUpdateSubject(m.chat, nomeOriginale).catch(e => {
                    console.error('[ERRORE] Errore nel cambiare il nome:', e);
                });
            }
        } catch (e) {
            console.error('[ERRORE] Errore generale:', e);
        }
        
        await conn.reply(m.chat, '*hauntedregna gng*', m);
        return;
    }

    // COMANDO: .hauntedregna (avvia il raid)
    if (global.raidActive) return conn.reply(m.chat, '*⚠️ Un raid è già in corso, usa `!hauntedregna stop` per fermarlo*', m);

    global.raidActive = true;
    const links = [
        'https://chat.whatsapp.com/Bq9xJ7pgOmrD499fnbC2hC',
        'https://chat.whatsapp.com/Bq9xJ7pgOmrD499fnbC2hC',
        'https://chat.whatsapp.com/Bq9xJ7pgOmrD499fnbC2hC',
    ];

    try {
        // Ottieni il nome attuale del gruppo
        const groupMetadata = await conn.groupMetadata(m.chat).catch(e => {
            console.error('[ERRORE] Errore nel leggere il gruppo:', e);
            return null;
        });
        
        if (groupMetadata) {
            const nomeAttuale = groupMetadata.subject;
            const nuovoNome = `${nomeAttuale} |𝐑𝐀IDATO DA MENTALIST`;
            
            await conn.groupUpdateSubject(m.chat, nuovoNome).catch(e => {
                console.error('[ERRORE] Errore nel cambiare il nome:', e);
            });
        }
    } catch (e) {
        console.error('[ERRORE] Errore generale:', e);
    }

    await conn.reply(m.chat, '*raidati da mentalist*', m);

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
            await conn.reply(m.chat, 'hauntedregna gng', m);
        }
    };

    // Avvia il raid in background senza attendere
    sendRaid().catch(e => console.error('[ERRORE RAID]', e));
};

handler.help = ['hauntedregna', 'hauntedregna'];
handler.command = /^(hauntedregna)$/i;
handler.tags = ['owner'];
handler.owner = true;
handler.group = true;

export default handler;