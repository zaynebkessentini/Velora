import React, { useEffect, useMemo, useRef, useState } from 'react';
import { wardrobeService, makeId } from '../services/wardrobeService.js';
import { dataApi } from '../services/api.js';
import { Link } from 'react-router-dom';
const tabs = [
  'Explore',
  'Outfit builder',
  'Calendar & wear',
  'Insights',
  'Weather & packing',
  'Wishlist & backup',
];
const categories = ['Tops', 'Bottoms', 'Knitwear', 'Outerwear', 'Shoes', 'Accessories'];
const slotRules = [
  ['Top', ['Tops', 'Knitwear']],
  ['Bottom', ['Bottoms']],
  ['Outerwear', ['Outerwear']],
  ['Shoes', ['Shoes']],
  ['Accessory', ['Accessories']],
];
const today = () => new Date().toISOString().slice(0, 10);
function garmentWeatherScore(item, season) {
  const explicit = (item.season || []).map((x) => String(x).toLowerCase());
  const base =
    {
      Outerwear: { Spring: 1, Summer: -2, Autumn: 2, Winter: 2 },
      Knitwear: { Spring: 0, Summer: -2, Autumn: 1, Winter: 2 },
      Tops: { Spring: 1, Summer: 2, Autumn: 1, Winter: -1 },
      Bottoms: { Spring: 1, Summer: 1, Autumn: 1, Winter: 0 },
      Shoes: { Spring: 1, Summer: 1, Autumn: 1, Winter: 0 },
      Accessories: { Spring: 1, Summer: 1, Autumn: 1, Winter: 1 },
    }[item.category]?.[season] ?? 0;
  if (
    explicit.length &&
    !explicit.includes('all season') &&
    !explicit.includes('all-season') &&
    !explicit.includes(season.toLowerCase())
  )
    return -2;
  return base;
}
export default function WardrobeTools({
  account,
  items,
  onEdit,
  onRemove,
  onRestore,
  onImport,
  onFavouriteCount,
}) {
  const [tab, setTab] = useState('Explore'),
    [query, setQuery] = useState(''),
    [category, setCategory] = useState('All'),
    [colour, setColour] = useState('All'),
    [season, setSeason] = useState('All'),
    [onlyFav, setOnlyFav] = useState(false),
    [favs, setFavs] = useState(() => JSON.parse(localStorage.getItem(`velora_favs_${account.id}`) || '[]'));
  const [wear, setWear] = useState(() => wardrobeService.getWearLog(account.id)),
    [outfits, setOutfits] = useState(() => wardrobeService.getOutfits(account.id)),
    [planner, setPlanner] = useState(() => wardrobeService.getPlanner(account.id)),
    [wishlist, setWishlist] = useState(() => wardrobeService.getWishlist(account.id));
  const [selected, setSelected] = useState({}),
    [outfitName, setOutfitName] = useState(''),
    [outfitTag, setOutfitTag] = useState('Casual'),
    [date, setDate] = useState(today()),
    [weather, setWeather] = useState(null),
    [weatherBusy, setWeatherBusy] = useState(false),
    [place, setPlace] = useState('Tunis'),
    [tripDays, setTripDays] = useState(4),
    [tripList, setTripList] = useState([]),
    [wishName, setWishName] = useState(''),
    [notice, setNotice] = useState('');
  const [lastDeleted, setLastDeleted] = useState(null),
    [cloudReady, setCloudReady] = useState(false);
  const [showGuide, setShowGuide] = useState(
    () => localStorage.getItem(`velora_guide_seen_${account.id}`) !== '1',
  );
  const [dark, setDark] = useState(() => localStorage.getItem('velora_dark') === '1'),
    [language, setLanguage] = useState(() => localStorage.getItem('velora_lang') || 'EN');
  const loaded = useRef({});
  const fileRef = useRef(null);
  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const [w, o, p, wi, f] = await Promise.all(
          ['wearlog', 'outfits', 'planner', 'wishlist', 'favorites'].map((k) => dataApi.get(k)),
        );
        if (!live) return;
        loaded.current = {
          wearlog: w.data ?? wear,
          outfits: o.data ?? outfits,
          planner: p.data ?? planner,
          wishlist: wi.data ?? wishlist,
          favorites: f.data ?? favs,
        };
        setCloudReady(true);
        if (w.data) setWear(w.data);
        if (o.data) setOutfits(o.data);
        if (p.data) setPlanner(p.data);
        if (wi.data) setWishlist(wi.data);
        if (Array.isArray(f.data)) setFavs(f.data);
      } catch (e) {
        setNotice(`Cloud tools could not load: ${e.message}`);
      }
    })();
    return () => {
      live = false;
    };
  }, [account.id]);
  useEffect(() => {
    if (cloudReady && loaded.current.wearlog !== wear) {
      loaded.current.wearlog = wear;
      wardrobeService.saveWearLog(account.id, wear);
      dataApi.save('wearlog', wear).catch((e) => setNotice(e.message));
    }
  }, [wear, account.id, cloudReady]);
  useEffect(() => {
    if (cloudReady && loaded.current.outfits !== outfits) {
      loaded.current.outfits = outfits;
      wardrobeService.saveOutfits(account.id, outfits);
      dataApi.save('outfits', outfits).catch((e) => setNotice(e.message));
    }
  }, [outfits, account.id, cloudReady]);
  useEffect(() => {
    if (cloudReady && loaded.current.planner !== planner) {
      loaded.current.planner = planner;
      wardrobeService.savePlanner(account.id, planner);
      dataApi.save('planner', planner).catch((e) => setNotice(e.message));
    }
  }, [planner, account.id, cloudReady]);
  useEffect(() => {
    if (cloudReady && loaded.current.wishlist !== wishlist) {
      loaded.current.wishlist = wishlist;
      wardrobeService.saveWishlist(account.id, wishlist);
      dataApi.save('wishlist', wishlist).catch((e) => setNotice(e.message));
    }
  }, [wishlist, account.id, cloudReady]);
  useEffect(() => {
    if (cloudReady && loaded.current.favorites !== favs) {
      loaded.current.favorites = favs;
      localStorage.setItem(`velora_favs_${account.id}`, JSON.stringify(favs));
      dataApi.save('favorites', favs).catch((e) => setNotice(e.message));
    }
  }, [favs, account.id, cloudReady]);
  useEffect(() => {
    onFavouriteCount(favs.length);
  }, [favs, onFavouriteCount]);
  useEffect(() => {
    document.documentElement.classList.toggle('velora-dark', dark);
    localStorage.setItem('velora_dark', dark ? '1' : '0');
  }, [dark]);
  const filtered = useMemo(
    () =>
      items.filter(
        (x) =>
          (category === 'All' || x.category === category) &&
          (colour === 'All' || (x.color || '').toLowerCase() === colour.toLowerCase()) &&
          (season === 'All' || (x.season || []).includes(season) || !(x.season || []).length) &&
          (!onlyFav || favs.includes(x.id)) &&
          `${x.name} ${x.color} ${x.category}`.toLowerCase().includes(query.toLowerCase()),
      ),
    [items, category, colour, season, onlyFav, favs, query],
  );
  const colours = [...new Set(items.map((x) => x.color).filter(Boolean))];
  function wearItem(id) {
    const old = wear[id] || { count: 0 };
    setWear((v) => ({
      ...v,
      [id]: { count: old.count + 1, lastWorn: today(), history: [...(old.history || []), today()] },
    }));
    setNotice('Wear logged. Your wardrobe stats have been updated.');
  }
  function outfitOfDay() {
    const next = {};
    slotRules.forEach(([slot, cats]) => {
      const pool = items.filter((x) => cats.includes(x.category));
      if (pool.length) next[slot] = pool[Math.floor(Math.random() * pool.length)];
    });
    setSelected(next);
    setNotice('A fresh outfit suggestion is ready. Save it if you like it.');
  }
  async function exportOutfit() {
    const pieces = Object.values(selected).filter(Boolean);
    if (!pieces.length) {
      setNotice('Choose pieces before exporting your outfit.');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f5eee7';
    ctx.fillRect(0, 0, 1000, 1200);
    ctx.fillStyle = '#29231f';
    ctx.font = '48px Georgia';
    ctx.fillText('VELORA / THE LOOK', 60, 85);
    const cols = pieces.length > 3 ? 2 : pieces.length;
    const gap = 24,
      cellW = (880 - gap * (cols - 1)) / cols,
      cellH = 440;
    for (let i = 0; i < pieces.length; i++) {
      const x = 60 + (i % cols) * (cellW + gap),
        y = 130 + Math.floor(i / cols) * (cellH + 75);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = pieces[i].image;
      await new Promise((resolve) => {
        img.onload = () => {
          const scale = Math.max(cellW / img.width, cellH / img.height);
          const w = img.width * scale,
            h = img.height * scale;
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, cellW, cellH);
          ctx.clip();
          ctx.drawImage(img, x + (cellW - w) / 2, y + (cellH - h) / 2, w, h);
          ctx.restore();
          ctx.fillStyle = '#29231f';
          ctx.font = '20px Arial';
          ctx.fillText(pieces[i].name.slice(0, 32), x, y + cellH + 30);
          resolve();
        };
        img.onerror = resolve;
      });
    }
    const a = document.createElement('a');
    a.download = 'velora-outfit.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  }
  function saveOutfit() {
    const pieces = Object.values(selected).filter(Boolean);
    if (!pieces.length || !outfitName.trim()) {
      setNotice('Choose at least one item and give your outfit a name.');
      return;
    }
    setOutfits((v) => [
      {
        id: makeId(),
        name: outfitName.trim(),
        tag: outfitTag,
        items: pieces,
        created_at: new Date().toISOString(),
      },
      ...v,
    ]);
    setOutfitName('');
    setNotice('Outfit saved to your collection.');
  }
  function assignOutfit(id) {
    setPlanner((v) => ({ ...v, [date]: id }));
    setNotice(`Outfit added to ${date}.`);
  }
  async function getWeather() {
    setWeatherBusy(true);
    try {
      const geo = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=en&format=json`,
      ).then((r) => r.json());
      if (!geo.results?.length) throw new Error('Location not found');
      const g = geo.results[0];
      const w = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${g.latitude}&longitude=${g.longitude}&current=temperature_2m,precipitation,rain,weather_code&timezone=auto`,
      ).then((r) => r.json());
      setWeather({
        name: g.name,
        temp: w.current.temperature_2m,
        rain: w.current.rain ?? w.current.precipitation ?? 0,
        code: w.current.weather_code,
      });
    } catch (e) {
      setNotice(e.message || 'Could not load weather.');
    } finally {
      setWeatherBusy(false);
    }
  }
  function makePacking() {
    const tops = items.filter((x) => ['Tops', 'Knitwear'].includes(x.category)),
      bottoms = items.filter((x) => x.category === 'Bottoms'),
      shoes = items.filter((x) => x.category === 'Shoes'),
      layers = items.filter((x) => x.category === 'Outerwear');
    const pick = (arr, n) => arr.slice(0, Math.min(n, arr.length));
    setTripList([
      ...pick(tops, Math.min(3, Math.ceil(tripDays / 2))),
      ...pick(bottoms, Math.min(2, Math.ceil(tripDays / 3))),
      ...pick(shoes, 2),
      ...pick(layers, weather?.temp > 23 ? 0 : 1),
    ]);
  }
  function exportData() {
    const payload = {
      version: 1,
      exported_at: new Date().toISOString(),
      items,
      outfits,
      wear,
      planner,
      wishlist,
      favs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `velora-backup-${today()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
  function importData(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!Array.isArray(data.items)) throw new Error('This file is not a VELORA backup.');
        onImport(data.items);
        setOutfits(data.outfits || []);
        setWear(data.wear || {});
        setPlanner(data.planner || {});
        setWishlist(data.wishlist || []);
        setFavs(data.favs || []);
        setNotice('Backup imported successfully.');
      } catch (e) {
        setNotice(e.message);
      }
    };
    reader.readAsText(file);
  }
  const wornCount = Object.values(wear).reduce((s, x) => s + (x.count || 0), 0),
    never = items.filter(
      (x) => !wear[x.id]?.lastWorn || (Date.now() - new Date(wear[x.id].lastWorn).getTime()) / 86400000 > 60,
    );
  const categoryCounts = categories.map((c) => ({
    name: c,
    count: items.filter((x) => x.category === c).length,
  }));
  const cost = items.reduce((s, x) => s + (Number(x.price) || 0), 0),
    wearTotal = Object.values(wear).reduce((s, x) => s + (x.count || 0), 0);
  const tr = {
    EN: { search: 'Search your pieces', all: 'All categories' },
    FR: { search: 'Rechercher vos pièces', all: 'Toutes catégories' },
    AR: { search: 'ابحث في قطعك', all: 'كل الفئات' },
  }[language];
  return (
    <section className={`wardrobe-tools ${dark ? 'is-dark' : ''}`}>
      <div className="tools-topline">
        <div>
          <p className="eyebrow">YOUR PERSONAL CLOSET / DIGITAL WARDROBE</p>
          <h2>
            Make more of <i>what you own.</i>
          </h2>
        </div>
        <div className="tools-preferences">
          <button onClick={() => setDark((v) => !v)}>{dark ? '☀ LIGHT' : '◐ DARK'}</button>
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option>EN</option>
            <option>FR</option>
            <option>AR</option>
          </select>
        </div>
      </div>
      <div className="tools-tabs">
        {tabs.map((t) => (
          <button key={t} className={tab === t ? 'selected' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {showGuide && (
        <div className="onboarding-guide">
          <div>
            <b>YOUR QUICK START</b>
            <p>
              1. Add photos of your clothes. 2. Build and save outfits. 3. Log what you wear to unlock
              wardrobe insights and planning history.
            </p>
          </div>
          <button
            onClick={() => {
              setShowGuide(false);
              localStorage.setItem(`velora_guide_seen_${account.id}`, '1');
            }}
          >
            GOT IT ×
          </button>
        </div>
      )}
      {notice && (
        <div className="tools-notice">
          {notice}
          {lastDeleted && notice.includes('removed') && (
            <button
              onClick={() => {
                onRestore(lastDeleted);
                setLastDeleted(null);
                setNotice('Removal undone.');
              }}
            >
              UNDO
            </button>
          )}
          <button onClick={() => setNotice('')}>×</button>
        </div>
      )}
      {tab === 'Explore' && (
        <>
          <div className="wardrobe-filterbar">
            <input placeholder={tr.search} value={query} onChange={(e) => setQuery(e.target.value)} />
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="All">{tr.all}</option>
              {categories.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select value={colour} onChange={(e) => setColour(e.target.value)}>
              <option value="All">All colours</option>
              {colours.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <select value={season} onChange={(e) => setSeason(e.target.value)}>
              <option value="All">All seasons</option>
              {['Spring', 'Summer', 'Autumn', 'Winter', 'All season'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <label>
              <input type="checkbox" checked={onlyFav} onChange={(e) => setOnlyFav(e.target.checked)} />{' '}
              Favourites
            </label>
          </div>
          <div className="product-grid">
            {filtered.map((item) => (
              <article className="tool-item" key={item.id}>
                <img src={item.image} alt={item.name} />
                <div>
                  <Link to={`/wardrobe/${encodeURIComponent(item.id)}`} className="text-link">
                    {item.name} ↗
                  </Link>
                  <small>
                    {item.category} · {item.color}
                  </small>
                  <small className="garment-weather-scores">
                    WEATHER FIT ·{' '}
                    {['Spring', 'Summer', 'Autumn', 'Winter']
                      .map(
                        (season) =>
                          `${season.slice(0, 3).toUpperCase()} ${garmentWeatherScore(item, season) > 0 ? '+' : ''}${garmentWeatherScore(item, season)}`,
                      )
                      .join(' · ')}
                  </small>
                  <small>
                    Worn {wear[item.id]?.count || 0} times{' '}
                    {wear[item.id]?.lastWorn ? `· last ${wear[item.id].lastWorn}` : '· never logged'}
                  </small>
                  <div className="tool-item-actions">
                    <button
                      onClick={() =>
                        setFavs((v) =>
                          v.includes(item.id) ? v.filter((x) => x !== item.id) : [...v, item.id],
                        )
                      }
                    >
                      {favs.includes(item.id) ? '♥ SAVED' : '♡ SAVE'}
                    </button>
                    <button onClick={() => wearItem(item.id)}>LOG WORN</button>
                    <button onClick={() => onEdit(item)}>EDIT</button>
                    <button
                      onClick={() => {
                        setLastDeleted(item);
                        onRemove(item.id);
                        setNotice(`${item.name} removed. You can undo this action.`);
                      }}
                    >
                      REMOVE
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {!filtered.length && <p className="muted">No pieces match those filters. Try clearing a filter.</p>}
          <p className="muted">
            {filtered.length} of {items.length} pieces · {never.length} pieces not worn in 60+ days
          </p>
        </>
      )}
      {tab === 'Outfit builder' && (
        <div className="tools-two-col">
          <div>
            <p className="eyebrow">MIX & MATCH</p>
            <h3>Build your outfit.</h3>
            <p className="muted">
              Choose pieces for each slot, or get a quick rule-free shuffle. Save the look to your outfit
              collection.
            </p>
            <button className="outline-button" onClick={outfitOfDay}>
              ✳ OUTFIT OF THE DAY
            </button>
            {slotRules.map(([slot, cats]) => (
              <label className="studio-label" key={slot}>
                {slot.toUpperCase()}
                <select
                  value={selected[slot] || ''}
                  onChange={(e) =>
                    setSelected((v) => ({
                      ...v,
                      [slot]: e.target.value ? items.find((x) => String(x.id) === e.target.value) : null,
                    }))
                  }
                >
                  <option value="">Choose a piece</option>
                  {items
                    .filter((x) => cats.includes(x.category))
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                </select>
              </label>
            ))}
            <input
              placeholder="Name this outfit"
              value={outfitName}
              onChange={(e) => setOutfitName(e.target.value)}
            />
            <select value={outfitTag} onChange={(e) => setOutfitTag(e.target.value)}>
              {['Work', 'Casual', 'Event', 'Travel', 'Weekend'].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <button className="dark-button" onClick={saveOutfit}>
              SAVE OUTFIT ↗
            </button>
            <button className="outline-button" onClick={exportOutfit}>
              EXPORT OUTFIT PNG
            </button>
          </div>
          <div>
            <div className="saved-outfit-board">
              <p className="eyebrow">YOUR OUTFIT CANVAS</p>
              <div className="mini-outfit-grid">
                {Object.entries(selected)
                  .filter(([, x]) => x)
                  .map(([slot, x]) => (
                    <div key={slot}>
                      <img src={x.image} alt={x.name} />
                      <small>{slot}</small>
                      <b>{x.name}</b>
                    </div>
                  ))}
              </div>
            </div>
            <h3>Saved outfits ({outfits.length})</h3>
            {outfits.map((o) => (
              <article className="saved-look" key={o.id}>
                <b>{o.name}</b>
                <span>
                  {o.tag} · {o.items.length} pieces
                </span>
                <button
                  onClick={() => {
                    setSelected(
                      Object.fromEntries(
                        o.items.map((x, i) => [
                          slotRules[i]?.[0] || `Piece ${i + 1}`,
                          items.find((it) => it.id === x.id) || x,
                        ]),
                      ),
                    );
                    setNotice('Outfit loaded into the builder.');
                  }}
                >
                  LOAD
                </button>
              </article>
            ))}
          </div>
        </div>
      )}
      {tab === 'Calendar & wear' && (
        <div className="tools-two-col">
          <div>
            <p className="eyebrow">OUTFIT PLANNER</p>
            <h3>Plan what you’ll wear.</h3>
            <label className="studio-label">
              DATE
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label className="studio-label">
              SAVED OUTFIT
              <select id="planned-outfit">
                <option value="">Choose an outfit</option>
                {outfits.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="dark-button"
              onClick={() => {
                const id = document.getElementById('planned-outfit').value;
                if (id) assignOutfit(id);
                else setNotice('Save an outfit first, then select it here.');
              }}
            >
              ADD TO CALENDAR
            </button>
            <h3>Upcoming & past plans</h3>
            {Object.entries(planner)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([d, id]) => (
                <div className="saved-look" key={d}>
                  <b>{d}</b>
                  <span>{outfits.find((o) => o.id === id)?.name || 'Outfit'}</span>
                  <button
                    onClick={() =>
                      setPlanner((v) => {
                        const n = { ...v };
                        delete n[d];
                        return n;
                      })
                    }
                  >
                    REMOVE
                  </button>
                </div>
              ))}
          </div>
          <div>
            <p className="eyebrow">WEAR TRACKER</p>
            <h3>Recently worn.</h3>
            {items.map((x) => (
              <div className="saved-look" key={x.id}>
                <b>{x.name}</b>
                <span>
                  {wear[x.id]?.count || 0} wears · {wear[x.id]?.lastWorn || 'Not logged'}
                </span>
                <button onClick={() => wearItem(x.id)}>+ WORN</button>
              </div>
            ))}
            <h3>Not worn in 60 days ({never.length})</h3>
            {never.slice(0, 8).map((x) => (
              <p className="muted" key={x.id}>
                {x.name}
              </p>
            ))}
          </div>
        </div>
      )}
      {tab === 'Insights' && (
        <>
          <div className="insight-cards">
            <div>
              <b>{items.length}</b>
              <span>WARDROBE PIECES</span>
            </div>
            <div>
              <b>{wornCount}</b>
              <span>WEAR LOGS</span>
            </div>
            <div>
              <b>{outfits.length}</b>
              <span>SAVED OUTFITS</span>
            </div>
            <div>
              <b>{never.length}</b>
              <span>NOT WORN 60+ DAYS</span>
            </div>
            <div>
              <b>{wearTotal ? `${(cost / wearTotal).toFixed(1)} TND` : '—'}</b>
              <span>EST. COST / WEAR*</span>
            </div>
          </div>
          <div className="insight-columns">
            <div>
              <h3>Category breakdown</h3>
              {categoryCounts.map((c) => (
                <div className="bar-row" key={c.name}>
                  <span>{c.name}</span>
                  <div>
                    <i style={{ width: `${items.length ? (c.count / items.length) * 100 : 0}%` }} />
                  </div>
                  <b>{c.count}</b>
                </div>
              ))}
            </div>
            <div>
              <h3>Colour distribution</h3>
              {colours.map((c) => (
                <div className="bar-row" key={c}>
                  <span>{c}</span>
                  <div>
                    <i
                      style={{
                        width: `${(items.filter((x) => x.color === c).length / items.length) * 100}%`,
                      }}
                    />
                  </div>
                  <b>{items.filter((x) => x.color === c).length}</b>
                </div>
              ))}
            </div>
          </div>
          <p className="muted">
            *Estimated total item value divided by recorded wears. Add accurate item prices for a meaningful
            cost-per-wear figure.
          </p>
        </>
      )}
      {tab === 'Weather & packing' && (
        <div className="tools-two-col">
          <div>
            <p className="eyebrow">WEATHER-AWARE EDIT</p>
            <h3>Dress for the day.</h3>
            <div className="inline-input">
              <input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="City e.g. Tunis" />
              <button onClick={getWeather} disabled={weatherBusy}>
                {weatherBusy ? 'LOADING…' : 'GET WEATHER'}
              </button>
            </div>
            {weather && (
              <div className="weather-result">
                <b>
                  {weather.name} · {Math.round(weather.temp)}°C
                </b>
                <span>{weather.rain > 0 ? `Rain: ${weather.rain} mm` : 'No current rain reported'}</span>
                <p>
                  {items
                    .filter((x) =>
                      weather.temp > 24
                        ? !['Outerwear'].includes(x.category)
                        : weather.temp < 16
                          ? ['Knitwear', 'Outerwear'].includes(x.category)
                          : true,
                    )
                    .filter((x) => (weather.rain > 0 ? !/suede|canvas/i.test(x.name) : true))
                    .slice(0, 6)
                    .map((x) => x.name)
                    .join(' · ')}
                </p>
              </div>
            )}
            <p className="muted">
              Powered by Open-Meteo public forecast data. Weather availability depends on your internet
              connection.
            </p>
          </div>
          <div>
            <p className="eyebrow">TRAVEL CAPSULE</p>
            <h3>Pack lighter.</h3>
            <label className="studio-label">
              TRIP LENGTH · {tripDays} DAYS
              <input
                type="range"
                min="1"
                max="21"
                value={tripDays}
                onChange={(e) => setTripDays(Number(e.target.value))}
              />
            </label>
            <button className="dark-button" onClick={makePacking}>
              GENERATE PACKING LIST
            </button>
            {tripList.map((x) => (
              <div className="saved-look" key={x.id}>
                <b>{x.name}</b>
                <span>{x.category}</span>
                <label>
                  <input type="checkbox" /> Packed
                </label>
              </div>
            ))}
          </div>
        </div>
      )}
      {tab === 'Wishlist & backup' && (
        <div className="tools-two-col">
          <div>
            <p className="eyebrow">WARDROBE GAP ANALYSIS</p>
            <h3>What’s missing?</h3>
            <p className="muted">
              Your closet has {items.length} pieces. These are useful categories with no pieces yet.
            </p>
            {categories
              .filter((c) => !items.some((x) => x.category === c))
              .map((c) => (
                <div className="saved-look" key={c}>
                  <b>{c}</b>
                  <button
                    onClick={() => {
                      setWishName(c);
                      setNotice(`${c} added as a wishlist idea — confirm below.`);
                    }}
                  >
                    ADD TO WISHLIST
                  </button>
                </div>
              ))}
            <h3>Your wishlist</h3>
            <div className="inline-input">
              <input
                value={wishName}
                onChange={(e) => setWishName(e.target.value)}
                placeholder="e.g. navy blazer"
              />
              <button
                onClick={() => {
                  if (wishName.trim()) {
                    setWishlist((v) => [
                      { id: makeId(), name: wishName.trim(), created_at: new Date().toISOString() },
                      ...v,
                    ]);
                    setWishName('');
                  }
                }}
              >
                ADD
              </button>
            </div>
            {wishlist.map((w) => (
              <div className="saved-look" key={w.id}>
                <b>{w.name}</b>
                <button onClick={() => setWishlist((v) => v.filter((x) => x.id !== w.id))}>REMOVE</button>
              </div>
            ))}
          </div>
          <div>
            <p className="eyebrow">YOUR DATA, YOURS</p>
            <h3>Backup & move.</h3>
            <p className="muted">
              Export your wardrobe, outfits, wear log, planner and wishlist to a JSON file. Import it on
              another browser to restore your data.
            </p>
            <button className="dark-button" onClick={exportData}>
              EXPORT BACKUP (.JSON)
            </button>
            <button className="outline-button" onClick={() => fileRef.current?.click()}>
              IMPORT BACKUP
            </button>
            <input
              ref={fileRef}
              hidden
              type="file"
              accept="application/json,.json"
              onChange={(e) => importData(e.target.files?.[0])}
            />
          </div>
        </div>
      )}
    </section>
  );
}
