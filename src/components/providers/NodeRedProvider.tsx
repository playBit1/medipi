/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import nodeRedService from '@/lib/nodeRed';
import { LiveDispenser } from '@/types/dispenser';

// Define the context type
type NodeRedContextType = {
  dispensers: LiveDispenser[];
  isLoading: boolean;
  error: string | null;
  refreshDispensers: () => Promise<void>;
  syncSchedules: (dispenserId: string, schedules: any[]) => Promise<any>;
  scanForDispensers: () => Promise<any>;
};

// Create the context
const NodeRedContext = createContext<NodeRedContextType | undefined>(undefined);

// Custom hook to use the context
export const useNodeRed = () => {
  const context = useContext(NodeRedContext);
  if (!context) {
    throw new Error('useNodeRed must be used within a NodeRedProvider');
  }
  return context;
};

// Provider component
export const NodeRedProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [dispensers, setDispensers] = useState<LiveDispenser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Function to refresh dispensers
  const refreshDispensers = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await nodeRedService.getDispensers();
      setDispensers(data.items || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to fetch dispensers'
      );
      console.error('Error fetching dispensers:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initialize data and WebSocket connection
  useEffect(() => {
    // Fetch initial data
    refreshDispensers();

    // Subscribe to WebSocket updates for dispensers
    const unsubscribe = nodeRedService.subscribe('dispensers', (data) => {
      if (Array.isArray(data)) {
        setDispensers(data);
      }
    });

    // Cleanup
    return () => {
      unsubscribe();
      nodeRedService.disconnectWebSocket();
    };
  }, [refreshDispensers]);

  // Expose all functionality through context
  const contextValue: NodeRedContextType = {
    dispensers,
    isLoading,
    error,
    refreshDispensers,
    syncSchedules: async (
      dispenserId: string,
      schedules: any[]
    ): Promise<any> => {
      try {
        setIsLoading(true);
        return await nodeRedService.syncSchedules(dispenserId, schedules);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to sync schedules'
        );
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    scanForDispensers: async () => {
      try {
        setIsLoading(true);
        const result = await nodeRedService.scanForDispensers();
        // After scanning, refresh the dispenser list
        setTimeout(() => refreshDispensers(), 2000);
        return result;
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to scan for dispensers'
        );
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
  };

  return (
    <NodeRedContext.Provider value={contextValue}>
      {children}
    </NodeRedContext.Provider>
  );
};

export default NodeRedProvider;
