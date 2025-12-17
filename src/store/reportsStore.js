import { create } from 'zustand'
import { apiFetch } from '../api/client'

export const useReportsStore = create((set, get) => ({
  reports: [],
  status: 'idle',
  error: null,

  fetchReports: async ({ status } = {}) => {
    set({ status: 'loading', error: null })
    try {
      const data = await apiFetch('/api/reports', { query: { status } })
      set({ reports: data.reports || [], status: 'ready' })
      return data.reports || []
    } catch (e) {
      set({ status: 'error', error: e })
      return []
    }
  },

  addReport: async ({ jobId, reason, notes }) => {
    const data = await apiFetch('/api/reports', { method: 'POST', body: { jobId, reason, notes } })
    set((s) => ({ reports: [data.report, ...s.reports] }))
    return data.report
  },

  resolveReport: async (reportId) => {
    const data = await apiFetch(`/api/reports/${encodeURIComponent(reportId)}/resolve`, { method: 'PATCH' })
    set((s) => ({ reports: s.reports.map((r) => (r._id === data.report._id ? data.report : r)) }))
    return data.report
  },
}))
