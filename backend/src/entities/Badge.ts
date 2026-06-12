import { Entity, Column, OneToMany } from "typeorm";
import { BaseEntity } from "./base/BaseEntity.js";
import { UserBadge } from "./UserBadge.js";


export enum BadgeType {
  BEGINNER = "beginner",
  EXPLORER = "explorer",
  EXPERT = "expert",
  CHAMPION = "champion",
}

@Entity("badges")
export class Badge extends BaseEntity {
  @Column({ type: "enum", enum: BadgeType, unique: true })
  type!: BadgeType;

  @Column({ type: "varchar", length: 100 })
  name!: string;

  @Column({ type: "text" })
  description!: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  iconUrl?: string;

  @OneToMany(() => UserBadge, (userBadge) => userBadge.badge)
  userBadges!: UserBadge[];
}
