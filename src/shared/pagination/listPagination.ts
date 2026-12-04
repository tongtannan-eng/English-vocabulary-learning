import type { PaginationProps } from 'antd'

/** Same breakpoint as `responsive.css`. */
export const NARROW_VIEWPORT_QUERY = '(max-width: 720px)'

export const LIST_PAGINATION_CLASS = 'list-pagination-control'

export function listPaginationProps(
  narrow: boolean,
  extra: PaginationProps = {},
): PaginationProps {
  return {
    className: LIST_PAGINATION_CLASS,
    align: narrow ? 'center' : 'end',
    size: narrow ? 'small' : undefined,
    simple: narrow,
    showLessItems: !narrow,
    responsive: true,
    ...extra,
  }
}