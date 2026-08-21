export default function Footer() {
  return (
    <footer className="border-t border-line px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs text-muted">
        <p>© {new Date().getFullYear()} piolo v. mangilog</p>
        <p>built with next.js · tailwind · framer motion</p>
      </div>
    </footer>
  );
}
