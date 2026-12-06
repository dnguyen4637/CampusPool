import { useEffect, useRef } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { ApartmentCard } from '../components/ApartmentCard.jsx'
import { LoadFallback } from '../components/Feedback.jsx'
import { HelpPanel } from '../components/HelpPanel.jsx'
import { SearchIcon } from '../components/Icons.jsx'
import { useApi, usePageTitle } from '../hooks.js'
import { rememberApartmentSearch } from '../lastSearch.js'

const FILTERS = [
  { key: 'near', label: 'Within 1 mile', test: (apartment) => apartment.distanceMiles <= 1 },
  { key: 'pets', label: 'Pets allowed', test: (apartment) => apartment.petsAllowed },
  { key: '1b1b', label: '1B1B available', test: (apartment) => apartment.floorplans.includes('1B1B') },
]

const PRICES = [
  { key: 'under1000', label: 'Under $1,000', test: rent => rent < 1000 },
  { key: 'middle', label: '$1,000–$1,300', test: rent => rent >= 1000 && rent <= 1300 },
  { key: 'under1500', label: 'Under $1,500', test: rent => rent < 1500 },
]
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
  const hasCriteria = query !== '' || activeFilters.length > 0

  useEffect(() => {
    rememberApartmentSearch(location.search)
  }, [location.search])

  function updateCriteria(nextQuery, nextFilters) {
    const next = new URLSearchParams()
    if (sort) next.set('sort', sort.key)
    if (nextQuery) next.set('q', nextQuery)
    if (nextFilters.length > 0) next.set('filters', nextFilters.join(','))
    setParams(next, { replace: true })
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
      matchesSearch(apartment, query) && (!price || price.test(apartment.dealRent)) && tests.every((filter) => filter.test(apartment)),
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
          Card prices and the Price filter both use the rent with the deal. Search, Price, and the
          filter buttons work together, and Sort by reorders whatever is showing.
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
        <label htmlFor="price-filter" className="select-label">
          Price
        </label>
        <select id="price-filter" value={price?.key ?? ''} onChange={event => {
            const chips = activeFilters.filter(key => !PRICES.some(option => option.key === key))
            updateCriteria(query, event.target.value ? [...chips, event.target.value] : chips)
          }}>
            <option value="">Any price</option>
            {PRICES.map(option => <option key={option.key} value={option.key}>{option.label}</option>)}
        </select>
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
          <button type="button" className="link-button" onClick={() => updateCriteria('', [])}>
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
          <p>No apartments match that. Try a different search or remove a filter.</p>
        </div>
      )}
    </div>
  )
}
