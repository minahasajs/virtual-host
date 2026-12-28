import { randomUUID } from 'node:crypto';
import { createSecureContext, type SecureContext } from 'node:tls';
import {
  Application,
  applicationProviderKey,
  type ApplicationProvider,
  type HostedApplication,
  type HostMetadata,
  type NotFoundHandler,
} from 'minahasa';
import type { VHostOptions, VHostSSLOptions } from './types.js';
import { VHostManager } from './vhost-manager.js';

/** @internal */
export function normalizeHostname(value: string): string {
  const trimmed = value.trim().toLowerCase().replace(/\.$/, '');
  const unbracketed =
    trimmed.startsWith('[') && trimmed.endsWith(']') ? trimmed.slice(1, -1) : trimmed;
  return unbracketed.replace(/\.$/, '');
}

export class VirtualHost extends Application implements HostedApplication {
  static readonly #provider: ApplicationProvider<VirtualHost> = {
    version: 1,
    isHost(value): value is VirtualHost {
      return typeof value === 'object' && value !== null && #id in value;
    },
    createManager(hosts) {
      const manager = new VHostManager();
      for (const host of hosts) manager.add(host);
      return manager;
    },
  };

  get [applicationProviderKey](): ApplicationProvider<VirtualHost> {
    return VirtualHost.#provider;
  }

  #id: string;
  public readonly name: string;
  public readonly hosts: string[];
  public readonly ssl: Readonly<VHostSSLOptions> | undefined;
  private secureContext: SecureContext | undefined;
  private readonly hostChangeListeners = new Set<() => void>();
  /** @internal */
  public readonly configuredHostname: string | undefined;
  public readonly isDefault: boolean;
  private readonly fallbackNotFoundHandler: () => NotFoundHandler | null;

  constructor(
    options: VHostOptions = {},
    getFallbackNotFoundHandler: () => NotFoundHandler | null = () => null,
  ) {
    super(options);

    const rawHosts =
      options.host === undefined ? [] : Array.isArray(options.host) ? options.host : [options.host];
    this.isDefault = options.default ?? false;

    if (options.ssl === undefined) {
      this.ssl = undefined;
    } else if (options.ssl.enabled) {
      if (!options.ssl.cert || !options.ssl.key) {
        throw new TypeError(
          'Both "cert" and "key" must be provided when virtual host SSL is enabled.',
        );
      }
      this.ssl = Object.freeze({ ...options.ssl });
    } else {
      this.ssl = Object.freeze({ enabled: false as const });
    }

    const fallbackHosts = this.isDefault ? ['localhost', '127.0.0.1', '::1'] : [];
    const hostnames = [...fallbackHosts, ...rawHosts].map(normalizeHostname);

    this.configuredHostname = hostnames.slice(fallbackHosts.length).find(Boolean);
    this.hosts = new Proxy(Array.from(new Set(hostnames.filter(Boolean))), {
      set: (hosts, key, value) => {
        const nextValue =
          typeof key === 'string' && /^\d+$/.test(key) && typeof value === 'string'
            ? normalizeHostname(value)
            : value;
        const result = Reflect.set(hosts, key, nextValue);
        if (result) {
          for (const listener of this.hostChangeListeners) listener();
        }
        return result;
      },
      deleteProperty: (hosts, key) => {
        const result = Reflect.deleteProperty(hosts, key);
        if (result) {
          for (const listener of this.hostChangeListeners) listener();
        }
        return result;
      },
    });
    this.name = options.name ?? (this.isDefault ? 'default' : (this.hosts[0] ?? ''));
    this.fallbackNotFoundHandler = getFallbackNotFoundHandler;
    this.#id = randomUUID();
    if (!(options.autoStart ?? true)) this.setRunning(false);
  }

  get id(): string {
    return this.#id;
  }

  public setId(id: string) {
    this.#id = id;
  }

  public getSecureContext(): SecureContext | undefined {
    if (!this.ssl?.enabled) return undefined;
    if (this.secureContext) return this.secureContext;

    const { enabled: _enabled, redirectToHTTPS: _redirectToHTTPS, ...tlsOptions } = this.ssl;
    const label = this.configuredHostname ?? (this.isDefault ? '(default)' : this.#id);

    try {
      this.secureContext = createSecureContext(tlsOptions);
    } catch (error) {
      throw new Error(`Invalid SSL configuration for virtual host "${label}".`, { cause: error });
    }

    return this.secureContext;
  }

  /** @internal */
  public onHostsChanged(listener: () => void): () => void {
    this.hostChangeListeners.add(listener);
    return () => this.hostChangeListeners.delete(listener);
  }

  public start(): this {
    this.setRunning(true);
    return this;
  }

  public stop(): this {
    this.setRunning(false);
    return this;
  }

  public isSslEnabled(serverSslEnabled: boolean): boolean {
    if (!serverSslEnabled) return false;
    if (this.ssl !== undefined) return this.ssl.enabled;

    return this.isDefault;
  }

  protected override getHostMetadata(): HostMetadata {
    return this;
  }

  protected override getFallbackNotFoundHandler(): NotFoundHandler | null {
    return this.fallbackNotFoundHandler();
  }

  public matchesHost(hostname: string): 'exact' | 'wildcard' | 'catchall' | null {
    const target = normalizeHostname(hostname);
    if (!target) return null;
    let best: 'exact' | 'wildcard' | 'catchall' | null = null;

    for (const rawPattern of this.hosts) {
      if (typeof rawPattern !== 'string') continue;
      const pattern = normalizeHostname(rawPattern);
      if (!pattern) continue;
      if (pattern === target) return 'exact';

      if (pattern === '*') {
        best ??= 'catchall';
      } else if (pattern.startsWith('*.')) {
        const suffix = pattern.slice(1);

        if (target.endsWith(suffix) && target.length > suffix.length) best = 'wildcard';
      }
    }

    return best;
  }
}
