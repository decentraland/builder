import { connect } from 'react-redux'
import { isLoadingType } from 'decentraland-dapps/dist/modules/loading/selectors'
import { getAddress } from 'decentraland-dapps/dist/modules/wallet/selectors'
import { RootState } from 'modules/common/types'
import { isLoggedIn } from 'modules/identity/selectors'
import { openModal } from 'decentraland-dapps/dist/modules/modal/actions'
import {
  getPaginationData as getItemsPaginationData,
  getLoading as getLoadingItems,
  getPaginatedCollectionItems,
  hasUserOrphanItems
} from 'modules/item/selectors'
import { getLoading as getLoadingCollections, getPaginatedCollections, getPaginationData } from 'modules/collection/selectors'
import { setCollectionPageView } from 'modules/ui/collection/actions'
import { getCollectionPageView } from 'modules/ui/collection/selectors'
import { isThirdPartyManager } from 'modules/thirdParty/selectors'
import { fetchItemsRequest, fetchOrphanItemRequest, FETCH_ITEMS_REQUEST, FETCH_ORPHAN_ITEM_REQUEST } from 'modules/item/actions'
import { getIsCampaignEnabled, getIsLinkedWearablesPaymentsEnabled } from 'modules/features/selectors'
import { fetchCollectionsRequest, FETCH_COLLECTIONS_REQUEST } from 'modules/collection/actions'
import { MapStateProps, MapDispatchProps, MapDispatch } from './CollectionsPage.types'
import CollectionsPage from './CollectionsPage'

const mapState = (state: RootState): MapStateProps => {
  const address = getAddress(state)
  const paginatedCollections = getPaginatedCollections(state)
  const items = address ? getPaginatedCollectionItems(state, address) : []
  const itemsPaginationData = address ? getItemsPaginationData(state, address) : null
  const collectionsPaginationData = getPaginationData(state)

  return {
    items,
    address,
    collections: paginatedCollections,
    collectionsPaginationData,
    itemsPaginationData,
    view: getCollectionPageView(state),
    isThirdPartyManager: isThirdPartyManager(state),
    isLoggedIn: isLoggedIn(state),
    isLoadingCollections: isLoadingType(getLoadingCollections(state), FETCH_COLLECTIONS_REQUEST),
    isLoadingItems: isLoadingType(getLoadingItems(state), FETCH_ITEMS_REQUEST),
    isLoadingOrphanItem: isLoadingType(getLoadingItems(state), FETCH_ORPHAN_ITEM_REQUEST),
    isLinkedWearablesPaymentsEnabled: getIsLinkedWearablesPaymentsEnabled(state),
    isCampaignEnabled: getIsCampaignEnabled(state),
    hasUserOrphanItems: hasUserOrphanItems(state)
  }
}

const mapDispatch = (dispatch: MapDispatch): MapDispatchProps => ({
  onSetView: view => dispatch(setCollectionPageView(view)),
  onOpenModal: (name, metadata) => dispatch(openModal(name, metadata)),
  onFetchOrphanItems: (address, params) => dispatch(fetchItemsRequest(address, params)),
  onFetchCollections: (address, params) => dispatch(fetchCollectionsRequest(address, params)),
  onFetchOrphanItem: address => dispatch(fetchOrphanItemRequest(address))
})

export default connect(mapState, mapDispatch)(CollectionsPage)
