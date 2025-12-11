export default function Button({ children, className = "", ...props }) {
  return (
    <button
      className={`btn btn-primary btn-sm ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
