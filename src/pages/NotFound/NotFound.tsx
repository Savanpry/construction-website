import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <section className="container">
      <h1>Page Not Found</h1>
      <Link to="/">Return Home</Link>
    </section>
  );
}
