import React from 'react';
export default function TopBar({ page, setPage, account, onAccount, onSignOut }) {
  return (
    <header className="topbar">
      <a className="wordmark" onClick={() => setPage('home')}>
        VELORA<span>®</span>
      </a>
      <nav>
        {[
          ['home', 'Discover'],
          ['wardrobe', 'My wardrobe'],
          ['stylist', 'The edit'],
          ['shop', 'Shop the gaps'],
          ['styleCheck', 'Fit Check'],
        ].map(([id, label]) => (
          <button className={page === id ? 'navlink active' : 'navlink'} onClick={() => setPage(id)} key={id}>
            {label}
          </button>
        ))}
        {account?.accountType === 'user' && (
          <button
            className={page === 'profile' ? 'navlink active' : 'navlink'}
            onClick={() => setPage('profile')}
          >
            Profile
          </button>
        )}
        {account?.accountType === 'admin' && (
          <button
            className={page === 'adminUsers' ? 'navlink active' : 'navlink'}
            onClick={() => setPage('adminUsers')}
          >
            Accounts
          </button>
        )}
        {account?.accountType === 'admin' && (
          <button
            className={page === 'review' ? 'navlink active' : 'navlink'}
            onClick={() => setPage('review')}
          >
            Review desk
          </button>
        )}
        {account?.accountType === 'partner' && (
          <button
            className={page === 'partner' ? 'navlink active' : 'navlink'}
            onClick={() => setPage('partner')}
          >
            Partner studio
          </button>
        )}
      </nav>
      {account ? (
        <div className="account-nav">
          <span>
            {account.accountType === 'partner'
              ? 'PARTNER'
              : account.accountType === 'admin'
                ? 'ADMIN'
                : account.plan === 'premium'
                  ? 'PREMIUM'
                  : 'MEMBER'}{' '}
            · {account.name.split(' ')[0]}
          </span>
          <button className="bag" onClick={onSignOut}>
            SIGN OUT ↗
          </button>
        </div>
      ) : (
        <button className="bag" onClick={onAccount}>
          LOG IN / SIGN UP ↗
        </button>
      )}
    </header>
  );
}
