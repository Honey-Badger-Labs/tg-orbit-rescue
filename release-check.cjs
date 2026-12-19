// Run from the repository root with Node 22+. No network, credentials or deployment.
const fs = require('node:fs')
const path = require('node:path')
const {Script} = require('node:vm')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')
const config = {assets:{directory:'dist'}}
const root = path.resolve(config.assets.directory)
assert.equal(root, path.resolve('dist'))
const manifest = {}
const files = fs.readdirSync(root,{recursive:true}).sort()
for (const file of files) {
  const full = path.join(root,file)
  const stat = fs.lstatSync(full)
  assert(!stat.isSymbolicLink(), 'Unexpected link '+file)
  if(stat.isDirectory()) continue
  assert(stat.isFile() && stat.size > 0 && stat.size <= 25*1024*1024, 'Invalid asset size '+file)
  assert(/\.(html|js|webp|css|png|svg|ico|woff2|mp3|ogg|wav)$/i.test(file), 'Review file type before publishing '+file)
  const data = fs.readFileSync(full)
  if(file.endsWith('.js')) new Script(data.toString(), {filename:file})
  manifest[file] = createHash('sha256').update(data).digest('hex')
}
assert(Object.keys(manifest).length<=20000)
const html = fs.readFileSync(path.join(root,'index.html'),'utf8')
assert.match(html,/<meta\s+name=["']?viewport\b/i)
assert.match(html,/<title>[^<]+<\/title>/i)
const links = new Set()
// Keep external script tags but exclude HTML templates inside JavaScript.
const markup = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi,'$1</script>')
for(const [,tag,attrs] of markup.matchAll(/<(a|img|link|script|source)\b([^>]*)>/gi)){
  const attr = attrs.match(/\s(?:src|href)\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i)
  if(!attr) continue
  const url = new URL(attr[1]||attr[2]||attr[3], 'https://local.invalid/index.html')
  if(url.protocol==='data:')continue
  assert.equal(url.protocol,'https:',url.href)
  if(url.hostname==='local.invalid'){
    assert(Object.hasOwn(manifest,decodeURIComponent(url.pathname.slice(1))), 'Missing '+url.href)
  } else if(tag==='a') links.add(url.href)
}
for(const [,body] of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)){
  if(body.trim())new Script(body,{filename:'index.html'})
}
const shelf='https://honey-badger-labs.github.io/'
assert(links.has(shelf),'Missing main shelf link')
const hub=shelf+'tg-arcade/'
assert(links.has(hub),'Missing Arcade link')
for(const file of files.filter(x=>/\.(js|html)$/.test(x))){
 const body=fs.readFileSync(path.join(root,file),'utf8')
 assert(!body.includes('peppylace32.chatgpt.site'), 'Outdated site link in '+file)
}
console.log(Object.keys(manifest).length,'assets verified')
