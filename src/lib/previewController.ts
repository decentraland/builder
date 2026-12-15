import { IPreviewController } from '@dcl/schemas'

/**
 * Wraps a wearable preview controller so that `emote.hasSound()` resolves to `false` instead of rejecting.
 *
 * decentraland-ui's `EmoteControls` calls `emote.hasSound()` and never handles a rejection, while the
 * decentraland-ui2 controller rejects every request the preview doesn't answer within 10 s
 * ("Request timeout for hasSound"). Answering `false` hides the sound toggle, which is what
 * decentraland-ui2's own `EmoteControls` does when the same call fails. Every other member is delegated to
 * the original controller.
 */
export function withSafeEmoteHasSound(controller: IPreviewController): IPreviewController {
  const emote: IPreviewController['emote'] = Object.create(controller.emote)
  emote.hasSound = () => controller.emote.hasSound().catch(() => false)

  const safeController: IPreviewController = Object.create(controller)
  safeController.emote = emote
  return safeController
}
