import type { Id, Personne } from "@/types";

export interface HommeMarieAvecConjoint {
  homme: Personne;
  conjoint: Personne | null;
}

export interface FamilleAggregate {
  pere: Personne;
  mere: Personne | null;
  enfants: Personne[];
  grand_pere_paternel: Personne | null;
  grand_mere_paternelle: Personne | null;
  grand_pere_maternel: Personne | null;
  grand_mere_maternelle: Personne | null;
}

export interface FamilleRepo {
  findHommesMaries(): Promise<Personne[]>;
  findHommeMarieWithConjoint(id: Id): Promise<HommeMarieAvecConjoint | null>;
  findFamilleAggregate(pere: Personne, mere: Personne | null): Promise<FamilleAggregate>;
}