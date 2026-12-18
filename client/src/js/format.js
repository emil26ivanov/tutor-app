// -- DATE FORMAT HELPERS --
// the server sends dates as ISO text: "2027-01-20T15:00:00.000Z"

// "2027-01-20T15:00:00.000Z" -> "mer. 20 janv."
export function formatDay(iso) {
    return new Date(iso).toLocaleDateString('fr-CA', { weekday: 'short', day: 'numeric', month: 'short' })
}

// "2027-01-20T15:00:00.000Z" -> "10 h 00"
export function formatTime(iso) {
    return new Date(iso).toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' })
}
