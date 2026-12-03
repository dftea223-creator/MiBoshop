import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-md p-8 text-center space-y-6">
        <div className="text-5xl">🐾</div>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            PetMiboshop
          </h1>
          <p className="text-sm text-gray-500 mt-2">
            Kebutuhan makanan, pasir, & vitamin anabul langsung diantar ke rumah warga.
          </p>
        </div>

        <div className="space-y-3 pt-2">
          <Link
            href="/login"
            className="block w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl transition"
          >
            Masuk (Pelanggan / Admin)
          </Link>
          <Link
            href="/register"
            className="block w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold py-3.5 rounded-xl transition"
          >
            Daftar Akun Warga Baru
          </Link>
        </div>
      </div>
    </div>
  )
}
