import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Profile } from '../entities/profile.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Profile)
    private usersRepository: Repository<Profile>,
    private jwtService: JwtService
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.usersRepository.findOne({
      where: { email: email.toLowerCase() },
      relations: { organization: true }
    });
    if (user && await bcrypt.compare(pass, user.password_hash)) {
      if (!user.is_active) throw new UnauthorizedException('Account deactivated');
      const { password_hash, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: any) {
    const payload = {
      email: user.email,
      sub: user.id,
      role: user.role,
      organization_id: user.organization_id ?? null,
    };
    return {
      access_token: this.jwtService.sign(payload),
      user
    };
  }

  async register(email: string, password: string): Promise<{ message: string }> {
    if (!email || !password) {
      throw new BadRequestException('Email and password are required.');
    }
    if (password.length < 6) {
      throw new BadRequestException('Password must be at least 6 characters.');
    }

    const emailNorm = email.trim().toLowerCase();
    const existing = await this.usersRepository.findOne({ where: { email: emailNorm } });
    if (existing) {
      throw new ConflictException('An account with this email already exists. Try signing in instead.');
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const profile = this.usersRepository.create({
      email: emailNorm,
      password_hash,
      full_name: '',
      role: 'viewer',
      profile_status: 'pending_setup',
      is_active: true,
      email_verified: true,
    });
    await this.usersRepository.save(profile);

    return { message: 'Account created. Please sign in to complete your profile.' };
  }

  async updateProfile(userId: string, data: { full_name?: string }): Promise<Profile | null> {
    await this.usersRepository.update(userId, data);
    return this.usersRepository.findOne({ where: { id: userId }, relations: { organization: true } });
  }
}
