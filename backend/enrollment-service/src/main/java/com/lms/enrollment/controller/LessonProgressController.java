package com.lms.enrollment.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import com.lms.enrollment.service.LessonProgressService;
import com.lms.enrollment.dto.ProgressResponse;

@RestController
@RequestMapping("/api/progress")
public class LessonProgressController {

    private final LessonProgressService progressService;

    public LessonProgressController(
            LessonProgressService progressService) {

        this.progressService = progressService;
    }

    // Student - Mark Lesson Completed

    @PostMapping("/course/{courseId}/lesson/{lessonId}")
    public String completeLesson(
            @PathVariable Integer courseId,
            @PathVariable Integer lessonId,
            @AuthenticationPrincipal Jwt jwt,
            @RequestHeader("Authorization") String token) {

        Number studentId = jwt.getClaim("id");

        return progressService.completeLesson(
                studentId.intValue(), courseId, lessonId, token);
    }

    // Student - View Learning Progress

    @GetMapping("/course/{courseId}")
    public ProgressResponse getProgress(
            @PathVariable Integer courseId,
            @AuthenticationPrincipal Jwt jwt,
            @RequestHeader("Authorization") String token) {

        Number studentId = jwt.getClaim("id");

        return progressService.getProgress(
                studentId.intValue(), courseId, token);
    }
}