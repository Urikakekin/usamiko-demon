import {normalizeAccount,publicRequest} from './social.mjs';
import {prepareDiagnosticPrompt} from './visual-spec.mjs';
const $=id=>document.getElementById(id);
const button=$('copy'),status=$('copyStatus'),manual=$('manual'),copyText=$('copyText'),toast=$('copyToast');
let canonical='',toastTimer;
function notify(message,kind='success'){status.textContent=message;status.className='copy-status '+kind;toast.textContent=message;toast.className='copy-toast '+kind;toast.hidden=false;if(toastTimer)clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true;},6500);}
function prepared(){return prepareDiagnosticPrompt(canonical,{account:normalizeAccount($('xAccount').value)});}
function updatePreview(){if(!canonical)return;try{const prompt=prepared();$('promptPreview').value=prompt;$('promptCount').textContent=prompt.length.toLocaleString('ja-JP')+'文字。利用するAIの入力上限をご確認ください。';}catch{$('promptPreview').value='Xアカウントの入力形式を確認してください。';$('promptCount').textContent='Xアカウントの入力形式を確認してください。';}}
async function load(){try{const response=await fetch('prompt.txt');if(!response.ok)throw Error('本文取得失敗');canonical=await response.text();button.disabled=false;button.textContent='診断プロンプトをコピー';status.textContent='';updatePreview();}catch{button.disabled=false;button.textContent='本文の読み込みを再試行';notify('本文を読み込めませんでした。ボタンで再試行できます。','fail');}}
button.addEventListener('click',async()=>{if(!canonical){await load();return;}let prompt;toast.hidden=true;if(toastTimer)clearTimeout(toastTimer);try{prompt=prepared();}catch(e){notify(e.message,'fail');$('xAccount').focus();return;}button.disabled=true;manual.hidden=true;status.textContent='コピーしています…';status.className='copy-status';try{try{await navigator.clipboard.writeText(prompt);}catch{copyText.value=prompt;manual.hidden=false;copyText.select();if(!document.execCommand('copy'))throw Error('コピー非対応');manual.hidden=true;}notify('全文をコピーしました。いつものAIの会話に貼り付けて送信してください。');}catch{copyText.value=prompt;manual.hidden=false;copyText.select();notify('自動コピーできませんでした。下の全文を選択してコピーしてください。','fail');}finally{button.disabled=false;}});
$('xAccount').addEventListener('input',updatePreview);
load();
$('askGrok').addEventListener('click',()=>{const message=$('xStatus');try{const draft=publicRequest($('xAccount').value);const a=document.createElement('a');a.href=draft.intent;a.target='_blank';a.rel='noopener noreferrer';a.click();message.textContent='Xの投稿下書きを開きます。内容を確認し、ご自身で投稿してください。';}catch(e){message.textContent=e.message;$('xAccount').focus();}});
