export type Id = string | number;

export type UserRole = "admin" | "user" | null;

export interface RelatedPerson {
  id: Id;
  first_name?: string | null;
  last_name?: string | null;
  photo?: string | null;
  birth_date?: string | null;
}

export interface Personne {
  id: Id;
  first_name?: string | null;
  last_name?: string | null;
  gender?: string | null;
  birth_date?: string | null;
  birth_place?: string | null;
  date_deces?: string | null;
  fatherId?: Id | null;
  motherId?: Id | null;
  conjointId?: Id | null;
  notes?: string | null;
  photo?: string | null;
  age?: number | null;
  deleted_at?: string | null;
  father?: RelatedPerson | null;
  mother?: RelatedPerson | null;
  conjoint?: RelatedPerson | null;
  children?: Personne[];
  children_as_mother?: Personne[];
}

export interface FamilleData {
  pere: Personne | null;
  mere: Personne | null;
  enfants: Personne[];
  grand_pere_paternel: Personne | null;
  grand_mere_paternelle: Personne | null;
  grand_pere_maternel: Personne | null;
  grand_mere_maternelle: Personne | null;
  is_mari: boolean;
  nb_enfants: number;
}

export interface AdminUser {
  id: string;
  username: string;
  email: string;
  role: string;
  isActive: boolean;
}

export interface AdminStats {
  users: { role: string; count: number | string }[];
  persons: {
    totalPersons: number;
    deceased: number;
    averageAge: number | null;
  };
  genderDistribution: { gender: string | null; count: number | string }[];
  familiesCount: number;
}

export interface Pagination {
  total: number | null;
  pages: number;
  currentPage: number;
  limit: number;
}
