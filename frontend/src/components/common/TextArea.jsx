export default function TextArea({ label, rows = 4, ...props }) {
  return (
    <div className="mb-2">
      {label && (
        <label className="form-label small mb-1">
          {label}
        </label>
      )}
      <textarea
        rows={rows}
        className="form-control form-control-sm"
        {...props}
      />
    </div>
  );
}
