import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import connectDB from "../../../lib/mongodb";
import User from "../../../models/User";

export async function POST(request) {
  try {
    const body = await request.json();

    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "All fields are required." },
        { status: 400 }
      );
    }

    if (name.length > 100) {
      return NextResponse.json(
        { message: "Name is too long." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (typeof password !== "string" || password.length < 8) {
      return NextResponse.json(
        { message: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    if (password.length > 72) {
      return NextResponse.json(
        { message: "Password is too long." },
        { status: 400 }
      );
    }

    await connectDB();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return NextResponse.json(
        { message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate random image ID (1 to 4)
    const imgID = Math.floor(Math.random() * 4) + 1;

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      imgID,
    });

    return NextResponse.json(
      {
        message: "Account created successfully!",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          imgID: user.imgID,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Registration error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        { message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}