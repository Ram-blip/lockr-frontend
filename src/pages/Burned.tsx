import { useLocation, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Button from '../components/Button';

interface BurnedState {
  reason: 'expired' | 'views' | 'burned';
  receiptId?: string;
}

export default function Burned() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state as BurnedState) || { reason: 'burned' };

  const reasonMessages = {
    expired: {
      title: 'Expired',
      description: 'Time limit exceeded.',
      status: 'EXPIRED',
    },
    views: {
      title: 'View Limit',
      description: 'Maximum views reached.',
      status: 'BURNED',
    },
    burned: {
      title: 'Burned',
      description: 'Destroyed after viewing.',
      status: 'BURNED',
    },
  };

  const message = reasonMessages[state.reason];

  return (
    <Layout>
      <div className="max-w-md mx-auto text-center py-10">
        <div className="mb-10">
          <div className="text-red-600 text-2xl mb-4">×</div>
          <h2 className="text-sm uppercase tracking-widest text-slate-900 mb-1">
            {message.title}
          </h2>
          <p className="text-xs text-slate-600">
            {message.description}
          </p>
        </div>

        <div className="border border-slate-200 bg-white text-left">
          <div className="px-4 py-3 border-b border-dashed border-slate-200 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-wide text-slate-700">Record</div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                #{state.receiptId || 'N/A'}
              </div>
            </div>
            <span className="text-[10px] uppercase tracking-widest text-slate-500">
              {message.status}
            </span>
          </div>
          <div className="px-4 py-2">
            <div className="flex justify-between items-baseline py-1.5 text-xs">
              <span className="text-slate-500 uppercase tracking-wide">Status</span>
              <span className="text-right text-slate-900">
                {state.reason === 'expired' ? 'Expired' : 'Destroyed'}
              </span>
            </div>
            <div className="flex justify-between items-baseline py-1.5 text-xs">
              <span className="text-slate-500 uppercase tracking-wide">Reason</span>
              <span className="text-right text-slate-900">
                {state.reason === 'expired'
                  ? 'TTL exceeded'
                  : state.reason === 'views'
                  ? 'View limit'
                  : 'Burn after read'}
              </span>
            </div>
            <div className="flex justify-between items-baseline py-1.5 text-xs">
              <span className="text-slate-500 uppercase tracking-wide">Time</span>
              <span className="text-right text-slate-900">
                {new Date().toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-10">
          <Button onClick={() => navigate('/create')} className="text-xs uppercase tracking-widest">
            + New Secret
          </Button>
        </div>

        <p className="mt-8 text-[10px] text-slate-500">
          Data permanently deleted. Cannot be recovered.
        </p>
      </div>
    </Layout>
  );
}
