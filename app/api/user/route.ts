import { NextResponse } from "next/server";
import { supabase } from "@/app/config/client";

export async function POST(req: Request) {
  const { id } = await req.json();

  // Check if user already exists
  const { data: existingUser, error: fetchError } = await supabase
    .from("users")
    .select("*")
    .eq("wallet", id)
    .single();

  // If error is not "No rows found" (PGRST116), return error
  if (fetchError && fetchError.code !== "PGRST116") {
    return NextResponse.json({ error: fetchError.message }, { status: 400 });
  }

  // If user exists, return it
  if (existingUser) {
    return NextResponse.json({ data: existingUser });
  }

  // Otherwise, insert new user
  const { data, error } = await supabase
    .from("users")
    .insert([{ wallet: id }])
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ data });
}

export async function GET() {
  const { data, error } = await supabase.from("users").select("*");
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json({ data });
}
