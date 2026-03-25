import { Body, Controller, Get, Put } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'

import { ApiSecurityAuth } from '~/common/decorators/swagger.decorator'
import { AuthUser } from '~/modules/auth/decorators/auth-user.decorator'

import { AppUserService } from './app-user.service'
import { AppUserUpdateDto } from './dto/app-user.dto'

@ApiTags('AppUser - 客户端用户')
@ApiSecurityAuth()
@Controller('app-user')
export class AppUserController {
  constructor(private readonly appUserService: AppUserService) {}

  @Get('profile')
  @ApiOperation({ summary: '获取客户端用户资料' })
  async profile(@AuthUser('uid') uid: number) {
    return this.appUserService.profile(uid)
  }

  @Put('profile')
  @ApiOperation({ summary: '更新客户端用户资料' })
  async update(@AuthUser('uid') uid: number, @Body() dto: AppUserUpdateDto): Promise<void> {
    await this.appUserService.updateProfile(uid, dto)
  }
}
