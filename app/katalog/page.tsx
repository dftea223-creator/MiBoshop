'use client'

import { BIAYA_ANTAR, buatDataStruk, bukaWaStruk } from '@/lib/checkout'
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
  const [cari, setCari] = useState('')
  const [kategoriAktif, setKategoriAktif] = useState('Semua')

  useEffect(() => { ambilData() }, [])

  const ambilData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return router.push('/login')
    const { data: p } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    setProfil(p)
    const { data: s } = await supabase.from('store_settings').select('is_open').eq('id', 1).single()
    if (s) setIsOpen(s.is_open)
    const { data: list } = await supabase.from('products').select('*').order('id', { ascending: false })
    if (list) setProducts(list)
    setLoading(false)
  }

  const ubahJumlah = (id: number, delta: number) => {
    setKeranjang((prev) => {
      const baru = (prev[id] || 0) + delta
      if (baru <= 0) { const copy = { ...prev }; delete copy[id]; return copy }
      return { ...prev, [id]: baru }
    })
  }

  const produkTampil = products.filter((p) => {
    const cocokNama = p.nama_produk.toLowerCase().includes(cari.toLowerCase())
    const cocokKat = kategoriAktif === 'Semua' || p.kategori === kategoriAktif
    return cocokNama && cocokKat
  })

  const itemDibeli = products.filter((p) => keranjang[p.id] > 0)
  const subtotalProduk = itemDibeli.reduce((t, item) => t + item.harga * (keranjang[item.id] || 0), 0)
  const totalAkhir = subtotalProduk > 0 ? subtotalProduk + BIAYA_ANTAR : 0

  const prosesStruk = async () => {
    for (const item of itemDibeli) {
      const qtyDipesan = keranjang[item.id] || 0
      const stokBaru = Math.max(0, item.stok - qtyDipesan)
      await supabase.from('products').update({ stok: stokBaru }).eq('id', item.id)
    }
    setStrukData(buatDataStruk(itemDibeli, keranjang, profil, metodeBayar))
    setShowCheckout(false)
    setKeranjang({})
    ambilData()
  }

  const handleLogout = async () => { await supabase.auth.signOut(); router.push('/login') }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-emerald-700 font-semibold">Memuat PetMiboshop... 🐾</div>
  return (
    <div className="min-h-screen bg-slate-50 pb-28">
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-4 shadow-md sticky top-0 z-10 rounded-b-3xl">
        <div className="max-w-md mx-auto flex justify-between items-center">
          <div>
            <h1 className="font-extrabold text-lg tracking-tight">PetMiboshop 🐾</h1>
            <p className="text-xs text-emerald-100">Halo, {profil?.nama} • {profil?.blok_rumah}</p>
          </div>
          <button onClick={handleLogout} className="text-xs bg-white/20 hover:bg-white/30 text-white font-semibold px-3 py-1.5 rounded-xl">Keluar</button>
        </div>
        <div className="max-w-md mx-auto mt-3">
          <input
            type="text"
            placeholder="🔍 Cari makanan, pasir, vitamin..."
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl bg-white text-gray-800 text-sm placeholder-gray-400 shadow-inner focus:outline-none"
          />
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 space-y-4">
        {isOpen ? (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-2xl text-xs font-semibold text-center shadow-sm">
            🟢 Toko <b>BUKA</b> • Antar cepat ke rumah (Ongkir Rp {BIAYA_ANTAR.toLocaleString('id-ID')})
          </div>
        ) : (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-2xl text-xs font-semibold text-center">
            🔴 Maaf, Toko Sedang <b>TUTUP</b> sementara.
          </div>
        )}

        <div className="flex gap-2 overflow-x-auto pb-1">
          {['Semua', 'Makanan Kucing', 'Makanan Anjing', 'Pasir & Kebersihan', 'Vitamin & Obat'].map((kat) => (
            <button
              key={kat}
              onClick={() => setKategoriAktif(kat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
                kategoriAktif === kat ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200'
              }`}
            >
              {kat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          {produkTampil.map((item) => {
            const qty = keranjang[item.id] || 0
            return (
              <div key={item.id} className="bg-white p-3 rounded-3xl shadow-sm border border-gray-100 flex flex-col justify-between">
                <div>
                  {item.foto_url ? (
                    <img src={item.foto_url} alt={item.nama_produk} className="w-full h-28 object-cover rounded-2xl mb-2" />
                  ) : (
                    <div className="w-full h-28 bg-emerald-50 rounded-2xl mb-2 flex items-center justify-center text-3xl">🐾</div>
                  )}
                  <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">{item.kategori}</span>
                  <h3 className="font-bold text-gray-800 text-sm mt-1.5 line-clamp-2">{item.nama_produk}</h3>
                  <p className="text-emerald-600 font-extrabold text-sm mt-1">Rp {item.harga.toLocaleString('id-ID')}</p>
                  <p className="text-[11px] text-gray-400">Stok: {item.stok}</p>
                </div>
                <div className="mt-3">
                  {!isOpen || item.stok <= 0 ? (
                    <button disabled className="w-full py-2 bg-gray-100 text-gray-400 text-xs font-bold rounded-xl">{item.stok <= 0 ? 'Habis' : 'Tutup'}</button>
                  ) : qty === 0 ? (
                    <button onClick={() => ubahJumlah(item.id, 1)} className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm">+ Tambah</button>
                  ) : (
                    <div className="flex items-center justify-between bg-emerald-50 rounded-xl p-1">
                      <button onClick={() => ubahJumlah(item.id, -1)} className="w-7 h-7 bg-white rounded-lg font-bold text-emerald-700 shadow-sm">-</button>
                      <span className="font-bold text-sm text-gray-800">{qty}</span>
                      <button onClick={() => ubahJumlah(item.id, 1)} disabled={qty >= item.stok} className="w-7 h-7 bg-emerald-600 text-white rounded-lg font-bold">+</button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
      {isOpen && subtotalProduk > 0 && (
        <div className="fixed bottom-3 left-3 right-3 max-w-md mx-auto bg-gray-900 text-white p-4 rounded-3xl shadow-2xl z-20 flex justify-between items-center">
          <div>
            <p className="text-[11px] text-gray-400">Total (+ Ongkir Rp {BIAYA_ANTAR.toLocaleString('id-ID')})</p>
            <p className="text-lg font-extrabold">Rp {totalAkhir.toLocaleString('id-ID')}</p>
          </div>
          <button onClick={() => setShowCheckout(true)} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-5 py-3 rounded-2xl text-sm shadow">Bayar →</button>
        </div>
      )}

      {showCheckout && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-30 p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h2 className="font-bold text-lg text-gray-800">Metode Pembayaran</h2>
              <button onClick={() => setShowCheckout(false)} className="text-gray-400 font-bold text-lg">✕</button>
            </div>
            <div className="space-y-2">
              {[
                { label: 'COD (Bayar di Rumah)', desc: 'Bayar tunai saat barang diantar' },
                { label: 'E-Wallet (DANA / GoPay / OVO / ShopeePay)', desc: 'Transfer ke 0822-2143-1938 a.n. PetMiboshop' },
              ].map((opsi) => (
                <label key={opsi.label} onClick={() => setMetodeBayar(opsi.label)} className={`block p-3.5 rounded-2xl border-2 cursor-pointer ${metodeBayar === opsi.label ? 'border-emerald-600 bg-emerald-50' : 'border-gray-200'}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-gray-800">{opsi.label}</span>
                    <input type="radio" checked={metodeBayar === opsi.label} onChange={() => setMetodeBayar(opsi.label)} className="accent-emerald-600" />
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{opsi.desc}</p>
                </label>
              ))}
            </div>
            <div className="bg-gray-50 p-3.5 rounded-2xl space-y-1 text-sm">
              <div className="flex justify-between text-gray-600"><span>Subtotal Barang:</span><span>Rp {subtotalProduk.toLocaleString('id-ID')}</span></div>
              <div className="flex justify-between text-gray-600"><span>Biaya Pengantaran:</span><span>Rp {BIAYA_ANTAR.toLocaleString('id-ID')}</span></div>
              <div className="flex justify-between border-t pt-1 font-extrabold text-base text-emerald-700"><span>Total Tagihan:</span><span>Rp {totalAkhir.toLocaleString('id-ID')}</span></div>
            </div>
            <button onClick={prosesStruk} className="w-full bg-emerald-600 text-white font-bold py-3.5 rounded-2xl shadow">Buat Pesanan & Struk 🧾</button>
          </div>
        </div>
      )}

      {strukData && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-40 p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-3">
            <div className="text-center border-b border-dashed pb-3">
              <h2 className="font-extrabold text-lg text-gray-900">🐾 STRUK PETMIBOSHOP</h2>
              <p className="text-xs font-bold text-emerald-700">No. Order: {strukData.kodeOrder}</p>
              <p className="text-[11px] text-gray-400">{strukData.tanggal}</p>
            </div>
            <div className="text-xs text-gray-600 space-y-1 border-b border-dashed pb-2">
              <div className="flex justify-between"><span>Pemesan:</span><span className="font-semibold text-gray-800">{strukData.pemesan} ({strukData.blok})</span></div>
              <div className="flex justify-between"><span>Metode:</span><span className="font-semibold text-emerald-700">{strukData.metodeBayar}</span></div>
            </div>
            <div className="space-y-1.5 border-b border-dashed pb-2 max-h-36 overflow-y-auto text-xs">
              {strukData.items.map((i: any, idx: number) => (
                <div key={idx} className="flex justify-between">
                  <span>{i.nama} ({i.qty}x)</span>
                  <span className="font-bold">Rp {i.subtotal.toLocaleString('id-ID')}</span>
                </div>
              ))}
            </div>
            <div className="text-xs space-y-1 border-b border-dashed pb-2">
              <div className="flex justify-between text-gray-600"><span>Subtotal Barang</span><span>Rp {strukData.subtotalProduk.toLocaleString('id-ID')}</span></div>
              <div className="flex justify-between text-gray-600"><span>Biaya Pengantaran</span><span>Rp {strukData.biayaAntar.toLocaleString('id-ID')}</span></div>
            </div>
            <div className="flex justify-between items-center font-extrabold text-base text-gray-900">
              <span>TOTAL BAYAR</span><span>Rp {strukData.total.toLocaleString('id-ID')}</span>
            </div>
            <button onClick={() => bukaWaStruk(strukData)} className="w-full bg-emerald-600 text-white font-bold py-3 rounded-2xl text-sm shadow">Kirim Struk ke WA Admin 📲</button>
            <button onClick={() => setStrukData(null)} className="w-full bg-gray-100 text-gray-700 font-semibold py-2 rounded-2xl text-xs">Tutup</button>
          </div>
        </div>
      )}
    </div>
  )
}
