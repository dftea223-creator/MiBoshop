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

  const [showCheckout, setShowCheckout] = useState(false)
  const [metodeBayar, setMetodeBayar] = useState('COD (Bayar di Rumah)')
  const [strukData, setStrukData] = useState<any>(null)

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

  const itemDibeli = products.filter((p) => keranjang[p.id] > 0)
  const totalHarga = itemDibeli.reduce((total, item) => total + item.harga * (keranjang[item.id] || 0), 0)

  const buatStrukPesanan = () => {
    const now = new Date()
    const kodeOrder = `MB-${now.getHours()}${now.getMinutes()}${Math.floor(100 + Math.random() * 900)}`
    const tanggal = now.toLocaleString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    })

    setStrukData({
      kodeOrder,
      tanggal,
      items: itemDibeli.map((p) => ({
        nama: p.nama_produk,
        qty: keranjang[p.id],
        harga: p.harga,
        subtotal: p.harga * keranjang[p.id],
      })),
      total: totalHarga,
      metodeBayar,
      pemesan: profil?.nama,
      blok: profil?.blok_rumah,
      kontak: profil?.kontak,
    })

    setShowCheckout(false)
    setKeranjang({})
  }

  const kirimStrukKeWA = () => {
    if (!strukData) return
    const daftarBeli = strukData.items
      .map((i: any) => `- ${i.nama} (${i.qty}x) = Rp ${i.subtotal.toLocaleString('id-ID')}`)
      .join('%0A')

    const pesan =
      `*STRUK PESANAN PETMIBOSHOP* 🐾%0A` +
      `No. Order: *${strukData.kodeOrder}*%0A` +
      `Waktu: ${strukData.tanggal}%0A` +
      `--------------------------%0A` +
      `${daftarBeli}%0A` +
      `--------------------------%0A` +
      `*Total Bayar: Rp ${strukData.total.toLocaleString('id-ID')}*%0A` +
      `Metode Bayar: *${strukData.metodeBayar}*%0A%0A` +
      `Pemesan: ${strukData.pemesan}%0A` +
      `Alamat: ${strukData.blok}%0A` +
      `Kontak: ${strukData.kontak}`

    const domainWa = ['wa', 'me'].join('.')
    window.open(`https://${domainWa}/${nomorWaAdmin}?text=${pesan}`, '_blank')
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return <div className="p-6 text-center">Memuat katalog petshop...</div>
  return (
    <div className="min-h-screen bg-gray-100 pb-28">
      <div className="bg-white p-4 shadow-sm sticky top-0 z-10">
        <div className="max-w-md mx-auto flex justify-between items-center">
          <div>
            <h1 className="font-bold text-lg text-gray-800">PetMiboshop 🐾</h1>
            <p className="text-xs text-gray-500">Halo, {profil?.nama} ({profil?.blok_rumah})</p>
          </div>
          <button onClick={handleLogout} className="text-xs text-red-600 font-semibold border border-red-200 px-3 py-1.5 rounded-lg">
            Keluar
          </button>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 space-y-4">
        {isOpen ? (
          <div className="bg-emerald-100 border border-emerald-300 text-emerald-800 p-3 rounded-xl text-sm font-medium text-center">
            🟢 Toko Sedang <b>BUKA</b> — Siap antar ke rumah warga!
          </div>
        ) : (
          <div className="bg-red-100 border border-red-300 text-red-800 p-4 rounded-xl text-sm font-medium text-center">
            🔴 Maaf, Toko Sedang <b>TUTUP</b>. Pemesanan sementara dinonaktifkan.
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          {products.map((item) => {
            const qty = keranjang[item.id] || 0
            return (
              <div key={item.id} className="bg-white p-3.5 rounded-2xl shadow-sm flex flex-col justify-between">
                <div>
                  <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{item.kategori}</span>
                  <h3 className="font-bold text-gray-800 text-sm mt-1.5 line-clamp-2">{item.nama_produk}</h3>
                  <p className="text-emerald-600 font-bold text-sm mt-1">Rp {item.harga.toLocaleString('id-ID')}</p>
                  <p className="text-xs text-gray-400 mt-0.5">Stok: {item.stok}</p>
                </div>

                <div className="mt-3">
                  {!isOpen || item.stok <= 0 ? (
                    <button disabled className="w-full py-2 bg-gray-200 text-gray-400 text-xs font-semibold rounded-xl cursor-not-allowed">
                      {item.stok <= 0 ? 'Stok Habis' : 'Toko Tutup'}
                    </button>
                  ) : qty === 0 ? (
                    <button onClick={() => ubahJumlah(item.id, 1)} className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl">
                      + Tambah
                    </button>
                  ) : (
                    <div className="flex items-center justify-between bg-emerald-50 rounded-xl p-1">
                      <button onClick={() => ubahJumlah(item.id, -1)} className="w-7 h-7 bg-white rounded-lg font-bold text-emerald-700 shadow-sm">-</button>
                      <span className="font-bold text-sm text-gray-800">{qty}</span>
                      <button onClick={() => ubahJumlah(item.id, 1)} disabled={qty >= item.stok} className="w-7 h-7 bg-emerald-600 text-white rounded-lg font-bold disabled:opacity-50">+</button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {isOpen && totalHarga > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 shadow-lg z-20">
          <div className="max-w-md mx-auto flex justify-between items-center">
            <div>
              <p className="text-xs text-gray-500">Total Belanja</p>
              <p className="text-lg font-extrabold text-gray-900">Rp {totalHarga.toLocaleString('id-ID')}</p>
            </div>
            <button onClick={() => setShowCheckout(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 py-3 rounded-xl text-sm shadow">
              Pilih Pembayaran →
            </button>
          </div>
        </div>
      )}

      {showCheckout && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-30 p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h2 className="font-bold text-lg text-gray-800">Metode Pembayaran</h2>
              <button onClick={() => setShowCheckout(false)} className="text-gray-400 hover:text-gray-600 font-bold text-lg">✕</button>
            </div>

            <div className="space-y-2.5">
              {[
                { label: 'COD (Bayar di Rumah)', desc: 'Bayar tunai saat barang diantar ke blok rumah' },
                { label: 'QRIS / E-Wallet (DANA)', desc: 'Transfer ke 0822-2143-1938 a.n. PetMiboshop' },
              ].map((opsi) => (
                <label
                  key={opsi.label}
                  onClick={() => setMetodeBayar(opsi.label)}
                  className={`block p-3.5 rounded-2xl border-2 cursor-pointer transition ${
                    metodeBayar === opsi.label ? 'border-emerald-600 bg-emerald-50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-gray-800">{opsi.label}</span>
                    <input type="radio" checked={metodeBayar === opsi.label} onChange={() => setMetodeBayar(opsi.label)} className="accent-emerald-600" />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{opsi.desc}</p>
                </label>
              ))}
            </div>

            <div className="bg-gray-50 p-3 rounded-xl flex justify-between items-center">
              <span className="text-sm text-gray-600">Total Tagihan:</span>
              <span className="font-extrabold text-lg text-emerald-700">Rp {totalHarga.toLocaleString('id-ID')}</span>
            </div>

            <button onClick={buatStrukPesanan} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-xl shadow">
              Buat Pesanan & Lihat Struk 🧾
            </button>
          </div>
        </div>
      )}

      {strukData && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-40 p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="text-center border-b border-dashed border-gray-300 pb-4">
              <div className="text-3xl mb-1">🐾</div>
              <h2 className="font-extrabold text-lg text-gray-900">STRUK PETMIBOSHOP</h2>
              <p className="text-xs text-gray-500">Perumahan • Pesan Antar Warga</p>
              <div className="mt-2 inline-block bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                No. Order: {strukData.kodeOrder}
              </div>
              <p className="text-[11px] text-gray-400 mt-1">{strukData.tanggal}</p>
            </div>

            <div className="text-xs text-gray-600 space-y-1 border-b border-dashed border-gray-300 pb-3">
              <div className="flex justify-between"><span>Pemesan:</span><span className="font-semibold text-gray-800">{strukData.pemesan}</span></div>
              <div className="flex justify-between"><span>Alamat:</span><span className="font-semibold text-gray-800">{strukData.blok}</span></div>
              <div className="flex justify-between"><span>Pembayaran:</span><span className="font-semibold text-emerald-700">{strukData.metodeBayar}</span></div>
            </div>

            <div className="space-y-2 border-b border-dashed border-gray-300 pb-3 max-h-40 overflow-y-auto">
              {strukData.items.map((item: any, idx: number) => (
                <div key={idx} className="flex justify-between text-xs">
                  <div>
                    <p className="font-semibold text-gray-800">{item.nama}</p>
                    <p className="text-gray-400">{item.qty} x Rp {item.harga.toLocaleString('id-ID')}</p>
                  </div>
                  <span className="font-bold text-gray-800">Rp {item.subtotal.toLocaleString('id-ID')}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-1">
              <span className="font-bold text-sm text-gray-700">TOTAL BAYAR</span>
              <span className="font-extrabold text-xl text-gray-900">Rp {strukData.total.toLocaleString('id-ID')}</span>
            </div>

            <div className="space-y-2 pt-2">
              <button onClick={kirimStrukKeWA} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm shadow">
                Kirim Struk ke WA Admin 📲
              </button>
              <button onClick={() => setStrukData(null)} className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl text-xs">
                Tutup Struk
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
