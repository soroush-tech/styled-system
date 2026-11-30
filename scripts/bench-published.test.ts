import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { groups } from '../bench/inputs'

const script = resolve(__dirname, 'bench-published.mjs')
const root = resolve(__dirname, '..')
const cwd = process.cwd()
let dir: string

const run = async (version: string, versions: string[], status = 200, output = true) => {
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'pkg' }))
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: status === 200,
      status,
      json: async () => ({ versions: Object.fromEntries(versions.map((v) => [v, {}])) }),
    }))
  )
  vi.stubEnv('VERSION', version)
  vi.stubEnv('GITHUB_OUTPUT', output ? join(dir, 'output') : '')
  vi.resetModules()
  const log = vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(process, 'exit').mockImplementation(((code: number) => {
    throw new Error(`exit ${code}`)
  }) as never)
  const result = await import(script).then(
    () => 'ok',
    (e: Error) => e.message
  )
  return { result, log }
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'bench-'))
  process.chdir(dir)
})

afterEach(() => {
  process.chdir(cwd)
  rmSync(dir, { recursive: true, force: true })
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

it('benches the version against the highest stable one below it, in both builds', async () => {
  const versions = ['6.0.3', '5.9.0', '6.0.2', '6.1.0-alpha.0', '6.2.0', '6.1.0']
  const { result } = await run('6.1.0-rc.1', versions)
  expect(result).toBe('ok')
  expect(readFileSync(join(dir, 'output'), 'utf8')).toBe('previous=6.0.3\n')
  const file = readFileSync(join(dir, 'bench-published', 'space-esm.bench.ts'), 'utf8')
  expect(file).toContain("published('space', 'space', 'mjs', 'pkg', '6.0.3', '6.1.0-rc.1')")
  expect(readFileSync(join(dir, 'bench-published', 'core-media-cjs.bench.ts'), 'utf8')).toContain(
    "published('core-media', 'core', 'cjs',"
  )
})

it('writes nothing when no stable version is below', async () => {
  const { result, log } = await run('6.0.0', ['6.0.0', '6.0.1'])
  expect(result).toBe('ok')
  expect(existsSync(join(dir, 'bench-published'))).toBe(false)
  expect(log.mock.calls[0][0]).toContain('nothing to compare')
})

it('fails when the registry does not answer', async () => {
  expect((await run('6.0.0', [], 503)).result).toBe('exit 1')
})

it('runs without a $GITHUB_OUTPUT', async () => {
  expect((await run('6.1.0', ['6.0.3'], 200, false)).result).toBe('ok')
})

it('has a bench file in the repository for every group and build', () => {
  for (const group of Object.keys(groups)) {
    const subpath = group.startsWith('core-') ? 'core' : group
    for (const [format, ext] of [
      ['cjs', 'cjs'],
      ['esm', 'mjs'],
    ]) {
      const file = readFileSync(join(root, 'bench', `${group}-${format}.bench.ts`), 'utf8')
      expect(file).toContain(`'../dist/${subpath}.${ext}'`)
      expect(file).toContain(`'../.bench-baseline/dist/${subpath}.${ext}'`)
      expect(file).toContain(`compare('${group}',`)
    }
  }
})
