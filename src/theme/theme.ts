import { applyTransparency } from '../utils.js';
import { type ChipColourway, labelTone } from './label-tone.js';

export type ThemeMode = 'light' | 'dark';

// ─── Primitive palettes ───
const gray = {
  50: '#FCFCFC',
  100: '#EEEEEE',
  150: '#e5e7eb',
  200: '#DDDDDD',
  300: '#D9D9D9',
  400: '#D0D0D0',
  500: '#9ca3af',
  600: '#6E6E6E',
  700: '#5A6375',
  900: '#111',
} as const;

const blue = {
  50: '#EFF6FF',
  100: '#dbeafe',
  200: '#91CAFF',
  300: '#87BAFF',
  400: '#3696fe',
  500: '#1777FF',
  600: '#1D4ED8',
  700: '#0758d9',
  800: '#083FBC',
} as const;

const red = {
  50: '#fff1f0',
  100: '#FFA8A6',
  300: '#ff7874',
  400: '#FF8E8E',
  500: '#FF4D4F',
  600: '#e98182',
  700: '#D9373e',
} as const;

// JSS-spreadable style fragment. Loose by design: recipes nest pseudo-selectors
// (`&:hover`) and string/number CSS values, which a stricter type can't capture
// without inviting more friction than safety it would provide.
type Recipe = { [key: string]: Recipe | string | number };

// ─── Theme interface ───
/** A rem length, so a space value can feed props that only accept rem (Popover `gap`). */
export type SpaceValue = `${number}rem`;

/** Recurses into plain objects; arrays, strings, numbers and functions are replaced whole. */
type DeepPartial<T> = T extends readonly unknown[] | ((...args: never[]) => unknown)
  ? T
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

/** What `ThemeProvider`'s `extend` takes for one mode: `Theme` with every key optional, recursively (that is what `DeepPartial<Theme>` means), merged over the library's tokens. Arrays and strings are replaced whole. Add keys of your own by augmenting `Theme`. */
export type ThemeExtension = DeepPartial<Theme>;

/**
 * The chip colourways, `theme.color.chip`: one `{ text, bg, border }` per tone, and the
 * list `ChipTone` is drawn from. Label tones name a kind of thing; status tones report a
 * state. An app adds a label tone of its own by augmenting this interface and passing the
 * colours through `ThemeProvider extend`, built with `labelTone(hue)` so they follow the
 * library's rule (see "Adding a label tone" in the theme docs).
 */
export interface ChipTones {
  /** Label tone for where an item is in a workflow the user moves it through (draft, in review, published). */
  stage: ChipColourway;
  /** @deprecated Use `stage`: the same object. Removed in 1.0. */
  status: ChipColourway;
  author: ChipColourway;
  series: ChipColourway;
  subject: ChipColourway;
  /** Label tone for a named, ordered list a thing has a place in (a reading list, a collection), as opposed to a `series` or a `subject` keyword. Built by `labelTone(120)`. */
  collection: ChipColourway;
  book: ChipColourway;
  entryType: ChipColourway;
  user: ChipColourway;
  rating: ChipColourway;
  // Quiet grey for states that carry no category (e.g. "no change"): a tint
  // of the mode's muted text colour, with text a step stronger for 4.5:1.
  neutral: ChipColourway;
  // Status tones for state, as opposed to the label tones above.
  success: ChipColourway;
  warning: ChipColourway;
  danger: ChipColourway;
  info: ChipColourway;
}

/** The token object that `useTheme` returns and `createUseStyles` passes to a style function. Every key is described in [tokens](tokens.md). */
export interface Theme {
  colorScheme: ThemeMode;
  color: {
    gray: typeof gray;
    blue: typeof blue;
    red: typeof red;
    text: {
      primary: string;
      secondary: string;
      muted: string;
      faint: string;
      onPrimary: string;
      onDanger: string;
      /** Text on a solid `warning` fill (a primary warning Button): dark, at least 4.5:1 on it in both themes. */
      onWarning: string;
      /** Error and danger text on a surface (not a fill): at least 4.5:1 on `bg.page`, `bg.card` and `bg.cardHeader`. */
      danger: string;
      /** Warning text on a surface (not a fill), such as a `warning` Button's label: at least 4.5:1 on `bg.page`, `bg.card` and `bg.cardHeader`. */
      warning: string;
      description: string;
    };
    bg: {
      page: string;
      card: string;
      cardHeader: string;
      /**
       * The rail behind a segmented control's sliding lens. Its own token, not
       * `cardHeader`, because it must read against BOTH `page` and `card` — and
       * in dark mode those sit on either side of `cardHeader`, which left the
       * rail invisible on the page.
       */
      track: string;
      /**
       * An unchecked Switch's track. Mid-grey rather than a border colour: it
       * has to hold 3:1 against `page`, `card` and `cardHeader` (the shaded
       * row a switch usually sits in) in both modes.
       */
      switchOff: string;
      input: string;
      footer: string;
      glass: string;
      glassFallback: string;
      glassActive: string;
      selected: string;
      hover: string;
      success: string;
      placeholder: string;
    };
    border: {
      default: string;
      strong: string;
      light: string;
      focus: string;
      hover: string;
      danger: string;
      glass: string;
      glassActive: string;
      faint: string;
      loading: string;
      success: string;
      section: string;
    };
    success: string;
    /** Solid warning colour for icons and accents. */
    warning: string;
    /** Solid info colour for icons and accents. */
    info: string;
    brand: {
      default: string;
      hover: string;
      active: string;
      light: string;
      outline: string;
      loading: string;
      loadingHover: string;
      loadingActive: string;
      linkHover: string;
    };
    danger: {
      default: string;
      hover: string;
      active: string;
      light: string;
      outline: string;
      loading: string;
      loadingHover: string;
      loadingActive: string;
    };
    overlay: { backdrop: string };
    /** Syntax colours for highlighted code; each reads on `bg.cardHeader` in its mode. */
    code: {
      /** Plain code and anything no token colours. */
      foreground: string;
      /** Keywords (`const`, `import`, `return`). */
      keyword: string;
      /** String and template literals. */
      string: string;
      /** Function and method names. */
      function: string;
      /** Parameters and properties. */
      parameter: string;
      /** Constants, numbers and booleans. */
      constant: string;
      /** Brackets, commas and operators. */
      punctuation: string;
      /** Comments. */
      comment: string;
      /** Links and URLs. */
      link: string;
    };
    chip: ChipTones;
  };
  space: {
    xxxs: SpaceValue;
    xxs: SpaceValue;
    xs: SpaceValue;
    sm: SpaceValue;
    md: SpaceValue;
    lg: SpaceValue;
    xl: SpaceValue;
    xxl: SpaceValue;
    xxxl: SpaceValue;
    xxxxl: SpaceValue;
    xxxxxl: SpaceValue;
  };
  radius: { sm: string; md: string; lg: string; circle: string; pill: string };
  // Intrinsic sizes of chrome that other elements must lay out around. These are
  // measured, not derived (the element's real height comes from its content), so
  // they need on-device tuning — keep the single source of truth here.
  // `floatingControlTopBase` is the odd one out: a POSITION, not a size — see
  // its definition below.
  layout: {
    navHeightMobile: string;
    modalWidth: string;
    // The width of a standalone form column (sign-in, password reset) on the
    // page background; narrower than a dialog.
    formWidth: string;
    // `Page`'s content column and its `wide` column (`StickyBar` lines up with them).
    pageWidth: string;
    pageWidthWide: string;
    controlHeight: string;
    floatingControlTopBase: string;
  };
  fontSize: {
    xxs: string;
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    xxl: string;
  };
  fontFamily: { body: string; mono: string };
  fontWeight: {
    regular: number;
    medium: number;
    semibold: number;
    bold: number;
    extrabold: number;
  };
  lineHeight: { tight: number; body: number };
  /** Tracking for small uppercase text, such as a `Chip` with `size="xs"`. */
  letterSpacing: { caps: string };
  shadow: {
    card: string;
    cardStack: string;
    hoverLift: string;
    dangerStack: string;
    warningStack: string;
    brandStack: string;
    glass: string;
    glassActive: string;
  };
  transition: { fast: string; medium: string; slide: string; slow: string; spring: string };
  zIndex: {
    behind: number;
    base: number;
    stack: { lo: number; md: number; hi: number };
    header: number;
    sticky: number;
    toast: number;
  };
  breakpoint: {
    mobile: string;
    normal: string;
  };

  // Recipes are JSS-spreadable fragments. Loose typing lets them include
  // pseudo-selectors (`&:hover`) and nested rules without fighting JSS's TS surface.
  recipe: {
    input: Recipe;
    focusRing: Recipe;
    label: Recipe;
    spinner: Recipe;
    glass: Recipe;
    glassHighlight: Recipe;
    /** The shaded field row (`bg.cardHeader`, `md` corners) a control sits in inside a card. */
    row: Recipe;
    /**
     * A block of code: `bg.cardHeader` box, mono text, scrolls sideways. For HTML not
     * rendered through `CodeBlock`/`Code`; carries the in-surface look: no dark-mode page edge.
     */
    codeBlock: Recipe;
    /**
     * A code span in running text. For HTML not rendered through `CodeBlock`/`Code`;
     * carries the in-surface look: no dark-mode page edge.
     */
    inlineCode: Recipe;
    /**
     * The `--code-*` CSS variables Shiki's css-variables theme (`variablePrefix: '--code-'`)
     * reads, set from `color.code`: spread it on a wrapper of highlighted code rendered
     * outside `CodeBlock` (which sets them itself), such as HTML from markdown.
     */
    codeColours: Recipe;
    modal: {
      dialog: Recipe;
      header: Recipe;
      footer: Recipe;
    };
    card: {
      shell: Recipe;
      header: Recipe;
      footer: Recipe;
    };
  };
}

// ─── Build defaults ───
const lightStage = {
  text: '#6d3fc0',
  bg: 'rgba(109,63,192,0.08)',
  border: 'rgba(109,63,192,0.22)',
};
// Collections (named, ordered reading lists): olive, the widest gap among the label
// hues, between subject's amber and author's green and far from series' blue.
const collection = labelTone(120);

const darkStage = {
  text: '#C9B0F2',
  bg: 'rgba(167,139,250,0.16)',
  border: 'rgba(167,139,250,0.30)',
};

function buildTheme(mode: ThemeMode): Theme {
  const lightColor: Omit<Theme['color'], 'code'> = {
    gray,
    blue,
    red,
    text: {
      primary: gray[900],
      secondary: gray[700],
      muted: gray[600],
      faint: gray[500],
      onPrimary: '#FFFFFF',
      onDanger: '#FFFFFF',
      onWarning: '#1C1917',
      danger: '#B42318',
      warning: '#A16207',
      description: '#585863',
    },
    bg: {
      page: '#F6F6F9',
      card: gray[50],
      cardHeader: gray[100],
      // Unchanged from the `cardHeader` this used to borrow: in light mode the
      // track was already a step darker than the page, so light renders as before.
      track: gray[100],
      // 3.1:1 on cardHeader, 3.4:1 on page, 3.5:1 on card.
      switchOff: '#868686',
      input: '#FFFFFF',
      footer: gray[100],
      glass: applyTransparency('#FFFFFF', 0.6),
      glassFallback: applyTransparency('#FFFFFF', 0.92),
      glassActive: applyTransparency('#FFFFFF', 0.55),
      selected: blue[100],
      // A translucent scrim, not an opaque grey: hover has to read on whatever
      // surface it lands on. The old '#f0f0f0' was lighter than the modal
      // footer (gray[100]) it was painted over, so hovering a text button
      // there produced no visible change at all.
      hover: applyTransparency('#000000', 0.07),
      success: '#f0fdf4',
      placeholder: '#d1d5db',
    },
    border: {
      default: gray[300],
      strong: gray[200],
      light: gray[150],
      focus: blue[700],
      hover: blue[200],
      danger: red[500],
      glass: applyTransparency('#000', 0.08),
      glassActive: applyTransparency('#FFFFFF', 0.7),
      faint: gray[500],
      loading: '#e6e6e6',
      success: '#bbf7d0',
      section: '#E6E6E9',
    },
    success: '#16a34a',
    warning: '#ca8a04',
    info: blue[500],
    brand: {
      default: blue[500],
      hover: blue[400],
      active: blue[700],
      light: blue[50],
      outline: blue[200],
      loading: '#73A6FF',
      loadingHover: blue[300],
      loadingActive: '#6893e7',
      linkHover: blue[300],
    },
    danger: {
      default: red[500],
      hover: red[300],
      active: red[700],
      light: red[50],
      outline: applyTransparency(red[300], 0.5),
      loading: red[400],
      loadingHover: red[100],
      loadingActive: red[600],
    },
    overlay: { backdrop: applyTransparency('#000', 0.7) },
    chip: {
      stage: lightStage,
      status: lightStage,
      author: { text: '#1a7a52', bg: 'rgba(26,122,82,0.08)', border: 'rgba(26,122,82,0.22)' },
      series: { text: '#1a5fa8', bg: 'rgba(26,95,168,0.08)', border: 'rgba(26,95,168,0.22)' },
      subject: { text: '#8a5e00', bg: 'rgba(138,94,0,0.08)', border: 'rgba(138,94,0,0.22)' },
      collection: collection.light,
      book: { text: '#0e6b7d', bg: 'rgba(14, 107, 125, 0.08)', border: 'rgba(14, 107, 125, 0.22)' },
      entryType: {
        text: '#c0415e',
        bg: 'rgba(192, 65, 94, 0.08)',
        border: 'rgba(192, 65, 94, 0.22)',
      },
      user: { text: '#a23a95', bg: 'rgba(162,58,149,0.08)', border: 'rgba(162,58,149,0.22)' },
      rating: { text: '#b5451b', bg: 'rgba(181,69,27,0.08)', border: 'rgba(181,69,27,0.22)' },
      // Text a step darker than the muted grey it is built from: muted itself
      // was 4.0:1 on its own tint over `cardHeader`, under AA at chip size.
      neutral: {
        text: '#5E5E5E',
        bg: applyTransparency(gray[600], 0.08),
        border: applyTransparency(gray[600], 0.22),
      },
      success: {
        text: '#15803d',
        bg: applyTransparency('#16a34a', 0.08),
        border: applyTransparency('#16a34a', 0.22),
      },
      warning: { text: '#854d0e', bg: 'rgba(234,179,8,0.16)', border: 'rgba(202,138,4,0.40)' },
      danger: {
        text: red[700],
        bg: applyTransparency(red[500], 0.08),
        border: applyTransparency(red[500], 0.22),
      },
      info: {
        text: blue[700],
        bg: applyTransparency(blue[500], 0.08),
        border: applyTransparency(blue[500], 0.24),
      },
    },
  };

  const darkMuted = '#9CA1AB';
  const darkColor: Omit<Theme['color'], 'code'> = {
    gray,
    blue,
    red,
    text: {
      primary: '#F5F5F7',
      secondary: '#C8CBD2',
      muted: darkMuted,
      faint: '#6E7480',
      onPrimary: '#FFFFFF',
      onDanger: '#FFFFFF',
      onWarning: '#1C1917',
      danger: red[400],
      warning: '#FDE047',
      description: '#A8ADB6',
    },
    bg: {
      page: '#242527',
      card: '#1A1B1E',
      cardHeader: '#232427',
      // A step LIGHTER than the page, not darker. This palette puts `page`
      // (#242527) above `card`/`input` (#1A1B1E), so the light-mode move —
      // recess the track below the surface — has nowhere to go in dark without
      // colliding with the lens. Raising it instead keeps the same ~8-per-channel
      // separation light mode has, in the only direction that is still free.
      track: '#2C2D31',
      // 3.3:1 on page and cardHeader, 3.7:1 on card.
      switchOff: '#6E7480',
      input: '#1A1B1E',
      footer: '#232427',
      glass: applyTransparency('#1C1C1E', 0.6),
      glassFallback: applyTransparency('#1C1C1E', 0.92),
      glassActive: applyTransparency('#2C2C2E', 0.55),
      selected: applyTransparency(blue[500], 0.24),
      hover: applyTransparency('#FFFFFF', 0.12),
      success: applyTransparency('#22C55E', 0.14),
      placeholder: '#2A2B2F',
    },
    border: {
      default: '#3A3B40',
      strong: '#48494F',
      // Lifted from #2B2C30 (1.10:1 on page), at which rules and frames vanished;
      // now about light mode's step (1.24:1 on page, 1.39:1 on card).
      light: '#333439',
      faint: '#3A3B40',
      focus: blue[400],
      hover: blue[600],
      danger: red[500],
      glass: applyTransparency('#FFFFFF', 0.12),
      glassActive: applyTransparency('#FFFFFF', 0.18),
      loading: '#34353A',
      success: applyTransparency('#22C55E', 0.4),
      section: '#2B2C30',
    },
    success: '#22C55E',
    warning: '#EAB308',
    info: blue[400],
    brand: {
      default: blue[400],
      hover: blue[300],
      active: blue[200],
      light: applyTransparency(blue[500], 0.2),
      outline: applyTransparency(blue[400], 0.45),
      linkHover: blue[200],
      loading: '#3E5A8A',
      loadingHover: blue[600],
      loadingActive: '#33507F',
    },
    danger: {
      default: red[500],
      hover: red[400],
      active: red[700],
      light: applyTransparency(red[500], 0.18),
      outline: applyTransparency(red[300], 0.5),
      loading: red[400],
      loadingHover: red[600],
      loadingActive: red[700],
    },
    overlay: { backdrop: applyTransparency('#000', 0.7) },
    chip: {
      stage: darkStage,
      status: darkStage,
      author: { text: '#7EE6B4', bg: 'rgba(52,211,153,0.16)', border: 'rgba(52,211,153,0.30)' },
      series: { text: '#8EC3F5', bg: 'rgba(96,165,250,0.16)', border: 'rgba(96,165,250,0.30)' },
      subject: { text: '#E8C879', bg: 'rgba(217,168,67,0.16)', border: 'rgba(217,168,67,0.30)' },
      collection: collection.dark,
      book: { text: '#7FD0DE', bg: 'rgba(45, 170, 190, 0.18)', border: 'rgba(45, 170, 190, 0.32)' },
      entryType: {
        text: '#E89BAC',
        bg: 'rgba(192, 65, 94, 0.18)',
        border: 'rgba(192, 65, 94, 0.32)',
      },
      user: { text: '#E7A6DA', bg: 'rgba(162,58,149,0.16)', border: 'rgba(162,58,149,0.30)' },
      rating: { text: '#F2A07B', bg: 'rgba(181,69,27,0.18)', border: 'rgba(181,69,27,0.32)' },
      // Dark chips run stronger alphas (0.16 / 0.30) than light (0.08 / 0.22).
      neutral: {
        // `text.description`, a step lighter than muted: muted was 4.47:1 on
        // its own tint over `page`, under AA at chip size.
        text: '#A8ADB6',
        bg: applyTransparency(darkMuted, 0.16),
        border: applyTransparency(darkMuted, 0.3),
      },
      success: {
        text: '#86EFAC',
        bg: applyTransparency('#22C55E', 0.16),
        border: applyTransparency('#22C55E', 0.3),
      },
      warning: { text: '#FDE047', bg: 'rgba(234,179,8,0.20)', border: 'rgba(234,179,8,0.42)' },
      danger: {
        text: red[400],
        bg: applyTransparency(red[500], 0.16),
        border: applyTransparency(red[500], 0.3),
      },
      info: {
        text: blue[300],
        bg: applyTransparency(blue[400], 0.18),
        border: applyTransparency(blue[400], 0.36),
      },
    },
  };

  const baseColor = mode === 'dark' ? darkColor : lightColor;
  const { chip, text, brand } = baseColor;
  const color: Theme['color'] = {
    ...baseColor,
    code: {
      foreground: text.primary,
      keyword: chip.stage.text,
      string: chip.author.text,
      function: chip.series.text,
      parameter: chip.subject.text,
      constant: chip.entryType.text,
      punctuation: text.secondary,
      comment: text.muted,
      link: brand.default,
    },
  };

  const space: Theme['space'] = {
    xxxs: '0.1rem',
    xxs: '0.125rem',
    xs: '0.25rem',
    sm: '0.375rem',
    md: '0.5rem',
    lg: '0.625rem',
    xl: '0.75rem',
    xxl: '1rem',
    xxxl: '1.25rem',
    xxxxl: '1.5rem',
    xxxxxl: '2rem',
  };

  const radius: Theme['radius'] = {
    sm: '4px',
    md: '8px',
    lg: '16px',
    circle: '50%',
    pill: '999px',
  };
  // The floating mobile nav capsule is ~96px tall on-device (content + padding +
  // the min bottom floor). Tune against the measured height during on-device
  // verification; page padding and bottom-docked toasts both clear it via this token.
  // modalWidth: one width for every dialog so modals read as a single system.
  // controlHeight: the shared single-line height for inputs/select/chips (~33px)
  // so form controls line up on one row. Single source of truth.
  // Where the mobile controls (back button, page actions menu) pin once the page
  // has scrolled them up to it — the `top` of the sticky row `component/page`
  // holds them in. One rule, both contexts (no iOS-unreliable display-mode
  // query): a browser tab has no top safe-area inset, so env() ~ 0 and this
  // resolves to the fixed floor (room for the frosted shadow); in standalone the
  // notch inset dominates and pins the controls below the status bar — by
  // `space.xxxxl`, not the `space.lg` it used to be: `TopFade` blurs across the
  // inset there and a control resting `space.lg` under it read as caught in the
  // blur, so the controls (and the admin picker, which keeps the same gap —
  // `router/nav-layout-style`) rest a clear step below where it ends.
  const floatingControlTopBase = `max(${space.xxxl}, calc(env(safe-area-inset-top) + ${space.xxxxl}))`;
  const layout: Theme['layout'] = {
    navHeightMobile: '96px',
    modalWidth: '500px',
    formWidth: '400px',
    pageWidth: '800px',
    pageWidthWide: '1400px',
    controlHeight: '2.0625rem',
    floatingControlTopBase,
  };
  const fontSize: Theme['fontSize'] = {
    xxs: '0.6rem',
    xs: '0.7rem',
    sm: '0.75rem',
    md: '0.875rem',
    lg: '1rem',
    xl: '1.25rem',
    xxl: '1.75rem',
  };
  const fontFamily: Theme['fontFamily'] = {
    body: 'system-ui, sans-serif',
    mono: "'Cascadia Code', 'Fira Code', monospace",
  };
  const fontWeight: Theme['fontWeight'] = {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  };
  const lineHeight: Theme['lineHeight'] = { tight: 1, body: 1.3 };
  const letterSpacing: Theme['letterSpacing'] = { caps: '0.06em' };

  const lightShadow: Theme['shadow'] = {
    card: '0 1px 3px rgba(0,0,0,0.07)',
    cardStack: `0px 2px 0px ${applyTransparency('#D9D9D9', 0.2)}`,
    hoverLift: '0 2px 8px rgba(0,0,0,0.15)',
    dangerStack: `0px 2px 0px ${applyTransparency('#FF4D4F', 0.1)}`,
    warningStack: `0px 2px 0px ${applyTransparency('#CA8A04', 0.1)}`,
    brandStack: `0px 2px 0px ${applyTransparency('#1777FF', 0.2)}`,
    glass: `0 8px 32px ${applyTransparency('#000', 0.12)}`,
    glassActive: `0 2px 6px ${applyTransparency('#000', 0.12)}`,
  };

  const darkShadow: Theme['shadow'] = {
    card: '0 1px 3px rgba(0,0,0,0.5)',
    cardStack: `0px 2px 0px ${applyTransparency('#000', 0.4)}`,
    hoverLift: '0 2px 8px rgba(0,0,0,0.6)',
    dangerStack: `0px 2px 0px ${applyTransparency('#000', 0.4)}`,
    warningStack: `0px 2px 0px ${applyTransparency('#000', 0.4)}`,
    brandStack: `0px 2px 0px ${applyTransparency('#000', 0.4)}`,
    glass: `0 8px 32px ${applyTransparency('#000', 0.5)}`,
    glassActive: `0 2px 6px ${applyTransparency('#000', 0.5)}`,
  };

  const shadow: Theme['shadow'] = mode === 'dark' ? darkShadow : lightShadow;

  const transition: Theme['transition'] = {
    fast: '0.1s ease-in',
    medium: '0.2s ease-in',
    slide: '0.2s ease-out',
    slow: '0.3s linear',
    spring: '0.35s cubic-bezier(0.4, 0, 0.2, 1)',
  };

  const zIndex: Theme['zIndex'] = {
    behind: -1,
    base: 1,
    stack: { lo: 1, md: 2, hi: 3 },
    header: 10,
    sticky: 1000,
    toast: 9999,
  };

  const breakpoint: Theme['breakpoint'] = {
    mobile: '@media (max-width: 640px)',
    normal: '@media (min-width: 641px)',
  };

  const recipe: Theme['recipe'] = {
    input: {
      fontFamily: fontFamily.body,
      // Match the select controls (0.80rem); without this, inputs fall back to the
      // smaller browser default and look inconsistent next to selects/chips.
      fontSize: '0.80rem',
      // Restore the 16px floor on mobile: this class-level font-size otherwise
      // out-specifies the global `input` rule and would let iOS auto-zoom on
      // focus. See global-styles.ts.
      [breakpoint.mobile]: { fontSize: '16px' },
      outlineWidth: '2px',
      outlineStyle: 'solid',
      outlineColor: 'transparent',
      backgroundColor: color.bg.input,
      borderColor: color.border.default,
      borderStyle: 'solid',
      borderWidth: '1px',
      borderRadius: radius.md,
      padding: space.md,
      '-webkit-appearance': 'none',
      '&:hover': { borderColor: color.border.hover },
      '&:focus': { borderColor: color.border.focus },
      '&$danger': { borderColor: color.border.danger },
    },
    focusRing: {
      outlineWidth: '2px',
      outlineStyle: 'solid',
      outlineColor: 'transparent',
    },
    label: {
      fontWeight: fontWeight.semibold,
      fontSize: fontSize.md,
      color: color.text.muted,
      display: 'block',
      // Text-grade red (`text.danger`, 4.5:1 on every surface): `danger.default` is about 2.8:1 on the shaded row.
      '&$danger': { color: color.text.danger },
    },
    spinner: {
      animation: 'theme-rotation 1s infinite linear',
      height: '1em',
      width: '1em',
    },
    glass: {
      backgroundColor: color.bg.glass,
      backdropFilter: 'blur(20px) saturate(180%)',
      '-webkit-backdrop-filter': 'blur(20px) saturate(180%)',
      borderStyle: 'solid',
      borderWidth: '1px',
      borderColor: color.border.glass,
      boxShadow: shadow.glass,
      '@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))': {
        backgroundColor: color.bg.glassFallback,
      },
    },
    glassHighlight: {
      backgroundColor: color.bg.glassActive,
      borderStyle: 'solid',
      borderWidth: '1px',
      borderColor: color.border.glassActive,
      boxShadow: shadow.glassActive,
    },
    row: {
      backgroundColor: color.bg.cardHeader,
      borderRadius: radius.md,
      padding: `${space.md} ${space.lg} ${space.md} ${space.sm}`,
    },
    codeBlock: {
      margin: 0,
      padding: space.xl,
      overflowX: 'auto',
      fontFamily: fontFamily.mono,
      fontSize: fontSize.md,
      lineHeight: 1.5,
      borderRadius: radius.md,
      backgroundColor: color.bg.cardHeader,
    },
    inlineCode: {
      fontFamily: fontFamily.mono,
      fontSize: '0.875em',
      padding: `0 ${space.xxs}`,
      borderRadius: radius.sm,
      backgroundColor: color.bg.cardHeader,
      overflowWrap: 'break-word',
    },
    codeColours: {
      '--code-foreground': color.code.foreground,
      '--code-token-keyword': color.code.keyword,
      '--code-token-string': color.code.string,
      '--code-token-string-expression': color.code.string,
      '--code-token-function': color.code.function,
      '--code-token-parameter': color.code.parameter,
      '--code-token-constant': color.code.constant,
      '--code-token-punctuation': color.code.punctuation,
      '--code-token-comment': color.code.comment,
      '--code-token-link': color.code.link,
    },
    modal: {
      dialog: {
        cursor: 'default',
        fontFamily: fontFamily.body,
        fontSize: fontSize.lg,
        fontStyle: 'normal',
        letterSpacing: 'normal',
        lineHeight: lineHeight.body,
        textTransform: 'none',
        wordBreak: 'normal',
        overflowWrap: 'break-word',
        borderRadius: radius.lg,
        border: 'none',
        padding: 0,
        // A hand-made useModal dialog scrolls as a whole under the height cap;
        // Modal overrides this so only its body scrolls.
        overflowX: 'hidden',
        overflowY: 'auto',
        // Capped at every width, from its own margins (100px top + 50px bottom).
        maxHeight: 'calc(100dvh - 150px)',
        // One shared width for every modal; the maxWidth keeps it inside a
        // narrow viewport (the auto side-margins then center it).
        width: layout.modalWidth,
        maxWidth: `calc(100vw - ${space.xxl} * 2)`,
        marginTop: '100px',
        marginLeft: 'auto',
        marginRight: 'auto',
        marginBottom: '50px',
        outline: 'none',
        '&::backdrop': {
          backgroundColor: color.overlay.backdrop,
          backdropFilter: 'blur(2px) saturate(0%)',
        },
        [breakpoint.mobile]: {
          marginTop: `calc(${space.xxxxxl} + env(safe-area-inset-top))`,
          marginBottom: `calc(${space.xxxxxl} + env(safe-area-inset-bottom))`,
          maxHeight: `calc(100dvh - ${space.xxxxxl} * 2 - env(safe-area-inset-top) - env(safe-area-inset-bottom))`,
        },
      },
      header: {
        fontWeight: fontWeight.semibold,
        fontSize: fontSize.xl,
        padding: space.xxl,
      },
      footer: {
        backgroundColor: color.bg.footer,
        borderTopStyle: 'solid',
        borderTopColor: color.border.strong,
        borderTopWidth: '1px',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'end',
        gap: space.md,
        paddingTop: space.xl,
        paddingBottom: space.xl,
        paddingLeft: space.xl,
        paddingRight: space.xl,
      },
    },
    card: {
      shell: {
        backgroundColor: color.bg.card,
        borderRadius: radius.lg,
        borderStyle: 'solid',
        borderWidth: '1px',
        borderColor: color.border.strong,
        overflow: 'hidden',
        boxShadow: shadow.cardStack,
      },
      header: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: `${space.md} ${space.xl}`,
        backgroundColor: color.bg.cardHeader,
        borderBottomStyle: 'solid',
        borderBottomWidth: '1px',
        borderBottomColor: color.border.strong,
        userSelect: 'none',
        '-webkit-user-select': 'none',
      },
      footer: {
        backgroundColor: color.bg.footer,
        borderTopStyle: 'solid',
        borderTopColor: color.border.strong,
        borderTopWidth: '1px',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'end',
        gap: space.md,
        paddingTop: space.xl,
        paddingBottom: space.xl,
        paddingLeft: space.xl,
        paddingRight: space.xl,
      },
    },
  };

  return {
    colorScheme: mode,
    color,
    space,
    radius,
    layout,
    fontSize,
    fontFamily,
    fontWeight,
    lineHeight,
    letterSpacing,
    shadow,
    transition,
    zIndex,
    breakpoint,
    recipe,
  };
}

export const lightTheme: Theme = buildTheme('light');
export const darkTheme: Theme = buildTheme('dark');
export const defaultTheme: Theme = lightTheme;
