export const SITE_URL='https://demon.usamiko.com/';
export const READER_URL=SITE_URL+'g/';
export const TAGS='#悪魔診断 #DEMONCOMPASS';
export function normalizeAccount(raw=''){const value=raw.trim();if(!value)return '';if(!/^@?[A-Za-z0-9_]{1,15}$/.test(value))throw Error('Xアカウントは @your_account の形式（英数字と_、15文字以内）で入力してください。');return '@'+value.replace(/^@/,'');}
export function publicRequest(raw){const account=normalizeAccount(raw);if(!account)throw Error('先に、ご自身のXアカウント名を入力してください。');const text=`@grok ${account}の公開投稿をリンク先で悪魔診断。初回は文章のみ。 ${TAGS}`;return {text,url:READER_URL,intent:'https://twitter.com/intent/tweet?text='+encodeURIComponent(text)+'&url='+encodeURIComponent(READER_URL)};}
export function accountScope(account='',publicOnly=false){return (account?'\n【診断対象の明示】\n診断対象は依頼者本人が指定したXアカウント '+normalizeAccount(account)+' です。':'')+(publicOnly?'\n【公開投稿による診断】\nこの依頼はXの公開投稿から行う診断です。依頼投稿に明示された依頼者本人のアカウントを対象にしてください。私的な会話や記憶を参照したと装わないでください。':'')+((account||publicOnly)?'\n利用できる正式な検索・閲覧手段で実際に取得した本人の公開投稿だけを追加材料にしてください。取得できない場合は取得不能と明示し、別人の実績や未読投稿を補わないでください。公開告知と実行・完成を区別し、引用・リポスト・AIが書いた人物評を本人の行動として二重計上しないでください。指定アカウントは本人認証や履歴アクセスを保証しません。確認した投稿URL、参照範囲と偏りを示してください。':'');}
export const sharingInstructions=`【診断結果のX共有：サイトへの戻り操作なし】
文章診断と読める確定要約（LOCK）が完成した後、描画確認の直前に「Xで結果をシェア」を設ける。本人に見せる共有用の短文と、その同じ文章が入ったXの投稿下書きリンクをMarkdownで実際に出力する。自動投稿しない。診断を保留した場合は保留のまま共有文に表し、確定した悪魔へ書き換えない。
通常の書式：私の悪魔は{確定悪魔名}／{本人の最終属性} 診断Lv.{確定値} ${TAGS}\n${SITE_URL}
N/Aや原典未確認は補完しない。診断Lvと原典Lvを混同しない。文字数が多ければ属性などの任意部分を短くし、悪魔の正式名・保留の状態・2つのタグ・URLを優先する。URLを含め140文字以内を目安に作成し、収まらない場合は無理に確定情報を変更せず短い保留/結果文にする。
氏名、健康、非公開業務、会話や根拠の原文、第三者情報は共有文に含めない。公開名も本人が明示的に指定していない限り追加しない。
下書きリンクは https://twitter.com/intent/tweet?text= に、共有文全文（日本語・改行・#・URLも含む）をUTF-8のURLエンコードで付ける。リンクラベルは「Xで結果をシェア（下書き）」とする。リンク生成機能が利用できなければ共有用短文だけを出し、リンクを作成済みと装わない。利用者が内容を確認して投稿することを一文で案内する。
共有用短文とリンクは確定診断の公開用の抜粋であり、LOCKの値を変更しない。その後は最後に必ず「描画モードで描きますか？」とだけ問い、そこで終了する。`;
