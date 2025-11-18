import { EntityRepository, RequiredEntityData } from '@mikro-orm/postgresql';
import { User } from '../../../core/entities/user.entity';
import { IUserRepository } from '../../../core/repositories/user.repository.interface';

export class UserRepository extends EntityRepository<User> implements IUserRepository {
  
  async findByUsername(username: string): Promise<User | null> {
    return this.findOne({ username });
  }

  async findById(userid: string): Promise<User | null> {
    return this.findOne({ userid });
  }

  async createUser(userData: RequiredEntityData<User>): Promise<User> {
    const user = this.create(userData);
    await this.getEntityManager().persistAndFlush(user);
    return user;
  }

  async save(user: User): Promise<User> {
    await this.getEntityManager().persistAndFlush(user);
    return user;
  }
}