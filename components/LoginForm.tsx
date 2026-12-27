"use client";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import SuccessModal from "./SuccessModal";
import {
  AUTH_ERROR_CLASS,
  AUTH_LINK_CLASS,
  AUTH_SUBMIT_CLASS,
  authInputClass,
} from "./authFormStyles";
import { useAuth } from "@/context/AuthContext";
import { isValidEmail } from "@/lib/errorMessages";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorAuth, setErrorAuth] = useState("");
  const [emailError, setEmailError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const redirectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { login } = useAuth();
  const router = useRouter();

  useEffect(
    () => () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
    },
    []
  );

  // Gestion de la validation de l'email en temps réel
  const handleEmailChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    setEmailError(value && !isValidEmail(value) ? "Format d'email invalide" : "");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorAuth("");

    // Validation avant soumission
    if (!isValidEmail(email)) {
      setEmailError("Veuillez saisir un email valide");
      return;
    }

    if (!password) {
      setErrorAuth("Veuillez saisir votre mot de passe");
      return;
    }

    setIsLoading(true);
    try {
      const success = await login(email, password);

      if (!success) {
        setErrorAuth("Identifiants invalides");
        return;
      }

      setShowModal(true);
      redirectTimer.current = setTimeout(() => {
        setShowModal(false);
        router.push("/");
      }, 2000);
    } catch (error) {
      setErrorAuth(
        (error as { code?: string })?.code || "Une erreur est survenue"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xs ">
      <h1 className="text-4xl mb-10 text-gold-500 font-bold capitalize text-center">
        Connexion
      </h1>
      <form onSubmit={handleSubmit} className="flex flex-col w-full max-w-xs">
        <div className="mb-3">
          <input
            className={authInputClass(Boolean(emailError))}
            type="email"
            placeholder="Adresse email"
            value={email}
            onChange={handleEmailChange}
            required
          />
          {emailError && (
            <p className="mt-3 text-center text-sm text-gold-500">
              {emailError}
            </p>
          )}
        </div>

        <input
          className={authInputClass()}
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {errorAuth && <p className={AUTH_ERROR_CLASS}>{errorAuth}</p>}

        <button
          type="submit"
          disabled={isLoading || !!emailError}
          className={AUTH_SUBMIT_CLASS}
        >
          {isLoading ? "Connexion..." : "Se connecter"}
        </button>

        <p className="text-white text-sm text-center mt-3">
          Vous n&apos;avez pas de compte ?
          <Link href="/auth/register" className={AUTH_LINK_CLASS}>
            {" "}
            Inscrivez-Vous
          </Link>
        </p>
      </form>
      <SuccessModal
        showModal={showModal}
        setShowModal={setShowModal}
        type="connexion"
      />
    </div>
  );
}
