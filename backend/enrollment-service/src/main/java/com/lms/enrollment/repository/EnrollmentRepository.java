package com.lms.enrollment.repository;

import java.util.List;

import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.JpaRepository;

import com.lms.enrollment.entity.Enrollment;

@Repository
public interface EnrollmentRepository
        extends JpaRepository<Enrollment, Integer> {

    boolean existsByStudentIdAndCourseId(
            Integer studentId, Integer courseId);

    List<Enrollment> findByStudentId(Integer studentId);

    List<Enrollment> findByCourseId(Integer courseId);

    Enrollment findByStudentIdAndCourseId(
            Integer studentId, Integer courseId);
}