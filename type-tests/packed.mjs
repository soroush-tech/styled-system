// Proves the types from the packed tarball, the way a consumer meets them: the tarball is
// unpacked into a node_modules, a library is built to declarations against it (declarations are
// all an app of that library ever sees), and each app program is checked with `skipLibCheck:
// false`. The apps are the folders of this directory, so the same files prove the source and the
// tarball. Run it after `pnpm build`.
import { execFileSync } from 'node:child_process'
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = dirname(here)
const tsc = join(root, 'node_modules', 'typescript', 'lib', 'tsc.js')

// What the registered program may cost to check (types and instantiations). #4's strict types cost
// 37855 types and 21725 instantiations on its in-repo fixture; the budget is 20% over that.
const budget = { types: 45000, instantiations: 26000 }

const compilerOptions = {
  target: 'ES2022',
  lib: ['ES2023'],
  module: 'ESNext',
  moduleResolution: 'bundler',
  verbatimModuleSyntax: true,
  moduleDetection: 'force',
  strict: true,
  skipLibCheck: false,
  types: [],
}

// The programs run from where they are installed, never found through PATH: pnpm is the one that
// started this script, and tar is the system's own.
const pnpmCli = process.env.npm_execpath
if (!pnpmCli) throw new Error('run it through pnpm: pnpm check:packed-types')
const tar =
  process.platform === 'win32'
    ? join(process.env.SystemRoot ?? String.raw`C:\Windows`, 'System32', 'tar.exe')
    : '/usr/bin/tar'

const work = mkdtempSync(join(tmpdir(), 'styled-system-packed-'))
const modules = join(work, 'node_modules')
const run = (args, cwd) => {
  try {
    return execFileSync(process.execPath, [tsc, ...args], { cwd, encoding: 'utf8' })
  } catch (error) {
    throw new Error(`tsc ${args.join(' ')}\n${error.stdout}${error.stderr}`, { cause: error })
  }
}
const write = (path, value) => {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, typeof value === 'string' ? value : JSON.stringify(value))
}

try {
  // 1. The tarball of the package, unpacked where a consumer's package manager would put it.
  const script = /\.[cm]?js$/.test(pnpmCli)
  execFileSync(
    script ? process.execPath : pnpmCli,
    [...(script ? [pnpmCli] : []), 'pack', '--pack-destination', work],
    { cwd: root, stdio: 'pipe' }
  )
  const tarball = readdirSync(work).find((name) => name.endsWith('.tgz'))
  const target = join(modules, '@soroush.tech', 'styled-system')
  mkdirSync(target, { recursive: true })
  // relative to `work`: a drive letter in `-C` is read as a host by some builds of tar
  execFileSync(tar, ['-xzf', tarball, '-C', relative(work, target), '--strip-components=1'], {
    cwd: work,
  })
  cpSync(join(root, 'node_modules', 'csstype'), join(modules, 'csstype'), {
    recursive: true,
    dereference: true,
  })

  // 2. The library, built to declarations with no app registered.
  const libSource = join(work, 'library-source')
  cpSync(join(here, 'library', 'library.ts'), join(libSource, 'library', 'library.ts'))
  cpSync(join(here, 'shared'), join(libSource, 'shared'), { recursive: true })
  write(join(libSource, 'tsconfig.json'), {
    compilerOptions: {
      ...compilerOptions,
      declaration: true,
      emitDeclarationOnly: true,
      outDir: join(modules, 'test-library'),
      rootDir: libSource,
    },
    include: ['.'],
  })
  run(['-p', libSource], libSource)
  write(join(modules, 'test-library', 'package.json'), {
    name: 'test-library',
    type: 'module',
    types: 'library/library.d.ts',
  })
  const declarations = readFileSync(
    join(modules, 'test-library', 'library', 'library.d.ts'),
    'utf8'
  )
  if (!declarations.includes('SpaceProps') || declarations.includes('huge')) {
    throw new Error(
      `the library's declarations must name the props, not inline them:\n${declarations}`
    )
  }

  // 3. Each app program. A library's register is the built one, not the source.
  const apps = ['unregistered', 'registered', 'strict', 'per-scale', 'library', 'library-override']
  cpSync(join(here, 'shared'), join(work, 'apps', 'shared'), { recursive: true })
  for (const app of apps) {
    const dir = join(work, 'apps', app)
    cpSync(join(here, app), dir, { recursive: true })
    rmSync(join(dir, 'tsconfig.json'), { force: true })
    rmSync(join(dir, 'library.ts'), { force: true })
    try {
      const register = join(dir, 'register.ts')
      const text = readFileSync(register, 'utf8')
      write(register, text.replace(/'(\.\.\/library\/library|\.\/library)'/, "'test-library'"))
    } catch {
      // the folder has no register of its own
    }
    const props = join(dir, 'props.test-d.ts')
    write(
      props,
      readFileSync(props, 'utf8').replace(
        /'(\.\.\/library\/library|\.\/library)'/,
        "'test-library'"
      )
    )
    write(join(dir, 'tsconfig.json'), {
      compilerOptions: { ...compilerOptions, noEmit: true },
      include: ['.'],
    })
    const out = run(['-p', dir, '--extendedDiagnostics'], dir)
    const count = (name) => Number(new RegExp(String.raw`${name}:\s+(\d+)`).exec(out)?.[1])
    const types = count('Types')
    const instantiations = count('Instantiations')
    console.log(`${app}: ok (${types} types, ${instantiations} instantiations)`)
    if (app === 'registered' && (types > budget.types || instantiations > budget.instantiations)) {
      throw new Error(`the registered program costs more than its budget ${JSON.stringify(budget)}`)
    }
  }
} finally {
  rmSync(work, { recursive: true, force: true })
}
