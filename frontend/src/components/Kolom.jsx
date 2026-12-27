import { cloneElement, useId } from 'react'

// Satu kolom form: label, isian, dan pesan error di bawahnya.
function Kolom({ label, error, bantuan, children }) {
  const id = useId()
  return (
    <div className="kolom">
      <label htmlFor={id}>{label}</label>
      {cloneElement(children, { id, 'aria-invalid': Boolean(error), 'aria-describedby': `${id}-info` })}
      <p id={`${id}-info`} className={error ? 'kolom-error' : 'kolom-bantuan'}>{error || bantuan}</p>
    </div>
  )
}

export default Kolom
