/** Closes the one-page site with the mast, which returns to the top. */
export default function PageFooterNav() {
  return (
    <footer className="container page-nav">
      <a
        className="page-nav__mast"
        href="#/"
        onClick={(e) => {
          e.preventDefault();
          window.location.hash = "";
          window.scrollTo(0, 0);
        }}
      >
        Aryan Sarswat<span>.</span>
      </a>
    </footer>
  );
}
