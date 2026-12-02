import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @ApiProperty({ example: '123456', description: 'Mật khẩu mới (tối thiểu 6 ký tự)' })
  @IsNotEmpty({ message: 'Mật khẩu mới không được để trống.' })
  @IsString({ message: 'Mật khẩu mới phải là chuỗi.' })
  @MinLength(6, { message: 'Mật khẩu mới phải từ 6 ký tự trở lên.' })
  matKhauMoi: string;
}
