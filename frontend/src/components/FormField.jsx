export default function FormField({ label, id, error, ...inputProps }) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={Boolean(error)} {...inputProps} />
      {error && <p className="field-error">{error}</p>}
    </div>
  )
}
