import { Wallet } from 'decentraland-dapps/dist/modules/wallet/types'
import { renderWithProviders } from 'specs/utils'
import CurationPage from './CurationPage'
import { Props } from './CurationPage.types'

jest.mock('components/LoggedInDetailPage', () => () => null)

describe('CurationPage', () => {
  let props: Props

  beforeEach(() => {
    sessionStorage.clear()
    props = {
      wallet: { address: '0x1' } as Wallet,
      collections: [],
      paginationData: null,
      curationsByCollectionId: {},
      isCommitteeMember: false,
      committeeMembers: [],
      isConnecting: false,
      isLoadingCollectionsData: false,
      isLoadingCommittee: false,
      isCampaignEnabled: false,
      onNavigate: jest.fn(),
      onOpenModal: jest.fn(),
      onFetchCollections: jest.fn()
    }
  })

  describe('when the user is a committee member', () => {
    beforeEach(() => {
      renderWithProviders(<CurationPage {...props} isCommitteeMember />)
    })

    it('should open the creators website modal', () => {
      expect(props.onOpenModal).toHaveBeenCalledWith('CreatorsWebsiteModal', { screen: 'curation' })
    })
  })

  describe('when the committee is still loading', () => {
    let rerender: ReturnType<typeof renderWithProviders>['rerender']

    beforeEach(() => {
      rerender = renderWithProviders(<CurationPage {...props} isLoadingCommittee />).rerender
    })

    it('should not open the creators website modal', () => {
      expect(props.onOpenModal).not.toHaveBeenCalled()
    })

    describe('and the user turns out to be a committee member', () => {
      beforeEach(() => {
        rerender(<CurationPage {...props} isCommitteeMember />)
      })

      it('should open the creators website modal', () => {
        expect(props.onOpenModal).toHaveBeenCalledWith('CreatorsWebsiteModal', { screen: 'curation' })
      })
    })

    describe('and the user turns out not to be a committee member', () => {
      beforeEach(() => {
        rerender(<CurationPage {...props} />)
      })

      it('should not open the creators website modal', () => {
        expect(props.onOpenModal).not.toHaveBeenCalled()
      })
    })
  })
})
