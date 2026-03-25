import { ConfigType, registerAs } from '@nestjs/config'

import { env } from '~/global/env'

export const wechatRegToken = 'wechat'

export const WechatConfig = registerAs(wechatRegToken, () => ({
  appId: env('WECHAT_APP_ID'),
  appSecret: env('WECHAT_APP_SECRET'),
}))

export type IWechatConfig = ConfigType<typeof WechatConfig>
