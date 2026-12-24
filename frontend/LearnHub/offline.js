// Build a standalone local preview. This file is never used by live mode.
import fs from 'node:fs'
import { build } from 'vite'
const dir = '.preview'
await build({ mode: 'demo', build: { outDir: dir } })
const asset = (name) =>
  'data:' +
  (name.endsWith('png') ? 'image/png' : 'font/woff2') +
  ';base64,' +
  fs.readFileSync(dir + name).toString('base64')
const files = fs.readdirSync(dir + '/assets/')
function read(ext) {
  return fs.readFileSync(
    dir + '/assets/' + files.find((f) => f.endsWith(ext)),
    'utf8',
  )
}
const css = read('.css').replace(/\/assets\/[\w.-]+\.woff2/g, asset)
const js = read('.js')
  .replaceAll('/course.png', asset('/course.png'))
  .replace(/<\/script/gi, '<\\/script')
fs.writeFileSync(
  'Open-Demo.html',
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LearnHub Demo</title><style>' +
    css +
    '</style><div id="root"></div><script type="module">' +
    js +
    '</script></html>',
)
fs.rmSync(dir, { recursive: true, force: true })
