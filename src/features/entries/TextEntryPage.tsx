import { useEffect, useReducer, useState } from 'react'
import { useMatchMedia } from '../../shared/hooks/useMatchMedia.ts'
import { listPaginationProps, NARROW_VIEWPORT_QUERY } from '../../shared/pagination/listPagination.ts'
import { App as AntApp, Button, Input, Modal, Popconfirm, Table, Typography } from 'antd'
import { TopBar } from '../../shared/components/TopBar.tsx'
import { entryErrorMessage } from './entryValidation.ts'
import { entryPagination } from './entryPagination.ts'
import { editorShortcut } from '../../services/editorShortcuts.ts'
import { EnglishVariantRows } from './EnglishVariantRows.tsx'
import { SpeakButton } from '../study/components/SpeakButton.tsx'

interface TextEntry {
  id: string
  english: string
  chinese: string
  category?: string
}

interface Props<T extends TextEntry> {
  items: T[]
  onSave: (items: T[]) => string | void
  title: string
  description: string
  englishLabel: string
  englishPlaceholder: string
  addLabel: string
  emptyText: string
  requiredMessage: string
  deleteTitle: string
  add: (items: readonly T[], english: string, chinese: string) => T[] | null
  update: (items: readonly T[], id: string, english: string, chinese: string) => T[] | null
  remove: (items: readonly T[], id: string) => T[]
  /** When true, each non-empty English line is one expression with its own speak button. */
  englishByLine?: boolean
  englishFieldHint?: string
  extraAction?: React.ReactNode
}

export function TextEntryPage<T extends TextEntry>({
  items,
  onSave,
  title,
  description,
  englishLabel,
  englishPlaceholder,
  addLabel,
  emptyText,
  requiredMessage,
  deleteTitle,
  add,
  update,
  remove,
  englishByLine = false,
  englishFieldHint,
  extraAction,
}: Props<T>) {
  const { message: feedback } = AntApp.useApp()
  const narrow = useMatchMedia(NARROW_VIEWPORT_QUERY)
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState('')
  const [{ filter, page }, dispatchPagination] = useReducer(entryPagination, {
    filter: 'all',
    page: 1,
  })
  const categories = Array.from(
    new Set([
      '机场',
      '购物',
      '面试',
      '餐饮',
      '旅行',
      '工作',
      ...items
        .map((item) => item.category?.trim())
        .filter((value): value is string => Boolean(value)),
    ]),
  )
  const visibleItems =
    filter === 'all'
      ? items
      : items.filter((item) =>
          filter === 'uncategorized'
            ? !item.category?.trim()
            : item.category?.trim() === filter.slice(9),
        )
  const [english, setEnglish] = useState('')
  const [chinese, setChinese] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [showRequired, setShowRequired] = useState(false)
  const message = entryErrorMessage(error, showRequired, english, chinese, requiredMessage)

  useEffect(() => {
    document.title = `${title} · 每日单词`
  }, [title])

  function resetForm() {
    setOpen(false)
    setCategory('')
    setEnglish('')
    setChinese('')
    setEditingId(null)
    setShowRequired(false)
  }

  function submit() {
    if (!english.trim() || !chinese.trim()) {
      setShowRequired(true)
      void feedback.error(requiredMessage)
      return
    }
    const next = editingId
      ? update(items, editingId, english, chinese)
      : add(items, english, chinese)
    if (!next) {
      setError('当前内容已变化，请重新打开后再试。')
      void feedback.error('当前内容已变化，请重新打开后再试。')
      return
    }
    setShowRequired(false)
    const saved = next.map((item) =>
      (editingId ? item.id === editingId : !items.some((existing) => existing.id === item.id))
        ? { ...item, category: category.trim() || undefined }
        : item,
    )
    const failed = onSave(saved)
    if (failed) {
      setError(failed)
      void feedback.error(failed)
      return
    }
    setError('')
    void feedback.success(editingId ? `${title}修改成功` : `${title}添加成功`)
    resetForm()
  }

  function edit(item: T) {
    setOpen(true)
    setCategory(item.category ?? '')
    setEditingId(item.id)
    setEnglish(item.english)
    setChinese(item.chinese)
    setError('')
    setShowRequired(false)
  }

  return (
    <>
      <TopBar />
      <main className="page">
        <div className="page-head deck-list-heading entry-heading">
          <div>
            <Typography.Title level={3}>{title}</Typography.Title>
            <Typography.Paragraph type="secondary">{description}</Typography.Paragraph>
          </div>
          <Button
            type="primary"
            onClick={() => {
              setError('')
              setOpen(true)
            }}
          >
            {addLabel}
          </Button>
        </div>
        <div className="entry-toolbar">
          {extraAction}
          <div className="entry-filters" aria-label="场景筛选">
            {[
              { label: '全部', value: 'all' },
              { label: '未分类', value: 'uncategorized' },
              ...categories.map((name) => ({ label: name, value: `category:${name}` })),
            ].map(({ label, value }) => (
              <Button
                key={value}
                size="small"
                type={filter === value ? 'primary' : 'default'}
                onClick={() => dispatchPagination({ type: 'filter', filter: value })}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
        <Modal
          title={editingId ? `修改${title}` : addLabel}
          open={open}
          onCancel={resetForm}
          footer={null}
          destroyOnHidden
        >
          {message ? (
            <Typography.Paragraph type="danger" role="alert">
              {message}
            </Typography.Paragraph>
          ) : null}
          <form
            className="entry-form"
            onSubmit={(event) => {
              event.preventDefault()
              submit()
            }}
            onKeyDown={(event) => {
              if (event.defaultPrevented) return
              const shortcut = editorShortcut(event.nativeEvent)
              if (shortcut === 'submit') {
                event.preventDefault()
                event.currentTarget.requestSubmit()
              } else if (shortcut === 'cancel') {
                event.preventDefault()
                resetForm()
              }
            }}
          >
            <label>
              <span className="field-label">{englishLabel}</span>
              <Input.TextArea
                allowClear
                value={english}
                autoSize={{ minRows: englishByLine ? 3 : 2, maxRows: englishByLine ? 8 : 6 }}
                maxLength={1000}
                aria-required="true"
                placeholder={englishPlaceholder}
                onChange={(event) => setEnglish(event.target.value)}
              />
              {englishFieldHint ? (
                <Typography.Text type="secondary" className="entry-field-hint">
                  {englishFieldHint}
                </Typography.Text>
              ) : null}
            </label>
            <label>
              <span className="field-label">中文</span>
              <Input
                allowClear
                value={chinese}
                maxLength={1000}
                placeholder="请填写中文"
                aria-required="true"
                onChange={(event) => setChinese(event.target.value)}
              />
            </label>
            <label>
              <span className="field-label">场景分类</span>
              <Input
                value={category}
                maxLength={50}
                placeholder="填写场景，或选择下方常用场景"
                onChange={(event) => setCategory(event.target.value)}
              />
            </label>
            <div className="entry-category-options" aria-label="常用场景">
              {categories.map((name) => (
                <Button
                  key={name}
                  size="small"
                  type={category === name ? 'primary' : 'default'}
                  onClick={() => setCategory(name)}
                >
                  {name}
                </Button>
              ))}
            </div>
            <div className="entry-actions">
              <Button
                type="primary"
                htmlType="submit"
                title="快捷键：Command/Ctrl+Enter"
                aria-keyshortcuts="Meta+Enter Control+Enter"
              >
                {editingId ? '保存修改' : addLabel}
              </Button>
              {
                <Button
                  htmlType="button"
                  onClick={resetForm}
                  title="快捷键：Esc"
                  aria-keyshortcuts="Escape"
                >
                  取消
                </Button>
              }
            </div>
            <Typography.Text type="secondary" className="entry-shortcut-hint">
              在表单内使用快捷键：Command/Ctrl+Enter 添加或保存 · Esc 关闭弹框
            </Typography.Text>
          </form>
        </Modal>
        <Table<T>
          className="entry-table"
          rowKey="id"
          dataSource={visibleItems}
          pagination={listPaginationProps(narrow, {
            current: Math.min(page, Math.max(1, Math.ceil(visibleItems.length / 20))),
            pageSize: 20,
            hideOnSinglePage: true,
            showSizeChanger: false,
            onChange: (nextPage) => dispatchPagination({ type: 'page', page: nextPage }),
          })}
          locale={{ emptyText }}
          scroll={{ x: 640 }}
          columns={[
            {
              title: englishLabel,
              dataIndex: 'english',
              render: (text: string) =>
                englishByLine ? (
                  <EnglishVariantRows english={text} />
                ) : (
                  <div className="entry-english-cell">
                    <span lang="en">{text}</span>
                    {text.trim() ? <SpeakButton english={text} size="small" /> : null}
                  </div>
                ),
            },
            {
              title: '中文',
              dataIndex: 'chinese',
              width: 220,
              render: (text: string) => text || '—',
            },
            {
              title: '场景',
              dataIndex: 'category',
              width: 110,
              render: (text: string | undefined) => text?.trim() || '未分类',
            },
            {
              title: '操作',
              width: 140,
              render: (_value, item) => (
                <div className="entry-row-actions">
                  <Button type="link" onClick={() => edit(item)}>
                    修改
                  </Button>
                  <Popconfirm
                    title={deleteTitle}
                    okText="删除"
                    cancelText="取消"
                    onConfirm={() => {
                      const failed = onSave(remove(items, item.id))
                      setError(failed ?? '')
                      if (failed) void feedback.error(failed)
                      if (!failed) {
                        void feedback.success(`${title}删除成功`)
                        if (editingId === item.id) resetForm()
                      }
                    }}
                  >
                    <Button type="link" danger>
                      删除
                    </Button>
                  </Popconfirm>
                </div>
              ),
            },
          ]}
        />
      </main>
    </>
  )
}
