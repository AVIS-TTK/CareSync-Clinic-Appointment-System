import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Hourglass,
  Stethoscope,
  AlertTriangle,
  FileText,
  PlusCircle,
  Eye,
  X,
} from 'lucide-react';
import { useClinicStore } from '../store/useClinicStore';

export default function PatientDashboard() {
  const {
    currentUser,
    doctors,
    appointments,
    fetchInitialData,
    checkScheduleAvailability,
    bookAppointment,
    isLoading,
  } = useClinicStore();

  const today = new Date().toISOString().split('T')[0];

  const [bookingStep, setBookingStep] = useState(1);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [availabilityError, setAvailabilityError] = useState('');
  const [bookingBanner, setBookingBanner] = useState('');
  const [viewedAppointment, setViewedAppointment] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  useEffect(() => {
    if (doctors.length > 0 && !selectedDoctorId) {
      setSelectedDoctorId(doctors[0].id);
    }
  }, [doctors, selectedDoctorId]);

  const activeDoctor = doctors.find((d) => d.id === selectedDoctorId) || doctors[0];

  const myAppointments = appointments.filter(
    (a) => a.patientId === currentUser?.id || a.patientEmail === currentUser?.email
  );

  const handleCheckAvailability = async (e) => {
    e.preventDefault();
    setAvailabilityError('');
    setBookingBanner('');

    if (!selectedDoctorId || !selectedDate || !selectedSlot) {
      setAvailabilityError('Please select a physician, preferred date, and time slot.');
      return;
    }

    const result = await checkScheduleAvailability({
      doctorId: selectedDoctorId,
      date: selectedDate,
      timeSlot: selectedSlot,
    });

    if (!result.available) {
      setAvailabilityError(result.conflictReason);
      return;
    }

    setBookingStep(2);
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!reason.trim()) return;

    const res = await bookAppointment({
      patientId: currentUser.id,
      patientName: currentUser.fullName,
      patientEmail: currentUser.email,
      patientPhone: currentUser.phone || '',
      doctorId: selectedDoctorId,
      date: selectedDate,
      timeSlot: selectedSlot,
      reason,
    });

    if (res.ok) {
      setBookingBanner(
        `Appointment ${res.appointment.id} has been submitted and is currently pending staff approval.`
      );
      setReason('');
      setSelectedSlot('');
      setBookingStep(1);
    } else {
      setAvailabilityError(res.message);
      setBookingStep(1);
    }
  };

  const renderStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Approved
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20">
            <XCircle className="h-3.5 w-3.5" />
            Rejected
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 ring-1 ring-inset ring-sky-600/20">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Completed
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20">
            <Hourglass className="h-3.5 w-3.5" />
            Pending Approval
          </span>
        );
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
            Patient Portal
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Welcome, {currentUser?.fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Schedule outpatient visits, verify available slots, and review your appointment status.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-center shadow-sm">
            <p className="text-xs text-slate-500">Appointments</p>
            <p className="text-lg font-bold text-slate-900">{myAppointments.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-center shadow-sm">
            <p className="text-xs text-slate-500">Confirmed</p>
            <p className="text-lg font-bold text-emerald-600">
              {myAppointments.filter((a) => a.status === 'Approved').length}
            </p>
          </div>
        </div>
      </div>

      {bookingBanner && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>{bookingBanner}</span>
          </div>
          <button
            onClick={() => setBookingBanner('')}
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-teal-700" />
                <h2 className="text-lg font-bold text-slate-900">Book Appointment</h2>
              </div>
              {doctors.length > 0 && (
                <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800">
                  Step {bookingStep} of 2
                </span>
              )}
            </div>

            {doctors.length === 0 ? (
              <div className="py-12 text-center">
                <Stethoscope className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  No Physicians Available Yet
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Appointment booking will become available as soon as a clinic physician registers
                  their consultation schedule.
                </p>
              </div>
            ) : (
              <>
                {availabilityError && (
                  <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-medium text-amber-900">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <div>
                      <p className="font-bold">Schedule Unavailable</p>
                      <p className="mt-0.5">{availabilityError}</p>
                    </div>
                  </div>
                )}

                {bookingStep === 1 ? (
                  <form onSubmit={handleCheckAvailability} className="mt-5 space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Select Physician
                      </label>
                      <select
                        value={selectedDoctorId}
                        onChange={(e) => {
                          setSelectedDoctorId(e.target.value);
                          setSelectedSlot('');
                          setAvailabilityError('');
                        }}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                      >
                        {doctors.map((doc) => (
                          <option key={doc.id} value={doc.id}>
                            {doc.name} — {doc.specialty}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Preferred Date
                      </label>
                      <input
                        type="date"
                        min={today}
                        required
                        value={selectedDate}
                        onChange={(e) => {
                          setSelectedDate(e.target.value);
                          setAvailabilityError('');
                        }}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Available Time Slots
                      </label>
                      <div className="mt-2 grid grid-cols-3 gap-2">
                        {activeDoctor?.availableSlots.map((slot) => {
                          const isTaken = appointments.some(
                            (a) =>
                              a.doctorId === activeDoctor.id &&
                              a.date === selectedDate &&
                              a.timeSlot === slot &&
                              (a.status === 'Approved' || a.status === 'Pending')
                          );
                          return (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => {
                                setSelectedSlot(slot);
                                setAvailabilityError('');
                              }}
                              className={`rounded-xl border px-2.5 py-2 text-xs font-semibold transition ${
                                selectedSlot === slot
                                  ? 'border-teal-700 bg-teal-700 text-white shadow-sm'
                                  : isTaken
                                  ? 'border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-100'
                                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-500 hover:bg-white'
                              }`}
                            >
                              {slot}
                              {isTaken && (
                                <span className="block text-[9px] font-normal opacity-80">
                                  Reserved
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full rounded-xl bg-teal-700 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
                    >
                      Verify Schedule Availability
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleConfirmBooking} className="mt-5 space-y-4">
                    <div className="rounded-2xl border border-teal-100 bg-teal-50/60 p-4 text-xs">
                      <p className="font-bold uppercase tracking-wider text-teal-800">
                        Appointment Summary
                      </p>
                      <div className="mt-2 space-y-1 text-slate-700">
                        <p>
                          <span className="font-semibold">Physician:</span> {activeDoctor?.name}
                        </p>
                        <p>
                          <span className="font-semibold">Specialization:</span>{' '}
                          {activeDoctor?.specialty}
                        </p>
                        <p>
                          <span className="font-semibold">Schedule:</span> {selectedDate} at{' '}
                          {selectedSlot}
                        </p>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Reason for Consultation
                      </label>
                      <textarea
                        rows={3}
                        required
                        placeholder="Describe your symptoms, medical concern, or checkup purpose..."
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-teal-600 focus:outline-none"
                      />
                    </div>

                    <div className="flex gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setBookingStep(1)}
                        className="flex-1 rounded-xl border border-slate-300 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Change Schedule
                      </button>
                      <button
                        type="submit"
                        disabled={isLoading}
                        className="flex-1 rounded-xl bg-teal-700 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60"
                      >
                        {isLoading ? 'Submitting...' : 'Confirm & Submit'}
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-teal-700" />
                <h2 className="text-lg font-bold text-slate-900">My Appointments</h2>
              </div>
              <span className="text-xs text-slate-500">Status History</span>
            </div>

            {myAppointments.length === 0 ? (
              <div className="py-14 text-center">
                <p className="text-sm font-semibold text-slate-700">No appointments booked yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Your submitted consultation requests and approval statuses will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {myAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 p-4 transition hover:border-teal-300 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                          {apt.id}
                        </span>
                        {renderStatusBadge(apt.status)}
                      </div>
                      <h3 className="mt-2 flex items-center gap-1.5 text-sm font-bold text-slate-900">
                        <Stethoscope className="h-4 w-4 text-teal-700" />
                        {apt.doctorName}
                      </h3>
                      <p className="text-xs text-slate-500">{apt.specialty}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {apt.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          {apt.timeSlot}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => setViewedAppointment(apt)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-teal-50 hover:text-teal-800"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Details
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {viewedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                Appointment Details ({viewedAppointment.id})
              </h3>
              <button
                onClick={() => setViewedAppointment(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Status:</span>
                {renderStatusBadge(viewedAppointment.status)}
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500">Physician:</span>
                <p className="font-semibold text-slate-900">
                  {viewedAppointment.doctorName} ({viewedAppointment.specialty})
                </p>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500">Date &amp; Time:</span>
                <p className="font-semibold text-slate-900">
                  {viewedAppointment.date} at {viewedAppointment.timeSlot}
                </p>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-500">Consultation Reason:</span>
                <p className="mt-1 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                  {viewedAppointment.reason}
                </p>
              </div>
              {viewedAppointment.staffNote && (
                <div>
                  <span className="text-xs font-semibold text-indigo-700">Clinic Staff Note:</span>
                  <p className="mt-1 rounded-xl bg-indigo-50/70 p-3 text-xs text-indigo-950">
                    {viewedAppointment.staffNote}
                  </p>
                </div>
              )}
              {viewedAppointment.doctorNote && (
                <div>
                  <span className="text-xs font-semibold text-emerald-700">
                    Physician Consultation Notes:
                  </span>
                  <p className="mt-1 rounded-xl bg-emerald-50/70 p-3 text-xs text-emerald-950">
                    {viewedAppointment.doctorNote}
                  </p>
                </div>
              )}
            </div>
            <button
              onClick={() => setViewedAppointment(null)}
              className="mt-6 w-full rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
