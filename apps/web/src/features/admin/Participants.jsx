import React, { useState, useEffect } from 'react';
import { 
  fetchParticipants, 
  fetchNextParticipantCode, 
  registerParticipant, 
  deleteParticipant 
} from '../../lib/api/admin';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';
import SectionHeader from '../../components/ui/SectionHeader';
import Field from '../../components/ui/Field';
import LoadingState from '../../components/ui/LoadingState';
import { Trash2, Sparkles } from 'lucide-react';

export default function Participants() {
  const [participants, setParticipants] = useState([]);
  const [nextCode, setNextCode] = useState('P001');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [displayName, setDisplayName] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [formError, setFormError] = useState(null);
  const [formSuccess, setFormSuccess] = useState(null);

  const loadData = async () => {
    try {
      const [partsData, autoCode] = await Promise.all([
        fetchParticipants(),
        fetchNextParticipantCode()
      ]);
      setParticipants(partsData.data || partsData || []);
      setNextCode(autoCode);
      setCode((prev) => prev || autoCode);
    } catch (err) {
      setError(err.message || 'Failed to load participants');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleNameChange = (val) => {
    setName(val);
    // Automatically suggest first name as display name if user hasn't explicitly typed one
    if (!displayName || displayName === name.split(' ')[0]) {
      setDisplayName(val.trim().split(' ')[0] || '');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    setFormSuccess(null);
    try {
      const targetCode = (code.trim() || nextCode).toUpperCase();
      const targetDisplayName = displayName.trim() || name.trim().split(' ')[0];

      await registerParticipant({ 
        participantCode: targetCode, 
        name: name.trim(), 
        displayName: targetDisplayName 
      });

      setFormSuccess(`Participant ${targetCode} (${name.trim()}) registered successfully!`);
      setName('');
      setDisplayName('');

      // Refresh list and fetch the new next serial code
      const [partsData, newAutoCode] = await Promise.all([
        fetchParticipants(),
        fetchNextParticipantCode()
      ]);
      setParticipants(partsData.data || partsData || []);
      setNextCode(newAutoCode);
      setCode(newAutoCode);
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

  const handleDelete = async (participant) => {
    const codeName = participant.participantCode || participant.code;
    if (!confirm(`Are you sure you want to remove participant ${codeName} (${participant.name})?`)) {
      return;
    }

    setDeletingId(participant._id || participant.id);
    try {
      await deleteParticipant(participant._id || participant.id);
      await loadData();
    } catch (err) {
      alert(err.message || 'Failed to delete participant');
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) return <LoadingState text="Loading participants..." />;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Participants"
        description="Register new players into the waiting pool. Participant codes are serially assigned automatically."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Register Form */}
        <div>
          <Card>
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <SectionHeader title="Register Participant" className="mb-0" />
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-accent/10 text-accent border border-accent/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Auto-Serial
              </span>
            </div>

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
                label="Full Name"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="e.g. Alice Smith"
                required
                autoFocus
              />

              <Field
                label="Display Name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Alice"
                helper="Short name displayed on game screens and leaderboard."
                required
              />

              <div className="relative">
                <Field
                  label="Participant Code (Auto-Assigned)"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder={nextCode}
                  helper="Serially assigned automatically. You can edit if needed."
                  className="font-mono font-bold tracking-widest text-accent"
                  required
                />
              </div>

              <Button type="submit" variant="primary" disabled={isSubmitting} className="h-11 text-base">
                {isSubmitting ? 'Registering...' : `Register as ${code || nextCode}`}
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Column: Participant List */}
        <div className="lg:col-span-2">
          <Card className="p-0 overflow-hidden">
            <div className="p-4 border-b border-border-subtle bg-raised flex justify-between items-center">
              <h3 className="font-semibold text-primary">All Registered Participants ({participants.length})</h3>
              <span className="text-xs text-muted font-mono">Next Code: <strong className="text-accent">{nextCode}</strong></span>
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
                    <th className="h-10 px-4 text-xs font-semibold text-muted uppercase text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {participants.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-muted text-sm">
                        No participants registered yet. Enter a name on the left to add the first player ({nextCode}).
                      </td>
                    </tr>
                  ) : (
                    participants.map((p) => {
                      const id = p._id || p.id;
                      const isWaiting = !p.activeSessionId && !p.completedScoredSessionId;
                      return (
                        <tr key={id} className="border-b border-border-subtle last:border-b-0 hover:bg-hover">
                          <td className="px-4 py-3 font-mono font-semibold tracking-wider text-accent">
                            {p.participantCode || p.code}
                          </td>
                          <td className="px-4 py-3 text-secondary font-medium">{p.name}</td>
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
                          <td className="px-4 py-3 text-right">
                            {isWaiting && (
                              <button
                                type="button"
                                onClick={() => handleDelete(p)}
                                disabled={deletingId === id}
                                className="p-1.5 text-muted hover:text-danger rounded hover:bg-danger/10 transition-colors"
                                title={`Delete ${p.participantCode}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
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
