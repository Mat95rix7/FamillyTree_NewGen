import "server-only";
import { supabaseAdmin as supabase } from "@/infrastructure/db/supabase/supabaseAdmin";
import type { PersonRepo, PersonneWriteInput } from "@/infrastructure/contracts/PersonRepo";
import type { Id, Personne } from "@/types";

export const supabasePersonRepo: PersonRepo = {
  async findAll() {
    const { data, error } = await supabase
      .from("personne")
      .select(`
        *,
        father:fatherId (id, first_name, last_name),
        mother:motherId (id, first_name, last_name),
        conjoint:conjointId (id, first_name, last_name)
      `)
      .order("last_name", { ascending: true });

    if (error) throw error;
    return (data ?? []) as Personne[];
  },

  async findById(id: Id) {
    const { data, error } = await supabase
      .from("personne")
      .select(`
        *,
        father:fatherId (id, first_name, last_name, photo),
        mother:motherId (id, first_name, last_name, photo),
        conjoint:conjointId (id, first_name, last_name, photo),
        children:personne!fatherId (id, first_name, last_name, birth_date),
        children_as_mother:personne!motherId (id, first_name, last_name, birth_date)
      `)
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
    } as Personne;
  },

  async countChildren(personId: Id) {
    const [asFather, asMother] = await Promise.all([
      supabase.from("personne").select("id", { count: "exact", head: true }).eq("fatherId", personId),
      supabase.from("personne").select("id", { count: "exact", head: true }).eq("motherId", personId),
    ]);
    if (asFather.error) throw asFather.error;
    if (asMother.error) throw asMother.error;
    return (asFather.count ?? 0) + (asMother.count ?? 0);
  },

  async create(input: PersonneWriteInput) {
    const { data, error } = await supabase
      .from("personne")
      .insert(input)
      .select()
      .single();
    if (error) throw error;
    return data as Personne;
  },

  async update(id: Id, input: Partial<PersonneWriteInput>) {
    const { data, error } = await supabase
      .from("personne")
      .update(input)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data as Personne;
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