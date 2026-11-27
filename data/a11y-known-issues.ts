/**
 * Accessibility issues that exist in the third-party demo site and cannot be fixed by us.
 * They are attached to the HTML report and annotated on the test, but do not fail the build;
 * any rule NOT listed here (including every WCAG 2.1 A/AA rule) fails the test, so regressions are caught.
 * Baseline recorded from a real axe-core 4.x scan of the live site.
 */
export interface KnownA11yIssue {
  ruleId: string;
  reason: string;
}

const noH1: KnownA11yIssue = {
  ruleId: 'page-has-heading-one',
  reason:
    'Best practice: the page has no <h1>; the logo and title are styled <div>/<span> elements.',
};

export const knownA11yIssues: Record<'login' | 'inventory', KnownA11yIssue[]> = {
  login: [
    noH1,
    {
      ruleId: 'region',
      reason: 'Best practice: the login logo sits outside any landmark (<header>/<main>).',
    },
  ],
  inventory: [noH1],
};
