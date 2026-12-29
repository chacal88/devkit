// Drives one headless session of the panel and prints the text of each screen asked for.
// usage: node real-run.mjs <cwd> <plugin-dir> <lang> <out-file> <message>...
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { homedir } from 'node:os'

const [cwd, pluginDir, lang, out, ...messages] = process.argv.slice(2)
const args = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--plugin-dir', pluginDir, '--model', 'haiku']
if (lang === 'en') {
  const f = `${process.env.TMPDIR ?? '/var/tmp'}/panel-en-settings.json`
  writeFileSync(f, JSON.stringify({ pluginConfigs: { 'devkit-panel@inline': { options: { language: 'en' } } } }))
  args.push('--settings', f)
}
const child = spawn('claude', args, { cwd, stdio: ['pipe', 'pipe', 'inherit'] })
const log = []
const redact = s => s.split(cwd).join('<checkout>').split(homedir()).join('~')
const say = line => { log.push(redact(line)); }
let buffer = ''
let waiting = null
const events = []
child.stdout.on('data', d => {
  buffer += d
  let i
  while ((i = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, i); buffer = buffer.slice(i + 1)
    if (line.trim() === '') continue
    let e; try { e = JSON.parse(line) } catch { continue }
    events.push(e)
    if (process.env.RAW) say(`event ${line.length > 3000 ? line.slice(0, 3000) + ' …' : line}`)
    if (e.type === 'result' && waiting) { const w = waiting; waiting = null; w(e) }
  }
})
const send = text => new Promise(resolve => {
  waiting = resolve
  child.stdin.write(JSON.stringify({ type: 'user', message: { role: 'user', content: text } }) + '\n')
})
const textOf = e => typeof e.result === 'string' ? e.result : JSON.stringify(e)
const sleep = ms => new Promise(r => setTimeout(r, ms))

const t0 = Date.now()
say(`--- sent /devkit-panel (t=0)`)
say(textOf(await send('/devkit-panel')))
let landed = null
for (let n = 0; n < 240; n++) {
  const r = textOf(await send('/devkit-panel status'))
  if (!/Nada lido ainda|Nothing read yet|Atualizando…|Refreshing…|Updating…/.test(r) || n === 239) { landed = r; break }
  await sleep(1000)
}
say(`--- read landed after ${((Date.now() - t0) / 1000).toFixed(1)} s`)
for (const m of messages) {
  say(`--- sent ${m}`)
  say(textOf(await send(m)))
}
child.stdin.end()
await new Promise(r => child.on('close', r))
writeFileSync(out, log.join('\n') + '\n')
