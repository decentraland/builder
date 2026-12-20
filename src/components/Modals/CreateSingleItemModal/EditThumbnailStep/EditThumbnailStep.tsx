import * as React from 'react'
import { SocialEmoteAnimation } from '@dcl/schemas/dist/dapps/preview/social-emote-animation'
import { ModalNavigation, Row, Button, Loader } from 'decentraland-ui'
import { AnimationControls, EmoteControls, TranslationControls, WearablePreview, ZoomControls } from 'decentraland-ui2'
import { t } from 'decentraland-dapps/dist/modules/translation/utils'
import { isErrorWithMessage } from 'decentraland-dapps/dist/lib/error'
import Modal from 'decentraland-dapps/dist/containers/Modal'
import ErrorMessage from 'components/ItemImport/ErrorMessage'
import { CustomErrorWithTitle } from 'modules/item/errors'
import { Props, State } from './EditThumbnailStep.types'
import { EmoteDataADR74 } from '@dcl/schemas/dist/platform/item/emote'
import './EditThumbnailStep.css'

export default class EditThumbnailStep extends React.PureComponent<Props, State> {
  state: State = {
    blob: this.props.blob,
    previewController: this.props.wearablePreviewController,
    hasBeenUpdated: false,
    socialEmote: undefined,
    error: undefined
  }

  handleFileLoad = async () => {
    const { hasBeenUpdated } = this.state
    const controller = WearablePreview.createController('preview')
    let length: number
    try {
      length = await controller.emote.getLength()
    } catch (error) {
      // The preview didn't answer (e.g. "Request timeout for getLength"). This is called from the
      // preview's onLoad, so a rejection here went unhandled. handleSave falls back to a fresh controller.
      console.warn('Could not get the emote length from the thumbnail preview:', error)
      return
    }
    // the emotes are being loaded twice, this is a workaround to just use the 2nd time
    if (length > 0 && hasBeenUpdated) {
      this.setState({ previewController: controller })
    }
  }

  handleSave = async () => {
    const { onSave } = this.props
    this.setState({ error: undefined })
    try {
      // If the preview never answered getLength, no controller was stored: use one bound to the current preview.
      const previewController = this.state.previewController ?? WearablePreview.createController('preview')
      await previewController.emote.pause()
      const screenshot = await previewController.scene.getScreenshot(1024, 1024)
      onSave(screenshot)
    } catch (error) {
      // The preview can fail to answer (e.g. its getScreenshot request times out). Show it instead of
      // leaving an unhandled rejection and a Save button that silently does nothing.
      this.setState({
        error: new CustomErrorWithTitle(
          t('create_single_item_modal.error.unexpected_error.title'),
          isErrorWithMessage(error) ? error.message : 'Unknown error'
        )
      })
    }
  }

  handleSocialEmoteSelect = (animation: SocialEmoteAnimation) => {
    this.setState({ socialEmote: animation })
  }

  render() {
    const { onClose, onBack, title, isLoading, base64s } = this.props
    const { blob, hasBeenUpdated, socialEmote, error } = this.state

    let emoteData: EmoteDataADR74 | undefined = undefined
    if (base64s && base64s.length > 0) {
      emoteData = JSON.parse(atob(base64s[0]))?.emoteDataADR74 as unknown as EmoteDataADR74
    } else if (blob?.emoteDataADR74) {
      emoteData = blob?.emoteDataADR74 as unknown as EmoteDataADR74
    }

    let _socialEmote: any = undefined
    if (!socialEmote && emoteData?.startAnimation) {
      _socialEmote = { title: 'Start Animation', ...emoteData.startAnimation }
    }

    return (
      <>
        <ModalNavigation title={title} onClose={onClose} />
        <Modal.Content className="EditThumbnailStep">
          <div className="thumbnail-step-container">
            <WearablePreview
              id="preview"
              blob={blob}
              base64s={base64s}
              profile="default"
              disableBackground
              disableFace
              disableDefaultWearables
              disableDefaultEmotes
              disableAutoRotate
              showThumbnailBoundaries
              skin="000000"
              zoom={100}
              wheelZoom={2}
              socialEmote={socialEmote || _socialEmote}
              onLoad={this.handleFileLoad}
              onUpdate={() => this.setState({ hasBeenUpdated: true })}
            />
            {hasBeenUpdated ? (
              <>
                <ZoomControls className="zoom-controls" wearablePreviewId="preview" />
                <TranslationControls className="translation-controls" vertical wearablePreviewId="preview" />
                <EmoteControls className="emote-controls" wearablePreviewId="preview" />
              </>
            ) : (
              <Loader active size="large" />
            )}
          </div>
          <ErrorMessage error={error} />
          <Row className="thumbnail-actions">
            <Button disabled={!hasBeenUpdated || isLoading} onClick={onBack}>
              {t('global.back')}
            </Button>
            {hasBeenUpdated ? (
              <AnimationControls
                className="animation-controls"
                wearablePreviewId="preview"
                selectedAnimation={socialEmote}
                onSelectAnimation={this.handleSocialEmoteSelect}
              />
            ) : null}
            <Button disabled={!hasBeenUpdated || isLoading} primary loading={isLoading} onClick={this.handleSave}>
              {t('global.save')}
            </Button>
          </Row>
        </Modal.Content>
      </>
    )
  }
}
