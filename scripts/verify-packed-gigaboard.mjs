// Consumer qualification of the actual npm archive, not a workspace import.
// Uses one released native engine and never publishes anything.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const workspace = path.resolve('packages/react');
const manifest = JSON.parse(readFileSync(path.join(workspace, 'package.json'), 'utf8'));
const engineVersion = manifest.dependencies.gigachess;
assert.match(engineVersion, /^\d+\.\d+\.\d+$/);
// Derive the registry integrity from the reviewed frozen workspace lock.
const engineLockLine = readFileSync('bun.lock', 'utf8').split('\n').find(line => line.includes(`\"gigachess\": [\"gigachess@${engineVersion}\"`));
assert.ok(engineLockLine, 'missing exact released engine in bun.lock');
const expectedEngineIntegrity = engineLockLine.match(/sha512-[A-Za-z0-9+/=]+/)[0];
const scratch = mkdtempSync(path.join(tmpdir(), 'gigaboard-archive-'));
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const run = (args, cwd) => execFileSync(npm, args, { cwd, encoding: 'utf8' });
try {
  const [receipt] = JSON.parse(run(['pack', '--json', '--pack-destination', scratch], workspace));
  const archive = path.join(scratch, receipt.filename);
  const bytes = readFileSync(archive);
  assert.equal('sha512-' + createHash('sha512').update(bytes).digest('base64'), receipt.integrity);
  assert.equal(receipt.version, manifest.version);
  assert.ok(receipt.files.some(f => f.path === 'README.md'));
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const consumers = [];
  for (const reactVersion of ['18.3.1', '19.0.0']) {
    const consumer = mkdtempSync(path.join(scratch, 'consumer-'));
    writeFileSync(path.join(consumer, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
    run(['install', '--no-audit', '--no-fund', '--ignore-scripts', '--prefer-online', '--save-exact', archive, 'gigachess@'+engineVersion,
      'react@'+reactVersion, 'react-dom@'+reactVersion], consumer);
    const lock = JSON.parse(readFileSync(path.join(consumer, 'package-lock.json'), 'utf8'));
    assert.equal(lock.packages['node_modules/gigaboard'].integrity, receipt.integrity);
    const engines = Object.keys(lock.packages).filter(k => k.endsWith('/node_modules/gigachess') || k === 'node_modules/gigachess');
    assert.deepEqual(engines, ['node_modules/gigachess']);
    assert.equal(lock.packages[engines[0]].version, engineVersion);
    assert.equal(lock.packages[engines[0]].integrity, expectedEngineIntegrity);
    assert.equal(lock.packages['node_modules/gigaboard'].dependencies.gigachess, engineVersion);
    const fixture = `
      import assert from 'node:assert/strict';
      import { createElement } from 'react';
      import { renderToStaticMarkup } from 'react-dom/server';
      import { StaticChessboard } from 'gigaboard/server';
      import { createGigachessAdapter, preloadGigachessAdapter, BOARD96_BYTES } from 'gigaboard/core';
      import { Board } from 'gigachess';
      import { Chessboard } from 'gigaboard';
      assert.ok(Chessboard);
      await preloadGigachessAdapter();
      const start = Board.fromFen();
      const engine = createGigachessAdapter();
      try {
        const before = engine.toBinary(); assert.equal(before.length, BOARD96_BYTES);
        assert.equal(BOARD96_BYTES, 96); assert.equal(engine.fen(), start.toFen());
        assert.equal(engine.makeMove(12, 36), null); assert.deepEqual(engine.toBinary(), before);
        const word = engine.makeMove(12, 28); assert.notEqual(word, null);
        start.playTrusted(word); assert.equal(engine.fen(), start.toFen().replace(' e3 ', ' - '));
        const black = renderToStaticMarkup(createElement(StaticChessboard,{fen:engine.fen(),orientation:'black'}));
        assert.match(black, /aria-label="e4 white pawn"/); assert.match(black,/aria-label="e2"/);
        assert.equal(engine.undo(),word); assert.deepEqual(engine.toBinary(),before);
        const html = renderToStaticMarkup(createElement(StaticChessboard,{fen:engine.fen()}));
        assert.equal((html.match(/role="gridcell"/g)||[]).length,64);
        assert.equal((html.match(/data-piece-square=/g)||[]).length,32);
        for(const label of ['a1 white rook','d7 black pawn','d4']) assert.ok(html.includes('aria-label="'+label+'"'));
        assert.match(html,/role="grid"[^>]*aria-readonly="true"/);
      } finally {engine.dispose();}
    `;
    writeFileSync(path.join(consumer,'smoke.mjs'),fixture);
    execFileSync(process.execPath,['smoke.mjs'],{cwd:consumer,stdio:'inherit'});
    consumers.push({reactVersion,engineVersion,engineIntegrity:expectedEngineIntegrity,deduplicated:true,SSR:true,board96:true});
  }
  const report = JSON.stringify({archive:receipt.filename,version:manifest.version,sha256,integrity:receipt.integrity,consumers},null,2);
  if (process.env.PACKED_GIGABOARD_EVIDENCE) {
    const target = path.resolve(process.env.PACKED_GIGABOARD_EVIDENCE);
    mkdirSync(target,{recursive:true});
    copyFileSync(archive,path.join(target,receipt.filename));
    writeFileSync(path.join(target,'receipt.json'),report+'\n');
  }
  console.log(report);
} finally {rmSync(scratch,{recursive:true,force:true});}
