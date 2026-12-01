import { NextResponse } from "next/server";
import connectDB from "../../lib/mongodb";
import Quiz from "../../models/Quiz";

export async function GET() {
  try {
    await connectDB();

    const allQuizzes = await Quiz.find({})
      .sort({ createdAt: -1 })
      .lean();

    const subjectMap = new Map();

    for (const quiz of allQuizzes) {
      const subjectName = quiz.subject?.trim();

      if (!subjectName) continue;

      const subjectKey = subjectName.toLowerCase();

      if (!subjectMap.has(subjectKey)) {
        subjectMap.set(subjectKey, {
          id: subjectKey
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, ""),
          name: subjectName,
          category: quiz.category || "Other",
          icon: quiz.icon || "BookOpen",
          color: quiz.color || "#A1A1AA",
          description: quiz.description || "",
          quizzes: 0,
          quizList: [],
        });
      }

      const subject = subjectMap.get(subjectKey);

      subject.quizzes += 1;
      subject.quizList.push(quiz);
    }

    const subjects = Array.from(subjectMap.values());

    const categories = [
      ...new Set(subjects.map((subject) => subject.category)),
    ];

    return NextResponse.json({
      success: true,
      totalSubjects: subjects.length,
      totalQuizzes: allQuizzes.length,
      totalCategories: categories.length,
      categories,
      subjects,
    });
  } catch (error: unknown) {
    console.error("Get subjects error:", error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to fetch subjects.";

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}
