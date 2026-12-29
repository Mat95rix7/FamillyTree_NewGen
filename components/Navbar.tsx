"use client";
import { useState, useCallback, useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { GiHamburgerMenu } from "react-icons/gi";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  IoHomeOutline,
  IoLogOutOutline,
  IoPeopleOutline,
  IoPersonCircleOutline,
  IoShieldCheckmark,
} from "react-icons/io5";

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Accueil",
    icon: <IoHomeOutline className="w-6 h-6 text-gold-600" />,
  },
  {
    href: "/personnes",
    label: "Personnes",
    icon: <IoPersonCircleOutline className="w-6 h-6 text-gold-600" />,
  },
  {
    href: "/familles",
    label: "Familles",
    icon: <IoPeopleOutline className="w-6 h-6 text-gold-600" />,
  },
];

const desktopLinkClass = (active: boolean, extra = ""): string =>
  `text-[clamp(1.0rem,2vw,1.3rem)] font-bold transition-colors relative ${extra} ${
    active
      ? "!text-gold-600 after:absolute after:bottom-[-6px] after:left-0 after:w-full after:h-[3px] after:bg-gold-600"
      : "!text-fg-soft hover:!text-gold-600"
  }`;

const mobileItemClass =
  "flex items-center gap-2 p-3 hover:bg-surface-hover hover:text-neutral-200 rounded-lg m-1";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { logout, username, role } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      setIsMobileMenuOpen(false);
      router.push("/");
    } catch (error) {
      console.error(error);
    }
  }, [logout, router]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 767) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const displayName = username
    ? username.charAt(0).toUpperCase() + username.slice(1)
    : "";

  const greeting = (
    <>
      Salam, <span className="font-bold text-gold-400">{displayName}</span> 👋
    </>
  );

  console.log(displayName, username)

  return (
    <header className="w-full bg-gradient-to-r from-brand to-secondary border-b-4 border-brand shadow-lg py-2 px-6 flex items-center justify-between z-50 relative">
      <div className="container mx-auto px-2 sm:px-3 max-w-7xl flex items-center h-full">
        {/* Première section: Burger + Logo */}
        <div className="flex items-center flex-shrink-0 mr-auto">
          {/* Logo Section */}
          <Link href="/" className="flex items-center gap-4">
            <Image
              src="/arbre.png"
              width={56}
              height={56}
              alt="logo"
              className="w-10 h-10 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded object-cover"
            />
            <span className="!text-white text-2xl font-bold drop-shadow-glow group-hover:text-brand-300 transition hidden lg:block">
              Généalogie
            </span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        {username && (
          <div className="hidden md:flex items-center justify-center flex-1 gap-[clamp(1rem,3.5vw,5rem)]">
            {NAV_ITEMS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={desktopLinkClass(pathname === link.href)}
              >
                {link.label}
              </Link>
            ))}
            {role === "admin" && (
              <Link
                href="/admin"
                className={desktopLinkClass(
                  pathname === "/admin",
                  "bg-surface px-2 py-1 rounded-xl"
                )}
              >
                Administration
              </Link>
            )}
          </div>
        )}

        {/* Right Section */}
        <div className="flex items-center gap-2 ml-auto">
          {username && (
            <>
              <div className="hidden md:block">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <div className="flex items-center gap-2 px-2 py-1 rounded-full hover:bg-neutral-200 dark:hover:bg-surface transition-colors">
                      {greeting}
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-48 dark:bg-neutral-100 bg-surface-alt text-gold-600 border-none rounded-lg shadow-lg"
                  >
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="flex justify-center py-2 text-lg font-bold cursor-pointer rounded-lg"
                    >
                      Déconnexion
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="block md:hidden">
                <div className="flex items-center gap-2 px-2 py-1 rounded-full transition-colors">
                  {greeting}
                </div>
              </div>

              {/* Burger Menu */}
              <div className="md:hidden mr-1">
                <DropdownMenu
                  open={isMobileMenuOpen}
                  onOpenChange={setIsMobileMenuOpen}
                >
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="p-1 m-2 !bg-surface"
                    >
                      <GiHamburgerMenu
                        size={48}
                        className="text-gold-600 stroke-2"
                      />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    className="w-48 bg-surface text-gold-600 border-none rounded-lg shadow-lg"
                  >
                    {NAV_ITEMS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={mobileItemClass}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {item.icon}
                        <span className="text-lg font-bold">{item.label}</span>
                      </Link>
                    ))}
                    {role === "admin" && (
                      <Link
                        href="/admin"
                        className={mobileItemClass}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <IoShieldCheckmark className="w-6 h-6 text-gold-600" />
                        <span className="text-lg font-bold">Administration</span>
                      </Link>
                    )}
                    <DropdownMenuItem
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        void handleLogout();
                      }}
                      className="flex justify-center gap-2 py-3 bg-surface hover:bg-surface-hover hover:text-neutral-200 rounded-lg cursor-pointer"
                    >
                      <IoLogOutOutline className="w-6 h-6 text-gold-600" />
                      <span className="text-lg font-bold">Déconnexion</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
