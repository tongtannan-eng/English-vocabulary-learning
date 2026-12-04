export interface EntryPagination {
  filter: string
  page: number
}

export type EntryPaginationAction =
  { type: 'filter'; filter: string } | { type: 'page'; page: number }

export function entryPagination(
  state: EntryPagination,
  action: EntryPaginationAction,
): EntryPagination {
  if (action.type === 'filter') {
    return action.filter === state.filter ? state : { filter: action.filter, page: 1 }
  }
  return { ...state, page: action.page }
}
