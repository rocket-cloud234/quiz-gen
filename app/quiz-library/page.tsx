
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import {
  Search,
  ArrowUpRight,
  ChevronRight,
  ArrowLeft,
  BookOpen,
  Calculator,
  FlaskConical,
  Atom,
  Globe,
  Landmark,
  Code,
  Palette,
  Clock,
  FileText,
  X,
  BrainCircuit,
  Database,
  Loader2,
  AlertCircle,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import "./dashboard.css";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

/* =========================================
   TYPES
========================================= */

interface Quiz {
  _id: string;
  collectionName?: string;
  questions?: unknown[];
  createdAt?: string | Date;
}

interface Subject {
  id: string;
  name: string;
  category: string;
  description?: string;
  icon?: string;
  color?: string;
  quizzes: number;
  quizList: Quiz[];
}

interface RecentQuiz extends Quiz {
  subjectName: string;
  subjectId: string;
  subjectColor?: string;
  subjectIcon?: string;
}

interface SubjectDetailsProps {
  subject: Subject;
  onBack: () => void;
}

interface SubjectsApiResponse {
  success: boolean;
  subjects?: Subject[];
  categories?: string[];
  totalSubjects?: number;
  totalQuizzes?: number;
  error?: string;
}

/* =========================================
   THEME
========================================= */

const SUBJECT_ICON_COLOR = "#A3E635";

const SUBJECT_ICON_BACKGROUND = "rgba(163, 230, 53, 0.10)";

const SUBJECT_ICON_BORDER = "rgba(163, 230, 53, 0.18)";

/* =========================================
   ICON MAPPING
========================================= */

const iconMap: Record<string, LucideIcon> = {
  BookOpen,
  Calculator,
  FlaskConical,
  Atom,
  Globe,
  Landmark,
  Code,
  Palette,
  BrainCircuit,
  Database,
};

function getSubjectIcon(iconName?: string): LucideIcon {
  if (!iconName) return BookOpen;

  return iconMap[iconName] || BookOpen;
}

/* =========================================
   HELPERS
========================================= */

function getColorClass(color?: string): string {
  const allowedColors = [
    "purple",
    "blue",
    "green",
    "orange",
    "pink",
    "yellow",
    "cyan",
    "red",
  ];

  const normalizedColor = String(color || "").toLowerCase();

  return allowedColors.includes(normalizedColor)
    ? normalizedColor
    : "blue";
}

function formatDate(date?: string | Date): string {
  if (!date) return "Recently added";

  const quizDate = new Date(date);

  if (Number.isNaN(quizDate.getTime())) {
    return "Recently added";
  }

  const today = new Date();

  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (quizDate.toDateString() === today.toDateString()) {
    return "Today";
  }

  if (quizDate.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  return quizDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* =========================================
   LIME ICON STYLE
========================================= */

const limeIconStyle = {
  color: SUBJECT_ICON_COLOR,
  backgroundColor: SUBJECT_ICON_BACKGROUND,
  borderColor: SUBJECT_ICON_BORDER,
};

/* =========================================
   SUBJECT DETAILS
========================================= */

function SubjectDetails({
  subject,
  onBack,
}: SubjectDetailsProps) {
  const quizzes = subject.quizList || [];
  const SubjectIcon = getSubjectIcon(subject.icon);

  return (
    <section className="library-section subject-dashboard-view">
      <button
        type="button"
        onClick={onBack}
        className="filter-chip"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 24,
        }}
      >
        <ArrowLeft size={15} />
        Back to subjects
      </button>

      <div
        className="section-heading"
        style={{ marginTop: 0, marginBottom: 16 }}
      >
        <div>
          <span className="eyebrow">YOUR PLAYLIST</span>

          <h2 style={{ fontSize: 22 }}>
            Quizzes in {subject.name}
          </h2>

          <p>
            {subject.description ||
              "Choose a quiz to continue learning."}
          </p>
        </div>

        <span className="result-count">
          {quizzes.length} available
        </span>
      </div>

      {quizzes.length > 0 ? (
        <div className="recent-quiz-list">
          {quizzes.map((quiz) => (
            <Link
              key={quiz._id}
              href={`/quiz-library/${subject.id}/${quiz._id}`}
              className="recent-quiz-card"
            >
              <div
                className="recent-quiz-icon lime"
                style={limeIconStyle}
              >
                <SubjectIcon size={21} strokeWidth={1.7} />
              </div>

              <div className="recent-quiz-info">
                <h3>
                  {quiz.collectionName || "Untitled Quiz"}
                </h3>

                <span>
                  {quiz.questions?.length || 0} questions
                  <span className="meta-dot"> · </span>
                  {formatDate(quiz.createdAt)}
                </span>
              </div>

              <span className="quiz-open">
                <ChevronRight size={18} />
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty-state compact">
          <p>No quizzes have been added to this subject yet.</p>
        </div>
      )}
    </section>
  );
}

/* =========================================
   QUIZ LIBRARY PAGE
========================================= */

export default function QuizLibraryPage() {
  const [search, setSearch] = useState<string>("");

  const [activeFilter, setActiveFilter] =
    useState<string>("All subjects");

  const [selectedSubject, setSelectedSubject] =
    useState<Subject | null>(null);

  // API DATA

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  const [totalSubjects, setTotalSubjects] = useState<number>(0);
  const [totalQuizzes, setTotalQuizzes] = useState<number>(0);

  // API STATES

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  /* =========================================
     FETCH SUBJECTS FROM MONGODB API
  ========================================= */

  useEffect(() => {
    let isMounted = true;

    const fetchSubjects = async (): Promise<void> => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/subjects", {
          method: "GET",
          cache: "no-store",
        });

        const data: SubjectsApiResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.error || "Failed to load subjects."
          );
        }

        if (!isMounted) return;

        setSubjects(data.subjects || []);
        setCategories(data.categories || []);

        setTotalSubjects(data.totalSubjects || 0);
        setTotalQuizzes(data.totalQuizzes || 0);
      } catch (err: unknown) {
        console.error("Fetch subjects error:", err);

        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load quiz library."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchSubjects();

    return () => {
      isMounted = false;
    };
  }, []);

  /* =========================================
     RECENT QUIZZES FROM ALL SUBJECTS
  ========================================= */

  const recentQuizzes = useMemo<RecentQuiz[]>(() => {
    return subjects
      .flatMap((subject) =>
        (subject.quizList || []).map((quiz) => ({
          ...quiz,
          subjectName: subject.name,
          subjectId: subject.id,
          subjectColor: subject.color,
          subjectIcon: subject.icon,
        }))
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );
  }, [subjects]);

  /* =========================================
     DYNAMIC FILTERS
  ========================================= */

  const filters = useMemo<string[]>(() => {
    return ["All subjects", ...categories];
  }, [categories]);

  /* =========================================
     FILTER SUBJECTS
  ========================================= */

  const filteredSubjects = useMemo<Subject[]>(() => {
    return subjects.filter((subject) => {
      const searchTerm = search.toLowerCase().trim();

      const matchesSearch =
        subject.name?.toLowerCase().includes(searchTerm) ||
        subject.description?.toLowerCase().includes(searchTerm) ||
        subject.category?.toLowerCase().includes(searchTerm);

      const matchesFilter =
        activeFilter === "All subjects" ||
        subject.category === activeFilter;

      return Boolean(matchesSearch && matchesFilter);
    });
  }, [subjects, search, activeFilter]);

  /* =========================================
     FILTER RECENT QUIZZES
  ========================================= */

  const filteredQuizzes = useMemo<RecentQuiz[]>(() => {
    return recentQuizzes.filter((quiz) => {
      const searchTerm = search.toLowerCase().trim();

      return (
        quiz.collectionName?.toLowerCase().includes(searchTerm) ||
        quiz.subjectName?.toLowerCase().includes(searchTerm)
      );
    });
  }, [recentQuizzes, search]);

  /* =========================================
     LOADING STATE
  ========================================= */

  if (loading) {
    return (
      <div className="quizgen-app">
        <Sidebar />

        <main className="dashboard">
          <Topbar title="Quiz Library" />

          <div className="library-content">
            <div className="empty-state">
              <Loader2
                size={28}
                className="animate-spin"
              />

              <h3>Loading your quiz library</h3>

              <p>
                Fetching subjects and quizzes from MongoDB...
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  /* =========================================
     ERROR STATE
  ========================================= */

  if (error) {
    return (
      <div className="quizgen-app">
        <Sidebar />

        <main className="dashboard">
          <Topbar title="Quiz Library" />

          <div className="library-content">
            <div className="empty-state">
              <AlertCircle size={28} />

              <h3>Unable to load quiz library</h3>

              <p>{error}</p>

              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  /* =========================================
     RENDER
========================================= */

  return (
    <div className="quizgen-app">
      <Sidebar />

      <main className="dashboard">
        <Topbar
          title={
            selectedSubject
              ? selectedSubject.name
              : "Quiz Library"
          }
        />

        <div className="library-content">
          {selectedSubject ? (
            <SubjectDetails
              subject={
                subjects.find(
                  (subject) => subject.id === selectedSubject.id
                ) || selectedSubject
              }
              onBack={() => setSelectedSubject(null)}
            />
          ) : (
            <>
              {/* SUBJECTS SECTION */}

              <section className="library-section">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">
                      BROWSE COLLECTION
                    </span>

                    <h2>Subjects</h2>

                    <p>
                      Explore your subjects and quiz collections.
                    </p>

                    <p style={{ marginTop: 8 }}>
                      {totalSubjects} subjects
                      <span className="meta-dot"> · </span>
                      {totalQuizzes} total quizzes
                    </p>
                  </div>

                  {/* SEARCH */}

                  <div className="library-search">
                    <Search size={18} />

                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search subjects or quizzes..."
                      aria-label="Search subjects or quizzes"
                    />

                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        aria-label="Clear search"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>
                </div>

                {/* DYNAMIC FILTERS */}

                <div className="filter-list">
                  {filters.map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      className={`filter-chip ${
                        activeFilter === filter ? "active" : ""
                      }`}
                      onClick={() => setActiveFilter(filter)}
                    >
                      {filter}
                    </button>
                  ))}
                </div>

                {/* SUBJECT GRID */}

                {filteredSubjects.length > 0 ? (
                  <div className="subject-grid">
                    {filteredSubjects.map((subject) => {
                      const SubjectIcon = getSubjectIcon(subject.icon);

                      return (
                        <button
                          type="button"
                          className="subject-card"
                          key={subject.id}
                          onClick={() => setSelectedSubject(subject)}
                          style={{
                            appearance: "none",
                            border: 0,
                            color: "inherit",
                            font: "inherit",
                            textAlign: "left",
                            cursor: "pointer",
                            width: "100%",
                          }}
                        >
                          <div className="subject-card-top">
                            <div
                              className="subject-icon lime"
                              style={limeIconStyle}
                            >
                              <SubjectIcon
                                size={23}
                                strokeWidth={1.7}
                              />
                            </div>

                            <span className="card-arrow">
                              <ArrowUpRight size={17} />
                            </span>
                          </div>

                          <div className="subject-info">
                            <span className="subject-category">
                              {subject.category}
                            </span>

                            <h3>{subject.name}</h3>

                            <p>
                              {subject.description ||
                                "Explore quizzes in this subject."}
                            </p>
                          </div>

                          <div className="subject-card-bottom">
                            <span>
                              <FileText size={15} />
                              {subject.quizzes} quizzes
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="empty-state">
                    <Search size={28} />

                    <h3>No subjects found</h3>

                    <p>
                      Try a different search or category.
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setActiveFilter("All subjects");
                      }}
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </section>

              {/* RECENT QUIZZES */}

              <section className="library-section recent-section">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">
                      PICK UP WHERE YOU LEFT OFF
                    </span>

                    <h2>Recently added quizzes</h2>

                    <p>
                      Your latest quizzes from different subjects.
                    </p>
                  </div>

                  <span className="result-count">
                    {filteredQuizzes.length} quizzes
                  </span>
                </div>

                <div className="recent-quiz-list">
                  {filteredQuizzes.map((quiz) => {
                    const QuizIcon = getSubjectIcon(
                      quiz.subjectIcon
                    );

                    return (
                      <Link
                        href={`/quiz-library/${quiz.subjectId}/${quiz._id}`}
                        className="recent-quiz-card"
                        key={quiz._id}
                      >
                        <div
                          className="recent-quiz-icon lime"
                          style={limeIconStyle}
                        >
                          <QuizIcon
                            size={21}
                            strokeWidth={1.7}
                          />
                        </div>

                        <div className="recent-quiz-info">
                          <h3>
                            {quiz.collectionName || "Untitled Quiz"}
                          </h3>

                          <span>
                            {quiz.subjectName}
                            <span className="meta-dot"> · </span>
                            {formatDate(quiz.createdAt)}
                          </span>
                        </div>

                        <div className="quiz-meta">
                          <span>
                            <FileText size={14} />
                            {quiz.questions?.length || 0} questions
                          </span>

                          <span>
                            <Clock size={14} />
                            {formatDate(quiz.createdAt)}
                          </span>
                        </div>

                        <span className="quiz-open">
                          <ChevronRight size={18} />
                        </span>
                      </Link>
                    );
                  })}

                  {filteredQuizzes.length === 0 && (
                    <div className="empty-state compact">
                      <p>No matching quizzes found.</p>
                    </div>
                  )}
                </div>
              </section>
            </>
          )}

          {/* FOOTER */}

          <footer className="library-footer">
            <span>QuizGen Study Workspace</span>
            <span>Organize. Practice. Improve.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
