import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Comments from './Comments';
import RealMap from './RealMap';

const useRealTimeUpdates = (url, interval = 10000) => {
  const [data, setData] = useState([]);
  const [lastUpdate, setLastUpdate] = useState(null);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(url);
        setData(res.data);
        setLastUpdate(new Date());
      } catch (err) {
        console.error('Failed to fetch data:', err);
      }
    };
    fetchData();
    const timer = setInterval(fetchData, interval);
    return () => clearInterval(timer);
  }, [url, interval]);
  
  return { data, lastUpdate };
};

export default function MapDashboard() {
  const { data: allReports, lastUpdate } = useRealTimeUpdates('http://localhost:5000/reports');
  const [selectedReport, setSelectedReport] = useState(null);
  const reports = allReports.filter(r => r.location);

  return (
    <div className="card">
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h2>Interactive Map Dashboard</h2>
        {lastUpdate && <div className="small">Last updated: {lastUpdate.toLocaleTimeString()}</div>}
      </div>
      <div style={{display:'grid', gridTemplateColumns:'1fr 300px', gap:16}} className="grid">
        <RealMap 
          reports={reports} 
          onReportSelect={setSelectedReport}
        />
        <div>
          <h3>Report Details</h3>
          {selectedReport ? (
            <div>
              <div className="card">
                <h4>{selectedReport.title}</h4>
                <p className="small">{selectedReport.description}</p>
                <div className="small">Priority: {selectedReport.priority}</div>
                <div className="small">Location: {selectedReport.location.lat}, {selectedReport.location.lng}</div>
              </div>
              <div className="card" style={{marginTop: 12}}>
                <Comments reportId={selectedReport._id} />
              </div>
            </div>
          ) : (
            <p className="small">Click a marker to view details</p>
          )}
        </div>
      </div>
    </div>
  );
}