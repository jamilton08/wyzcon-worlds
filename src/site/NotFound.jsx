import { Nav, Footer, useTitle } from './Layout.jsx';

export default function NotFound({ what = 'page' }) {
  useTitle('Not found');
  return (
    <div className="site">
      <Nav />
      <main id="main" className="wrap lost">
        <h1>There is no {what} at this address.</h1>
        <p>The link may be old, or the address may have a typo.</p>
        <p><a className="btn btn-solid" href="/worlds">See every world</a></p>
      </main>
      <Footer />
    </div>
  );
}
