import { randomUUID } from 'node:crypto';
import {
  Application,
  applicationProviderKey,
  type ApplicationProvider,
  type HostedApplication,
  type HostMetadata,
  type NotFoundHandler,
} from 'minahasa';
import type { VHostOptions } from './types.js';
import { VHostManager } from './vhost-manager.js';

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
  public readonly hosts: string[];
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

    const fallbackHosts = this.isDefault ? ['localhost', '127.0.0.1'] : [];
    const hostnames = [...fallbackHosts, ...rawHosts].map((host) => host.trim().toLowerCase());

    this.configuredHostname = hostnames.slice(fallbackHosts.length).find(Boolean);
    this.hosts = new Proxy(Array.from(new Set(hostnames.filter(Boolean))), {
      set: (hosts, key, value) => {
        const result = Reflect.set(hosts, key, value);
        for (const listener of this.hostChangeListeners) listener();
        return result;
      },
      deleteProperty: (hosts, key) => {
        const result = Reflect.deleteProperty(hosts, key);
        for (const listener of this.hostChangeListeners) listener();
        return result;
      },
    });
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

  protected override getHostMetadata(): HostMetadata {
    return this;
  }

  protected override getFallbackNotFoundHandler(): NotFoundHandler | null {
    return this.fallbackNotFoundHandler();
  }

  public matchesHost(hostname: string): 'exact' | 'wildcard' | 'catchall' | null {
    const target = hostname.toLowerCase();
    let best: 'exact' | 'wildcard' | 'catchall' | null = null;

    for (const pattern of this.hosts) {
      if (typeof pattern !== 'string') continue;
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
