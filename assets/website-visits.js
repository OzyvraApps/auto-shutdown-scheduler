/* Optional first-party visit measurement: no identifier, cookies or external script. */
(() => {
  const base='/auto-shutdown-scheduler/';
  if(location.origin!=='https://ozyvraapps.github.io'||!location.pathname.startsWith(base)||location.pathname.includes('/website-privacy/'))return;
  if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1'||/bot\b|crawler|spider|headless|lighthouse|pagespeed/i.test(navigator.userAgent))return;
  const key='ozyvra.visit-choice.v1';
  try{if(sessionStorage.getItem(key))return;}catch{return;}
  const strings={
    en:['Help us understand how our website is found. Share basic visit information only?','Allow','No thanks','Privacy'],
    tr:['Sitemizin nasıl bulunduğunu anlamamıza yardımcı olun. Temel ziyaret bilgileri paylaşılsın mı?','İzin ver','Hayır, teşekkürler','Gizlilik'],
    de:['Dürfen wir grundlegende Besuchsdaten nutzen, um zu erfahren, wie unsere Website gefunden wird?','Erlauben','Nein, danke','Datenschutz'],
    fr:['Acceptez-vous de partager des données de visite limitées pour nous aider à comprendre comment notre site est trouvé ?','Autoriser','Non merci','Confidentialité'],
    es:['¿Permites compartir información básica de tu visita para saber cómo se encuentra nuestro sitio?','Permitir','No, gracias','Privacidad'],
    pt:['Podemos usar informações básicas da visita para entender como nosso site é encontrado?','Permitir','Não, obrigado','Privacidade'],
    ja:['サイトがどのように見つけられているかを確認するため、基本的な訪問情報を共有してもよいですか？','許可する','許可しない','プライバシー'],
    ko:['사이트를 어떻게 찾았는지 파악할 수 있도록 기본 방문 정보를 공유하시겠습니까?','허용','아니요','개인정보 보호']
  };
  const lang=document.documentElement.lang.toLowerCase().split('-')[0];
  const [message,yes,no,privacy]=strings[lang]||strings.en;
  const banner=document.createElement('aside');banner.className='visit-consent';banner.setAttribute('aria-label',privacy);
  const p=document.createElement('p');p.textContent=message;
  const link=document.createElement('a');link.textContent=privacy;link.href=base+'website-privacy/'+(lang==='tr'?'#tr':'');link.target='_blank';link.rel='noopener noreferrer';
  p.append(' ',link);
  const actions=document.createElement('div');actions.className='visit-consent-actions';
  const accept=document.createElement('button');accept.type='button';accept.textContent=yes;
  const decline=document.createElement('button');decline.type='button';decline.textContent=no;
  actions.append(accept,decline);banner.append(p,actions);
  function source(){
    if(!document.referrer)return 'direct';
    let host;try{host=new URL(document.referrer).hostname.toLowerCase();}catch{return 'other';}
    if(host==='ozyvraapps.github.io')return 'internal';
    if(/(^|\.)google\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host))return 'google';
    if(/(^|\.)yandex\.(ru|com|com\.tr|[a-z]{2})$/.test(host))return 'yandex';
    for(const [domain,name] of [['bing.com','bing'],['duckduckgo.com','duckduckgo'],['github.com','github'],['alternativeto.net','alternativeto'],['microsoft.com','microsoft'],['reddit.com','reddit']])if(host===domain||host.endsWith('.'+domain))return name;
    return 'other';
  }
  function choose(allowed){
    try {sessionStorage.setItem(key,allowed?'allowed':'declined');}catch{banner.remove();return;}
    banner.remove();
    if(!allowed)return;
    // At most one attempt per tab session; never queue or retry a notification.
    fetch('https://ozyvra-auto-shutdown.ozyvra-apps.workers.dev/website/visit',{
      method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
      headers:{'Content-Type':'application/json'},body:JSON.stringify({consent:true,page:location.pathname,source:source()})
    }).catch(()=>{});
  }
  accept.addEventListener('click',()=>choose(true),{once:true});decline.addEventListener('click',()=>choose(false),{once:true});
  document.body.append(banner);
})();
