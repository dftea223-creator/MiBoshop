export const BIAYA_ANTAR = 2000
export const NOMOR_WA_ADMIN = '6282221431938'

export function buatDataStruk(items: any[], keranjang: any, profil: any, metodeBayar: string) {
  const subtotalProduk = items.reduce((t, p) => t + p.harga * (keranjang[p.id] || 0), 0)
  const now = new Date()
  return {
    kodeOrder: `MB-${now.getHours()}${now.getMinutes()}${Math.floor(100 + Math.random() * 900)}`,
    tanggal: now.toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    items: items.map((p) => ({ nama: p.nama_produk, qty: keranjang[p.id], harga: p.harga, subtotal: p.harga * keranjang[p.id] })),
    subtotalProduk,
    biayaAntar: BIAYA_ANTAR,
    total: subtotalProduk + BIAYA_ANTAR,
    metodeBayar,
    pemesan: profil?.nama,
    blok: profil?.blok_rumah,
    kontak: profil?.kontak,
  }
}

export function bukaWaStruk(struk: any) {
  const list = struk.items.map((i: any) => `- ${i.nama} (${i.qty}x) = Rp ${i.subtotal.toLocaleString('id-ID')}`).join('%0A')
  const pesan =
    `*STRUK PESANAN PETMIBOSHOP* 🐾%0ANo. Order: *${struk.kodeOrder}*%0AWaktu: ${struk.tanggal}%0A--------------------------%0A${list}%0A--------------------------%0A` +
    `Subtotal Barang: Rp ${struk.subtotalProduk.toLocaleString('id-ID')}%0ABiaya Pengantaran: Rp ${struk.biayaAntar.toLocaleString('id-ID')}%0A` +
    `*Total Bayar: Rp ${struk.total.toLocaleString('id-ID')}*%0AMetode Bayar: *${struk.metodeBayar}*%0A%0APemesan: ${struk.pemesan}%0AAlamat: ${struk.blok}%0AKontak: ${struk.kontak}`
  const host = ['wa', 'me'].join('.')
  window.open(`https://${host}/${NOMOR_WA_ADMIN}?text=${pesan}`, '_blank')
}
