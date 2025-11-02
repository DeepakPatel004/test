import React from 'react';
import { Badge } from './badge';
import { Card, CardContent } from './card';
import { Eye, Clock, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

interface BlockchainStatusProps {
  txHash?: string;
  verifiedAt?: Date;
  status?: string;
}

export function BlockchainStatus({ txHash, verifiedAt, status }: BlockchainStatusProps) {
  if (!txHash) return null;

  return (
    <Card className="mt-4">
      <CardContent className="pt-4">
        <h4 className="text-sm font-semibold mb-2">Blockchain Verification</h4>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={status === 'verified' ? 'bg-blockchain-verified' : 'bg-blockchain'}>
              {status === 'verified' ? (
                <CheckCircle2 className="h-3 w-3 mr-1" />
              ) : (
                <Clock className="h-3 w-3 mr-1" />
              )}
              {status || 'Pending'}
            </Badge>
          </div>
          {verifiedAt && (
            <div className="text-xs text-muted-foreground">
              Verified at: {format(new Date(verifiedAt), 'PPp')}
            </div>
          )}
          <div className="text-xs">
            <a
              href={`https://sepolia.etherscan.io/tx/${txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-primary hover:underline"
            >
              <Eye className="h-3 w-3" />
              View on Blockchain
            </a>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}