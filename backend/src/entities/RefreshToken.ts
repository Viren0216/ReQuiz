import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";

import { BaseEntity } from "./base/BaseEntity.js";
import { User } from "./User.js";

@Entity("refresh_tokens")
export class RefreshToken extends BaseEntity {
  @Column({
    type: "varchar",
    length: 255,
  })
  tokenHash!: string;

  @Column({
    type: "datetime",
  })
  expiresAt!: Date;

  @Column({
    type: "boolean",
    default: false,
  })
  revoked!: boolean;

  @ManyToOne(
    () => User,
    (user) => user.refreshTokens,
    { onDelete: "CASCADE" }
  )
  @JoinColumn({
    name: "userId",
  })
  user!: User;
}
