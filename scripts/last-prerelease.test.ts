import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const script = resolve(__dirname, 'last-prerelease.mjs')
const cwd = process.cwd()
let dir: string

const run = async (version: string, time: Record<string, string>, status = 200, output = true) => {
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'pkg', version }))
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: status === 200, status, json: async () => ({ time }) }))
  )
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

const time = {
  created: '2026-01-01T00:00:00Z',
  '6.0.3': '2026-02-01T00:00:00Z',
  '6.1.0-alpha.0': '2026-03-01T00:00:00Z',
  '6.1.0-rc.0': '2026-04-01T00:00:00Z',
  '6.1.0-alpha.1': '2026-03-15T00:00:00Z',
  '6.10.0-rc.0': '2026-05-01T00:00:00Z',
  '6.2.0-alpha.0': '2026-06-01T00:00:00Z',
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'pre-'))
  process.chdir(dir)
})

afterEach(() => {
  process.chdir(cwd)
  rmSync(dir, { recursive: true, force: true })
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

it('picks the latest published alpha or rc of the target', async () => {
  expect((await run('6.1.0', time)).result).toBe('ok')
  expect(readFileSync(join(dir, 'output'), 'utf8')).toBe('version=6.1.0-rc.0\n')
})

it('reads the target of a prerelease version too, and prints without $GITHUB_OUTPUT', async () => {
  expect((await run('6.1.0-alpha.0', time, 200, false)).result).toBe('ok')
})

it('prints nothing when the target has no prerelease', async () => {
  const { result, log } = await run('6.3.0', time)
  expect(result).toBe('ok')
  expect(log.mock.calls[0][0]).toContain('no prerelease case')
})

it('fails when the registry does not answer', async () => {
  expect((await run('6.1.0', time, 503)).result).toBe('exit 1')
})
