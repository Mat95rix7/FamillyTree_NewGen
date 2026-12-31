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
    <div className="px-4 py-6 sm:px-0">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-medium text-brand-800">
          Gestion des utilisateurs
        </h2>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-fg-inverse bg-info-600 hover:bg-info-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-600 focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4 mr-2" aria-hidden />
          Nouvel utilisateur
        </button>
      </div>

      {/* Barre de recherche */}
      <div className="mb-4">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-fg-muted"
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
            className="pl-10 pr-4 py-2 w-full border border-border-strong rounded-lg bg-surface-raised text-foreground placeholder:text-fg-muted focus:ring-2 focus:ring-info-600 focus:border-transparent"
          />
        </div>
      </div>

      {usersError && (
        <div role="alert" className="mb-4 text-center text-danger-700">
          {usersError}
        </div>
      )}

      {/* Table des utilisateurs */}
      <div className="overflow-hidden sm:rounded-md">
        {usersLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-info-600 mx-auto" />
          </div>
        ) : (
          <ul>
            {sortedUsers.map((user) => (
              <li
                key={user.id}
                className="card !mx-5 !my-5 !bg-brand-200 shadow-lg rounded-2xl h-full p-6"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div
                      className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${
                        user.role === "admin"
                          ? "bg-secondary-100"
                          : "bg-surface"
                      }`}
                    >
                      {user.role === "admin" ? (
                        <Shield className="h-5 w-5 text-secondary-700" aria-hidden />
                      ) : (
                        <Users className="h-5 w-5 text-brand-700" aria-hidden />
                      )}
                    </div>
                    <div className="ml-4">
                      <div className="flex items-center">
                        <p className="text-xl font-bold text-brand-800">
                          {user.username}
                        </p>
                        {!user.isActive && (
                          <UserX
                            className="h-4 w-4 text-danger-700 ml-2"
                            aria-hidden
                          />
                        )}
                      </div>
                      <p className="text-sm text-info-800">{user.email}</p>
                      <div className="flex items-center mt-1">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            user.role === "admin"
                              ? "bg-secondary-100 text-secondary-700"
                              : "bg-surface text-brand-800"
                          }`}
                        >
                          {user.role === "admin"
                            ? "Administrateur"
                            : "Utilisateur"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(user)}
                      aria-label={`Modifier ${user.username}`}
                      className="p-2 rounded bg-transparent text-fg-soft hover:bg-surface hover:text-info-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-600"
                    >
                      <Edit3 className="h-4 w-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteUser(user.id)}
                      aria-label={`Supprimer ${user.username}`}
                      className="p-2 rounded bg-transparent text-fg-soft hover:bg-surface hover:text-danger-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-between mt-6">
          <div className="text-sm text-fg-muted">
            Page {pagination.currentPage} sur {pagination.pages}
          </div>
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={() => setCurrentPage((page) => page - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1 border border-border-strong rounded text-sm bg-surface-raised text-foreground hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-600 disabled:opacity-50"
            >
              Précédent
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage((page) => page + 1)}
              disabled={currentPage === pagination.pages}
              className="px-3 py-1 border border-border-strong rounded text-sm bg-surface-raised text-foreground hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-info-600 disabled:opacity-50"
            >
              Suivant
            </button>
          </div>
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
