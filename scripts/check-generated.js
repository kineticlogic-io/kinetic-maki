// Rebuilds the guide in docs/ and fails when the result differs from what is committed.
import { execFileSync, spawnSync } from 'node:child_process'

const GENERATED = [':(glob)docs/*.html', 'docs/assets', 'docs/icon.svg']

const run = spawnSync('npm', ['run', 'docs'], { stdio: 'inherit', shell: true })
if (run.status !== 0) process.exit(run.status ?? 1)

const changed = execFileSync('git', ['status', '--porcelain', '--', ...GENERATED], { encoding: 'utf8' }).trim()
if (changed) {
  console.error(`The built guide is out of date. Run npm run docs and commit the result:\n${changed}`)
  process.exit(1)
}
console.log('The built guide is up to date.')
