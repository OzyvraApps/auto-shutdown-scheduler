/* Entry notifications without cookies, visitor identifiers or persistent tracking. */
(() => {
  const base='/auto-shutdown-scheduler/';
  if(location.origin!=='https://ozyvraapps.github.io'||!location.pathname.startsWith(base)||location.pathname.includes('/website-privacy/'))return;
  const lang=document.documentElement.lang.toLowerCase().split('-')[0];
  const privacyLabels={en:'Website privacy',tr:'Web sitesi gizliliği',de:'Website-Datenschutz',fr:'Confidentialité du site',es:'Privacidad del sitio',pt:'Privacidade do site',ja:'サイトのプライバシー',ko:'웹사이트 개인정보 보호'};
  const footer=document.querySelector('footer');
  if(footer){
    const link=document.createElement('a');link.className='website-privacy-link';link.textContent=privacyLabels[lang]||privacyLabels.en;link.href=base+'website-privacy/'+(lang==='tr'?'#tr':'');footer.append(link);
  }
  if(navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1'||/bot\b|crawler|spider|headless|lighthouse|pagespeed/i.test(navigator.userAgent))return;
  // Honor a previously declined choice during the transition; never write storage.
  try {if(window.sessionStorage.getItem('ozyvra.visit-choice.v1')==='declined')return;}catch{}
  const navigation=performance.getEntriesByType?.('navigation')?.[0];
  if(navigation&&navigation.type!=='navigate')return;
  if(!navigation&&performance.navigation&&performance.navigation.type!==0)return;
  function source(){
    if(!document.referrer)return 'direct';
    let host;try{host=new URL(document.referrer).hostname.toLowerCase();}catch{return 'other';}
    if(host==='ozyvraapps.github.io')return 'internal';
    if(/(^|\.)google\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host))return 'google';
    if(/(^|\.)yandex\.(ru|com|com\.tr|[a-z]{2})$/.test(host))return 'yandex';
    for(const [domain,name] of [['bing.com','bing'],['duckduckgo.com','duckduckgo'],['github.com','github'],['alternativeto.net','alternativeto'],['microsoft.com','microsoft'],['reddit.com','reddit']])if(host===domain||host.endsWith('.'+domain))return name;
    return 'other';
  }
  const originSource=source();
  if(originSource==='internal')return;
  const page=location.pathname.replace(/\/index\.html$/,'/');
  let sent=false;
  function send(){
    if(sent||document.prerendering||document.visibilityState==='hidden')return;
    sent=true;
    document.removeEventListener('visibilitychange',send);
    document.removeEventListener('prerenderingchange',send);
    fetch('https://ozyvra-auto-shutdown.ozyvra-apps.workers.dev/website/visit',{
      method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
      headers:{'Content-Type':'application/json'},body:JSON.stringify({event:'entry',page,source:originSource})
    }).catch(()=>{});
  }
  document.addEventListener('visibilitychange',send);
  document.addEventListener('prerenderingchange',send);
  send();
})();
