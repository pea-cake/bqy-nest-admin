import { Injectable } from '@nestjs/common'
import Redis from 'ioredis'

import { InjectRedis } from '~/common/decorators/inject-redis.decorator'
import { BusinessException } from '~/common/exceptions/biz.exception'
import { ErrorEnum } from '~/constants/error-code.constant'
import { randomValue } from '~/utils'

const SMS_CODE_TTL = 60 * 5
const SMS_INTERVAL_SECONDS = 60
const SMS_LIMIT_PER_DAY = 10

@Injectable()
export class AppSmsService {
  constructor(@InjectRedis() private readonly redis: Redis) {}

  private getRemainSecondsToTodayEnd() {
    const now = new Date()
    const end = new Date(now)
    end.setUTCHours(23, 59, 59, 999)
    return Math.max(1, Math.floor((end.getTime() - now.getTime()) / 1000))
  }

  async checkLimit(phone: string, ip: string): Promise<void> {
    const minuteKey = `app:sms:limit:phone:${phone}`
    if (await this.redis.get(minuteKey))
      throw new BusinessException(ErrorEnum.TOO_MANY_REQUESTS)

    const ipMinuteKey = `app:sms:limit:ip:${ip}`
    if (await this.redis.get(ipMinuteKey))
      throw new BusinessException(ErrorEnum.TOO_MANY_REQUESTS)

    const dayPhoneKey = `app:sms:limit-day:phone:${phone}`
    const dayIpKey = `app:sms:limit-day:ip:${ip}`

    const [phoneDayCount, ipDayCount] = await this.redis.mget(dayPhoneKey, dayIpKey)
    if (Number(phoneDayCount || 0) >= SMS_LIMIT_PER_DAY || Number(ipDayCount || 0) >= SMS_LIMIT_PER_DAY)
      throw new BusinessException(ErrorEnum.MAXIMUM_FIVE_VERIFICATION_CODES_PER_DAY)
  }

  async sendCode(phone: string, ip: string) {
    const code = randomValue(6, '1234567890')

    await this.redis.set(`app:sms:code:${phone}`, code, 'EX', SMS_CODE_TTL)
    await this.redis.set(`app:sms:limit:phone:${phone}`, '1', 'EX', SMS_INTERVAL_SECONDS)
    await this.redis.set(`app:sms:limit:ip:${ip}`, '1', 'EX', SMS_INTERVAL_SECONDS)

    const remain = this.getRemainSecondsToTodayEnd()
    await this.redis.incr(`app:sms:limit-day:phone:${phone}`)
    await this.redis.expire(`app:sms:limit-day:phone:${phone}`, remain)
    await this.redis.incr(`app:sms:limit-day:ip:${ip}`)
    await this.redis.expire(`app:sms:limit-day:ip:${ip}`, remain)

    // TODO: integrate real SMS provider here
    return code
  }

  async checkCode(phone: string, code: string): Promise<void> {
    const redisCode = await this.redis.get(`app:sms:code:${phone}`)
    if (!redisCode || redisCode !== code)
      throw new BusinessException(ErrorEnum.INVALID_VERIFICATION_CODE)

    await this.redis.del(`app:sms:code:${phone}`)
  }
}
