"use client";

import type { CSSProperties, JSX } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

const PERSONNES_DELAY: CSSProperties = { animationDelay: "0.2s" };
const FAMILLES_DELAY: CSSProperties = { animationDelay: "0.4s" };
const ADMIN_DELAY: CSSProperties = { animationDelay: "0.6s" };

export default function Home(): JSX.Element {
  const { isConnected, role } = useAuth();

  return (
    <div className="relative max-h-[90vh] flex flex-col justify-center items-center overflow-hidden">
      {/* Fond animé */}
      <div className="dark-bg-animated fixed inset-0 w-full h-full -z-10" />
      <div className="container py-10">
        <div className="text-center mb-10">
          <div className="mb-2 animate-bounce flex justify-center">
            {/* Mascotte SVG */}
            <svg
              width="100"
              height="100"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <ellipse cx="50" cy="60" rx="40" ry="30" fill="var(--background-soft)" />
              <ellipse cx="50" cy="60" rx="30" ry="22" fill="var(--brand)" />
              <circle cx="40" cy="55" r="6" fill="var(--secondary)" />
              <circle cx="60" cy="55" r="6" fill="var(--secondary)" />
              <ellipse cx="50" cy="75" rx="12" ry="6" fill="var(--success)" />
              <ellipse cx="50" cy="80" rx="6" ry="2" fill="var(--background)" />
              <ellipse cx="40" cy="53" rx="2" ry="1" fill="var(--white)" />
              <ellipse cx="60" cy="53" rx="2" ry="1" fill="var(--white)" />
              <path
                d="M44 70 Q50 78 56 70"
                stroke="var(--white)"
                strokeWidth="2"
                fill="none"
              />
              <ellipse cx="50" cy="65" rx="18" ry="6" fill="var(--background)" fillOpacity="0.12" />
            </svg>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-brand-300 mb-4 drop-shadow">
            Bienvenue dans ta Généalogie Familiale !
          </h1>
          <p className="text-lg md:text-xl text-brand-100 mb-2">
            Découvre, gère et amuse-toi avec ta grande Famille.
            <br />
            Ajoute des membres, explore les arbres, et partage la joie des liens familiaux !
          </p>
        </div>

        {/* Bouton de connexion si pas connecté */}
        {!isConnected && (
          <div className="flex justify-center">
            <Link
              href="/auth/login"
              className="btn !bg-gradient-to-r from-brand-500 to-secondary hover:from-brand-600 hover:to-secondary-700 text-white font-bold py-3 px-8 rounded-lg shadow-lg hover:scale-105 transition transform"
            >
              Se connecter / S&apos;enregistrer
            </Link>
          </div>
        )}

        {isConnected && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 justify-center max-w-4xl mx-auto">
            <Link href="/personnes">
              <div
                className="card bg-gradient-to-r from-success-400 to-brand text-fg-inverse shadow-lg animate-pop p-3 md:p-8 flex flex-col items-center w-full max-w-sm md:max-w-lg mx-auto px-4 md:px-0"
                style={PERSONNES_DELAY}
              >
                <h5 className="text-xl md:text-3xl font-bold mb-1 md:mb-2">Personnes</h5>
                <p className="mb-2 md:mb-4 text-center text-sm md:text-base">
                  Voir, ajouter ou modifier les membres.
                </p>
                <div className="btn bg-neutral-200 text-brand-700 font-bold py-1.5 md:py-2 px-4 md:px-6 text-sm md:text-base rounded shadow hover:scale-105 transition">
                  Gérer les personnes
                </div>
              </div>
            </Link>

            <Link href="/familles">
              <div
                className="card bg-gradient-to-r from-brand to-info-400 text-fg-inverse shadow-lg animate-pop p-3 md:p-8 flex flex-col items-center w-full max-w-sm md:max-w-lg mx-auto px-4 md:px-0"
                style={FAMILLES_DELAY}
              >
                <h5 className="text-xl md:text-3xl font-bold mb-1 md:mb-2">Familles</h5>
                <p className="mb-2 md:mb-4 text-center text-sm md:text-base">
                  Voir les familles.
                </p>
                <div className="btn bg-neutral-200 text-brand-700 font-bold py-1.5 md:py-2 px-4 md:px-6 text-sm md:text-base rounded shadow hover:scale-105 transition">
                  Gérer les familles
                </div>
              </div>
            </Link>
          </div>
        )}

        {role === "admin" && (
          <Link href="/admin">
            <div
              className="card bg-gradient-to-r from-secondary-400 to-rose-400 text-fg-inverse shadow-lg animate-pop p-3 md:p-8 flex flex-col items-center mt-4 md:mt-10 w-full max-w-sm md:max-w-4xl mx-auto px-4 md:px-0"
              style={ADMIN_DELAY}
            >
              <h5 className="text-xl md:text-3xl font-bold mb-1 md:mb-2">Administration</h5>
              <p className="mb-2 md:mb-4 text-center text-sm md:text-base">
                Gérer les utilisateurs, rôles et autres paramètres.
              </p>
              <div className="btn bg-neutral-200 text-secondary-700 font-bold py-1.5 md:py-2 px-4 md:px-6 text-sm md:text-base rounded shadow hover:scale-105 transition">
                Administration
              </div>
            </div>
          </Link>
        )}
      </div>
    </div>
  );
}
