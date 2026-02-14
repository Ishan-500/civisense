import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getGlobalStats, getResolutionRate } from '../utils/analytics';

export default function Home(){
  const [stats, setStats] = useState(getGlobalStats());
  const [resolutionRate, setResolutionRate] = useState(getResolutionRate());

  useEffect(() => {
    const handleStatsUpdate = (event) => {
      const newStats = getGlobalStats();
      const newRate = getResolutionRate();
      setStats(newStats);
      setResolutionRate(newRate);
    };
    
    window.addEventListener('statsUpdated', handleStatsUpdate);
    
    // Also update on component mount
    const currentStats = getGlobalStats();
    const currentRate = getResolutionRate();
    setStats(currentStats);
    setResolutionRate(currentRate);
    
    return () => window.removeEventListener('statsUpdated', handleStatsUpdate);
  }, []);

  return (
    <div style={{padding:40, maxWidth:1200}}>
      <div style={{textAlign:'center', marginBottom:60}}>
        <h1 style={{fontSize:56, fontWeight:800, color:'var(--accent2)', marginBottom:16}}>CiviSense</h1>
        <p style={{fontSize:20, marginBottom:32}}>AI-powered civic reporting — private, verifiable, and prioritized.</p>
        <div style={{display:'flex', gap:20, justifyContent:'center', flexWrap:'wrap'}}>
          <Link to="/report"><button className="btn" style={{padding:'16px 32px', fontSize:18}}>Report an Issue</button></Link>
          <Link to="/dashboard"><button className="btn" style={{padding:'16px 32px', fontSize:18}}>View Dashboard</button></Link>
          <Link to="/community"><button className="btn" style={{padding:'16px 32px', fontSize:18}}>Join Community</button></Link>
        </div>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(350px, 1fr))', gap:32, marginBottom:60}}>
        <div className="card" style={{padding:32, position:'relative', overflow:'hidden'}}>
          <div style={{position:'absolute', top:-20, right:-20, width:80, height:80, background:'rgba(155,93,229,0.1)', borderRadius:'50%'}} />
          <h2 style={{fontSize:28, marginBottom:16, color:'var(--accent1)'}}>🚀 Smart Reporting</h2>
          <p>Report potholes, broken streetlights, graffiti, and other civic issues instantly. Our AI analyzes severity and routes reports to the right departments automatically.</p>
          <div style={{marginTop:16, padding:12, background:'rgba(155,93,229,0.1)', borderRadius:8}}>
            <div className="small" style={{fontWeight:600}}>Latest: Pothole reported on Main St - Priority: High</div>
          </div>
        </div>

        
        <div className="card" style={{padding:32, position:'relative', overflow:'hidden'}}>
          <div style={{position:'absolute', top:-20, right:-20, width:80, height:80, background:'rgba(241,91,181,0.1)', borderRadius:'50%'}} />
          <h2 style={{fontSize:28, marginBottom:16, color:'var(--accent2)'}}>📊 Real-time Analytics</h2>
          <p>Track resolution rates, response times, and community engagement. See which neighborhoods need attention and how quickly issues are being addressed.</p>
          <div style={{marginTop:16, padding:12, background:'rgba(241,91,181,0.1)', borderRadius:8}}>
            <div className="small" style={{fontWeight:600}}>This week: 47 reports, 23 resolved (49% resolution rate)</div>
          </div>
        </div>
        
        <div className="card" style={{padding:32, position:'relative', overflow:'hidden'}}>
          <div style={{position:'absolute', top:-20, right:-20, width:80, height:80, background:'rgba(0,187,249,0.1)', borderRadius:'50%'}} />
          <h2 style={{fontSize:28, marginBottom:16, color:'var(--accent3)'}}>🤝 Community Driven</h2>
          <p>Citizens vote on issue priority, city officials respond with updates, and everyone can track progress. Democracy in action for better neighborhoods.</p>
          <div style={{marginTop:16, padding:12, background:'rgba(0,187,249,0.1)', borderRadius:8}}>
            <div className="small" style={{fontWeight:600}}>Active voters: 1,247 | Top issue: Street lighting</div>
          </div>
        </div>
      </div>

      <div className="card" style={{padding:40, marginBottom:60}}>
        <h2 style={{fontSize:32, textAlign:'center', marginBottom:32}}>Real Impact in Your City</h2>
        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(250px, 1fr))', gap:32}}>
          <div style={{textAlign:'center', padding:20, background:'rgba(155,93,229,0.05)', borderRadius:12}}>
            <div style={{fontSize:48, marginBottom:16}}>📱</div>
            <h3>1. Spot & Report</h3>
            <p className="small">Sarah notices a dangerous pothole on Elm Street during her morning commute. She opens CiviSense, takes a photo, and reports it in 30 seconds.</p>
          </div>
          <div style={{textAlign:'center', padding:20, background:'rgba(241,91,181,0.05)', borderRadius:12}}>
            <div style={{fontSize:48, marginBottom:16}}>🤖</div>
            <h3>2. Smart Prioritization</h3>
            <p className="small">AI analyzes the location (school zone), severity (vehicle damage risk), and similar reports. It's automatically flagged as "High Priority" for the Public Works department.</p>
          </div>
          <div style={{textAlign:'center', padding:20, background:'rgba(0,187,249,0.05)', borderRadius:12}}>
            <div style={{fontSize:48, marginBottom:16}}>🗳️</div>
            <h3>3. Community Validates</h3>
            <p className="small">12 neighbors upvote the report within hours. Parents comment about safety concerns. The issue gains community momentum and visibility.</p>
          </div>
          <div style={{textAlign:'center', padding:20, background:'rgba(155,93,229,0.05)', borderRadius:12}}>
            <div style={{fontSize:48, marginBottom:16}}>⚡</div>
            <h3>4. Problem Solved</h3>
            <p className="small">City crew receives the prioritized report, schedules repair within 48 hours. Sarah gets notified when it's fixed. The community sees real results.</p>
          </div>
        </div>
      </div>

      <div className="card" style={{padding:40, marginBottom:60}}>
        <h2 style={{fontSize:32, textAlign:'center', marginBottom:32}}>What Citizens Are Saying</h2>
        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(300px, 1fr))', gap:24}}>
          <div className="card" style={{padding:24}}>
            <div style={{marginBottom:16}}>
              <div style={{fontSize:18, fontStyle:'italic'}}>"CiviSense helped us get the dangerous pothole on Maple Street fixed in just 2 days. The city actually listened!"</div>
            </div>
            <div style={{display:'flex', alignItems:'center', gap:12}}>
              <div style={{width:40, height:40, borderRadius:'50%', background:'var(--accent1)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:600}}>SM</div>
              <div>
                <div style={{fontWeight:600}}>Sarah Martinez</div>
                <div className="small">Resident, Downtown District</div>
              </div>
            </div>
          </div>
          <div className="card" style={{padding:24}}>
            <div style={{marginBottom:16}}>
              <div style={{fontSize:18, fontStyle:'italic'}}>"As a city councilman, CiviSense gives me real data on what matters most to our community. Game changer."</div>
            </div>
            <div style={{display:'flex', alignItems:'center', gap:12}}>
              <div style={{width:40, height:40, borderRadius:'50%', background:'var(--accent2)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:600}}>JR</div>
              <div>
                <div style={{fontWeight:600}}>James Rodriguez</div>
                <div className="small">City Council Member, Ward 3</div>
              </div>
            </div>
          </div>
          <div className="card" style={{padding:24}}>
            <div style={{marginBottom:16}}>
              <div style={{fontSize:18, fontStyle:'italic'}}>"Finally, a way to report issues that actually works. The community voting feature is brilliant."</div>
            </div>
            <div style={{display:'flex', alignItems:'center', gap:12}}>
              <div style={{width:40, height:40, borderRadius:'50%', background:'var(--accent3)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:600}}>AL</div>
              <div>
                <div style={{fontWeight:600}}>Angela Liu</div>
                <div className="small">Business Owner, Main Street</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card" style={{padding:40, marginBottom:60, background:'linear-gradient(135deg, rgba(155,93,229,0.1), rgba(241,91,181,0.1))'}}>
        <div style={{textAlign:'center', marginBottom:40}}>
          <h2 style={{fontSize:32, marginBottom:16}}>Trusted by 15,000+ Citizens Across 47 Cities</h2>
          <p style={{fontSize:18, marginBottom:24}}>From Boston to Austin, citizens are making their communities better with CiviSense.</p>
        </div>
        
        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:24, marginBottom:32}}>
          <div style={{textAlign:'center'}}>
            <div style={{fontSize:32, fontWeight:800, color:'var(--accent1)'}}>{stats.totalReports.toLocaleString()}</div>
            <div className="small">Issues Reported This Year</div>
          </div>
          <div style={{textAlign:'center'}}>
            <div style={{fontSize:32, fontWeight:800, color:'var(--accent2)'}}>{stats.resolvedReports.toLocaleString()}</div>
            <div className="small">Problems Resolved</div>
          </div>
          <div style={{textAlign:'center'}}>
            <div style={{fontSize:32, fontWeight:800, color:'var(--accent3)'}}>{resolutionRate}%</div>
            <div className="small">Resolution Rate</div>
          </div>
          <div style={{textAlign:'center'}}>
            <div style={{fontSize:32, fontWeight:800, color:'var(--accent1)'}}>1.8 days</div>
            <div className="small">Avg Response Time</div>
          </div>
        </div>
        
        <div style={{textAlign:'center'}}>
          <div style={{display:'flex', gap:20, justifyContent:'center', flexWrap:'wrap'}}>
            <Link to="/report"><button className="btn" style={{padding:'20px 40px', fontSize:18}}>Report Your First Issue</button></Link>
            <Link to="/dashboard"><button className="btn" style={{padding:'20px 40px', fontSize:18, background:'rgba(255,255,255,0.1)'}}>See Live Data</button></Link>
          </div>
        </div>
      </div>

      <footer style={{marginTop:80, padding:40, textAlign:'center', borderTop:'2px solid rgba(255,255,255,0.1)'}}>
        <div style={{marginBottom:24}}>
          <div style={{display:'flex', alignItems:'center', justifyContent:'center', gap:12, marginBottom:16}}>
            <div style={{
              width:32, height:32, borderRadius:8,
              background:'linear-gradient(135deg,var(--accent1),var(--accent2))',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:16
            }}>🏛️</div>
            <h3 style={{color:'var(--accent1)', margin:0}}>CiviSense</h3>
          </div>
          <p className="small">Empowering communities through technology and civic engagement.</p>
        </div>
        <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:32, marginBottom:32}}>
          <div>
            <h4 style={{marginBottom:12}}>Platform</h4>
            <div style={{display:'flex', flexDirection:'column', gap:8}}>
              <Link to="/report" className="small">Report Issues</Link>
              <Link to="/dashboard" className="small">Dashboard</Link>
              <Link to="/analytics" className="small">Analytics</Link>
              <Link to="/community" className="small">Community</Link>
            </div>
          </div>
          <div>
            <h4 style={{marginBottom:12}}>Support</h4>
            <div style={{display:'flex', flexDirection:'column', gap:8}}>
              <span className="small">Help Center</span>
              <span className="small">Contact Support</span>
            </div>
          </div>
          <div>
            <h4 style={{marginBottom:12}}>Legal</h4>
            <div style={{display:'flex', flexDirection:'column', gap:8}}>
              <span className="small">Privacy Policy</span>
              <span className="small">Terms of Service</span>
            </div>
          </div>
        </div>
        <div style={{borderTop:'1px solid rgba(255,255,255,0.1)', paddingTop:24}}>
          <p className="small">© 2024 CiviSense. All rights reserved. Building better communities together.</p>
        </div>
      </footer>
    </div>
  );
}

