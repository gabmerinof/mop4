import { InjectRepository } from '@mikro-orm/nestjs';
import { ConflictException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { User } from 'src/core/entities/user.entity';
import type { IUserRepository } from 'src/core/repositories/user.repository.interface';
import { UserRepository } from 'src/infrastructure/database/repositories/user.repository';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
  ) { }

  async register(username: string, password: string, email?: string) {
    const existingUser = await this.userRepository.findByUsername(username);
    if (existingUser)
      throw new ConflictException('El nombre de usuario ya existe');

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await this.userRepository.createUser({
      username,
      password: hashedPassword,
      email,
      userid: ''
    });

    const { password: _, ...result } = user;
    return result;
  }

  async login(username: string, password: string) {
    const user = await this.userRepository.findByUsername(username);

    if (!user)
      throw new UnauthorizedException('Credenciales inválidas');

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid)
      throw new UnauthorizedException('Credenciales inválidas');

    const payload = {
      username: user.username,
      sub: user.userid,
      email: user.email
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      access_token: accessToken,
      user: {
        userid: user.userid,
        username: user.username,
        email: user.email,
      },
    };
  }

  async validateUser(payload: any) {
    return await this.userRepository.findById(payload.sub);
  }
}