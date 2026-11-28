const Loader = ({ text = 'Loading...' }) => (
  <div className="loading-spinner">
    <div className="spinner" />
    <p className="loading-text">{text}</p>
  </div>
);

export default Loader;
