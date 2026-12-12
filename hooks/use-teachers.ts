"use client";

import { useState, useCallback } from "react";

interface Teacher {
  id: string;
  teacherId: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  gender: string | null;
  qualification: string | null;
  isActive: boolean;
  isSuspended: boolean;
  isClassTeacher: boolean;
  assignedSubjects: { id: string; name: string }[];
  assignedClasses: { id: string; name: string }[];
}

export function useCreateTeacher() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createTeacher = useCallback(async (input: Record<string, unknown>) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to create teacher");
      return json.data as Teacher;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create teacher");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { createTeacher, loading, error };
}

export function useUpdateTeacher() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateTeacher = useCallback(async (id: string, input: Record<string, unknown>) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/teachers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to update teacher");
      return json.data as Teacher;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update teacher");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { updateTeacher, loading, error };
}

export function useDeleteTeacher() {
  const [loading, setLoading] = useState(false);

  const deleteTeacher = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/teachers/${id}`, { method: "DELETE" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Failed to delete teacher");
      return true;
    } catch (e) {
      console.error(e);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  return { deleteTeacher, loading };
}
