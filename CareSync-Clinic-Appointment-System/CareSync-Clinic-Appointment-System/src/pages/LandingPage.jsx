import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  ShieldCheck,
  Stethoscope,
  ArrowRight,
  Clock,
  MapPin,
  HeartPulse,
  UserPlus,
} from 'lucide-react';
import { useClinicStore } from '../store/useClinicStore';

export default function LandingPage() {
  const { currentUser, doctors, fetchInitialData } = useClinicStore();

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  return (
    <div className="min-h-[calc(100vh-69px)]">
      <section className="border-b border-slate-200/80 bg-gradient-to-b from-teal-50/60 via-white to-slate-50 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-teal-800 shadow-sm">
                <HeartPulse className="h-3.5 w-3.5 text-teal-700" />
                Outpatient Healthcare &amp; Schedule Management
              </div>
              <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
                Streamlined clinic appointments,{' '}
                <span className="text-teal-700">built around patient care.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Browse accredited physicians, check real-time consultation schedules, book visits
                online, and receive instant confirmation updates from our clinic staff.
              </p>

              <div className="mt-8">
                {currentUser ? (
                  <div className="inline-flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{currentUser.fullName}</p>
                      <p className="text-xs capitalize text-slate-500">
                        Signed in as {currentUser.role}
                      </p>
                    </div>
                    <Link
                      to={`/${currentUser.role}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
                    >
                      Go to Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-3.5">
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
                    >
                      Sign In to Portal
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      Register New Account
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-xl shadow-slate-200/50">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                  Integrated Clinic Portal
                </span>
                <h2 className="mt-1.5 text-xl font-bold text-slate-900">
                  Coordinated Care Across Every Role
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Dedicated workspaces for patients, front-desk staff, and attending physicians.
                </p>

                <div className="mt-6 space-y-4">
                  <div className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-800">
                      <CalendarCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">Patients</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        Check doctor availability, request consultation dates and time slots, and
                        track approval status.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-800">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">Clinic Staff</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        Review incoming appointment requests, verify schedule availability, and
                        notify patients.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                      <Stethoscope className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">Physicians</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                        Access today&apos;s confirmed patient queue, review clinical reasons, and
                        finalize consultations.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Clinic Medical Directory</h2>
            <p className="mt-1 text-sm text-slate-500">
              Registered specialists currently accepting outpatient appointments.
            </p>
          </div>
          {doctors.length > 0 && (
            <Link
              to={currentUser?.role === 'patient' ? '/patient' : '/login'}
              className="text-sm font-semibold text-teal-700 hover:text-teal-800"
            >
              Schedule a Visit →
            </Link>
          )}
        </div>

        {doctors.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <Stethoscope className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              No Physicians Registered Yet
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
              The clinic directory is currently empty. Physicians can register an account to
              publish their specialization and consultation time slots.
            </p>
            {!currentUser && (
              <Link
                to="/register"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-teal-800"
              >
                <UserPlus className="h-4 w-4" />
                Register an Account
              </Link>
            )}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {doctors.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-lg font-bold text-teal-800">
                    {doc.name.replace('Dr. ', '').charAt(0)}
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{doc.name}</h3>
                  <p className="text-xs font-semibold text-teal-700">{doc.specialty}</p>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{doc.bio}</p>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {doc.room}
                    </span>
                    <span className="font-bold text-slate-800">{doc.fee}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {doc.availableSlots.slice(0, 4).map((slot) => (
                      <span
                        key={slot}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700"
                      >
                        <Clock className="h-3 w-3 text-teal-700" />
                        {slot}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
