(() => {
  'use strict';
  const mobile = document.querySelector('.broadcast-mobile');
  mobile?.querySelectorAll('nav a').forEach(link => link.addEventListener('click',()=>{ mobile.open=false; }));
  const feed = 'https://anchor.fm/s/102cca29c/podcast/rss';
  const featured = document.querySelector('[data-feed-feature]');
  const list = document.querySelector('[data-feed-list]');
  if (!featured && !list) return;
  const audio = featured?.querySelector('audio');
  const allowed = (value, hosts) => {
    try { const url = new URL(value); return url.protocol === 'https:' && hosts.includes(url.hostname) ? url.href : ''; }
    catch { return ''; }
  };
  const plain = (value = '') => new DOMParser().parseFromString(value, 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
  const fmt = new Intl.DateTimeFormat('en-US', { month:'short', day:'numeric', year:'numeric', timeZone:'UTC' });
  const artHosts = ['d3t3ozftmdmh3i.cloudfront.net', 'i.scdn.co'];
  const text = (item, tag) => item.getElementsByTagName(tag)[0]?.textContent || '';
  const node = (tag, value) => { const n = document.createElement(tag); if (value) n.textContent = value; return n; };
  const showArt = (item) => item.ownerDocument.querySelector('channel').getElementsByTagNameNS('http://www.itunes.com/dtds/podcast-1.0.dtd','image')[0]?.getAttribute('href');
  const pick = (item) => {
    const name = text(item,'title').trim();
    const art = item.getElementsByTagNameNS('http://www.itunes.com/dtds/podcast-1.0.dtd','image')[0]?.getAttribute('href');
    const rex = name.includes('Rex Haragan') && name.includes('Chainsaw Chicken');
    return {name, date:new Date(text(item,'pubDate')), note:rex ? 'Rex Haragan is 72 and uses AI to make video satire. Meet the guy behind Chainsaw Chicken.' : (plain(text(item,'description')).match(/^(.{20,180}?[.!?])(?:\s|$)/)?.[1] || '').trim(),
      link:allowed(text(item,'link'), ['podcasters.spotify.com', 'creators.spotify.com', 'open.spotify.com', 'anchor.fm']),
      audio:allowed(item.querySelector('enclosure')?.getAttribute('url'), ['anchor.fm','d3ctxlq1ktw2nl.cloudfront.net']),
      image:rex ? '/assets/rex-haragan-episode.jpg' : art === showArt(item) ? '/assets/jason-padgett-portrait.jpg' : allowed(art, artHosts), rex, channelArt:art === showArt(item) };
  };
  fetch(feed,{credentials:'omit',signal:AbortSignal.timeout(7000)})
    .then(res => { if (!res.ok) throw Error('Feed unavailable'); return res.text(); })
    .then(xml => {
      const episodes = [...new DOMParser().parseFromString(xml,'application/xml').querySelectorAll('channel > item')].map(pick)
        .filter(ep => ep.name && ep.link && Number.isFinite(+ep.date) && +ep.date <= Date.now())
        .sort((a,b) => b.date-a.date);
      const ep = episodes[0];
      if (!ep) return;
      if (featured && ep.audio && !audio?.currentSrc && !audio?.dataset.engaged) {
        const title = featured.querySelector('[data-title]');
        const note = featured.querySelector('[data-note]');
        const art = featured.querySelector('[data-art]');
        const isDuoEpisode = ep.name === 'AI Moves Fast. What Matters Now? with Julie & Jason';
        title.textContent = isDuoEpisode ? 'AI Moves Fast. What Matters Now?' : ep.name;
        const d = featured.querySelector('[data-date]'); d.textContent = fmt.format(ep.date); d.dateTime = ep.date.toISOString().slice(0,10);
        note.textContent = ep.note || 'A conversation from the AGI Podcast.';
        art.src = ep.image || '/assets/og.png'; art.alt = ep.rex ? 'Chainsaw Chicken episode artwork' : ep.channelArt ? 'Jason Padgett' : 'Episode artwork';
        if (isDuoEpisode) note.textContent = 'Julie Koehrer and Jason Padgett on what deserves your attention when AI keeps speeding up.';
        const detail = featured.querySelector('[data-episode-link]'); detail.href = ep.link; detail.setAttribute('aria-label', 'Episode details: ' + ep.name);
        const play = featured.querySelector('[data-play]'); play.dataset.src = ep.audio;
      }
      if (list) {
        const featuredLink = featured?.querySelector('[data-episode-link]')?.href;
        const items = episodes.filter(e => e.link !== featuredLink).slice(0, featured ? 4 : 18).map(e => {
          const li = node('li'), link = node('a'), title = node('strong',e.name), d = node('time',fmt.format(e.date));
          d.dateTime = e.date.toISOString().slice(0,10); link.href = e.link;
          if (e.image) { const im = node('img'); im.src=e.image; im.alt=''; im.loading='lazy'; im.width=70; im.height=70; link.append(im); }
          link.append(title,d); li.append(link); return li;
        });
        list.replaceChildren(...items); list.hidden = false;
      }
    }).catch(()=>{});
  const play = featured?.querySelector('[data-play]');
  if (audio && play) {
    play.addEventListener('click', async () => {
      audio.dataset.engaged='true';
      if (!audio.getAttribute('src')) audio.src=play.dataset.src;
      audio.hidden=false;
      if (audio.paused) { try { await audio.play(); } catch { audio.focus(); } }
      else audio.pause();
    });
    audio.addEventListener('play',()=>{ play.textContent='Pause episode'; });
    audio.addEventListener('pause',()=>{ play.textContent='Play episode'; });
  }
})();
