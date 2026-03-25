import { Module } from '@nestjs/common'

import { AppUserModule } from '../app-user/app-user.module'
import { AuthModule } from '../auth/auth.module'

import { AppAuthController } from './app-auth.controller'
import { AppAuthService } from './app-auth.service'
import { AppSmsService } from './services/app-sms.service'
import { WechatAuthService } from './services/wechat-auth.service'

@Module({
  imports: [AppUserModule, AuthModule],
  controllers: [AppAuthController],
  providers: [AppAuthService, AppSmsService, WechatAuthService],
})
export class AppAuthModule {}
