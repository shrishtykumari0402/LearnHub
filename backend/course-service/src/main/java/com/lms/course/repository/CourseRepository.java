package com.lms.course.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.lms.course.entity.Course;

@Repository
public interface CourseRepository extends JpaRepository<Course, Integer> {

    List<Course> findByTrainerId(Integer trainerId);

    List<Course> findByCourseStatus(String courseStatus);
    long countByCourseStatus(String courseStatus);

}