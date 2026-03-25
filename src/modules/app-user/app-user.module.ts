import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { AppUserController } from './app-user.controller'
import { AppUserEntity } from './app-user.entity'
import { AppUserService } from './app-user.service'
import { ManageAppUserController } from './manage-app-user.controller'

@Module({
  imports: [TypeOrmModule.forFeature([AppUserEntity])],
  providers: [AppUserService],
  controllers: [AppUserController, ManageAppUserController],
  exports: [TypeOrmModule, AppUserService],
})
export class AppUserModule {}
