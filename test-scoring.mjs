import assert from 'node:assert/strict';
import fs from 'node:fs';
import {prepareDiagnosticPrompt} from './dist/visual-spec.mjs';
// Audit-only reference arithmetic; site remains a copy-and-use prompt distributor.
const weights=[20,20,25,25,10];
function evaluate(values,events=3){
 if(values.length!==5||values.some(x=>x!==null&&(!Number.isInteger(x)||x<0||x>4)))throw Error('invalid stage');
 if(events<3||values.includes(null))return {level:null,rank:null};
 const total=values.reduce((n,x,i)=>n+x*weights[i],0),level=Math.max(1,Math.min(99,Math.floor(total/4+.5)));
 const rank=[[95,'SSS'],[80,'SS'],[65,'S'],[55,'A+'],[45,'A'],[35,'A−'],[25,'B'],[15,'C'],[5,'D'],[1,'E']].find(([n])=>level>=n)[1];return {total,level,rank};
}
const found={},levels=new Set();let count=0;
for(let n=0;n<3125;n++){
 let k=n;const v=Array.from({length:5},()=>{let x=k%5;k=Math.floor(k/5);return x});
 const r=evaluate(v);assert(r.level>=1&&r.level<=99);assert.deepEqual(r,evaluate([...v]));levels.add(r.level);found[r.level]??=v;
 // Independent integer rounding oracle and component-wise monotonicity.
 assert.equal(r.level,Math.max(1,Math.min(99,Math.floor((r.total+2)/4))));
 for(let i=0;i<5;i++)if(v[i]<4){let w=[...v];w[i]++;assert(evaluate(w).level>=r.level)}count++;
}
for(const lv of [84,85,86])assert.equal(evaluate(found[lv]).level,lv);
assert.deepEqual(evaluate([4,4,null,4,4]),{level:null,rank:null});assert.equal(evaluate([4,4,4,4,4],2).level,null);assert.equal(evaluate([4,4,4,4,4]).level,99);assert.equal(evaluate([0,0,0,0,0]).level,1);assert.throws(()=>evaluate([4,4,4,4,4.1]));
const prompt=prepareDiagnosticPrompt(fs.readFileSync('dist/prompt.txt','utf8'));
assert(!prompt.includes('SS→Lv.85'));assert(!prompt.includes('固定換算を維持'));
for(const phrase of ['採点仕様2.0','20A＋20B＋25C＋25D＋10E','max(1,min(99,floor(T÷4＋0.5)))','件数の累積点ではなく','未言及・閲覧不能・情報不足はN/A','旧固定換算のLvとは直接比較しない'])assert(prompt.includes(phrase));
const report={status:'PASS',stageCombinations:count,distinctLevels:levels.size,examples:[84,85,86].map(level=>({stages:found[level],...evaluate(found[level])})),limits:'Numerical and prompt-path tests only. No cross-provider AI interpretation calibration.'};
fs.writeFileSync('scoring-test-results.json',JSON.stringify(report,null,2)+'\n');console.log(report);

assert.deepEqual(evaluate([4,3,4,3,3]),{total:345,level:86,rank:'SS'});
