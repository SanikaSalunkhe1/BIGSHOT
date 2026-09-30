import Field from '../../components/ui/Field';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { useNavigate } from 'react-router-dom';

export default function Join() {
  const navigate = useNavigate();
  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <Card className="w-full max-w-[480px]">
        <h1 className="text-2xl font-display font-bold mb-6">Enter your assigned room</h1>
        <div className="space-y-5">
          <Field label="Room Code" placeholder="e.g. ALPHA" />
          <Field label="Participant Code" placeholder="e.g. P001" />
          <Field label="Entry Key" type="password" helper="Get your participant code and entry key from the host." />
          <Button className="w-full mt-4" onClick={() => navigate('/play/DEMO01')}>Join room</Button>
        </div>
      </Card>
    </div>
  );
}
