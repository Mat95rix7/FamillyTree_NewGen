import type { Id, Personne } from "@/types";

export type PersonneWriteInput = {
  first_name: string;
  last_name: string;
  gender: string;
  birth_date: string;
  birth_place?: string | null;
  fatherId?: Id | null;
  motherId?: Id | null;
  conjointId?: Id | null;
  date_deces?: string | null;
  notes?: string | null;
  photo?: string | null;
};

export interface PersonRepo {
  findAll(): Promise<Personne[]>;
  findById(id: Id): Promise<Personne | null>;
  countChildren(personId: Id): Promise<number>;
  create(input: PersonneWriteInput): Promise<Personne>;
  update(id: Id, input: Partial<PersonneWriteInput>): Promise<Personne>;
  setConjoint(personId: Id, conjointId: Id | null): Promise<void>;
  deleteById(id: Id): Promise<void>;
}