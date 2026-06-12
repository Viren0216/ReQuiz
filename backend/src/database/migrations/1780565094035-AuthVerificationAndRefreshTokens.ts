import { MigrationInterface, QueryRunner } from "typeorm";

export class AuthVerificationAndRefreshTokens1780565094035 implements MigrationInterface {
    name = 'AuthVerificationAndRefreshTokens1780565094035'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`users\` ADD COLUMN \`emailVerificationTokenHash\` varchar(255) NULL`);
        await queryRunner.query(`ALTER TABLE \`users\` ADD COLUMN \`emailVerificationTokenExpiresAt\` datetime NULL`);
        await queryRunner.query(`CREATE TABLE \`refresh_tokens\` (\`id\` int NOT NULL AUTO_INCREMENT, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`tokenHash\` varchar(255) NOT NULL, \`expiresAt\` datetime NOT NULL, \`revoked\` boolean NOT NULL DEFAULT false, \`userId\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE INDEX \`IDX_REFRESH_TOKENS_TOKEN_HASH\` ON \`refresh_tokens\` (\`tokenHash\`)`);
        await queryRunner.query(`CREATE INDEX \`IDX_USERS_EMAIL_VERIFICATION_TOKEN_HASH\` ON \`users\` (\`emailVerificationTokenHash\`)`);
        await queryRunner.query(`ALTER TABLE \`refresh_tokens\` ADD CONSTRAINT \`FK_refresh_tokens_user\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`refresh_tokens\` DROP FOREIGN KEY \`FK_refresh_tokens_user\``);
        await queryRunner.query(`DROP INDEX \`IDX_REFRESH_TOKENS_TOKEN_HASH\` ON \`refresh_tokens\``);
        await queryRunner.query(`DROP TABLE \`refresh_tokens\``);
        await queryRunner.query(`DROP INDEX \`IDX_USERS_EMAIL_VERIFICATION_TOKEN_HASH\` ON \`users\``);
        await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`emailVerificationTokenExpiresAt\``);
        await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`emailVerificationTokenHash\``);
    }
}
