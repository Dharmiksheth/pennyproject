'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb, Loader2, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getFinancialInsights } from '@/app/actions';
import type { Transaction } from '@/lib/types';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

type FinancialInsightsProps = {
  transactions: Transaction[];
};

type Insight = {
  title: string;
  description: string;
}

export default function FinancialInsights({ transactions }: FinancialInsightsProps) {
  const [isLoading, setIsLoading] = React.useState(false);
  const [insights, setInsights] = React.useState<Insight[] | null>(null);
  const [summary, setSummary] = React.useState<string | null>(null);
  const { toast } = useToast();

  const handleGetInsights = async () => {
    setIsLoading(true);
    setInsights(null);
    setSummary(null);

    const result = await getFinancialInsights(transactions);
    
    setIsLoading(false);
    if (result.success) {
      setSummary(result.insights.summary);
      setInsights(result.insights.tips);
    } else {
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: result.error,
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Financial Insights</CardTitle>
        <CardDescription>Get personalized tips based on your spending.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {isLoading && (
          <div className="flex items-center justify-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}
        {!isLoading && insights && (
          <div className="space-y-4">
            <Alert>
              <Sparkles className="h-4 w-4" />
              <AlertTitle>Spending Summary</AlertTitle>
              <AlertDescription>{summary}</AlertDescription>
            </Alert>
            <h4 className="font-semibold">Personalized Tips</h4>
            <ul className="space-y-2">
              {insights.map((insight, index) => (
                 <li key={index} className="flex items-start gap-3">
                    <Lightbulb className="h-5 w-5 mt-1 text-yellow-500 flex-shrink-0" />
                    <div>
                        <p className="font-medium">{insight.title}</p>
                        <p className="text-sm text-muted-foreground">{insight.description}</p>
                    </div>
                 </li>
              ))}
            </ul>
          </div>
        )}
         {!isLoading && !insights && (
            <div className="text-center text-sm text-muted-foreground p-4">
                Click the button to generate your financial insights.
            </div>
         )}
      </CardContent>
      <CardFooter>
        <Button onClick={handleGetInsights} disabled={isLoading} className="w-full bg-accent hover:bg-accent/90">
          {isLoading ? 'Analyzing...' : 'Get Insights'}
          {!isLoading && <Sparkles className="ml-2 h-4 w-4" />}
        </Button>
      </CardFooter>
    </Card>
  );
}
