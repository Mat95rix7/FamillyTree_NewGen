"use client";

import { useState } from "react";
import { getAge } from "@/lib/utils";
import type { Personne } from "@/types";

interface Birthday extends Personne {
  daysUntilBirthday: number;
  birthdayDate: Date;
}

function whenLabel(days: number) {
  if (days === 0) return "Aujourd’hui";
  if (days === 1) return "Demain";
  return `Dans ${days} j`;
}

export default function UpcomingBirthdays({
  birthdays,
}: {
  birthdays: Birthday[];
}) {
  const [open, setOpen] = useState(false);

  const next = birthdays[0];
  if (!next) return null;

  const todayCount = birthdays.filter((b) => b.daysUntilBirthday === 0).length;
  const summary =
    todayCount > 1
      ? `${todayCount} anniversaires aujourd’hui`
      : `${next.first_name} ${next.last_name}, ${whenLabel(
          next.daysUntilBirthday
        ).toLowerCase()}`;

  return (
    <section className="mb-6 mx-3 sm:mx-5 md:mx-0 rounded-xl border border-brand-500/30 bg-surface">
      {/* Mobile : bandeau repliable */}
      <h2 className="sm:hidden">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="birthday-list"
          className="flex w-full items-center gap-2 min-[360px]:gap-3 rounded-xl bg-transparent p-3 text-left text-foreground hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
        >
          <span className="text-2xl" aria-hidden="true">
            🎂
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold text-brand-800">
              Anniversaires ({birthdays.length})
            </span>
            <span
              className={`block break-words text-xs ${
                todayCount > 0 ? "text-warning-700" : "text-brand-600"
              }`}
            >
              {summary}
            </span>
          </span>
          <span className="shrink-0 text-brand-600" aria-hidden="true">
            {open ? "▲" : "▼"}
          </span>
        </button>
      </h2>

      {/* Tablette et ordinateur : titre simple */}
      <h2 className="hidden sm:block px-4 pt-3 text-lg font-bold text-brand-800">
        <span aria-hidden="true">🎂 </span>
        Anniversaires à venir
      </h2>

      <ul
        id="birthday-list"
        className={`${
          open ? "block" : "hidden"
        } border-t border-brand-500/20 px-3 pb-1 sm:grid sm:grid-cols-2 sm:gap-2 sm:border-0 sm:p-3 lg:grid-cols-3`}
      >
        {birthdays.map((person) => {
          const isToday = person.daysUntilBirthday === 0;
          const isDeceased = Boolean(person.date_deces);
          // Âge atteint à cette date
          const turning =
            person.birthdayDate.getFullYear() -
            new Date(person.birth_date!).getFullYear();

          const ageAtDeath = isDeceased
            ? getAge(person.birth_date, person.date_deces)
            : null;

          return (
            <li
              key={person.id}
              className="flex min-w-0 items-center gap-2 min-[360px]:gap-3 border-b border-brand-500/10 py-2 last:border-0 sm:rounded-lg sm:border sm:px-3 sm:last:border"
            >
              {/* Pastille date */}
              <div
                className={`w-11 shrink-0 rounded-md py-1 text-center leading-tight ${
                  isToday
                    ? "bg-warning-100 text-warning-800"
                    : "bg-surface-raised text-brand-700"
                }`}
              >
                <span className="block text-base font-bold">
                  {person.birthdayDate.getDate()}
                </span>
                <span className="block text-[11px]">
                  {person.birthdayDate.toLocaleDateString("fr-FR", {
                    month: "short",
                  })}
                </span>
              </div>

              {/* Sous 360px, l'échéance passe sous le nom */}
              <div className="flex min-w-0 flex-1 flex-col min-[360px]:flex-row min-[360px]:items-center min-[360px]:gap-3">
                <div className="min-w-0 flex-1">
                  <p className="break-words min-[360px]:truncate text-sm font-semibold text-brand-800">
                    {person.first_name} {person.last_name}
                  </p>
                  <p className="text-xs text-fg-muted">
                    {isDeceased ? `${ageAtDeath} ans` : `${turning} ans`}
                  </p>
                </div>

                <span
                  className={`shrink-0 text-xs font-medium ${
                    isToday ? "text-warning-700" : "text-brand-600"
                  }`}
                >
                  {whenLabel(person.daysUntilBirthday)}
                  {isToday && !isDeceased && (
                    <span aria-hidden="true"> 🎉</span>
                  )}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
