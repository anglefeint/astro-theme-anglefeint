import { createReader } from './transport.mjs';
import { createReport, printReport } from './report.mjs';
import { discover, sitemap } from './discovery.mjs';
import { inspectIndexes } from './indexes.mjs';
import { diagnosticLimits, projectOptions } from './options.mjs';

const USAGE = 'Usage: astro-theme doctor ai [--live] [--full] [--json]';

export async function diagnose({
  site,
  dir,
  locales = [],
  languages = {},
  ard = false,
  web = false,
  live = false,
  full = false,
  settings = {},
}) {
  const limits = diagnosticLimits(settings, full);
  const options = { site, dir, ard, web, live, full, ...limits };
  const report = createReport(options);
  const read = await createReader(options, report);
  const context = { ...options, languages, report, read, alternates: new Map() };
  context.urls = await report.try('/robots.txt', () => sitemap(context));
  const skillLinks = await report.try('/', () => discover(context));

  await inspectIndexes(context, locales, skillLinks);
  return report;
}

export async function runAi(args, root = process.cwd()) {
  const json = args.includes('--json');
  try {
    if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
      return console.log(USAGE);
    }
    if (
      args.some((arg) => !['--live', '--full', '--json'].includes(arg)) ||
      new Set(args).size !== args.length
    ) {
      throw new Error(USAGE);
    }

    const options = await projectOptions(root, args);
    const report = await diagnose(options);
    printReport(report, json);
    if (!report.ok) {
      process.exitCode = 1;
    }
  } catch (error) {
    if (!json) {
      throw error;
    }
    console.log(
      JSON.stringify({ ok: false, issues: [{ severity: 'error', message: error.message }] })
    );
    process.exitCode = 1;
  }
}
