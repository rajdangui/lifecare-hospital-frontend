import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getAppointments, updateAppointmentStatus } from '../services/api';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [cancelling, setCancelling] = useState(null);

  const fetchAppointments = () => {
    setLoading(true);
    const params = filter !== 'all' ? { status: filter } : {};
    getAppointments(params).then(res => setAppointments(res.data.appointments)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAppointments(); }, [filter]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    setCancelling(id);
    try {
      await updateAppointmentStatus(id, 'cancelled');
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    } finally {
      setCancelling(null);
    }
  };

  const statusBadge = (status) => {
    return <span className={`px-2 py-0.5 rounded text-xs font-medium badge-${status}`}>{status}</span>;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold text-gray-700">My Appointments</h1>
        <Link to="/doctors" style={{ backgroundColor: '#1a6b3c' }} className="text-white text-xs px-3 py-2 rounded hover:opacity-90">
          + Book New
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1 rounded text-xs capitalize border transition-colors
              ${filter === f ? 'border-green-600 bg-green-50 text-green-700 font-medium' : 'border-gray-300 text-gray-500 hover:bg-gray-50'}`}>
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-gray-400 text-center py-8">Loading appointments...</p>
      ) : appointments.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded p-8 text-center">
          <p className="text-gray-500 text-sm mb-3">No appointments found.</p>
          <Link to="/doctors" style={{ backgroundColor: '#1a6b3c' }} className="text-white text-xs px-4 py-2 rounded hover:opacity-90">
            Book an Appointment
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map(appt => {
            const dateStr = (() => {
              try { return format(parseISO(appt.appointment_date.split('T')[0]), 'dd MMM yyyy'); }
              catch { return appt.appointment_date; }
            })();
            const canCancel = ['pending', 'confirmed'].includes(appt.status);

            return (
              <div key={appt.id} className="bg-white border border-gray-200 rounded p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <div className="font-medium text-gray-800 text-sm">{appt.doctor_name}</div>
                    <div className="text-xs text-gray-400">{appt.specialization} • {appt.department_name}</div>
                  </div>
                  {statusBadge(appt.status)}
                </div>

                <div className="text-xs text-gray-500 space-y-0.5 mb-2">
                  <div>📅 Date: {dateStr}</div>
                  <div>🕐 Time: {appt.appointment_time?.slice(0, 5)}</div>
                  {appt.reason && <div>📝 Reason: {appt.reason}</div>}
                  {appt.notes && <div className="text-blue-600">🩺 Doctor's Note: {appt.notes}</div>}
                </div>

                {canCancel && (
                  <button onClick={() => handleCancel(appt.id)} disabled={cancelling === appt.id}
                    className="text-xs text-red-500 border border-red-300 px-3 py-1 rounded hover:bg-red-50 disabled:opacity-50">
                    {cancelling === appt.id ? 'Cancelling...' : 'Cancel Appointment'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Appointments;
