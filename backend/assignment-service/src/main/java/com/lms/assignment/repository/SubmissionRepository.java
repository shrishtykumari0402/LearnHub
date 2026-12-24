package com.lms.assignment.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.lms.assignment.entity.Submission;

public interface SubmissionRepository 
        extends JpaRepository<Submission, Integer> {

    List<Submission> findByAssignmentId(Integer assignmentId);

    List<Submission> findByStudentId(Integer studentId);

    boolean existsByAssignmentIdAndStudentId(
            Integer assignmentId, Integer studentId);

    Optional<Submission> findByAssignmentIdAndStudentId(
            Integer assignmentId, Integer studentId);

}