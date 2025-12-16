// pinia token store
import { defineStore } from 'pinia'

export const useTokenStore = defineStore('token', {
    state: () => ({
        token: localStorage.getItem('token') || ''
    }),
    actions: {
        setToken(newToken: string) {
            this.token = newToken
            localStorage.setItem('token', newToken)
        },
        clearToken() {
            this.token = ''
            localStorage.removeItem('token')
        }
    }
})