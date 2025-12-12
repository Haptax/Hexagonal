import * as mysql from "mysql2/promise";
import { RowDataPacket } from "mysql2";
import { UserRepository } from "../domain/UserRepository";
import { User } from "../domain/User";
import { UserId } from "../domain/UserId";
import { UserName } from "../domain/UserName";
import { UserEmail } from "../domain/UserEmail";
import { UserCreatedAt } from "../domain/UserCreatedAt";

type MySQLUser = {
  id: string;
  name: string;
  email: string;
  created_at: Date;
};

export class MySQLUserRepository implements UserRepository {
  private pool: mysql.Pool;

  constructor() {
    this.pool = mysql.createPool({
      host: "localhost",
      user: "root",
      password: "",          // <-- vacío porque tu BD no tiene contraseña
      database: "h_ej", 
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }

  async create(user: User): Promise<void> {
    await this.pool.execute(
      "INSERT INTO users (id, name, email) VALUES (?, ?, ?)",
      [user.id.value, user.name.value, user.email.value]
    );
  }

  async getAll(): Promise<User[]> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      "SELECT * FROM users"
    );
    const users = rows as MySQLUser[];
    return users.map((row) => this.mapToDomain(row));
  }

  async getOneById(id: UserId): Promise<User | null> {
    const [rows] = await this.pool.execute<RowDataPacket[]>(
      "SELECT * FROM users WHERE id = ?",
      [id.value]
    );
    const result = rows as MySQLUser[];
    if (result.length === 0) return null;
    return this.mapToDomain(result[0]);
  }

  async edit(user: User): Promise<void> {
    await this.pool.execute(
      "UPDATE users SET name = ?, email = ? WHERE id = ?",
      [user.name.value, user.email.value, user.id.value]
    );
  }

  async delete(id: UserId): Promise<void> {
    await this.pool.execute("DELETE FROM users WHERE id = ?", [id.value]);
  }

  private mapToDomain(user: MySQLUser): User {
    return new User(
      new UserId(user.id),
      new UserName(user.name),
      new UserEmail(user.email),
      new UserCreatedAt(user.created_at)
    );
  }
}
