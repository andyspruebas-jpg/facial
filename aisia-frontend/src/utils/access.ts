import { getStoredUserInfo } from './auth'

const LIMITED_ACCOUNT_EMAIL = 'farmaciaschavez@ati.com.bo'
const LIMITED_ACCOUNT_USERNAME = 'farmaciaschavez@ati.com.bo'

const normalize = (value: unknown) =>
  String(value ?? '')
    .trim()
    .toLowerCase()

export const isAdminAccount = (): boolean => {
  const userInfo = getStoredUserInfo()
  return userInfo?._isAdmin === true || normalize(userInfo?._loginUsername) === 'admin@ati.com.bo'
}

export const isNubaAccount = (): boolean => {
  const userInfo = getStoredUserInfo()
  // Admin is technically Nuba too in terms of branding, but we might want to distinguish
  return userInfo?._isNuba === true || normalize(userInfo?._loginUsername) === 'adelabarra@ati.com.bo'
}

export const isFarmaciasChavezAccount = (): boolean => {
  const userInfo = getStoredUserInfo()
  if (!userInfo) return false

  if (userInfo._isChavez === true) return true

  const candidates = [
    userInfo._loginUsername,
    userInfo.username,
    userInfo.userName,
    userInfo.dlzh,
    userInfo.loginName,
    userInfo.account,
    userInfo.email,
    userInfo.mail,
    userInfo.dzyx,
  ]
    .map(normalize)
    .filter(Boolean)

  return candidates.includes(LIMITED_ACCOUNT_EMAIL) || candidates.includes(LIMITED_ACCOUNT_USERNAME)
}

export const canViewMeasurements = (): boolean => true

export const canViewSkinAnalysis = (): boolean => true

export const canManageCatalog = (): boolean => !isFarmaciasChavezAccount()

export const canViewSettings = (): boolean => true

export const canViewAccountsCenter = (): boolean => true

export const canViewComments = (): boolean => true
