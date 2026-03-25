import { ApiProperty } from '@nestjs/swagger'

export class AppLoginToken {
  @ApiProperty({ description: '访问令牌' })
  accessToken: string

  @ApiProperty({ description: '刷新令牌' })
  refreshToken: string

  @ApiProperty({ description: '是否需要绑定手机号', default: false })
  needBindPhone: boolean

  @ApiProperty({ description: '临时绑定token', required: false })
  bindToken?: string
}
