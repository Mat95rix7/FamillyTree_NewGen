import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const DEFAULT_PHOTO_URL = "/default.png";

export function getPhotoUrl(photoUrl?: string | null): string {
  return photoUrl || DEFAULT_PHOTO_URL;
}

export function getAge(
    birthDate?: string | null,
    deathDate?: string | null
  ): number | null {
    if (!birthDate) return null;

    const birth = new Date(birthDate);
    const end = deathDate ? new Date(deathDate) : new Date();

    if (Number.isNaN(birth.getTime()) || (deathDate && Number.isNaN(end.getTime()))) {
      return null;
    }

    let age = end.getFullYear() - birth.getFullYear();
    const monthDiff = end.getMonth() - birth.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && end.getDate() < birth.getDate())) {
      age--;
    }

    return age >= 0 ? age : null;
  }

export function formatDateFR(
  dateStr?: string | null,
  month: "short" | "long" = "long"
): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("fr-FR", {
    day: "numeric",
    month,
    year: "numeric",
  });
}
