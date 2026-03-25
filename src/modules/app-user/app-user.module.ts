import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { AppUserController } from './app-user.controller'
import { AppUserEntity } from './app-user.entity'
import { AppUserService } from './app-user.service'

@Module({
  imports: [TypeOrmModule.forFeature([AppUserEntity])],
  providers: [AppUserService],
  controllers: [AppUserController],
  exports: [TypeOrmModule, AppUserService],
})
export class AppUserModule {}
