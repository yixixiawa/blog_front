// pinia token store
import { defineStore } from 'pinia'

export const useTokenStore = defineStore('token', {
    state: () => ({
        token: localStorage.getItem('token') || '',
        isAdmin: localStorage.getItem('isAdmin') === 'true',
    }),
    actions: {
        setToken(newToken: string) {
            this.token = newToken
            localStorage.setItem('token', newToken)
        },
        setAdmin(value: boolean) {
            this.isAdmin = value
            localStorage.setItem('isAdmin', String(value))
        },
        clearToken() {
            this.token = ''
            this.isAdmin = false
            localStorage.removeItem('token')
            localStorage.removeItem('isAdmin')
        }
    }
})