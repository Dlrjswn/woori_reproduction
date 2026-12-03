import { useId, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import type { MenuCategory, MenuGroup, MenuItem, MenuLink } from '../../routes/menu'
import { ChevronDown } from '../icons'
import styles from './MenuColumns.module.css'

/**
 * 메뉴 열 (DS c-BrandHeader › MenuColumns.vue)
 * - panel: 머리줄 아래 펼침 패널(열 + 오른쪽 바로가기 카드)
 * - overview: PC 전체메뉴 분류 안(최대 4열, 카드 없음, 꺾쇠를 글자 바로 뒤에)
 * - sheet: 1023px 이하 전체메뉴 펼침(2열, 카드와 추가 링크는 아래 한 줄 전체)
 */
export type MenuColumnsVariant = 'panel' | 'overview' | 'sheet'

type Props = {
  category: MenuCategory
  variant: MenuColumnsVariant
  onNavigate?: () => void
}

export default function MenuColumns({ category, variant, onNavigate }: Props) {
  const [openGroups, setOpenGroups] = useState<ReadonlySet<string>>(() => new Set())
  const baseId = useId()
  const toggle = (key: string) =>
    setOpenGroups((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })

  const showShortcut = variant !== 'overview' && category.shortcut
  const style = { '--cols': String(category.columns.length) } as CSSProperties

  return (
    <div className={styles.inner} data-variant={variant} style={style}>
      {category.columns.map((column, ci) => (
        <div className={styles.col} key={ci}>
          {column.map((section, si) => (
            <div key={section.title}>
              {section.to ? (
                <Link to={section.to} className={styles.title} data-stacked={si > 0 || undefined} onClick={onNavigate}>
                  {section.title}
                </Link>
              ) : (
                <p className={styles.title} data-stacked={si > 0 || undefined}>
                  {section.title}
                </p>
              )}
              <ul>
                {section.items.map((item) => (
                  <li key={item.label}>
                    <Item
                      item={item}
                      groupKey={`${ci}-${si}-${item.label}`}
                      baseId={baseId}
                      open={openGroups}
                      onToggle={toggle}
                      onNavigate={onNavigate}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}
      {showShortcut && category.shortcut && (
        <div className={styles.shortcutCol}>
          <Link to={category.shortcut.to} className={styles.card} onClick={onNavigate}>
            <b>{category.shortcut.title}</b>
            <span>{category.shortcut.description}</span>
            <span className={styles.cardArrow} aria-hidden="true">
              →
            </span>
          </Link>
          {category.extraLink && (
            <Link to={category.extraLink.to} className={styles.extraLink} onClick={onNavigate}>
              {category.extraLink.label}
              <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      )}
    </div>
  )
}

type ItemProps = {
  item: MenuItem
  groupKey: string
  baseId: string
  open: ReadonlySet<string>
  onToggle: (key: string) => void
  onNavigate?: () => void
}

function Item({ item, groupKey, baseId, open, onToggle, onNavigate }: ItemProps) {
  if (item.kind === 'link') return <MenuAnchor link={item} onNavigate={onNavigate} />
  return <Group group={item} groupKey={groupKey} subId={`${baseId}-${groupKey}`} expanded={open.has(groupKey)} onToggle={onToggle} onNavigate={onNavigate} />
}

function Group({
  group,
  groupKey,
  subId,
  expanded,
  onToggle,
  onNavigate,
}: {
  group: MenuGroup
  groupKey: string
  subId: string
  expanded: boolean
  onToggle: (key: string) => void
  onNavigate?: () => void
}) {
  return (
    <>
      <button type="button" className={styles.group} aria-expanded={expanded} aria-controls={subId} onClick={() => onToggle(groupKey)}>
        <span>{group.label}</span>
        <ChevronDown size={16} className={styles.chevron} />
      </button>
      <ul id={subId} className={styles.sub} hidden={!expanded}>
        {group.children.map((child) => (
          <li key={child.label}>
            <MenuAnchor link={child} onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
    </>
  )
}

function MenuAnchor({ link, onNavigate }: { link: MenuLink; onNavigate?: () => void }) {
  return (
    <Link to={link.to} className={styles.link} onClick={onNavigate}>
      {link.label}
    </Link>
  )
}
