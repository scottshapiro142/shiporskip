import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="text-center py-20">
      <h1 className="text-3xl font-bold">Ship or Skip</h1>
      <p className="mt-4 text-gray-500">Landing page coming soon.</p>
      <Link href="/sign-up" className="mt-6 inline-block bg-[#6c5ce7] text-white px-6 py-3 rounded-lg font-medium">
        Create Account
      </Link>
    </div>
  );
}
