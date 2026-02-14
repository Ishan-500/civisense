export default function Loader(){
  return (
    <div className="loadingOverlay">
      <div className="loaderCard">
        <div className="scanArea">
          <div className="scanTitle">CiviSense · Initializing AI prioritization</div>
          <div className="small" style={{marginBottom:10}}>Privacy-first • IPFS-backed media • Scanning reports</div>
          <div className="scanBar" style={{marginBottom:10}}>
            <div className="scanFill" />
          </div>
          <div className="small">Preparing models and secure storage...</div>
        </div>
        <div className="scanMatrix">
          <div className="scanPulse" style={{animationDelay:'0s'}} />
          <div className="scanPulse" style={{animationDelay:'0.4s', background:'var(--accent2)'}} />
          <div className="scanPulse" style={{animationDelay:'0.8s', background:'var(--accent3)'}} />
        </div>
      </div>
    </div>
  );
}
