"use client";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentType,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Home,
  Users,
  User,
  ShieldCheck,
  LogOut,
  Menu,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Accueil", icon: Home },
  { href: "/personnes", label: "Personnes", icon: User },
  { href: "/familles", label: "Familles", icon: Users },
];

const desktopLinkClass = (active: boolean, extra = ""): string =>
  `text-[clamp(1.0rem,2vw,1.3rem)] font-bold transition-colors relative rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300/80 ${extra} ${
    active
      ? "!text-gold-300 after:absolute after:bottom-[-6px] after:left-0 after:w-full after:h-[3px] after:bg-gold-300"
      : "!text-brand-100 hover:!text-gold-300"
  }`;

const mobileItemClass =
  "flex items-center gap-2 p-3 text-brand-800 hover:bg-surface-hover hover:text-brand-950 rounded-lg m-1";

type OpenMenu = "user" | "mobile" | null;

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { logout, username, role } = useAuth();

  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const navRightRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => setOpenMenu(null), []);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      closeMenu();
      router.push("/");
    } catch (error) {
      console.error(error);
    }
  }, [logout, router, closeMenu]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setOpenMenu((current) => (current === "mobile" ? null : current));
      }
    };
    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (
        navRightRef.current &&
        event.target instanceof Node &&
        !navRightRef.current.contains(event.target)
      ) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };

    window.addEventListener("resize", handleResize);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const displayName = username
    ? username.charAt(0).toUpperCase() + username.slice(1)
    : "";

  // Le nom est tronqué s'il est trop long ; "Salam," est masqué sous 360px
  const greeting = (
    <>
      <span className="hidden min-[360px]:inline">Salam,</span>
      <span className="truncate max-w-[9rem] font-bold text-gold-300">
        {displayName}
      </span>
      <span aria-hidden="true">👋</span>
    </>
  );

  const userMenuOpen = openMenu === "user";
  const mobileMenuOpen = openMenu === "mobile";

  return (
    <header className="w-full bg-brand-950 border-b-4 border-secondary shadow-lg py-2 px-3 sm:px-5 md:px-0 z-50 relative">
      <div className="container mx-auto flex items-center gap-2">
        {/* Première section: Logo */}
        <div className="flex items-center flex-shrink-0 mr-auto">
          <Link href="/" className="flex items-center gap-4">
            <Image
              src="/arbre.png"
              width={56}
              height={56}
              sizes="40px"
              alt="My Genealogy"
              className="w-10 h-10 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded object-cover"
            />
            <span className="!text-brand-50 text-2xl font-bold drop-shadow-glow hover:text-gold-300 transition hidden lg:block">
              Généalogie
            </span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        {username && (
          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center justify-center flex-1 gap-[clamp(1rem,3.5vw,5rem)]"
          >
            {NAV_ITEMS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? "page" : undefined}
                className={desktopLinkClass(pathname === link.href)}
              >
                {link.label}
              </Link>
            ))}
            {role === "admin" && (
              <Link
                href="/admin"
                aria-current={pathname === "/admin" ? "page" : undefined}
                className={desktopLinkClass(
                  pathname === "/admin",
                  "bg-brand-900 px-2 py-1 rounded-xl"
                )}
              >
                Administration
              </Link>
            )}
          </nav>
        )}

        {/* Right Section */}
        <div ref={navRightRef} className="flex min-w-0 items-center gap-2 ml-auto">
          {username && (
            <>
              {/* Menu utilisateur (desktop) */}
              <div className="hidden md:block relative">
                <button
                  type="button"
                  aria-expanded={userMenuOpen}
                  aria-controls="user-menu"
                  onClick={() => setOpenMenu(userMenuOpen ? null : "user")}
                  className="flex items-center gap-2 px-2 py-1 rounded-full bg-brand-900 text-brand-100 hover:bg-brand-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300/80"
                >
                  {greeting}
                </button>
                {userMenuOpen && (
                  <div
                    id="user-menu"
                    className="absolute right-0 mt-2 w-48 bg-surface-alt text-gold-700 border border-border-subtle rounded-lg shadow-lg z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
                  >
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="flex w-full justify-center py-2 text-lg font-bold cursor-pointer rounded-lg !bg-transparent text-gold-700 hover:!bg-surface-hover"
                    >
                      Déconnexion
                    </button>
                  </div>
                )}
              </div>

              {/* Salutation mobile */}
              <div className="flex min-w-0 items-center gap-1 text-brand-100 md:hidden">
                {greeting}
              </div>

              {/* Menu burger (mobile) */}
              <div className="md:hidden relative flex-shrink-0">
                <button
                  type="button"
                  aria-label={
                    mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"
                  }
                  aria-expanded={mobileMenuOpen}
                  aria-controls="mobile-menu"
                  onClick={() => setOpenMenu(mobileMenuOpen ? null : "mobile")}
                  className="p-2 bg-brand-900 rounded-md text-gold-300 hover:bg-brand-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300/80"
                >
                  <Menu className="w-7 h-7" aria-hidden />
                </button>
                {mobileMenuOpen && (
                  <nav
                    id="mobile-menu"
                    aria-label="Navigation mobile"
                    className="absolute right-0 mt-2 w-52 bg-surface text-brand-800 border border-border-subtle rounded-lg shadow-lg z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
                  >
                    {NAV_ITEMS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={
                          pathname === item.href ? "page" : undefined
                        }
                        className={mobileItemClass}
                        onClick={closeMenu}
                      >
                        <item.icon
                          className="w-6 h-6 text-gold-700"
                          aria-hidden
                        />
                        <span className="text-lg font-bold">{item.label}</span>
                      </Link>
                    ))}
                    {role === "admin" && (
                      <Link
                        href="/admin"
                        aria-current={pathname === "/admin" ? "page" : undefined}
                        className={mobileItemClass}
                        onClick={closeMenu}
                      >
                        <ShieldCheck
                          className="w-6 h-6 text-gold-700"
                          aria-hidden
                        />
                        <span className="text-lg font-bold">Administration</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="flex w-full items-center justify-center gap-2 p-3 my-1 !bg-transparent text-gold-700 hover:!bg-surface-hover rounded-lg cursor-pointer"
                    >
                      <LogOut className="w-6 h-6 text-gold-700" aria-hidden />
                      <span className="text-lg font-bold">Déconnexion</span>
                    </button>
                  </nav>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
