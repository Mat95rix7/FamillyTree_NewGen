import HomeAuthActions from "@/components/HomeAuthActions";
import { InstallButton } from "@/components/InstallButton";

export default function Home() {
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
              <ellipse cx="50" cy="62" rx="40" ry="30" fill="var(--brand-700)" />
              <ellipse cx="50" cy="62" rx="30" ry="22" fill="var(--brand-200)" />
              <circle cx="40" cy="57" r="6" fill="var(--secondary)" />
              <circle cx="60" cy="57" r="6" fill="var(--secondary)" />
              <ellipse cx="50" cy="77" rx="12" ry="6" fill="var(--success-700)" />
              <ellipse cx="50" cy="82" rx="6" ry="2" fill="var(--brand-700)" />
              <ellipse cx="40" cy="55" rx="2" ry="1" fill="var(--white)" />
              <ellipse cx="60" cy="55" rx="2" ry="1" fill="var(--white)" />
              <path
                d="M44 72 Q50 80 56 72"
                stroke="var(--brand-700)"
                strokeWidth="2"
                fill="none"
              />
              <ellipse cx="50" cy="67" rx="18" ry="6" fill="var(--brand-700)" fillOpacity="0.12" />
            </svg>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-brand-700 mb-4 drop-shadow">
            Bienvenue dans ta Généalogie Familiale !
          </h1>
          <p className="text-lg md:text-xl text-fg-soft mb-2">
            Découvre, gère et amuse-toi avec ta grande Famille.
            <br />
            Ajoute des membres, explore les arbres, et partage la joie des liens familiaux !
          </p>
                    {/* Installation PWA */}
          <div className="flex justify-center mb-8">
            <InstallButton />
          </div>
        </div>

        <HomeAuthActions />
      </div>
    </div>
  );
}
