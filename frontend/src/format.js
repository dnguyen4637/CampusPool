export const money = (amount) => `$${amount.toLocaleString('en-US')}`

// Noon keeps the date from shifting a day in other time zones.
const parseDate = (isoDate) => new Date(`${isoDate}T12:00:00`)

export const shortDate = (isoDate) =>
  parseDate(isoDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

export const longDate = (isoDate) =>
  parseDate(isoDate).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

export const fullName = (person) => `${person.firstName} ${person.lastName}`
