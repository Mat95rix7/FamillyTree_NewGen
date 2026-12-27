import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { CheckCircle } from "lucide-react";

export type SuccessModalType = "connexion" | "inscription";

interface SuccessModalProps {
  showModal: boolean;
  setShowModal: (open: boolean) => void;
  type: SuccessModalType;
}

const TITLES: Record<SuccessModalType, string> = {
  connexion: "Connexion réussie!",
  inscription: "Inscription réussie!",
};

const MESSAGES: Record<SuccessModalType, [string, string]> = {
  connexion: ["Bienvenue ! ", "Vous êtes bien connecté à votre compte."],
  inscription: [
    "Félicitations ! ",
    "Votre inscription a été effectuée avec succès.",
  ],
};

const SuccessModal = ({ showModal, setShowModal, type }: SuccessModalProps) => {
  const message = MESSAGES[type];

  return (
    <Dialog open={showModal} onOpenChange={setShowModal}>
      <DialogContent className="w-[90%] mx-auto max-w-sm sm:max-w-md p-1 overflow-hidden !bg-gradient-to-b from-surface-light to-gold-50 rounded-lg shadow-lg border border-gold-100">
        <DialogHeader className="text-center space-y-4 pt-8">
          <DialogTitle className="text-2xl font-bold text-center text-neutral-800">
            {TITLES[type] || "Opération réussie!"}
          </DialogTitle>
          <DialogDescription className="text-neutral-700 text-center text-base leading-relaxed">
            {message?.[0]} <br />
            {message?.[1]}
          </DialogDescription>
        </DialogHeader>

        <div className="relative">
          <div
            className="absolute -top-24 -left-24 w-48 h-48 bg-gold-100 rounded-full opacity-20 animate-pulse"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-24 -right-24 w-48 h-48 bg-gold-100 rounded-full opacity-20 animate-pulse"
            aria-hidden="true"
          />

          <div className="relative p-6">
            {/* Conteneur de l'icône avec animation personnalisée */}
            <div className="flex items-center justify-center" role="presentation">
              <div className="bg-gold-100 p-4 rounded-full shadow-lg transform animate-[bounce_2s_ease-in-out_infinite]">
                <CheckCircle
                  className="h-12 w-12 text-gold-600"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Barre de progression animée */}
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={showModal ? 100 : 0}
              className="w-full h-2 bg-neutral-100 rounded-full mt-6 overflow-hidden border border-neutral-200"
            >
              <div
                className="h-full bg-gradient-to-r from-gold-400 to-gold-600 rounded-full transition-all duration-3000 ease-in-out"
                style={{
                  width: showModal ? "100%" : "0%",
                  transition: "width 3s linear",
                }}
              />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SuccessModal;
