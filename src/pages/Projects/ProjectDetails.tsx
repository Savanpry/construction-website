import { useParams } from 'react-router-dom';

export function ProjectDetails() {
  const { slug } = useParams<{ slug: string }>();

  return (
    <section className="container">
      <h1>Project Details</h1>
      <p>{slug}</p>
    </section>
  );
}
