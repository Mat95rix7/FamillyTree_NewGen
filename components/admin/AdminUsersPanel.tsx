"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Users,
  Search,
  Edit3,
  Trash2,
  Plus,
  Shield,
  UserX,
} from "lucide-react";
import { apiFetch, readApiError } from "@/lib/FetchAPI";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import UserModal, {
  EMPTY_USER_FORM,
  type UserFormState,
} from "@/components/admin/UserModal";
import type { AdminUser, Pagination } from "@/types";

const PAGE_SIZE = 10;

interface AdminUsersPanelProps {
  onMutated: () => void;
}

export default function AdminUsersPanel({ onMutated }: AdminUsersPanelProps) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [usersReloadIndex, setUsersReloadIndex] = useState(0);
  const [pagination, setPagination] = useState<Pagination>({
    total: null,
    pages: 0,
    currentPage: 1,
    limit: PAGE_SIZE,
  });
  const [modal, setModal] = useState<{
    mode: "create" | "edit";
    userId?: string;
  } | null>(null);
  const [userForm, setUserForm] = useState<UserFormState>(EMPTY_USER_FORM);
  const [submitting, setSubmitting] = useState(false);

  const debouncedSearch = useDebouncedValue(searchTerm, 300);

  const reloadUsers = useCallback(
    () => setUsersReloadIndex((index) => index + 1),
    []
  );

  // Charger les utilisateurs (recherche débouncée + pagination)
  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUsersLoading(true);
    setUsersError(null);

    const params = new URLSearchParams({
      page: String(currentPage),
      limit: String(PAGE_SIZE),
      search: debouncedSearch,
    });

    apiFetch(`/admin/users?${params.toString()}`)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(await readApiError(response));
        }
        return (await response.json()) as {
          users?: AdminUser[];
          pagination?: Pagination;
        };
      })
      .then((data) => {
        if (cancelled) return;
        setUsers(data.users ?? []);
        if (data.pagination) setPagination(data.pagination);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error("Erreur lors du chargement des utilisateurs:", error);
        setUsersError(
          error instanceof Error
            ? error.message
            : "Erreur lors du chargement des utilisateurs"
        );
      })
      .finally(() => {
        if (!cancelled) setUsersLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentPage, debouncedSearch, usersReloadIndex]);

  const sortedUsers = useMemo(
    () =>
      [...users].sort(
        (a, b) => Number(b.role === "admin") - Number(a.role === "admin")
      ),
    [users]
  );

  const openCreateModal = () => {
    setUserForm(EMPTY_USER_FORM);
    setModal({ mode: "create" });
  };

  const openEditModal = (user: AdminUser) => {
    setUserForm({
      username: user.username,
      email: user.email,
      password: "",
      role: user.role,
      isActive: user.isActive,
    });
    setModal({ mode: "edit", userId: user.id });
  };

  const closeModal = () => {
    if (submitting) return;
    setModal(null);
  };

  const deleteUser = async (userId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ?")) return;

    try {
      const response = await apiFetch(`/admin/users/${userId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        alert(await readApiError(response));
        return;
      }

      if (users.length === 1 && currentPage > 1) {
        setCurrentPage((page) => page - 1);
      } else {
        reloadUsers();
      }
      onMutated();
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
      alert("Erreur lors de la suppression de l'utilisateur");
    }
  };

  const submitUser = async () => {
    if (!modal) return;
    const isEdit = modal.mode === "edit";

    setSubmitting(true);
    try {
      const payload = isEdit
        ? {
            username: userForm.username,
            email: userForm.email,
            role: userForm.role,
            isActive: userForm.isActive,
          }
        : userForm;

      const response = await apiFetch(
        isEdit ? `/admin/users/${modal.userId}` : "/admin/users",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        alert(await readApiError(response));
        return;
      }

      setModal(null);
      setUserForm(EMPTY_USER_FORM);
      reloadUsers();
      onMutated();
    } catch (error) {
      console.error("Erreur lors de l'enregistrement:", error);
      alert("Erreur lors de l'enregistrement de l'utilisateur");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-2 sm:py-4">
      <div className="mb-4 sm:mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h2 className="text-lg sm:text-xl font-semibold text-brand-800">
          Gestion des utilisateurs
        </h2>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 min-h-11 sm:min-h-0 px-4 py-2.5 sm:py-2 border border-transparent text-sm font-semibold rounded-lg text-fg-inverse bg-info-600 hover:bg-info-700 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-600 focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden />
          Nouvel utilisateur
        </button>
      </div>

      {/* Barre de recherche */}
      <div className="mb-4 sm:mb-6 rounded-lg border border-border-subtle bg-surface/60 p-3 sm:p-4 shadow-sm backdrop-blur-sm">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-fg-muted"
            aria-hidden
          />
          <input
            type="search"
            autoComplete="off"
            placeholder="Rechercher par nom ou email..."
            aria-label="Rechercher un utilisateur"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 sm:py-2 text-base sm:text-sm border border-border-strong rounded-lg bg-surface-raised text-foreground placeholder:text-fg-muted focus:outline-none focus:ring-2 focus:ring-info-600 focus:border-info-600"
          />
        </div>
      </div>

      {usersError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-danger-200 bg-danger-100 px-4 py-3 text-center text-sm font-medium text-danger-700"
        >
          {usersError}
        </div>
      )}

      {/* Liste des utilisateurs */}
      <div>
        {usersLoading ? (
          <div className="text-center py-10 sm:py-12">
            <div
              className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-b-2 border-info-600 mx-auto"
              aria-hidden="true"
            />
            <span className="sr-only">Chargement des utilisateurs…</span>
          </div>
        ) : sortedUsers.length === 0 ? (
          <div
            role="status"
            className="bg-warning-100 text-warning-800 rounded-lg p-4 text-center"
          >
            {searchTerm
              ? `Aucun utilisateur trouvé pour "${searchTerm}"`
              : "Aucun utilisateur pour le moment."}
          </div>
        ) : (
          <ul className="flex flex-col gap-3 sm:gap-4">
            {sortedUsers.map((user) => {
              const isAdmin = user.role === "admin";
              return (
                <li
                  key={user.id}
                  className="card m-0 bg-surface text-foreground shadow-md rounded-2xl p-4 sm:p-6"
                >
                  <div className="flex flex-col gap-3 min-[430px]:flex-row min-[430px]:items-start min-[430px]:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                          isAdmin ? "bg-secondary-100" : "bg-brand-50"
                        }`}
                      >
                        {isAdmin ? (
                          <Shield
                            className="h-5 w-5 text-secondary-700"
                            aria-hidden
                          />
                        ) : (
                          <Users
                            className="h-5 w-5 text-brand-700"
                            aria-hidden
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <p className="break-words text-base sm:text-xl font-bold text-brand-800 leading-snug">
                            {user.username}
                          </p>
                          {!user.isActive && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-danger-100 px-2 py-0.5 text-[11px] font-semibold text-danger-700">
                              <UserX
                                className="h-3.5 w-3.5 shrink-0"
                                aria-hidden
                              />
                              Inactif
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 break-all text-sm text-fg-soft">
                          {user.email}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              isAdmin
                                ? "bg-secondary-100 text-secondary-700"
                                : "bg-brand-50 text-brand-800"
                            }`}
                          >
                            {isAdmin ? "Administrateur" : "Utilisateur"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 self-end min-[430px]:self-start">
                      <button
                        type="button"
                        onClick={() => openEditModal(user)}
                        aria-label={`Modifier ${user.username}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-transparent text-fg-soft hover:bg-surface-hover hover:text-info-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-600"
                      >
                        <Edit3 className="h-4 w-4" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteUser(user.id)}
                        aria-label={`Supprimer ${user.username}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-transparent text-fg-soft hover:bg-surface-hover hover:text-danger-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-600"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-sm">
          <button
            type="button"
            onClick={() => setCurrentPage((page) => page - 1)}
            disabled={currentPage === 1}
            className="px-3 sm:px-4 py-2 rounded-md bg-surface-raised text-foreground hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-600"
          >
            Précédent
          </button>
          <span className="text-fg-muted">
            Page {pagination.currentPage} sur {pagination.pages}
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage((page) => page + 1)}
            disabled={currentPage === pagination.pages}
            className="px-3 sm:px-4 py-2 rounded-md bg-surface-raised text-foreground hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-600"
          >
            Suivant
          </button>
        </div>
      )}

      {/* Modale création / édition */}
      {modal && (
        <UserModal
          mode={modal.mode}
          form={userForm}
          onChange={setUserForm}
          onSubmit={submitUser}
          onCancel={closeModal}
          submitting={submitting}
        />
      )}
    </div>
  );
}
