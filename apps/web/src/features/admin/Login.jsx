import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthGuard';
import Field from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

export default function Login() {
  const [mode, setMode] = useState('organizer'); // 'organizer' | 'adminkey'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login, loginWithAdminKey } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const emailRef = useRef(null);
  const keyRef = useRef(null);
  
  const from = location.state?.from?.pathname || '/admin';

  useEffect(() => {
    if (mode === 'organizer') {
      emailRef.current?.focus();
    } else {
      keyRef.current?.focus();
    }
  }, [mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      if (mode === 'organizer') {
        await login(email, password);
      } else {
        await loginWithAdminKey(adminKey);
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError(mode === 'organizer' ? 'Invalid email or password.' : 'Invalid admin key.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-canvas p-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-display font-bold text-primary mb-2">Host & Admin Console</h1>
        <p className="text-secondary text-sm">Sign in to control rooms, manage questions, and oversee the live tournament</p>
      </div>
      
      <Card className="w-full max-w-[420px] p-8">
        {/* Mode Tabs */}
        <div className="flex bg-panel border border-border-subtle rounded-lg p-1 mb-6">
          <button
            type="button"
            onClick={() => { setMode('organizer'); setError(''); }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded transition-colors ${
              mode === 'organizer'
                ? 'bg-accent text-canvas shadow-sm font-bold'
                : 'text-secondary hover:text-primary'
            }`}
          >
            Organizer Login
          </button>
          <button
            type="button"
            onClick={() => { setMode('adminkey'); setError(''); }}
            className={`flex-1 py-1.5 text-xs font-semibold rounded transition-colors ${
              mode === 'adminkey'
                ? 'bg-accent text-canvas shadow-sm font-bold'
                : 'text-secondary hover:text-primary'
            }`}
          >
            Master Admin Key
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {error && (
            <div className="p-3 bg-danger/10 border border-danger/20 rounded-lg text-danger text-sm font-semibold text-center">
              {error}
            </div>
          )}
          
          {mode === 'organizer' ? (
            <>
              <Field 
                label="Email Address" 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                ref={emailRef}
              />
              
              <div className="relative">
                <Field 
                  label="Password" 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-[34px] text-xs font-semibold text-secondary hover:text-primary transition-colors focus:outline-none"
                  tabIndex="-1"
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>
            </>
          ) : (
            <Field 
              label="Master Admin Key" 
              type="password"
              placeholder="Enter ADMIN_KEY"
              value={adminKey}
              onChange={(e) => setAdminKey(e.target.value)}
              required
              autoComplete="off"
              ref={keyRef}
            />
          )}
          
          <div className="mt-2">
            <Button 
              type="submit" 
              variant="primary" 
              className="w-full justify-center"
              disabled={isLoading}
            >
              {isLoading ? 'Authenticating...' : mode === 'organizer' ? 'Sign in' : 'Authenticate with Key'}
            </Button>
          </div>
        </form>
        
        <div className="mt-6 pt-6 border-t border-border-subtle text-center text-xs text-secondary">
          <p>Technitude Big Shot • Event Administration & Live Control</p>
        </div>
      </Card>
    </div>
  );
}
