import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { IsInt, IsMobilePhone, IsOptional, IsString, MaxLength, Min } from 'class-validator'

import { PagerDto } from '~/common/dto/pager.dto'

export class AppUserQueryDto extends PagerDto {
  @ApiProperty({ required: false, description: '手机号' })
  @IsOptional()
  @IsMobilePhone('zh-CN', {}, { message: '手机号格式不正确' })
  phone?: string

  @ApiProperty({ required: false, description: '昵称' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  nickname?: string

  @ApiProperty({ required: false, description: '状态(1启用,0禁用)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  status?: number
}

export class AppUserManageDto {
  @ApiProperty({ required: false, description: '手机号' })
  @IsOptional()
  @IsMobilePhone('zh-CN', {}, { message: '手机号格式不正确' })
  phone?: string

  @ApiProperty({ required: false, description: '昵称' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  nickname?: string

  @ApiProperty({ required: false, description: '头像' })
  @IsOptional()
  @IsString()
  avatar?: string

  @ApiProperty({ required: false, description: '状态(1启用,0禁用)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  status?: number
}
