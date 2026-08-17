"use server";

import { redirect } from "next/navigation";
import { isSessionUser, type SessionUser } from "./core";
import { createSession, destroySession } from "./session";

export async function loginAction(user: SessionUser): Promise<void> {
  if (!isSessionUser(user)) {
    redirect("/login");
  }
  await createSession(user);
  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/login");
}
