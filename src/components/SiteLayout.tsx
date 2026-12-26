import { NavLink, Outlet } from "react-router-dom"
import { navItems, profile, site } from "../data/portfolio"

export function SiteLayout() {
  return (
    <div className="app">
      <a className="skip-link" href="#main-content">
        {site.skipLinkLabel}
      </a>
      <header className="header">
        <NavLink to="/" className="brand" end>
          <span className="brand-mark" aria-hidden="true">
            {site.brandMark}
          </span>
          <span className="brand-text">{site.brandLabel}</span>
        </NavLink>
        <nav className="header-nav" aria-label="主导航">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <span className="sample-pill">{site.sampleBadge}</span>
      </header>
      <main id="main-content" className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <span>{site.footer}</span>
        <span className="footer-links">
          <a href={`tel:${profile.contact.phone}`}>{profile.contact.phone}</a>
          <span aria-hidden="true"> · </span>
          <a href={`mailto:${profile.contact.email}`}>{profile.contact.email}</a>
        </span>
      </footer>
      <nav className="tabbar" aria-label="移动端主导航">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end}>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
