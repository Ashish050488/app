/**
 * Frontend Type Definitions
 */

// ============================================================================
// User Types
// ============================================================================

export type SubscriptionStatus = 'free' | 'active' | 'past_due' | 'canceled';
export type UserTier = 'free' | 'hobby' | 'pro' | 'enterprise';

export interface User {
  id: string;
  email: string;
  tier: UserTier;
  subscriptionStatus: SubscriptionStatus;
  maxAgents: number;
  createdAt: string;
}

// ============================================================================
// Deployment Types
// ============================================================================

export type DeploymentStatus = 
  | 'idle' 
  | 'configuring' 
  | 'provisioning' 
  | 'starting' 
  | 'healthy' 
  | 'stopped' 
  | 'error'
  | 'restarting';

export interface Deployment {
  id: string;
  subdomain: string;
  status: DeploymentStatus;
  url?: string;
  autoLoginUrl?: string;
  provisioningStep?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
  lastHeartbeat?: string;
  config?: Record<string, unknown>;
}

export interface DeploymentStatusResponse {
  id: string;
  status: DeploymentStatus;
  provisioningStep?: string;
  errorMessage?: string;
  url?: string;
}

// ============================================================================
// API Types
// ============================================================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    pages?: number;
  };
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface CreateDeploymentRequest {
name: string;
  model?: string;             
  openaiApiKey?: string;      
  anthropicApiKey?: string;   
  googleApiKey?: string;
  telegramBotToken?: string;  
}

export interface DeploymentActionRequest {
  action: 'start' | 'stop' | 'restart' | 'remove';
}

// ============================================================================
// Auth Context Types
// ============================================================================

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshToken: () => Promise<void>;
}

// ============================================================================
// UI Types
// ============================================================================

export interface DeploymentCardProps {
  deployment: Deployment;
  onAction: (id: string, action: DeploymentActionRequest['action']) => void;
  isLoading?: boolean;
}

export interface CreateDeploymentFormProps {
  onSubmit: (data: CreateDeploymentRequest) => void;
  isLoading?: boolean;
}

export interface AnimatedCardProps {
  children: React.ReactNode;
  className?: string;
  layoutId?: string;
}
