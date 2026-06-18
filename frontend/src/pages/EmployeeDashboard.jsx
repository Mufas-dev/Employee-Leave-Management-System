import { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import StatsCard from '../components/StatsCard';
import Pagination from '../components/Pagination';
import LeaveModal from '../components/LeaveModal';
import { leaveAPI } from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const STATUS_OPTIONS = ['all', 'pending', 'approved', 'rejected'];

const TYPE_LABELS = {
  sick: 'Sick',
  casual: 'Casual',
  annual: 'Annual',
  other: 'Other',
};

function StatusBadge({ status }) {
  const cls = {
    pending: 'badge-pending',
    approved: 'badge-approved',
    rejected: 'badge-rejected',
  }[status] || 'badge-pending';

  const dots = {
    pending: 'bg-amber-500',
    approved: 'bg-emerald-500',
    rejected: 'bg-red-500',
  }[status];

  return (
    <span className={cls}>
      <span className={`w-1.5 h-1.5 rounded-full ${dots} mr-1.5`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export default function EmployeeDashboard() {
  const [showModal, setShowModal] = useState(false);
  const [leaves, setLeaves] = useState([]);
  const [stats, setStats] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1, limit: 8 });
  const [loadingLeaves, setLoadingLeaves] = useState(true);
  const [loadingStats, setLoadingStats] = useState(true);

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
      const { data } = await leaveAPI.myLeaves(params);
      setLeaves(data.leaves);
      setPagination({ total: data.total, pages: data.pages, limit: data.limit });
    } catch {
      toast.error('Failed to load leave history');
    } finally {
      setLoadingLeaves(false);
    }
  }, [page, statusFilter]);

  useEffect(() => { fetchStats(); }, [fetchStats]);
  useEffect(() => { fetchLeaves(); }, [fetchLeaves]);

  const handleFilterChange = (val) => {
    setStatusFilter(val);
    setPage(1);
  };

  const handleSuccess = () => {
    setShowModal(false);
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
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      title: 'Pending',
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">My Dashboard</h2>
            <p className="text-slate-500 text-sm mt-0.5">Manage and track your leave requests</p>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 self-start sm:self-auto">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Apply for Leave
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {STAT_CARDS.map((s) => (
            <StatsCard key={s.title} {...s} loading={loadingStats} />
          ))}
        </div>

        <div className="card overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h3 className="font-semibold text-slate-800">Leave History</h3>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-slate-500">Filter:</span>
              <div className="flex gap-1">
                {STATUS_OPTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleFilterChange(s)}
                    className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-colors ${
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

          {loadingLeaves ? (
            <div className="p-8 space-y-3">
              {[...Array(4)].map((_, i) => (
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
                {statusFilter !== 'all' ? `No ${statusFilter} requests` : 'Apply for your first leave'}
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="table-th">Type</th>
                      <th className="table-th">From</th>
                      <th className="table-th">To</th>
                      <th className="table-th">Days</th>
                      <th className="table-th">Reason</th>
                      <th className="table-th">Status</th>
                      <th className="table-th">Manager Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leaves.map((leave) => (
                      <tr key={leave._id} className="hover:bg-slate-50 transition-colors">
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
                          <span className="font-medium">{leave.days}</span>
                        </td>
                        <td className="table-td max-w-[180px]">
                          <p className="truncate" title={leave.reason}>{leave.reason}</p>
                        </td>
                        <td className="table-td">
                          <StatusBadge status={leave.status} />
                        </td>
                        <td className="table-td max-w-[150px]">
                          {leave.managerComment ? (
                            <p className="truncate text-slate-500 text-xs" title={leave.managerComment}>
                              {leave.managerComment}
                            </p>
                          ) : (
                            <span className="text-slate-300 text-xs">—</span>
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

      {showModal && <LeaveModal onClose={() => setShowModal(false)} onSuccess={handleSuccess} />}
    </div>
  );
}
