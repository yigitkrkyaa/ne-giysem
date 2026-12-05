import Link from "next/link";
import { Header } from "@/components/Header";
import { WeatherBackdrop } from "@/components/WeatherBackdrop";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-6">
      <WeatherBackdrop kind="home" />
      <Header />
      <div className="card mt-10 space-y-3 p-6 text-center">
        <p className="text-5xl" aria-hidden="true">
          🧭
        </p>
        <h1 className="text-2xl font-bold">Bu sayfayı bulamadım</h1>
        <p>Şehir adı hatalı olabilir. Ana sayfadan şehrini arayabilirsin.</p>
        <Link href="/" className="btn-primary">
          Ana sayfaya dön
        </Link>
      </div>
    </main>
  );
}
