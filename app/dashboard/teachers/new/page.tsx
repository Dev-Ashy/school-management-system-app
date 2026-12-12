"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCreateTeacher } from "@/hooks/use-teachers";
import { createTeacherSchema } from "@/lib/validations/teacher.schema";
import { showToast } from "@/components/ui/Toast";

interface SubjectOption { id: string; name: string; }
interface ClassOption { id: string; name: string; }

export default function NewTeacherPage() {
  const router = useRouter();
  const { createTeacher, loading, error: createError } = useCreateTeacher();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [selectedClasses, setSelectedClasses] = useState<string[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", password: "",
    phone: "", address: "", gender: "", qualification: "",
    specialization: "", dateOfBirth: "", dateEmployed: "",
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/subjects").then((r) => r.json()).catch(() => ({ data: [] })),
      fetch("/api/classes").then((r) => r.json()).catch(() => ({ data: [] })),
    ]).then(([subjRes, clsRes]) => {
      setSubjects(subjRes.data ?? []);
      setClasses(clsRes.data ?? []);
    }).finally(() => setLoadingData(false));
  }, []);

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => { const next = { ...prev }; delete next[field]; return next; });
  };

  const toggleSubject = (id: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const toggleClass = (id: string) => {
    setSelectedClasses((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const payload = {
      ...form,
      subjectIds: selectedSubjects,
      classIds: selectedClasses,
    };

    const parsed = createTeacherSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.errors.forEach((err) => {
        const field = err.path[0] as string;
        if (!fieldErrors[field]) fieldErrors[field] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }

    const result = await createTeacher(parsed.data);
    if (result) {
      showToast("success", `Teacher ${result.firstName} ${result.lastName} added successfully`);
      router.push("/dashboard/teachers");
    } else {
      showToast("error", createError ?? "Failed to add teacher");
    }
  };

  const inputClass = (field: string) =>
    `w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 ${
      errors[field] ? "border-red-500" : "border-gray-300"
    }`;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Add New Teacher</h1>
        <p className="text-gray-500 mt-0.5">Fill in the teacher details below</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border p-6 space-y-6">

        {/* Account */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Account</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input type="email" required value={form.email} onChange={(e) => updateField("email", e.target.value)} className={inputClass("email")} />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
              <input type="password" required value={form.password} onChange={(e) => updateField("password", e.target.value)} className={inputClass("password")} placeholder="Min. 6 characters" />
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
            </div>
          </div>
        </div>

        {/* Personal Info */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
              <input required value={form.firstName} onChange={(e) => updateField("firstName", e.target.value)} className={inputClass("firstName")} />
              {errors.firstName && <p className="text-xs text-red-500 mt-1">{errors.firstName}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
              <input required value={form.lastName} onChange={(e) => updateField("lastName", e.target.value)} className={inputClass("lastName")} />
              {errors.lastName && <p className="text-xs text-red-500 mt-1">{errors.lastName}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
              <select value={form.gender} onChange={(e) => updateField("gender", e.target.value)} className={inputClass("gender")}>
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
              <input type="date" value={form.dateOfBirth} onChange={(e) => updateField("dateOfBirth", e.target.value)} className={inputClass("dateOfBirth")} />
            </div>
          </div>
        </div>

        {/* Contact */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input type="tel" value={form.phone} onChange={(e) => updateField("phone", e.target.value)} className={inputClass("phone")} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input value={form.address} onChange={(e) => updateField("address", e.target.value)} className={inputClass("address")} />
            </div>
          </div>
        </div>

        {/* Professional */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Professional Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Qualification</label>
              <input value={form.qualification} onChange={(e) => updateField("qualification", e.target.value)} placeholder="e.g. B.Ed, M.Sc" className={inputClass("qualification")} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Specialization</label>
              <input value={form.specialization} onChange={(e) => updateField("specialization", e.target.value)} placeholder="e.g. Mathematics" className={inputClass("specialization")} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employment Date</label>
              <input type="date" value={form.dateEmployed} onChange={(e) => updateField("dateEmployed", e.target.value)} className={inputClass("dateEmployed")} />
            </div>
          </div>
        </div>

        {/* Subjects */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Assigned Subjects</h2>
          {loadingData ? (
            <p className="text-sm text-gray-400">Loading...</p>
          ) : subjects.length === 0 ? (
            <p className="text-sm text-gray-400">No subjects available yet</p>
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

        {/* Classes */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Assigned Classes</h2>
          {loadingData ? (
            <p className="text-sm text-gray-400">Loading...</p>
          ) : classes.length === 0 ? (
            <p className="text-sm text-gray-400">No classes available yet</p>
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

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t">
          <button type="button" onClick={() => router.back()}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={loading}
            className="px-6 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-700 disabled:opacity-50 transition-colors font-medium">
            {loading ? "Saving..." : "Add Teacher"}
          </button>
        </div>
      </form>
    </div>
  );
}
