import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getDepartments } from '../services/api';

const Home = () => {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getDepartments().then(res => setDepartments(res.data.departments)).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/doctors?search=${encodeURIComponent(search)}`);
  };

  return (
    <div>
      {/* Hero */}
      <div style={{ backgroundColor: '#1a6b3c' }} className="text-white py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl font-semibold mb-2">Welcome to LifeCare Hospital</h1>
          <p className="text-green-200 mb-6 text-sm">Book appointments with our specialist doctors easily and quickly.</p>
          <form onSubmit={handleSearch} className="flex justify-center gap-2 max-w-md mx-auto">
            <input
              type="text"
              placeholder="Search doctors or specialties..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="flex-1 px-3 py-2 rounded text-gray-800 text-sm border border-gray-300 focus:outline-none"
            />
            <button type="submit" className="bg-white text-green-800 px-4 py-2 rounded text-sm font-medium hover:bg-green-100">
              Search
            </button>
          </form>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-white border-b">
        <div className="max-w-4xl mx-auto px-4 py-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          {[
            { val: '50+', label: 'Doctors' },
            { val: '8', label: 'Departments' },
            { val: '10,000+', label: 'Patients Served' },
            { val: '24/7', label: 'Support' },
          ].map(s => (
            <div key={s.label}>
              <div className="text-xl font-semibold text-green-700">{s.val}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Departments */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Our Departments</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {departments.map(dept => (
            <Link
              key={dept.id}
              to={`/doctors?department_id=${dept.id}`}
              className="bg-white border border-gray-200 rounded p-4 text-center hover:border-green-400 hover:bg-green-50 transition-colors"
            >
              <div className="text-2xl mb-1">🏥</div>
              <div className="text-sm font-medium text-gray-700">{dept.name}</div>
              <div className="text-xs text-gray-400 mt-0.5">{dept.doctor_count} doctor(s)</div>
            </Link>
          ))}
        </div>
      </div>

      {/* About */}
      <div className="bg-white py-8 px-4 border-t">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">Why Choose LifeCare Hospital?</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { icon: '🩺', title: 'Expert Doctors', desc: 'Qualified specialists across all major medical fields.' },
              { icon: '📅', title: 'Easy Booking', desc: 'Book appointments online anytime, from anywhere.' },
              { icon: '🔒', title: 'Secure & Private', desc: 'Your health data is kept safe and confidential.' },
            ].map(f => (
              <div key={f.title} className="border border-gray-200 rounded p-4">
                <div className="text-2xl mb-2">{f.icon}</div>
                <div className="font-medium text-gray-700 text-sm mb-1">{f.title}</div>
                <div className="text-xs text-gray-500">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white text-center text-xs py-4 mt-4">
        © 2025 LifeCare Hospital. All rights reserved.
      </footer>
    </div>
  );
};

export default Home;
