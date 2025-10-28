import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { StrategyResponse } from '../types/strategy';
import { generateStrategy } from '../lib/strategyEngine';

interface StrategyContextValue {
  strategy: StrategyResponse | null;
  isGenerating: boolean;
  generate: (brief: string) => Promise<void>;
  update: (strategy: StrategyResponse) => void;
  reset: () => void;
}

const StrategyContext = createContext<StrategyContextValue | undefined>(undefined);

export function StrategyProvider({ children }: { children: React.ReactNode }) {
  const [strategy, setStrategy] = useState<StrategyResponse | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generate = useCallback(async (brief: string) => {
    setIsGenerating(true);
    try {
      // simulate thoughtful processing delay for UX
      await new Promise((resolve) => setTimeout(resolve, 400));
      const output = generateStrategy(brief);
      setStrategy(output);
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const update = useCallback((next: StrategyResponse) => {
    setStrategy(next);
  }, []);

  const reset = useCallback(() => {
    setStrategy(null);
  }, []);

  const value = useMemo(
    () => ({
      strategy,
      isGenerating,
      generate,
      update,
      reset,
    }),
    [generate, isGenerating, reset, strategy, update],
  );

  return <StrategyContext.Provider value={value}>{children}</StrategyContext.Provider>;
}

export function useStrategy() {
  const context = useContext(StrategyContext);
  if (!context) {
    throw new Error('useStrategy must be used within a StrategyProvider');
  }
  return context;
}
