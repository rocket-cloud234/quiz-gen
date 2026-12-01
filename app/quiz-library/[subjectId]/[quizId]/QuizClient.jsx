
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  RotateCcw,
  X,
  BookOpen,
  RefreshCw,
} from "lucide-react";

import "./quiz.css";

export default function QuizClient({ quizId }) {
  const router = useRouter();

  const quizIdString = String(quizId ?? "");

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Active question set (full quiz or only incorrect questions)
  const [activeQuestions, setActiveQuestions] = useState([]);

  const [isRetryMode, setIsRetryMode] = useState(false);
  const [answers, setAnswers] = useState({});
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [submitted, setSubmitted] = useState(false);

  // Load quiz from MongoDB
  useEffect(() => {
    if (!quizIdString) {
      setError("Invalid quiz ID.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadQuiz() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/quizzes/${encodeURIComponent(quizIdString)}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || "Failed to load quiz.");
        }

        if (cancelled) return;

        const loadedQuiz = data.quiz;

        setQuiz(loadedQuiz);
        setActiveQuestions(loadedQuiz.questions || []);
      } catch (err) {
        if (!cancelled) {
          console.error("Load quiz error:", err);
          setError(err.message || "Failed to load quiz.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadQuiz();

    return () => {
      cancelled = true;
    };
  }, [quizIdString]);

  const questions = useMemo(
    () => activeQuestions,
    [activeQuestions]
  );

  const totalQuestions = questions.length;

  const activeQuestion = questions[currentQuestion];

  const selectedAnswer = answers[currentQuestion];

  const answeredCount = Object.keys(answers).length;

  // Calculate score locally using the answer stored in MongoDB.
  const score = questions.reduce((total, question, index) => {
    return total + (answers[index] === question.answer ? 1 : 0);
  }, 0);

  const percentage =
    totalQuestions > 0
      ? Math.round((score / totalQuestions) * 100)
      : 0;

  const incorrectQuestions = useMemo(() => {
    return questions.filter(
      (question, index) =>
        answers[index] !== question.answer
    );
  }, [questions, answers]);

  const submitQuiz = useCallback(() => {
    setSubmitted(true);
  }, []);

  const selectAnswer = (optionIndex) => {
    if (
      submitted ||
      selectedAnswer !== undefined
    ) {
      return;
    }

    setAnswers((previous) => ({
      ...previous,
      [currentQuestion]: optionIndex,
    }));
  };

  const goToQuestion = (index) => {
    if (
      index < 0 ||
      index >= totalQuestions ||
      submitted
    ) {
      return;
    }

    setCurrentQuestion(index);
  };

  const goNext = () => {
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(
        (previous) => previous + 1
      );
    }
  };

  const goPrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(
        (previous) => previous - 1
      );
    }
  };

  const handleContinue = () => {
    if (selectedAnswer === undefined) {
      return;
    }

    if (currentQuestion === totalQuestions - 1) {
      submitQuiz();
    } else {
      goNext();
    }
  };

  const restartQuiz = () => {
    setActiveQuestions(
      quiz?.questions || []
    );

    setIsRetryMode(false);
    setCurrentQuestion(0);
    setAnswers({});
    setSubmitted(false);
  };

  const retryMistakes = () => {
    if (incorrectQuestions.length === 0) {
      return;
    }

    setActiveQuestions(incorrectQuestions);
    setIsRetryMode(true);
    setCurrentQuestion(0);
    setAnswers({});
    setSubmitted(false);
  };

  // Loading state
  if (loading) {
    return (
      <main className="quiz-not-found">
        <BookOpen size={42} />

        <h1>Loading quiz...</h1>

        <p>
          Please wait while the quiz is being loaded.
        </p>
      </main>
    );
  }

  // Error / not found
  if (error || !quiz) {
    return (
      <main className="quiz-not-found">
        <BookOpen size={42} />

        <h1>Quiz not found</h1>

        <p>
          {error ||
            "This quiz may have been removed or the link is incorrect."}
        </p>

        <Link
          href="/quiz-library"
          className="quiz-primary-button"
        >
          Back to Quiz Library
        </Link>
      </main>
    );
  }

  const resultPercentage = percentage;
  const resultCorrect = score;
  const resultIncorrect =
    totalQuestions - score;

  const progress =
    totalQuestions > 0
      ? (answeredCount / totalQuestions) * 100
      : 0;

  return (
    <main className="quiz-page">
      <div className="quiz-layout">

        {/* SIDEBAR */}
        <aside className="quiz-sidebar">

          <div className="quiz-sidebar-header">

            <button
              className="quiz-back-button"
              onClick={() =>
                router.push("/quiz-library")
              }
            >
              <ArrowLeft size={18} />
              Quiz Library
            </button>

            <div className="quiz-sidebar-title">

              <span className="quiz-eyebrow">
                {quiz.subject}
              </span>

              <h2>
                {quiz.collectionName ||
                  quiz.title ||
                  "Quiz"}
              </h2>

            </div>

          </div>

          {/* PROGRESS */}
          <div className="quiz-sidebar-progress">

            <div className="quiz-sidebar-progress-heading">

              <span>
                {submitted
                  ? "Completed"
                  : "Progress"}
              </span>

              <strong>
                {answeredCount}/{totalQuestions}
              </strong>

            </div>

            <div className="quiz-progress-track">

              <div
                className="quiz-progress-fill"
                style={{
                  width: `${
                    submitted
                      ? 100
                      : progress
                  }%`,
                }}
              />

            </div>

          </div>

          {/* QUESTION OVERVIEW */}
          <div className="quiz-question-overview">

            <div className="quiz-overview-heading">

              <h3>
                Question overview
              </h3>

              <span>
                {totalQuestions} questions
              </span>

            </div>

            <div className="quiz-question-palette">

              {questions.map(
                (item, index) => {

                  const isAnswered =
                    answers[index] !==
                    undefined;

                  const isCorrect =
                    answers[index] ===
                    item.answer;

                  const isCurrent =
                    index ===
                    currentQuestion;

                  return (
                    <button
                      key={index}
                      className={[
                        "quiz-palette-button",
                        isCurrent
                          ? "is-current"
                          : "",
                        isAnswered
                          ? "is-answered"
                          : "",
                        submitted &&
                        isCorrect
                          ? "is-correct"
                          : "",
                        submitted &&
                        isAnswered &&
                        !isCorrect
                          ? "is-wrong"
                          : "",
                      ].join(" ")}
                      onClick={() =>
                        goToQuestion(index)
                      }
                      disabled={
                        submitted
                      }
                      aria-label={`Question ${
                        index + 1
                      }`}
                    >
                      {submitted &&
                      isCorrect ? (
                        <Check
                          size={16}
                        />
                      ) : submitted &&
                        isAnswered &&
                        !isCorrect ? (
                        <X size={16} />
                      ) : (
                        index + 1
                      )}
                    </button>
                  );
                }
              )}

            </div>

            <div className="quiz-palette-legend">

              <span>
                <i className="legend-current" />
                Current
              </span>

              <span>
                <i className="legend-answered" />
                Answered
              </span>

              <span>
                <i className="legend-unanswered" />
                Unanswered
              </span>

            </div>

          </div>

        </aside>

        {/* MAIN CONTENT */}
        <section className="quiz-main">

          {/* TOPBAR */}
          <header className="quiz-topbar">

            <div>

              <span className="quiz-breadcrumb">
                Quiz Library{" "}
                <span>/</span>{" "}
                {quiz.subject}
              </span>

              <h1>
                {submitted
                  ? isRetryMode
                    ? "Retry Results"
                    : "Quiz Results"
                  : isRetryMode
                    ? "Retry Mistakes"
                    : "Take Quiz"}
              </h1>

            </div>

            <div className="quiz-topbar-count">

              {submitted ? (
                <>
                  <strong>
                    {resultPercentage}%
                  </strong>{" "}
                  Score
                </>
              ) : (
                <>
                  Question{" "}
                  <strong>
                    {currentQuestion + 1}
                  </strong>{" "}
                  of{" "}
                  {totalQuestions}
                </>
              )}

            </div>

          </header>

          {/* QUESTION AREA */}
          {!submitted && activeQuestion ? (

            <article className="quiz-question-card">

              <div className="quiz-question-card-top">

                <span className="quiz-question-number">
                  QUESTION{" "}
                  {String(
                    currentQuestion + 1
                  ).padStart(2, "0")}
                </span>

                <span className="quiz-question-type">
                  Multiple choice
                </span>

              </div>

              <h2>
                {activeQuestion.question}
              </h2>

              <p className="quiz-question-instruction">
                Select one answer from the
                options below.
              </p>

              {/* OPTIONS */}
              <div className="quiz-options-list">

                {(
                  activeQuestion.options ||
                  []
                ).map(
                  (option, index) => {

                    const isSelected =
                      selectedAnswer ===
                      index;

                    const isCorrect =
                      index ===
                      activeQuestion.answer;

                    const showResult =
                      selectedAnswer !==
                      undefined;

                    let optionClass =
                      "quiz-option";

                    if (showResult) {

                      if (isCorrect) {
                        optionClass +=
                          " is-correct";
                      } else if (
                        isSelected
                      ) {
                        optionClass +=
                          " is-wrong";
                      }

                    } else if (
                      isSelected
                    ) {
                      optionClass +=
                        " is-selected";
                    }

                    return (
                      <button
                        key={index}
                        className={
                          optionClass
                        }
                        onClick={() =>
                          selectAnswer(
                            index
                          )
                        }
                        disabled={
                          selectedAnswer !==
                          undefined
                        }
                      >

                        <span className="quiz-option-letter">
                          {String.fromCharCode(
                            65 + index
                          )}
                        </span>

                        <span className="quiz-option-text">
                          {option}
                        </span>

                        {showResult &&
                          isCorrect && (
                            <span className="quiz-option-check">
                              <Check
                                size={17}
                              />
                            </span>
                          )}

                        {showResult &&
                          isSelected &&
                          !isCorrect && (
                            <span className="quiz-option-check">
                              <X
                                size={17}
                              />
                            </span>
                          )}

                        {!showResult &&
                          isSelected && (
                            <span className="quiz-option-check">
                              <Check
                                size={17}
                              />
                            </span>
                          )}

                      </button>
                    );
                  }
                )}

              </div>

              {/* FOOTER */}
              <div className="quiz-question-footer">

                <div className="quiz-question-footer-nav">

                  <button
                    className="quiz-secondary-button"
                    onClick={
                      goPrevious
                    }
                    disabled={
                      currentQuestion ===
                      0
                    }
                  >
                    <ArrowLeft
                      size={17}
                    />
                    Previous
                  </button>

                  <button
                    className="quiz-primary-button"
                    onClick={
                      handleContinue
                    }
                    disabled={
                      selectedAnswer ===
                      undefined
                    }
                  >
                    {currentQuestion ===
                    totalQuestions - 1
                      ? "Finish Quiz"
                      : "Continue"}

                    <ArrowRight
                      size={17}
                    />
                  </button>

                </div>

              </div>

            </article>

          ) : (

            /* RESULTS */
            <article className="quiz-question-card quiz-inline-results">

              <div className="quiz-score-circle">

                <strong>
                  {resultPercentage}%
                </strong>

                <span>
                  Your score
                </span>

              </div>

              <div className="quiz-result-stats">

                <div>
                  <CheckCircle2
                    size={20}
                  />

                  <strong>
                    {resultCorrect}
                  </strong>

                  <span>
                    Correct
                  </span>
                </div>

                <div>
                  <X size={20} />

                  <strong>
                    {resultIncorrect}
                  </strong>

                  <span>
                    Incorrect
                  </span>
                </div>

              </div>

              {/* PASS / FAIL */}
              <div
                className={`quiz-result-status ${
                  resultPercentage >= 50
                    ? "passed"
                    : "failed"
                }`}
              >
                {resultPercentage >=
                50
                  ? "Quiz Passed"
                  : "Quiz Failed"}
              </div>

              <div className="quiz-result-actions">

                <button
                  className="quiz-secondary-button"
                  onClick={
                    restartQuiz
                  }
                >
                  <RotateCcw
                    size={18}
                  />
                  Try Again
                </button>

                {resultIncorrect >
                  0 && (
                  <button
                    className="quiz-primary-button"
                    onClick={
                      retryMistakes
                    }
                  >
                    <RefreshCw
                      size={18}
                    />
                    Retry Mistakes (
                    {resultIncorrect})
                  </button>
                )}

                <Link
                  href="/quiz-library"
                  className="quiz-text-link"
                >
                  Back to Quiz Library
                </Link>

              </div>

            </article>

          )}

        </section>

      </div>
    </main>
  );
}
