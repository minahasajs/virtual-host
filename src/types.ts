import type { ApplicationOptions, NotFoundHandler } from 'minahasa';

export type VHostOptions = ApplicationOptions & {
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
};

export type VHostManagerOptions = {
  defaultXPoweredBy?: string | false;
  defaultHosts?: string[];
  getFallbackNotFoundHandler?: () => NotFoundHandler | null;
};
