
function FormInput({ id, label, error, as = "input", children, ...props }) {
  const Tag = as;
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <Tag id={id} className={error ? "input-error" : ""} aria-invalid={Boolean(error)} {...props}>
        {children}
      </Tag>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default FormInput;
