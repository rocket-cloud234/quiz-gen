
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "../../lib/mongodb";
import { verifyToken } from "../../lib/auth";
import Quiz from "../../models/Quiz";
import User from "../../models/User";

export async function POST(request: NextRequest) {
  try {
    // Get authentication token
    const token = request.cookies.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          error: "Not authenticated. Please login.",
        },
        { status: 401 }
      );
    }

    // Verify JWT
    const decoded = await verifyToken(token);

    if (
      !decoded?.id ||
      !mongoose.Types.ObjectId.isValid(decoded.id)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid or expired session. Please login again.",
        },
        { status: 401 }
      );
    }

    await connectDB();

    // Find authenticated user
    const user = await User.findById(decoded.id).select("_id");

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: "User account not found. Please login again.",
        },
        { status: 404 }
      );
    }

    // Get quiz data
    const body = await request.json();

    const {
      collectionName,
      subject,
      category,
      description,
      color,
      icon,
      questions,
    } = body;

    // Validate quiz
    if (
      !collectionName?.trim() ||
      !subject?.trim() ||
      !category?.trim() ||
      !Array.isArray(questions) ||
      questions.length === 0
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Please provide valid quiz information.",
        },
        { status: 400 }
      );
    }

    // Save quiz using authenticated user's ID
    const quiz = await Quiz.create({
      createdBy: user._id,
      collectionName: collectionName.trim(),
      subject: subject.trim(),
      category: category.trim(),
      description: description || "",
      color: color || "#10B981",
      icon: icon || "BookOpen",
      questions,
    });

    return NextResponse.json(
      {
        success: true,
        quizId: quiz._id.toString(),
        message: "Quiz saved successfully.",
      },
      { status: 201 }
    );

  } catch (error: unknown) {
    console.error("Quiz save error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to save quiz.",
      },
      { status: 500 }
    );
  }
}
