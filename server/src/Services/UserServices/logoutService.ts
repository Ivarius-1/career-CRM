import jwt from 'jsonwebtoken'
import { deleteTokenUtil } from '../../Utils/tokenUtils.js'

export const logoutService = async(refreshToken: string) => {
    const decoded = jwt.decode(refreshToken) as {id: number, tokenId: string}

    if(decoded){
        await deleteTokenUtil(decoded.id, decoded.tokenId)
    }
}