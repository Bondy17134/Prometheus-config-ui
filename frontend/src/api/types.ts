// Common types for API requests and responses

export interface Target {
  targets: string[];
  labels: {
    hostname: string;
    client?: string;
    [key: string]: string | undefined;
  };
}

export interface Job {
  job_name: string;
  scrape_interval?: string;
  scrape_timeout?: string;
  metrics_path?: string;
  scheme?: string;
  static_configs?: {
    targets: string[];
    labels?: Record<string, string>;
  }[];
  file_sd_configs?: {
    files: string[];
  }[];
  relabel_configs?: any[];
}

export interface PrometheusConfig {
  global: {
    scrape_interval: string;
    evaluation_interval: string;
    scrape_timeout: string;
  };
  scrape_configs: Job[];
  alerting?: any;
  rule_files?: string[];
}

export interface ConfigSummary {
  total_jobs: number;
  total_targets: number;
  jobs: {
    name: string;
    target_count: number;
    scrape_interval?: string;
  }[];
}

export interface NodeTarget {
  hostname: string;
  ip_address: string;
  port: number;
  client: string;
  connection_type?: string;
  primary_backup?: string;
}

export interface WindowsTarget {
  hostname: string;
  ip_address: string;
  port: number;
  client: string;
  connection_type?: string;
  primary_backup?: string;
}

export interface BlackboxTarget {
  link_name: string;
  ip_address: string;
  client_name?: string;
  connection_type?: string;
  primary_backup?: string;
}

// Constants for dropdown options
export const CONNECTION_TYPES = ['5G', '4G', 'NBN', 'Fiber', 'ADSL', 'Ethernet'] as const;
export const PRIMARY_BACKUP_OPTIONS = ['Primary', 'Backup'] as const;

export interface ThreeCXTarget {
  hostname: string;
  display_name: string;
  port: number;
  detailed: boolean;
}

export interface FortigateTarget {
  ip_address: string;
  port: number;
  hostname: string;
  client: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings?: string[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}
