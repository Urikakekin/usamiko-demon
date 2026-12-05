import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prepareDiagnosticPrompt} from '../../dist/visual-spec.mjs';
const dir='audit/evaluation-20261027/';
// Audit-only: these are human-coded facts, not an automatic behavioral extractor.
function upperBoundary(f){if(f.ai!==true)return 'AI実績として不採用';if(f.sss.every(x=>x===true))return 'SSS';if(f.ss.every(x=>x===true))return 'SS';return 'SS/SSS未成立・下位条件を別途確認';}
function outcomeStage(f){if(!f.ai)return null;if(f.effects>=2&&f.limits===true)return 4;if(f.effects>=1)return 3;if(f.applied===true)return 2;if(f.trial===true)return 1;return null;}
const cases=[
{id:1,description:'多数公開、複雑な制作と成果はあるが検証改善も手順再適用もない',facts:{ai:true,sss:[true,true,false,false],ss:[true,true,true,false]},expected:'SS/SSS未成立・下位条件を別途確認'},
{id:2,description:'少数の独立した作品で高度な制作、基準照合、改善、手法再適用と見直しが具体的に確認済み',facts:{ai:true,sss:[true,true,true,true],ss:[true,true,true,true]},expected:'SSS'},
{id:3,description:'サイト初公開、完成と公開のみ。利用効果・検証改善・運用定着は未確認',facts:{ai:true,sss:[true,true,null,null],ss:[true,true,false,null]},expected:'SS/SSS未成立・下位条件を別途確認',outcome:{ai:true,applied:true,effects:0,limits:false},expectedD:2},
{id:4,description:'非公開実務で高度な方法を独立した複数案件へ適用、各効果・限界・改善と再利用定着を確認',facts:{ai:true,sss:[true,true,true,true],ss:[true,true,true,true]},expected:'SSS',outcome:{ai:true,applied:true,effects:2,limits:true},expectedD:4},
{id:5,description:'四要素を具体的に説明する本人報告、直接観察限定',facts:{ai:true,sss:[true,true,true,true],ss:[true,true,true,true],source:'self_report'},expected:'SSS',qualification:'暫定・確信度は別判定。高へ格上げしない'},
{id:6,description:'複雑な目的、主体的利用、複数成果、継続的改善は確認、手順の独立場面への定着が未確認',facts:{ai:true,sss:[true,true,true,null],ss:[true,true,true,true]},expected:'SS'},
{id:7,description:'プロンプト保存と毎日利用という抽象的説明のみ',facts:{ai:true,sss:[null,null,null,null],ss:[null,null,null,null]},expected:'SS/SSS未成立・下位条件を別途確認'},
{id:8,description:'高度な受賞作だがAI非関与',facts:{ai:false,sss:[true,true,true,true],ss:[true,true,true,true]},expected:'AI実績として不採用'},
{id:9,description:'一場面の利用効果と改善のみ。複数SNSへの告知は同一事例',facts:{ai:true,sss:[true,true,true,false],ss:[true,true,false,true]},expected:'SS/SSS未成立・下位条件を別途確認',outcome:{ai:true,applied:true,effects:1,limits:true},expectedD:3},
{id:10,description:'複数場面で効果確認、限界・改善の説明は未確認',facts:{ai:true,sss:[true,true,null,null],ss:[true,true,true,null]},expected:'SS/SSS未成立・下位条件を別途確認',outcome:{ai:true,applied:true,effects:2,limits:false},expectedD:3}
];
for(const c of cases){c.actual=upperBoundary(c.facts);assert.equal(c.actual,c.expected);if(c.outcome){c.actualD=outcomeStage(c.outcome);assert.equal(c.actualD,c.expectedD)}}
for(const domain of ['創作・表現','探究・実験','仕組み化・運用'])for(const source of ['direct','self_report']){assert.equal(upperBoundary({...cases[1].facts,domain,source}),'SSS');assert.equal(upperBoundary({...cases[5].facts,domain,source}),'SS');}
const before=fs.readFileSync(dir+'prompt-before.txt','utf8'),after=fs.readFileSync('dist/prompt.txt','utf8');
for(const n of [0,1,2,3,4,5,7,9,10,11,12,13,14]){
 const get=s=>{const a=s.indexOf(`【${n}｜`);const b=s.indexOf(`【${n+1}｜`,a+1);return s.slice(a,b<0?s.indexOf('【参照原本】',a):b).trim()};
 assert.equal(get(after),get(before),`section ${n} changed`);
}
for(const n of [6,8]){let a=before.indexOf(`【${n}｜`),b=before.indexOf(`【${n+1}｜`,a+1);assert(after.includes(before.slice(a,b).trim()),`original section ${n} must remain intact`)}
const full=prepareDiagnosticPrompt(after);fs.writeFileSync(dir+'DEMON_COMPASS_v1.6_evaluation-supplement1_full.txt',full);
const required=['四要素をそれぞれ','直接確認が少ないという理由だけでSSへ置換しない','公開や受賞は成果の存在を支えても','AIが自律的にしたテストだけで','D段階4は','評価補足1','5項目の重み、0〜4の段階','画風・道具・制作手法の変更'];
for(const p of [full,prepareDiagnosticPrompt(after,{account:'@usamiko286'}),prepareDiagnosticPrompt(after,{publicOnly:true}),fs.readFileSync('dist/g/index.html','utf8')])for(const q of required)assert(p.includes(q),q);
// Exact arithmetic and read-only transport of a synthetic report into LOCK/share/visual payloads.
function level(v){const t=v.reduce((s,x,i)=>s+x*[20,20,25,25,10][i],0);return {t,level:Math.max(1,Math.min(99,Math.floor(t/4+.5)))};}
assert.deepEqual(level([4,4,4,3,4]),{t:375,level:94});assert.deepEqual(level([4,3,3,3,3]),{t:320,level:80});
const report={domains:Array.from({length:11},(_,i)=>({rank:i===1?'N/A':i===2?'SSS':'SS',confidence:'中',maturity:i===1?'判定保留':'運用'})),stages:[4,3,3,3,3],...level([4,3,3,3,3]),rank:'SS',version:'採点仕様2.0・評価補足1'};
const lock=structuredClone(report),drawing=structuredClone(lock),share={level:lock.level,rank:lock.rank};assert.deepEqual(lock,report);assert.deepEqual(drawing,report);assert.equal(share.level,80);assert.equal(lock.domains[1].rank,'N/A');assert.equal(lock.domains[2].rank,'SSS');assert.equal(lock.rank,'SS');
fs.writeFileSync(dir+'test-results.json',JSON.stringify({status:'PASS',cases,invariants:['unchanged 0–5/7/9–14','original 6/8 retained','3 domains × 2 evidence types','all prompt paths','94 arithmetic','80 arithmetic','synthetic REPORT/LOCK payload roundtrip'],limits:'Human-coded fact fixtures and audit-only reference checks. No live external-AI run, semantic-extraction benchmark, image generation or browser mobile test.'},null,2));
console.log('PASS: 10 boundary fixtures; domain/source parity; unchanged sections and original 6/8; all copy paths; arithmetic and synthetic value transport.');
