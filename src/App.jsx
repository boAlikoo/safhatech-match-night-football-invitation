import { useEffect,useRef,useState } from 'react';
import { Accessibility,ArrowRight,CalendarDays,Car,ChevronLeft,ChevronRight,Clock,Heart,Info,MapPin,Menu,Music,Navigation,Shirt,Utensils,X } from 'lucide-react';
import { content } from './content.js';
import { Dialog } from './components/Dialogs.jsx';
import Rsvp from './components/Rsvp.jsx';
import { dateLabel,eventInstant,localeFor,mapsLink,remaining,timeLabel,visibleSchedule } from './utils/event.js';
import { whatsappUrl } from './utils/rsvp.js';
import en from './locales/en.json';
import ar from './locales/ar.json';

const {event,settings,theme,venue,guestInfo,gallery}=content;
const start=eventInstant(event.localDateTime,event.timezone);
const deadline=settings.rsvpDeadline?eventInstant(settings.rsvpDeadline,event.timezone):NaN;
const schedule=visibleSchedule(content.schedule);
const key='safhatech:event:'+event.id+':language';
const themeStyle=Object.fromEntries(Object.entries(theme).filter(([name])=>name!=='botanical').map(([name,value])=>['--'+name,value]));
const scheduleIcons={rings:Heart,dinner:Utensils,music:Music};

function initialLanguage(){
  try {const value=localStorage.getItem(key);if(['en','ar'].includes(value))return value;} catch { /* Keep browser storage optional. */ }
  return settings.defaultLanguage;
}

// Reveals elements once as they scroll into view. Skipped entirely for reduced motion.
function useReveal(){
  useEffect(()=>{
    if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const root=document.documentElement;
    root.classList.add('motion');
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('shown');observer.unobserve(entry.target);}
    }),{rootMargin:'0px 0px -8% 0px'});
    document.querySelectorAll('[data-reveal]').forEach(element=>observer.observe(element));
    return ()=>{observer.disconnect();root.classList.remove('motion');};
  },[]);
}

function Photo({ image,lang,priority=false }) {
  return image&&<img src={image.src} alt={image.alt[lang]} decoding="async" loading={priority?'eager':'lazy'}
    fetchPriority={priority?'high':undefined} className="photo" />;
}

function Botanical({ className='' }) {
  return theme.botanical&&<img className={'botanical '+className} src={theme.botanical} alt="" aria-hidden="true" />;
}

// Splits a headline into its sentences so each sits on its own line; the last one is accented.
function Headline({ text }) {
  const lines=text.trim().split(/(?<=[.!?؟])\s+/);
  return lines.map((line,i)=><span key={i} className={'headline-line'+(lines.length>1&&i===lines.length-1?' accent-line':'')}>{line}{i<lines.length-1&&' '}</span>);
}

function Gallery({ lang,t }) {
  const [index,setIndex]=useState(null);
  const reel=useRef(null);
  const change=amount=>setIndex(current=>(current+amount+gallery.length)%gallery.length);
  // Scrolls the reel by roughly one frame; reading direction is handled by the browser in RTL.
  const scroll=amount=>{
    const element=reel.current;
    const frame=element.querySelector('.frame');
    element.scrollBy({left:amount*(frame?frame.offsetWidth+16:300)*(lang==='ar'?-1:1),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  };
  const current=gallery[index];
  return <section id="gallery" className="gallery"><div className="shell gallery-head" data-reveal>
      <h2 className="section-title">{t.gallery}</h2>
      {gallery.length>1&&<div className="reel-controls">
        <button type="button" className="icon-button" aria-label={t.previous} onClick={()=>scroll(-1)}><ChevronLeft className="direction" /></button>
        <button type="button" className="icon-button" aria-label={t.next} onClick={()=>scroll(1)}><ChevronRight className="direction" /></button>
      </div>}
    </div>
    <div className="reel" ref={reel}>{gallery.map((image,i)=><button type="button" key={image.id} className="frame" data-reveal
      aria-label={image.alt[lang]} onClick={()=>setIndex(i)}><Photo {...{image,lang}} />
      <span className="frame-caption" aria-hidden="true"><span>{String(i+1).padStart(2,'0')}</span>{image.caption?.[lang]}</span></button>)}</div>
    {current&&<Dialog title={t.gallery} t={t} close={()=>setIndex(null)} onKeyDown={event=>{
      if(gallery.length>1&&['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();change((event.key==='ArrowRight'?1:-1)*(lang==='ar'?-1:1));}
    }}><Photo image={current} lang={lang} />
      <div className="gallery-controls">
        {gallery.length>1&&<button type="button" className="icon-button" aria-label={t.previous} onClick={()=>change(-1)}><ChevronLeft className="direction" /></button>}
        <p aria-live="polite">{current.caption?.[lang]??current.alt[lang]}</p>
        {gallery.length>1&&<button type="button" className="icon-button" aria-label={t.next} onClick={()=>change(1)}><ChevronRight className="direction" /></button>}
      </div></Dialog>}
  </section>;
}

export default function App(){
  const [lang,setLang]=useState(initialLanguage);
  const [menu,setMenu]=useState(false);
  const [now,setNow]=useState(Date.now);
  const toggle=useRef(null);
  const t=lang==='ar'?ar:en;
  const {sections}=settings;
  const showGallery=sections.gallery&&gallery.length>0;
  const nav=[sections.celebration&&'celebration',sections.venue&&'venue',showGallery&&'gallery',sections.rsvp&&'rsvp'].filter(Boolean);
  const locale=localeFor(lang);
  const date=dateLabel(start,event.timezone,lang);
  const startTime=timeLabel(event.localDateTime.slice(11),lang);
  const part=options=>new Intl.DateTimeFormat(locale,{...options,timeZone:event.timezone}).format(start);
  const numbers=new Intl.NumberFormat(locale,{minimumIntegerDigits:2,useGrouping:false});
  const eventImage=event.personalPhoto??event.heroFallback;
  const place=sections.venue?venue.name[lang]+', '+venue.location[lang]:'';
  // The team sheet lists the watch-party details. Guest notes follow the master rule (sections.guestInfo).
  const sheet=[
    [CalendarDays,'',date],
    [Clock,'',startTime],
    sections.venue&&[MapPin,t.venue,venue.name[lang]+' · '+venue.location[lang]],
    sections.guestInfo&&guestInfo.dressCode&&[Shirt,t.dress,guestInfo.dressCode[lang]],
    sections.guestInfo&&venue.parking&&[Car,t.parking,venue.parking[lang]],
    sections.guestInfo&&venue.accessibility&&[Accessibility,t.accessibility,venue.accessibility[lang]],
    sections.guestInfo&&guestInfo.requirements&&[Info,'',guestInfo.requirements[lang]],
    sections.guestInfo&&guestInfo.notes&&[Info,'',guestInfo.notes[lang]],
  ].filter(Boolean);
  const liveContact=whatsappUrl(settings);
  const deadlineText=Number.isFinite(deadline)?dateLabel(deadline,event.timezone,lang)+' · '+timeLabel(settings.rsvpDeadline.slice(11),lang):'';

  useReveal();
  useEffect(()=>{
    document.documentElement.lang=lang;
    document.documentElement.dir=lang==='ar'?'rtl':'ltr';
    document.title=event.name[lang]+' | '+event.type[lang];
    document.querySelector('meta[name="description"]').content=event.message[lang];
    document.querySelector('meta[property="og:title"]').content=document.title;
    document.querySelector('meta[property="og:description"]').content=event.message[lang];
    document.querySelector('meta[property="og:image"]').content=new URL(eventImage.src,location.origin).href;
    try{localStorage.setItem(key,lang);}catch{ /* The current tab still works. */ }
  },[lang,eventImage]);
  useEffect(()=>{
    if(!sections.countdown&&!Number.isFinite(deadline))return;
    const id=setInterval(()=>setNow(Date.now()),1000);
    return ()=>clearInterval(id);
  },[sections.countdown]);

  return <div className="site" style={themeStyle}>
    <a className="skip" href="#main">{t.skip}</a>
    <header className="topbar" onKeyDown={event=>{
      if(event.key==='Escape'&&menu){setMenu(false);toggle.current?.focus();}
    }}><div className="shell header-inner">
      <a className="monogram" href="#home" aria-label={event.name[lang]} onClick={()=>setMenu(false)}>
        {event.logo?<img src={event.logo} alt="" />:event.initials[lang]}</a>
      <nav id="event-navigation" className={menu?'navigation expanded':'navigation'} aria-label={t.menu}>
        {nav.map(item=><a key={item} href={'#'+item} onClick={()=>setMenu(false)}>{t[item]}</a>)}
      </nav>
      <div className="header-actions"><button type="button" className="language" aria-label={t.language} onClick={()=>setLang(lang==='en'?'ar':'en')} dir="ltr">
        <span className={lang==='en'?'active':''}>EN</span> / <span className={lang==='ar'?'active':''}>AR</span></button>
        {!!nav.length&&<button type="button" className="icon-button menu-button" ref={toggle} aria-label={menu?t.close:t.menu}
          aria-expanded={menu} aria-controls="event-navigation" onClick={()=>setMenu(!menu)}>{menu?<X />:<Menu />}</button>}</div>
    </div></header>
    <main id="main" tabIndex={-1}>
      <section id="home" className="hero">
        <Botanical className="hero-pitch" />
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="hero-type">{event.type[lang]}</p>
            <h1 className="hero-heading"><Headline text={event.heading[lang]} /></h1>
            <p className="hero-hosts">{event.hosts[lang]}</p>
            <ul className="scorebug">
              <li className="bug-date"><CalendarDays aria-hidden="true" /><p><span>{part({weekday:'long'})}</span>{part({day:'numeric',month:'long',year:'numeric'})}</p></li>
              <li className="bug-time"><Clock aria-hidden="true" /><p><bdi>{startTime}</bdi></p></li>
              {sections.venue&&<li className="bug-place"><MapPin aria-hidden="true" /><p>{venue.name[lang]}<span>{venue.location[lang]}</span></p></li>}
            </ul>
            {sections.rsvp&&<a className="button cta" href="#rsvp">{event.cta[lang]}<ArrowRight className="direction" size={20} aria-hidden="true" /></a>}
          </div>
          <div className="hero-screen">
            <span className="screen-bar bar-one" aria-hidden="true" />
            <span className="screen-bar bar-two" aria-hidden="true" />
            <div className="screen"><Photo image={eventImage} lang={lang} priority /></div>
          </div>
        </div>
      </section>

      <section className="message"><div className="shell message-grid">
        <div className="message-copy" data-reveal><p className="message-text">{event.message[lang]}</p>
          <p className="message-sign">{event.name[lang]}</p></div>
        {event.personalPhoto&&<div className="message-photo" data-reveal><Photo image={event.heroFallback} lang={lang} /></div>}
      </div></section>

      {sections.celebration&&<section id="celebration" className="matchday"><Botanical className="matchday-pitch" /><div className="shell">
        <div className={'matchday-top'+(event.celebrationPhoto?' with-photo':'')}>
          <div className="matchday-head" data-reveal><h2 className="section-title">{event.celebrationTitle[lang]}</h2><p>{event.celebrationIntro[lang]}</p></div>
          {event.celebrationPhoto&&<div className="matchday-photo" data-reveal><Photo image={event.celebrationPhoto} lang={lang} /></div>}
        </div>
        {!!schedule.length&&<ol className="fixtures">{schedule.map(item=>{
          const Icon=scheduleIcons[item.icon];
          return <li key={item.id} data-reveal><p className="fixture-time"><bdi>{item.time?timeLabel(item.time,lang):t.afterwards}</bdi></p>
            <div className="fixture-body"><h3>{item.title[lang]}{Icon&&<Icon size={20} aria-hidden="true" />}</h3>{item.description&&<p>{item.description[lang]}</p>}</div></li>;
        })}</ol>}
      </div></section>}

      <section className="sheet-section" aria-label={event.type[lang]}><div className="shell">
        <div className="sheet" data-reveal>
          <div className="sheet-head"><p>{event.type[lang]}</p><p>{event.hosts[lang]}</p></div>
          <ol className="sheet-list">{sheet.map((row,i)=>{const [Icon,label,value]=row;return <li key={i}>
            <span className="sheet-number" aria-hidden="true">{numbers.format(i+1)}</span><Icon aria-hidden="true" />
            <p>{label&&<span className="sheet-label">{label}</span>}<bdi>{value}</bdi></p></li>;})}</ol>
        </div>
      </div></section>

      {showGallery&&<Gallery {...{lang,t}} />}

      {sections.countdown&&<section className="countdown-band" aria-label={date}><div className="shell countdown-inner" data-reveal>
        <p className="countdown-lead">{event.type[lang]}<span>{date} · <bdi>{startTime}</bdi></span></p>
        {now>=start?<p role="status" className="event-started">{event.pastMessage[lang]}</p>:
          <dl className="scoreboard">{Object.entries(remaining(start,now)).map(([unit,value])=><div key={unit}>
            <dt>{t[unit]}</dt><dd>{numbers.format(value)}</dd></div>)}</dl>}
      </div></section>}

      {sections.rsvp&&<Rsvp {...{event,settings,lang,t,deadline,now,deadlineText}} />}

      {sections.venue&&<section id="venue" className="location"><div className="shell">
        <h2 className="section-title" data-reveal>{venue.heading[lang]}</h2>
        <div className={'location-grid'+(venue.image?' with-photo':'')}>
          {venue.image&&<div className="location-photo" data-reveal><Photo image={venue.image} lang={lang} /></div>}
          <div className="location-card" data-reveal>
            <h3>{venue.name[lang]}</h3><p className="location-place"><MapPin size={18} aria-hidden="true" />{venue.location[lang]}</p>
            <p>{venue.description[lang]}</p>
            {mapsLink(venue.mapsUrl)&&<a className="button cta" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">{t.directions}<Navigation size={17} aria-hidden="true" /></a>}
          </div>
        </div>
      </div></section>}
    </main>
    <footer className="footer"><Botanical className="footer-pitch" /><div className="shell footer-inner">
      <p className="footer-closing">{event.closing[lang]}</p><p className="footer-names">{event.hosts[lang]}</p>
      <p className="footer-meta"><span>{date} · <bdi>{startTime}</bdi></span>{place&&<span>{place}</span>}</p>
      {liveContact&&<a className="footer-contact" href={liveContact} target="_blank" rel="noopener noreferrer">{t.contact}</a>}
    </div></footer>
  </div>;
}
