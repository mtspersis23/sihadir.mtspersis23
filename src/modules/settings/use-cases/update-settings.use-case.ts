import { SettingsRepository } from "../repositories/settings.repository";
import { UpdateSettingsSchema, UpdateSettingsInput } from "../schemas/settings.schema";

export class UpdateSettingsUseCase {
  constructor(private repo = new SettingsRepository()) {}

  async execute(input: UpdateSettingsInput) {
    const result = UpdateSettingsSchema.safeParse(input);
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }

    return this.repo.updateSettings(result.data);
  }
}
