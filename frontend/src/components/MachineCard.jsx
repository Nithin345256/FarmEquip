import { formatMoney } from '../utils/constants';

const MachineCard = ({
  machine,
  highlight,
  onBook,
  onSelect,
  actions,
}) => {
  const typeName = machine.type?.name || 'Equipment';
  const icon = machine.type?.icon || '🚜';
  const scorePct = machine.totalScore != null ? Math.round(machine.totalScore * 100) : null;

  return (
    <article className={`machine-card ${highlight ? 'machine-card-best' : ''}`}>
      <div className="machine-card-image">
        {machine.image_url ? (
          <img src={machine.image_url} alt={machine.name} />
        ) : (
          <span>{icon}</span>
        )}
        {highlight && <span className="recommendation-badge machine-best-tag">Best match</span>}
        <span className={`machine-card-badge ${machine.availability && !machine.isBooked ? 'available' : 'unavailable'}`}>
          {machine.isBooked ? 'Date conflict' : machine.availability ? 'Available' : 'Unavailable'}
        </span>
      </div>
      <div className="machine-card-body">
        <h3 className="machine-card-title">{machine.name}</h3>
        <span className="machine-card-category">{typeName}</span>
        {machine.avg_rating > 0 && (
          <div className="machine-card-rating">
            ★ {machine.avg_rating} <span style={{ color: 'var(--text-muted)' }}>({machine.total_ratings})</span>
          </div>
        )}
        <div className="machine-card-meta">
          <span>📍 {machine.location}</span>
          {machine.distance != null && <span>📏 {machine.distance} km away</span>}
          {machine.owner_id?.name && <span>👤 {machine.owner_id.name}</span>}
          {machine.horsepower && <span>⚙️ {machine.horsepower} HP · {machine.fuel_type || '—'}</span>}
        </div>
        {machine.suitable_tasks?.length > 0 && (
          <div className="tag-chips" style={{ marginBottom: '0.75rem' }}>
            {machine.suitable_tasks.slice(0, 4).map((task) => (
              <span key={task} className="tag-chip">{task}</span>
            ))}
          </div>
        )}
        {scorePct != null && (
          <>
            <div className="score-item">
              <span className="score-item-label">Match score</span>
              <span className="score-item-value">{scorePct}%</span>
            </div>
            <div className="score-bar">
              <div className="score-bar-fill" style={{ width: `${scorePct}%` }} />
            </div>
          </>
        )}
        <p className="machine-card-price" style={{ marginTop: '0.75rem' }}>
          {formatMoney(machine.price)} <small>/ day</small>
        </p>
      </div>
      <div className="machine-card-footer">
        {onSelect && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => onSelect(machine)}>
            Details
          </button>
        )}
        {onBook && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onBook(machine)}>
            Book
          </button>
        )}
        {actions}
      </div>
    </article>
  );
};

export default MachineCard;
