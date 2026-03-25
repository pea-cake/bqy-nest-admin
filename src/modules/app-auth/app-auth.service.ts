import { Injectable } from '@nestjs/common'
import Redis from 'ioredis'

import { InjectRedis } from '~/common/decorators/inject-redis.decorator'
import { BusinessException } from '~/common/exceptions/biz.exception'
import { ErrorEnum } from '~/constants/error-code.constant'
import { TokenService } from '~/modules/auth/services/token.service'

import { AppUserService } from '../app-user/app-user.service'

import { AppSmsLoginDto } from './dto/sms.dto'
import { AppWechatBindPhoneDto, AppWechatLoginDto } from './dto/wechat.dto'
import { AppLoginToken } from './models/login.model'
import { AppSmsService } from './services/app-sms.service'
import { WechatAuthService } from './services/wechat-auth.service'

@Injectable()
export class AppAuthService {
  constructor(
    private readonly appUserService: AppUserService,
    private readonly tokenService: TokenService,
    private readonly appSmsService: AppSmsService,
    private readonly wechatAuthService: WechatAuthService,
    @InjectRedis() private readonly redis: Redis,
  ) {}

  async sendSmsCode(phone: string, ip: string): Promise<void> {
    await this.appSmsService.checkLimit(phone, ip)
    const code = await this.appSmsService.sendCode(phone, ip)

    // TODO: replace with real sms provider integration
    console.log(`[app-auth] sms code for ${phone}: ${code}`)
  }

  async smsLogin(dto: AppSmsLoginDto): Promise<AppLoginToken> {
    await this.appSmsService.checkCode(dto.phone, dto.code)

    let user = await this.appUserService.findByPhone(dto.phone)
    if (!user)
      user = await this.appUserService.createByPhone(dto.phone, 'sms')

    const token = await this.tokenService.generateAccessToken(
      user.id,
      [],
      {
        userType: 'app',
        clientType: dto.clientType,
      },
    )

    await this.appUserService.updateLoginInfo(user.id)

    return {
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
      needBindPhone: false,
    }
  }

  async wechatLogin(dto: AppWechatLoginDto): Promise<AppLoginToken> {
    const { openid, unionid } = await this.wechatAuthService.getOpenIdByCode(dto.code)

    let user = await this.appUserService.findByWechatId(openid, unionid)
    if (!user)
      user = await this.appUserService.createByWechat(openid, unionid)

    if (!user.phone) {
      const bindToken = `bind:${openid}:${Date.now()}`
      await this.redis.set(`app:wechat:bind:${bindToken}`, JSON.stringify({ uid: user.id }), 'EX', 60 * 10)

      return {
        accessToken: '',
        refreshToken: '',
        needBindPhone: true,
        bindToken,
      }
    }

    const token = await this.tokenService.generateAccessToken(
      user.id,
      [],
      {
        userType: 'app',
        clientType: dto.clientType,
      },
    )

    await this.appUserService.updateLoginInfo(user.id, {
      wechatOpenid: openid,
      wechatUnionid: unionid,
    })

    return {
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
      needBindPhone: false,
    }
  }

  async bindWechatPhone(dto: AppWechatBindPhoneDto): Promise<AppLoginToken> {
    await this.appSmsService.checkCode(dto.phone, dto.code)

    const bindRedisKey = `app:wechat:bind:${dto.bindToken}`
    const raw = await this.redis.get(bindRedisKey)
    if (!raw)
      throw new BusinessException(ErrorEnum.INVALID_LOGIN)

    const { uid } = JSON.parse(raw) as { uid: number }
    await this.appUserService.bindPhone(uid, dto.phone)
    await this.redis.del(bindRedisKey)

    const token = await this.tokenService.generateAccessToken(uid, [], { userType: 'app', clientType: 'h5' })

    return {
      accessToken: token.accessToken,
      refreshToken: token.refreshToken,
      needBindPhone: false,
    }
  }
}
