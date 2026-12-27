export default `
:host{all:initial}
:host([data-consent-placeholder]){display:block}
*{box-sizing:border-box}
.root{font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans Devanagari",sans-serif;color:var(--ck-text)}
[hidden]{display:none!important}
dialog{position:fixed;inset:auto;margin:0;padding:0;border:1px solid var(--ck-line);border-radius:var(--ck-radius);background:var(--ck-bg);color:var(--ck-text);box-shadow:0 8px 40px rgba(0,0,0,.28);z-index:2147483647;width:min(460px,calc(100vw - 24px));max-width:none;max-height:min(85vh,760px);max-height:min(85dvh,760px)}
dialog[open]{display:flex;flex-direction:column}
dialog::backdrop{background:rgba(0,0,0,.55)}
.bottom{left:12px;right:12px;bottom:12px;width:auto;max-height:min(70vh,560px)}
.bottom-left{left:12px;bottom:12px}
.bottom-right{right:12px;bottom:12px}
.center,.settings{inset:0;margin:auto;width:min(560px,calc(100vw - 24px));height:fit-content}
.body{overflow:auto;padding:18px 20px 6px;min-height:0}
.head{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}
h2{font-size:19px;line-height:1.3;margin:0;flex:1 1 180px}
h2:focus{outline:none}
p{margin:8px 0}
.lang{font-size:13px;display:flex;gap:6px;align-items:center}
select{font:inherit;color:inherit;background:var(--ck-bg);border:1px solid var(--ck-control);border-radius:6px;padding:4px 6px;min-height:32px}
ul{list-style:none;margin:12px 0;padding:0}
li.purpose{border-top:1px solid var(--ck-line);padding:10px 0}
.row{display:flex;gap:10px;align-items:flex-start;cursor:pointer}
.row.fixed{cursor:default}
.name{flex:1;font-weight:600}
input{width:22px;height:22px;margin:0;accent-color:var(--ck-accent);flex:none}
.tag{font-size:13px;flex:none}
.detail{margin:4px 0 0;font-size:14px}
dl{margin:6px 0 0;font-size:13.5px}
dl div{margin:2px 0}
dt,dd{display:inline;margin:0}
dt{font-weight:600}
dt::after{content:": "}
.links{font-size:13.5px;border-top:1px solid var(--ck-line);padding-top:8px}
.links li{margin:3px 0}
a{color:inherit;text-underline-offset:2px}
.actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 20px 16px;border-top:1px solid var(--ck-line);flex:none}
button{font:inherit;font-weight:600;min-height:44px;padding:8px 14px;border-radius:calc(var(--ck-radius)*.7);cursor:pointer;border:2px solid var(--ck-accent)}
.main{background:var(--ck-accent);color:var(--ck-accent-text)}
.plain{background:var(--ck-bg);color:var(--ck-text);border-color:var(--ck-control)}
.wide{grid-column:1/-1}
.small{min-height:36px;font-size:13.5px;font-weight:400;margin:0 0 10px}
.reopen{position:fixed;bottom:12px;left:12px;z-index:2147483646;min-height:40px;font-size:14px;box-shadow:0 2px 10px rgba(0,0,0,.2)}
.reopen.right{left:auto;right:12px}
:focus-visible{outline:3px solid var(--ck-text);outline-offset:2px;box-shadow:0 0 0 2px var(--ck-bg)}
.embed{display:flex;flex-direction:column;gap:10px;align-items:flex-start;justify-content:center;padding:18px 20px;border:1px solid var(--ck-control);border-radius:var(--ck-radius);background:var(--ck-bg)}
.embed p{margin:0}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(min-width:820px){.bottom .actions{grid-template-columns:1fr 1fr 1fr}.bottom .wide{grid-column:auto}}
@media(prefers-reduced-motion:no-preference){dialog[open].enter{animation:ck .22s ease-out}@keyframes ck{from{transform:translateY(16px)}}}
@media(forced-colors:active){button{border-color:ButtonText}}
`;
