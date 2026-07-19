import { watchFile, unwatchFile } from 'fs'
import { fileURLToPath, pathToFileURL } from 'url'
import chalk from 'chalk'
import fs from 'fs'
import * as cheerio from 'cheerio'
import fetch from 'node-fetch'
import axios from 'axios'
import moment from 'moment-timezone'
import NodeCache from 'node-cache'

const pkg = JSON.parse(await fs.promises.readFile(new URL('./package.json', import.meta.url), 'utf-8'))
const moduleCache = new NodeCache({ stdTTL: 300 });

	
global.gab = ['639753894431',]
global.owner = [
  ['6282121016385', 'mentalistbot', true],
   ['393791220942', 'gioele', true],
  ['639753801606', 'mentalist', true],
  ['393296519002', 'Lucifero', true],
  ['393892430108', 'Gab', true],
  ['66621409462', 'Matte', true],
]


global.nomepack = '333'
global.nomebot = ' ꙰ 𝑴𝑬𝑵𝑻𝑨𝑳𝑰𝑺𝑻𝑩𝑶𝑻  ꙰'
global.wm = '333'
global.autore = 'mentalist'
global.dev = 'mentalist'
global.dev = 'ballin|39'
global.testobot = `mentalist`
global.versione = pkg.version
global.errore = '⚠️ *Errore inatteso!* Usa il comando `.ticket` per avvisare gli owner.'


global.repobot = 'https://github.com/GabWT333/Gab333'
global.canale = 'https://whatsapp.com/channel/0029VauhQviCsU9Ibrwlkb0h'
global.gruppo = 'https://chat.whatsapp.com/KqBeKHgrc53BNdvuPTKLTL' 


global.cheerio = cheerio
global.fs = fs
global.fetch = fetch
global.axios = axios
global.moment = moment


global.APIKeys = { 
    spotifyclientid: 'mentalist',
    spotifysecret: 'mentalist',
    browserless: 'mentalist',
    screenshotone: 'mentalist',
    screenshotone_default: 'mentalist',
    tmdb: 'mentalist',
    gemini:'mentalis',
    ocrspace: 'mentalist',
    assemblyai: 'mentalist',
    google: 'mentalist',
    googlex: 'mentalist',
    googleCX: 'mentelist',
    genius: 'mentalist',
    unsplash: 'mentalist',
    removebg: 'FEx4CYmYN1QRQWD1mbZp87jV',
    openrouter: 'mentalist',
    lastfm: '36f859a1fc4121e7f0e931806507d5f9',
}


let filePath = fileURLToPath(import.meta.url)
let fileUrl = pathToFileURL(filePath).href
const reloadConfig = async () => {
  const cached = moduleCache.get(fileUrl);
  if (cached) return cached;
  unwatchFile(filePath)
  console.log(chalk.bgHex('#ff0000')(chalk.white.bold("File: 'config.js' Aggiornato")))
  const module = await import(`${fileUrl}?update=${Date.now()}`)
  moduleCache.set(fileUrl, module, { ttl: 300 });
  return module;
}
watchFile(filePath, reloadConfig)
