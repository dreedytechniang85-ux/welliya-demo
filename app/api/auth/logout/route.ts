import { NextResponse } from "next/server";
import { SESSION_COOKIE, createSessionClient } from "@/lib/server/appwrite";

export async function POST() {
  try {
    const { account } = await createSessionClient();
    await account.deleteSession("current");
  } catch (error) {
    console.log("LOGOUT INFO:", error);
  }

  const response = NextResponse.json({ success: true });

  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });

  return response;
}
