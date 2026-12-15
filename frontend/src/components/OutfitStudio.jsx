import React, { useMemo, useState } from 'react';

const slots = [
  { key: 'top', label: 'Top', accepts: (x) => ['Tops', 'Knitwear'].includes(x.category) },
  { key: 'bottom', label: 'Bottom', accepts: (x) => x.category === 'Bottoms' },
  { key: 'outerwear', label: 'Outerwear', accepts: (x) => x.category === 'Outerwear' },
  { key: 'shoes', label: 'Shoes', accepts: (x) => x.category === 'Shoes' },
  { key: 'bag', label: 'Bag', accepts: (x) => x.category === 'Accessories' && /bag/i.test(x.name) },
  {
    key: 'accessory',
    label: 'Accessory',
    accepts: (x) => x.category === 'Accessories' && !/bag/i.test(x.name),
  },
];
const colourPairs = {
  blue: ['sand', 'ecru', 'white', 'charcoal', 'navy', 'brown', 'ivory'],
  forest: ['sand', 'ecru', 'oatmeal', 'black'],
  rust: ['navy', 'ecru', 'sand'],
  burgundy: ['grey', 'black', 'white', 'denim', 'navy'],
  black: ['white', 'grey', 'denim', 'blue', 'burgundy', 'ivory'],
  olive: ['white', 'ecru', 'navy', 'sand', 'black'],
  indigo: ['white', 'sand', 'grey', 'brown', 'navy', 'ivory'],
  tan: ['navy', 'white', 'denim', 'olive', 'black'],
  silver: ['black', 'white', 'navy', 'grey'],
};
const neutral = ['white', 'ivory', 'sand', 'ecru', 'charcoal', 'navy', 'black', 'grey', 'oatmeal', 'brown'];
const occasions = ['Everyday', 'Work', 'Weekend', 'Evening'];
const styles = ['Any style', 'minimal', 'smart-casual', 'streetwear', 'classic', 'casual'];
const seasons = ['Any season', 'Spring', 'Summer', 'Autumn', 'Winter'];
const colorHex = (value) =>
  ({
    white: '#f4f0e8',
    ivory: '#eee5d5',
    sand: '#c9b394',
    ecru: '#dfd1bb',
    charcoal: '#45413e',
    navy: '#26334a',
    black: '#292725',
    grey: '#9a9994',
    oatmeal: '#c9bda9',
    brown: '#684735',
    tan: '#a66e45',
    blue: '#829ab9',
    indigo: '#34445e',
    forest: '#425b4c',
    rust: '#a75e42',
    burgundy: '#713e4b',
    olive: '#73734e',
    silver: '#aaa9a6',
  })[String(value || 'sand').toLowerCase()] || '#c9b394';
function weatherFitScore(item, season) {
  if (season === 'Any season') return 1;
  const category = item.category;
  const explicit = (item.season || []).map((x) => String(x).toLowerCase());
  const scores = {
    Outerwear: { Spring: 1, Summer: -2, Autumn: 2, Winter: 2 },
    Knitwear: { Spring: 0, Summer: -2, Autumn: 1, Winter: 2 },
    Tops: { Spring: 1, Summer: 2, Autumn: 1, Winter: -1 },
    Bottoms: { Spring: 1, Summer: 1, Autumn: 1, Winter: 0 },
    Shoes: { Spring: 1, Summer: 1, Autumn: 1, Winter: 0 },
    Accessories: { Spring: 1, Summer: 1, Autumn: 1, Winter: 1 },
  };
  const base = scores[category]?.[season] ?? 0;
  if (
    explicit.length &&
    !explicit.includes('all season') &&
    !explicit.includes('all-season') &&
    !explicit.includes(season.toLowerCase())
  )
    return -2;
  return base;
}
function pairCompatibility(a, b) {
  let score = 0;
  const ac = String(a.color || '').toLowerCase(),
    bc = String(b.color || '').toLowerCase();
  if (ac && ac === bc) score += 1;
  else if (colourPairs[ac]?.includes(bc) || colourPairs[bc]?.includes(ac)) score += 4;
  else if (neutral.includes(ac) || neutral.includes(bc)) score += 2;
  if (a.formality != null && b.formality != null)
    score += Math.max(0, 3 - Math.abs(a.formality - b.formality));
  if (a.style?.some((tag) => b.style?.includes(tag))) score += 3;
  return score;
}
function itemScore(item, chosen, { occasion, style, season }) {
  let score = neutral.includes((item.color || '').toLowerCase()) ? 2 : 0;
  chosen.forEach((other) => {
    if (other && other.id !== item.id) score += pairCompatibility(item, other);
  });
  if (style !== 'Any style' && item.style?.includes(style)) score += 4;
  score += weatherFitScore(item, season) * 2;
  if (occasion === 'Work') score += item.formality >= 4 ? 4 : item.formality <= 2 ? -3 : 1;
  if (
    occasion === 'Evening' &&
    ['black', 'burgundy', 'charcoal', 'silver', 'brown'].includes(String(item.color || '').toLowerCase())
  )
    score += 2;
  if (occasion === 'Weekend' && item.formality <= 3) score += 2;
  if (occasion === 'Everyday' && item.formality >= 2 && item.formality <= 4) score += 2;
  return score;
}
function outfitScore(items, season) {
  if (!items.length) return 0;
  const weather = items.reduce((sum, item) => sum + weatherFitScore(item, season), 0) / items.length;
  let pairs = 0,
    count = 0;
  for (let i = 0; i < items.length; i++)
    for (let j = i + 1; j < items.length; j++) {
      pairs += pairCompatibility(items[i], items[j]);
      count++;
    }
  const compatibility = count ? Math.min(100, Math.round((pairs / count / 10) * 100)) : 70;
  const weatherPercent = Math.max(0, Math.min(100, Math.round(((weather + 2) / 4) * 100)));
  return Math.round(compatibility * 0.65 + weatherPercent * 0.35);
}

function Figure({ items, gender, onPick }) {
  const top = items.top,
    bottom = items.bottom,
    outer = items.outerwear,
    shoes = items.shoes;
  const topC = colorHex(top?.color),
    bottomC = colorHex(bottom?.color),
    outerC = colorHex(outer?.color),
    shoeC = colorHex(shoes?.color);
  const female = gender === 'female';
  return (
    <svg
      className="fashion-figure"
      viewBox="0 0 360 590"
      role="img"
      aria-label={`${female ? 'Female' : 'Male'} illustrated figure wearing the selected outfit`}
    >
      <ellipse cx="180" cy="562" rx="83" ry="15" fill="#d8cfc2" opacity=".65" />
      {/* neck, head and hair */}
      <path d="M160 92 Q180 78 200 92 L198 126 Q180 143 162 126Z" fill="#d8b79e" />
      <ellipse
        cx="180"
        cy="65"
        rx={female ? 39 : 37}
        ry="48"
        fill="#e5c7ad"
        stroke="#292622"
        strokeWidth="2"
      />
      <path
        d={
          female
            ? 'M143 70 Q132 2 180 8 Q230 3 219 80 L208 45 Q180 28 151 48Z'
            : 'M144 53 Q143 8 180 12 Q220 12 216 57 L205 38 Q178 23 151 43Z'
        }
        fill="#302b2b"
      />
      {/* arms */}
      <path
        d="M137 160 Q116 178 108 236 L96 319 Q94 337 108 340 Q120 341 124 323 L147 244Z"
        fill="#e5c7ad"
        stroke="#292622"
        strokeWidth="2"
      />
      <path
        d="M223 160 Q244 178 252 236 L264 319 Q266 337 252 340 Q240 341 236 323 L213 244Z"
        fill="#e5c7ad"
        stroke="#292622"
        strokeWidth="2"
      />
      {/* torso and top */}
      <path
        d="M145 132 Q180 145 215 132 L239 168 Q224 205 225 278 L135 278 Q136 205 121 168Z"
        fill={topC}
        stroke="#292622"
        strokeWidth="2.5"
      />
      <path d="M158 137 L180 165 L202 137" fill="none" stroke="#a79a88" strokeWidth="2" />
      {/* jacket / outer layer */}
      {outer && (
        <>
          <path
            d="M137 143 L111 158 L103 292 L137 305 L153 205 L180 239 L207 205 L223 305 L257 292 L249 158 L223 143 L202 159 L180 188 L158 159Z"
            fill={outerC}
            stroke="#292622"
            strokeWidth="2.5"
          />
          <path
            d="M180 188 L180 300 M153 205 L166 225 M207 205 L194 225"
            stroke="#756858"
            strokeWidth="2"
            fill="none"
          />
        </>
      )}
      {/* lower body */}
      {female && bottom?.name?.toLowerCase().includes('skirt') ? (
        <path
          d="M137 275 L223 275 L246 447 Q180 474 114 447Z"
          fill={bottomC}
          stroke="#292622"
          strokeWidth="2.5"
        />
      ) : (
        <>
          <path
            d="M137 273 L180 281 L176 461 L145 461 L126 300Z"
            fill={bottomC}
            stroke="#292622"
            strokeWidth="2.5"
          />
          <path
            d="M180 281 L223 273 L234 300 L215 461 L184 461Z"
            fill={bottomC}
            stroke="#292622"
            strokeWidth="2.5"
          />
          <path d="M180 285 L180 455" stroke="#74685a" strokeWidth="1.5" />
        </>
      )}
      {/* shoes */}
      <path
        d="M145 456 L176 456 L176 510 Q168 523 127 520 Q118 517 128 507Z"
        fill={shoeC}
        stroke="#292622"
        strokeWidth="2.5"
      />
      <path
        d="M184 456 L215 456 L232 507 Q242 517 231 520 Q190 523 184 510Z"
        fill={shoeC}
        stroke="#292622"
        strokeWidth="2.5"
      />
      <path d="M129 510 Q151 516 176 510 M184 510 Q208 516 232 510" stroke="#fff" strokeWidth="3" />
      {items.bag && (
        <>
          <path d="M218 185 Q248 185 258 232 L242 294" fill="none" stroke="#5a4030" strokeWidth="7" />
          <rect
            x="224"
            y="222"
            width="48"
            height="55"
            rx="8"
            fill={colorHex(items.bag.color)}
            stroke="#292622"
            strokeWidth="2"
          />
        </>
      )}
      {slots
        .filter((s) => items[s.key])
        .map((s, i) => {
          const pos = {
            top: [180, 187],
            bottom: [181, 360],
            outerwear: [112, 240],
            shoes: [218, 505],
            bag: [259, 251],
            accessory: [220, 112],
          }[s.key];
          return (
            <g key={s.key} className="figure-hotspot" onClick={() => onPick(s.key)}>
              <circle cx={pos[0]} cy={pos[1]} r="13" fill="#f9f3ea" stroke="#8c7762" strokeWidth="1.5" />
              <text x={pos[0]} y={pos[1] + 5} textAnchor="middle" fontSize="16" fill="#4c4035">
                +
              </text>
            </g>
          );
        })}
    </svg>
  );
}
export default function OutfitStudio({ items = [], gender = 'male', onAiGenerate = null }) {
  const [occasion, setOccasion] = useState('Everyday'),
    [style, setStyle] = useState('Any style'),
    [season, setSeason] = useState('Any season');
  const [fixed, setFixed] = useState({}),
    [look, setLook] = useState({}),
    [seed, setSeed] = useState(0),
    [generated, setGenerated] = useState(false),
    [view, setView] = useState('figure'),
    [activeSlot, setActiveSlot] = useState('top');
  const [aiBusy, setAiBusy] = useState(false),
    [aiAnalysis, setAiAnalysis] = useState(''),
    [aiProvider, setAiProvider] = useState(''),
    [aiError, setAiError] = useState('');
  const settings = { occasion, style, season };
  const choices = useMemo(
    () => Object.fromEntries(slots.map((slot) => [slot.key, items.filter(slot.accepts)])),
    [items],
  );
  const current = Object.fromEntries(
    Object.entries(look)
      .map(([key, id]) => [key, items.find((item) => String(item.id) === String(id))])
      .filter(([, item]) => item),
  );
  const outfitItems = slots.filter((slot) => current[slot.key]);
  const selectedCount = Object.values(fixed).filter(Boolean).length;
  const generatedScore = outfitScore(outfitItems.map((slot) => current[slot.key]).filter(Boolean), season);
  function generate() {
    if (!items.length) {
      setGenerated(false);
      setAiError('Your VELORA wardrobe is empty. Add a few garments first.');
      return;
    }
    const next = {};
    Object.entries(fixed).forEach(([key, id]) => {
      if (id) next[key] = items.find((item) => String(item.id) === String(id));
    });
    const selected = () => Object.values(next).filter(Boolean);
    slots.forEach((slot) => {
      if (next[slot.key]) return;
      const candidates = choices[slot.key] || [];
      if (!candidates.length) return;
      if (slot.key === 'outerwear' && season === 'Summer') return;
      const ranked = candidates
        .map((item, index) => ({
          item,
          score: itemScore(item, selected(), settings) + ((index + seed) % 7) / 100,
        }))
        .sort((a, b) => b.score - a.score);
      if (ranked.length) next[slot.key] = ranked[seed % Math.min(4, ranked.length)].item;
    });
    setLook(Object.fromEntries(Object.entries(next).map(([key, item]) => [key, item.id])));
    setSeed((v) => v + 1);
    setGenerated(true);
  }
  async function generateWithAI() {
    if (!items.length) {
      setAiError('Your VELORA wardrobe is empty. Add a few garments first.');
      return;
    }
    if (!onAiGenerate) {
      setAiError('Sign in to a personal account to use AI styling.');
      return;
    }
    setAiBusy(true);
    setAiError('');
    setAiAnalysis('');
    try {
      const request = `Occasion: ${occasion}. Style: ${style}. Season: ${season}. Keep pinned pieces: ${JSON.stringify(fixed)}. Build a cohesive outfit.`;
      const result = await onAiGenerate(request);
      const next = { ...result.slots };
      Object.entries(fixed).forEach(([k, id]) => {
        if (id) next[k] = id;
      });
      setLook(next);
      setAiAnalysis(
        `${result.analysis || ''}\n\nVELORA OUTFIT SCORE: ${result.outfitScore ?? '—'}/100 · WEATHER: ${result.weatherScore ?? '—'}/100 · COMPATIBILITY: ${result.compatibilityScore ?? '—'}/100`,
      );
      setAiProvider(result.provider || 'AI');
      setGenerated(true);
      setView('figure');
    } catch (e) {
      setAiError(e.message || 'AI generation failed.');
    } finally {
      setAiBusy(false);
    }
  }
  function clearSlot(key) {
    setLook((prev) => ({ ...prev, [key]: '' }));
    setFixed((prev) => ({ ...prev, [key]: '' }));
  }
  function swap(key, id) {
    setLook((prev) => ({ ...prev, [key]: id || '' }));
  }
  function swapNext(key) {
    const list = choices[key] || [];
    if (list.length < 2) return;
    const currentId = String(look[key] || '');
    const index = list.findIndex((item) => String(item.id) === currentId);
    const next = list[(index + 1 + list.length) % list.length];
    setLook((prev) => ({ ...prev, [key]: next.id }));
  }
  const setPinned = (key, value) => setFixed((prev) => ({ ...prev, [key]: value || '' }));
  return (
    <section className="outfit-panel editorial-studio" id="outfit-studio">
      <div className="studio-controls">
        <p className="eyebrow">THE VELORA STYLIST</p>
        <h2>
          Build a look, <i>your way.</i>
        </h2>
        <p className="muted">Pin the pieces you love. The stylist completes the outfit around them.</p>
        <div className="studio-filters">
          <label className="studio-label">
            OCCASION
            <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>
              {occasions.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="studio-label">
            STYLE
            <select value={style} onChange={(e) => setStyle(e.target.value)}>
              {styles.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="studio-label">
            SEASON
            <select value={season} onChange={(e) => setSeason(e.target.value)}>
              {seasons.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="pin-heading">
          <strong>START WITH YOUR OWN PIECES</strong>
          <span>{selectedCount} PINNED</span>
        </div>
        <div className="pin-grid">
          {slots.map((slot) => (
            <label className="studio-label pin-label" key={slot.key}>
              {slot.label}
              <select value={fixed[slot.key] || ''} onChange={(e) => setPinned(slot.key, e.target.value)}>
                <option value="">Let stylist choose</option>
                {choices[slot.key].map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <button className="dark-button generate-button" onClick={generate} disabled={!items.length}>
          GENERATE A COMPLETE LOOK <span>↗</span>
        </button>
        {onAiGenerate && (
          <button
            className="outline-button generate-button"
            onClick={generateWithAI}
            disabled={aiBusy || !items.length}
          >
            {aiBusy ? 'ASKING YOUR AI STYLIST...' : 'GENERATE WITH AI + ANALYSIS ↗'}
          </button>
        )}
        {aiError && <p className="auth-error">{aiError}</p>}
        {aiAnalysis && (
          <div className="formula-card">
            <strong>AI STYLE ANALYSIS · {aiProvider}</strong>
            <p>{aiAnalysis}</p>
          </div>
        )}
        {generated && (
          <p className="score-note">
            LOOK SCORE · {generatedScore}/100 ·{' '}
            {selectedCount ? `${selectedCount} PIECES KEPT` : 'STYLIST SELECTED THE LOOK'}
          </p>
        )}
        <button
          className="formula-toggle"
          onClick={() => setView((v) => (v === 'formula' ? 'figure' : 'formula'))}
        >
          HOW THE STYLIST DECIDES
        </button>
        {view === 'formula' && (
          <div className="formula-card">
            <strong>THE STYLING SCORE</strong>
            <p>
              Every garment receives a weather-fit score for the selected season. Outfit compatibility then
              combines colour, shared style and formality. The score is transparent and rule-based.
            </p>
            <ul>
              <li>Weather fit: −2 (poor) to +2 (excellent)</li>
              <li>Harmonious colour pairing: +4</li>
              <li>Neutral colour balance: +2</li>
              <li>Shared style tags: +3</li>
              <li>Similar formality: up to +3</li>
              <li>Occasion suitability: up to +4</li>
            </ul>
          </div>
        )}
      </div>
      <div className="look-workspace editorial-workspace">
        <div className="look-mode-bar">
          <span>VELORA / THE LOOK</span>
          <div className="look-mode-switch">
            <button className={view === 'figure' ? 'selected' : ''} onClick={() => setView('figure')}>
              ON THE FIGURE
            </button>
            <button className={view === 'board' ? 'selected' : ''} onClick={() => setView('board')}>
              PIN BOARD
            </button>
          </div>
          <span>{outfitItems.length} PIECES</span>
        </div>
        {!generated ? (
          <div className="editorial-empty">
            <span>✳</span>
            <h3>Your look starts here.</h3>
            <p>
              Add garments to your VELORA wardrobe first. Every generated look is built only from your own
              saved pieces.
            </p>
          </div>
        ) : view === 'figure' ? (
          <div className="figure-layout">
            <div className="figure-stage">
              <div className="figure-caption">
                THE LOOK · {gender === 'female' ? 'WOMENSWEAR' : 'MENSWEAR'}
              </div>
              <Figure items={current} gender={gender} onPick={setActiveSlot} />
              <div className="figure-foot">
                {outfitItems.length} PIECES · {occasion.toUpperCase()}
              </div>
            </div>
            <div className="outfit-piece-list">
              <div className="piece-list-title">OUTFIT PIECES</div>
              {slots.map(
                (slot) =>
                  current[slot.key] && (
                    <div
                      className={`piece-list-row ${activeSlot === slot.key ? 'active' : ''}`}
                      key={slot.key}
                      onClick={() => setActiveSlot(slot.key)}
                    >
                      <img src={current[slot.key].image} alt="" />
                      <div className="piece-meta">
                        <strong>{current[slot.key].name}</strong>
                        <small>
                          {current[slot.key].category.toUpperCase()} · WEATHER{' '}
                          {weatherFitScore(current[slot.key], season) > 0 ? '+' : ''}
                          {weatherFitScore(current[slot.key], season)}
                        </small>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          swapNext(slot.key);
                          setActiveSlot(slot.key);
                        }}
                      >
                        Swap
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          clearSlot(slot.key);
                        }}
                      >
                        Clear
                      </button>
                    </div>
                  ),
              )}
            </div>
          </div>
        ) : (
          <div className="pinboard-view">
            <div className="pinboard-grid">
              {slots.map(
                (slot) =>
                  current[slot.key] && (
                    <button
                      className={`pinboard-card pin-${slot.key}`}
                      key={slot.key}
                      onClick={() => {
                        setActiveSlot(slot.key);
                        setView('figure');
                      }}
                    >
                      <img src={current[slot.key].image} alt={current[slot.key].name} />
                      <span>{current[slot.key].name}</span>
                    </button>
                  ),
              )}
            </div>
            <p className="pinboard-note">
              A PERSONAL EDIT · {occasion.toUpperCase()} · {outfitItems.length} PIECES
            </p>
          </div>
        )}
        {generated && (
          <div className="piece-editor">
            <div className="editor-heading">
              <strong>EDIT YOUR LOOK</strong>
              <span>SWAP ANY PIECE</span>
            </div>
            {slots.map((slot) => (
              <label className="edit-row" key={slot.key}>
                <span>{slot.label}</span>
                <select value={current[slot.key]?.id || ''} onChange={(e) => swap(slot.key, e.target.value)}>
                  <option value="">
                    {['outerwear', 'bag', 'accessory'].includes(slot.key) ? 'Leave empty' : 'Choose item'}
                  </option>
                  {choices[slot.key].map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <button type="button" className="outline-button" onClick={() => clearSlot(slot.key)}>
                  CLEAR
                </button>
              </label>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
