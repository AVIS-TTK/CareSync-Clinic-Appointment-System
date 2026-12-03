import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Hourglass,
  Calendar,
  Clock,
  User,
  Stethoscope,
  AlertCircle,
} from 'lucide-react';
import { useClinicStore } from '../store/useClinicStore';

export default function StaffDashboard() {
  const {
    currentUser,
    appointments,
    fetchInitialData,
    reviewAppointment,
    isLoading,
  } = useClinicStore();

  const [selectedId, setSelectedId] = useState(null);
  const [staffNote, setStaffNote] = useState('');
  const [filterStatus, setFilterStatus] = useState('Pending');
  const [actionFeedback, setActionFeedback] = useState('');

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const filteredAppointments =
    filterStatus === 'All'
      ? appointments
      : appointments.filter((a) => a.status === filterStatus);

  const selectedAppointment = appointments.find((a) => a.id === selectedId);

  const hasScheduleConflict =
    selectedAppointment &&
    appointments.some(
      (other) =>
        other.id !== selectedAppointment.id &&
        other.doctorId === selectedAppointment.doctorId &&
        other.date === selectedAppointment.date &&
        other.timeSlot === selectedAppointment.timeSlot &&
        other.status === 'Approved'
    );

  const handleDecision = async (decision) => {
    if (!selectedAppointment) return;
    const res = await reviewAppointment(selectedAppointment.id, decision, staffNote);
    if (res.ok) {
      setActionFeedback(
        `Appointment ${selectedAppointment.id} has been ${decision.toLowerCase()} and the patient has been notified.`
      );
      setSelectedId(null);
      setStaffNote('');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
            Clinic Staff Portal
          </span>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Appointment Verification &amp; Scheduling
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Signed in as {currentUser?.fullName} — Review patient booking requests and confirm
            physician schedules.
          </p>
        </div>

        <div className="flex gap-3">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-center">
            <p className="text-xs font-medium text-amber-800">Pending</p>
            <p className="text-lg font-bold text-amber-900">
              {appointments.filter((a) => a.status === 'Pending').length}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-center">
            <p className="text-xs font-medium text-emerald-800">Approved</p>
            <p className="text-lg font-bold text-emerald-900">
              {appointments.filter((a) => a.status === 'Approved').length}
            </p>
          </div>
          <div className="rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-center">
            <p className="text-xs font-medium text-rose-800">Rejected</p>
            <p className="text-lg font-bold text-rose-900">
              {appointments.filter((a) => a.status === 'Rejected').length}
            </p>
          </div>
        </div>
      </div>

      {actionFeedback && (
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-indigo-200 bg-indigo-50 p-4 text-sm font-medium text-indigo-950">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-indigo-600" />
            <span>{actionFeedback}</span>
          </div>
          <button
            onClick={() => setActionFeedback('')}
            className="text-xs font-semibold text-indigo-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">Appointment Queue</h2>
              <div className="flex gap-1.5">
                {['Pending', 'Approved', 'Rejected', 'All'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setFilterStatus(tab)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      filterStatus === tab
                        ? 'bg-indigo-700 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-3">
              {filteredAppointments.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm font-semibold text-slate-700">
                    No {filterStatus.toLowerCase()} appointments
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Patient appointment requests matching this filter will appear here.
                  </p>
                </div>
              ) : (
                filteredAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    onClick={() => {
                      setSelectedId(apt.id);
                      setStaffNote(apt.staffNote || '');
                    }}
                    className={`cursor-pointer rounded-2xl border p-4 transition ${
                      selectedId === apt.id
                        ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-600/20'
                        : 'border-slate-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                        {apt.id}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          apt.status === 'Pending'
                            ? 'bg-amber-100 text-amber-800'
                            : apt.status === 'Approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : apt.status === 'Rejected'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-sky-100 text-sky-800'
                        }`}
                      >
                        {apt.status}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{apt.patientName}</p>
                        <p className="text-xs text-slate-500">Physician: {apt.doctorName}</p>
                      </div>
                      <div className="text-right text-xs font-medium text-slate-600">
                        <p>{apt.date}</p>
                        <p className="text-indigo-700">{apt.timeSlot}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
              <ShieldCheck className="h-5 w-5 text-indigo-700" />
              <h2 className="text-lg font-bold text-slate-900">Review Patient &amp; Schedule</h2>
            </div>

            {!selectedAppointment ? (
              <div className="py-14 text-center">
                <Hourglass className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-sm font-semibold text-slate-700">
                  No Appointment Selected
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Select a request from the queue to inspect patient details and confirm or decline
                  the schedule.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="space-y-2 rounded-2xl bg-slate-50 p-4 text-xs">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <User className="h-4 w-4 text-indigo-700" />
                    {selectedAppointment.patientName} ({selectedAppointment.patientEmail})
                  </div>
                  <div className="flex items-center gap-2 text-slate-700">
                    <Stethoscope className="h-4 w-4 text-teal-700" />
                    {selectedAppointment.doctorName} — {selectedAppointment.specialty}
                  </div>
                  <div className="flex items-center gap-4 text-slate-700">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {selectedAppointment.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      {selectedAppointment.timeSlot}
                    </span>
                  </div>
                  <div className="pt-1">
                    <span className="font-semibold text-slate-500">Reason for Visit:</span>
                    <p className="mt-1 rounded-xl border border-slate-200 bg-white p-2.5 text-slate-800">
                      {selectedAppointment.reason}
                    </p>
                  </div>
                </div>

                {hasScheduleConflict && (
                  <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>
                      Schedule Conflict: Another appointment is already approved for this physician
                      at the same date and time.
                    </span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Remarks for Patient
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Add room instructions or schedule notes..."
                    value={staffNote}
                    onChange={(e) => setStaffNote(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 p-2.5 text-xs focus:border-indigo-600 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleDecision('Rejected')}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject Request
                  </button>
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleDecision('Approved')}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Approve &amp; Confirm
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
