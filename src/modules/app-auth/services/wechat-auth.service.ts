import { Inject, Injectable } from '@nestjs/common'
import axios from 'axios'

import { BusinessException } from '~/common/exceptions/biz.exception'
import { IWechatConfig, WechatConfig } from '~/config'
import { ErrorEnum } from '~/constants/error-code.constant'

interface WechatTokenResp {
  openid: string
  unionid?: string
  errcode?: number
  errmsg?: string
}

@Injectable()
export class WechatAuthService {
  constructor(
    @Inject(WechatConfig.KEY)
    private readonly wechatConfig: IWechatConfig,
  ) {}

  async getOpenIdByCode(code: string): Promise<{ openid: string, unionid?: string }> {
    if (!this.wechatConfig.appId || !this.wechatConfig.appSecret)
      throw new BusinessException(ErrorEnum.SERVER_ERROR)

    const url = 'https://api.weixin.qq.com/sns/oauth2/access_token'
    const { data } = await axios.get<WechatTokenResp>(url, {
      params: {
        appid: this.wechatConfig.appId,
        secret: this.wechatConfig.appSecret,
        code,
        grant_type: 'authorization_code',
      },
      timeout: 5000,
    })

    if (data.errcode || !data.openid)
      throw new BusinessException(ErrorEnum.INVALID_LOGIN)

    return {
      openid: data.openid,
      unionid: data.unionid,
    }
  }
}
