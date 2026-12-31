import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Connexion",
  description: "Connectez-vous à votre espace My Genealogy.",
};

const LoginPage = () => {
  return (
    <div className="flex h-screen">
      {/* Section Connexion */}
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen dark-bg-animated p-5">
        <div className="relative flex flex-col items-center justify-center bg-gradient-to-b from-surface to-surface-alt p-6 rounded-2xl w-full max-w-xl py-10 shadow-md transition-all duration-300 hover:shadow-lg hover:scale-105 border border-border-subtle hover:border-gold-600 animate-fade-in">
          <LoginForm />
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
