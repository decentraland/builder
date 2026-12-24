import { ModalProps } from 'decentraland-dapps/dist/providers/ModalProvider/ModalProvider.types'

export type CreatorsWebsiteScreen = 'collections' | 'curation'

export type CreatorsWebsiteModalMetadata = {
  screen: CreatorsWebsiteScreen
}

export type Props = ModalProps & {
  metadata: CreatorsWebsiteModalMetadata
}
