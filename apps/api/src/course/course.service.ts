import { Injectable } from '@nestjs/common';
import { UpdateCourseDto } from './dto/update-course.dto';
import { CreateCourseDto } from './dto/create-course.dto';
import { CourseRepository } from './course.repository';

@Injectable()
export class CourseService {
  constructor(private readonly repo: CourseRepository) {}

  async create(dto: CreateCourseDto) {
    return this.repo.save(dto);
  }

  async findPublic() {
    return this.repo.findAll();
  }

  async findPublicBySlug(slug: string) {
    return this.repo.findPublicBySlug(slug);
  }

  async update(id: string, dto: UpdateCourseDto) {
    return this.repo.update(id, dto);
  }

  async remove(id: string) {
    return this.repo.remove(id);
  }

  async findOne(id: string) {
    return this.repo.findOne(id);
  }
}
