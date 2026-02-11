import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../auth/schemas/user.schema';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfileService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async getProfile(userId: string) {
    const user = await this.userModel.findById(userId);
    if (!user) throw new NotFoundException('User not found');
    return { message: 'Profile fetched', data: user };
  }

  async updateProfile(userId: string, updateDto: UpdateProfileDto) {
    let zodiac = undefined;
    let horoscope = undefined;

    if (updateDto.birthday) {
      const date = new Date(updateDto.birthday);
      zodiac = this.getZodiac(date.getDate(), date.getMonth() + 1);
      horoscope = this.getChineseHoroscope(date.getFullYear());
    }

    const updatedUser = await this.userModel.findByIdAndUpdate(
      userId,
      { ...updateDto, zodiac, horoscope },
      { new: true }
    );

    return { message: 'Profile updated', data: updatedUser };
  }

  private getZodiac(day: number, month: number): string {
    const signs = ["Capricorn", "Aquarius", "Pisces", "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius"];
    const last_days = [19, 18, 20, 19, 20, 20, 22, 22, 22, 22, 21, 21];
    return (day > last_days[month - 1]) ? signs[month % 12] : signs[month - 1];
  }

  private getChineseHoroscope(year: number): string {
    const animals = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"];
    return animals[(year - 4) % 12];
  }
}