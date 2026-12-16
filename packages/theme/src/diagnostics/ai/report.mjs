export function createReport({ site, live, full }) {
  return {
    site,
    mode: live ? 'live' : 'local',
    scope: full ? 'full' : 'sample',
    requests: 0,
    documents: 0,
    locales: [],
    checks: { webMcpRuntime: 'not tested' },
    issues: [],
    error(resource, message) {
      this.issues.push({ severity: 'error', resource, message });
    },
    warn(resource, message) {
      this.issues.push({ severity: 'warning', resource, message });
    },
    async try(resource, check) {
      try {
        return await check();
      } catch (e) {
        this.error(resource, e.message);
        return undefined;
      }
    },
    get ok() {
      return !this.issues.some((issue) => issue.severity === 'error');
    },
  };
}

export function printReport(report, json) {
  if (json) {
    return console.log(JSON.stringify(report, null, 2));
  }
  console.log('AI readiness •', report.site, report.mode, report.scope);
  console.log(
    report.requests,
    'resources •',
    report.documents,
    'documents •',
    report.locales.join(', ')
  );
  for (const [check, result] of Object.entries(report.checks)) {
    console.log(check, result);
  }
  for (const { severity, resource, message } of report.issues) {
    console.log('[' + severity + ']', resource, message);
  }
  console.log(report.ok ? 'PASS' : 'FAIL', report.issues.length, 'findings');
}
