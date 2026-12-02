import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";

export async function GET() {
  const { data, error } = await supabase
    .from("connection_test")
    .select("*")
    .limit(1);

  if (error) {
    return NextResponse.json(
      {
        connected: false,
        message: error.message,
      },
      { status: 500 },
    );
  }

  return NextResponse.json({
    connected: true,
    message: "FinGuide successfully connected to Supabase!",
    data,
  });
}
