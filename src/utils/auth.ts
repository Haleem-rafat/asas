import jwtDecode from 'jwt-decode'
import api from '../api'
import {axios} from '../config/axios-config'
import {type ITokenData} from '../app/types/auth.type'

interface TTokenObject {
  newAccessToken: string
  newRefreshToken: string
}

let accessToken = ''
let refreshToken = localStorage.getItem('token') ?? ''

class Auth {
  async getDecodedToken(): Promise<ITokenData | null> {
    const token = await this.getToken()

    if (!token) return null
    return this._decodeToken(token)
  }

  async getUser(): Promise<ITokenData | null> {
    const token = await this.getToken()

    if (!token) return null
    return this._decodeToken(token)
  }

  setToken({newAccessToken, newRefreshToken}: TTokenObject): void {
    accessToken = newAccessToken
    refreshToken = newRefreshToken

    localStorage.setItem('token', newRefreshToken ?? '')
  }

  logout(): void {
    this.setToken({newAccessToken: '', newRefreshToken: ''})
  }

  async getToken(): Promise<string | null> {
    if (this.hasExpired()) return await this.refreshToken()
    else return accessToken
  }

  async refreshToken(): Promise<string | null> {
    if (!this.hasExpired()) return accessToken
    if (!refreshToken) return null

    try {
      const data = await axios
        .post(api.auth.refreshToken, {refreshToken})
        .then(res => res.data)

      this.setToken({
        newAccessToken: data.data.accessToken,
        newRefreshToken: data.data.refreshToken,
      })
      return data.data.accessToken as string
    } catch (e) {
      console.error(e)
      return null
      // window.location.href = routes.auth.login
    }
  }

  hasExpired(): boolean {
    if (!accessToken) return true
    const decodeToken = jwtDecode<ITokenData>(accessToken)
    const now = new Date().getTime() / 1000

    if (!decodeToken || now > decodeToken.exp) {
      return true
    } else {
      return false
    }
  }

  _decodeToken(token: string): ITokenData | null {
    try {
      const decoded = jwtDecode<ITokenData>(token)
      return decoded
    } catch (e) {
      return null
    }
  }
}

export default Object.freeze(new Auth())
