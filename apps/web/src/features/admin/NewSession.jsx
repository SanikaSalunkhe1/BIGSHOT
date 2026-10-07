import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/ui/PageHeader';
import SectionHeader from '../../components/ui/SectionHeader';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Dialog from '../../components/ui/Dialog';
import {
  fetchWaitingPool,
  createSession,
} from '../../lib/api/admin';

export default function NewSession() {
  const navigate = useNavigate();

  // Waiting pool & question sets loaded from API entrypoint
  const [waitingPool, setWaitingPool] = useState([]);

  // Selected participant IDs (array of max 6 strings)
  const [selectedPlayerIds, setSelectedPlayerIds] = useState([]);
  // Warning message if trying to select a 7th player
  const [selectionWarning, setSelectionWarning] = useState('');
  // Creating room loading state
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Created room modal state
  const [createdRoom, setCreatedRoom] = useState(null);
  // Search query state for waiting pool
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch waiting pool & question sets on mount
  useEffect(() => {
    let isMounted = true;
    Promise.all([fetchWaitingPool()]).then(([pool]) => {
      if (!isMounted) return;
      if (pool) setWaitingPool(pool);
    }).catch(err => {
      console.error('Failed to load initial data:', err);
      setSelectionWarning(`Failed to load data from backend: ${err.message}`);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  // Toggle player selection
  const handleTogglePlayer = (id) => {
    setSelectionWarning('');

    if (selectedPlayerIds.includes(id)) {
      // Deselect player
      setSelectedPlayerIds((prev) => prev.filter((pid) => pid !== id));
    } else {
      // Check 6 player limit
      if (selectedPlayerIds.length >= 6) {
        setSelectionWarning('A session can have a maximum of 6 participants. Deselect a participant first to add another.');
        return;
      }
      setSelectedPlayerIds((prev) => [...prev, id]);
    }
  };

  // Get selected participant objects
  const selectedPlayers = waitingPool.filter((p) => selectedPlayerIds.includes(p.id));

  // Filter waiting pool by search query
  const filteredPool = waitingPool.filter(p =>
    p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Unresolved blockers
  const blockers = [];
  if (selectedPlayerIds.length < 4 || selectedPlayerIds.length > 6) {
    blockers.push(`Select between 4 and 6 participants (Currently: ${selectedPlayerIds.length})`);
  }

  const isReadyToCreate = blockers.length === 0;

  // Handle Create Room using createSession API entrypoint
  const handleCreateRoom = async () => {
    if (!isReadyToCreate) return;

    setIsSubmitting(true);
    try {
      const result = await createSession({
        participantIds: selectedPlayerIds,
      });

      setCreatedRoom({
        roomCode: result.roomCode,
        id: result.id,
        playerCount: selectedPlayerIds.length,
        questionSetName: 'Random Database Selection',
        seatSecrets: result.seatSecrets || [],
      });
    } catch (err) {
      let msg = err.message || 'Failed to create session. Please try again.';
      if (err.fieldErrors) {
        const details = Object.values(err.fieldErrors).join(', ');
        if (details) msg += `: ${details}`;
      }
      setSelectionWarning(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Create New Session"
        description="Configure seats, assign the Big Shot role, and freeze question rules."
      />

      {/* Grid: 2-col layout on desktop (Form 2/3, Summary 1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* ── Main Form Columns (2/3 width) ────────────────────────── */}
        <div className="lg:col-span-2 space-y-8">

          {/* Section 1: Choose 6 Players */}
          <section>
            <SectionHeader
              title={`1. Select Participants (${selectedPlayerIds.length}/6)`}
              action={
                selectedPlayerIds.length > 0 && (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setSelectedPlayerIds([]);
                      setSelectionWarning('');
                    }}
                    className="text-[13px] min-h-[36px] px-[12px]"
                  >
                    Clear selection
                  </Button>
                )
              }
            />

            <div className="mb-4">
              <input
                type="text"
                placeholder="Search by ID (e.g. P003) or Name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full min-h-[44px] px-4 py-2 bg-raised text-primary text-[15px] border border-border-control rounded-[10px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus placeholder:text-muted"
              />
            </div>

            {selectionWarning && (
              <div className="mb-4 p-[12px_16px] rounded-[10px] text-[14px] bg-warning/10 text-warning border border-warning/30 flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                  <line x1="12" y1="9" x2="12" y2="13"/>
                  <line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
                <span>{selectionWarning}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {waitingPool.length === 0 ? (
                <div className="col-span-full p-8 rounded-[12px] bg-raised border border-border-control text-center">
                  <p className="text-secondary mb-2">No participants available in the waiting pool.</p>
                  <p className="text-sm text-muted">All registered participants are currently in an active session.</p>
                </div>
              ) : filteredPool.length === 0 ? (
                <div className="col-span-full p-8 rounded-[12px] bg-raised border border-border-control text-center">
                  <p className="text-secondary">No participants found matching "{searchQuery}".</p>
                </div>
              ) : (
                filteredPool.map((player) => {
                  const isSelected = selectedPlayerIds.includes(player.id);

                  return (
                    <button
                      key={player.id}
                      type="button"
                      onClick={() => handleTogglePlayer(player.id)}
                      className={`relative p-4 rounded-[12px] text-left transition-all duration-140 border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                        isSelected
                          ? 'bg-selected border-accent text-primary shadow-[0_0_0_1px_rgba(141,223,122,0.3)]'
                          : 'bg-raised border-border-control hover:bg-hover hover:border-secondary text-primary'
                      }`}
                      aria-pressed={isSelected}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[12px] font-semibold text-muted tracking-wider">
                          {player.code}
                        </span>
                        <div
                          className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                            isSelected ? 'bg-accent border-accent text-on-accent' : 'border-border-control'
                          }`}
                        >
                          {isSelected && (
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </div>
                      </div>

                      <p className="font-semibold text-[15px] truncate">{player.name}</p>
                      <p className="text-[13px] text-muted truncate mt-0.5">{player.college}</p>
                    </button>
                  );
                })
              )}
            </div>
          </section>




        </div>

        {/* ── Right Summary Panel (1/3 width) ──────────────────────── */}
        <div className="lg:col-span-1 sticky top-6">
          <Card className="bg-panel border border-border-subtle shadow-md">
            <h3 className="font-display text-[20px] font-bold text-primary mb-4 pb-3 border-b border-border-subtle">
              Session Configuration
            </h3>

            {/* Config checklist */}
            <div className="space-y-4 text-[14px]">
              <div>
                <span className="text-[12px] font-semibold uppercase tracking-wider text-muted block mb-1">
                  Seats Assigned
                </span>
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-[18px] text-primary">
                    {selectedPlayerIds.length} / 6 Seats
                  </span>
                  <span className={selectedPlayerIds.length >= 4 && selectedPlayerIds.length <= 6 ? 'text-success font-semibold text-[13px]' : 'text-warning text-[13px]'}>
                    {selectedPlayerIds.length >= 4 && selectedPlayerIds.length <= 6 ? '✓ Ready' : 'Incomplete'}
                  </span>
                </div>
              </div>



              <div>
                <span className="text-[12px] font-semibold uppercase tracking-wider text-muted block mb-1">
                  Question Set
                </span>
                <p className="font-semibold text-accent truncate">
                  Randomized Auto Set
                </p>
                <p className="text-[11px] text-muted">7 random questions will be drawn from the database pool for this round.</p>
              </div>

              <div className="pt-3 border-t border-border-subtle">
                <span className="text-[12px] font-semibold uppercase tracking-wider text-muted block mb-1">
                  Game Rules (Frozen)
                </span>
                <ul className="text-[13px] text-secondary space-y-1">
                  <li>• 7 logical rounds</li>
                  <li>• 5 starting lives / player</li>
                  <li>• 30s deadline per question</li>
                  <li>• Dynamic Big Shot</li>
                  <li>• Lives transfer on correct read</li>
                </ul>
              </div>
            </div>

            {/* Unresolved Blockers */}
            {blockers.length > 0 && (
              <div className="mt-5 p-3 rounded-[10px] bg-warning/10 border border-warning/30">
                <p className="text-[12px] font-semibold text-warning uppercase tracking-wider mb-1">
                  Required before start:
                </p>
                <ul className="text-[13px] text-warning space-y-1">
                  {blockers.map((b, idx) => (
                    <li key={idx}>• {b}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Create Room Action */}
            <div className="mt-6">
              <Button
                variant="primary"
                onClick={() => {
                  if (!isReadyToCreate) {
                    setSelectionWarning(`Cannot create room yet: ${blockers.join(', ')}`);
                    return;
                  }
                  handleCreateRoom();
                }}
                className={`w-full text-[15px] min-h-[48px] ${!isReadyToCreate ? 'opacity-50' : ''}`}
                aria-busy={isSubmitting}
              >
                {isSubmitting ? 'Creating Room…' : 'Create Room'}
              </Button>
              <p className="text-[12px] text-muted text-center mt-2">
                Does not start gameplay immediately.
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* ── Room Created Confirmation Dialog ─────────────────────── */}
      <Dialog
        isOpen={!!createdRoom}
        onClose={() => setCreatedRoom(null)}
        title="Session Created Successfully"
      >
        {createdRoom && (
          <div className="space-y-4">
            <p className="text-secondary text-[14px]">
              Room code generated and seats reserved for {createdRoom.playerCount} participants. Distribute code and claim secrets to players.
            </p>

            <div className="p-4 rounded-[12px] bg-raised border border-border-control text-center">
              <span className="text-[12px] uppercase tracking-widest text-muted block mb-1">
                Room Code
              </span>
              <span className="font-mono text-[32px] font-bold text-accent tracking-[0.15em]">
                {createdRoom.roomCode}
              </span>
            </div>

            <div className="text-[13px] text-secondary space-y-1.5 py-2">
              <div className="flex justify-between">
                <span className="text-muted">Seats:</span>
                <span className="font-semibold text-primary">{createdRoom.playerCount} Players</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Questions:</span>
                <span className="font-semibold text-primary">{createdRoom.questionSetName}</span>
              </div>
            </div>

            <div className="mt-4 p-3 bg-panel border border-border-control rounded">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">Assigned PC Roster</h4>
              <p className="text-xs text-secondary mb-3">Participants can join using the Room Code and their Participant Code.</p>
              <div className="space-y-1 max-h-[150px] overflow-y-auto pr-2">
                {createdRoom.seatSecrets?.map(secret => (
                  <div key={secret.participantCode} className="flex justify-between items-center bg-raised p-2 rounded text-sm">
                    <span className="font-mono text-accent font-semibold">{secret.participantCode}</span>
                    <span className="font-sans font-medium text-primary">{secret.displayName || 'Player'}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <Button
                variant="primary"
                onClick={() => navigate(`/admin/sessions/${createdRoom.id}`)}
                className="w-full"
              >
                Go to Session Controller
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setCreatedRoom(null);
                  setSelectedPlayerIds([]);
                }}
                className="w-full text-secondary"
              >
                Create Another Session
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </>
  );
}
