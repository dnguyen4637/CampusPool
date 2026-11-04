// Remembers the apartment search and filters so the "Apt Search" link returns to them.
let lastSearch = ''

export function rememberApartmentSearch(search) {
  lastSearch = search
}

export function apartmentSearchPath() {
  return `/apartments${lastSearch}`
}
