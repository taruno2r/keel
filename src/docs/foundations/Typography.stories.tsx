import type { Meta, StoryObj } from '@storybook/react-vite'
import { Code, MeasureTable, Section, TokenTable } from './TokenDisplay'
import { coverage } from './coverage'
import { td, tokensFor } from './tokenUtils'
import { textStyles } from '../../tokens/generated/tokens'

const SAMPLE = 'The quick brown fox'

// The bound variables of a text style's `font` value, in order: weight, size, line height, family.
const boundVars = (value: string) => [...value.matchAll(/var\((--keel-[a-z0-9-]+)\)/g)].map((m) => m[1])

const meta = {
  title: 'Foundations/Typography',
  // Not a component, so it stays out of the component manifest agents read.
  tags: ['!manifest'],
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Figma text styles, and the collection “Typography” they're built from. */
export const Typography: Story = {
  render: () => (
    <>
      <Section
        title="Text styles"
        description="Figma text styles, synced with the variables. Each one is a font value (font: var(--keel-typography-heading-h1)) built from a font family and weight (Primitives) and a font size and line height (Typography), and a class that applies the whole style. Headings h1 to h6 use Heading H1 to H6 by default, and the page's body text is Body/Medium."
      >
        <TokenTable head={['Style', 'Variable and class', 'Tokens', 'Sample']}>
          {textStyles.map((s) => (
            <tr key={s.figmaName}>
              <td style={{ ...td, whiteSpace: 'nowrap' }}>{s.figmaName.replace(/^Typography\//, '')}</td>
              <td style={{ ...td, whiteSpace: 'nowrap' }}>
                <div><Code>{s.cssVar}</Code></div>
                <div><Code>{`.${s.className}`}</Code></div>
              </td>
              <td style={{ ...td, whiteSpace: 'nowrap' }}>
                {boundVars(s.value).map((cssVar) => (
                  <div key={cssVar}><Code>{cssVar}</Code></div>
                ))}
                {s.textDecoration && <div><Code>{`text-decoration: ${s.textDecoration}`}</Code></div>}
              </td>
              <td style={td}>
                <span className={s.className}>{SAMPLE}</span>
              </td>
            </tr>
          ))}
        </TokenTable>
      </Section>
      <Section title="Font size" description="Figma collection “Typography”.">
        <MeasureTable
          items={tokensFor(coverage.typography.fontSize)}
          visual={(v) => <span style={{ fontFamily: 'var(--keel-typography-font-family-sans)', fontSize: `var(${v})`, lineHeight: 1.2, whiteSpace: 'nowrap' }}>Aa</span>}
        />
      </Section>
      <Section title="Line height" description="Figma collection “Typography”.">
        <MeasureTable
          items={tokensFor(coverage.typography.lineHeight)}
          visual={(v) => <div style={{ width: 16, height: `var(${v})`, background: 'var(--keel-color-element-accent)', borderRadius: 2 }} />}
        />
      </Section>
    </>
  ),
}
