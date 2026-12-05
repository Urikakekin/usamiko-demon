import {accountScope} from './social.mjs';
export const drawQuestion='描画モードで描きますか？';
export function prepareDiagnosticPrompt(canonical,{account='',publicOnly=false}={}) {
 const scope=accountScope(account,publicOnly).trim();
 return scope ? scope+'\n\n'+canonical : canonical;
}
