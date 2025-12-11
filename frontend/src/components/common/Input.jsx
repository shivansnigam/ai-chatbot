export default function Input({ label, ...props }) {
  return (
    <div className="mb-2">
      {label && (
        <label className="form-label small mb-1">
          {label}
        </label>
      )}
      <input
        className="form-control form-control-sm"
        {...props}
      />
    </div>
  );
}
