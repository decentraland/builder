import React from 'react'
import { Button, Icon } from 'decentraland-ui'
import Modal from 'decentraland-dapps/dist/containers/Modal'
import { t } from 'decentraland-dapps/dist/modules/translation/utils'
import { Props } from './UpgradeModalLayout.types'

import styles from './UpgradeModalLayout.module.css'

const UpgradeModalLayout: React.FC<Props> = ({
  name,
  cover,
  featureIcons,
  translationPrefix,
  skipLabel,
  ctaLabel,
  ctaIcon,
  onSkip,
  onConfirm
}) => {
  const renderTip = (icon: string, index: number) => (
    <div className={styles.tip}>
      <img src={icon} alt="" className={styles.tipIcon} />
      <div className={styles.tipCopy}>
        <h4 className={styles.tipTitle}>{t(`${translationPrefix}.feature${index}.title`)}</h4>
        <p className={styles.tipDescription}>{t(`${translationPrefix}.feature${index}.description`)}</p>
      </div>
    </div>
  )

  return (
    <Modal name={name} onClose={onSkip} size="large" className={styles.modal}>
      <div className={styles.modalBody}>
        <img src={cover} alt="" className={styles.coverImage} />
        <div className={styles.contentColumn}>
          <div className={styles.header}>
            <span className={styles.badge}>{t(`${translationPrefix}.badge`)}</span>
            <div className={styles.titleGroup}>
              <h2 className={styles.title}>{t(`${translationPrefix}.title`)}</h2>
              <p className={styles.subtitle}>{t(`${translationPrefix}.subtitle`)}</p>
            </div>
          </div>

          <p className={styles.description}>
            {t(`${translationPrefix}.description`, {
              link: (content: string) => (
                <Button basic className={styles.inlineLink} onClick={onConfirm}>
                  {content}
                </Button>
              )
            })}
          </p>

          <div className={styles.whySection}>
            <h3 className={styles.whySwitch}>{t(`${translationPrefix}.why_switch`)}</h3>
            <div className={styles.tips}>
              {renderTip(featureIcons[0], 1)}
              {renderTip(featureIcons[1], 2)}
            </div>
          </div>

          <div className={styles.ctas}>
            <div className={styles.mainCtas}>
              <Button className={styles.skipButton} onClick={onSkip}>
                {skipLabel}
              </Button>
              <Button primary className={styles.ctaButton} onClick={onConfirm}>
                <Icon name={ctaIcon} />
                {ctaLabel}
              </Button>
            </div>
            <p className={styles.footerNote}>{t(`${translationPrefix}.footer_note`)}</p>
          </div>
        </div>
      </div>
    </Modal>
  )
}

export default React.memo(UpgradeModalLayout)
