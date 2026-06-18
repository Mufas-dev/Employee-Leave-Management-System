import { useState, useEffect, useCallback, useRef } from 'react';
import Navbar from '../components/Navbar';
import StatsCard from '../components/StatsCard';
import Pagination from '../components/Pagination';
import { leaveAPI } from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const STATUS_OPTIONS = ['all', 'pending', 'approved', 'rejected'];
const TYPE_LABELS = { sick: 'Sick', casual: 'Casual', annual: 'Annual', other: 'Other' };

function StatusBadge({ status }) {
  const cls = { pending: 'badge-pending', approved: 'badge-approved', rejected: 'badge-rejected' }[status];
  const dot = { pending: 'bg-amber-500', approved: 'bg-emerald-500', rejected: 'bg-red-500' }[status];
  return (
    <span className={cls}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot} mr-1.5`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function ReviewModal({ leave, onClose, onDone }) {
  const [status, setStatus] = useState('approved');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await leaveAPI.updateStatus(leave._id, { status, managerComment: comment });
      toast.success(`Leave ${status} successfully`);
      onDone();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md z-10 overflow-hidden">
        <div className="bg-gradient-to-r from-slate-700 to-slate-800 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-white">Review Leave Request</h2>
            <p className="text-slate-300 text-sm">
              {leave.employee?.name} — {leave.days} day{leave.days > 1 ? 's' : ''}
            </p>
          </div>
          <button onClick={onClose} className="text-slate-300 hover:text-white transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          <div className="bg-slate-50 rounded-xl p-4 mb-5 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Employee</span>
              <span className="font-medium text-slate-800">{leave.employee?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Email</span>
              <span className="text-slate-700">{leave.employee?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Type</span>
              <span className="capitalize font-medium">{TYPE_LABELS[leave.type] || leave.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Dates</span>
              <span className="text-slate-700">
                {format(new Date(leave.fromDate), 'MMM dd')} – {format(new Date(leave.toDate), 'MMM dd, yyyy')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Days</span>
              <span className="font-semibold text-indigo-700">{leave.days}</span>
            </div>
            <div className="pt-1 border-t border-slate-200">
              <span className="text-slate-500">Reason</span>
              <p className="text-slate-700 mt-1">{leave.reason}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Decision</label>
              <div className="grid grid-cols-2 gap-2">
                {['approved', 'rejected'].map((s) => (
                  <label
                    key={s}
                    className={`flex items-center gap-2 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                      status === s
                        ? s === 'approved'
                          ? 'border-emerald-500 bg-emerald-50'
                          : 'border-red-400 bg-red-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={s}
                      checked={status === s}
                      onChange={(e) => setStatus(e.target.value)}
                      className="sr-only"
                    />
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0
                      ${status === s
                        ? s === 'approved' ? 'border-emerald-500' : 'border-red-500'
                        : 'border-slate-300'}`}>
                      {status === s && (
                        <div className={`w-2 h-2 rounded-full ${s === 'approved' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                      )}
                    </div>
                    <span className={`text-sm font-medium capitalize ${
                      status === s
                        ? s === 'approved' ? 'text-emerald-700' : 'text-red-700'
                        : 'text-slate-600'
                    }`}>{s}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="label">Comment <span className="text-slate-400 font-normal">(optional)</span></label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={3}
                placeholder="Add a note for the employee..."
                className="input-field resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
              <button
                type="submit"
                disabled={loading}
                className={`flex-1 font-medium py-2 px-4 rounded-lg transition-colors duration-200 text-white ${
                  status === 'approved'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-red-500 hover:bg-red-600'
                } disabled:opacity-50`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Processing...
                  </span>
                ) : `Confirm ${status.charAt(0).toUpperCase() + status.slice(1)}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function ManagerDashboard() {
  const [leaves, setLeaves] = useState([]);
  const [stats, setStats] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, limit: 8 });
  const [loadingLeaves, setLoadingLeaves] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);
  const [reviewLeave, setReviewLeave] = useState(null);
  const debounceRef = useRef(null);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const { data } = await leaveAPI.stats();
      setStats(data);
    } catch {
      toast.error('Failed to load stats');
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const fetchLeaves = useCallback(async () => {
    setLoadingLeaves(true);
    try {
      const params = { page, limit: 8 };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (search.trim()) params.search = search.trim();
      const { data } = await leaveAPI.all(params);
      setLeaves(data.leaves);
      setPagination({ total: data.total, pages: data.pages, limit: data.limit });
    } catch {
      toast.error('Failed to load leaves');
    } finally {
      setLoadingLeaves(false);
    }
  }, [page, statusFilter, search]);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => { fetchLeaves(); }, [fetchLeaves]);

  const handleSearchInput = (e) => {
    const val = e.target.value;
    setSearchInput(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSearch(val);
      setPage(1);
    }, 400);
  };

  const handleFilterChange = (val) => {
    setStatusFilter(val);
    setPage(1);
  };

  const handleReviewDone = () => {
    setReviewLeave(null);
    fetchLeaves();
    fetchStats();
  };

  const STAT_CARDS = [
    {
      title: 'Total Requests',
      value: stats?.total,
      color: 'indigo',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0" />
        </svg>
      ),
    },
    {
      title: 'Pending Review',
      value: stats?.pending,
      color: 'amber',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: 'Approved',
      value: stats?.approved,
      color: 'emerald',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      title: 'Rejected',
      value: stats?.rejected,
      color: 'red',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-800">Manager Dashboard</h2>
          <p className="text-slate-500 text-sm mt-0.5">Review and manage employee leave requests</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {STAT_CARDS.map((s) => (
            <StatsCard key={s.title} {...s} loading={loadingStats} />
          ))}
        </div>

        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <svg className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={searchInput}
                  onChange={handleSearchInput}
                  placeholder="Search employee by name..."
                  className="input-field pl-9"
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <span className="text-sm text-slate-500 whitespace-nowrap">Status:</span>
                <div className="flex gap-1 flex-wrap">
                  {STATUS_OPTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleFilterChange(s)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${
                        statusFilter === s
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {loadingLeaves ? (
            <div className="p-8 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-slate-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : leaves.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <svg className="w-12 h-12 mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="font-medium">No leave requests found</p>
              <p className="text-sm mt-1">
                {search ? `No results for "${search}"` : 'No requests match the selected filter'}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="table-th">Employee</th>
                      <th className="table-th">Type</th>
                      <th className="table-th">From</th>
                      <th className="table-th">To</th>
                      <th className="table-th">Days</th>
                      <th className="table-th">Reason</th>
                      <th className="table-th">Status</th>
                      <th className="table-th">Applied On</th>
                      <th className="table-th">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leaves.map((leave) => (
                      <tr key={leave._id} className="hover:bg-slate-50 transition-colors">
                        <td className="table-td">
                          <div>
                            <p className="font-medium text-slate-800">{leave.employee?.name}</p>
                            <p className="text-xs text-slate-400">{leave.employee?.email}</p>
                          </div>
                        </td>
                        <td className="table-td">
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-xs font-medium capitalize">
                            {TYPE_LABELS[leave.type] || leave.type}
                          </span>
                        </td>
                        <td className="table-td whitespace-nowrap">
                          {format(new Date(leave.fromDate), 'MMM dd, yyyy')}
                        </td>
                        <td className="table-td whitespace-nowrap">
                          {format(new Date(leave.toDate), 'MMM dd, yyyy')}
                        </td>
                        <td className="table-td">
                          <span className="font-semibold">{leave.days}</span>
                        </td>
                        <td className="table-td max-w-[160px]">
                          <p className="truncate text-slate-600" title={leave.reason}>{leave.reason}</p>
                        </td>
                        <td className="table-td">
                          <StatusBadge status={leave.status} />
                        </td>
                        <td className="table-td whitespace-nowrap text-slate-500 text-xs">
                          {format(new Date(leave.createdAt), 'MMM dd, yyyy')}
                        </td>
                        <td className="table-td">
                          {leave.status === 'pending' ? (
                            <button
                              onClick={() => setReviewLeave(leave)}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                              </svg>
                              Review
                            </button>
                          ) : (
                            <div className="text-xs text-slate-400">
                              {leave.reviewedBy ? (
                                <span>by {leave.reviewedBy.name}</span>
                              ) : (
                                <span>—</span>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                page={page}
                pages={pagination.pages}
                total={pagination.total}
                limit={pagination.limit}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </main>

      {reviewLeave && (
        <ReviewModal
          leave={reviewLeave}
          onClose={() => setReviewLeave(null)}
          onDone={handleReviewDone}
        />
      )}
    </div>
  );
}
