// Run after updating the vendored font or icons. Pages serves the checked-in files.
import { readFile, writeFile, copyFile } from 'node:fs/promises'

const icons = `mic sun moon settings house chart-no-axes-column bookmark book-open
image messages-square calendar-days calendar-range audio-lines clock-3 layers file-text
play shuffle arrow-left chevron-right chevron-up check rotate-ccw-clock arrow-up-right
flame x download upload plus pencil copy external-link repeat-2 volume-2 smartphone
notebook-pen skip-forward square circle-play trash book-bookmark`.split(/\s+/)
const nodes = JSON.parse(await readFile('node_modules/lucide-static/icon-nodes.json'))
const symbols = icons.map((name) => {
  if (!nodes[name]) throw Error(name)
  const paths = nodes[name]
    .map(
      ([tag, attrs]) =>
        '<' +
        tag +
        Object.entries(attrs)
          .map(([k, v]) => ' ' + k + '="' + v + '"')
          .join('') +
        '/>',
    )
    .join('')
  return '  <symbol viewBox="0 0 24 24" id="' + name + '">' + paths + '</symbol>'
})
await writeFile(
  'assets/icons.svg',
  '<svg xmlns="http://www.w3.org/2000/svg">\n' + symbols.join('\n') + '\n</svg>\n',
)
await copyFile('node_modules/lucide-static/LICENSE', 'assets/lucide-license.txt')
await copyFile(
  'node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2',
  'assets/pretendard.woff2',
)
const license = await readFile('node_modules/pretendard/dist/LICENSE.txt', 'utf8')
await writeFile('assets/pretendard-license.txt', license.replace(/[ \t]+$/gm, ''))
