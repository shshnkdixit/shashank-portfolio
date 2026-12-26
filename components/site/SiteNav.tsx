export default function SiteNav() {
  return (
    <nav className="site-nav" aria-label="Primary">
      <a className="site-nav-pill" href="#home" aria-label="Shashank Dixit — back to top">
        <svg className="site-nav-star" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path
            d="M12 1.5c.6 5.9 2.6 8 8.5 8.5v3c-5.9.5-7.9 2.6-8.5 8.5h-3c-.6-5.9-2.6-8-8.5-8.5v-3c5.9-.5 7.9-2.6 8.5-8.5h3z"
            fill="currentColor"
          />
        </svg>
        <span>Shashank…</span>
      </a>
    </nav>
  )
}
