import React, { useEffect, useState, useRef } from 'react';
import {
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom';
import TopBar from './components/TopBar.jsx';
import Hero from './components/Hero.jsx';
import ProductCard from './components/ProductCard.jsx';
import OutfitStudio from './components/OutfitStudio.jsx';
import ShopGaps from './components/ShopGaps.jsx';
import AuthPage from './components/AuthPage.jsx';
import PartnerDashboard from './components/PartnerDashboard.jsx';
import AddWardrobeItem from './components/AddWardrobeItem.jsx';
import WardrobeTools from './components/WardrobeTools.jsx';
import ReviewDesk from './components/ReviewDesk.jsx';
import { initialItems } from './data/items.js';
import { femaleItems } from './data/femaleItems.js';
import {
  authApi,
  aiApi,
  wardrobeApi,
  dataApi,
  partnerApi,
  setToken,
  getToken,
} from './services/api.js';
const pathFor = {
  home: '/',
  auth: '/login',
  wardrobe: '/wardrobe',
  stylist: '/stylist',
  shop: '/shop',
  partner: '/partner',
  review: '/admin/review',
};
function Guard({ account, roles, children }) {
  const location = useLocation();
  if (!account) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(account.accountType)) return <Navigate to="/" replace />;
  return children;
}
function ItemRoute({ items }) {
  const { itemId } = useParams();
  const item = items.find((x) => String(x.id) === itemId);
  return (
    <section className="page-space">
      {item ? (
        <>
          <p className="eyebrow">PRIVATE WARDROBE / ITEM DETAILS</p>
          <h1 className="page-title">{item.name}</h1>
          <p className="muted">
            {[item.category, item.color, item.style].filter(Boolean).join(' · ')}
          </p>
        </>
      ) : (
        <>
          <h1 className="page-title">Item not found.</h1>
          <p className="muted">This item may have been removed from your wardrobe.</p>
        </>
      )}
      <Link to="/wardrobe" className="text-link">
        ← BACK TO WARDROBE
      </Link>
    </section>
  );
}
function AppShell() {
  const navigate = useNavigate(),
    location = useLocation();
  const [filter, setFilter] = useState('All');
  const [account, setAccount] = useState(null);
  const [checking, setChecking] = useState(() => !!getToken());
  const pendingSave = useRef(Promise.resolve());
  const savedItems = useRef([]),
    savedFavs = useRef([]);
  const [personalItems, setPersonalItems] = useState([]),
    [favs, setFavs] = useState([]),
    [partnerProducts, setPartnerProducts] = useState([]);
  const [authMode, setAuthMode] = useState('login'),
    [notice, setNotice] = useState(''),
    [remoteOwnerId, setRemoteOwnerId] = useState(null);
  const page =
    location.pathname === '/login'
      ? 'auth'
      : location.pathname === '/wardrobe'
        ? 'wardrobe'
        : location.pathname.startsWith('/wardrobe/')
          ? 'wardrobe'
          : location.pathname === '/stylist'
            ? 'stylist'
            : location.pathname === '/shop'
              ? 'shop'
              : location.pathname === '/partner'
                ? 'partner'
                : location.pathname === '/admin/review'
                  ? 'review'
                  : 'home';
  const setPage = (id) => navigate(pathFor[id] || '/');

  useEffect(() => {
    let active = true;
    function expire() {
      setAccount(null);
      setPartnerProducts([]);
      setNotice('Your session expired. Please sign in again.');
    }
    window.addEventListener('velora-expired', expire);
    if (getToken())
      authApi
        .me()
        .then((r) => {
          if (active) setAccount(r.user);
        })
        .catch((e) => {
          if (active && getToken()) setNotice(e.message);
        })
        .finally(() => {
          if (active) setChecking(false);
        });
    return () => {
      active = false;
      window.removeEventListener('velora-expired', expire);
    };
  }, []);
  useEffect(() => {
    let active = true;
    setRemoteOwnerId(null);
    if (!account) {
      setPersonalItems([]);
      setFavs([]);
      return;
    }
    async function load() {
      if (account.accountType === 'user') {
        const [w, f] = await Promise.all([wardrobeApi.get(), dataApi.get('favorites')]);
        if (!active) return;
        const items = w.initialized
          ? w.items
          : account.gender === 'female'
            ? femaleItems
            : initialItems;
        if (!w.initialized) await wardrobeApi.save(items);
        if (!active) return;
        savedItems.current = items;
        savedFavs.current = f.data || [];
        setPersonalItems(items);
        setFavs(savedFavs.current);
        setRemoteOwnerId(account.id);
      }
      const result = await (account.accountType === 'partner'
        ? partnerApi.mine()
        : account.accountType === 'admin'
          ? partnerApi.admin()
          : partnerApi.shop());
      if (active) setPartnerProducts(result.products);
    }
    load().catch((e) => {
      if (active) setNotice('Could not load your cloud data: ' + e.message);
    });
    return () => {
      active = false;
    };
  }, [account]);
  useEffect(() => {
    if (!account || remoteOwnerId !== account.id || savedItems.current === personalItems) return;
    const previous = savedItems.current;
    savedItems.current = personalItems;
    const currentSet = new Set(personalItems),
      previousSet = new Set(previous);
    const removed = previous.filter((i) => !currentSet.has(i));
    const added = personalItems.filter((i) => !previousSet.has(i));
    const token = getToken();
    pendingSave.current = pendingSave.current
      .then(() => {
        if (!token || getToken() !== token) return;
        return added.length === 1 && !removed.length
          ? wardrobeApi.create(added[0])
          : removed.length === 1 && !added.length
            ? wardrobeApi.remove(removed[0].id)
            : wardrobeApi.save(personalItems);
      })
      .catch((e) => {
        if (getToken() !== token) return;
        if (savedItems.current === personalItems) {
          savedItems.current = previous;
          setPersonalItems(previous);
        }
        setNotice('Wardrobe save failed: ' + e.message);
      });
  }, [personalItems]);
  useEffect(() => {
    if (!account || remoteOwnerId !== account.id || savedFavs.current === favs) return;
    savedFavs.current = favs;
    dataApi.save('favorites', favs).catch((e) => setNotice(e.message));
  }, [favs]);
  const items = account?.accountType === 'user' ? personalItems : initialItems;
  const stylistGender = account?.gender || 'male';
  const toggle = (id) => setFavs((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
  async function auth({ mode, name, email, password, accountType, brand, gender }) {
    try {
      const result =
        mode === 'signup'
          ? await authApi.signup({ name, email, password, accountType, brand, gender })
          : await authApi.login({ email, password });
      setToken(result.token);
      setAccount(result.user);
      navigate(
        result.user.accountType === 'partner'
          ? '/partner'
          : result.user.accountType === 'admin'
            ? '/admin/review'
            : '/wardrobe',
        { replace: true },
      );
      setNotice('');
      return true;
    } catch (e) {
      return e.message;
    }
  }
  function signOut() {
    setToken('');
    localStorage.removeItem('velora_session');
    setAccount(null);
    setPersonalItems([]);
    setFavs([]);
    setPartnerProducts([]);
    setRemoteOwnerId(null);
    navigate('/', { replace: true });
    setNotice('You have signed out.');
  }
  async function generateAI(request) {
    return aiApi.generate(request);
  }
  async function analyzeGaps() {
    return aiApi.gaps();
  }
  const userCanUseWardrobe = account?.accountType === 'user';
  if (checking)
    return (
      <main className="page-space" role="status">
        Checking your session…
      </main>
    );
  const loading = userCanUseWardrobe && remoteOwnerId !== account.id;
  const pending = (
    <p className="page-space" role="status">
      {notice ? 'Please reload to retry.' : 'Loading your wardrobe…'}
    </p>
  );
  const home = (
    <>
      <Hero setPage={setPage} />
      <section className="collection">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE STARTING WARDROBE / {items.length} PIECES</p>
            <h2>
              Good things, <i>well chosen.</i>
            </h2>
          </div>
          <button
            className="text-link"
            onClick={() => setPage(userCanUseWardrobe ? 'wardrobe' : 'auth')}
          >
            OPEN MY WARDROBE ↗
          </button>
        </div>
        <div className="product-grid">
          {items.slice(0, 8).map((x) => (
            <ProductCard
              key={x.id}
              item={x}
              selected={false}
              onToggle={() => {
                setAuthMode('login');
                setPage('auth');
              }}
            />
          ))}
        </div>
      </section>
      <OutfitStudio
        items={userCanUseWardrobe ? personalItems : initialItems}
        gender={stylistGender}
        onAiGenerate={userCanUseWardrobe ? generateAI : null}
      />
      <ShopGaps
        partnerProducts={partnerProducts}
        onAnalyzeGaps={userCanUseWardrobe ? analyzeGaps : null}
      />
    </>
  );
  const wardrobe = (
    <section className="collection page-space">
      <p className="eyebrow">
        PRIVATE WARDROBE / {account?.name?.toUpperCase()} / {items.length} PIECES
      </p>
      <h1 className="page-title">Your wardrobe.</h1>
      <p className="muted">
        Only items saved to your account appear here. Your wardrobe is stored in MongoDB.
      </p>
      <AddWardrobeItem
        onAdd={(item) =>
          setPersonalItems((v) => [
            { ...item, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
            ...v,
          ])
        }
      />
      <WardrobeTools
        key={account?.id}
        favs={favs}
        setFavs={setFavs}
        account={account}
        items={personalItems}
        setItems={setPersonalItems}
        onRemove={(id) => setPersonalItems((v) => v.filter((item) => item.id !== id))}
      />
      <p className="muted wardrobe-saved">
        {items.length} pieces in your private wardrobe · {favs.length} favourites.
      </p>
    </section>
  );
  return (
    <>
      <TopBar
        page={page}
        setPage={setPage}
        account={account}
        onAccount={() => {
          setAuthMode('login');
          setPage('auth');
        }}
        onSignOut={signOut}
      />
      <main>
        {notice && (
          <div className="page-space muted" role="status">
            {notice}
          </div>
        )}
        <Routes>
          <Route path="/" element={home} />
          <Route
            path="/login"
            element={
              <AuthPage
                mode={authMode}
                setMode={setAuthMode}
                onAuth={auth}
                onBack={() => setPage('home')}
              />
            }
          />
          <Route
            path="/wardrobe"
            element={
              <Guard account={account} roles={['user']}>
                {loading ? pending : wardrobe}
              </Guard>
            }
          />
          <Route
            path="/wardrobe/:itemId"
            element={
              <Guard account={account} roles={['user']}>
                {loading ? pending : <ItemRoute items={personalItems} />}
              </Guard>
            }
          />
          <Route
            path="/stylist"
            element={
              <OutfitStudio
                items={userCanUseWardrobe ? personalItems : initialItems}
                gender={stylistGender}
                onAiGenerate={userCanUseWardrobe ? generateAI : null}
              />
            }
          />
          <Route
            path="/shop"
            element={
              <ShopGaps
                partnerProducts={partnerProducts}
                onAnalyzeGaps={userCanUseWardrobe ? analyzeGaps : null}
              />
            }
          />
          <Route
            path="/partner"
            element={
              <Guard account={account} roles={['partner']}>
                <PartnerDashboard
                  account={account || {}}
                  products={partnerProducts}
                  setProducts={setPartnerProducts}
                />
              </Guard>
            }
          />
          <Route
            path="/admin/review"
            element={
              <Guard account={account} roles={['admin']}>
                <ReviewDesk products={partnerProducts} setProducts={setPartnerProducts} />
              </Guard>
            }
          />
          <Route
            path="*"
            element={
              <section className="page-space">
                <h1 className="page-title">Page not found.</h1>
                <button className="dark-button" onClick={() => setPage('home')}>
                  BACK HOME
                </button>
              </section>
            }
          />
        </Routes>
      </main>
      <footer>
        <span>Velora — A MORE CONSIDERED WARDROBE</span>
        <span>MADE TO BE WORN, NOT JUST OWNED.</span>
      </footer>
    </>
  );
}
export default function App() {
  return <AppShell />;
}
