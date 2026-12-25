import { fileURLToPath } from 'node:url';
import { defineConfig, passthroughImageService } from 'astro/config';
import mdx from '@astrojs/mdx';
import { unified } from '@astrojs/markdown-remark';
import { remarkBodyTitle, remarkFigures } from './src/lib/remark-post.mjs';

// Code blocks: the same night as the page. Text --ink-2, commands and keywords lime, strings a cooler
// green, numbers warm, comments quiet. The three literals are the .tok-* colours in global.css.
const codeTheme = {
  name: 'horizon',
  type: 'dark',
  fg: 'var(--ink-2)',
  bg: 'var(--surface)',
  colors: {
    'editor.foreground': 'var(--ink-2)',
    'editor.background': 'var(--surface)'
  },
  tokenColors: [
    {
      scope: ['comment', 'punctuation.definition.comment', 'string.quoted.docstring.multi'],
      settings: { foreground: 'var(--muted)' }
    },
    {
      scope: [
        'keyword',
        'storage.type',
        'storage.modifier',
        'entity.name.function',
        'support.function',
        'entity.name.command',
        'entity.name.tag',
        'support.type.property-name',
        'punctuation.definition.template-expression',
        'markup.heading'
      ],
      settings: { foreground: 'var(--accent)' }
    },
    {
      scope: [
        'string',
        'punctuation.definition.string',
        'markup.inline.raw',
        'markup.fenced_code',
        'meta.link.inline.markdown'
      ],
      settings: { foreground: '#9fd8b4' }
    },
    {
      scope: ['constant.numeric', 'constant.language', 'constant.character', 'support.constant'],
      settings: { foreground: '#ffd98a' }
    },
    {
      // Shell arguments and flags read as plain text, so a command line stays calm.
      scope: ['string.unquoted.argument', 'constant.other.option', 'variable', 'variable.parameter', 'meta.property-name'],
      settings: { foreground: 'var(--ink-2)' }
    },
    {
      scope: ['punctuation', 'keyword.operator', 'meta.brace'],
      settings: { foreground: 'var(--muted)' }
    },
    { scope: ['markup.italic', 'emphasis'], settings: { fontStyle: 'italic' } },
    { scope: ['markup.bold', 'strong'], settings: { fontStyle: 'bold' } }
  ]
};

export default defineConfig({
  site: 'https://techdufus.com',
  output: 'static',
  integrations: [mdx()],
  // Astro 7 defaults to JSX whitespace rules, which glue words together in templates written for HTML's.
  compressHTML: true,
  // Pictures ship as they are, so the build doesn't need sharp, which some clean installs can't set up.
  image: { service: passthroughImageService() },
  build: {
    // Keep component/page CSS in cacheable files instead of repeating it inside every page's HTML.
    inlineStylesheets: 'never'
  },
  markdown: {
    processor: unified({ remarkPlugins: [remarkBodyTitle, remarkFigures] }),
    syntaxHighlight: 'shiki',
    shikiConfig: {
      theme: codeTheme,
      wrap: false
    }
  },
  vite: {
    build: {
      // Vite's own default browsers. Left out, its minifier drops prefixes autoprefixer adds for them.
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4']
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    }
  }
});
