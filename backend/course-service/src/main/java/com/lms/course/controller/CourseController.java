package com.lms.course.controller;

import java.util.List;


import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import com.lms.course.service.CourseService;
import com.lms.course.dto.CourseRequest;
import com.lms.course.dto.CourseResponse;
import com.lms.course.dto.AssignTrainerRequest;
import com.lms.course.dto.CourseStatistics;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    // Admin - Create Course

    @PostMapping
    public CourseResponse createCourse(@RequestBody CourseRequest request) {

        return courseService.createCourse(request);
    }

    // Admin - View All Courses

    @GetMapping
    public List<CourseResponse> getAllCourses() {

        return courseService.getAllCourses();
    }

    // Admin - View Course By ID

    @GetMapping("/{id}")
    public CourseResponse getCourseById(@PathVariable Integer id) {

        return courseService.getCourseById(id);
    }

    // Admin - Update Course

    @PutMapping("/{id}")
    public CourseResponse updateCourse(@PathVariable Integer id,
                                      @RequestBody CourseRequest request) {

        return courseService.updateCourse(id, request);
    }

    // Admin - Delete Course

    @DeleteMapping("/{id}")
    public String deleteCourse(@PathVariable Integer id) {

        return courseService.deleteCourse(id);
    }

    // Admin - Assign Trainer

    @PutMapping("/{id}/assign-trainer")
    public CourseResponse assignTrainer(
            @PathVariable Integer id,
            @RequestBody AssignTrainerRequest request,
            @RequestHeader("Authorization") String token) {

        return courseService.assignTrainer(id, request, token);
    }

    // Admin - Activate and Deactivate Course

    @PutMapping("/{id}/status/{status}")
    public CourseResponse updateCourseStatus(
            @PathVariable Integer id,
            @PathVariable String status) {

        return courseService.updateCourseStatus(id, status);
    }

    // Trainer - View Assigned Courses

    @GetMapping("/trainer/assigned")
    public List<CourseResponse> getTrainerCourses(
            @AuthenticationPrincipal Jwt jwt) {

        Number id = jwt.getClaim("id");

        return courseService.getTrainerCourses(id.intValue());
    }

    // Student - View Available Courses

    @GetMapping("/student/available")
    public List<CourseResponse> getActiveCourses() {

        return courseService.getActiveCourses();
    }
 // Admin - Course Statistics

    @GetMapping("/admin/statistics")
    public CourseStatistics getCourseStatistics() {

        return courseService.getCourseStatistics();
    }
}