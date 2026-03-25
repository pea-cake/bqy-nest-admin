import { ApiProperty } from '@nestjs/swagger'
import { IsIn, IsMobilePhone, IsString, MaxLength, MinLength } from 'class-validator'

export class AppWechatLoginDto {
  @ApiProperty({ description: '微信授权code' })
  @IsString()
  code: string

  @ApiProperty({ description: '客户端类型', example: 'h5' })
  @IsIn(['h5', 'ios', 'android'])
  clientType: 'h5' | 'ios' | 'android'
}

export class AppWechatBindPhoneDto {
  @ApiProperty({ description: '绑定态 token' })
  @IsString()
  bindToken: string

  @ApiProperty({ description: '手机号' })
  @IsMobilePhone('zh-CN', {}, { message: '手机号格式不正确' })
  phone: string

  @ApiProperty({ description: '验证码' })
  @IsString()
  @MinLength(4)
  @MaxLength(6)
  code: string
}
