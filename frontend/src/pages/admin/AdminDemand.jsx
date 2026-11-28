import DemandPanel from '../../components/DemandPanel';

const AdminDemand = () => (
  <div className="dashboard-container">
    <div className="page-header">
      <div>
        <h1>Demand & utilization reports</h1>
        <p>Aggregated bookings by category, month, season and location with High / Medium / Low demand.</p>
      </div>
    </div>
    <DemandPanel />
  </div>
);

export default AdminDemand;
