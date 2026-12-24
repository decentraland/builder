import { createMemoryHistory } from 'history'
import { select } from 'redux-saga/effects'
import { expectSaga } from 'redux-saga-test-plan'
import { closeModal } from 'decentraland-dapps/dist/modules/modal/actions'
import { getOpenModals } from 'decentraland-dapps/dist/modules/modal/selectors'
import { locationChange } from 'modules/location/actions'
import { locations } from 'routing/locations'
import { modalSaga } from './sagas'

const navigate = (path: string, modalName: string, metadata: unknown = null) =>
  expectSaga(modalSaga)
    .provide([[select(getOpenModals), { [modalName]: { name: modalName, open: true, metadata } }]])
    .dispatch(locationChange(createMemoryHistory({ initialEntries: [path] }).location))

describe('when the location changes with a modal open', () => {
  describe.each([
    ['collections', locations.collections()],
    ['curation', locations.curation()]
  ])('and it is the creators website modal of the %s screen', (screen, path) => {
    it('should keep it open when navigating to that screen', () => {
      return navigate(path, 'CreatorsWebsiteModal', { screen }).not.put(closeModal('CreatorsWebsiteModal')).silentRun(200)
    })

    it('should close it when navigating to a collection', () => {
      return navigate(locations.collectionDetail('an-id'), 'CreatorsWebsiteModal', { screen })
        .put(closeModal('CreatorsWebsiteModal'))
        .silentRun(200)
    })

    it('should close it when navigating to the scenes', () => {
      return navigate(locations.scenes(), 'CreatorsWebsiteModal', { screen }).put(closeModal('CreatorsWebsiteModal')).silentRun(200)
    })
  })

  describe('and it is the creators website modal of another screen', () => {
    it('should close it', () => {
      return navigate(locations.curation(), 'CreatorsWebsiteModal', { screen: 'collections' })
        .put(closeModal('CreatorsWebsiteModal'))
        .silentRun(200)
    })
  })

  describe('and it is the Creator Hub modal', () => {
    it('should keep it open when navigating to the scenes', () => {
      return navigate(locations.scenes(), 'CreatorHubUpgradeModal').not.put(closeModal('CreatorHubUpgradeModal')).silentRun(200)
    })

    it('should close it when navigating to the collections', () => {
      return navigate(locations.collections(), 'CreatorHubUpgradeModal').put(closeModal('CreatorHubUpgradeModal')).silentRun(200)
    })
  })

  describe('and it is any other modal', () => {
    it('should close it', () => {
      return navigate(locations.collections(), 'CreateCollectionModal').put(closeModal('CreateCollectionModal')).silentRun(200)
    })
  })
})
