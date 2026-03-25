import { MigrationInterface, QueryRunner } from 'typeorm'

export class CreateAppUser1760000000000 implements MigrationInterface {
  name = 'CreateAppUser1760000000000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE \`app_user\` (\`id\` int NOT NULL AUTO_INCREMENT, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`phone\` varchar(20) NULL, \`wechat_openid\` varchar(64) NULL, \`wechat_unionid\` varchar(64) NULL, \`nickname\` varchar(64) NULL, \`avatar\` varchar(255) NULL, \`status\` tinyint NOT NULL DEFAULT '1', \`register_source\` varchar(20) NOT NULL DEFAULT 'sms', \`last_login_at\` datetime NULL, UNIQUE INDEX \`IDX_app_user_phone\` (\`phone\`), UNIQUE INDEX \`IDX_app_user_openid\` (\`wechat_openid\`), UNIQUE INDEX \`IDX_app_user_unionid\` (\`wechat_unionid\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`)
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP INDEX `IDX_app_user_unionid` ON `app_user`')
    await queryRunner.query('DROP INDEX `IDX_app_user_openid` ON `app_user`')
    await queryRunner.query('DROP INDEX `IDX_app_user_phone` ON `app_user`')
    await queryRunner.query('DROP TABLE `app_user`')
  }
}
