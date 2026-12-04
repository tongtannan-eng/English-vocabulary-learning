import { Pagination } from 'antd'
import { useMatchMedia } from '../../../shared/hooks/useMatchMedia.ts'
import { listPaginationProps, NARROW_VIEWPORT_QUERY } from '../../../shared/pagination/listPagination.ts'
import { DECK_PAGE_SIZE_OPTIONS } from '../deckList.ts'

export function DeckPagination({
  page,
  pageSize,
  total,
  onChange,
}: {
  page: number
  pageSize: number
  total: number
  onChange: (page: number, nextPageSize: number) => void
}) {
  const narrow = useMatchMedia(NARROW_VIEWPORT_QUERY)
  return (
    <Pagination
      {...listPaginationProps(narrow, {
        current: page,
        pageSize,
        total,
        pageSizeOptions: DECK_PAGE_SIZE_OPTIONS.map(String),
        showSizeChanger: true,
        showQuickJumper: !narrow && total > 100,
        onChange,
        showTotal: (count, range) => `${range[0]}–${range[1]} / ${count} 组`,
      })}
    />
  )
}
