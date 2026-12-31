"use client";
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { validateField } from "@/lib/errorMessages";
import Link from "next/link";
import SuccessModal from "./SuccessModal";
import {
  AUTH_ERROR_CLASS,
  AUTH_LINK_CLASS,
  AUTH_SUBMIT_CLASS,
  authInputClass,
} from "./authFormStyles";
import { useAuth } from "@/context/AuthContext";

interface RegisterFormData {
  username: string;
  email: string;
  password: string;
}

const EMPTY_FORM: RegisterFormData = {
  username: "",
  email: "",
  password: "",
};

const RegisterForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [errorAuth, setErrorAuth] = useState("");
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const router = useRouter();
  const { register } = useAuth();

  const [formData, setFormData] = useState<RegisterFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<RegisterFormData>(EMPTY_FORM);

  useEffect(
    () => () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    },
    []
  );

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorAuth("");

    const newErrors: Partial<RegisterFormData> = {};
    (Object.keys(formData) as (keyof RegisterFormData)[]).forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors({
        username: newErrors.username ?? "",
        email: newErrors.email ?? "",
        password: newErrors.password ?? "",
      });
      return;
    }

    setIsLoading(true);
    try {
      const data = await register(
        formData.email,
        formData.password,
        formData.username
      );
      if (data.success) {
        setShowModal(true);
        redirectTimer.current = setTimeout(() => {
          setShowModal(false);
          router.push("/");
        }, 2000);
      } else {
        setErrorAuth(data.error || "Une erreur est survenue");
      }
    } catch (error) {
      console.error("Inscription echouee :", error);
      setErrorAuth("Une erreur est survenue");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xs">
      <h1 className="text-4xl mb-10 text-gold-700 font-bold capitalize text-center">
        Inscription
      </h1>
      <form onSubmit={handleSubmit} className="flex flex-col w-full max-w-xs">
        <label htmlFor="register-username" className="sr-only">
          Nom d&apos;utilisateur
        </label>
        <input
          id="register-username"
          className={authInputClass(Boolean(errors.username))}
          type="text"
          autoComplete="username"
          placeholder="Nom d'utilisateur"
          name="username"
          value={formData.username}
          onChange={handleChange}
          aria-invalid={Boolean(errors.username)}
          aria-describedby={
            errors.username ? "register-username-error" : undefined
          }
          required
        />
        {errors.username && (
          <p
            id="register-username-error"
            role="alert"
            className="mb-3 text-center text-sm text-danger-700"
          >
            {errors.username}
          </p>
        )}
        <label htmlFor="register-email" className="sr-only">
          Email
        </label>
        <input
          id="register-email"
          className={authInputClass(Boolean(errors.email))}
          type="email"
          autoComplete="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "register-email-error" : undefined}
          required
        />
        {errors.email && (
          <p
            id="register-email-error"
            role="alert"
            className="mb-3 text-center text-sm text-danger-700"
          >
            {errors.email}
          </p>
        )}

        <label htmlFor="register-password" className="sr-only">
          Mot de passe
        </label>
        <input
          id="register-password"
          className={authInputClass(Boolean(errors.password))}
          type="password"
          autoComplete="new-password"
          name="password"
          placeholder="Mot de passe"
          value={formData.password}
          onChange={handleChange}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={
            errors.password ? "register-password-error" : undefined
          }
          required
        />
        {errors.password && (
          <p
            id="register-password-error"
            role="alert"
            className="mb-3 text-center text-sm text-danger-700"
          >
            {errors.password}
          </p>
        )}

        {errorAuth && (
          <p role="alert" className={AUTH_ERROR_CLASS}>
            {errorAuth}
          </p>
        )}

        <button type="submit" disabled={isLoading} className={AUTH_SUBMIT_CLASS}>
          {isLoading ? "Inscription..." : "Inscription"}
        </button>
        <p className="text-fg-soft text-center mt-3 text-sm">
          Vous avez déjà un compte ?{" "}
          <Link href="/auth/login" className={AUTH_LINK_CLASS}>
            Connectez-vous
          </Link>
        </p>
      </form>

      <SuccessModal
        showModal={showModal}
        setShowModal={setShowModal}
        type="inscription"
      />
    </div>
  );
};

export default RegisterForm;
