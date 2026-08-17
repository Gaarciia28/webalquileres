import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { loginAction } from "@/lib/auth/actions";
import { USERS } from "@/lib/auth/core";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata = {
  title: "Nuestro alquiler",
};

export default async function LoginPage() {
  const currentUser = await getCurrentUser();
  if (currentUser) {
    redirect("/dashboard");
  }

  return (
    <div className="relative min-h-[calc(100dvh-3.5rem)] flex items-center justify-center px-4">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-sm text-center">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Nuestro alquiler 🏠</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">¿Quién eres?</p>

        <div className="mt-8 flex flex-col gap-3">
          {USERS.map((user) => (
            <form key={user} action={loginAction.bind(null, user)}>
              <button
                type="submit"
                className="w-full rounded-2xl bg-white border border-slate-200 shadow-sm px-6 py-5 text-lg font-semibold text-slate-900 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800 transition-colors dark:bg-slate-900 dark:border-slate-800 dark:text-white dark:hover:border-emerald-500 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300"
              >
                {user}
              </button>
            </form>
          ))}
        </div>
      </div>
    </div>
  );
}
