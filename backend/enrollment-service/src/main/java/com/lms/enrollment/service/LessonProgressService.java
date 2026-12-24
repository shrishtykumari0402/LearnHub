package com.lms.enrollment.service;

import java.util.List;
import java.util.ArrayList;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.dao.DataIntegrityViolationException;

import com.lms.enrollment.entity.Enrollment;
import com.lms.enrollment.entity.LessonProgress;
import com.lms.enrollment.repository.EnrollmentRepository;
import com.lms.enrollment.repository.LessonProgressRepository;
import com.lms.enrollment.dto.LessonResponse;
import com.lms.enrollment.dto.ProgressResponse;

@Service
public class LessonProgressService {

    private final LessonProgressRepository progressRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final RestTemplate restTemplate;

    public LessonProgressService(
            LessonProgressRepository progressRepository,
            EnrollmentRepository enrollmentRepository,
            RestTemplate restTemplate) {

        this.progressRepository = progressRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.restTemplate = restTemplate;
    }

    // Check Student Enrollment

    private void checkEnrollment(Integer studentId, Integer courseId) {

        Enrollment enrollment =
                enrollmentRepository.findByStudentIdAndCourseId(
                        studentId, courseId);

        if (enrollment == null ||
                !"ACTIVE".equals(enrollment.getEnrollmentStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Enrollment is not active");
        }
    }

    // Get Lessons From Course Service

    private List<Integer> getLessonIds(Integer courseId, String token) {

        HttpHeaders headers = new HttpHeaders();

        headers.set("Authorization", token);

        HttpEntity<Void> entity = new HttpEntity<>(headers);

        String url =
                "http://course-service/api/lessons/student/course/"
                + courseId;

        try {

            ResponseEntity<LessonResponse[]> result =
                    restTemplate.exchange(url, HttpMethod.GET,
                            entity, LessonResponse[].class);

            LessonResponse[] lessons = result.getBody();

            List<Integer> lessonIds = new ArrayList<>();

            if (lessons != null) {

                for (LessonResponse lesson : lessons) {

                    lessonIds.add(lesson.getId());
                }
            }

            return lessonIds;

        } catch (RestClientException | IllegalStateException e) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Unable to fetch lessons");
        }
    }

    // Student - Mark Lesson Completed

    public String completeLesson(Integer studentId,
            Integer courseId, Integer lessonId, String token) {

        checkEnrollment(studentId, courseId);

        List<Integer> lessonIds = getLessonIds(courseId, token);

        if (!lessonIds.contains(lessonId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Lesson not found");
        }

        if (progressRepository.existsByStudentIdAndLessonId(
                studentId, lessonId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Lesson already completed");
        }

        LessonProgress progress = new LessonProgress();

        progress.setStudentId(studentId);
        progress.setCourseId(courseId);
        progress.setLessonId(lessonId);

        try {

            progressRepository.save(progress);

        } catch (DataIntegrityViolationException e) {

            if (progressRepository.existsByStudentIdAndLessonId(
                    studentId, lessonId)) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "Lesson already completed");
            }

            throw e;
        }

        return "Lesson completed successfully";
    }

    // Student - View Learning Progress

    public ProgressResponse getProgress(Integer studentId,
            Integer courseId, String token) {

        checkEnrollment(studentId, courseId);

        List<Integer> lessonIds = getLessonIds(courseId, token);

        List<LessonProgress> progressList =
                progressRepository.findByStudentIdAndCourseId(
                        studentId, courseId);

        List<Integer> completedLessonIds = new ArrayList<>();

        for (LessonProgress progress : progressList) {

            if (lessonIds.contains(progress.getLessonId())
                    && !completedLessonIds.contains(
                            progress.getLessonId())) {

                completedLessonIds.add(progress.getLessonId());
            }
        }

        int totalLessons = lessonIds.size();

        int completedLessons = completedLessonIds.size();

        double percentage = 0;

        if (totalLessons > 0) {

            percentage = (completedLessons * 100.0) / totalLessons;
        }

        ProgressResponse response = new ProgressResponse();

        response.setCourseId(courseId);
        response.setTotalLessons(totalLessons);
        response.setCompletedLessons(completedLessons);
        response.setProgressPercentage(percentage);
        response.setCompletedLessonIds(completedLessonIds);

        return response;
    }
}