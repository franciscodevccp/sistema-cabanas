import Link from "next/link";

export default function PublicHomePage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-zinc-50 px-4 font-display dark:bg-zinc-950">
      <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
        Domos El Tabo
      </h1>
      <p className="text-center text-lg font-medium text-zinc-700 dark:text-zinc-300">
        Sistema de reservas y gestión
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <Link
          href="/reservar"
          className="rounded-lg bg-zinc-900 px-5 py-2.5 text-base font-semibold text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Reservar
        </Link>
        <Link
          href="/admin/login"
          className="rounded-lg border-2 border-zinc-400 px-5 py-2.5 text-base font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-zinc-500 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          Panel admin
        </Link>
      </div>
    </div>
  );
}
