const registryOptions = ['--json', '--prefer-online', '--fetch-retries=0', '--fetch-timeout=15000'];

export function verificationReporter(record) {
  return {
    onFailure(failure) {
      (record.verificationFailures ??= []).push(failure);
    },
  };
}

export async function verifyPublishedPackage({
  name,
  version,
  tag = 'latest',
  capture,
  destination,
  log = console.log,
  onFailure = () => {},
  expected = {},
}) {
  let stage = 'tag';
  try {
    const visible = JSON.parse(
      await capture(['view', `${name}@${tag}`, 'version', ...registryOptions])
    );
    validateTag(visible, tag, version);

    stage = 'metadata';
    const metadata = JSON.parse(await capture(['view', `${name}@${version}`, ...registryOptions]));
    validateMetadata(metadata, { name, version, expected });

    stage = 'download';
    const packed = JSON.parse(
      await capture([
        'pack',
        `${name}@${version}`,
        '--ignore-scripts',
        '--pack-destination',
        destination,
        ...registryOptions,
      ])
    );
    validateDownload(packed, metadata);
    log(`[release] Registry ${tag}, metadata and tarball verified: ${name}@${version}`);
    return { ...packed[0], metadata };
  } catch (error) {
    const failure = classify(error);
    const reason = safeReason(failure.message);
    onFailure({ stage, code: failure.code, reason });
    log(`[release] Verification stopped stage=${stage} code=${failure.code}: ${reason}`);
    throw Object.assign(
      new Error(
        `Registry verification stopped for ${name}@${version}: stage=${stage} code=${failure.code}: ${reason}. ` +
          'Do not republish or sync starter. Resume read-only verification on request.',
        { cause: error }
      ),
      { code: failure.code, stage }
    );
  }
}

function validateTag(visible, tag, version) {
  if (typeof visible !== 'string') {
    throw verificationError('INVALID_RESPONSE', 'Tag version must be a string');
  }
  if (visible !== version) {
    throw verificationError('TAG_PENDING', `Tag ${tag} points to ${visible}; expected ${version}`);
  }
}

function validateMetadata(metadata, { name, version, expected }) {
  requireIdentity(metadata?.name === name, 'Registry package name mismatch');
  requireIdentity(metadata.version === version, 'Registry version mismatch');
  requireIdentity(
    typeof metadata.dist?.integrity === 'string' &&
      /^sha(?:256|384|512)-[A-Za-z0-9+/]+={0,2}$/.test(metadata.dist.integrity),
    'Registry integrity is missing or malformed'
  );
  requireIdentity(
    typeof metadata.dist?.shasum === 'string' && /^[0-9a-f]{40}$/i.test(metadata.dist.shasum),
    'Registry SHA1 is missing or malformed'
  );
  if (expected.source) {
    requireIdentity(metadata.gitHead === expected.source, 'Published source mismatch');
  }
  if (expected.integrity) {
    requireIdentity(metadata.dist.integrity === expected.integrity, 'Published integrity mismatch');
  }
  if (expected.shasum) {
    requireIdentity(metadata.dist.shasum === expected.shasum, 'Published SHA1 mismatch');
  }
}

function validateDownload(packed, metadata) {
  const { name, version } = metadata;
  requireIdentity(
    Array.isArray(packed) && packed.length === 1,
    'Expected exactly one downloaded package'
  );
  requireIdentity(
    packed[0]?.name === name && packed[0].version === version,
    'Downloaded package identity mismatch'
  );
  requireIdentity(packed[0].integrity === metadata.dist.integrity, 'Downloaded integrity mismatch');
  requireIdentity(packed[0].shasum === metadata.dist.shasum, 'Downloaded SHA1 mismatch');
}

function verificationError(code, message) {
  return Object.assign(new Error(message), { code });
}

function requireIdentity(condition, message) {
  if (!condition) {
    throw verificationError('IDENTITY_MISMATCH', message);
  }
}

function classify(error) {
  let report;
  try {
    report = JSON.parse(String(error.stdout)).error;
  } catch {
    /* Not npm JSON. */
  }
  const rawCode =
    report?.code ||
    (typeof error.code === 'string' && error.code) ||
    String(error.stderr || '').match(/(?:npm (?:error|ERR!) code|\bcode)\s+(E[A-Z0-9_]+)/)?.[1] ||
    (error instanceof SyntaxError ? 'INVALID_JSON' : 'UNKNOWN_ERROR');
  const code = /^[A-Z][A-Z0-9_]*$/.test(rawCode) ? rawCode : 'UNKNOWN_ERROR';
  return verificationError(code, report?.summary || error.message || String(error));
}

function safeReason(message) {
  return String(message)
    .replace(/(https?:\/\/)[^\s/@]+@/gi, '$1[redacted]@')
    .replace(/\b(?:npm_[A-Za-z0-9]+|Bearer\s+\S+)/gi, '[redacted]')
    .replace(/((?:token|password|_authToken|authorization)\s*[=:]\s*)[^\s&,;]+/gi, '$1[redacted]')
    .replace(/\s+/g, ' ')
    .slice(0, 400);
}
