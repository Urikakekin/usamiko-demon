import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {prepareDiagnosticPrompt} from '../../dist/visual-spec.mjs';
const base=execFileSync('git',['show','HEAD:dist/matching-rules.mjs'],{encoding:'utf8'});
const now=fs.readFileSync('dist/matching-rules.mjs','utf8');
const start=now.indexOf('【悪魔選定の確信度・探索終了規則：選定補足1】');
const end=now.indexOf('【本人の能力と原典情報の表示方針：先行する表示指定より優先】');
assert.ok(start>=0 && end>start);
assert.equal(now.slice(0,start)+now.slice(end),base);
const body=fs.readFileSync('dist/prompt.txt','utf8');
assert.equal(body,execFileSync('git',['show','HEAD:dist/prompt.txt'],{encoding:'utf8'}));
for(const options of [{},{account:'@usamiko286'},{publicOnly:true}]){
 const prompt=prepareDiagnosticPrompt(body,options);
 for(const term of ['選定補足1','確信度の高さだけで順位を入れ替えない','追加探索を一度','拡張未実施','今回確認できた候補では','悪魔の画像生成は起動しない','描画モードで描きますか？'])assert.ok(prompt.includes(term),term);
}
assert.ok(fs.readFileSync('dist/g/index.html','utf8').includes('選定補足1'));
console.log('PASS: additive selection-only change; canonical evaluation unchanged; ordinary/account/public copy and reader retain selection supplement and image gate. Semantic AI execution not tested.');
