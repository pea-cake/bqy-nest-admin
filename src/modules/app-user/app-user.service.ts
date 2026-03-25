import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { isEmpty, isNil } from 'lodash'
import { Like, Repository } from 'typeorm'

import { BusinessException } from '~/common/exceptions/biz.exception'
import { ErrorEnum } from '~/constants/error-code.constant'
import { paginate } from '~/helper/paginate'

import { AppUserEntity } from './app-user.entity'
import { AppUserUpdateDto } from './dto/app-user.dto'
import { AppUserManageDto, AppUserQueryDto } from './dto/manage-app-user.dto'

@Injectable()
export class AppUserService {
  constructor(
    @InjectRepository(AppUserEntity)
    private readonly appUserRepository: Repository<AppUserEntity>,
  ) {}

  async findById(id: number) {
    return this.appUserRepository.findOneBy({ id })
  }

  async findByPhone(phone: string) {
    return this.appUserRepository.findOneBy({ phone })
  }

  async findByWechatId(openid?: string, unionid?: string) {
    if (unionid) {
      const byUnionid = await this.appUserRepository.findOneBy({ wechatUnionid: unionid })
      if (byUnionid)
        return byUnionid
    }

    if (openid)
      return this.appUserRepository.findOneBy({ wechatOpenid: openid })

    return null
  }

  async createByPhone(phone: string, source = 'sms') {
    const user = this.appUserRepository.create({
      phone,
      registerSource: source,
      lastLoginAt: new Date(),
    })
    return this.appUserRepository.save(user)
  }

  async createByWechat(openid: string, unionid?: string) {
    const user = this.appUserRepository.create({
      wechatOpenid: openid,
      wechatUnionid: unionid,
      registerSource: 'wechat',
      lastLoginAt: new Date(),
    })
    return this.appUserRepository.save(user)
  }

  async bindPhone(uid: number, phone: string) {
    const existing = await this.findByPhone(phone)
    if (existing && existing.id !== uid)
      throw new BusinessException(ErrorEnum.SYSTEM_USER_EXISTS)

    await this.appUserRepository.update(uid, { phone })
  }

  async updateProfile(uid: number, dto: AppUserUpdateDto): Promise<void> {
    const user = await this.findById(uid)
    if (isEmpty(user))
      throw new BusinessException(ErrorEnum.USER_NOT_FOUND)

    await this.appUserRepository.update(uid, dto)
  }

  async updateLoginInfo(uid: number, patch?: Partial<AppUserEntity>) {
    await this.appUserRepository.update(uid, {
      ...patch,
      lastLoginAt: new Date(),
    })
  }

  async profile(uid: number) {
    const user = await this.findById(uid)
    if (isEmpty(user))
      throw new BusinessException(ErrorEnum.USER_NOT_FOUND)

    return user
  }

  async list(dto: AppUserQueryDto) {
    const { page, pageSize, nickname, phone, status } = dto

    return paginate(this.appUserRepository, { page, pageSize }, {
      where: {
        ...(nickname ? { nickname: Like(`%${nickname}%`) } : null),
        ...(phone ? { phone: Like(`%${phone}%`) } : null),
        ...(!isNil(status) ? { status } : null),
      },
      order: { id: 'DESC' },
    })
  }

  async info(id: number) {
    return this.profile(id)
  }

  async adminUpdate(id: number, dto: AppUserManageDto): Promise<void> {
    const user = await this.findById(id)
    if (isEmpty(user))
      throw new BusinessException(ErrorEnum.USER_NOT_FOUND)

    if (dto.phone)
      await this.bindPhone(id, dto.phone)

    const data: Partial<AppUserEntity> = {
      ...(dto.nickname ? { nickname: dto.nickname } : null),
      ...(dto.avatar ? { avatar: dto.avatar } : null),
      ...(!isNil(dto.status) ? { status: dto.status } : null),
    }

    await this.appUserRepository.update(id, data)
  }

  async delete(id: number): Promise<void> {
    const user = await this.findById(id)
    if (isEmpty(user))
      throw new BusinessException(ErrorEnum.USER_NOT_FOUND)

    await this.appUserRepository.delete(id)
  }
}
