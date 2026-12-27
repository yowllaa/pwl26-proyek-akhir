// Kotak berbentuk map berkas: judulnya ada di tab, isinya di bawah.
// warna: "kuning", "biru", atau "hitam" untuk tab, dan "nota" untuk kertas nota berwarna kuning.
function Panel({ judul, warna = 'kuning', children }) {
  return (
    <section className={`panel ${warna}`}>
      <h2 className="panel-judul">{judul}</h2>
      <div className="panel-isi">{children}</div>
    </section>
  )
}

export default Panel
