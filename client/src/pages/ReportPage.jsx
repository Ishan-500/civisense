import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { localPredictPriority } from '../ai/LocalAi';
import CameraCapture from '../components/CameraCapture';
import { saveOfflineReport, isOnline } from '../utils/offline';
import { addNewReport, getGlobalStats } from '../utils/analytics';
import { updateAnalyticsOnReport } from '../utils/realTimeAnalytics';

export default function ReportPage(){
  const [title,setTitle] = useState('');
  const [desc,setDesc] = useState('');
  const [file,setFile] = useState(null);
  const [lat,setLat] = useState(null);
  const [lng,setLng] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [submitting,setSubmitting] = useState(false);

  useEffect(() => {
    // Auto-detect GPS on component mount
    if(navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        p => { setLat(p.coords.latitude); setLng(p.coords.longitude); },
        () => console.log('Location auto-detection failed')
      );
    }
  }, []);

  function getLocation(){
    if(navigator.geolocation) navigator.geolocation.getCurrentPosition(p=>{ setLat(p.coords.latitude); setLng(p.coords.longitude); }, ()=>alert('Location denied'));
  }

  const handleCameraCapture = (blob) => {
    setFile(blob);
    setShowCamera(false);
  };

  async function submit(e){
    e.preventDefault();
    setSubmitting(true);
    try{
      const reportData = { title, description: desc, lat, lng };
      
      if (!isOnline()) {
        // Save offline
        await saveOfflineReport(reportData);
        alert('Saved offline. Will sync when online.');
        setTitle(''); setDesc(''); setFile(null); setLat(null); setLng(null);
        return;
      }
      
      // Online submission
      const fd = new FormData();
      fd.append('title', title);
      fd.append('description', desc);
      if(lat) fd.append('lat', lat);
      if(lng) fd.append('lng', lng);
      if(file) fd.append('image', file);
      
      const res = await axios.post('http://localhost:5000/report', fd, { headers: {'Content-Type':'multipart/form-data'} });
      
      // Update global analytics
      const newStats = addNewReport();
      const realTimeStats = updateAnalyticsOnReport();
      const resolutionRate = realTimeStats.resolutionRate;
      
      alert(`Report submitted successfully!\n\nPriority: ${res.data.priority}\nTotal Reports: ${realTimeStats.totalReports}\nResolution Rate: ${resolutionRate}%`);
      setTitle(''); setDesc(''); setFile(null); setLat(null); setLng(null);
    }catch(err){
      console.error(err);
      alert('Submit failed');
    }finally{ setSubmitting(false); }
  }

  return (
    <div className="card" style={{maxWidth:800}}>
      <h2>Report an Issue</h2>
      <form onSubmit={submit}>
        <input className="input" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} required />
        <textarea className="input" rows={6} placeholder="Description" value={desc} onChange={e=>setDesc(e.target.value)} required />
        <div style={{display:'flex',gap:8,alignItems:'center', flexWrap:'wrap'}}>
          <input type="file" accept="image/*" onChange={e=>setFile(e.target.files[0])} />
          <button type="button" className="btn" onClick={() => setShowCamera(true)}>📷 Camera</button>
          <button type="button" className="btn" onClick={getLocation}>📍 Location</button>
        </div>
        {showCamera && <CameraCapture onCapture={handleCameraCapture} />}
        <div style={{marginTop:10}} className="small">
          Location: {lat? `${lat.toFixed(4)}, ${lng.toFixed(4)}` : 'Auto-detecting...'}
          {!isOnline() && <span style={{color:'orange'}}> (Offline Mode)</span>}
        </div>
        <div style={{marginTop:12}}>
          <button className="btn" disabled={submitting}>{submitting? 'Submitting...' : 'Submit Report'}</button>
        </div>
      </form>
    </div>
  );
}
