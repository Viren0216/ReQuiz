import { Entity, ManyToOne, JoinColumn, Column } from "typeorm";
import { BaseEntity } from "./base/BaseEntity.js";
import { User } from "./User.js";
import { Badge } from "./Badge.js";

@Entity("user_badges")
export class UserBadge extends BaseEntity {
  @ManyToOne(() => User, (user) => user.userBadges, { onDelete: "CASCADE" })
  @JoinColumn({ name: "userId" })
  user!: User;

  @ManyToOne(() => Badge, (badge) => badge.userBadges, { onDelete: "CASCADE" })
  @JoinColumn({ name: "badgeId" })
  badge!: Badge;

  @Column({ type: "datetime" })
  earnedAt!: Date;
}
