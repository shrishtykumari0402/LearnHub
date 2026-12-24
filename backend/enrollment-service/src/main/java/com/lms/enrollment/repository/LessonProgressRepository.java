package com.lms.enrollment.repository;

import java.util.List;

import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.JpaRepository;

import com.lms.enrollment.entity.LessonProgress;

@Repository
public interface LessonProgressRepository
        extends JpaRepository<LessonProgress, Integer> {

    boolean existsByStudentIdAndLessonId(
            Integer studentId, Integer lessonId);

    List<LessonProgress> findByStudentIdAndCourseId(
            Integer studentId, Integer courseId);

    long countByStudentIdAndCourseId(
            Integer studentId, Integer courseId);

    long countByStudentId(Integer studentId);
}