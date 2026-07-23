import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserRepository } from "../repositories/user.repository";
import { LoginSchema, LoginInput } from "../schemas/login.schema";

export class LoginUseCase {
  constructor(private userRepository: UserRepository) {}

  async execute(input: LoginInput) {
    // 1. Validate input
    const result = LoginSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    const { email, password } = result.data;

    // 2. Find user
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error("Email atau password salah");
    }

    // 3. Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error("Email atau password salah");
    }

    // 4. Generate JWT
    const secret = process.env.JWT_SECRET || "sihadir-super-secret-key-123!";
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      secret,
      { expiresIn: "1d" }
    );

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    };
  }
}
