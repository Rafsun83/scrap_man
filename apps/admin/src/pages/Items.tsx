import { CATEGORY_ICONS, categoryCodeFromName, localDigits, type Category, type CategoryIcon, type Lang } from '@bw/shared'
import { useState, type ReactNode } from 'react'
import { ApiError } from '../api/client'
import { useCategories, useCreateCategory, useUpdateCategory } from '../api/hooks'
import { CategoryIconTile } from '../components/Icon'
import { PageHead } from '../components/PageHead'
import { Banner, Button, Drawer, ErrorBox, Loading } from '../components/ui'
import { errorMessage } from '../lib/errors'
import { useT } from '../lib/i18n'

type PricingType = 'PER_KG' | 'ON_INSPECTION'
type Editing = { mode: 'add' } | { mode: 'edit'; category: Category }

/**
 * Scrap items: the categories households can sell. Admins add, edit, remove and restore them; every app reads
 * them from GET /categories and refreshes on `categories.changed`. Removing hides an item; it is never deleted,
 * because past pickups, rates and ledgers refer to it.
 */
export function ItemsPage() {
  const { t, lang } = useT()
  const categories = useCategories()
  const update = useUpdateCategory()
  const [editing, setEditing] = useState<Editing | null>(null)
  const [done, setDone] = useState<string | null>(null)

  if (categories.isError) return <ErrorBox error={categories.error} onRetry={() => void categories.refetch()} />
  if (categories.isPending) return <Loading />

  const onSale = categories.data.filter((c) => c.isActive !== false)
  const removed = categories.data.filter((c) => c.isActive === false)
  const name = (c: Category) => (lang === 'bn' ? c.nameBn : c.nameEn) ?? c.code ?? ''

  const setActive = (c: Category, isActive: boolean) => {
    if (!isActive && !window.confirm(t('removeConfirm', { name: name(c) }))) return
    setDone(null)
    update.mutate(
      { code: c.code!, body: { isActive } },
      { onSuccess: (saved) => setDone(t(isActive ? 'itemRestored' : 'itemRemoved', { name: name(saved) })) },
    )
  }

  return (
    <>
      <PageHead title={t('navItems')} sub={t('itemsSub')}>
        <Button variant="primary" icon="plus" onClick={() => setEditing({ mode: 'add' })}>
          {t('addItem')}
        </Button>
      </PageHead>

      {done ? <Banner tone="ok" role="status">{done}</Banner> : null}
      {update.error ? <Banner tone="alert" role="alert">{errorMessage(update.error, lang)}</Banner> : null}

      <section className="card">
        <h2 className="card-head sub" style={{ fontFamily: 'inherit', margin: 0 }}>
          {t('itemsOnSale', { count: localDigits(onSale.length, lang) })}
        </h2>
        <ItemsTable
          items={onSale}
          lang={lang}
          actions={(c) => (
            <>
              <Button small icon="pencil" onClick={() => setEditing({ mode: 'edit', category: c })}>
                {t('editAction')}
              </Button>
              <Button
                small
                variant="danger"
                icon="trash"
                disabled={onSale.length <= 1 || update.isPending}
                title={onSale.length <= 1 ? t('lastItem') : undefined}
                onClick={() => setActive(c, false)}
              >
                {t('removeItem')}
              </Button>
            </>
          )}
        />
      </section>
      <p className="note">{t('itemsRateNote')}</p>

      {removed.length > 0 ? (
        <section className="card">
          <h2 className="card-head sub" style={{ fontFamily: 'inherit', margin: 0 }}>
            {t('itemsRemoved', { count: localDigits(removed.length, lang) })}
          </h2>
          <ItemsTable
            items={removed}
            lang={lang}
            muted
            actions={(c) => (
              <Button small icon="refresh" disabled={update.isPending} onClick={() => setActive(c, true)}>
                {t('restoreItem')}
              </Button>
            )}
          />
          <p className="note" style={{ padding: '0 16px 14px' }}>{t('itemsRemovedNote')}</p>
        </section>
      ) : null}

      {editing ? (
        <ItemDrawer
          editing={editing}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setEditing(null)
            setDone(t('itemSaved', { name: name(saved) }))
          }}
        />
      ) : null}
    </>
  )
}

function ItemsTable({
  items,
  lang,
  muted,
  actions,
}: {
  items: Category[]
  lang: Lang
  muted?: boolean
  actions: (c: Category) => ReactNode
}) {
  const { t } = useT()
  const other = lang === 'bn' ? 'en' : 'bn'
  return (
    <div className="table-wrap">
      <table style={{ minWidth: 640, fontSize: 15 }}>
        <thead>
          <tr>
            <th>{t('colItem')}</th>
            <th>{t('colPricing')}</th>
            <th>{t('colCode')}</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {items.map((c) => {
            const hint = lang === 'bn' ? c.hintBn : c.hintEn
            return (
              <tr key={c.code} data-testid={`item-${c.code}`} className={muted ? 'muted' : undefined}>
                <td>
                  <div className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                    <CategoryIconTile icon={c.icon} />
                    <div>
                      <div style={{ fontWeight: 600 }}>{lang === 'bn' ? c.nameBn : c.nameEn}</div>
                      <div className="sub-line" style={{ fontSize: 13 }}>{other === 'bn' ? c.nameBn : c.nameEn}</div>
                      {hint ? <div className="sub-line" style={{ fontSize: 13 }}>{hint}</div> : null}
                    </div>
                  </div>
                </td>
                <td className="muted">{c.pricingType === 'ON_INSPECTION' ? t('onInspection') : t('perKg')}</td>
                <td className="muted"><code>{c.code}</code></td>
                <td>
                  <div className="row" style={{ justifyContent: 'flex-end', flexWrap: 'nowrap' }}>{actions(c)}</div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** Add or edit form. Code and pricing type are fixed once added. */
function ItemDrawer({ editing, onClose, onSaved }: { editing: Editing; onClose: () => void; onSaved: (c: Category) => void }) {
  const { t, lang } = useT()
  const create = useCreateCategory()
  const update = useUpdateCategory()
  const start = editing.mode === 'edit' ? editing.category : null
  const [nameBn, setNameBn] = useState(start?.nameBn ?? '')
  const [nameEn, setNameEn] = useState(start?.nameEn ?? '')
  const [hintBn, setHintBn] = useState(start?.hintBn ?? '')
  const [hintEn, setHintEn] = useState(start?.hintEn ?? '')
  const [pricingType, setPricingType] = useState<PricingType>(start?.pricingType ?? 'PER_KG')
  const [icon, setIcon] = useState<CategoryIcon>((start?.icon as CategoryIcon | undefined) ?? 'box')

  const adding = editing.mode === 'add'
  const code = adding ? categoryCodeFromName(nameEn) : (start?.code ?? null)
  const saving = create.isPending || update.isPending
  const error = create.error ?? update.error
  const canSave = nameBn.trim() !== '' && nameEn.trim() !== '' && code !== null && !saving

  const save = () => {
    const fields = { nameBn: nameBn.trim(), nameEn: nameEn.trim(), hintBn: hintBn.trim() || null, hintEn: hintEn.trim() || null, icon }
    if (adding) create.mutate({ ...fields, pricingType }, { onSuccess: onSaved })
    else update.mutate({ code: start!.code!, body: fields }, { onSuccess: onSaved })
  }

  return (
    <Drawer title={adding ? t('addItem') : t('editItem')} onClose={onClose}>
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault()
          if (canSave) save()
        }}
      >
        <label className="field">
          {t('nameBnLabel')}
          <input type="text" lang="bn" value={nameBn} maxLength={60} onChange={(e) => setNameBn(e.target.value)} />
        </label>
        <div className="stack" style={{ gap: 8 }}>
          <label className="field">
            {t('nameEnLabel')}
            <input
              type="text"
              lang="en"
              value={nameEn}
              maxLength={60}
              aria-invalid={adding && nameEn.trim() !== '' && code === null}
              aria-describedby="item-code-note"
              onChange={(e) => setNameEn(e.target.value)}
            />
          </label>
          {adding && nameEn.trim() !== '' ? (
            code ? (
              <span id="item-code-note" className="sub-line" style={{ fontSize: 13 }}>{t('codePreview', { code })}</span>
            ) : (
              <span id="item-code-note" className="alert" style={{ fontSize: 13 }}>{t('codeMissing')}</span>
            )
          ) : null}
        </div>
        <label className="field">
          {t('hintBnLabel')}
          <input type="text" lang="bn" value={hintBn} maxLength={120} onChange={(e) => setHintBn(e.target.value)} />
        </label>
        <div className="stack" style={{ gap: 8 }}>
          <label className="field">
            {t('hintEnLabel')}
            <input type="text" lang="en" value={hintEn} maxLength={120} aria-describedby="item-hint-note" onChange={(e) => setHintEn(e.target.value)} />
          </label>
          <span id="item-hint-note" className="sub-line" style={{ fontSize: 13 }}>{t('hintHelp')}</span>
        </div>

        <fieldset className="options">
          <legend>{t('pricingLabel')}</legend>
          {(['PER_KG', 'ON_INSPECTION'] as const).map((p) => (
            <label key={p} className="radio">
              <input type="radio" name="pricing" checked={pricingType === p} disabled={!adding} onChange={() => setPricingType(p)} />
              <span>
                <strong>{p === 'PER_KG' ? t('perKg') : t('onInspection')}</strong>
                <span className="sub-line" style={{ display: 'block', fontSize: 13 }}>
                  {p === 'PER_KG' ? t('pricingPerKgHelp') : t('pricingInspectionHelp')}
                </span>
              </span>
            </label>
          ))}
          {!adding ? (
            <span className="sub-line" style={{ fontSize: 13 }}>
              {t('codePreview', { code: code ?? '' })} · {t('pricingFixed')}
            </span>
          ) : null}
        </fieldset>

        <fieldset className="options">
          <legend>{t('iconLabel')}</legend>
          <div className="icon-grid" role="radiogroup" aria-label={t('iconLabel')}>
            {CATEGORY_ICONS.map((key) => (
              <button
                key={key}
                type="button"
                className="icon-choice"
                role="radio"
                aria-checked={icon === key}
                aria-pressed={icon === key}
                onClick={() => setIcon(key)}
              >
                <CategoryIconTile icon={key} size={36} />
                {t(`icon_${key}`)}
              </button>
            ))}
          </div>
        </fieldset>

        {error ? <Banner tone="alert" role="alert">{saveError(error, lang, t)}</Banner> : null}
        <Button type="submit" variant="primary" icon="check" busy={saving} disabled={!canSave}>
          {t('saveItem')}
        </Button>
      </form>
    </Drawer>
  )
}

/** The API's "code taken" refusal in the reader's language; anything else as usual. */
function saveError(error: unknown, lang: Lang, t: ReturnType<typeof useT>['t']): string {
  if (error instanceof ApiError && typeof error.details.existingCode === 'string') {
    const code = error.details.existingCode
    return error.details.existingIsActive === false ? t('codeTakenRemoved', { code }) : t('codeTaken', { code })
  }
  if (error instanceof ApiError && error.details.field === 'nameEn') return t('codeMissing')
  return errorMessage(error, lang)
}
