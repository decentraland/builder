import { act, fireEvent, screen } from '@testing-library/react'
import { IPreviewController } from '@dcl/schemas'
import { WearablePreview } from 'decentraland-ui2'
import { t } from 'decentraland-dapps/dist/modules/translation/utils'
import { renderWithProviders } from 'specs/utils'
import EditThumbnailStep from './EditThumbnailStep'
import { Props } from './EditThumbnailStep.types'

type PreviewStubProps = { onLoad?: () => void; onUpdate?: () => void }

let mockPreviewProps: PreviewStubProps = {}

jest.mock('decentraland-ui2', () => {
  const PreviewStub = (props: PreviewStubProps) => {
    mockPreviewProps = props
    return <div data-testid="preview" />
  }
  PreviewStub.createController = jest.fn()
  return {
    WearablePreview: PreviewStub,
    AnimationControls: () => null,
    EmoteControls: () => null,
    TranslationControls: () => null,
    ZoomControls: () => null
  }
})

const createControllerMock = WearablePreview.createController as jest.Mock

function createController(overrides: { getLength?: jest.Mock; pause?: jest.Mock; getScreenshot?: jest.Mock } = {}) {
  return {
    emote: {
      getLength: overrides.getLength ?? jest.fn().mockResolvedValue(2),
      pause: overrides.pause ?? jest.fn().mockResolvedValue(undefined)
    },
    scene: {
      getScreenshot: overrides.getScreenshot ?? jest.fn().mockResolvedValue('data:image/png;base64,thumbnail')
    }
  } as unknown as IPreviewController
}

function renderEditThumbnailStep(props: Partial<Props> = {}) {
  const defaultProps: Props = {
    title: 'Edit Thumbnail',
    isLoading: false,
    onSave: jest.fn(),
    onBack: jest.fn(),
    onClose: jest.fn()
  }
  return renderWithProviders(<EditThumbnailStep {...defaultProps} {...props} />)
}

async function updateAndLoadPreview() {
  await act(() => Promise.resolve(mockPreviewProps.onUpdate?.()))
  await act(() => Promise.resolve(mockPreviewProps.onLoad?.()))
}

async function clickSave() {
  await act(() => Promise.resolve(fireEvent.click(screen.getByRole('button', { name: t('global.save') }))))
}

describe('when the preview loads', () => {
  let onSave: jest.Mock

  beforeEach(() => {
    mockPreviewProps = {}
    onSave = jest.fn()
    jest.spyOn(console, 'warn').mockImplementation(() => undefined)
  })

  afterEach(() => {
    jest.restoreAllMocks()
    createControllerMock.mockReset()
  })

  describe('and the preview answers', () => {
    let getScreenshot: jest.Mock

    beforeEach(async () => {
      getScreenshot = jest.fn().mockResolvedValue('data:image/png;base64,thumbnail')
      createControllerMock.mockReturnValue(createController({ getScreenshot }))
      renderEditThumbnailStep({ onSave })
      await updateAndLoadPreview()
      await clickSave()
    })

    it('should save the screenshot taken from the preview', () => {
      expect(getScreenshot).toHaveBeenCalledWith(1024, 1024)
      expect(onSave).toHaveBeenCalledWith('data:image/png;base64,thumbnail')
    })
  })

  describe('and the preview does not answer getLength', () => {
    let getLength: jest.Mock
    let getScreenshot: jest.Mock

    beforeEach(async () => {
      getLength = jest.fn().mockRejectedValue(new Error('Request timeout for getLength'))
      getScreenshot = jest.fn().mockResolvedValue('data:image/png;base64,thumbnail')
      createControllerMock.mockReturnValue(createController({ getLength, getScreenshot }))
      renderEditThumbnailStep({ onSave })
      await updateAndLoadPreview()
    })

    it('should handle the rejection', () => {
      expect(getLength).toHaveBeenCalled()
      expect(console.warn).toHaveBeenCalled()
    })

    describe('and the user saves', () => {
      beforeEach(async () => {
        await clickSave()
      })

      it('should still save the screenshot taken from the current preview', () => {
        expect(getScreenshot).toHaveBeenCalledWith(1024, 1024)
        expect(onSave).toHaveBeenCalledWith('data:image/png;base64,thumbnail')
      })
    })
  })

  describe('and the preview does not answer getScreenshot when the user saves', () => {
    beforeEach(async () => {
      createControllerMock.mockReturnValue(
        createController({ getScreenshot: jest.fn().mockRejectedValue(new Error('Request timeout for getScreenshot')) })
      )
      renderEditThumbnailStep({ onSave })
      await updateAndLoadPreview()
      await clickSave()
    })

    it('should show the error instead of saving', () => {
      expect(onSave).not.toHaveBeenCalled()
      expect(screen.getByText(t('create_single_item_modal.error.unexpected_error.title'))).toBeInTheDocument()
      expect(screen.getByText('Request timeout for getScreenshot')).toBeInTheDocument()
    })
  })
})
