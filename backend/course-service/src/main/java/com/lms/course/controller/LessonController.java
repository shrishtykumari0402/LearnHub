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
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.RequestHeader;

import com.lms.course.service.LessonService;
import com.lms.course.dto.LessonRequest;
import com.lms.course.dto.LessonResponse;

@RestController
@RequestMapping("/api/lessons")
public class LessonController {

    private final LessonService lessonService;

    public LessonController(LessonService lessonService) {

        this.lessonService = lessonService;
    }

    // Trainer - Create Lesson

    @PostMapping("/course/{courseId}")
    public LessonResponse createLesson(
            @PathVariable Integer courseId,
            @RequestBody LessonRequest request,
            @AuthenticationPrincipal Jwt jwt) {

        Number trainerId = jwt.getClaim("id");

        return lessonService.createLesson(
                courseId, request, trainerId.intValue());
    }

    // Trainer - View All Lessons

    @GetMapping("/course/{courseId}")
    public List<LessonResponse> getLessons(
            @PathVariable Integer courseId,
            @AuthenticationPrincipal Jwt jwt) {

        Number trainerId = jwt.getClaim("id");

        return lessonService.getLessons(
                courseId, trainerId.intValue());
    }

    // Trainer - Update Lesson

    @PutMapping("/{lessonId}")
    public LessonResponse updateLesson(
            @PathVariable Integer lessonId,
            @RequestBody LessonRequest request,
            @AuthenticationPrincipal Jwt jwt) {

        Number trainerId = jwt.getClaim("id");

        return lessonService.updateLesson(
                lessonId, request, trainerId.intValue());
    }

    // Trainer - Delete Lesson

    @DeleteMapping("/{lessonId}")
    public String deleteLesson(
            @PathVariable Integer lessonId,
            @AuthenticationPrincipal Jwt jwt) {

        Number trainerId = jwt.getClaim("id");

        return lessonService.deleteLesson(
                lessonId, trainerId.intValue());
    }
 // Student - View Course Lessons

    @GetMapping("/student/course/{courseId}")
    public List<LessonResponse> getStudentLessons(
            @PathVariable Integer courseId,
            @AuthenticationPrincipal Jwt jwt,
            @RequestHeader("Authorization") String token) {

        Number studentId = jwt.getClaim("id");

        return lessonService.getStudentLessons(
                courseId, studentId.intValue(), token);
    }
}