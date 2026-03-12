import alovaInstance from "../alova"

const ClientID = 'Ov23limQ4U8ZVAlzkjPu'
const Clientsecret = 'c33b2007baf223fb6dc3b38d1bfd5ac646deffd1'
const url = 'https://github.com/login/oauth/access_token?'
// OAuth 登录
const OAuth = async () => {
    await alovaInstance.Post(url + `client_id=${ClientID}&client_secret=${Clientsecret}`).send()
}
