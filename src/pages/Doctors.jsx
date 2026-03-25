import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getDoctors, getDepartments } from '../services/api';

const DoctorsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [deptFilter, setDeptFilter] = useState(searchParams.get('department_id') || '');

  useEffect(() => {
    getDepartments().then(res => setDepartments(res.data.departments)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (deptFilter) params.department_id = deptFilter;
    getDoctors(params).then(res => setDoctors(res.data.doctors)).catch(() => {}).finally(() => setLoading(false));
  }, [search, deptFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = {};
    if (search) params.search = search;
    if (deptFilter) params.department_id = deptFilter;
    setSearchParams(params);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="text-xl font-semibold text-gray-700 mb-4">Find a Doctor</h1>

      {/* Search & Filter */}
      <div className="bg-white border border-gray-200 rounded p-4 mb-5 flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <input
            type="text"
            placeholder="Search by name or specialty..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-green-500"
          />
          <button type="submit" style={{ backgroundColor: '#1a6b3c' }} className="text-white px-4 py-2 rounded text-sm hover:opacity-90">
            Search
          </button>
        </form>
        <select
          value={deptFilter}
          onChange={e => { setDeptFilter(e.target.value); setSearchParams(e.target.value ? { department_id: e.target.value } : {}); }}
          className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-green-500 sm:w-48"
        >
          <option value="">All Departments</option>
          {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>

      {/* Results */}
      {loading ? (
        <p className="text-sm text-gray-400 text-center py-10">Loading doctors...</p>
      ) : doctors.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-gray-500 text-sm">No doctors found. Try different search terms.</p>
        </div>
      ) : (
        <>
          <p className="text-xs text-gray-400 mb-3">{doctors.length} doctor(s) found</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {doctors.map(doc => (
              <div key={doc.id} className="bg-white border border-gray-200 rounded p-4 card-hover">
                <div className="flex items-center gap-3 mb-3">
                  <div style={{ backgroundColor: '#1a6b3c' }} className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                    {doc.name.split(' ').slice(1).map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <div className="font-medium text-gray-800 text-sm">{doc.name}</div>
                    <div className="text-xs text-gray-500">{doc.specialization}</div>
                  </div>
                </div>
                <div className="text-xs text-gray-500 mb-1">🏥 {doc.department_name}</div>
                <div className="text-xs text-gray-500 mb-1">📋 {doc.qualification}</div>
                <div className="text-xs text-gray-500 mb-1">⏳ {doc.experience_years} years experience</div>
                <div className="text-xs text-gray-500 mb-3">💰 ₹{doc.consultation_fee} consultation fee</div>
                <Link
                  to={`/doctors/${doc.id}`}
                  style={{ backgroundColor: '#1a6b3c' }}
                  className="block text-center text-white text-xs py-1.5 rounded hover:opacity-90"
                >
                  Book Appointment
                </Link>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default DoctorsPage;
