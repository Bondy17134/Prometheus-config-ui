import { apiClient } from './client';
import type {
  PrometheusConfig,
  ConfigSummary,
  Job,
  Target,
  NodeTarget,
  WindowsTarget,
  BlackboxTarget,
  ThreeCXTarget,
  FortigateTarget,
  ValidationResult,
  ApiResponse,
} from './types';

// Config endpoints
export const configApi = {
  getConfig: () => apiClient.get<PrometheusConfig>('/config'),
  getSummary: () => apiClient.get<ConfigSummary>('/config/summary'),
  getJobs: () => apiClient.get<Job[]>('/jobs'),
  getJob: (jobName: string) => apiClient.get<Job>(`/jobs/${jobName}`),
};

// Target endpoints
export const targetApi = {
  // All targets
  getAllTargets: () => apiClient.get<{
    node: any[];
    windows: any[];
    blackbox: any[];
  }>('/targets/all'),

  // Node targets
  getNodeTargets: () => apiClient.get<Target[]>('/targets/node'),
  addNodeTarget: (target: NodeTarget) =>
    apiClient.post<ApiResponse<Target>>('/targets/node', target),
  updateNodeTarget: (id: number, target: NodeTarget) =>
    apiClient.put<ApiResponse<Target>>(`/targets/node/${id}`, target),
  deleteNodeTarget: (id: number) =>
    apiClient.delete<ApiResponse<void>>(`/targets/node/${id}`),

  // Windows targets
  getWindowsTargets: () => apiClient.get<Target[]>('/targets/windows'),
  addWindowsTarget: (target: WindowsTarget) =>
    apiClient.post<ApiResponse<Target>>('/targets/windows', target),
  updateWindowsTarget: (id: number, target: WindowsTarget) =>
    apiClient.put<ApiResponse<Target>>(`/targets/windows/${id}`, target),
  deleteWindowsTarget: (id: number) =>
    apiClient.delete<ApiResponse<void>>(`/targets/windows/${id}`),

  // Blackbox targets
  getBlackboxTargets: () => apiClient.get<string[]>('/targets/blackbox'),
  addBlackboxTarget: (target: BlackboxTarget) =>
    apiClient.post<ApiResponse<void>>('/targets/blackbox', target),
  updateBlackboxTarget: (index: number, target: BlackboxTarget) =>
    apiClient.put<ApiResponse<void>>(`/targets/blackbox/${index}`, target),
  deleteBlackboxTarget: (index: number) =>
    apiClient.delete<ApiResponse<void>>(`/targets/blackbox/${index}`),

  // 3CX targets
  get3CXTargets: () => apiClient.get<Target[]>('/targets/3cx'),
  add3CXTarget: (target: ThreeCXTarget) =>
    apiClient.post<ApiResponse<Target>>('/targets/3cx', target),
  delete3CXTarget: (id: number) =>
    apiClient.delete<ApiResponse<void>>(`/targets/3cx/${id}`),

  // Fortigate targets
  getFortigateTargets: () => apiClient.get<Target[]>('/targets/fortigate'),
  addFortigateTarget: (target: FortigateTarget) =>
    apiClient.post<ApiResponse<Target>>('/targets/fortigate', target),
  deleteFortigateTarget: (id: number) =>
    apiClient.delete<ApiResponse<void>>(`/targets/fortigate/${id}`),
};

// Validation endpoint
export const validationApi = {
  validateConfig: (config: any) =>
    apiClient.post<ValidationResult>('/validate', config),
};

// Health check
export const healthApi = {
  check: () => apiClient.get<{ status: string; version?: string }>('/health'),
};
