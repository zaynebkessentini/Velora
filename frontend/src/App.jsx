import { startTransition, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import TopBar from './components/TopBar.jsx';
import Home from './components/Home.jsx';
import Wardrobe from './components/Wardrobe.jsx';
import ItemDetails from './components/ItemDetails.jsx';
import OutfitStudio from './components/OutfitStudio.jsx';
import ShopGaps from './components/ShopGaps.jsx';
import StyleCheck from './components/StyleCheck.jsx';
import AuthPage from './components/AuthPage.jsx';
import PartnerDashboard from './components/PartnerDashboard.jsx';
import ReviewDesk from './components/ReviewDesk.jsx';
import Profile from './components/Profile.jsx';
import AdminUsers from './components/AdminUsers.jsx';
import PrivateRoute from './components/PrivateRoute.jsx';
import { UserRole } from './components/UserRole.jsx';
import { Message } from './components/Status.jsx';
import { initialItems } from './data/items.js';
import useWardrobe from './services/useWardrobe.js';
import { authApi, aiApi, partnerApi, setToken, getToken } from './services/api.js';

const paths = {
  home: '/',
  auth: '/login',
  wardrobe: '/wardrobe',
  stylist: '/stylist',
  styleCheck: '/style-check',
  shop: '/shop',
  partner: '/partner',
  review: '/admin/review',
  profile: '/profile',
  adminUsers: '/admin/users',
};
const homeFor = { user: '/wardrobe', partner: '/partner', admin: '/admin/review' };
// Which roles may open each private page.
const roleFor = {
  '/wardrobe': 'user',
  '/stylist': 'user',
  '/style-check': 'user',
  '/partner': 'partner',
  '/admin/review': 'admin',
  '/admin/users': 'admin',
  '/profile': 'user',
};
const EXPIRED = 'Your session expired. Please sign in again.';

const readSession = () => {
  try {
    return UserRole() ? JSON.parse(sessionStorage.getItem('velora_session')) : null;
  } catch {
    return null;
  }
};

function AppShell() {
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const [account, setAccount] = useState(readSession);
  const [partnerProducts, setPartnerProducts] = useState([]);
  const [shopProducts, setShopProducts] = useState([]);
  const [authMode, setAuthMode] = useState('login');
  const [notice, setNotice] = useState(null);
  const wardrobe = useWardrobe(account);

  const page = pathname.startsWith('/wardrobe')
    ? 'wardrobe'
    : Object.keys(paths).find((key) => paths[key] === pathname) || 'home';
  const setPage = (id) => navigate(paths[id] || '/');
  const openLogin = () => {
    setAuthMode('login');
    setPage('auth');
  };
  const clearSession = () => {
    setToken('');
    sessionStorage.removeItem('velora_session');
    setAccount(null);
    setPartnerProducts([]);
  };

  // Check the saved token on start, and react if the server rejects it later.
  useEffect(() => {
    const expire = () => {
      clearSession();
      setNotice({ type: 'warning', text: EXPIRED });
    };
    window.addEventListener('velora:expired', expire);
    if (getToken() && !UserRole()) expire();
    else if (getToken()) {
      authApi
        .me()
        .then(({ user }) => {
          sessionStorage.setItem('velora_session', JSON.stringify(user));
          setAccount(user);
        })
        .catch((error) => setNotice({ type: 'danger', text: error.message }));
    }
    return () => window.removeEventListener('velora:expired', expire);
  }, []);

  useEffect(() => {
    if (!account) return;
    const request = { partner: partnerApi.mine, admin: partnerApi.admin }[account.accountType];
    if (!request) return;
    request()
      .then(({ products }) => setPartnerProducts(products || []))
      .catch((error) => setNotice({ type: 'danger', text: error.message }));
  }, [account?.id]);

  // A token can expire or be changed while the app is open.
  useEffect(() => {
    if (account && !UserRole()) window.dispatchEvent(new Event('velora:expired'));
  }, [pathname]);

  // The shop is public and lists approved products only.
  useEffect(() => {
    if (page !== 'home' && page !== 'shop') return;
    partnerApi
      .shop()
      .then(({ products }) => setShopProducts(products || []))
      .catch((error) => setNotice({ type: 'danger', text: error.message }));
  }, [page]);

  // Returns true on success, or the error message to show in the form.
  async function handleAuth({ mode, email, password, ...details }) {
    try {
      const result =
        mode === 'signup'
          ? await authApi.signup({ email, password, ...details })
          : await authApi.login({ email, password });
      const role = result.user.accountType;
      setToken(result.token);
      sessionStorage.setItem('velora_session', JSON.stringify(result.user));
      setAccount(result.user);
      setNotice(null);
      // Go back to the page the visitor asked for, if their role allows it.
      // A new account that picked Premium goes straight to the checkout.
      if (mode === 'signup' && details.plan === 'premium' && role === 'user') {
        navigate('/profile', { replace: true, state: { upgrade: true } });
        return true;
      }
      const from = state?.from;
      const allowed = from && (from.startsWith('/wardrobe') ? role === 'user' : roleFor[from] === role);
      navigate(allowed ? from : homeFor[role], { replace: true });
      return true;
    } catch (error) {
      return error.message;
    }
  }

  // Keeps the saved account up to date, for example after buying Premium.
  function updateAccount(user) {
    sessionStorage.setItem('velora_session', JSON.stringify(user));
    setAccount(user);
  }

  function signOut() {
    navigate('/', { replace: true });
    // Same transition as the navigation, so the private page does not redirect to login first.
    startTransition(() => {
      clearSession();
      setNotice({ type: 'success', text: 'You have signed out.' });
    });
  }

  const isUser = account?.accountType === 'user';
  const gender = account?.gender || 'male';
  const analyzeGaps = isUser ? () => aiApi.gaps() : null;
  const generate = isUser ? (request) => aiApi.generate(request) : null;
  const userOnly = (element) => <PrivateRoute allowedRoles={['user']}>{account && element}</PrivateRoute>;

  return (
    <>
      <TopBar page={page} setPage={setPage} account={account} onAccount={openLogin} onSignOut={signOut} />
      <main>
        {notice && (
          <div className="page-notice">
            <Message feedback={notice} />
          </div>
        )}
        <Routes>
          <Route
            path="/"
            element={
              <Home
                isUser={isUser}
                items={isUser ? wardrobe.items : initialItems}
                loading={wardrobe.loading}
                gender={gender}
                setPage={setPage}
                openLogin={openLogin}
                onAiGenerate={generate}
                onAnalyzeGaps={analyzeGaps}
                partnerProducts={shopProducts}
              />
            }
          />
          <Route
            path="/login"
            element={
              <AuthPage
                mode={authMode}
                setMode={setAuthMode}
                onAuth={handleAuth}
                onBack={() => setPage('home')}
              />
            }
          />
          <Route path="/wardrobe" element={userOnly(<Wardrobe account={account} wardrobe={wardrobe} />)} />
          <Route path="/wardrobe/:itemId" element={userOnly(<ItemDetails />)} />
          <Route
            path="/stylist"
            element={userOnly(
              <OutfitStudio items={wardrobe.items} gender={gender} onAiGenerate={generate} />,
            )}
          />
          <Route path="/style-check" element={userOnly(<StyleCheck account={account} />)} />
          <Route
            path="/profile"
            element={userOnly(<Profile account={account} onAccountUpdate={updateAccount} />)}
          />
          <Route
            path="/shop"
            element={<ShopGaps partnerProducts={shopProducts} onAnalyzeGaps={analyzeGaps} />}
          />
          <Route
            path="/partner"
            element={
              <PrivateRoute allowedRoles={['partner']}>
                {account && (
                  <PartnerDashboard
                    account={account}
                    products={partnerProducts}
                    setProducts={setPartnerProducts}
                  />
                )}
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/review"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <ReviewDesk products={partnerProducts} setProducts={setPartnerProducts} />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <PrivateRoute allowedRoles={['admin']}>
                <AdminUsers />
              </PrivateRoute>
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
        <span>VELORA® — A MORE CONSIDERED WARDROBE</span>
        <span>MADE TO BE WORN, NOT JUST OWNED.</span>
      </footer>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
