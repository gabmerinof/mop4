import { Entity, PrimaryKey, Property, Unique, OneToMany, Collection } from '@mikro-orm/postgresql';
import { Point } from './point.entity';
import { UserRepository } from 'src/infrastructure/database/repositories/user.repository';

@Entity({ tableName: 'users', repository: () => UserRepository })
export class User {
  @PrimaryKey({ type: 'uuid', defaultRaw: 'gen_random_uuid()' })
  userid!: string;

  @Property()
  @Unique()
  username!: string;

  @Property()
  email?: string;

  @Property()
  password!: string;

  @OneToMany(() => Point, point => point.user)
  points? = new Collection<Point>(this);

  @Property()
  createdAt?: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt?: Date = new Date();

  toJSON() {
    const { password, points, ...userWithoutPassword } = this;
    return userWithoutPassword;
  }

  constructor(username: string, password: string, email?: string) {
    this.username = username;
    this.password = password;
    this.email = email;
  }
}