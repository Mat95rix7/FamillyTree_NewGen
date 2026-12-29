import HomeAuthActions from "@/components/HomeAuthActions";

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

        <HomeAuthActions />
      </div>
    </div>
  );
}
