import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import connectDB from "../../../lib/mongodb";
import User from "../../../models/User";
import { verifyToken } from "../../../lib/auth";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Not authenticated." },
        { status: 401 }
      );
    }

    const payload = await verifyToken(token);

    if (!payload?.id) {
      const response = NextResponse.json(
        { message: "Session expired." },
        { status: 401 }
      );

      response.cookies.set("auth_token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });

      return response;
    }

    await connectDB();

    const user = await User.findById(payload.id)
      .select("_id name email imgID")
      .lean();

    if (!user) {
      const response = NextResponse.json(
        { message: "User account not found." },
        { status: 401 }
      );

      response.cookies.set("auth_token", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });

      return response;
    }

    return NextResponse.json({
      authenticated: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        imgID: user.imgID ?? 1,
      },
    });

  } catch (error) {
    console.error("Session verification error:", error);

    return NextResponse.json(
      { message: "Unable to verify session." },
      { status: 500 }
    );
  }
}
