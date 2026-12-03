import React, { useState, useEffect } from 'react';
import {
  Stethoscope,
  Calendar,
  Clock,
  CheckCircle2,
  User,
  ClipboardCheck,
  ArrowLeft,
} from 'lucide-react';
import { useClinicStore } from '../store/useClinicStore';

export default function DoctorDashboard() {
  const {
    currentUser,
    appointments,
    fetchInitialData,
    completeConsultation,
    isLoading,
  } = useClinicStore();

  const [selectedId, setSelectedId] = useState(null);
  const [doctorNote, setDoctorNote] = useState('');
  const [banner, setBanner] = useState('');
  const [dateFilter, setDateFilter] = useState('all');

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const doctorAppointments = appointments.filter((a) => {
    const isConfirmedOrDone = a.status === 'Approved' || a.status === 'Completed';
    if (!isConfirmedOrDone) return false;
    const isAssignedDoctor =
      a.doctorId === currentUser?.id || a.doctorName === currentUser?.fullName;
    if (!isAssignedDoctor) return false;
    if (dateFilter === 'today') return a.date === today;
    return true;
  });

  const selectedAppointment = doctorAppointments.find((a) => a.id === selectedId);

  const handleMarkCompleted = async () => {
    if (!selectedAppointment) return;
    const res = await completeConsultation(selectedAppointment.id, doctorNote);
    if (res.ok) {
      setBanner(
        `Consultation for ${selectedAppointment.patientName} (${selectedAppointment.id}) has been marked as completed.`
      );
      setSelectedId(null);
      setDoctorNote('');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Physician Consultation Portal
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            {currentUser?.fullName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review confirmed patient appointments, inspect consultation notes, and complete visits.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setDateFilter('today')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              dateFilter === 'today'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            Today ({today})
          </button>
          <button
            onClick={() => setDateFilter('all')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              dateFilter === 'all'
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            All Scheduled Visits
          </button>
        </div>
      </div>

      {banner && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <span>{banner}</span>
          </div>
          <button
            onClick={() => setBanner('')}
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Stethoscope className="h-5 w-5 text-emerald-700" />
                <h2 className="text-lg font-bold text-slate-900">Patient Consultations</h2>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                {doctorAppointments.length} Total
              </span>
            </div>

            {doctorAppointments.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  No confirmed consultations scheduled
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Approved appointments assigned to you will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {doctorAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    onClick={() => {
                      setSelectedId(apt.id);
                      setDoctorNote(apt.doctorNote || '');
                    }}
                    className={`cursor-pointer rounded-2xl border p-4 transition ${
                      selectedId === apt.id
                        ? 'border-emerald-600 bg-emerald-50/40 ring-2 ring-emerald-600/20'
                        : 'border-slate-200 hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                        {apt.id}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          apt.status === 'Completed'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {apt.status}
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-slate-900">{apt.patientName}</h3>
                    <div className="mt-2 flex items-center gap-4 text-xs font-medium text-slate-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {apt.date}
                      </span>
                      <span className="flex items-center gap-1 text-emerald-700">
                        <Clock className="h-3.5 w-3.5" />
                        {apt.timeSlot}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <ClipboardCheck className="h-5 w-5 text-emerald-700" />
              <h2 className="text-lg font-bold text-slate-900">Appointment Information</h2>
            </div>

            {!selectedAppointment ? (
              <div className="py-14 text-center">
                <User className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-semibold text-slate-700">
                  Select a Patient Appointment
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Click a patient record on the left to review their reason for visit and record
                  consultation outcomes.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="space-y-2.5 rounded-2xl bg-slate-50 p-4 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">
                      {selectedAppointment.patientName}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-slate-700 shadow-sm">
                      {selectedAppointment.status}
                    </span>
                  </div>
                  <p className="text-slate-600">
                    <span className="font-semibold">Schedule:</span> {selectedAppointment.date} at{' '}
                    {selectedAppointment.timeSlot}
                  </p>
                  {selectedAppointment.patientPhone && (
                    <p className="text-slate-600">
                      <span className="font-semibold">Contact:</span>{' '}
                      {selectedAppointment.patientPhone}
                    </p>
                  )}
                  <div>
                    <span className="font-semibold text-slate-500">
                      Patient&apos;s Consultation Reason:
                    </span>
                    <p className="mt-1 rounded-xl border border-slate-200 bg-white p-3 text-slate-800">
                      {selectedAppointment.reason}
                    </p>
                  </div>
                  {selectedAppointment.staffNote && (
                    <p className="text-indigo-700">
                      <span className="font-semibold">Front Desk Note:</span>{' '}
                      {selectedAppointment.staffNote}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Clinical Summary &amp; Follow-up Instructions
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Enter consultation findings, prescription notes, or follow-up guidance..."
                    value={doctorNote}
                    onChange={(e) => setDoctorNote(e.target.value)}
                    disabled={selectedAppointment.status === 'Completed'}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 p-3 text-xs focus:border-emerald-600 focus:outline-none disabled:bg-slate-50"
                  />
                </div>

                {selectedAppointment.status !== 'Completed' ? (
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedId(null)}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Return to List
                    </button>
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={handleMarkCompleted}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Mark Consultation Completed
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl bg-sky-50 p-3 text-center text-xs font-semibold text-sky-800">
                    Consultation completed and archived.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
