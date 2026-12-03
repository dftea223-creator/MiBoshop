'use client'

import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function LoginPage() {
  const router = useRouter()
  const [kontak, setKontak] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const formatEmailAuth = (input: string) => {
    const clean = input.trim()
    return clean.includes('@') ? clean : `${clean.replace(/[^0-9]/g, '')}@petshop.local`
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')

    const authEmail = formatEmailAuth(kontak)

    // 1. Proses Login
    const { data, error } = await supabase.auth.signInWithPassword({
      email: authEmail,
      password: password,
    })

    if (error) {
      setErrorMsg('Nomor WA/Email atau password salah.')
      setLoading(false)
      return
    }

    // 2. Cek apakah akun ini Admin atau Pelanggan
    if (data.user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .single()

      if (profile?.role === 'admin') {
        router.push('/admin')
      } else {
        router.push('/katalog')
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-md p-6">
        <h1 className="text-2xl font-bold text-gray-800 text-center mb-1">
          Masuk ke Petshop 🐾
        </h1>
        <p className="text-sm text-gray-500 text-center mb-6">
          Login untuk Pelanggan & Admin Toko
        </p>

        {errorMsg && (
          <div className="bg-red-100 text-red-700 p-3 rounded-lg text-sm mb-4">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              type="password"
              required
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
            {loading ? 'Memeriksa...' : 'Masuk'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 mt-5">
          Warga baru?{' '}
          <Link href="/register" className="text-emerald-600 font-semibold hover:underline">
            Daftar akun di sini
          </Link>
        </p>
      </div>
    </div>
  )
}
