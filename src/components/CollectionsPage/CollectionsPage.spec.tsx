import { CollectionPageView } from 'modules/ui/collection/types'
import { renderWithProviders } from 'specs/utils'
import CollectionsPage from './CollectionsPage'
import { Props } from './CollectionsPage.types'

jest.mock('components/LoggedInDetailPage', () => () => null)

describe('CollectionsPage', () => {
  let props: Props

  beforeEach(() => {
    sessionStorage.clear()
    props = {
      items: [],
      collections: [],
      collectionsPaginationData: null,
      isLinkedWearablesPaymentsEnabled: false,
      view: CollectionPageView.GRID,
      isThirdPartyManager: false,
      isLoggedIn: false,
      isLoadingCollections: false,
      isLoadingItems: false,
      isLoadingOrphanItem: false,
      isCampaignEnabled: false,
      hasUserOrphanItems: false,
      onSetView: jest.fn(),
      onOpenModal: jest.fn(),
      onFetchOrphanItems: jest.fn(),
      onFetchCollections: jest.fn(),
      onFetchOrphanItem: jest.fn()
    }
  })

  describe('when the wallet is known but the user is not signed in', () => {
    let rerender: ReturnType<typeof renderWithProviders>['rerender']

    beforeEach(() => {
      rerender = renderWithProviders(<CollectionsPage {...props} address="0x1" />).rerender
    })

    it('should not open the creators website modal', () => {
      expect(props.onOpenModal).not.toHaveBeenCalled()
    })

    describe('and the sign in finishes', () => {
      beforeEach(() => {
        rerender(<CollectionsPage {...props} address="0x1" isLoggedIn />)
      })

      it('should open the creators website modal', () => {
        expect(props.onOpenModal).toHaveBeenCalledWith('CreatorsWebsiteModal', { screen: 'collections' })
      })
    })
  })

  describe('when a signed in user enters the page again in the same tab', () => {
    beforeEach(() => {
      renderWithProviders(<CollectionsPage {...props} address="0x1" isLoggedIn />).unmount()
      renderWithProviders(<CollectionsPage {...props} address="0x1" isLoggedIn />)
    })

    it('should open the creators website modal only once', () => {
      expect(props.onOpenModal).toHaveBeenCalledTimes(1)
    })
  })
})
