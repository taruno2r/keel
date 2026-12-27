import type { Meta, StoryObj } from '@storybook/react-vite'
import { effectStyles } from '../../tokens/generated/tokens'
import { Code, MeasureTable, Section } from './TokenDisplay'
import { coverage } from './coverage'
import { tokensFor } from './tokenUtils'

const [, stylePrefix] = coverage.shadow.styles
const shadows = effectStyles.filter((s) => s.figmaName.startsWith(stylePrefix))

const meta = {
  title: 'Foundations/Shadow',
  // Not a component, so it stays out of the component manifest agents read.
  tags: ['!manifest'],
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

/** Figma effect styles “Shadow/*”, built from the “Shadow” collection and the Accent shadow colour. */
export const Shadow: Story = {
  render: () => (
    <>
      <Section
        title="Shadows"
        description="Figma effect styles “Shadow/sm”, “Shadow/md” and “Shadow/lg”, from lowest to highest. sm sits just above the page, md floats over content, lg sits over everything. Colour: --keel-color-shadow-default (Accent)."
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--keel-spacing-10x)', padding: 'var(--keel-spacing-6x) 0' }}>
          {shadows.map((s) => (
            <figure key={s.cssVar} style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 'var(--keel-spacing-4x)' }}>
              <div
                data-testid={s.cssVar}
                style={{
                  width: 200,
                  height: 120,
                  borderRadius: 'var(--keel-border-radius-lg)',
                  background: 'var(--keel-color-surface-page)',
                  boxShadow: `var(${s.cssVar})`,
                }}
              />
              <figcaption style={{ display: 'flex', flexDirection: 'column', gap: 'var(--keel-spacing-1x)' }}>
                <Code>{s.cssVar}</Code>
                <span style={{ color: 'var(--keel-color-text-secondary)' }}>{s.figmaName}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>
      <Section title="Shadow parts" description="Figma collection “Shadow”. The Y offset and blur each shadow style is bound to. X offset and spread are 0.">
        <MeasureTable
          items={tokensFor(coverage.shadow.parts)}
          visual={(v) => <div style={{ width: `var(${v})`, height: 16, background: 'var(--keel-color-element-accent)', borderRadius: 2 }} />}
        />
      </Section>
    </>
  ),
}
