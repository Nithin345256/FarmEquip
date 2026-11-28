import DemandPanel from '../../components/DemandPanel';

const OwnerDemand = () => (
  <div className="dashboard-container">
    <div className="page-header">
      <div>
        <h1>Demand & scheduling</h1>
        <p>Seasonal demand, location hotspots, and High / Medium / Low classification for planning.</p>
      </div>
    </div>
    <DemandPanel />
  </div>
);

export default OwnerDemand;
