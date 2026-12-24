import { fireEvent, screen } from '@testing-library/react'
import { openModal } from 'decentraland-dapps/dist/modules/modal/actions'
import { config } from 'config'
import { renderWithProviders } from 'specs/utils'
import CreatorHubUpgradeModal from './CreatorHubUpgradeModal'
import { CreatorHubUpgradeModalMetadata } from './CreatorHubUpgradeModal.types'

const mockDispatch = jest.fn()

jest.mock('react-redux', () => ({
  ...jest.requireActual<object>('react-redux'),
  useDispatch: () => mockDispatch
}))

describe('CreatorHubUpgradeModal', () => {
  let onClose: jest.Mock

  beforeEach(() => {
    onClose = jest.fn()
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  const renderModal = (metadata: CreatorHubUpgradeModalMetadata) =>
    renderWithProviders(<CreatorHubUpgradeModal name="CreatorHubUpgradeModal" metadata={metadata} onClose={onClose} />)

  describe('when it is opened from the scenes page', () => {
    beforeEach(() => {
      renderModal({})
    })

    it('should show the scenes features', () => {
      expect(screen.getByText('Preview & share your scenes')).toBeInTheDocument()
    })

    describe('and the user skips it', () => {
      beforeEach(() => {
        fireEvent.click(screen.getByRole('button', { name: 'Skip' }))
      })

      it('should close it without opening another modal', () => {
        expect(onClose).toHaveBeenCalledTimes(1)
        expect(mockDispatch).not.toHaveBeenCalled()
      })
    })

    describe('and the user downloads Creator Hub', () => {
      let openSpy: jest.SpyInstance

      beforeEach(() => {
        openSpy = jest.spyOn(window, 'open').mockReturnValue(null)
        fireEvent.click(screen.getAllByRole('button', { name: 'Download Creator Hub' })[1])
      })

      afterEach(() => {
        openSpy.mockRestore()
      })

      it('should open the download page in a new tab and close the modal', () => {
        expect(openSpy).toHaveBeenCalledWith(config.get('CREATOR_HUB_DOWNLOAD_URL'), '_blank', 'noopener,noreferrer')
        expect(onClose).toHaveBeenCalledTimes(1)
      })
    })
  })

  describe('when it is opened from the permissions of a world', () => {
    beforeEach(() => {
      renderModal({ variant: 'permissions', worldName: 'my-world', isCollaboratorsTabShown: true })
    })

    it('should show the permissions features', () => {
      expect(screen.getByText('Better manage access')).toBeInTheDocument()
    })

    describe('and the user skips it', () => {
      beforeEach(() => {
        fireEvent.click(screen.getByRole('button', { name: 'Skip' }))
      })

      it('should continue to the world permissions', () => {
        expect(onClose).toHaveBeenCalledTimes(1)
        expect(mockDispatch).toHaveBeenCalledWith(
          openModal('WorldPermissionsModal', { worldName: 'my-world', isCollaboratorsTabShown: true })
        )
      })
    })
  })
})
