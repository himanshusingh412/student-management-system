export default function Layout({ links, path, onLogout, children }) {
  return (
    <>
      <header>
        <h1>Student Management System</h1>
        <nav aria-label="Main">
          {links.map(([href, label]) => (
            <a key={href} href={`#/${href}`} aria-current={path.split('/')[0] === href ? 'page' : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <button onClick={onLogout}>Log out</button>
      </header>
      <main>{children}</main>
    </>
  );
}
