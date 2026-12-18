import { Link } from 'react-router-dom';
import PageShell from '../components/PageShell';

export default function Placeholder({ title, body }) {
  return (
    <PageShell>
      <section className="flex min-h-[calc(100dvh-80px)] items-center justify-center px-5">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-md text-sm font-light text-white/80">
            {body}
          </p>
          <Link
            to="/"
            className="glass mt-8 inline-flex rounded-full px-6 py-3 text-xs font-bold tracking-[0.16em] transition hover:bg-white/25"
          >
            BACK HOME
          </Link>
        </div>
      </section>
    </PageShell>
  );
}