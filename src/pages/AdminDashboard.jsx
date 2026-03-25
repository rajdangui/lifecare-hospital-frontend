import React, { useEffect, useState } from 'react';
import { getStats, getAppointments, updateAppointmentStatus, updateAppointmentNotes } from '../services/api';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [notes, setNotes] = useState('');
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    getStats().then(res => setStats(res.data.stats)).catch(() => {});
  }, []);

  const fetchAppointments = () => {
    setLoading(true);
    const params = filter !== 'all' ? { status: filter } : {};
    getAppointments(params).then(res => setAppointments(res.data.appointments)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAppointments(); }, [filter]);

  const handleStatus = async (id, status) => {
    setUpdating(id + status);
    try {
      await updateAppointmentStatus(id, status);
      toast.success(`Marked as ${status}`);
      fetchAppointments();
      getStats().then(r => setStats(r.data.stats)).catch(() => {});
    } catch (err) {
      toast.error('Failed to update');
    } finally {
      setUpdating(null);
    }
  };

  const handleNoteSave = async () => {
    if (!selectedAppt) return;
    try {
      await updateAppointmentNotes(selectedAppt.id, notes);
      toast.success('Notes saved');
      setSelectedAppt(null);
      fetchAppointments();
    } catch {
      toast.error('Failed to save notes');
    }
  };

  const statusBadge = (status) => (
    <span className={`px-2 py-0.5 rounded text-xs font-medium badge-${status}`}>{status}</span>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <h1 className="text-xl font-semibold text-gray-700 mb-5">Admin Dashboard — LifeCare Hospital</h1>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {[
            { label: 'Total', val: stats.total, color: 'text-gray-700' },
            { label: "Today's", val: stats.today, color: 'text-blue-600' },
            { label: 'Pending', val: stats.pending, color: 'text-yellow-600' },
            { label: 'Confirmed', val: stats.confirmed, color: 'text-green-600' },
            { label: 'Patients', val: stats.total_patients, color: 'text-purple-600' },
            { label: 'Doctors', val: stats.total_doctors, color: 'text-red-500' },
          ].map(s => (
            <div key={s.label} className="bg-white border border-gray-200 rounded p-3 text-center">
              <div className={`text-2xl font-semibold ${s.color}`}>{s.val}</div>
              <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-2 mb-3 flex-wrap">
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded text-xs capitalize border transition-colors
              ${filter === f ? 'border-green-600 bg-green-50 text-green-700 font-medium' : 'border-gray-300 text-gray-500 hover:bg-gray-50'}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white border border-gray-200 rounded overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 text-sm font-medium text-gray-600">
          All Appointments
        </div>
        {loading ? (
          <p className="text-sm text-gray-400 text-center py-8">Loading...</p>
        ) : appointments.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">No appointments found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['#', 'Patient', 'Doctor', 'Date', 'Time', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-2 text-xs text-gray-500 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {appointments.map((appt, idx) => {
                  const dateStr = (() => {
                    try { return format(parseISO(appt.appointment_date.split('T')[0]), 'dd MMM yyyy'); }
                    catch { return appt.appointment_date; }
                  })();
                  return (
                    <tr key={appt.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 text-xs text-gray-400">{idx + 1}</td>
                      <td className="px-4 py-2.5">
                        <div className="text-xs font-medium text-gray-700">{appt.patient_name}</div>
                        <div className="text-xs text-gray-400">{appt.patient_email}</div>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="text-xs font-medium text-gray-700">{appt.doctor_name}</div>
                        <div className="text-xs text-gray-400">{appt.department_name}</div>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-gray-600">{dateStr}</td>
                      <td className="px-4 py-2.5 text-xs text-gray-600">{appt.appointment_time?.slice(0, 5)}</td>
                      <td className="px-4 py-2.5">{statusBadge(appt.status)}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex gap-1 flex-wrap">
                          {appt.status === 'pending' && (
                            <button onClick={() => handleStatus(appt.id, 'confirmed')} disabled={!!updating}
                              className="text-xs px-2 py-1 bg-green-50 text-green-700 border border-green-200 rounded hover:bg-green-100 disabled:opacity-50">
                              Confirm
                            </button>
                          )}
                          {appt.status === 'confirmed' && (
                            <button onClick={() => handleStatus(appt.id, 'completed')} disabled={!!updating}
                              className="text-xs px-2 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded hover:bg-blue-100 disabled:opacity-50">
                              Complete
                            </button>
                          )}
                          {['pending', 'confirmed'].includes(appt.status) && (
                            <button onClick={() => handleStatus(appt.id, 'cancelled')} disabled={!!updating}
                              className="text-xs px-2 py-1 bg-red-50 text-red-600 border border-red-200 rounded hover:bg-red-100 disabled:opacity-50">
                              Cancel
                            </button>
                          )}
                          <button onClick={() => { setSelectedAppt(appt); setNotes(appt.notes || ''); }}
                            className="text-xs px-2 py-1 bg-gray-50 text-gray-600 border border-gray-200 rounded hover:bg-gray-100">
                            Notes
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Notes Modal */}
      {selectedAppt && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setSelectedAppt(null)}>
          <div className="bg-white rounded border border-gray-200 p-5 w-full max-w-md shadow-lg" onClick={e => e.stopPropagation()}>
            <h3 className="font-semibold text-gray-700 mb-1 text-sm">Add / Edit Notes</h3>
            <p className="text-xs text-gray-400 mb-3">{selectedAppt.patient_name} — {selectedAppt.doctor_name}</p>
            <textarea value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Write doctor's notes, diagnosis, prescription..."
              rows={5}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-green-500 resize-none mb-3" />
            <div className="flex gap-2">
              <button onClick={() => setSelectedAppt(null)}
                className="flex-1 py-2 border border-gray-300 text-gray-600 rounded text-sm hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleNoteSave}
                style={{ backgroundColor: '#1a6b3c' }}
                className="flex-1 py-2 text-white rounded text-sm hover:opacity-90">
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
