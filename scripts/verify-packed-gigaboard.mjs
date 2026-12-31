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
  for (const name of ['eval-bar.js','eval-bar.cjs','eval-bar.d.ts','eval-bar.d.cts','eval-bar.css','eval-bar-css.d.ts','eval-bar-css.d.cts','notation.js','notation.cjs','notation.d.ts','notation.d.cts','notation-controller.js','notation-controller.cjs','notation-controller.d.ts','notation-controller.d.cts','notation.css','notation-css.d.ts','notation-css.d.cts','notation-editor.js','notation-editor.cjs','notation-editor.d.ts','notation-editor.d.cts']) assert.ok(receipt.files.some(f => f.path === 'dist/'+name),name);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const consumers = [];
  for (const reactVersion of ['18.3.1', '19.0.0']) {
    const consumer = mkdtempSync(path.join(scratch, 'consumer-'));
    writeFileSync(path.join(consumer, 'package.json'), JSON.stringify({ private: true, type: 'module' }));
    run(['install', '--no-audit', '--no-fund', '--ignore-scripts', '--prefer-online', '--save-exact', archive, 'gigachess@'+engineVersion,
      'react@'+reactVersion, 'react-dom@'+reactVersion, '@types/react@'+(reactVersion.startsWith('18')?'18.3.0':'19.0.0')], consumer);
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
      import { createRequire } from 'node:module';
      import { renderToStaticMarkup } from 'react-dom/server';
      import { StaticChessboard } from 'gigaboard/server';
      import { createGigachessAdapter, preloadGigachessAdapter, BOARD96_BYTES } from 'gigaboard/core';
      import { Board } from 'gigachess';
      import { Chessboard } from 'gigaboard';
      import { EvalBar } from 'gigaboard/eval-bar';
      import { Notation, MoveContext } from 'gigaboard/notation';
      import { NotationEditor } from 'gigaboard/notation-editor';
      import { createNotationController } from 'gigaboard/notation-controller';
      assert.ok(Chessboard);
      const require = createRequire(import.meta.url);
      const CommonJsEvalBar = require('gigaboard/eval-bar').EvalBar;
      assert.ok(CommonJsEvalBar);
      const evalProps={evaluation:{kind:'cp',value:125},orientation:'black',direction:'horizontal'};
      const htmlEval=renderToStaticMarkup(createElement(EvalBar,evalProps));
      assert.equal(htmlEval,renderToStaticMarkup(createElement(CommonJsEvalBar,evalProps)));
      assert.match(htmlEval,/aria-label="White advantage: 1.25 pawns"/);
      assert.match(htmlEval,/data-white-share="0.65625"/);
      assert.doesNotMatch(htmlEval,/aria-live|tabindex/);
      assert.match(renderToStaticMarkup(createElement(EvalBar,{evaluation:null})),/Evaluation unavailable/);
      const graph={revision:'r1',rootId:'r',startingSide:'black',startingFullmove:37,nodes:[{id:'r',parentId:null,children:['a','b']},{id:'a',parentId:'r',children:[],san:'Kh7'},{id:'b',parentId:'r',children:[],san:'Kg8'}]};
      const controller=createNotationController(graph);
      const commonController=require('gigaboard/notation-controller').createNotationController(graph);
      const props={controller,selectedId:'a',onSelect:()=>{}};
      const commonProps={...props,controller:commonController};
      const score=renderToStaticMarkup(createElement(Notation,props));
      assert.equal(score,renderToStaticMarkup(createElement(require('gigaboard/notation').Notation,commonProps)));
      assert.match(score,/aria-label="37... Kh7"/);
      assert.match(score,/aria-current="true"/);
      assert.match(score,/Variation 1 of 1, 37... Kg8/);
      assert.doesNotMatch(score,/aria-live/);
      const context=renderToStaticMarkup(createElement(MoveContext,props));
      assert.equal(context,renderToStaticMarkup(createElement(require('gigaboard/notation').MoveContext,commonProps)));
      assert.match(context,/Last move/);
      assert.match(context,/37... Kh7/);
      assert.match(context,/Next moves/);
      assert.doesNotMatch(context,/Previous move|37... Kg8/);
      const editProps={controller,onSelect:()=>{},onAction:()=>{}};
      const ssrWarnings=[];
      const originalError=console.error;
      const originalWarn=console.warn;
      try {
        console.error=(...args)=>ssrWarnings.push(args.map(String).join(' '));
        console.warn=(...args)=>ssrWarnings.push(args.map(String).join(' '));
        const editorHTML=renderToStaticMarkup(createElement(NotationEditor,editProps,createElement(Notation,props)));
        assert.equal(editorHTML,renderToStaticMarkup(createElement(require('gigaboard/notation-editor').NotationEditor,{...editProps,controller:commonController},createElement(require('gigaboard/notation').Notation,commonProps))));
        assert.match(editorHTML,/37... Kh7/);
      } finally {
        console.error=originalError;
        console.warn=originalWarn;
      }
      assert.deepEqual(ssrWarnings, [], 'editor SSR must not emit warnings (ESM/CJS)');
      assert.equal(commonController.get('a').number,37);
      controller.append({previousRevision:'r1',revision:'r2',parentId:'a',nodes:[{id:'c',san:'Qf5'}]});
      assert.equal(controller.get('c').number,38);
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
    writeFileSync(path.join(consumer,'eval-consumer.tsx'), "import { EvalBar, type Evaluation } from 'gigaboard/eval-bar';\nimport 'gigaboard/eval-bar.css';\nimport 'gigaboard/notation.css';\nimport { Notation, MoveContext } from 'gigaboard/notation';\nimport { NotationEditor } from 'gigaboard/notation-editor';\nimport { type NotationGraph, createNotationController } from 'gigaboard/notation-controller';\nconst g: NotationGraph = {revision:'r',rootId:'r',startingSide:'black',startingFullmove:1,nodes:[{id:'r',parentId:null,children:[]}]};\nconst c=createNotationController(g);\nconst notation: Parameters<typeof Notation>[0]={controller:c,selectedId:'r',onSelect:()=>{}};\nconst context: Parameters<typeof MoveContext>[0]=notation;\nconst editor: Parameters<typeof NotationEditor>[0]={controller:c,onSelect:()=>{},onAction:()=>{},children:null};\nconst score: Evaluation = {kind:'mate',value:-3};\nexport const view = <EvalBar evaluation={score} orientation='black' direction='horizontal' />;\n");
    execFileSync(process.execPath,[path.resolve(workspace,'../../node_modules/typescript/bin/tsc'),'--strict','--noEmit','--jsx','react-jsx','--module','NodeNext','--moduleResolution','NodeNext','--target','ES2022','--lib','ES2022,DOM','--skipLibCheck','--noUncheckedSideEffectImports','eval-consumer.tsx'],{cwd:consumer,stdio:'inherit'});
    writeFileSync(path.join(consumer,'eval-consumer.cts'), "import { EvalBar, type Evaluation } from 'gigaboard/eval-bar';\nimport 'gigaboard/eval-bar.css';\nimport 'gigaboard/notation.css';\nimport { Notation, MoveContext } from 'gigaboard/notation';\nimport { NotationEditor } from 'gigaboard/notation-editor';\nimport { type NotationGraph, createNotationController } from 'gigaboard/notation-controller';\nconst g: NotationGraph = {revision:'r',rootId:'r',startingSide:'black',startingFullmove:1,nodes:[{id:'r',parentId:null,children:[]}]};\nconst c=createNotationController(g);\nconst notation: Parameters<typeof Notation>[0]={controller:c,selectedId:'r',onSelect:()=>{}};\nconst context: Parameters<typeof MoveContext>[0]=notation;\nconst editor: Parameters<typeof NotationEditor>[0]={controller:c,onSelect:()=>{},onAction:()=>{},children:null};\nconst score: Evaluation = {kind:'cp',value:20};\nexport const props: Parameters<typeof EvalBar>[0] = { evaluation: score };\n");
    execFileSync(process.execPath,[path.resolve(workspace,'../../node_modules/typescript/bin/tsc'),'--strict','--noEmit','--module','NodeNext','--moduleResolution','NodeNext','--target','ES2022','--lib','ES2022,DOM','--skipLibCheck','--noUncheckedSideEffectImports','eval-consumer.cts'],{cwd:consumer,stdio:'inherit'});
    consumers.push({reactVersion,engineVersion,engineIntegrity:expectedEngineIntegrity,deduplicated:true,SSR:true,board96:true,evalBar:true,evalBarCommonJS:true,evalBarTypes:true,evalBarCommonJSTypes:true,notationSSR:true,notationCommonJS:true,notationTypes:true,notationCommonJSTypes:true,notationEditorSSR:true,notationEditorSSRWarnings:0,notationEditorTypes:true});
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
