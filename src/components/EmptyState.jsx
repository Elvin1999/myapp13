function EmptyState({ icon, title, message, children }) {
  return (
    <div className="empty-state">
      <span className="empty-state-icon">{icon}</span>
      <h2>{title}</h2>
      <p>{message}</p>

      {children}
    </div>
  );
}

export default EmptyState;
