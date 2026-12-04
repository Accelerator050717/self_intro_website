import { describe, expect, it } from 'vitest';
import {
  aboutCopy, education, experiences, featuredProjects, profile, projects, resumeProjects,
  workProjects, type Lang,
} from '../src/data/content';
import { siteContact } from '../src/data/site-config';

const languages: Lang[] = ['en', 'zh'];
const retained = ['goldencamp', 'context-ai', 'yunxinyi', 'ml-pipeline', 'admin-modernization', 'registry-integrity'];
const added = ['overcooked-ai', 'backtoit', 'course-survival-pack', 'checkers-ai', 'search-engine', 'canvas-submission'];

function body(slug: string, lang: Lang) {
  const project = workProjects.find(item => item.slug === slug)!;
  return [project.description[lang], ...project.sections[lang].flatMap(section => section.paragraphs)].join(' ');
}

describe('public portfolio content', () => {
  it('keeps published detail addresses and the independent homepage and résumé selections', () => {
    const slugs = workProjects.map(project => project.slug);
    expect([...slugs].sort()).toEqual([...retained, ...added].sort());
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(projects).toBe(workProjects);
    expect(featuredProjects.map(project => project.slug)).toEqual(['overcooked-ai', 'backtoit', 'context-ai', 'goldencamp']);
    expect(resumeProjects.length).toBeGreaterThan(0);
    expect(resumeProjects.length).toBeLessThan(workProjects.length);
    for (const selection of [featuredProjects, resumeProjects]) {
      expect(new Set(selection).size).toBe(selection.length);
      expect(selection.every(project => workProjects.includes(project))).toBe(true);
    }
  });

  it.each(workProjects)('$slug has localized text, a described cover and a traceable workflow', project => {
    expect(project.categories.length).toBeGreaterThan(0);
    expect(project.categories.every(category => ['ai', 'software', 'experiments'].includes(category))).toBe(true);
    expect(project.tech.length).toBeGreaterThan(0);
    expect(project.color).toMatch(/^#[0-9a-f]{6}$/i);
    for (const lang of languages) {
      for (const field of ['title', 'shortTitle', 'description', 'status', 'kind', 'coverAlt'] as const) {
        expect(project[field][lang].trim(), `${project.slug}.${field}.${lang}`).not.toBe('');
      }
      expect(project.sections[lang].length).toBeGreaterThanOrEqual(2);
      for (const section of project.sections[lang]) {
        expect(section.title.trim()).not.toBe('');
        expect(section.paragraphs.length).toBeGreaterThan(0);
        expect(section.paragraphs.every(text => text.trim().length > 0)).toBe(true);
      }
      expect(project.workflow[lang].length).toBeGreaterThanOrEqual(3);
      expect(project.links.every(item => item.label[lang].trim().length > 0)).toBe(true);
    }
    expect(project.workflow.zh.every(step => /[\u4e00-\u9fff]/.test(step))).toBe(true);
    expect(project.links.every(({ href }) => href.startsWith('https://github.com/Accelerator050717/'))).toBe(true);
  });

  it('uses the same public contact, graduation month and internship dates across languages', () => {
    expect(profile.name).toEqual({ en: 'Mingyang Yu', zh: '余明阳' });
    expect(profile.email).toBe(siteContact.email);
    expect(siteContact.mailto).toBe('mailto:yumin050717@gmail.com');
    expect(profile.github).toBe('https://github.com/Accelerator050717');
    expect(education.expected.en).toContain('March 2027');
    expect(education.expected.zh).toContain('2027 年 3 月');
    expect(experiences.map(experience => experience.period.en)).toEqual(['Jul–Sep 2026', 'Jul–Sep 2025']);
    expect(experiences.map(experience => experience.role.en)).toEqual([
      'AI Engineer Intern · Software Department', 'Software Engineer Intern · Strategy Algorithms',
    ]);
    expect(education.coursework.en).toMatch(/PageRank.*PixelCopter/);
    expect(aboutCopy.en.join(' ')).toContain(education.school.en);
    expect(aboutCopy.zh.join(' ')).toContain(education.school.zh);
  });

  it('distinguishes DQN evidence, released extension scope and team results', () => {
    expect(body('overcooked-ai', 'en')).toMatch(/teammates developed the PPO policies and the earlier three-network DQN/);
    expect(body('overcooked-ai', 'en')).toMatch(/20 paired starts[\s\S]*50 fresh seeds/);
    expect(body('overcooked-ai', 'zh')).toContain('400 步');
    expect(body('backtoit', 'en')).toMatch(/v0\.1[\s\S]*v0\.2b research prototype/);
    expect(body('checkers-ai', 'en')).toMatch(/team placed fourth out of 128/);
    expect(body('search-engine', 'en')).toMatch(/55,393 documents[\s\S]*20 queries/);
    expect(body('canvas-submission', 'en')).toContain('co-authored three personas');
  });

  it('preserves the internship and historical research boundaries', () => {
    const patient = workProjects.find(project => project.slug === 'yunxinyi')!;
    expect(body(patient.slug, 'en')).toMatch(/whole mini-program client/);
    expect(body(patient.slug, 'en')).toMatch(/V1[\s\S]*Bluetooth Low Energy/);
    expect(body(patient.slug, 'en')).toMatch(/V2[\s\S]*read-only/);
    expect(body(patient.slug, 'zh')).toContain('整个微信小程序客户端');
    expect(patient.workflow.en.join(' ')).not.toMatch(/control|measure|bluetooth/i);
    expect(body('ml-pipeline', 'zh')).toMatch(/五个[\s\S]*30%[\s\S]*历史模拟/);
    expect(body('goldencamp', 'en')).toMatch(/native Windows processes/);
    for (const slug of ['context-ai', 'yunxinyi', 'admin-modernization', 'registry-integrity']) {
      const project = workProjects.find(item => item.slug === slug)!;
      expect(project.status).toEqual({ en: 'Internship project', zh: '实习项目' });
      expect(project.links).toEqual([]);
    }
    expect(JSON.stringify(workProjects)).not.toMatch(/ice playground|冰积木游乐场/i);
  });
});
