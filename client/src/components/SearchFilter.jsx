import React, { useState } from 'react';

const SearchFilter = ({ onSearch, onFilter }) => {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({
    department: '',
    status: '',
    priority: ''
  });

  const departments = ['Fire & Rescue', 'Police', 'Water', 'Roads', 'Sanitation', 'City Helpdesk'];
  const statuses = ['pending', 'in-progress', 'resolved'];

  const handleSearch = () => {
    onSearch(query);
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilter(newFilters);
  };

  return (
    <div className="search-filter">
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search reports..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyPress={e => e.key === 'Enter' && handleSearch()}
        />
        <button onClick={handleSearch}>🔍</button>
      </div>
      
      <div className="filters">
        <select 
          value={filters.department} 
          onChange={e => handleFilterChange('department', e.target.value)}
        >
          <option value="">All Departments</option>
          {departments.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        
        <select 
          value={filters.status} 
          onChange={e => handleFilterChange('status', e.target.value)}
        >
          <option value="">All Status</option>
          {statuses.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        
        <select 
          value={filters.priority} 
          onChange={e => handleFilterChange('priority', e.target.value)}
        >
          <option value="">All Priority</option>
          <option value="80">High Priority (80+)</option>
          <option value="60">Medium Priority (60+)</option>
          <option value="40">Low Priority (40+)</option>
        </select>
      </div>
    </div>
  );
};

export default SearchFilter;