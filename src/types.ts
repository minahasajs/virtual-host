import type { ApplicationOptions, NotFoundHandler, SSLEnabled, SSLDisabled } from 'minahasa';

export type VHostSSLOptions =
  | Omit<SSLEnabled, 'port' | 'redirectStatusCode'>
  | Omit<SSLDisabled, 'port' | 'redirectStatusCode'>;

export type VHostOptions = ApplicationOptions & {
  /**
   * Name of Virtual Host. Default to host of first host on host array.
   */
  name?: string;
  /**
   * Array of domain/alias (support '*.example.com' or '*')
   */
  host?: string | string[];
  /**
   * Fallback to default vhost
   * @type {boolean}
   * @default false
   */
  default?: boolean;
  /**
   * Auto start vHost
   * @type {boolean}
   * @default true
   */
  autoStart?: boolean;
  ssl?: VHostSSLOptions;
};

export type VHostManagerOptions = {
  defaultXPoweredBy?: string | false;
  defaultHosts?: string[];
  getFallbackNotFoundHandler?: () => NotFoundHandler | null;
};
