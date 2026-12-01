
import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../lib/mongodb";
import Quiz from "../../models/Quiz";

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    if (!body.questions || !Array.isArray(body.questions)) {
      return NextResponse.json(
        { success: false, error: "Invalid quiz questions." },
        { status: 400 }
      );
    }

    const quiz = await Quiz.create({
      collectionName: body.collectionName || "My Collection",
      subject: body.subject || "Others",
      category: body.category || "Other",
      description: body.description || "",
      color: body.color || "#10B981",
      icon: body.icon || "BookOpen",
      questions: body.questions,
    });

    return NextResponse.json({
      success: true,
      quizId: quiz._id,
      message: "Quiz saved successfully.",
    });
  } catch (error: unknown) {
    console.error("Quiz save error:", error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to save quiz.";

    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}
