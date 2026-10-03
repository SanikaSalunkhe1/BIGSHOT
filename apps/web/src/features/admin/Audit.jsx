import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import PageHeader from '../../components/ui/PageHeader';
import SectionHeader from '../../components/ui/SectionHeader';
import LoadingState from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import EmptyState from '../../components/ui/EmptyState';
import { apiClient } from '../../lib/api/client';
import { Shield, RefreshCw, Filter, Search, Clock, FileText, CheckCircle2 } from 'lucide-react';

export default function Audit() {
  const [searchParams] = useSearchParams();
  const roomFilterFromUrl = searchParams.get('room') || '';

  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState(roomFilterFromUrl);
  const [selectedAction, setSelectedAction] = useState('ALL');

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await apiClient('/admin/audit?limit=100');
      const list = Array.isArray(data) ? data : data?.data || [];
      setLogs(list);
    } catch (err) {
      setError(err.message || 'Failed to load audit logs');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const filteredLogs = logs.filter((log) => {
    const actionMatch = selectedAction === 'ALL' || log.action === selectedAction;
    const room = log.sessionId ? String(log.sessionId).toUpperCase() : '';
    const query = searchQuery.trim().toUpperCase();
    const queryMatch = !query || room.includes(query) || (log.action && log.action.includes(query)) || (log.actorId && String(log.actorId).toUpperCase().includes(query));
    return actionMatch && queryMatch;
  });

  const getActionBadge = (action) => {
    if (!action) return null;
    const formatted = action.replace(/_/g, ' ');
    if (action.includes('CANCEL') || action.includes('VOID')) {
      return <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-danger/15 text-danger border border-danger/30">{formatted}</span>;
    }
    if (action.includes('CREATED') || action.includes('STARTED') || action.includes('COMPLETED')) {
      return <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-accent/15 text-accent border border-accent/30">{formatted}</span>;
    }
    if (action.includes('PAUSE') || action.includes('RESUME')) {
      return <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-warning/15 text-warning border border-warning/30">{formatted}</span>;
    }
    return <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-raised text-primary border border-border-control">{formatted}</span>;
  };

  const actionTypes = ['ALL', ...new Set(logs.map((l) => l.action).filter(Boolean))];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Security & Audit Logs"
        description="Immutable audit trail of match lifecycles, phase locks, voids, and host commands."
        actions={
          <Button variant="ghost" onClick={fetchLogs} disabled={isLoading} className="flex items-center gap-2 border border-border-control">
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Logs</span>
          </Button>
        }
      />

      {/* Filter and Search Bar */}
      <Card className="p-4 flex flex-col md:flex-row items-center justify-between gap-4 bg-panel/90">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by action or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-raised text-primary text-sm rounded-lg border border-border-control focus-visible:outline-none focus-visible:border-accent font-mono"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted shrink-0" />
            <select
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
              className="px-3 py-2 bg-raised text-primary text-sm rounded-lg border border-border-control focus-visible:outline-none focus-visible:border-accent font-mono"
            >
              {actionTypes.map((type) => (
                <option key={type} value={type}>
                  {type === 'ALL' ? 'All Event Types' : type.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs text-muted font-mono self-end md:self-center">
          Showing <strong className="text-primary">{filteredLogs.length}</strong> of <strong className="text-primary">{logs.length}</strong> records
        </div>
      </Card>

      {/* Log Table / List */}
      {isLoading ? (
        <LoadingState text="Fetching audit trail..." />
      ) : error ? (
        <ErrorState title="Audit Error" message={error} onRetry={fetchLogs} />
      ) : filteredLogs.length === 0 ? (
        <EmptyState
          title="No audit events found"
          description={searchQuery || selectedAction !== 'ALL' ? 'No events matched your current filters.' : 'Audit entries will appear as matches and host commands execute.'}
        />
      ) : (
        <Card className="p-0 overflow-hidden bg-panel border-border-subtle shadow-lg">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-subtle bg-raised/40">
                  <th className="h-11 px-4 text-xs font-semibold uppercase tracking-wider text-muted">Timestamp</th>
                  <th className="h-11 px-4 text-xs font-semibold uppercase tracking-wider text-muted">Action Type</th>
                  <th className="h-11 px-4 text-xs font-semibold uppercase tracking-wider text-muted">Actor</th>
                  <th className="h-11 px-4 text-xs font-semibold uppercase tracking-wider text-muted">Session ID</th>
                  <th className="h-11 px-4 text-xs font-semibold uppercase tracking-wider text-muted">Versions</th>
                  <th className="h-11 px-4 text-xs font-semibold uppercase tracking-wider text-muted">Metadata / Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => (
                  <tr key={log._id || log.id} className="border-b border-border-subtle last:border-b-0 hover:bg-hover transition-colors font-mono text-xs">
                    <td className="px-4 py-3 text-secondary whitespace-nowrap">
                      {new Date(log.timestamp || log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      {getActionBadge(log.action)}
                    </td>
                    <td className="px-4 py-3 text-primary font-medium">
                      {log.actorId === 'SYSTEM_STARTUP_RECOVERY' ? 'SYSTEM' : log.actorId ? String(log.actorId).substring(0, 12) : 'HOST'}
                    </td>
                    <td className="px-4 py-3 text-accent font-bold">
                      {log.sessionId ? (
                        <span title={String(log.sessionId)}>
                          {String(log.sessionId).substring(0, 8)}...
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {log.beforeVersion !== undefined && log.afterVersion !== undefined ? (
                        <span>v{log.beforeVersion} ➔ v{log.afterVersion}</span>
                      ) : (
                        <span>—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-secondary max-w-xs truncate">
                      {log.reason || log.metadata?.reason || (log.metadata ? JSON.stringify(log.metadata) : 'Committed')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
