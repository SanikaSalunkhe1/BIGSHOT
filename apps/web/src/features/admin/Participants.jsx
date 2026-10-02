import React, { useState, useEffect } from 'react';
import { fetchParticipants, registerParticipant } from '../../lib/api/admin';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';
import SectionHeader from '../../components/ui/SectionHeader';
import Field from '../../components/ui/Field';
import LoadingState from '../../components/ui/LoadingState';

export default function Participants() {
  const [participants, setParticipants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [displayName, setDisplayName] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);

  const loadData = async () => {
    try {
      const data = await fetchParticipants();
      setParticipants(data.data || data || []);
    } catch (err) {
      setError(err.message || 'Failed to load participants');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    setFormSuccess(null);
    try {
      await registerParticipant({ participantCode: code, name, displayName });
      setFormSuccess(`Participant ${code} registered successfully! They are now in the waiting pool.`);
      setCode('');
      setName('');
      setDisplayName('');

      await loadData(); // Reload list
    } catch (err) {
      let msg = err.message || 'Registration failed.';
      if (err.fieldErrors) {
        msg += ' ' + Object.values(err.fieldErrors).join(', ');
      }
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <LoadingState text="Loading participants..." />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Participants"
        description="Register new players and view the current pool."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Register Form */}
        <div>
          <Card>
            <SectionHeader title="Register New Participant" />
            <form onSubmit={handleRegister} className="flex flex-col gap-4 p-4">
              {formError && (
                <div className="p-3 bg-danger/10 text-danger border border-danger/30 rounded text-sm">
                  {formError}
                </div>
              )}
              {formSuccess && (
                <div className="p-3 bg-success/10 text-success border border-success/30 rounded text-sm">
                  {formSuccess}
                </div>
              )}
              <Field
                label="Participant Code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. P007"
                required
              />
              <Field
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alice Smith"
                required
              />
              <Field
                label="Display Name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Alice"
                required
              />

              <Button type="submit" variant="primary" disabled={isSubmitting}>
                {isSubmitting ? 'Registering...' : 'Register Participant'}
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Column: Participant List */}
        <div className="lg:col-span-2">
          <Card className="p-0 overflow-hidden">
            <div className="p-4 border-b border-border-subtle bg-raised">
              <h3 className="font-semibold text-primary">All Registered Participants ({participants.length})</h3>
            </div>
            
            {error && <div className="p-4 text-danger">{error}</div>}

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border-subtle bg-canvas/30">
                    <th className="h-10 px-4 text-xs font-semibold text-muted uppercase">Code</th>
                    <th className="h-10 px-4 text-xs font-semibold text-muted uppercase">Name</th>
                    <th className="h-10 px-4 text-xs font-semibold text-muted uppercase">Display</th>
                    <th className="h-10 px-4 text-xs font-semibold text-muted uppercase">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-muted text-sm">
                        No participants registered yet.
                      </td>
                    </tr>
                  ) : (
                    participants.map((p) => (
                      <tr key={p._id || p.id} className="border-b border-border-subtle last:border-b-0 hover:bg-hover">
                        <td className="px-4 py-3 font-mono font-semibold">{p.participantCode || p.code}</td>
                        <td className="px-4 py-3 text-secondary">{p.name}</td>
                        <td className="px-4 py-3 text-secondary">{p.displayName}</td>
                        <td className="px-4 py-3">
                          {p.activeSessionId ? (
                            <span className="text-xs px-2 py-1 bg-accent/20 text-accent rounded uppercase tracking-wider">In Game</span>
                          ) : p.completedScoredSessionId ? (
                            <span className="text-xs px-2 py-1 bg-success/20 text-success rounded uppercase tracking-wider">Completed</span>
                          ) : (
                            <span className="text-xs px-2 py-1 bg-secondary/20 text-secondary rounded uppercase tracking-wider">Waiting</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
}
