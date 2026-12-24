package com.lms.enrollment.controller;

import java.util.List;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import com.lms.enrollment.service.EnrollmentService;
import com.lms.enrollment.dto.EnrollmentRequest;
import com.lms.enrollment.dto.EnrollmentResponse;

@RestController
@RequestMapping("/api/enrollments")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    public EnrollmentController(EnrollmentService enrollmentService) {

        this.enrollmentService = enrollmentService;
    }

    // Student - Enroll in Course

    @PostMapping
    public EnrollmentResponse enrollCourse(
            @RequestBody EnrollmentRequest request,
            @AuthenticationPrincipal Jwt jwt,
            @RequestHeader("Authorization") String token) {

        Number studentId = jwt.getClaim("id");

        return enrollmentService.enrollCourse(
                request, studentId.intValue(), token);
    }

    // Student - View My Courses

    @GetMapping("/my-courses")
    public List<EnrollmentResponse> getMyCourses(
            @AuthenticationPrincipal Jwt jwt) {

        Number studentId = jwt.getClaim("id");

        return enrollmentService.getMyCourses(
                studentId.intValue());
    }

    // Trainer - View Enrolled Students

    @GetMapping("/trainer/course/{courseId}")
    public List<EnrollmentResponse> getEnrolledStudents(
            @PathVariable("courseId") Integer courseId,
            @RequestHeader("Authorization") String token) {

        return enrollmentService.getEnrolledStudents(
                courseId, token);
    }

    // Admin - View All Enrollments

    @GetMapping
    public List<EnrollmentResponse> getAllEnrollments() {

        return enrollmentService.getAllEnrollments();
    }

    // Admin - View Enrollment By ID

    @GetMapping("/{id}")
    public EnrollmentResponse getEnrollmentById(
            @PathVariable("id") Integer id) {

        return enrollmentService.getEnrollmentById(id);
    }

    // Admin - Update Enrollment Status

    @PutMapping("/{id}/status/{status}")
    public EnrollmentResponse updateEnrollmentStatus(
            @PathVariable("id") Integer id,
            @PathVariable("status") String status) {

        return enrollmentService.updateEnrollmentStatus(
                id, status);
    }
}