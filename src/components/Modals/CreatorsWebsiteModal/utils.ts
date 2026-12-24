import { openModal } from 'decentraland-dapps/dist/modules/modal/actions'
import { CreatorsWebsiteModalMetadata, CreatorsWebsiteScreen } from './CreatorsWebsiteModal.types'

/** Opens the modal the first time each screen is entered in the current browser tab. */
export function openCreatorsWebsiteModalOnce(screen: CreatorsWebsiteScreen, onOpenModal: typeof openModal) {
  const key = `creators-website-modal-${screen}`
  try {
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, '1')
  } catch {
    // Browsers can block storage: showing the modal again is better than breaking the page.
  }
  const metadata: CreatorsWebsiteModalMetadata = { screen }
  onOpenModal('CreatorsWebsiteModal', metadata)
}
