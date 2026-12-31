import Link from "next/link";
import { getPhotoUrl, formatDateFR } from "@/lib/utils";
import type { FamilleData, Personne } from "@/types";
import PhotoImage from "./PhotoImage";

interface FamilyMemberProps {
  role: string;
  personne?: Personne | null;
  link?: string;
  small?: boolean;
  ordre?: number; // décale l'animation
}

function FamilyMember({ role, personne, link, small = false, ordre = 0 }: FamilyMemberProps) {
  const imageSize = small ? 60 : 100;
  const minWidth = small
    ? "min-w-[100px] md:min-w-[150px]"
    : "min-w-[120px] md:min-w-[200px]";
  const border = ["Père", "Mère"].includes(role)
    ? "border-warning-500"
    : "border-brand-700";
  const birth = personne ? formatDateFR(personne.birth_date, "short") : "";
  const photoSrc = getPhotoUrl(personne?.photo);

  const card = (
    <div
      className={`card flex flex-col items-center ${minWidth} mx-2 !py-8 p-1 md:p-4 bg-gradient-to-b from-surface-raised to-surface-alt rounded-2xl shadow-md border-2 ${border} hover:shadow-brand/20 hover:scale-105 transition-all duration-300 ease-in-out group relative`}
    >
      <div className="text-brand-700 text-sm font-semibold mb-1 text-center">{role}</div>

      <PhotoImage
        src={photoSrc}
        alt={personne ? `Photo de ${personne.first_name}` : `Photo par défaut pour ${role}`}
        width={imageSize}
        height={imageSize}
        pixelSize={imageSize}
        style={{ width: imageSize, height: imageSize, objectFit: "cover" }}
        className={`rounded-full border-4 border-brand-500 mb-2 shadow transition-transform duration-500 group-hover:rotate-3 group-hover:scale-110 ${
          personne ? "" : "bg-surface-muted"
        }`}
      />

      <div
        className={`font-bold mt-1 text-center text-lg ${
          personne
            ? "text-brand-800 group-hover:text-secondary-700 transition"
            : "text-fg-muted"
        }`}
      >
        {personne ? personne.first_name : "Indéfini"}
      </div>

      {personne?.age != null && (
        <div className="absolute top-0 right-0 bg-warning-400 text-warning-800 font-bold text-xs px-2 py-1 rounded-bl-lg rounded-tr-xl">
          {personne.age} ans
        </div>
      )}

      <div className="text-xs text-center text-fg-muted mt-1">
        {birth || "Inconnue"}
      </div>
    </div>
  );

  return (
    <div
      className="animate-in fade-in zoom-in-95 slide-in-from-bottom-4 duration-700 fill-mode-both motion-reduce:animate-none"
      style={{ animationDelay: `${ordre * 100}ms` }}
    >
      <div className="flotte" style={{ animationDelay: `${ordre * -0.7}s` }}>
        {personne && link ? (
          <Link href={link} className="group">
            {card}
          </Link>
        ) : (
          card
        )}
      </div>
    </div>
  );
}

type Segment = [number, number, number, number];

function Lines({
  segments,
  className = "",
  width = 2,
}: {
  segments: Segment[];
  className?: string;
  width?: number;
}) {
  return segments.map(([x1, y1, x2, y2]) => (
    <line
      key={`${x1}-${y1}-${x2}-${y2}`}
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke="var(--brand)"
      strokeWidth={width}
      pathLength={1}
      className={`trait ${className}`}
    />
  ));
}

export default function FamilleContent({ famille }: { famille: FamilleData }) {
  const { pere, mere, enfants = [], is_mari } = famille;

  const grandsParents = [
    { role: "Grand-père", personne: famille.grand_pere_paternel },
    { role: "Grand-mère", personne: famille.grand_mere_paternelle },
    { role: "Grand-père", personne: famille.grand_pere_maternel },
    { role: "Grand-mère", personne: famille.grand_mere_maternelle },
  ];

  const sortedEnfants = [...enfants].sort((a, b) => (b.age ?? 0) - (a.age ?? 0));

  return (
    <div className="container py-8 mx-auto">
      <h2 className="text-2xl font-bold text-brand-700 mb-8 text-center">
        Famille de {pere?.first_name} {pere?.last_name}
      </h2>

      {is_mari ? (
        <div className="flex flex-col items-center">
          <div className="flex justify-center items-end md:gap-10 mb-4 w-full px-2 md:px-4">
            {grandsParents.map(({ role, personne }, index) => (
              <FamilyMember
                key={index}
                role={role}
                personne={personne}
                link={personne ? `/familles/${personne.id}` : undefined}
                ordre={index}
                small
              />
            ))}
          </div>

          <svg className="w-full h-[30px]" viewBox="0 0 600 30" preserveAspectRatio="xMidYMid meet">
            <Lines
              className="hidden md:block"
              segments={[[75, 0, 180, 30], [190, 0, 180, 30], [410, 0, 420, 30], [500, 0, 420, 30]]}
            />
          </svg>

          <svg className="w-full h-[40px] md:hidden" viewBox="0 0 100 30" preserveAspectRatio="none">
            <Lines
              width={1}
              segments={[[25, 0, 35, 25], [40, 0, 35, 25], [60, 0, 65, 25], [75, 0, 65, 25]]}
            />
          </svg>

          <div className="flex justify-center items-end gap-10 my-4 w-full max-w-md md:max-w-none px-4">
            <FamilyMember role="Père" personne={pere} ordre={4} />
            <FamilyMember role="Mère" personne={mere} ordre={5} />
          </div>

          <svg className="w-full h-[30px]" viewBox="0 0 300 30" preserveAspectRatio="xMidYMid meet">
            <Lines
              className="hidden md:block"
              segments={[[100, 0, 100, 30], [200, 0, 200, 30], [100, 30, 200, 30]]}
            />
            <Lines
              className="md:hidden"
              segments={[[85, 0, 85, 30], [210, 0, 210, 30], [85, 30, 210, 30]]}
            />
          </svg>

          {sortedEnfants.length > 0 ? (
            <div className="mt-5 px-2 md:px-4 grid grid-cols-3 lg:grid-cols-4 gap-4 md:gap-10">
              {sortedEnfants.map((enfant, index) => {
                const familyId = !enfant.conjointId
                  ? null
                  : enfant.gender === "Homme"
                    ? enfant.id
                    : enfant.conjointId;
                return (
                  <FamilyMember
                    key={enfant.id}
                    role="Enfant"
                    personne={enfant}
                    link={familyId ? `/familles/${familyId}` : undefined}
                    ordre={6 + index}
                  />
                );
              })}
            </div>
          ) : (
            <p className="mt-10 mb-5 font-bold text-fg-muted text-center">
              Aucun enfant trouvé.
            </p>
          )}
        </div>
      ) : (
        <div className="bg-warning-100 text-warning-800 rounded p-4 text-center max-w-lg mx-auto mb-6">
          Cette personne n&#39;est pas référencée comme mariée. Elle ne peut donc
          pas avoir de famille.
        </div>
      )}

      <div className="flex justify-center mt-8">
        <Link
          href="/familles"
          className="bg-surface-raised text-brand-800 font-bold py-2 px-5 rounded border border-border-strong shadow-md hover:bg-surface-hover hover:scale-105 transition"
        >
          Retour à la liste
        </Link>
      </div>
    </div>
  );
}
