const EmptyState = ({ icon = '🚜', title, text }) => (
  <div className="empty-state">
    <div className="empty-state-icon">{icon}</div>
    <h3>{title}</h3>
    <p>{text}</p>
  </div>
);

export default EmptyState;
