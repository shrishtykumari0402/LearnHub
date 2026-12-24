package com.lms.course.service;

import java.util.List;

import java.util.ArrayList;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;

import com.lms.course.entity.Course;
import com.lms.course.entity.Lesson;
import com.lms.course.repository.CourseRepository;
import com.lms.course.repository.LessonRepository;
import com.lms.course.dto.LessonRequest;
import com.lms.course.dto.LessonResponse;
import com.lms.course.dto.EnrollmentResponse;

@Service
public class LessonService {

	private final LessonRepository lessonRepository;
	private final CourseRepository courseRepository;
	private final RestTemplate restTemplate;

	public LessonService(LessonRepository lessonRepository,
	                     CourseRepository courseRepository,
	                     RestTemplate restTemplate) {

	    this.lessonRepository = lessonRepository;
	    this.courseRepository = courseRepository;
	    this.restTemplate = restTemplate;
	}

    // Check Assigned Trainer

    private void checkTrainer(Integer courseId, Integer trainerId) {

        Course course = courseRepository.findById(courseId).orElse(null);

        if (course == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Course not found");
        }

        if (course.getTrainerId() == null ||
                !course.getTrainerId().equals(trainerId)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Course not assigned to you");
        }
    }

    // Validate Lesson Details

    private void validateLesson(LessonRequest request) {

        if (request.getLessonTitle() == null ||
                request.getLessonTitle().isBlank() ||
                request.getLessonTitle().length() > 255) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid lesson title");
        }

        if (request.getLessonDescription() == null ||
                request.getLessonDescription().isBlank() ||
                request.getLessonDescription().length() > 2000) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid lesson description");
        }

        if (request.getLessonOrder() == null ||
                request.getLessonOrder() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid lesson order");
        }

        if (request.getVideoUrl() != null &&
                request.getVideoUrl().length() > 1000) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Video URL too long");
        }

        if (request.getDocumentUrl() != null &&
                request.getDocumentUrl().length() > 1000) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Document URL too long");
        }
    }

    // Convert Lesson to LessonResponse

    private LessonResponse getResponse(Lesson lesson) {

        LessonResponse response = new LessonResponse();

        response.setId(lesson.getId());
        response.setCourseId(lesson.getCourseId());
        response.setLessonTitle(lesson.getLessonTitle());
        response.setLessonDescription(lesson.getLessonDescription());
        response.setVideoUrl(lesson.getVideoUrl());
        response.setDocumentUrl(lesson.getDocumentUrl());
        response.setLessonOrder(lesson.getLessonOrder());

        return response;
    }

    // Trainer - Create Lesson

    public LessonResponse createLesson(Integer courseId,
            LessonRequest request, Integer trainerId) {

        checkTrainer(courseId, trainerId);

        validateLesson(request);

        Lesson lesson = new Lesson();

        lesson.setCourseId(courseId);
        lesson.setLessonTitle(request.getLessonTitle());
        lesson.setLessonDescription(request.getLessonDescription());
        lesson.setVideoUrl(request.getVideoUrl());
        lesson.setDocumentUrl(request.getDocumentUrl());
        lesson.setLessonOrder(request.getLessonOrder());

        lesson = lessonRepository.save(lesson);

        return getResponse(lesson);
    }

    // Trainer - View All Lessons

    public List<LessonResponse> getLessons(
            Integer courseId, Integer trainerId) {

        checkTrainer(courseId, trainerId);

        List<Lesson> lessons =
                lessonRepository.findByCourseIdOrderByLessonOrderAsc(courseId);

        List<LessonResponse> responses = new ArrayList<>();

        for (Lesson lesson : lessons) {

            responses.add(getResponse(lesson));
        }

        return responses;
    }

    // Trainer - Update Lesson

    public LessonResponse updateLesson(Integer lessonId,
            LessonRequest request, Integer trainerId) {

        Lesson lesson = lessonRepository.findById(lessonId).orElse(null);

        if (lesson == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Lesson not found");
        }

        checkTrainer(lesson.getCourseId(), trainerId);

        validateLesson(request);

        lesson.setLessonTitle(request.getLessonTitle());
        lesson.setLessonDescription(request.getLessonDescription());
        lesson.setVideoUrl(request.getVideoUrl());
        lesson.setDocumentUrl(request.getDocumentUrl());
        lesson.setLessonOrder(request.getLessonOrder());

        lesson = lessonRepository.save(lesson);

        return getResponse(lesson);
    }

    // Trainer - Delete Lesson

    public String deleteLesson(Integer lessonId, Integer trainerId) {

        Lesson lesson = lessonRepository.findById(lessonId).orElse(null);

        if (lesson == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Lesson not found");
        }

        checkTrainer(lesson.getCourseId(), trainerId);

        lessonRepository.delete(lesson);

        return "Lesson deleted successfully";
    }
 // Student - View Enrolled Course Lessons

    public List<LessonResponse> getStudentLessons(
            Integer courseId, Integer studentId, String token) {

        HttpHeaders headers = new HttpHeaders();

        headers.set("Authorization", token);

        HttpEntity<Void> entity = new HttpEntity<>(headers);

        String url =
                "http://enrollment-service/api/enrollments/my-courses";

        EnrollmentResponse[] enrollments;

        try {

            ResponseEntity<EnrollmentResponse[]> result =
                    restTemplate.exchange(url, HttpMethod.GET,
                            entity, EnrollmentResponse[].class);

            enrollments = result.getBody();

        } catch (RestClientException | IllegalStateException e) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Unable to verify enrollment");
        }

        boolean enrolled = false;

        if (enrollments != null) {

            for (EnrollmentResponse enrollment : enrollments) {

                if (courseId.equals(enrollment.getCourseId()) &&
                        studentId.equals(enrollment.getStudentId()) &&
                        "ACTIVE".equals(enrollment.getEnrollmentStatus())) {

                    enrolled = true;
                    break;
                }
            }
        }

        if (!enrolled) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You are not actively enrolled in this course");
        }

        List<Lesson> lessons =
                lessonRepository.findByCourseIdOrderByLessonOrderAsc(courseId);

        List<LessonResponse> responses = new ArrayList<>();

        for (Lesson lesson : lessons) {

            responses.add(getResponse(lesson));
        }

        return responses;
    }
}