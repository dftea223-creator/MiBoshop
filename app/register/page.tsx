'use client'

import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function RegisterPage() {
  const router = useRouter()
  const [nama, setNama] = useState('')
  const [blokRumah, setBlokRumah] = useState('')
  const [kontak, setKontak] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // Ubah nomor WA menjadi format email internal jika user tidak memakai '@'
  const formatEmailAuth = (input: string) => {
    const clean = input.trim()
    return clean.includes('@') ? clean : `${clean.replace(/[^0-9]/g, '')}@petshop.local`
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')

    const authEmail = formatEmailAuth(kontak)

    // 1. Daftarkan akun ke Supabase Auth
    const { data, error } = await supabase.auth.signUp({
      email: authEmail,
      password: password,
    })

    if (error) {
      setErrorMsg(error.message)
      setLoading(false)
      return
    }

    // 2. Simpan detail warga ke tabel profiles
    if (data.user) {
      const { error: profileError } = await supabase.from('profiles').insert([
        {
          id: data.user.id,
          nama: nama,
          blok_rumah: blokRumah,
          kontak: kontak,
          role: 'customer',
        },
      ])

      if (profileError) {
        setErrorMsg('Gagal menyimpan profil: ' + profileError.message)
        setLoading(false)
        return
      }
    }

    alert('Pendaftaran berhasil! Selamat berbelanja.')
    router.push('/katalog')
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-md p-6">
        <h1 className="text-2xl font-bold text-gray-800 text-center mb-1">
          Daftar Warga Petshop 🐾
        </h1>
        <p className="text-sm text-gray-500 text-center mb-6">
          Isi data diri untuk pesan kebutuhan anabul di perumahan
        </p>

        {errorMsg && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg text-sm mb-4">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Lengkap</label>
            <input
              type="text"
              required
              placeholder="Contoh: Budi Santoso"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Blok & Nomor Rumah</label>
            <input
              type="text"
              required
              placeholder="Contoh: Blok C4 No. 12"
              value={blokRumah}
              onChange={(e) => setBlokRumah(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nomor WA atau Email</label>
            <input
              type="text"
              required
              placeholder="08123456789 atau email@gmail.com"
              value={kontak}
              onChange={(e) => setKontak(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password (min. 6 karakter)</label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition"
          >
            {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-5">
          Sudah punya akun?{' '}
          <Link href="/login" className="text-emerald-600 font-semibold hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  )
}
