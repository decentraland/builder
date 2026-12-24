import { fireEvent, screen } from '@testing-library/react'
import { getAnalytics } from 'decentraland-dapps/dist/modules/analytics/utils'
import { renderWithProviders } from 'specs/utils'
import CreatorsWebsiteModal from './CreatorsWebsiteModal'
import { CreatorsWebsiteScreen } from './CreatorsWebsiteModal.types'

jest.mock('decentraland-dapps/dist/modules/analytics/utils', () => ({
  ...jest.requireActual<object>('decentraland-dapps/dist/modules/analytics/utils'),
  getAnalytics: jest.fn()
}))

describe('CreatorsWebsiteModal', () => {
  let track: jest.Mock
  let onClose: jest.Mock
  let openSpy: jest.SpyInstance

  beforeEach(() => {
    track = jest.fn()
    onClose = jest.fn()
    openSpy = jest.spyOn(window, 'open').mockReturnValue(null)
    ;(getAnalytics as jest.Mock).mockReturnValue({ track })
  })

  afterEach(() => {
    openSpy.mockRestore()
    jest.clearAllMocks()
  })

  const renderModal = (creatorsScreen: CreatorsWebsiteScreen) =>
    renderWithProviders(<CreatorsWebsiteModal name="CreatorsWebsiteModal" metadata={{ screen: creatorsScreen }} onClose={onClose} />)

  describe.each([
    ['collections', 'https://decentraland.org/create/collections'],
    ['curation', 'https://decentraland.org/create/curation']
  ] as [CreatorsWebsiteScreen, string][])('when it is opened from the %s screen', (creatorsScreen, url) => {
    beforeEach(() => {
      renderModal(creatorsScreen)
    })

    it('should track that it was shown', () => {
      expect(track).toHaveBeenCalledTimes(1)
      expect(track).toHaveBeenCalledWith('Show Creators Website Modal', { screen: creatorsScreen })
    })

    describe.each(['Go to the new site', 'Creators Website'])('and the user clicks "%s"', label => {
      beforeEach(() => {
        fireEvent.click(screen.getByRole('button', { name: label }))
      })

      it('should open the same screen of the creators website in a new tab', () => {
        expect(openSpy).toHaveBeenCalledWith(url, '_blank', 'noopener,noreferrer')
      })

      it('should track the click', () => {
        expect(track).toHaveBeenCalledWith('Click Creators Website Modal', { screen: creatorsScreen })
      })

      it('should close the modal', () => {
        expect(onClose).toHaveBeenCalledTimes(1)
      })
    })

    describe('and the user skips it', () => {
      beforeEach(() => {
        fireEvent.click(screen.getByRole('button', { name: 'Skip' }))
      })

      it('should close the modal without opening the creators website', () => {
        expect(onClose).toHaveBeenCalledTimes(1)
        expect(openSpy).not.toHaveBeenCalled()
      })

      it('should track the skip', () => {
        expect(track).toHaveBeenCalledWith('Skip Creators Website Modal', { screen: creatorsScreen })
      })
    })
  })

  describe('when tracking fails', () => {
    beforeEach(() => {
      track.mockImplementation(() => {
        throw new Error('analytics unavailable')
      })
      renderModal('collections')
      fireEvent.click(screen.getByRole('button', { name: 'Go to the new site' }))
    })

    it('should still open the creators website and close the modal', () => {
      expect(openSpy).toHaveBeenCalledTimes(1)
      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })
})
