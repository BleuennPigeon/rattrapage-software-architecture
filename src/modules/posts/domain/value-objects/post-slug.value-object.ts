export class PostSlug {
  private readonly value: string;

  constructor(input: string) {
    this.validate(input);
    this.value = input;
  }

  public toString(): string {
    return this.value;
  }

  private validate(input: string): void {
    if (!input || input.length < 3 || input.length > 100) {
      throw new Error('Slug must be between 3 and 100 characters');
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input)) {
      throw new Error('Slug format is invalid');
    }
  }
}
