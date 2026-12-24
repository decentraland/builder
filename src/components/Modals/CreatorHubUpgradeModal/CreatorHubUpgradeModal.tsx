import React, { useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { openModal } from 'decentraland-dapps/dist/modules/modal/actions'
import { t } from 'decentraland-dapps/dist/modules/translation/utils'
import { config } from 'config'
import UpgradeModalLayout from '../UpgradeModalLayout'
import { Props } from './CreatorHubUpgradeModal.types'
import sunsetCover from 'images/creator-hub-sunset-cover.png'
import codeIcon from 'images/creator-hub-icon-code.svg'
import previewIcon from 'images/creator-hub-icon-preview.svg'

const CREATOR_HUB_DOWNLOAD_URL = config.get('CREATOR_HUB_DOWNLOAD_URL')

const CreatorHubUpgradeModal: React.FC<Props> = ({ name, onClose, metadata }) => {
  const dispatch = useDispatch()

  const handleSkip = useCallback(() => {
    onClose()
    if (metadata?.worldName) {
      dispatch(
        openModal('WorldPermissionsModal', { worldName: metadata.worldName, isCollaboratorsTabShown: metadata.isCollaboratorsTabShown })
      )
    }
  }, [onClose, dispatch, metadata])

  const handleDownload = useCallback(() => {
    window.open(CREATOR_HUB_DOWNLOAD_URL, '_blank', 'noopener,noreferrer')
    onClose()
  }, [onClose])

  const translationPrefix =
    metadata?.variant === 'permissions' ? 'creator_hub_upgrade_modal.permissions_variant' : 'creator_hub_upgrade_modal'

  return (
    <UpgradeModalLayout
      name={name}
      cover={sunsetCover}
      featureIcons={[codeIcon, previewIcon]}
      translationPrefix={translationPrefix}
      skipLabel={t('creator_hub_upgrade_modal.skip_for_now')}
      ctaLabel={t('creator_hub_upgrade_modal.download')}
      ctaIcon="download"
      onSkip={handleSkip}
      onConfirm={handleDownload}
    />
  )
}

export default React.memo(CreatorHubUpgradeModal)
