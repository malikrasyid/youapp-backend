import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { ProfileService } from './profile.service';
import { User } from '../auth/schemas/user.schema';

describe('ProfileService', () => {
  let service: ProfileService;
  let model: any;

  // Mocking the Mongoose Model
  const mockUserModel = {
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProfileService,
        {
          provide: getModelToken(User.name),
          useValue: mockUserModel,
        },
      ],
    }).compile();

    service = module.get<ProfileService>(ProfileService);
    model = module.get(getModelToken(User.name));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Zodiac Logic', () => {
    it('should return Leo for August 12', () => {
      // Accessing private method for testing logic
      const result = (service as any).getZodiac(12, 8);
      expect(result).toBe('Leo');
    });

    it('should return Capricorn for January 5', () => {
      const result = (service as any).getZodiac(5, 1);
      expect(result).toBe('Capricorn');
    });
  });

  describe('Horoscope Logic', () => {
    it('should return Dragon for 1988', () => {
      const result = (service as any).getChineseHoroscope(1988);
      expect(result).toBe('Dragon');
    });

    it('should return Snake for 2001', () => {
      const result = (service as any).getChineseHoroscope(2001);
      expect(result).toBe('Snake');
    });
  });
});