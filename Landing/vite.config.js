import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { copyFileSync, mkdirSync } from 'node:fs';

const pages = ['index', 'Narasi', 'buku', 'Track', 'artwork', 'store', 'project', 'partnership', 'baca'];

// Skrip situs adalah skrip biasa (bukan modul) supaya situs tetap bisa dibuka langsung dari file.
// Plugin kecil ini menyalinnya ke dist saat build (Vite tidak menyalin skrip non-modul sendiri).
const skripBiasa = ['data.js', 'script.js', 'baca.js', 'store.js', 'assets/vendor/epub.min.js', 'assets/vendor/jszip.min.js'];
const copyPlainScripts = {
  name: 'copy-plain-scripts',
  closeBundle() {
    mkdirSync('dist/assets/vendor', { recursive: true });
    skripBiasa.forEach((f) => copyFileSync(f, `dist/${f}`));
  }
};

export default defineConfig({
  plugins: [copyPlainScripts],
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(__dirname, `${p}.html`)]))
    }
  }
});
