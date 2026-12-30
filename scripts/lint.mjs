import ts from 'typescript';
import { readdir, readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

let failed = false;
for (const name of await readdir('src')) {
  if (!name.endsWith('.ts')) continue;
  const path = `src/${name}`;
  const source = ts.createSourceFile(path, await readFile(path, 'utf8'), ts.ScriptTarget.Latest, true);
  const visit = node => {
    if (node.kind === ts.SyntaxKind.AnyKeyword || ts.isAsExpression(node) || ts.isTypeAssertionExpression(node)) {
      console.error(`${path}: explicit any and type assertions are prohibited`);
      failed = true;
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}
const browserCode = await readFile('public/app.js', 'utf8');
if (/\.innerHTML\s*=|insertAdjacentHTML|\beval\s*\(/.test(browserCode)) {
  console.error('Unsafe browser rendering found');
  failed = true;
}
const syntax = spawnSync(process.execPath, ['--check', 'public/app.js'], { stdio: 'inherit' });
if (syntax.status !== 0) failed = true;
if (failed) process.exitCode = 1;
else console.log('Lint passed: TypeScript assertion/any rules, browser DOM safety, JavaScript syntax.');
