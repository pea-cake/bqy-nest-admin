import { Column, Entity } from 'typeorm'

import { CommonEntity } from '~/common/entity/common.entity'

@Entity({ name: 'app_user' })
export class AppUserEntity extends CommonEntity {
  @Column({ unique: true, nullable: true, length: 20 })
  phone: string

  @Column({ name: 'wechat_openid', unique: true, nullable: true, length: 64 })
  wechatOpenid: string

  @Column({ name: 'wechat_unionid', unique: true, nullable: true, length: 64 })
  wechatUnionid: string

  @Column({ nullable: true, length: 64 })
  nickname: string

  @Column({ nullable: true })
  avatar: string

  @Column({ type: 'tinyint', default: 1 })
  status: number

  @Column({ name: 'register_source', length: 20, default: 'sms' })
  registerSource: string

  @Column({ name: 'last_login_at', nullable: true })
  lastLoginAt: Date
}
