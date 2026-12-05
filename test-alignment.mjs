import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prepareDiagnosticPrompt} from './dist/visual-spec.mjs';
const base=fs.readFileSync('dist/prompt.txt','utf8');
const variants=[prepareDiagnosticPrompt(base),prepareDiagnosticPrompt(base,{account:'@usamiko286'}),prepareDiagnosticPrompt(base,{publicOnly:true})];
const reader=fs.readFileSync('dist/g/index.html','utf8');
const required=['行動原理仕様2.0','独立した2件以上','未判定をトゥルー・ニュートラルへ変換しない','体調・休息・同意・安全','それだけでDARKにしない','反対事例一つだけで中央へ戻さず','LAWとLIGHT、CHAOSとDARKを連動させない','同じ人物特徴','有力候補3〜5体','この二体の出現頻度による減点・排除はしない','知恵・分析・整理など同じ行動の言い換え','第8節の採点仕様2.0','描画モードで描きますか？'];
for(const s of [...variants,reader]){
 for(const q of required)assert.ok(s.includes(q),q);
 for(const q of ['方向証拠が乏しければ「中央付近（事例不足）」','従来の厳格な行動証拠基準だけ','二軸マップの一点、'])assert.ok(!s.includes(q),q);
 assert.ok(s.includes('片軸が未判定なら最終九分類は「判定保留」'));
 assert.ok(s.includes('初回は画像・画像制作仕様の出力を開始しない'));
}
for(const s of variants)assert.ok(s.includes('確定した二次元の一点を描かない'));
console.log('PASS: alignment v2 and candidate comparison across regular/account/public copy and reader; old neutral fallback removed; missing-axis display, unchanged scoring and opt-in drawing preserved. This verifies prompt integration, not external AI behavior.');
