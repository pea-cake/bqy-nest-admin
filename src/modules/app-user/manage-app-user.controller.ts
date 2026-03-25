import { Body, Controller, Delete, Get, Put, Query } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'

import { ApiResult } from '~/common/decorators/api-result.decorator'
import { IdParam } from '~/common/decorators/id-param.decorator'
import { ApiSecurityAuth } from '~/common/decorators/swagger.decorator'
import { definePermission, Perm } from '~/modules/auth/decorators/permission.decorator'

import { AppUserEntity } from './app-user.entity'
import { AppUserService } from './app-user.service'
import { AppUserManageDto, AppUserQueryDto } from './dto/manage-app-user.dto'

export const appUserPermissions = definePermission('app:user', {
  LIST: 'list',
  READ: 'read',
  UPDATE: 'update',
  DELETE: 'delete',
} as const)

@ApiTags('System - 客户端用户')
@ApiSecurityAuth()
@Controller('app-users')
export class ManageAppUserController {
  constructor(private readonly appUserService: AppUserService) {}

  @Get()
  @ApiOperation({ summary: '获取客户端用户列表' })
  @ApiResult({ type: [AppUserEntity], isPage: true })
  @Perm(appUserPermissions.LIST)
  async list(@Query() dto: AppUserQueryDto) {
    return this.appUserService.list(dto)
  }

  @Get(':id')
  @ApiOperation({ summary: '获取客户端用户详情' })
  @ApiResult({ type: AppUserEntity })
  @Perm(appUserPermissions.READ)
  async info(@IdParam() id: number) {
    return this.appUserService.info(id)
  }

  @Put(':id')
  @ApiOperation({ summary: '更新客户端用户' })
  @Perm(appUserPermissions.UPDATE)
  async update(@IdParam() id: number, @Body() dto: AppUserManageDto): Promise<void> {
    await this.appUserService.adminUpdate(id, dto)
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除客户端用户' })
  @Perm(appUserPermissions.DELETE)
  async delete(@IdParam() id: number): Promise<void> {
    await this.appUserService.delete(id)
  }
}
