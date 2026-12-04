'use client'

import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function AdminPage() {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(true)
  const [products, setProducts] = useState<any[]>([])
  const [namaProduk, setNamaProduk] = useState('')
  const [harga, setHarga] = useState('')
  const [stok, setStok] = useState('')
  const [kategori, setKategori] = useState('Makanan Kucing')
  const [fotoFile, setFotoFile] = useState<File | null>(null)
  const [editId, setEditId] = useState<number | null>(null)
  const [fotoLama, setFotoLama] = useState<string>('')
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => { cekAdminDanAmbilData() }, [])

  const cekAdminDanAmbilData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return router.push('/login')
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') return router.push('/katalog')
    const { data: setting } = await supabase.from('store_settings').select('is_open').eq('id', 1).single()
    if (setting) setIsOpen(setting.is_open)
    const { data: listProduk } = await supabase.from('products').select('*').order('id', { ascending: false })
    if (listProduk) setProducts(listProduk)
    setLoading(false)
  }

  const toggleStatusToko = async () => {
    const statusBaru = !isOpen
    setIsOpen(statusBaru)
    await supabase.from('store_settings').update({ is_open: statusBaru }).eq('id', 1)
  }

  const mulaiEdit = (item: any) => {
    setEditId(item.id)
    setNamaProduk(item.nama_produk)
    setHarga(String(item.harga))
    setStok(String(item.stok))
    setKategori(item.kategori)
    setFotoLama(item.foto_url || '')
    setFotoFile(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const batalEdit = () => {
    setEditId(null); setNamaProduk(''); setHarga(''); setStok('')
    setKategori('Makanan Kucing'); setFotoFile(null); setFotoLama('')
  }

  const simpanProduk = async (e: React.FormEvent) => {
    e.preventDefault()
    setUploading(true)
    let fotoUrl = editId ? fotoLama : ''

    if (fotoFile) {
      const ext = fotoFile.name.split('.').pop()
      const fileName = `${Date.now()}.${ext}`
      const { error: upErr } = await supabase.storage.from('produk').upload(fileName, fotoFile)
      if (!upErr) {
        const { data: urlData } = supabase.storage.from('produk').getPublicUrl(fileName)
        fotoUrl = urlData.publicUrl
      }
    }

    const payload = { nama_produk: namaProduk, harga: parseInt(harga), stok: parseInt(stok), kategori, foto_url: fotoUrl }
    if (editId) {
      await supabase.from('products').update(payload).eq('id', editId)
    } else {
      await supabase.from('products').insert([payload])
    }

    batalEdit()
    cekAdminDanAmbilData()
    setUploading(false)
  }

  const hapusProduk = async (id: number) => {
    if (confirm('Yakin hapus produk ini?')) {
      await supabase.from('products').delete().eq('id', id)
      cekAdminDanAmbilData()
    }
  }

  const handleLogout = async () => { await supabase.auth.signOut(); router.push('/login') }

  if (loading) return <div className="p-6 text-center">Memuat dashboard admin...</div>
  return (
    <div className="min-h-screen bg-gray-100 p-4 pb-20">
      <div className="max-w-md mx-auto space-y-6">
        <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm">
          <h1 className="text-lg font-bold text-gray-800">Admin Miboshop 🐾</h1>
          <button onClick={handleLogout} className="text-sm text-red-600 font-semibold hover:underline">Keluar</button>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm text-center">
          <p className="text-sm text-gray-500 mb-2">Status Toko Saat Ini:</p>
          <div className={`text-2xl font-extrabold mb-4 ${isOpen ? 'text-emerald-600' : 'text-red-600'}`}>
            {isOpen ? '🟢 TOKO BUKA' : '🔴 TOKO TUTUP'}
          </div>
          <button onClick={toggleStatusToko} className={`w-full py-3.5 rounded-xl font-bold text-white transition ${isOpen ? 'bg-red-600' : 'bg-emerald-600'}`}>
            {isOpen ? 'Tutup Toko Sekarang' : 'Buka Toko Sekarang'}
          </button>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-bold text-gray-800">{editId ? '✏️ Edit Barang' : 'Tambah Barang Baru'}</h2>
            {editId && <button onClick={batalEdit} className="text-xs text-gray-500 underline">Batal Edit</button>}
          </div>
          <form onSubmit={simpanProduk} className="space-y-3">
            <input type="text" required placeholder="Nama produk" value={namaProduk} onChange={(e) => setNamaProduk(e.target.value)} className="w-full p-3 border rounded-xl text-gray-900" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" required placeholder="Harga (Rp)" value={harga} onChange={(e) => setHarga(e.target.value)} className="w-full p-3 border rounded-xl text-gray-900" />
              <input type="number" required placeholder="Stok" value={stok} onChange={(e) => setStok(e.target.value)} className="w-full p-3 border rounded-xl text-gray-900" />
            </div>
            <select value={kategori} onChange={(e) => setKategori(e.target.value)} className="w-full p-3 border rounded-xl text-gray-900 bg-white">
              <option>Makanan Kucing</option>
              <option>Makanan Anjing</option>
              <option>Pasir & Kebersihan</option>
              <option>Vitamin & Obat</option>
            </select>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{editId ? 'Ganti Foto (Opsional)' : 'Foto Produk (Opsional)'}</label>
              <input type="file" accept="image/*" onChange={(e) => setFotoFile(e.target.files?.[0] || null)} className="w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-700 file:font-semibold" />
            </div>
            <button type="submit" disabled={uploading} className="w-full bg-gray-900 text-white font-semibold py-3 rounded-xl hover:bg-gray-800 disabled:opacity-50">
              {uploading ? 'Menyimpan...' : editId ? '💾 Simpan Perubahan' : '+ Simpan Produk'}
            </button>
          </form>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm">
          <h2 className="font-bold text-gray-800 mb-3">Daftar Stok Barang ({products.length})</h2>
          <div className="space-y-3">
            {products.map((item) => (
              <div key={item.id} className="flex justify-between items-center border-b pb-2.5 last:border-none gap-2">
                <div className="flex items-center gap-2.5">
                  {item.foto_url ? (
                    <img src={item.foto_url} alt={item.nama_produk} className="w-11 h-11 rounded-xl object-cover border" />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center text-base">🐾</div>
                  )}
                  <div>
                    <p className="font-semibold text-sm text-gray-800">{item.nama_produk}</p>
                    <p className="text-xs text-gray-500">Rp {item.harga.toLocaleString('id-ID')} • Stok: {item.stok}</p>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => mulaiEdit(item)} className="text-xs bg-amber-100 text-amber-700 px-2.5 py-1.5 rounded-lg font-medium">Edit</button>
                  <button onClick={() => hapusProduk(item.id)} className="text-xs bg-red-100 text-red-600 px-2.5 py-1.5 rounded-lg font-medium">Hapus</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
