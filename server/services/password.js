import bcrypt from 'bcrypt'

/*

bcrypt funtions are here

*/

//salting the pw 2^10
const SALT_ROUNDS = 10;

export async function hashPassword(plainPassword) {
    //salt and hash
    return await bcrypt.hash(plainPassword, SALT_ROUNDS)
}
//for login
export async function verifyPassword(plainPassword, storedHash) {
    return await bcrypt.compare(plainPassword, storedHash);
}