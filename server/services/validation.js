/*

Back end validation funcitons in here

*/


//empty text
export function isEmpty(value) {
    return typeof value !== 'string' || value.trim() === ''
}

//good id
export function isId(value) {
    //only digits
    if (!/^[0-9]+$/.test(value)) return false
    const id = Number(value)
    return id > 0 && id <= 2147483647
}

//any error
export function hasErrors(errors) {
    return Object.keys(errors).length > 0
}
