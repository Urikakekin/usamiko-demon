import assert from 'node:assert/strict';import fs from 'node:fs';import {prepareDiagnosticPrompt,drawQuestion} from './dist/visual-spec.mjs';
const canonical=fs.readFileSync('dist/prompt.txt','utf8'),copy=prepareDiagnosticPrompt(canonical),html=fs.readFileSync('dist/index.html','utf8'),app=fs.readFileSync('dist/app.mjs','utf8');
assert.equal(copy,canonical);
assert.ok(copy.includes('描画モードで描きますか？'));
assert.ok(!copy.includes('この診断結果を絵にしますか？'));
assert.ok(copy.includes('JSONやサイトへ戻すためのデータは出力しない'));
assert.ok(copy.includes('ARCANE INTELLIGENCE MINIMAL'));
assert.ok(!copy.includes('ペルソナ5'));
assert.ok(!copy.includes('赤・黒・白の高コントラスト')); 
assert.ok(copy.includes('11領域'));
assert.ok(copy.includes('再診断'));
assert.ok(!html.includes('type="file"'));
assert.ok(!html.includes('確定結果（LOCK）'));
assert.ok(!html.includes('検算して表示'));
assert.ok(!html.includes('withLock'));
assert.equal((html.match(/<button /g)||[]).length,2);
assert.ok(!app.includes('contract.txt'));
assert.ok(!app.includes('drawingHandoff'));
assert.ok(!app.includes('JSON.parse'));
for(const f of ['engine.mjs','charts.mjs','contract.txt','example-lock.json','example-report.txt'])assert.ok(!fs.existsSync('dist/'+f));

import {normalizeAccount,publicRequest,READER_URL,TAGS,SITE_URL} from './dist/social.mjs';
import vm from 'node:vm';
assert.equal(normalizeAccount('  @usamiko286 '),'@usamiko286');assert.equal(normalizeAccount('usamiko286'),'@usamiko286');assert.equal(normalizeAccount(''),'');
for(const value of ['bad/account','@','@@test','user name','あいう','https://x.com/test','1234567890123456','user\nname'])assert.throws(()=>normalizeAccount(value));assert.throws(()=>publicRequest(''));
const draft=publicRequest('abcdefghijklmno'),intent=new URL(draft.intent);assert.equal(intent.origin,'https://twitter.com');assert.equal(intent.searchParams.get('text'),draft.text);assert.equal(intent.searchParams.get('url'),READER_URL);assert.ok((draft.text+'\n'+draft.url).length<=140);assert.ok(draft.text.includes(TAGS));assert.equal([...draft.text.matchAll(/#/g)].length,2);
const specified=prepareDiagnosticPrompt(canonical,{account:'@usamiko286'});assert.ok(specified.includes('診断対象は依頼者本人が指定したXアカウント @usamiko286'));assert.ok(copy.includes('Xで結果をシェア（下書き）'));assert.ok(copy.includes('自動投稿しない'));assert.ok(copy.includes('保留のまま'));assert.ok(copy.includes('健康、非公開業務'));assert.ok(copy.includes(SITE_URL));
const reader=fs.readFileSync('dist/g/index.html','utf8');assert.ok(reader.includes('私的な会話や記憶を参照したと装わない'));assert.ok(reader.includes('AI活用11領域'));assert.ok(reader.includes('描画モードで描きますか？'));assert.ok(reader.includes('【14｜最終監査】'));assert.ok(reader.includes('Xで結果をシェア'));
let copied='',opened='',selected=false,focused=false,clipboardFails=false,fallbackOK=true;let timerCallback=null,timerMs=0;const elements={};for(const id of ['copy','copyStatus','manual','copyText','xAccount','askGrok','xStatus','copyToast','promptPreview','promptCount'])elements[id]={value:'',textContent:'',hidden:false,addEventListener(type,handler){this[type]=handler;},select(){selected=true},focus(){focused=true}};
const mockDocument={getElementById:id=>elements[id],execCommand:()=>fallbackOK,createElement:()=>({set href(v){opened=v},set target(v){},set rel(v){},click(){}})};
const code=app.replace(/^import .*;\n/gm,'');vm.runInNewContext(code,{prepareDiagnosticPrompt,normalizeAccount,publicRequest,document:mockDocument,navigator:{clipboard:{writeText:async value=>{if(clipboardFails)throw Error('clipboard unavailable');copied=value}}},fetch:async()=>({ok:true,text:async()=>canonical}),setTimeout:(fn,ms)=>{timerCallback=fn;timerMs=ms;return 1},clearTimeout:()=>{}});await new Promise(r=>setTimeout(r,0));
elements.xAccount.value='@usamiko286';await elements.copy.click();assert.equal(copied,specified);assert.equal(elements.copyToast.hidden,false);assert.match(elements.copyToast.textContent,/全文をコピーしました/);assert.match(elements.copyStatus.className,/success/);assert.equal(timerMs,6500);timerCallback();assert.equal(elements.copyToast.hidden,true);elements.xAccount.input();assert.equal(elements.promptPreview.value,specified);elements.askGrok.click();assert.equal(opened,publicRequest('@usamiko286').intent);assert.ok(elements.xStatus.textContent.includes('下書き'));
copied='';opened='';elements.xAccount.value='bad/account';await elements.copy.click();elements.askGrok.click();assert.equal(copied,'');assert.equal(opened,'');assert.ok(focused);assert.ok(!code.includes('localStorage'));assert.ok(!code.includes('sessionStorage'));
const example=`私の悪魔はトート／ライト・ロウ 診断Lv.70 ${TAGS}\n${SITE_URL}`;const resultLink='https://twitter.com/intent/tweet?text='+encodeURIComponent(example);assert.equal(new URL(resultLink).searchParams.get('text'),example);assert.ok(example.length<=140);
console.log(JSON.stringify({status:'PASS',scope:'canonical preservation; no result input; account validation; clipboard handlers; X drafts; complete /g/ reader; encoded sample result link',public_request_characters:(draft.text+'\n'+draft.url).length,sample_result_characters:example.length}));

// Copy compatibility path and complete failure never produce a success notice.
elements.xAccount.value='@usamiko286';clipboardFails=true;fallbackOK=true;selected=false;await elements.copy.click();assert.ok(selected);assert.match(elements.copyStatus.className,/success/);assert.equal(elements.manual.hidden,true);assert.equal(elements.copy.disabled,false);
fallbackOK=false;await elements.copy.click();assert.match(elements.copyStatus.className,/fail/);assert.equal(elements.manual.hidden,false);assert.equal(elements.copyText.value,specified);assert.ok(!elements.copyToast.textContent.includes('全文をコピーしました'));assert.equal(elements.copy.disabled,false);
assert.ok(html.includes('https://chatgpt.com/'));assert.ok(html.includes('https://grok.com/'));assert.ok(html.includes('https://gemini.google.com/'));assert.ok(html.includes('https://copilot.microsoft.com/'));assert.ok(html.includes('id="promptPreview" readonly'));
console.log('PASS: visible 6.5-second success toast, persistent inline notice, clipboard fallback, failure/manual-copy messaging, account-specific full preview, AI/support guidance.');
import {reportStyle} from './dist/report-style.mjs';
assert.ok(copy.includes(reportStyle));assert.ok(specified.includes(reportStyle));assert.ok(reader.includes('利用者に見せる診断文の書き方'));assert.ok(copy.includes('REPORTの必須項目00〜15をすべて保持'));assert.ok(copy.includes('確定キャラクターシート'));assert.ok(copy.includes('本人の申告やAIによる推測を確定事実へ言い換えない'));assert.ok(copy.includes('情報不足で未判定（N/A）'));assert.ok(copy.includes('文章の見栄えで人物評価や二軸の採点を変えない'));
console.log('PASS: plain-language report instructions in regular/account/public-reader prompts; required fields and scoring preserved.');

import {matchingRules} from './dist/matching-rules.mjs';
for(const prepared of [copy,specified,prepareDiagnosticPrompt(canonical,{publicOnly:true})]){
 assert.ok(prepared.includes(matchingRules));
 for(const phrase of ['「行動と特徴の対応」','「この一体を選んだ決め手」','「合わない部分と、その重要性」','候補比較は未完了','本人にはない','欠点を作らない','属性名の一致・不一致だけで悪魔候補を加点・減点・除外しない','相性がよい証拠として使わない','高位悪魔を優遇しない'])assert.ok(prepared.includes(phrase));
}
assert.ok(reader.includes('行動と特徴の対応'));assert.ok(reader.includes('この一体を選んだ決め手'));assert.ok(reader.includes('合わない部分と、その重要性'));
console.log('PASS: all copy/reader variants require 3-part selection explanation; preserve rank/level and uncertainty rules; separate original alignment from personal axes.');

for(const prepared of [copy,specified,prepareDiagnosticPrompt(canonical,{publicOnly:true})]){ for(const phrase of ["原典の能力値・スキル一覧は表示しない", "REPORT・LOCKにも原典能力値・原典スキル一覧を転記しない", "参考：ゲームでの初期レベル", "作品・版・出典", "本人由来の7能力・技・魔法を省かない", "AI活用11領域と第8節の採点仕様2.0を保持"])assert.ok(prepared.includes(phrase)); }
assert.ok(reader.includes("REPORT・LOCKにも原典能力値・原典スキル一覧を転記しない"));
console.log("PASS: original stat/skill display override across copy variants and reader; original initial level provenance; personal abilities and scoring retained.");

for(const text of [copy,specified,reader]) { for(const phrase of ["身体を一律に機械化しない","悪魔の固有色を保持","主画面と詳細画面へ分け","描画時に再診断しない"]) assert.ok(text.includes(phrase)); }
