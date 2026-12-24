import React, { useCallback, useEffect } from 'react'
import { getAnalytics } from 'decentraland-dapps/dist/modules/analytics/utils'
import { t } from 'decentraland-dapps/dist/modules/translation/utils'
import cover from 'images/creators-website-cover.jpg'
import checkIcon from 'images/creators-website-icon-check.svg'
import collectionsIcon from 'images/creators-website-icon-collections.svg'
import UpgradeModalLayout from '../UpgradeModalLayout'
import { CreatorsWebsiteModalMetadata, CreatorsWebsiteScreen, Props } from './CreatorsWebsiteModal.types'

const CREATORS_WEBSITE_URLS: Record<CreatorsWebsiteScreen, string> = {
  collections: 'https://decentraland.org/create/collections',
  curation: 'https://decentraland.org/create/curation'
}

const track = (event: string, screen: CreatorsWebsiteScreen) => {
  try {
    getAnalytics()?.track(event, { screen })
  } catch {
    // A failing tracker must not leave the modal without working buttons.
  }
}

const CreatorsWebsiteModal: React.FC<Props> = ({ name, onClose, metadata }) => {
  const { screen }: CreatorsWebsiteModalMetadata = metadata

  useEffect(() => {
    track('Show Creators Website Modal', screen)
  }, [screen])

  const handleSkip = useCallback(() => {
    track('Skip Creators Website Modal', screen)
    onClose()
  }, [onClose, screen])

  const handleConfirm = useCallback(() => {
    track('Click Creators Website Modal', screen)
    window.open(CREATORS_WEBSITE_URLS[screen], '_blank', 'noopener,noreferrer')
    onClose()
  }, [onClose, screen])

  return (
    <UpgradeModalLayout
      name={name}
      cover={cover}
      featureIcons={[checkIcon, collectionsIcon]}
      translationPrefix="creators_website_modal"
      skipLabel={t('creators_website_modal.skip')}
      ctaLabel={t('creators_website_modal.cta')}
      ctaIcon="external"
      onSkip={handleSkip}
      onConfirm={handleConfirm}
    />
  )
}

export default React.memo(CreatorsWebsiteModal)
