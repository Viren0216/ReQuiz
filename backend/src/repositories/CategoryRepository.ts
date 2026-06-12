import { AppDataSource } from "../config/database.js";
import { Category } from "../entities/Category.js";

export class CategoryRepository {
  private repository = AppDataSource.getRepository(Category);

  async create(categoryData: Partial<Category>): Promise<Category> {
    const category = this.repository.create(categoryData);
    return await this.repository.save(category);
  }

  async findAll(): Promise<Category[]> {
    return await this.repository.find({ relations: { quizzes: true } });
  }

  async findById(id: number): Promise<Category | null> {
    return await this.repository.findOne({ where: { id }, relations: { quizzes: true } });
  }

  async findByName(name: string): Promise<Category | null> {
    return await this.repository.findOne({ where: { name } });
  }

  async save(category: Category): Promise<Category> {
    return await this.repository.save(category);
  }

  async delete(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}
