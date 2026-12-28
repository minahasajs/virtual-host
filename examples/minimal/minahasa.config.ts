import { defineConfig } from 'minahasa';
import { readFile } from 'node:fs/promises';

export default defineConfig({
  port: 80,
  host: '0.0.0.0',
  cluster: {
    workers: 2,
  },
  ssl: {
    enabled: true,
    cert: await readFile('C:\\mkcert\\localhost+2.pem'),
    key: await readFile('C:\\mkcert\\localhost+2-key.pem'),
  },
});
