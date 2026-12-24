import { openCreatorsWebsiteModalOnce } from './utils'

describe('when opening the creators website modal once per screen', () => {
  let onOpenModal: jest.Mock

  beforeEach(() => {
    sessionStorage.clear()
    onOpenModal = jest.fn()
    openCreatorsWebsiteModalOnce('collections', onOpenModal)
  })

  it('should open it the first time the screen is entered', () => {
    expect(onOpenModal).toHaveBeenCalledWith('CreatorsWebsiteModal', { screen: 'collections' })
  })

  describe('and the same screen is entered again in the tab', () => {
    beforeEach(() => {
      onOpenModal.mockClear()
      openCreatorsWebsiteModalOnce('collections', onOpenModal)
    })

    it('should not open it', () => {
      expect(onOpenModal).not.toHaveBeenCalled()
    })
  })

  describe('and the other screen is entered', () => {
    beforeEach(() => {
      openCreatorsWebsiteModalOnce('curation', onOpenModal)
    })

    it('should open it for that screen', () => {
      expect(onOpenModal).toHaveBeenCalledWith('CreatorsWebsiteModal', { screen: 'curation' })
    })
  })

  describe('and the storage is not available', () => {
    let getItemSpy: jest.SpyInstance

    beforeEach(() => {
      onOpenModal.mockClear()
      getItemSpy = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('storage blocked')
      })
      openCreatorsWebsiteModalOnce('collections', onOpenModal)
    })

    afterEach(() => {
      getItemSpy.mockRestore()
    })

    it('should open it anyway', () => {
      expect(onOpenModal).toHaveBeenCalledWith('CreatorsWebsiteModal', { screen: 'collections' })
    })
  })
})
