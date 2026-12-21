import { useParams } from 'react-router-dom';

export function ServiceDetails() {
  const { slug } = useParams<{ slug: string }>();

  return (
    <section className="container">
      <h1>Service Details</h1>
      <p>{slug}</p>
    </section>
  );
}
