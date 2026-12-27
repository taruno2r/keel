import type { Preview } from '@storybook/react-vite'
import { withThemeByDataAttribute } from '@storybook/addon-themes'
import { themes } from '../src/tokens/generated/tokens'
import '../src/tokens/index.css'
import { commitNumberControls } from './commitNumberControls'

commitNumberControls()

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    // Canvas background comes from the theme tokens, not the backgrounds addon.
    backgrounds: { disable: true },
    options: {
      // Introduction, Foundations, Components (by group: what each component is for), then Prototypes (Overview
      // first). Anything not listed, like each component inside its group or each prototype, is alphabetical.
      storySort: {
        method: 'alphabetical',
        order: ['Introduction', 'Foundations', ['Primitives', 'Accent', 'Typography', 'Spacing', 'Border', 'Interactive', 'Motion', 'Shadow', 'Icons'], 'Components', ['Actions', 'Forms', 'Navigation', 'Feedback', 'Overlays', 'Content', 'Building blocks'], 'Prototypes', ['Overview', '*']],
      },
    },
    a11y: {
      // 'error': any axe violation fails the story's test, and so fails CI. A story that needs an exception sets
      // its own parameters.a11y, with a comment saying why.
      test: 'error',
    },
  },
  decorators: [
    // Toolbar theme switcher. Sets <html data-theme="..."> to one of the
    // modes of the Figma "Accent" collection (generated into tokens.ts).
    withThemeByDataAttribute({
      themes: Object.fromEntries(themes.map((t) => [t[0].toUpperCase() + t.slice(1), t])),
      defaultTheme: 'Default',
      attributeName: 'data-theme',
    }),
  ],
}

export default preview
