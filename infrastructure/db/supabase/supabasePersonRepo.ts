import "server-only";
import { supabaseAdmin as supabase } from "@/infrastructure/db/supabase/supabaseAdmin";
import type { PersonRepo, PersonneWriteInput } from "@/infrastructure/contracts/PersonRepo";
import type { Id, Personne } from "@/types";

const PERSONNE_LIST_COLUMNS =
  "id, first_name, last_name, gender, birth_date, birth_place, date_deces, fatherId, motherId, conjointId, notes, photo";

function sanitizeIdForFilter(id: Id): string {
  return String(id).replace(/[^a-zA-Z0-9_-]/g, "");
}

export const supabasePersonRepo: PersonRepo = {
  async findAll() {
    const { data, error } = await supabase
      .from("personne")
      .select(
        `
        ${PERSONNE_LIST_COLUMNS},
        father:fatherId (id, first_name, last_name),
        mother:motherId (id, first_name, last_name),
        conjoint:conjointId (id, first_name, last_name)
      `
      )
      .order("last_name", { ascending: true });

    if (error) throw error;
    return (data ?? []) as unknown as Personne[];
  },

  async findById(id: Id) {
    const { data, error } = await supabase
      .from("personne")
      .select(
        `
        ${PERSONNE_LIST_COLUMNS},
        father:fatherId (id, first_name, last_name, photo),
        mother:motherId (id, first_name, last_name, photo),
        conjoint:conjointId (id, first_name, last_name, photo),
        children:personne!fatherId (id, first_name, last_name, birth_date),
        children_as_mother:personne!motherId (id, first_name, last_name, birth_date)
      `
      )
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") return null;
      throw error;
    }

    const childrenById = new Map<string, Personne>();
    for (const child of [
      ...(data.children ?? []),
      ...(data.children_as_mother ?? []),
    ] as Personne[]) {
      childrenById.set(String(child.id), child);
    }

    const children = [...childrenById.values()].sort(
      (a, b) =>
        new Date(a.birth_date || "").getTime() -
        new Date(b.birth_date || "").getTime()
    );

    return {
      ...data,
      children,
      children_as_mother: undefined,
    } as unknown as Personne;
  },

  async countChildren(personId: Id) {
    const safeId = sanitizeIdForFilter(personId);
    if (!safeId) return 0;

    const { count, error } = await supabase
      .from("personne")
      .select("id", { count: "exact", head: true })
      .or(`fatherId.eq.${safeId},motherId.eq.${safeId}`);

    if (error) throw error;
    return count ?? 0;
  },

  async create(input: PersonneWriteInput) {
    const { data, error } = await supabase
      .from("personne")
      .insert(input)
      .select(PERSONNE_LIST_COLUMNS)
      .single();
    if (error) throw error;
    return data as unknown as Personne;
  },

  async update(id: Id, input: Partial<PersonneWriteInput>) {
    const { data, error } = await supabase
      .from("personne")
      .update(input)
      .eq("id", id)
      .select(PERSONNE_LIST_COLUMNS)
      .single();
    if (error) throw error;
    return data as unknown as Personne;
  },

  async setConjoint(personId: Id, conjointId: Id | null) {
    const { error } = await supabase
      .from("personne")
      .update({ conjointId })
      .eq("id", personId);
    if (error) throw error;
  },

  async deleteById(id: Id) {
    const { error } = await supabase.from("personne").delete().eq("id", id);
    if (error) throw error;
  },
};
