"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useUpdateTeacher } from "@/hooks/use-teachers";
import { showToast } from "@/components/ui/Toast";

interface SubjectOption { id: string; name: string; }
interface ClassOption { id: string; name: string; }

interface Teacher {
  id: string;
  teacherId: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  gender: string | null;
  qualification: string | null;
  specialization: string | null;
  dateOfBirth: string | null;
  dateEmployed: string | null;
  isActive: boolean;
  isSuspended: boolean;
  isClassTeacher: boolean;
  assignedSubjects: { id: string; name: string }[];
  assignedClasses: { id: string; name: string }[];
}

export default function EditTeacherPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { updateTeacher, loading, error: updateError } = useUpdateTeacher();

  const [loadingData, setLoadingData] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);

  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "", address: "", gender: "",
    qualification: "", specialization: "", dateOfBirth: "", dateEmployed: "",
    isActive: true, isSuspended: false, isClassTeacher: false,
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch(`/api/teachers/${id}`).then((r) => r.json()),
      fetch("/api/subjects").then((r) => r.json()).catch(() => ({ data: [] })),
      fetch("/api/classes").then((r) => r.json()).catch(() => ({ data: [] })),
    ]).then(([teacherRes, subjRes, clsRes]) => {
      if (cancelled) return;
      if (!teacherRes.data) { setNotFound(true); return; }
      const t = teacherRes.data as Teacher;
      setForm({
        firstName: t.firstName,
        lastName: t.lastName,
        email: t.email ?? "",
        phone: t.phone ?? "",
        address: t.address ?? "",
        gender: t.gender ?? "",
        qualification: t.qualification ?? "",
        specialization: t.specialization ?? "",
        dateOfBirth: t.dateOfBirth ? t.dateOfBirth.slice(0, 10) : "",
        dateEmployed: t.dateEmployed ? t.dateEmployed.slice(0, 10) : "",
        isActive: t.isActive,
        isSuspended: t.isSuspended,
        isClassTeacher: t.isClassTeacher,
      });
      setSelectedSubjects(t.assignedSubjects.map((s) => s.id));
      setSelectedClasses(t.assignedClasses.map((c) => c.id));
      setSubjects(subjRes.data ?? []);
      setClasses(clsRes.data ?? []);
    }).catch(() => setNotFound(true)).finally(() => { if (!cancelled) setLoadingData(false); });
    return () => { cancelled = true; };
  }, [id]);

  const updateField = (field: string, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleSubject = (sid: string) => {
    setSelectedSubjects((prev) => prev.includes(sid) ? prev.filter((s) => s !== sid) : [...prev, sid]);
  };

  const toggleClass = (cid: string) => {
    setSelectedClasses((prev) => prev.includes(cid) ? prev.filter((c) => c !== cid) : [...prev, cid]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) {
      showToast("error", "First and last name are required");
      return;
    }

    const result = await updateTeacher(id, {
      ...form,
      email: form.email || undefined,
      subjectIds: selectedSubjects,
      classIds: selectedClasses,
    });

    if (result) {
      showToast("success", "Teacher updated successfully");
      router.push("/dashboard/teachers");
    } else {
      showToast("error", updateError ?? "Failed to update teacher");
    }
  };

  const inputClass = () =>
    `w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 border-gray-300`;

  if (loadingData) {
    return <div className="py-16 text-center text-gray-400">Loading teacher...</div>;
  }

  if (notFound) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="card p-12 text-center">
          <p className="text-xl font-semibold text-navy-900">Teacher not found</p>
          <button onClick={() => router.push("/dashboard/teachers")} className="btn-primary mt-4">Back to Teachers</button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Edit Teacher</h1>
        <p className="text-gray-500 mt-0.5">Update teacher details (Teacher ID: {id})</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 space-y-6">

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
              <input required value={form.firstName} onChange={(e) => updateField("firstName", e.target.value)} className={inputClass()} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
              <input required value={form.lastName} onChange={(e) => updateField("lastName", e.target.value)} className={inputClass()} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={form.email} onChange={(e) => updateField("email", e.target.value)} className={inputClass()} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input type="tel" value={form.phone} onChange={(e) => updateField("phone", e.target.value)} className={inputClass()} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
              <select value={form.gender} onChange={(e) => updateField("gender", e.target.value)} className={inputClass()}>
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
              <input type="date" value={form.dateOfBirth} onChange={(e) => updateField("dateOfBirth", e.target.value)} className={inputClass()} />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input value={form.address} onChange={(e) => updateField("address", e.target.value)} className={inputClass()} />
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Professional Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Qualification</label>
              <input value={form.qualification} onChange={(e) => updateField("qualification", e.target.value)} className={inputClass()} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
              <input value={form.specialization} onChange={(e) => updateField("specialization", e.target.value)} className={inputClass()} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employment Date</label>
              <input type="date" value={form.dateEmployed} onChange={(e) => updateField("dateEmployed", e.target.value)} className={inputClass()} />
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Status</h2>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={form.isActive} onChange={(e) => updateField("isActive", e.target.checked)} className="w-4 h-4" />
              Active
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={form.isClassTeacher} onChange={(e) => updateField("isClassTeacher", e.target.checked)} className="w-4 h-4" />
              Class Teacher
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={form.isSuspended} onChange={(e) => updateField("isSuspended", e.target.checked)} className="w-4 h-4" />
              Suspended
            </label>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Assigned Subjects</h2>
          {subjects.length === 0 ? (
            <p className="text-sm text-gray-400">No subjects available</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {subjects.map((s) => (
                <button key={s.id} type="button" onClick={() => toggleSubject(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                    selectedSubjects.includes(s.id)
                      ? "bg-brand-600 text-white border-brand-600"
                      : "bg-white text-gray-700 border-gray-300 hover:border-brand-400"
                  }`}>
                  {s.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Assigned Classes</h2>
          {classes.length === 0 ? (
            <p className="text-sm text-gray-400">No classes available</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {classes.map((c) => (
                <button key={c.id} type="button" onClick={() => toggleClass(c.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
                    selectedClasses.includes(c.id)
                      ? "bg-brand-600 text-white border-brand-600"
                      : "bg-white text-gray-700 border-gray-300 hover:border-brand-400"
                  }`}>
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <button type="button" onClick={() => router.back()}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={loading}
            className="px-6 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-700 disabled:opacity-50 transition-colors font-medium">
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
