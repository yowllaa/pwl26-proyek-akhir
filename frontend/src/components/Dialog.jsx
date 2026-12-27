import { useEffect, useRef } from 'react'

// Panel yang muncul di atas halaman, memakai elemen <dialog> bawaan browser.
function Dialog({ judul, tutup, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog ref={ref} className="panel dialog" onCancel={(e) => { e.preventDefault(); tutup() }}>
      <header className="dialog-judul">
        <h2>{judul}</h2>
        <button className="tombol-tutup" onClick={tutup} aria-label="Tutup">×</button>
      </header>
      <div className="panel-isi">{children}</div>
    </dialog>
  )
}

export default Dialog
