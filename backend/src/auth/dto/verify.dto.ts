import { IsEmail, IsNotEmpty, Length } from 'class-validator';

export class VerifyDto {
  @IsEmail({}, { message: 'Please provide a valid email' })
  email: string;

  @IsNotEmpty({ message: 'Token is required' })
  @Length(6, 6, { message: 'Token must be exactly 6 characters' })
  token: string;
}
