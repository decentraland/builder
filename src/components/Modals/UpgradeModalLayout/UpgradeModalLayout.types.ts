export type Props = {
  name: string
  cover: string
  featureIcons: [string, string]
  /** Key that holds the badge, title, subtitle, description, why_switch, feature1, feature2 and footer_note texts. */
  translationPrefix: string
  skipLabel: string
  ctaLabel: string
  ctaIcon: 'download' | 'external'
  onSkip: () => void
  onConfirm: () => void
}
