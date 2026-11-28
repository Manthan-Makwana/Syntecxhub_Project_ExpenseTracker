import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { NotFoundIllustration } from '../components/illustrations/FinanceIllustrations';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-lg py-12">
      <Card>
        <div className="py-6 text-center">
          <NotFoundIllustration className="mx-auto mb-4 h-32 w-44" />
          <span className="inline-flex rounded-md border border-[#E4E7EC] bg-[#F9FAFB] px-2.5 py-1 text-xs font-semibold text-[#667085] dark:border-[#233040] dark:bg-[#0B1117]">
            Error 404
          </span>
          <h2 className="mt-3 text-xl font-semibold text-[#182230] dark:text-[#F1F5F9]">
            Page not found
          </h2>
          <p className="mt-2 text-sm text-[#667085] dark:text-[#94A3B8]">
            The Spendwise URL you requested does not match any active page or financial view.
          </p>
          <Button className="mt-5" onClick={() => navigate('/dashboard')}>
            <ArrowLeft size={15} />
            Return to Dashboard
          </Button>
        </div>
      </Card>
    </div>
  );
}
