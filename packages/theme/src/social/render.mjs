import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import satori from 'satori';
import sharp from 'sharp';
import { WIDTH, HEIGHT } from './model.mjs';

const require = createRequire(import.meta.url);
let font;
let background;
let fragmentBackground;
function div(children, style) {
  return {
    type: 'div',
    props: { children, style: { display: 'flex', ...style } },
  };
}

function shorten(text, limit) {
  const chars = Array.from(
    new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text),
    (s) => s.segment
  );
  return chars.length > limit ? chars.slice(0, limit - 1).join('') + '…' : text;
}

export function socialTemplate({ title, author, site, showCredits = true }) {
  const displayTitle = shorten(title, 120);
  const length = Array.from(displayTitle).length;
  const fontSize = titleFontSize(length);
  const fadeStart = titleFadeStart(displayTitle, fontSize);
  return div(
    [
      div('', {
        position: 'absolute',
        right: 0,
        top: 0,
        width: WIDTH,
        height: HEIGHT,
        // Long titles can extend over the artwork; protect their contrast without
        // shrinking the illustration or changing the title/author hierarchy.
        backgroundImage: `linear-gradient(180deg, #080f1c60 0%, #080f1cbf ${fadeStart}%, #080f1c00 ${fadeStart + 9}%)`,
      }),
      div(
        [
          div('', { width: 10, height: 10, backgroundColor: '#80deea', marginRight: 16 }),
          div(shorten(site, 38), { fontSize: 24, color: '#a3c5dc' }),
        ],
        { alignItems: 'center' }
      ),
      div(displayTitle, {
        fontSize,
        lineHeight: 1.32,
        color: '#edf6ff',
        width: 1020,
        maxHeight: 350,
        overflow: 'hidden',
        wordBreak: 'break-word',
        marginTop: 42,
      }),
      div(
        [
          div(shorten(author, 32), { fontSize: 23, color: '#a5b9d0' }),
          div(
            [
              ...(showCredits
                ? [div('Theme by Anglefeint', { fontSize: 18, color: '#a3b8cc', marginBottom: 8 })]
                : []),
              div('', {
                width: 150,
                height: 3,
                backgroundImage: 'linear-gradient(90deg, #78dce8, #9981e8)',
              }),
            ],
            { flexDirection: 'column', alignItems: 'flex-end' }
          ),
        ],
        {
          position: 'absolute',
          left: 72,
          right: 72,
          bottom: 55,
          paddingTop: 22,
          borderTop: '1px solid #728db83a',
          alignItems: 'center',
          justifyContent: 'space-between',
        }
      ),
    ],
    {
      width: WIDTH,
      height: HEIGHT,
      padding: '55px 72px',
      position: 'relative',
      flexDirection: 'column',
      fontFamily: 'Noto',
      overflow: 'hidden',
    }
  );
}

export async function renderSocialImage(data) {
  font ??= readFile(
    require.resolve('@anglefeint/astro-theme/assets/theme/social/NotoSansCJKsc-Regular.otf')
  );
  const fragment = data.kind === 'fragment';
  if (fragment) {
    fragmentBackground ??= readFile(
      require.resolve('@anglefeint/astro-theme/assets/theme/social/fragment-space-v12.webp')
    );
  } else {
    background ??= readFile(
      require.resolve('@anglefeint/astro-theme/assets/theme/social/network-core.webp')
    );
  }
  const svg = await satori(fragment ? fragmentTemplate(data) : socialTemplate(data), {
    width: WIDTH,
    height: HEIGHT,
    fonts: [{ name: 'Noto', data: await font, weight: 400, style: 'normal' }],
  });
  const result = sharp(await (fragment ? fragmentBackground : background)).composite([
    { input: Buffer.from(svg) },
  ]);
  if (fragment) {
    return result.jpeg({ quality: 88, chromaSubsampling: '4:4:4' }).toBuffer();
  }
  return result.png({ compressionLevel: 7, adaptiveFiltering: true }).toBuffer();
}

// Keep the right-hand temple clear. Satori clamps the final line using the bundled font.
export function fragmentTemplate({ title, text, author, site, label, date, showCredits = true }) {
  const main = title || text;
  const length = Array.from(main).length;
  const size = fragmentFontSize(length);
  const excerpt = title ? text : '';
  function lines(value, fontSize, count, color) {
    return div(value, {
      display: 'block',
      width: 640,
      fontSize,
      color,
      lineHeight: 1.35,
      lineClamp: count,
      wordBreak: 'break-word',
      whiteSpace: 'pre-wrap',
    });
  }
  return div(
    [
      div(shorten(site, 22) + '   /   ' + shorten(label, 10), { fontSize: 24, color: '#91e5ff' }),
      div(
        [
          lines(main, size, excerpt ? 2 : 4, '#f5f8ff'),
          ...(excerpt ? [div('', { height: 16 }), lines(excerpt, 36, 3, '#d0ddfc')] : []),
        ],
        { flexDirection: 'column', height: 390, justifyContent: 'center' }
      ),
      div(shorten(author, 28) + '   ·   ' + date, { fontSize: 23, color: '#c3d4ef' }),
      ...(showCredits
        ? [
            div('Theme by Anglefeint', {
              position: 'absolute',
              bottom: 54,
              right: 64,
              fontSize: 18,
              color: '#bdc9ea',
            }),
          ]
        : []),
    ],
    {
      width: WIDTH,
      height: HEIGHT,
      padding: '54px 64px',
      position: 'relative',
      flexDirection: 'column',
      justifyContent: 'space-between',
      fontFamily: 'Noto',
      backgroundImage: 'linear-gradient(90deg, #04091c99 0%, #04091c88 52%, #04091c00 73%)',
    }
  );
}

function titleFontSize(length) {
  if (length > 65) {
    return 44;
  }
  return length > 35 ? 56 : 70;
}

function fragmentFontSize(length) {
  if (length <= 14) {
    return 68;
  }
  return length <= 34 ? 56 : 48;
}

function titleFadeStart(displayTitle, fontSize) {
  // Estimate visual width rather than character count: CJK glyphs take more
  // space than Latin letters. Keep the artwork vivid below the reading area.
  const units = Array.from(displayTitle).reduce(
    (sum, char) =>
      sum +
      (/\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Hangul}/u.test(char)
        ? 1
        : 0.6),
    0
  );
  const rows = Math.max(1, Math.ceil((units * fontSize) / 1020));
  return Math.min(77, Math.ceil(((129 + rows * fontSize * 1.32) / HEIGHT) * 100));
}
