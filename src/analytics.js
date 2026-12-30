// Optional, consent-based GA4. Never send a profile name, year, raw query or user ID.
const CRAnalytics=(()=>{
  const id=document.querySelector('meta[name="cr-analytics-id"]')?.content||'';
  const canonical=document.querySelector('link[rel="canonical"]')?.href||location.origin+'/';
  const key='commitrewind-analytics-consent-v1';
  let started=false, allowed=false;
  const valid=/^G-[A-Z0-9]{4,20}$/.test(id)&&location.origin===new URL(canonical).origin;
  const names=new Set(['recap_generated','card_downloaded','recap_link_copied','bug_rush_started']);
  const box=document.getElementById('analyticsPreferences');
  const enable=document.getElementById('analyticsEnable');
  const disable=document.getElementById('analyticsDisable');
  const status=document.getElementById('analyticsStatus');
  const params={page_location:canonical,page_title:'CommitRewind | GitHub Year in Review',page_referrer:''};
  const persist=value=>{try{localStorage.setItem(key,value)}catch{}};
  const read=()=>{try{return localStorage.getItem(key)}catch{return null}};
  function send(name){
    if(!valid||!allowed||!started||!names.has(name))return;
    window.gtag('event',name,{...params,send_to:id});
  }
  function start(){
    if(!valid||!allowed)return;
    if(started){window['ga-disable-'+id]=false;window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});return;}
    // Block the tag completely until consent. Keep public profile query strings out of GA.
    const query=new URLSearchParams(location.search);if(query.has('user')||query.has('year'))return;
    started=true;
    window['ga-disable-'+id]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    window.gtag('config',id,{...params,send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
    window.gtag('event','page_view',{...params,send_to:id});
    const script=document.createElement('script');
    script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);script.referrerPolicy='no-referrer';
    document.head.appendChild(script);
  }
  function update(){
    if(!valid)return;
    enable.setAttribute('aria-pressed',String(allowed));
    disable.setAttribute('aria-pressed',String(!allowed));
    status.textContent=allowed?'Analytics enabled on this device.':'Analytics off. Measurement is disabled.';
  }
  if(valid&&box&&enable&&disable&&status){
    box.hidden=false;
    allowed=read()==='granted'; update();if(allowed)start();
    enable.addEventListener('click',()=>{allowed=true;persist('granted');update();start()});
    disable.addEventListener('click',()=>{allowed=false;persist('denied');window['ga-disable-'+id]=true;
      if(started&&window.gtag)window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      // Delete the first-party GA cookie names for this deployment, if any.
      for(const item of document.cookie.split(';')){const name=item.trim().split('=')[0];if(/^_ga(?:_|$)/.test(name))document.cookie=name+'=; Max-Age=0; Path=/; SameSite=Lax; Secure'}
      update();
    });
  }
  return {event:send};
})();
