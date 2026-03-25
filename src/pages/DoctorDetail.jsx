import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDoctor, getDoctorSlots, bookAppointment } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { format, addDays, startOfToday, isSameDay } from 'date-fns';

const DoctorDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState(startOfToday());
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);

  const today = startOfToday();
  const weekStart = addDays(today, weekOffset * 7);
  const weekDays = [...Array(7)].map((_, i) => addDays(weekStart, i));

  useEffect(() => {
    setLoading(true);
    getDoctor(id).then(res => { setDoctor(res.data.doctor); setLoading(false); }).catch(() => navigate('/doctors'));
  }, [id]);

  useEffect(() => {
    if (!doctor) return;
    setSlotsLoading(true);
    setSelectedSlot(null);
    getDoctorSlots(id, format(selectedDate, 'yyyy-MM-dd'))
      .then(res => { setSlots(res.data.slots); setSlotsLoading(false); })
      .catch(() => setSlotsLoading(false));
  }, [doctor, selectedDate]);

  const handleBook = async () => {
    if (!user) { navigate('/login'); return; }
    if (!selectedSlot) { toast.error('Please select a time slot'); return; }
    setBooking(true);
    try {
      await bookAppointment({ doctor_id: id, appointment_date: format(selectedDate, 'yyyy-MM-dd'), appointment_time: selectedSlot, reason });
      toast.success('Appointment booked successfully!');
      navigate('/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  const isDoctorAvailable = (date) => {
    const days = doctor?.available_days?.split(',') || [];
    return days.includes(format(date, 'EEE')) && date >= today;
  };

  if (loading) return <div className="text-center py-12 text-sm text-gray-400">Loading doctor details...</div>;
  if (!doctor) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <button onClick={() => navigate('/doctors')} className="text-green-700 text-sm mb-4 hover:underline">
        ← Back to Doctors
      </button>

      {/* Doctor Info */}
      <div className="bg-white border border-gray-200 rounded p-5 mb-5">
        <div className="flex items-start gap-4">
          <div style={{ backgroundColor: '#1a6b3c' }} className="w-14 h-14 rounded-full flex items-center justify-center text-white font-semibold text-lg flex-shrink-0">
            {doctor.name.split(' ').slice(1).map(n => n[0]).join('').slice(0, 2)}
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-800">{doctor.name}</h1>
            <p className="text-sm text-gray-500">{doctor.specialization}</p>
            <p className="text-xs text-gray-400 mt-0.5">{doctor.department_name}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-gray-100 text-xs text-gray-600">
          <div><span className="font-medium">Qualification:</span><br />{doctor.qualification}</div>
          <div><span className="font-medium">Experience:</span><br />{doctor.experience_years} years</div>
          <div><span className="font-medium">Fee:</span><br />₹{doctor.consultation_fee}</div>
          <div><span className="font-medium">Slot Duration:</span><br />{doctor.slot_duration} min</div>
        </div>

        {doctor.bio && (
          <p className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500">{doctor.bio}</p>
        )}
      </div>

      {/* Booking Section */}
      <div className="bg-white border border-gray-200 rounded p-5">
        <h2 className="font-semibold text-gray-700 mb-4 text-sm">Book Appointment</h2>

        {/* Date selector */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-gray-600">{format(weekStart, 'MMMM yyyy')}</span>
            <div className="flex gap-2">
              <button onClick={() => setWeekOffset(Math.max(0, weekOffset - 1))} disabled={weekOffset === 0}
                className="text-xs px-2 py-1 border border-gray-300 rounded disabled:opacity-40 hover:bg-gray-50">
                ← Prev
              </button>
              <button onClick={() => setWeekOffset(weekOffset + 1)}
                className="text-xs px-2 py-1 border border-gray-300 rounded hover:bg-gray-50">
                Next →
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {weekDays.map(date => {
              const isSelected = isSameDay(date, selectedDate);
              const isAvail = isDoctorAvailable(date);
              return (
                <button key={date.toISOString()} onClick={() => isAvail && setSelectedDate(date)} disabled={!isAvail}
                  className={`flex flex-col items-center py-2 rounded text-xs border transition-colors
                    ${isSelected ? 'border-green-600 bg-green-50 text-green-700 font-semibold' : ''}
                    ${!isSelected && isAvail ? 'border-gray-200 hover:border-green-400 hover:bg-green-50 cursor-pointer' : ''}
                    ${!isAvail ? 'border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed' : ''}
                  `}>
                  <span className="text-gray-400" style={{ fontSize: '0.6rem' }}>{format(date, 'EEE')}</span>
                  <span>{format(date, 'd')}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Slots */}
        <div className="mb-4">
          <p className="text-xs font-medium text-gray-600 mb-2">
            Available Times — {format(selectedDate, 'dd MMM yyyy')}
          </p>
          {slotsLoading ? (
            <p className="text-xs text-gray-400">Loading slots...</p>
          ) : slots.length === 0 ? (
            <p className="text-xs text-gray-400">No slots available for this date.</p>
          ) : (
            <div className="grid grid-cols-5 sm:grid-cols-8 gap-1.5">
              {slots.map(slot => (
                <button key={slot.time} onClick={() => slot.available && setSelectedSlot(slot.time === selectedSlot ? null : slot.time)}
                  disabled={!slot.available}
                  className={`py-1.5 px-2 rounded text-xs text-center
                    ${slot.time === selectedSlot ? 'slot-selected' : slot.available ? 'slot-available' : 'slot-booked'}
                  `}>
                  {slot.time}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Reason */}
        <div className="mb-4">
          <label className="block text-xs font-medium text-gray-600 mb-1">Reason for Visit (optional)</label>
          <textarea value={reason} onChange={e => setReason(e.target.value)}
            placeholder="Describe your symptoms or reason..."
            rows={3}
            className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-green-500 resize-none" />
        </div>

        {selectedSlot && (
          <div className="text-xs text-green-700 bg-green-50 border border-green-200 rounded px-3 py-2 mb-3">
            ✅ Selected: <strong>{format(selectedDate, 'dd MMM yyyy')}</strong> at <strong>{selectedSlot}</strong> — Fee: ₹{doctor.consultation_fee}
          </div>
        )}

        <button onClick={handleBook} disabled={!selectedSlot || booking}
          style={{ backgroundColor: '#1a6b3c' }}
          className="w-full text-white py-2 rounded text-sm font-medium hover:opacity-90 disabled:opacity-50">
          {!user ? 'Login to Book' : booking ? 'Booking...' : selectedSlot ? 'Confirm Appointment' : 'Select a Time Slot'}
        </button>
      </div>
    </div>
  );
};

export default DoctorDetailPage;
