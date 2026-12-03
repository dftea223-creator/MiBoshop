'use client'

import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function KatalogPage() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(true)
  const [products, setProducts] = useState<any[]>([])
  const [profil, setProfil] = useState<any>(null)
  const [keranjang, setKeranjang] = useState<{ [id: number]: number }>({})
  const [loading, setLoading] = useState(true)

  // GANTI DENGAN NOMOR WA KAMU (awali dengan 62, tanpa tanda + atau 0)
  const nomorWaAdmin = '6282221431938'

  useEffect(() => {
    ambilData()
  }, [])

  const ambilData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return router.push('/login')

    const { data: dataProfil } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    setProfil(dataProfil)

    const { data: setting } = await supabase
      .from('store_settings')
      .select('is_open')
      .eq('id', 1)
      .single()
    if (setting) setIsOpen(setting.is_open)

    const { data: listProduk } = await supabase
      .from('products')
      .select('*')
      .order('id', { ascending: false })
    if (listProduk) setProducts(listProduk)

    setLoading(false)
  }

  const ubahJumlah = (id: number, delta: number) => {
    setKeranjang((prev) => {
      const jumlahBaru = (prev[id] || 0) + delta
      if (jumlahBaru <= 0) {
        const salinan = { ...prev }
        delete salinan[id]
        return salinan
      }
      return { ...prev, [id]: jumlahBaru }
    })
  }

  const totalHarga = products.reduce((total, item) => {
    return total + item.harga * (keranjang[item.id] || 0)
  }, 0)

  const kirimPesananWA = () => {
    const daftarBeli = products
      .filter((p) => keranjang[p.id] > 0)
      .map(
        (p) =>
          `- ${p.nama_produk} (${keranjang[p.id]}x) = Rp ${(
            p.harga * keranjang[p.id]
          ).toLocaleString('id-ID')}`
      )
      .join('%0A')

    const pesan = `Halo Admin Miboshop! Saya mau pesan:%0A%0A${daftarBeli}%0A%0A*Total: Rp ${totalHarga.toLocaleString(
      'id-ID'
    )}*%0A%0APemesan: ${profil?.nama}%0AAlamat: ${profil?.blok_rumah}%0AKontak: ${
      profil?.kontak
    }`

    window.open(`https://wa.me{nomorWaAdmin}?text=${pesan}`, '_blank')
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return <div className="p-6 text-center">Memuat katalog petshop...</div>

  return (
    <div className="min-h-screen bg-gray-100 pb-28">
      {/* Header */}
      <div className="bg-white p-4 shadow-sm sticky top-0 z-10">
        <div className="max-w-md mx-auto flex justify-between items-center">
          <div>
            <h1 className="font-bold text-lg text-gray-800">Miboshop Perumahan 🐾</h1>
            <p className="text-xs text-gray-500">
              Halo, {profil?.nama} ({profil?.blok_rumah})
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="text-xs text-red-600 font-semibold border border-red-200 px-3 py-1.5 rounded-lg"
          >
            Keluar
          </button>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 space-y-4">
        {/* Banner Status Toko */}
        {isOpen ? (
          <div className="bg-emerald-100 border border-emerald-300 text-emerald-800 p-3 rounded-xl text-sm font-medium text-center">
            🟢 Toko Sedang <b>BUKA</b> — Siap antar ke rumah warga!
          </div>
        ) : (
          <div className="bg-red-100 border border-red-300 text-red-800 p-4 rounded-xl text-sm font-medium text-center">
            🔴 Maaf, Toko Sedang <b>TUTUP</b>. Pemesanan sementara dinonaktifkan.
          </div>
        )}

        {/* Grid Produk */}
        <div className="grid grid-cols-2 gap-3">
          {products.map((item) => {
            const qty = keranjang[item.id] || 0
            return (
              <div
                key={item.id}
                className="bg-white p-3.5 rounded-2xl shadow-sm flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                    {item.kategori}
                  </span>
                  <h3 className="font-bold text-gray-800 text-sm mt-1.5 line-clamp-2">
                    {item.nama_produk}
                  </h3>
                  <p className="text-emerald-600 font-bold text-sm mt-1">
                    Rp {item.harga.toLocaleString('id-ID')}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">Stok: {item.stok}</p>
                </div>

                <div className="mt-3">
                  {!isOpen || item.stok <= 0 ? (
                    <button
                      disabled
                      className="w-full py-2 bg-gray-200 text-gray-400 text-xs font-semibold rounded-xl cursor-not-allowed"
                    >
                      {item.stok <= 0 ? 'Stok Habis' : 'Toko Tutup'}
                    </button>
                  ) : qty === 0 ? (
                    <button
                      onClick={() => ubahJumlah(item.id, 1)}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl"
                    >
                      + Tambah
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-emerald-50 rounded-xl p-1">
                      <button
                        onClick={() => ubahJumlah(item.id, -1)}
                        className="w-7 h-7 bg-white rounded-lg font-bold text-emerald-700 shadow-sm"
                      >
                        -
                      </button>
                      <span className="font-bold text-sm text-gray-800">{qty}</span>
                      <button
                        onClick={() => ubahJumlah(item.id, 1)}
                        disabled={qty >= item.stok}
                        className="w-7 h-7 bg-emerald-600 text-white rounded-lg font-bold disabled:opacity-50"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Tombol Checkout Melayang di Bawah Layar HP */}
      {isOpen && totalHarga > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 shadow-lg">
          <div className="max-w-md mx-auto flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-500">Total Belanja</p>
              <p className="text-lg font-extrabold text-gray-900">
                Rp {totalHarga.toLocaleString('id-ID')}
              </p>
            </div>
            <button
              onClick={kirimPesananWA}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-3 rounded-xl text-sm shadow"
            >
              Pesan via WA 📲
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
