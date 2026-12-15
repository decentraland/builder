import { IPreviewController } from '@dcl/schemas'
import { withSafeEmoteHasSound } from './previewController'

function createController(hasSound: () => Promise<boolean>): IPreviewController {
  return {
    scene: { getScreenshot: jest.fn().mockResolvedValue('screenshot') },
    emote: { hasSound, play: jest.fn().mockResolvedValue(undefined), events: { on: jest.fn() } },
    physics: {}
  } as unknown as IPreviewController
}

describe('when wrapping a preview controller with withSafeEmoteHasSound', () => {
  let controller: IPreviewController
  let safeController: IPreviewController

  describe('and the preview answers hasSound', () => {
    beforeEach(() => {
      controller = createController(jest.fn().mockResolvedValue(true))
      safeController = withSafeEmoteHasSound(controller)
    })

    it('should resolve with the preview answer', () => {
      return expect(safeController.emote.hasSound()).resolves.toBe(true)
    })
  })

  describe('and the hasSound request rejects', () => {
    beforeEach(() => {
      controller = createController(jest.fn().mockRejectedValue(new Error('Request timeout for hasSound')))
      safeController = withSafeEmoteHasSound(controller)
    })

    it('should resolve with false instead of rejecting', () => {
      return expect(safeController.emote.hasSound()).resolves.toBe(false)
    })
  })

  describe('and another member is used', () => {
    beforeEach(() => {
      controller = createController(jest.fn().mockResolvedValue(true))
      safeController = withSafeEmoteHasSound(controller)
    })

    it('should delegate the other emote members to the original controller', async () => {
      await safeController.emote.play()
      expect(controller.emote.play).toHaveBeenCalled()
      expect(safeController.emote.events).toBe(controller.emote.events)
    })

    it('should delegate the scene controller to the original controller', () => {
      expect(safeController.scene).toBe(controller.scene)
    })

    it('should not modify the original controller', () => {
      const originalHasSound = controller.emote.hasSound
      withSafeEmoteHasSound(controller)
      expect(controller.emote.hasSound).toBe(originalHasSound)
      expect(safeController.emote.hasSound).not.toBe(originalHasSound)
    })
  })
})
