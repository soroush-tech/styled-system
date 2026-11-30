// The most recently published prerelease (`-alpha.N` or `-rc.N`, by publish time on npm) of the
// version package.json holds, for the bench job of ci.yml. Prints `version=<it>` to $GITHUB_OUTPUT,
// and nothing when there is none - the steps after it are skipped then.
//
//   node scripts/last-prerelease.mjs
import { appendFileSync, readFileSync } from 'node:fs'

const REGISTRY = 'https://registry.npmjs.org'
const { name, version } = JSON.parse(readFileSync('package.json', 'utf8'))
const { GITHUB_OUTPUT } = process.env
const target = version.split('-')[0]

const response = await fetch(`${REGISTRY}/${name}`, { signal: AbortSignal.timeout(15_000) })
if (!response.ok) {
  console.error(`::error::The npm registry answered ${response.status} for ${name}`)
  process.exit(1)
}
const { time } = await response.json()
const escaped = target.replaceAll('.', String.raw`\.`)
const pattern = new RegExp(String.raw`^${escaped}-(alpha|rc)\.\d+$`)
const prereleases = Object.keys(time)
  .filter((v) => pattern.test(v))
  .sort((a, b) => Date.parse(time[b]) - Date.parse(time[a]))

if (prereleases.length === 0) {
  console.log(`::notice title=Bench::no alpha or rc of ${target} on npm - no prerelease case`)
} else {
  const [last] = prereleases
  console.log(`${name}: last prerelease of ${target} is ${last}`)
  if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `version=${last}\n`)
}
