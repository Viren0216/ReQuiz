import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialMigration1780565094034 implements MigrationInterface {
    name = 'InitialMigration1780565094034'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`questions\` DROP COLUMN \`questionTextwithedit\``);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`questions\` ADD \`questionTextwithedit\` text NOT NULL`);
    }

}
