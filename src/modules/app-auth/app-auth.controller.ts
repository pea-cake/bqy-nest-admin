import { Body, Controller, Headers, Post } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { Throttle } from '@nestjs/throttler'

import { Ip } from '~/common/decorators/http.decorator'
import { Public } from '~/modules/auth/decorators/public.decorator'

import { AppAuthService } from './app-auth.service'
import { AppSmsLoginDto, SendAppSmsCodeDto } from './dto/sms.dto'
import { AppWechatBindPhoneDto, AppWechatLoginDto } from './dto/wechat.dto'
import { AppLoginToken } from './models/login.model'

@ApiTags('AppAuth - 客户端认证')
@Public()
@Controller('app-auth')
export class AppAuthController {
  constructor(private readonly appAuthService: AppAuthService) {}

  @Post('sms/send')
  @ApiOperation({ summary: '发送短信验证码' })
  @Throttle({ default: { limit: 2, ttl: 60000 } })
  async sendSmsCode(@Body() dto: SendAppSmsCodeDto, @Ip() ip: string): Promise<void> {
    await this.appAuthService.sendSmsCode(dto.phone, ip)
  }

  @Post('sms/login')
  @ApiOperation({ summary: '手机号短信登录' })
  async smsLogin(@Body() dto: AppSmsLoginDto, @Ip() _ip: string, @Headers('user-agent') _ua: string): Promise<AppLoginToken> {
    return this.appAuthService.smsLogin(dto)
  }

  @Post('wechat/login')
  @ApiOperation({ summary: '微信授权登录' })
  async wechatLogin(@Body() dto: AppWechatLoginDto, @Ip() _ip: string, @Headers('user-agent') _ua: string): Promise<AppLoginToken> {
    return this.appAuthService.wechatLogin(dto)
  }

  @Post('wechat/bind-phone')
  @ApiOperation({ summary: '微信授权后绑定手机号' })
  async bindWechatPhone(@Body() dto: AppWechatBindPhoneDto): Promise<AppLoginToken> {
    return this.appAuthService.bindWechatPhone(dto)
  }
}
