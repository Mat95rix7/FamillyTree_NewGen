"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

const PERSONNES_DELAY: CSSProperties = { animationDelay: "0.2s" };
const FAMILLES_DELAY: CSSProperties = { animationDelay: "0.4s" };
const ADMIN_DELAY: CSSProperties = { animationDelay: "0.6s" };

export default function HomeAuthActions() {
  const { isConnected, role } = useAuth();

  return (
    <>
      {/* Bouton de connexion si pas connecté */}
      {!isConnected && (
        <div className="flex justify-center">
          <Link
            href="/auth/login"
            className="btn !bg-gradient-to-r from-brand-600 to-secondary-600 hover:from-brand-700 hover:to-secondary-700 text-fg-inverse font-bold py-3 px-8 rounded-lg shadow-lg hover:scale-105 transition transform"
          >
            Se connecter / S&apos;enregistrer
          </Link>
        </div>
      )}

      {isConnected && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 justify-center max-w-4xl mx-auto">
          <Link
            href="/personnes"
            className="rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <div
              className="card bg-gradient-to-r from-success-700 to-brand-700 text-fg-inverse shadow-lg animate-pop p-3 md:p-8 flex flex-col items-center w-full max-w-sm md:max-w-lg mx-auto px-4 md:px-0"
              style={PERSONNES_DELAY}
            >
              <h2 className="text-xl md:text-3xl font-bold mb-1 md:mb-2 text-fg-inverse">
                Personnes
              </h2>
              <p className="mb-2 md:mb-4 text-center text-sm md:text-base">
                Voir, ajouter ou modifier les membres.
              </p>
              <div className="btn bg-surface-raised text-brand-800 font-bold py-1.5 md:py-2 px-4 md:px-6 text-sm md:text-base rounded shadow hover:scale-105 transition">
                Gérer les personnes
              </div>
            </div>
          </Link>

          <Link
            href="/familles"
            className="rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <div
              className="card bg-gradient-to-r from-brand-600 to-brand-800 text-fg-inverse shadow-lg animate-pop p-3 md:p-8 flex flex-col items-center w-full max-w-sm md:max-w-lg mx-auto px-4 md:px-0"
              style={FAMILLES_DELAY}
            >
              <h2 className="text-xl md:text-3xl font-bold mb-1 md:mb-2 text-fg-inverse">
                Familles
              </h2>
              <p className="mb-2 md:mb-4 text-center text-sm md:text-base">
                Voir les familles.
              </p>
              <div className="btn bg-surface-raised text-brand-800 font-bold py-1.5 md:py-2 px-4 md:px-6 text-sm md:text-base rounded shadow hover:scale-105 transition">
                Gérer les familles
              </div>
            </div>
          </Link>
        </div>
      )}

      {role === "admin" && (
        <Link
          href="/admin"
          className="rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <div
            className="card bg-gradient-to-r from-secondary-600 to-secondary-700 text-fg-inverse shadow-lg animate-pop p-3 md:p-8 flex flex-col items-center mt-4 md:mt-10 w-full max-w-sm md:max-w-4xl mx-auto px-4 md:px-0"
            style={ADMIN_DELAY}
          >
            <h2 className="text-xl md:text-3xl font-bold mb-1 md:mb-2 text-fg-inverse">
              Administration
            </h2>
            <p className="mb-2 md:mb-4 text-center text-sm md:text-base">
              Gérer les utilisateurs, rôles et autres paramètres.
            </p>
            <div className="btn bg-surface-raised text-secondary-700 font-bold py-1.5 md:py-2 px-4 md:px-6 text-sm md:text-base rounded shadow hover:scale-105 transition">
              Administration
            </div>
          </div>
        </Link>
      )}
    </>
  );
}
