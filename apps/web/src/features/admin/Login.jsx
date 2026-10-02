import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthGuard';
import Field from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const emailRef = useRef(null);
  
  const from = location.state?.from?.pathname || '/admin';

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      // Generic failure message as per spec
      setError('Invalid email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-canvas p-6">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-display font-bold text-primary mb-2">Organizer Login</h1>
        <p className="text-secondary text-sm">Sign in to manage your event</p>
      </div>
      
      <Card className="w-full max-w-[420px] p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {error && (
            <div className="p-3 bg-danger/10 border border-danger/20 rounded-lg text-danger text-sm font-semibold text-center">
              {error}
            </div>
          )}
          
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
          
          <div className="mt-2">
            <Button 
              type="submit" 
              variant="primary" 
              className="w-full justify-center"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : 'Sign in'}
            </Button>
          </div>
        </form>
        
        <div className="mt-6 pt-6 border-t border-border-subtle text-center text-sm text-secondary">
          <p>Need access? Contact your event administrator to provision an account.</p>
        </div>
      </Card>
    </div>
  );
}
