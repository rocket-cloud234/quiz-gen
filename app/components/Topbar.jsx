
"use client";

import { useEffect, useState } from "react";
import { UserRound, Layers3 } from "lucide-react";
import Link from "next/link";
import "./Topbar.css";

export default function Topbar({
  title = "Quiz Library",
}) {
  const [user, setUser] = useState(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) return;

        const data = await response.json();

        if (data.authenticated && data.user) {
          setUser(data.user);
        }
      } catch (error) {
        console.error("Failed to fetch user:", error);
      }
    }

    fetchUser();
  }, []);

  const imgID = user?.imgID ?? 1;
  const profileImage = `/${imgID}.png`;

  return (
    <header className="quizgen-topbar">

      {/* Mobile App Branding */}
      <div className="quizgen-mobile-brand">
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
    
      </div>

      {/* Desktop Page Heading */}
      <div className="quizgen-topbar-heading">
        <span className="quizgen-topbar-breadcrumb">
          Workspace <span>/</span> {title}
        </span>

        <h2>{title}</h2>
      </div>

      {/* Profile */}
      <div className="quizgen-topbar-right">
        <button
          className="quizgen-topbar-profile"
          aria-label="Profile"
          type="button"
        >
          {user && !imageError ? (
            <img
              key={profileImage}
              src={profileImage}
              alt={user.name || "Profile"}
              loading="eager"
              decoding="async"
              onError={() => setImageError(true)}
            />
          ) : (
            <UserRound size={21} strokeWidth={1.8} />
          )}
        </button>
      </div>

    </header>
  );
}
