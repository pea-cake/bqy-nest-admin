import { ApiProperty } from '@nestjs/swagger'
import { IsIn, IsMobilePhone, IsOptional, IsString, MaxLength, MinLength } from 'class-validator'

export class SendAppSmsCodeDto {
  @ApiProperty({ description: '手机号' })
  @IsMobilePhone('zh-CN', {}, { message: '手机号格式不正确' })
  phone: string
}

export class AppSmsLoginDto {
  @ApiProperty({ description: '手机号' })
  @IsMobilePhone('zh-CN', {}, { message: '手机号格式不正确' })
  phone: string

  @ApiProperty({ description: '验证码' })
  @IsString()
  @MinLength(4)
  @MaxLength(6)
  code: string

  @ApiProperty({ description: '客户端类型', example: 'h5' })
  @IsIn(['h5', 'ios', 'android'])
  clientType: 'h5' | 'ios' | 'android'

  @ApiProperty({ description: '设备ID', required: false })
  @IsOptional()
  @IsString()
  deviceId?: string
}
