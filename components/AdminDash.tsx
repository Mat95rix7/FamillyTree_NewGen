"use client";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import {
  Users,
  BarChart3,
  Search,
  Edit3,
  Trash2,
  Plus,
  Shield,
  ShieldCheck,
  UserCheck,
  UserX,
  Calendar,
  Home,
} from "lucide-react";
import { apiFetch, readApiError } from "@/lib/FetchAPI";
import { useApi } from "@/hooks/useApi";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import type { AdminStats, AdminUser, Pagination } from "@/types";

interface UserFormState {
  username: string;
  email: string;
  password: string;
  role: string;
  isActive: boolean;
}

const EMPTY_USER_FORM: UserFormState = {
  username: "",
  email: "",
  password: "",
  role: "user",
  isActive: true,
};

const PAGE_SIZE = 10;

interface UserModalProps {
  mode: "create" | "edit";
  form: UserFormState;
  onChange: (form: UserFormState) => void;
  onSubmit: () => void | Promise<void>;
  onCancel: () => void;
  submitting?: boolean;
}

function UserModal({
  mode,
  form,
  onChange,
  onSubmit,
  onCancel,
  submitting = false,
}: UserModalProps) {
  const isEdit = mode === "edit";
  const title = isEdit ? "Modifier l'utilisateur" : "Créer un utilisateur";

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void onSubmit();
  };

  return (
    <div
      className="fixed inset-0 bg-overlay flex items-center justify-center z-50"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="bg-surface rounded-lg p-6 w-full max-w-md">
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Nom d'utilisateur"
            aria-label="Nom d'utilisateur"
            value={form.username}
            onChange={(e) => onChange({ ...form, username: e.target.value })}
            className="w-full p-2 border rounded-lg"
            required
          />
          <input
            type="email"
            placeholder="Email"
            aria-label="Email"
            value={form.email}
            onChange={(e) => onChange({ ...form, email: e.target.value })}
            className="w-full p-2 border rounded-lg"
            required
          />
          {!isEdit && (
            <input
              type="password"
              placeholder="Mot de passe"
              aria-label="Mot de passe"
              value={form.password}
              onChange={(e) => onChange({ ...form, password: e.target.value })}
              className="w-full p-2 border rounded-lg"
              required
            />
          )}
          <select
            value={form.role}
            aria-label="Rôle"
            onChange={(e) => onChange({ ...form, role: e.target.value })}
            className="w-full p-2 border rounded-lg bg-surface-raised"
          >
            <option value="user">Utilisateur</option>
            <option value="admin">Administrateur</option>
          </select>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) =>
                onChange({ ...form, isActive: e.target.checked })
              }
              className="mr-2"
            />
            Compte actif
          </label>
          <div className="flex justify-end gap-2 mt-6">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-neutral-600 border rounded-lg hover:bg-neutral-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`px-4 py-2 text-white rounded-lg disabled:opacity-50 ${
                isEdit
                  ? "bg-info-600 hover:bg-info-700"
                  : "bg-success-600 hover:bg-success-700"
              }`}
            >
              {submitting ? "Enregistrement..." : isEdit ? "Sauvegarder" : "Créer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState<"stats" | "users">("stats");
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

  const {
    data: stats,
    loading: statsLoading,
    error: statsError,
  } = useApi<AdminStats>(activeTab === "stats" ? "/admin/stats" : null);

  const reloadUsers = useCallback(
    () => setUsersReloadIndex((index) => index + 1),
    []
  );

  // Charger les utilisateurs (recherche débouncée + pagination)
  useEffect(() => {
    if (activeTab !== "users") return;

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
  }, [activeTab, currentPage, debouncedSearch, usersReloadIndex]);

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
    } catch (error) {
      console.error("Erreur lors de l'enregistrement:", error);
      alert("Erreur lors de l'enregistrement de l'utilisateur");
    } finally {
      setSubmitting(false);
    }
  };

  const tabClass = (isActive: boolean) =>
    `w-1/2 py-4 px-1 border-b-2 font-medium text-sm ${
      isActive
        ? "border-info-500 text-info-600"
        : "border-transparent text-neutral-500 hover:text-neutral-700"
    }`;

  return (
    <div className="min-h-screen dark-bg-animated">
      {/* En-tête */}
      <header className=" shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-2xl font-bold text-neutral-900">
              Administration
            </h1>
            <div className="flex items-center space-x-4">
              <ShieldCheck className="h-6 w-6 text-success-600" />
              <span className="text-xl text-neutral-200 font-bold">
                Administrateur
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b">
        <div className="max-w-7xl mx-auto px-4 my-3 sm:px-6 lg:px-8">
          <div className="flex space-x-8 justify-around">
            <button
              onClick={() => setActiveTab("stats")}
              className={tabClass(activeTab === "stats")}
            >
              <BarChart3 className="inline h-4 w-4 mr-2" />
              Statistiques
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={tabClass(activeTab === "users")}
            >
              <Users className="inline h-4 w-4 mr-2" />
              Utilisateurs
            </button>
          </div>
        </div>
      </nav>

      {/* Contenu principal */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {activeTab === "stats" && (
          <div className="px-4 py-6 sm:px-0">
            <h2 className="text-lg font-medium text-neutral-900 mb-6">
              Tableau de bord
            </h2>

            {statsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-info-600 mx-auto"></div>
              </div>
            ) : statsError ? (
              <div className="text-center text-danger-400 py-12">
                {statsError}
              </div>
            ) : stats ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  {/* Cartes de statistiques */}

                  <div className="bg-surface-light rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <UserCheck className="h-8 w-8 text-success-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-neutral-600">
                          Personnes
                        </p>
                        <p className="text-2xl font-bold text-neutral-900">
                          {stats.persons.totalPersons}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-surface-light rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <Home className="h-8 w-8 text-orange-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-neutral-600">
                          Familles
                        </p>
                        <p className="text-2xl font-bold text-neutral-900">
                          {stats.familiesCount ?? 0}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-surface-light rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <Calendar className="h-8 w-8 text-secondary-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-neutral-600">
                          Âge moyen
                        </p>
                        <p className="text-2xl font-bold text-neutral-900">
                          {Math.round(Number(stats.persons.averageAge ?? 0))} ans
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-surface-light rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <Users className="h-8 w-8 text-info-600" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-neutral-600">
                          Total Utilisateurs
                        </p>
                        <p className="text-2xl font-bold text-neutral-900">
                          {stats.users.reduce(
                            (sum: number, user) =>
                              sum + parseInt(String(user.count), 10),
                            0
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Graphiques */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-surface-light rounded-lg shadow p-6">
                    <h3 className="text-lg font-medium text-neutral-900 mb-4">
                      Répartition par rôle
                    </h3>
                    <div className="space-y-3">
                      {stats.users.map((user, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between"
                        >
                          <span className="text-sm text-neutral-600 capitalize">
                            {user.role === "admin"
                              ? "Administrateurs"
                              : "Utilisateurs"}
                          </span>
                          <span className="text-sm text-neutral-600 font-medium">
                            {user.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-surface-light rounded-lg shadow p-6">
                    <h3 className="text-lg font-medium text-neutral-900 mb-4">
                      Répartition par genre
                    </h3>
                    <div className="space-y-3">
                      {stats.genderDistribution.map((gender, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between"
                        >
                          <span className="text-sm text-neutral-600 capitalize">
                            {gender.gender || "Non spécifié"}
                          </span>
                          <span className="text-sm text-neutral-600 font-medium">
                            {gender.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        )}

        {activeTab === "users" && (
          <div className="px-4 py-6 sm:px-0">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-medium text-neutral-900">
                Gestion des utilisateurs
              </h2>
              <button
                onClick={openCreateModal}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-info-600 hover:bg-info-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Nouvel utilisateur
              </button>
            </div>

            {/* Barre de recherche */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-400" />
                <input
                  type="text"
                  placeholder="Rechercher par nom ou email..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="pl-10 pr-4 py-2 w-full border border-neutral-300 rounded-lg focus:ring-2 focus:ring-info-500 focus:border-transparent"
                />
              </div>
            </div>

            {usersError && (
              <div className="mb-4 text-center text-danger-400">
                {usersError}
              </div>
            )}

            {/* Table des utilisateurs */}
            <div className=" overflow-hidden sm:rounded-md">
              {usersLoading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-info-600 mx-auto"></div>
                </div>
              ) : (
                <ul className="">
                  {sortedUsers.map((user) => (
                    <li
                      key={user.id}
                      className="card !mx-5 !my-5 !bg-brand-200  shadow-lg rounded-2xl h-full p-6"
                    >
                      <div className="flex items-center justify-between ">
                        <div className="flex items-center">
                          <div
                            className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ${
                              user.role === "admin"
                                ? "bg-danger-100"
                                : "bg-neutral-100"
                            }`}
                          >
                            {user.role === "admin" ? (
                              <Shield className="h-5 w-5 text-danger-600" />
                            ) : (
                              <Users className="h-5 w-5 text-neutral-600" />
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="flex items-center">
                              <p className="text-xl font-bold text-neutral-700">
                                {user.username}
                              </p>
                              {!user.isActive && (
                                <UserX className="h-4 w-4 text-danger-500 ml-2" />
                              )}
                            </div>
                            <p className="text-sm text-info-800">
                              {user.email}
                            </p>
                            <div className="flex items-center mt-1">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  user.role === "admin"
                                    ? "bg-danger-100 text-danger-800"
                                    : "bg-neutral-100 text-neutral-800"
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
                            onClick={() => openEditModal(user)}
                            aria-label={`Modifier ${user.username}`}
                            className="p-2 text-neutral-400 hover:text-info-600"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => deleteUser(user.id)}
                            aria-label={`Supprimer ${user.username}`}
                            className="p-2 text-neutral-400 hover:text-danger-600"
                          >
                            <Trash2 className="h-4 w-4" />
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
                <div className="text-sm text-neutral-700">
                  Page {pagination.currentPage} sur {pagination.pages}
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => setCurrentPage((page) => page - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-1 border rounded text-sm disabled:opacity-50"
                  >
                    Précédent
                  </button>
                  <button
                    onClick={() => setCurrentPage((page) => page + 1)}
                    disabled={currentPage === pagination.pages}
                    className="px-3 py-1 border rounded text-sm disabled:opacity-50"
                  >
                    Suivant
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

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
};

export default AdminDashboard;
