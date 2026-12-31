import type { Metadata } from "next";
import RegisterForm from "@/components/RegisterForm";

export const metadata: Metadata = {
  title: "Inscription",
  description: "Créez un compte pour gérer votre généalogie familiale.",
};

const RegisterPage = () => {
  return (
    <div className="flex">
      {/* Section Inscription */}
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen p-5 dark-bg-animated">
        <div className="relative flex flex-col items-center justify-center bg-gradient-to-b from-surface to-surface-alt p-6 rounded-2xl w-full max-w-xl py-10 shadow-md transition-all duration-300 hover:shadow-lg hover:scale-105 border border-border-subtle hover:border-gold-600 animate-fade-in">
          <RegisterForm />
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
