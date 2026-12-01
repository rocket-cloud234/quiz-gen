"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  House,
  Library,
  Settings,
  LogOut,
} from "lucide-react";

import "./Sidebar.css";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const navItems = [
    { label: "Home", href: "/", icon: House },
    { label: "Quiz Library", href: "/quiz-library", icon: Library },
    { label: "Settings", href: "/settings", icon: Settings },
  ];

  const isActive = (href) => {
    return href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;

    try {
      setIsLoggingOut(true);

      const response = await fetch("/api/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Logout failed");
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);

      alert(error.message || "Unable to logout. Please try again.");

      setIsLoggingOut(false);
    }
  };

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="qg-sidebar qg-desktop-sidebar">

      <Link href="/" className="qg-brand">
  <img
    src="/QuizGen Logo.svg"
    alt="QuizGen"
    width={34}
    height={34}
  />

  <div className="qg-brand-details">
    <h1>
      <span className="qg-brand-quiz">Quiz</span>
      <span className="qg-brand-gen">Gen</span>
    </h1>
  </div>
</Link>

        {/* Navigation Label */}
        <div className="qg-section-label">
          WORKSPACE
        </div>

        {/* Navigation */}
        <nav className="qg-navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                className={`qg-navigation-link ${
                  active ? "qg-navigation-link-active" : ""
                }`}
              >
                <Icon size={19} strokeWidth={1.8} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop Footer */}
        <div className="qg-sidebar-footer">
          <button
            type="button"
            className="qg-logout-action"
            onClick={handleLogout}
            disabled={isLoggingOut}
            title="Logout"
          >
            <LogOut size={19} strokeWidth={1.8} />
            <span>
              {isLoggingOut ? "Logging out..." : "Logout"}
            </span>
          </button>
        </div>
      </aside>

      {/* MOBILE ANDROID NAVIGATION */}
      <nav className="qg-mobile-navigation">

        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className={`qg-mobile-nav-item ${
                active ? "qg-mobile-nav-active" : ""
              }`}
            >
              <Icon size={22} strokeWidth={1.8} />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {/* Mobile Logout */}
        <button
          type="button"
          className="qg-mobile-nav-item qg-mobile-logout"
          onClick={handleLogout}
          disabled={isLoggingOut}
          aria-label="Logout"
        >
          <LogOut size={22} strokeWidth={1.8} />
          <span>
            {isLoggingOut ? "Please wait" : "Logout"}
          </span>
        </button>

      </nav>
    </>
  );
}
