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
      <h1 className="text-4xl mb-10 text-gold-500 font-bold capitalize text-center">
        Inscription
      </h1>
      <form onSubmit={handleSubmit} className="flex flex-col w-full max-w-xs">
        <input
          className={authInputClass(Boolean(errors.username))}
          type="text"
          placeholder="Nom d'utilisateur"
          name="username"
          value={formData.username}
          onChange={handleChange}
          required
        />
        {errors.username && (
          <p className="mb-3 text-center text-sm text-gold-500">
            {errors.username}
          </p>
        )}
        <input
          className={authInputClass(Boolean(errors.email))}
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />
        {errors.email && (
          <p className="mb-3 text-center text-sm text-gold-500">
            {errors.email}
          </p>
        )}

        <input
          className={authInputClass(Boolean(errors.password))}
          type="password"
          name="password"
          placeholder="Mot de passe"
          value={formData.password}
          onChange={handleChange}
          required
        />
        {errors.password && (
          <p className="mb-3 text-center text-sm text-gold-500">
            {errors.password}
          </p>
        )}

        {errorAuth && <p className={AUTH_ERROR_CLASS}>{errorAuth}</p>}

        <button type="submit" disabled={isLoading} className={AUTH_SUBMIT_CLASS}>
          {isLoading ? "Inscription..." : "Inscription"}
        </button>
        <p className="text-white text-center mt-3 text-sm">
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
