import { NextResponse } from "next/server";
import connectDB from "../../../lib/mongodb";
import Quiz from "../../../models/Quiz";

export async function GET(request, { params }) {
  try {
    await connectDB();

    const { quizId } = await params;

    const quiz = await Quiz.findById(quizId).lean();

    if (!quiz) {
      return NextResponse.json(
        {
          success: false,
          error: "Quiz not found",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      quiz: {
        ...quiz,
        _id: quiz._id.toString(),
      },
    });
  } catch (error) {
    console.error("Get quiz error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to fetch quiz",
      },
      { status: 500 }
    );
  }
}