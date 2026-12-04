import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white/95 backdrop-blur rounded-3xl shadow-2xl p-8 text-center space-y-6">
        <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs font-bold px-3.5 py-1.5 rounded-full">
          🏡 Khusus Warga Perumahan
        </div>

        <div className="w-20 h-20 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-3xl mx-auto flex items-center justify-center text-4xl shadow-lg rotate-3">
          🐾
        </div>

        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            PetMiboshop
          </h1>
          <p className="text-sm text-gray-500 mt-2 leading-relaxed">
            Penuhi kebutuhan makanan, pasir, dan vitamin anabul kesayanganmu. Pesan praktis dari rumah, langsung kami antar!
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs text-gray-600 bg-gray-50 p-3 rounded-2xl">
          <div>⚡<br /><span className="font-semibold">Antar Cepat</span></div>
          <div>🛵<br /><span className="font-semibold">Ongkir 2rb</span></div>
          <div>💵<br /><span className="font-semibold">COD / E-Wallet</span></div>
        </div>

        <div className="space-y-3 pt-1">
          <Link
            href="/login"
            className="block w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl shadow-md transition active:scale-95"
          >
            Masuk Sekarang
          </Link>
          <Link
            href="/register"
            className="block w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold py-3.5 rounded-2xl transition active:scale-95"
          >
            Daftar Akun Warga Baru
          </Link>
        </div>
      </div>
    </div>
  )
}
