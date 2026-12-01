
"use client";

import { useRef, useState } from "react";
import type { DragEvent } from "react";

import {
  Upload,
  FolderOpen,
  FileText,
  X,
  Sparkles,
  Check,
  Loader2,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  Database,
  BookOpen,
  ArrowUpRight,
  ShieldCheck,
  FileCheck2,
  WandSparkles,
  Layers3,
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import "./page.css";

// -------------------------
// TYPES
// -------------------------

interface Subject {
  _id: string;
  name: string;
  description: string;
  color: string;
  icon: string;
}

interface Question {
  question: string;
  options: string[];
  answer: number | null;
  explanation: string;
}

interface Quiz {
  questions: Question[];
}

interface GenerateQuizResponse {
  success?: boolean;
  message?: string;
  error?: string;
  quiz?: {
    questions?: unknown;
  };
}

interface RawQuestion {
  question?: unknown;
  options?: unknown;
  answer?: unknown;
  explanation?: unknown;
}

interface ExportQuiz {
  collectionName: string;
  subject: string;
  category: string;
  description: string;
  color: string;
  icon: string;
  questions: Question[];
}

interface SaveQuizResponse {
  success?: boolean;
  message?: string;
  error?: string;
  quizId?: string;
}

// -------------------------
// CONSTANTS
// -------------------------

const categories: string[] = [
  "Computer Science",
  "Mathematics",
  "Humanities",
  "Other",
];

const subjects: Subject[] = [
  {
    _id: "1",
    name: "Discrete Mathematics",
    description:
      "Logic, sets, relations, graphs and mathematical structures.",
    color: "#8B5CF6",
    icon: "Calculator",
  },
  {
    _id: "2",
    name: "Computer Organization and Architecture",
    description:
      "Computer hardware, processors, memory and system architecture.",
    color: "#3B82F6",
    icon: "Cpu",
  },
  {
    _id: "3",
    name: "Python For Machine Learning",
    description:
      "Python programming, data science and machine learning algorithms.",
    color: "#10B981",
    icon: "BrainCircuit",
  },
  {
    _id: "4",
    name: "Database Management Systems",
    description:
      "SQL, database design, normalization and data management.",
    color: "#F59E0B",
    icon: "Database",
  },
  {
    _id: "5",
    name: "Constitution of India",
    description:
      "Indian constitution, fundamental rights, duties and governance.",
    color: "#EF4444",
    icon: "Landmark",
  },
  {
    _id: "6",
    name: "Others",
    description:
      "Explore quizzes from other subjects and academic topics.",
    color: "#A1A1AA",
    icon: "BookOpen",
  },
];

const validExtensions: string[] = [
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "docx",
];

// -------------------------
// COMPONENT
// -------------------------

export default function Home() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState<boolean>(false);

  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  const [error, setError] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [savedQuizId, setSavedQuizId] = useState<string>("");

  const [collectionName, setCollectionName] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");

  // -------------------------
  // METADATA
  // -------------------------

  const isMetadataComplete =
    collectionName.trim().length > 0 &&
    selectedCategory.trim().length > 0 &&
    selectedSubject.trim().length > 0;

  function getSubjectInfo(subjectName: string) {
    const matchedSubject = subjects.find(
      (item: Subject) =>
        item.name.trim().toLowerCase() ===
        subjectName.trim().toLowerCase()
    );

    if (matchedSubject) {
      return {
        description: matchedSubject.description,
        color: matchedSubject.color,
        icon: matchedSubject.icon,
      };
    }

    return {
      description: "Custom subject.",
      color: "#A1A1AA",
      icon: "BookOpen",
    };
  }

  function updateMetadata(field: string, value: string): void {
    if (field === "collectionName") {
      setCollectionName(value);
    }

    if (field === "subjectCategory") {
      setSelectedCategory(value);
    }

    if (field === "subject") {
      setSelectedSubject(value);
    }

    setSavedQuizId("");
    setError("");
    setSuccessMessage("");
  }

  // -------------------------
  // FILE HANDLING
  // -------------------------

  function handleFile(file?: File): void {
    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase() ?? "";

    if (!validExtensions.includes(extension)) {
      setError("Please upload a PDF, JPG, PNG or DOCX file.");
      return;
    }

    if (file.size === 0) {
      setError("The selected file is empty.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10MB.");
      return;
    }

    setSelectedFile(file);
    setError("");
    setSuccessMessage("");
    setQuiz(null);
    setSavedQuizId("");

    setCollectionName("");
    setSelectedCategory("");
    setSelectedSubject("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>): void {
    event.preventDefault();
    setDragging(false);

    if (loading || saving) return;

    handleFile(event.dataTransfer.files?.[0]);
  }

  function removeFile(): void {
    if (loading || saving) return;

    setSelectedFile(null);
    setQuiz(null);
    setSavedQuizId("");

    setError("");
    setSuccessMessage("");

    setCollectionName("");
    setSelectedCategory("");
    setSelectedSubject("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  // -------------------------
  // QUIZ GENERATION
  // -------------------------

  async function generateQuiz(): Promise<void> {
    if (!selectedFile) {
      setError("Please select a file first.");
      return;
    }

    if (loading || saving) return;

    setLoading(true);
    setError("");
    setSuccessMessage("");
    setSavedQuizId("");
    setQuiz(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        body: formData,
      });

      const data: GenerateQuizResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            data.message ||
            "Failed to process your document."
        );
      }

      if (!data.success || !data.quiz) {
        throw new Error("Invalid response received from server.");
      }

      if (
        !Array.isArray(data.quiz.questions) ||
        data.quiz.questions.length === 0
      ) {
        throw new Error("No MCQs were returned from the server.");
      }

      const generatedQuestions: Question[] = data.quiz.questions.map(
        (rawQuestion: unknown, index: number): Question => {
          if (
            typeof rawQuestion !== "object" ||
            rawQuestion === null
          ) {
            throw new Error(
              `Question ${index + 1} has an invalid format.`
            );
          }

          const question = rawQuestion as RawQuestion;

          if (
            typeof question.question !== "string" ||
            !Array.isArray(question.options)
          ) {
            throw new Error(
              `Question ${index + 1} has an invalid format.`
            );
          }

          const options: unknown[] = question.options;

          if (
            options.length < 2 ||
            options.length > 6 ||
            !options.every(
              (option: unknown) =>
                typeof option === "string" &&
                option.trim().length > 0
            )
          ) {
            throw new Error(
              `Question ${index + 1} has invalid answer options.`
            );
          }

          const validOptions: string[] = options.map(
            (option: unknown) => (option as string).trim()
          );

          let answer: unknown = question.answer;

          if (typeof answer === "string") {
            const trimmedAnswer = answer.trim();

            const letterMatch = trimmedAnswer.match(
              /^([A-F])[).]?$/i
            );

            if (letterMatch) {
              answer =
                letterMatch[1].toUpperCase().charCodeAt(0) - 65;
            } else {
              answer = validOptions.findIndex(
                (option: string) =>
                  option.toLowerCase() ===
                  trimmedAnswer.toLowerCase()
              );

              if (answer === -1) answer = null;
            }
          }

          if (answer !== null && answer !== undefined) {
            if (
              typeof answer !== "number" ||
              !Number.isInteger(answer) ||
              answer < 0 ||
              answer >= validOptions.length
            ) {
              throw new Error(
                `Question ${index + 1} has an invalid answer index.`
              );
            }
          } else {
            answer = null;
          }

          return {
            question: question.question.trim(),
            options: validOptions,
            answer: answer as number | null,
            explanation:
              typeof question.explanation === "string"
                ? question.explanation
                : "",
          };
        }
      );

      setQuiz({
        questions: generatedQuestions,
      });

      setSuccessMessage(
        data.message || "Quiz processed successfully."
      );
    } catch (error: unknown) {
      console.error("Quiz processing failed:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  // -------------------------
  // EXPORT QUIZ
  // -------------------------

  function getExportQuiz(currentQuiz: Quiz): ExportQuiz {
    const subjectInfo = getSubjectInfo(selectedSubject);

    return {
      collectionName: collectionName.trim(),
      subject: selectedSubject.trim(),
      category: selectedCategory.trim(),
      description: subjectInfo.description,
      color: subjectInfo.color,
      icon: subjectInfo.icon,
      questions: currentQuiz.questions,
    };
  }

  // -------------------------
  // SAVE TO DATABASE
  // -------------------------

  async function saveToDatabase(): Promise<void> {
    if (!quiz) {
      setError("Please generate a quiz first.");
      return;
    }

    if (!isMetadataComplete) {
      setError("Please complete all three required fields.");
      return;
    }

    if (saving || loading) return;

    setSaving(true);
    setError("");
    setSuccessMessage("");

    try {
      const exportQuiz = getExportQuiz(quiz);

      const response = await fetch("/api/quizzes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(exportQuiz),
      });

      const data: SaveQuizResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error ||
            data.message ||
            "Failed to save quiz."
        );
      }

      setSavedQuizId(data.quizId || "");
      setSuccessMessage("Quiz saved to your Library successfully.");

      window.location.href = "/quiz-library";
    } catch (error: unknown) {
      console.error("Library save failed:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Failed to save quiz."
      );
    } finally {
      setSaving(false);
    }
  }

  // -------------------------
  // FILE SIZE
  // -------------------------

  const formattedFileSize = selectedFile
    ? (selectedFile.size / (1024 * 1024)).toFixed(2)
    : "0.00";

  // -------------------------
  // UI
  // -------------------------

  return (
    <div className="quizgen-app">
      <Sidebar />

      <main className="dashboard">
        <Topbar title="Create quiz" />

        <div className="dashboard-content">

          {/* MAIN WORKSPACE */}

          <section
            className={`create-section ${
              quiz ? "compact-workspace" : ""
            }`}
          >

            <div
              className={`upload-area ${
                dragging ? "dragging" : ""
              } ${selectedFile ? "has-file" : ""} ${
                quiz ? "compact-upload" : ""
              }`}
              onDragOver={(event: DragEvent<HTMLDivElement>) => {
                event.preventDefault();

                if (!loading && !saving) {
                  setDragging(true);
                }
              }}
              onDragLeave={(event: DragEvent<HTMLDivElement>) => {
                const relatedTarget = event.relatedTarget;

                if (
                  !(relatedTarget instanceof Node) ||
                  !event.currentTarget.contains(relatedTarget)
                ) {
                  setDragging(false);
                }
              }}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                hidden
                accept=".pdf,.jpg,.jpeg,.png,.docx"
                onChange={(event) =>
                  handleFile(event.target.files?.[0])
                }
              />

              {!selectedFile ? (
                <div className="upload-empty">
                  <div className="upload-icon">
                    <Upload size={23} />
                  </div>

                  <h4>
                    Drag and drop your file here
                  </h4>

                  <p>
                    Or browse your device to select a document.
                  </p>

                  <button
                    className="choose-file-button"
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading || saving}
                  >
                    <FolderOpen size={16} />
                    Browse files
                    <ArrowUpRight size={14} />
                  </button>

                  <div className="upload-support">
                    <span>PDF</span>
                    <i />
                    <span>JPG</span>
                    <i />
                    <span>PNG</span>
                    <i />
                    <span>DOCX</span>
                    <span className="upload-size">Maximum 10 MB</span>
                  </div>
                </div>
              ) : (
                <div className="selected-file">
                  <div className="selected-file-icon">
                    <FileText size={22} />
                  </div>

                  <div className="file-details">
                    <div className="file-name-row">
                      <h4>{selectedFile.name}</h4>

                      <span className="file-ready">
                        <Check size={12} />
                        {quiz ? "Processed" : "Ready"}
                      </span>
                    </div>

                    <p>
                      {formattedFileSize} MB
                      <span className="file-separator">·</span>
                      {selectedFile.type || "Document"}
                      <span className="file-separator">·</span>
                      {quiz
                        ? "Successfully analyzed"
                        : "Ready for processing"}
                    </p>
                  </div>

                  <button
                    className="remove-file"
                    type="button"
                    onClick={removeFile}
                    disabled={loading || saving}
                    aria-label="Remove file"
                  >
                    <X size={17} />
                  </button>

                  {!quiz && (
                    <button
                      className="create-quiz-button"
                      type="button"
                      onClick={generateQuiz}
                      disabled={loading || saving}
                    >
                      {loading ? (
                        <>
                          <Loader2 className="spin" size={16} />
                          Analyzing document...
                        </>
                      ) : (
                        <>
                          <Sparkles size={16} />
                          Generate quiz
                          <ArrowUpRight size={15} />
                        </>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* ERROR */}

            {error && (
              <div className="quiz-error">
                <AlertCircle size={17} />
                <span>{error}</span>

                <button
                  type="button"
                  onClick={() => setError("")}
                  aria-label="Dismiss error"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            {/* LOADING */}

            {loading && (
              <div className="quiz-loading">
                <div className="loading-icon">
                  <Loader2 className="spin" size={19} />
                </div>

                <div>
                  <strong>Analyzing your document</strong>
                  <p>
                    AI is reading your material and preparing questions.
                    This may take a moment.
                  </p>
                </div>
              </div>
            )}

            {/* GENERATED QUIZ */}

            {quiz && (
              <div className="generated-quiz-content">

                <div className="workspace-divider" />

                {/* SUCCESS HEADER */}

                <div className="generated-quiz-header">
                  <div className="generated-heading">
                    <div className="result-icon">
                      <FileCheck2 size={21} />
                    </div>

                    <div className="result-info">
                      <div className="result-title-row">
                        <h3>Quiz generated successfully</h3>

                        <span className="result-status">
                          <span />
                          Ready
                        </span>
                      </div>

                      <p>
                        Your questions are ready. Add a few details
                        to organize them in your Library.
                      </p>
                    </div>
                  </div>

                  <div className="question-count">
                    <strong>{quiz.questions.length}</strong>
                    <span>QUESTIONS</span>
                  </div>
                </div>

                {/* METADATA */}

                <div className="workspace-label metadata-title">
              

                  <div>
                    <h4>Organize your quiz</h4>
                    <p>
                      Give your quiz a name and choose where it belongs.
                    </p>
                  </div>
                </div>

                <div className="subject-selection compact-metadata">

                  <div className="subject-selection-info">
                    <label htmlFor="collection-name">
                      Collection name
                      <span className="required">*</span>
                    </label>

                    <input
                      id="collection-name"
                      type="text"
                      className="collection-name-input"
                      placeholder="e.g. Machine Learning Practice"
                      value={collectionName}
                      onChange={(event) =>
                        updateMetadata(
                          "collectionName",
                          event.target.value
                        )
                      }
                      required
                    />
                  </div>

                  <div className="subject-selection-info">
                    <label htmlFor="quiz-category">
                      Category
                      <span className="required">*</span>
                    </label>

                    <div className="subject-select-wrapper">
                      <select
                        id="quiz-category"
                        value={selectedCategory}
                        onChange={(event) =>
                          updateMetadata(
                            "subjectCategory",
                            event.target.value
                          )
                        }
                        required
                      >
                        <option value="" disabled>
                          Select category
                        </option>

                        {categories.map((category: string) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>

                      <ChevronDown size={16} />
                    </div>
                  </div>

                  <div className="subject-selection-info">
                    <label htmlFor="quiz-subject">
                      Subject
                      <span className="required">*</span>
                    </label>

                    <div className="subject-select-wrapper">
                      <select
                        id="quiz-subject"
                        value={selectedSubject}
                        onChange={(event) =>
                          updateMetadata(
                            "subject",
                            event.target.value
                          )
                        }
                        required
                      >
                        <option value="" disabled>
                          Select subject
                        </option>

                        {subjects.map((subject: Subject) => (
                          <option
                            key={subject._id}
                            value={subject.name}
                          >
                            {subject.name}
                          </option>
                        ))}
                      </select>

                      <ChevronDown size={16} />
                    </div>
                  </div>
                </div>

                {/* METADATA HINT */}

                {!isMetadataComplete && (
                  <div className="metadata-hint">
                    <AlertCircle size={15} />
                    <span>
                      Complete all three fields to save your quiz.
                    </span>
                  </div>
                )}

                {isMetadataComplete && (
                  <div className="metadata-complete">
                    <ShieldCheck size={15} />
                    <span>
                      All details are complete. Your quiz is ready to save.
                    </span>
                  </div>
                )}

                {/* SAVING */}

                {saving && (
                  <div className="quiz-loading">
                    <div className="loading-icon">
                      <Loader2 className="spin" size={19} />
                    </div>

                    <div>
                      <strong>Saving to your Library</strong>
                      <p>Please wait while your quiz is being saved.</p>
                    </div>
                  </div>
                )}

                {/* ACTIONS */}

                <div className="generated-bottom-action compact-actions">
                  <button
                    type="button"
                    className="regenerate-button"
                    onClick={generateQuiz}
                    disabled={loading || saving}
                  >
                    <RefreshCw size={15} />
                    Process again
                  </button>

                  <button
                    type="button"
                    className="save-database-button"
                    onClick={saveToDatabase}
                    disabled={
                      !isMetadataComplete || loading || saving
                    }
                  >
                    {saving ? (
                      <>
                        <Loader2 className="spin" size={16} />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Database size={16} />
                        Save to Library
                        <ArrowUpRight size={15} />
                      </>
                    )}
                  </button>
                </div>

              </div>
            )}
          </section>


        </div>
      </main>
    </div>
  );
}
