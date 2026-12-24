import { defineStore } from 'pinia'
import { ref, type Ref } from 'vue'

export enum SOFTWARES_KEYS {
  SOFTWARES_PAGE = 'SOFTWARES_PAGE',
  SOFTWARES_PAGE_SIZE = 'SOFTWARES_PAGE_SIZE',
  SOFTWARES_SORT_BY = 'SOFTWARES_SORT_BY',
  SOFTWARES_SORT_DIR = 'SOFTWARES_SORT_DIR',
}

export const useSoftwareStore = defineStore('softwares', () => {
  const softwaresPage: Ref<number> = ref(
    Number(localStorage.getItem(SOFTWARES_KEYS.SOFTWARES_PAGE) ?? '0'),
  )

  function setSoftwaresPage(page: number): void {
    localStorage.setItem(SOFTWARES_KEYS.SOFTWARES_PAGE, String(page))
    softwaresPage.value = page
  }

  const softwaresPageSize: Ref<number> = ref(
    Number(localStorage.getItem(SOFTWARES_KEYS.SOFTWARES_PAGE_SIZE) ?? '10'),
  )

  function setSoftwaresPageSize(pageSize: number): void {
    localStorage.setItem(SOFTWARES_KEYS.SOFTWARES_PAGE_SIZE, String(pageSize))
    softwaresPageSize.value = pageSize
  }

  const softwaresSortBy: Ref<string> = ref(
    String(localStorage.getItem(SOFTWARES_KEYS.SOFTWARES_SORT_BY) ?? 'id'),
  )

  function setSoftwaresSortBy(sortBy: string): void {
    localStorage.setItem(SOFTWARES_KEYS.SOFTWARES_SORT_BY, sortBy)
    softwaresSortBy.value = sortBy
  }

  const softwaresSortDir: Ref<string> = ref(
    String(localStorage.getItem(SOFTWARES_KEYS.SOFTWARES_SORT_DIR) ?? 'asc'),
  )

  function setSoftwaresSortDir(sortDir: string): void {
    localStorage.setItem(SOFTWARES_KEYS.SOFTWARES_SORT_DIR, sortDir)
    softwaresSortDir.value = sortDir
  }

  return {
    softwaresPage,
    setSoftwaresPage,
    softwaresPageSize,
    setSoftwaresPageSize,
    softwaresSortBy,
    setSoftwaresSortBy,
    softwaresSortDir,
    setSoftwaresSortDir,
  }
})
