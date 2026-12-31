import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Accès non autorisé",
  robots: { index: false, follow: false },
};

export default function UnAuthorized() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-24 dark-bg-animated">
      <div className="text-center animate-in fade-in slide-in-from-top-8 duration-700 fill-mode-both motion-reduce:animate-none">
        <h1 className="text-9xl font-extrabold text-brand-700 mb-4">401</h1>
        <p className="text-2xl text-fg-soft animate-in fade-in duration-700 delay-300 fill-mode-both motion-reduce:animate-none">
          Oups ! Vous n&apos;êtes pas autorisé à accéder à cette page.
        </p>
      </div>

      <div className="mt-6 animate-in fade-in duration-700 delay-500 fill-mode-both motion-reduce:animate-none">
        <Link
          href="/"
          className="inline-block px-6 py-3 !text-fg-inverse bg-gradient-to-r from-brand-600 to-brand-700 rounded-lg shadow-lg transition hover:from-brand-700 hover:to-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    </div>
  );
}
