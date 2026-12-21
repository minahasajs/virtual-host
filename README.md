# @minahasa.js/virtual-host

Virtual host management for [Minahasa.js](https://www.npmjs.com/package/minahasa). Version `0.0.1` supports `minahasa` `^0.0.13 || 0.0.14`.

[Documentation](https://minahasajs.bintvn.com/guide/virtual-host-management) · [Changelog](./CHANGELOG.md) · [npm](https://www.npmjs.com/package/@minahasa.js/virtual-host)

[![npm version](https://img.shields.io/npm/v/@minahasa.js/virtual-host.svg?style=flat-square)](https://www.npmjs.com/package/@minahasa.js/virtual-host)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](./LICENSE)

Public APIs may change between `0.x` releases.

Run this command once the exact versions are available on npm. For candidate archives, install the matching core and plugin tarballs in the same command and keep any transport versions shown here.

```sh
npm install --strict-peer-deps --save-exact minahasa@0.0.14 "@minahasa.js/virtual-host@0.0.1"
```

```ts
import { Minahasa } from 'minahasa';
import { VirtualHost, VHostManager } from '@minahasa.js/virtual-host';

const fallback = new VirtualHost({ default: true });
const api = new VirtualHost({ host: ['api.example.test', 'api.internal.test'] });

fallback.get('/', (_request, response) => response.json({ host: 'default' }));
api.get('/', (_request, response) => response.json({ host: 'api' }));

const manager = new VHostManager();
manager.add(fallback);
manager.add(api);

const server = new Minahasa({ port: 3000 }, manager);
await server.listen();
```

For CLI applications, import `VirtualHost` from this package and export `defineApp({ vhosts: { fallback, api } })` from `minahasa`; the CLI manages the listener.

Exactly one default host is required at startup. Matching uses exact aliases first, then the first registered matching wildcard, `*`, and finally the default host. Wildcards such as `*.example.test` match subdomains, not the parent domain.

Add or remove hosts with `manager.add()`, `manager.create()`, `manager.delete()`, or `manager.clear()`. Changes to a host's `hosts` aliases affect subsequent lookups. Use `host.stop()` and `host.start()` to change its availability; a selected stopped host returns HTTP 503. After `clear()`, requests return HTTP 404.

For released CLI commands with core 0.0.14, install `@minahasa.js/cli` separately. Use a regular dependency when production runs `minahasa start`; otherwise a dev dependency is sufficient. The repository example uses the unreleased global CLI workflow; see the [migration preview](https://github.com/bintvn/minahasa/blob/main/docs/next/global-cli.md). This plugin retains its core peer requirement.
