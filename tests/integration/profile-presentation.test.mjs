import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source = path => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

test('mobile navigation has explicit open state and closes on selected destination', () => {
  const navbar = source('src/features/navigation/components/navbar.tsx');
  assert.match(navbar, /<Sheet\s+open=\{mobileOpen\}\s+onOpenChange=\{setMobileOpen\}/);
  assert.match(navbar, /onClick=\{\(\) => setMobileOpen\(false\)\}/);
  assert.match(navbar, /aria-current=\{pathname === resumeHref \? "page" : undefined\}/);
});

test('print resume keeps a neutral readable document regardless of web theme', () => {
  const resume = source('src/app/(public)/resume/page.tsx');
  assert.match(resume, /print-resume/);
  assert.match(resume, /data-print-hidden/);
  const styles = source('src/app/(public)/resume/resume.module.css');
  assert.match(styles, /@media print/);
  assert.match(styles, /--foreground:\s*#111/);
  assert.match(styles, /--muted-foreground:\s*#444/);
});
