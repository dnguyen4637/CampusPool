import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { ApartmentCard } from '../components/ApartmentCard.jsx'
import { LoadFallback } from '../components/Feedback.jsx'
import { HelpPanel } from '../components/HelpPanel.jsx'
import { SearchIcon } from '../components/Icons.jsx'
import { money } from '../format.js'
import { useApi, usePageTitle } from '../hooks.js'
import { rememberApartmentSearch } from '../lastSearch.js'

const FILTERS = [
  { key: 'near', label: 'Within 1 mile', test: (apartment) => apartment.distanceMiles <= 1 },
  { key: 'pets', label: 'Pets allowed', test: (apartment) => apartment.petsAllowed },
  { key: '1b1b', label: '1B1B available', test: (apartment) => apartment.floorplans.includes('1B1B') },
]

// Price presets from before the rent fields existed. Old links that use them
// still filter the same way (the "under" ones leave out the amount itself).
const PRICES = [
  { key: 'under1000', label: 'Under $1,000', test: rent => rent < 1000 },
  { key: 'middle', label: '$1,000–$1,300', test: rent => rent >= 1000 && rent <= 1300 },
  { key: 'under1500', label: 'Under $1,500', test: rent => rent < 1500 },
]
const isPreset = (key) => PRICES.some((option) => option.key === key)

// Reads what someone typed in a rent field. Blank means no limit. "$1,200" is fine.
function parseRent(text) {
  const cleaned = text.trim().replace(/[$,\s]/g, '')
  if (cleaned === '') return { value: null }
  if (/^-(\d+(\.\d*)?|\.\d+)$/.test(cleaned)) return { error: "can't be negative." }
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return { error: 'must be a dollar amount, like 1200.' }
  return { value: Number(cleaned) }
}

// Checks both rent fields together. Returns the bounds if they're usable, and
// an error for each field that isn't.
function checkRentRange(minText, maxText) {
  const min = parseRent(minText)
  const max = parseRent(maxText)
  const errors = {}
  if (min.error) errors.min = `Min rent ${min.error}`
  if (max.error) errors.max = `Max rent ${max.error}`
  if (!min.error && !max.error && min.value !== null && max.value !== null && min.value > max.value) {
    errors.max = 'Max rent must be the same as or more than min rent.'
    errors.min = errors.max
  }
  const valid = Object.keys(errors).length === 0
  return { valid, errors, min: min.value ?? null, max: max.value ?? null }
}

const rentParam = (value) => (value === null ? '' : String(value))
const SORTS = [
  { key: 'low', label: 'Price: Low to High', compare: (a, b) => a.dealRent - b.dealRent },
  { key: 'high', label: 'Price: High to Low', compare: (a, b) => b.dealRent - a.dealRent },
  { key: 'savings', label: 'Biggest Group Savings', compare: (a, b) => b.discount - a.discount },
  { key: 'distance', label: 'Closest to Georgia Tech', compare: (a, b) => a.distanceMiles - b.distanceMiles },
]

// Ignore case and spaces so "apt1" finds "Apt 1".
const normalize = (text) => text.toLowerCase().replace(/\s+/g, '')

function matchesSearch(apartment, query) {
  const haystack = normalize(`${apartment.name} ${apartment.address} ${apartment.floorplans.join(' ')}`)
  return haystack.includes(normalize(query))
}

const SLIDER_STEP = 10
const SLIDER_GAP = 50 // Keeps the two handles apart enough to grab. Type equal values for an exact rent.

// The slider covers the listings' deal rents. A handle at either end means no
// limit on that side, so dragging it all the way out clears that box.
function sliderBounds(apartments) {
  const rents = apartments.map((apartment) => apartment.dealRent)
  return {
    low: Math.floor(Math.min(...rents) / 50) * 50,
    high: Math.ceil(Math.max(...rents) / 50) * 50,
  }
}

function rentSummary(min, max) {
  if (min === null && max === null) return 'Any price'
  if (min === null) return `Up to ${money(max)}`
  if (max === null) return `${money(min)} and up`
  if (min === max) return `Exactly ${money(min)}`
  return `${money(min)} to ${money(max)}`
}

function RentSlider({ bounds, min, max, summary, onChange }) {
  const clamp = (amount) => Math.min(Math.max(amount, bounds.low), bounds.high)
  const low = clamp(min ?? bounds.low)
  const high = clamp(max ?? bounds.high)
  const position = (amount) => (amount - bounds.low) / (bounds.high - bounds.low)
  const toText = (amount, end) => (amount === end ? '' : String(amount))

  return (
    <div className="budget rent-slider">
      <p className="budget__value">
        {summary} <span>per month</span>
      </p>
      <div className="budget__slider" style={{ '--low': position(low), '--high': position(high) }}>
        <input
          type="range"
          aria-label="Min rent slider"
          aria-valuetext={min === null ? 'No minimum' : `${money(min)} per month`}
          min={bounds.low}
          max={bounds.high}
          step={SLIDER_STEP}
          value={low}
          // The handle with room to move stays on top.
          style={{ zIndex: position(low) > 0.5 ? 2 : 0 }}
          onChange={(event) => {
            const next = Math.max(Math.min(Number(event.target.value), high - SLIDER_GAP), bounds.low)
            onChange(toText(next, bounds.low), max === null ? '' : String(max))
          }}
        />
        <input
          type="range"
          aria-label="Max rent slider"
          aria-valuetext={max === null ? 'No maximum' : `${money(max)} per month`}
          min={bounds.low}
          max={bounds.high}
          step={SLIDER_STEP}
          value={high}
          style={{ zIndex: 1 }}
          onChange={(event) => {
            const next = Math.min(Math.max(Number(event.target.value), low + SLIDER_GAP), bounds.high)
            onChange(min === null ? '' : String(min), toText(next, bounds.high))
          }}
        />
      </div>
      <div className="budget__ends" aria-hidden="true">
        <span>{money(bounds.low)}</span>
        <span>{money(bounds.high)}</span>
      </div>
    </div>
  )
}

function RentField({ id, label, placeholder, value, invalid, onChange }) {
  return (
    <div className={`field${invalid ? ' field--invalid' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? 'rent-error' : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}

export function Apartments() {
  usePageTitle('Apartments')
  const { data, error, reload } = useApi('/apartments')
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const searchInputRef = useRef(null)
  const resultsRef = useRef(null)

  const query = params.get('q') ?? ''
  const activeFilters = (params.get('filters') ?? '').split(',').filter(Boolean)
  const price = PRICES.find(option => activeFilters.includes(option.key))
  const sort = SORTS.find(option => option.key === params.get('sort'))
  const urlMin = params.get('min') ?? ''
  const urlMax = params.get('max') ?? ''
  // Only a usable range from the URL filters anything. A hand-edited link with
  // a bad value shows the error below and filters as if that field were blank.
  const urlRange = checkRentRange(urlMin, urlMax)
  const minRent = urlRange.errors.min ? null : urlRange.min
  const maxRent = urlRange.errors.max ? null : urlRange.max

  // What's typed in the rent fields. It can differ from the URL while a value
  // is invalid. When the URL changes some other way (clear, back, a link),
  // the fields follow it.
  const [rentDraft, setRentDraft] = useState({ min: urlMin, max: urlMax, fromMin: urlMin, fromMax: urlMax })
  if (rentDraft.fromMin !== urlMin || rentDraft.fromMax !== urlMax) {
    setRentDraft({ min: urlMin, max: urlMax, fromMin: urlMin, fromMax: urlMax })
  }
  const draftRange = checkRentRange(rentDraft.min, rentDraft.max)
  const rentErrors = draftRange.errors
  const hasRent = urlMin !== '' || urlMax !== '' || rentDraft.min !== '' || rentDraft.max !== ''
  const hasCriteria = query !== '' || activeFilters.length > 0 || hasRent

  useEffect(() => {
    rememberApartmentSearch(location.search)
  }, [location.search])

  function updateCriteria(nextQuery, nextFilters, nextRent = { min: urlMin, max: urlMax }) {
    const next = new URLSearchParams()
    if (sort) next.set('sort', sort.key)
    if (nextQuery) next.set('q', nextQuery)
    if (nextFilters.length > 0) next.set('filters', nextFilters.join(','))
    if (nextRent.min !== '') next.set('min', nextRent.min)
    if (nextRent.max !== '') next.set('max', nextRent.max)
    setParams(next, { replace: true })
  }

  // Valid rent values go straight into the URL, so results update as you
  // type and replace any old price preset. While a value is invalid, the
  // results stay on the last valid range.
  function changeRent(field, text) {
    applyRent({ ...rentDraft, [field]: text })
  }

  // The slider always produces a valid range, which replaces whatever is typed.
  function slideRent(minText, maxText) {
    applyRent({ ...rentDraft, min: minText, max: maxText })
  }

  function applyRent(draft) {
    const range = checkRentRange(draft.min, draft.max)
    if (!range.valid) {
      setRentDraft(draft)
      return
    }
    const nextRent = { min: rentParam(range.min), max: rentParam(range.max) }
    setRentDraft({ ...draft, fromMin: nextRent.min, fromMax: nextRent.max })
    updateCriteria(query, activeFilters.filter((key) => !isPreset(key)), nextRent)
  }

  function clearAll() {
    setRentDraft({ min: '', max: '', fromMin: '', fromMax: '' })
    updateCriteria('', [], { min: '', max: '' })
  }

  function toggleFilter(key) {
    const nextFilters = activeFilters.includes(key)
      ? activeFilters.filter((active) => active !== key)
      : [...activeFilters, key]
    updateCriteria(query, nextFilters)
  }

  // Results already update as you type, so the button takes you to them
  // (and closes the on-screen keyboard on a phone).
  function handleSearchSubmit(event) {
    event.preventDefault()
    if (query) resultsRef.current?.focus()
    else searchInputRef.current?.focus()
  }

  if (!data) return <LoadFallback error={error} onRetry={reload} label="Loading apartments…" />

  const tests = FILTERS.filter((filter) => activeFilters.includes(filter.key))
  const results = data.apartments.filter(
    (apartment) =>
      matchesSearch(apartment, query) &&
      (!price || price.test(apartment.dealRent)) &&
      (minRent === null || apartment.dealRent >= minRent) &&
      (maxRent === null || apartment.dealRent <= maxRent) &&
      tests.every((filter) => filter.test(apartment)),
  )

  if (sort) results.sort(sort.compare)

  return (
    <div className="page">
      <h1>Apartments</h1>
      <p className="page-intro">
        Group sign deals near Georgia Tech. Prices include the discount your group would unlock.
      </p>
      <HelpPanel summary="How do group deals work?">
        <ol>
          <li>Find an apartment with a deal you like.</li>
          <li>Join a group of students signing there.</li>
          <li>The deal applies once a group reaches the number of students it needs by the deadline.</li>
        </ol>
        <p>Floorplans list bedrooms and bathrooms, so 4B2B means 4 bedrooms and 2 bathrooms.</p>
        <p>
          Card prices and the Monthly rent filter both use the rent with the deal. Drag the slider
          or type a min and max. Each limit includes that exact amount, and a blank box (or a handle
          at the end of the slider) means no limit. Search, rent,
          and the filter buttons work together, and Sort by reorders whatever is showing.
        </p>
      </HelpPanel>

      <form className="search" role="search" onSubmit={handleSearchSubmit}>
        <input
          ref={searchInputRef}
          type="search"
          placeholder="Search by name, street, or area"
          aria-label="Search apartments"
          value={query}
          onChange={(event) => updateCriteria(event.target.value, activeFilters)}
        />
        <button className="search__button" aria-label="Search">
          <SearchIcon size={22} />
        </button>
      </form>

      <div className="filters" role="group" aria-labelledby="filter-label">
        <span id="filter-label" className="filters__label">
          Filter by
        </span>
        <fieldset className="rent-range">
          <legend>Monthly rent ($)</legend>
          {data.apartments.length > 0 && (<RentSlider
            bounds={sliderBounds(data.apartments)}
            min={minRent}
            max={maxRent}
            summary={price && minRent === null && maxRent === null ? price.label : rentSummary(minRent, maxRent)}
            onChange={slideRent}
          />)}
          <div className="rent-range__fields">
            <RentField
              id="rent-min"
              label="Min rent"
              placeholder="No min"
              value={rentDraft.min}
              invalid={Boolean(rentErrors.min)}
              onChange={(text) => changeRent('min', text)}
            />
            <RentField
              id="rent-max"
              label="Max rent"
              placeholder="No max"
              value={rentDraft.max}
              invalid={Boolean(rentErrors.max)}
              onChange={(text) => changeRent('max', text)}
            />
          </div>
          <p id="rent-error" className="rent-range__error" aria-live="polite">
            {[...new Set(Object.values(rentErrors))].join(' ')}
          </p>
          {price && (
            <p className="rent-range__note">
              This link uses the older &ldquo;{price.label}&rdquo; price filter. Enter a min or max
              rent to replace it.
            </p>
          )}
        </fieldset>
        {FILTERS.map((filter) => (
          <button
            key={filter.key}
            type="button"
            className="filter-chip"
            aria-pressed={activeFilters.includes(filter.key)}
            onClick={() => toggleFilter(filter.key)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="results-bar">
        <p ref={resultsRef} tabIndex={-1} aria-live="polite" className="results-bar__count">
          {hasCriteria
            ? `Showing ${results.length} of ${data.apartments.length} apartments`
            : `${data.apartments.length} apartments with group deals`}
        </p>
        <span className="sort-control">
          <label htmlFor="sort-results" className="select-label">
            Sort by
          </label>
          <select id="sort-results" value={sort?.key ?? ''} onChange={event => {
            const next = new URLSearchParams(params)
            if (event.target.value) next.set('sort', event.target.value)
            else next.delete('sort')
            setParams(next, { replace: true })
          }}>
            <option value="">Featured</option>
            {SORTS.map(option => <option key={option.key} value={option.key}>{option.label}</option>)}
          </select>
        </span>
        {hasCriteria && (
          <button type="button" className="link-button" onClick={clearAll}>
            Clear search and filters
          </button>
        )}
      </div>

      {results.length > 0 ? (
        <div className="apt-grid">
          {results.map((apartment) => (
            <ApartmentCard key={apartment.id} apartment={apartment} />
          ))}
        </div>
      ) : (
        <div className="empty-state empty-state--card">
          <p>No apartments match that. Try a different search, widen the rent range, or remove a filter.</p>
        </div>
      )}
    </div>
  )
}
