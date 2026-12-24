package com.lms.enrollment.service;

import java.util.List;
import java.util.ArrayList;
import java.util.Map;
import java.util.HashMap;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.dao.DataIntegrityViolationException;

import com.lms.enrollment.entity.Enrollment;
import com.lms.enrollment.repository.EnrollmentRepository;
import com.lms.enrollment.dto.EnrollmentRequest;
import com.lms.enrollment.dto.EnrollmentResponse;
import com.lms.enrollment.dto.CourseResponse;

@Service
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final RestTemplate restTemplate;

    @Value("${notification.api.key}")
    private String apiKey;

    public EnrollmentService(EnrollmentRepository enrollmentRepository,
                             RestTemplate restTemplate) {

        this.enrollmentRepository = enrollmentRepository;
        this.restTemplate = restTemplate;
    }

    // Convert Enrollment to EnrollmentResponse

    private EnrollmentResponse getResponse(Enrollment enrollment) {

        EnrollmentResponse response = new EnrollmentResponse();

        response.setId(enrollment.getId());
        response.setStudentId(enrollment.getStudentId());
        response.setCourseId(enrollment.getCourseId());
        response.setEnrollmentDate(enrollment.getEnrollmentDate());
        response.setEnrollmentStatus(enrollment.getEnrollmentStatus());

        return response;
    }

    // Check Course Availability

    private CourseResponse checkCourse(Integer courseId, String token) {

        HttpHeaders headers = new HttpHeaders();

        headers.set("Authorization", token);

        HttpEntity<Void> entity = new HttpEntity<>(headers);

        String url =
                "http://course-service/api/courses/student/available";

        CourseResponse[] courses;

        try {

            ResponseEntity<CourseResponse[]> result =
                    restTemplate.exchange(url, HttpMethod.GET,
                            entity, CourseResponse[].class);

            courses = result.getBody();

        } catch (RestClientException | IllegalStateException e) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Unable to verify course");
        }

        if (courses != null) {

            for (CourseResponse course : courses) {

                if (courseId.equals(course.getId()) &&
                        "ACTIVE".equals(course.getCourseStatus())) {

                    return course;
                }
            }
        }

        throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Course not available");
    }

    // Trainer - Check Assigned Course

    private void checkTrainerCourse(
            Integer courseId, String token) {

        HttpHeaders headers = new HttpHeaders();

        headers.set("Authorization", token);

        HttpEntity<Void> entity = new HttpEntity<>(headers);

        String url =
                "http://course-service/api/courses/trainer/assigned";

        CourseResponse[] courses;

        try {

            ResponseEntity<CourseResponse[]> result =
                    restTemplate.exchange(url, HttpMethod.GET,
                            entity, CourseResponse[].class);

            courses = result.getBody();

        } catch (HttpClientErrorException e) {

            if (e.getStatusCode().value() == 401 ||
                    e.getStatusCode().value() == 403) {

                throw new ResponseStatusException(
                        e.getStatusCode(), "Access denied");
            }

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Unable to verify assigned course");

        } catch (RestClientException | IllegalStateException e) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Unable to verify assigned course");
        }

        if (courses != null) {

            for (CourseResponse course : courses) {

                if (courseId.equals(course.getId())) {

                    return;
                }
            }
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Course is not assigned to this trainer");
    }

    // Get Student Email from User Service

    private String getStudentEmail(String token) {

        HttpHeaders headers = new HttpHeaders();

        headers.set("Authorization", token);

        HttpEntity<Void> entity = new HttpEntity<>(headers);

        String url = "http://user-service/profile";

        Map<?, ?> response = restTemplate.exchange(
                url, HttpMethod.GET, entity, Map.class).getBody();

        if (response == null || response.get("email") == null) {

            throw new IllegalStateException(
                    "Student email not found");
        }

        return response.get("email").toString();
    }

    // Send Enrollment Email

    private void sendEnrollmentEmail(
            String email, String courseName) {

        String url =
                "http://notification-service/api/notifications/enrollment";

        HttpHeaders headers = new HttpHeaders();

        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("X-API-KEY", apiKey);

        Map<String, String> body = new HashMap<>();

        body.put("email", email);
        body.put("courseName", courseName);

        HttpEntity<Map<String, String>> request =
                new HttpEntity<>(body, headers);

        restTemplate.postForObject(url, request, String.class);
    }

    // Student - Enroll in Course

    public EnrollmentResponse enrollCourse(
            EnrollmentRequest request, Integer studentId, String token) {

        if (request.getCourseId() == null ||
                request.getCourseId() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid course ID");
        }

        if (enrollmentRepository.existsByStudentIdAndCourseId(
                studentId, request.getCourseId())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Already enrolled in this course");
        }

        CourseResponse course =
                checkCourse(request.getCourseId(), token);

        Enrollment enrollment = new Enrollment();

        enrollment.setStudentId(studentId);
        enrollment.setCourseId(request.getCourseId());
        enrollment.setEnrollmentStatus("ACTIVE");

        try {

            enrollment = enrollmentRepository.save(enrollment);

        } catch (DataIntegrityViolationException e) {

            if (enrollmentRepository.existsByStudentIdAndCourseId(
                    studentId, request.getCourseId())) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Already enrolled in this course");
            }

            throw e;
        }

        // Send automatic enrollment email

        try {

            String email = getStudentEmail(token);

            sendEnrollmentEmail(email, course.getCourseName());

        } catch (RestClientException | IllegalStateException e) {

            System.out.println(
                    "Enrollment email could not be sent: "
                    + e.getClass().getSimpleName());
        }

        return getResponse(enrollment);
    }

    // Student - View My Enrollments

    public List<EnrollmentResponse> getMyCourses(Integer studentId) {

        List<Enrollment> enrollments =
                enrollmentRepository.findByStudentId(studentId);

        List<EnrollmentResponse> responses = new ArrayList<>();

        for (Enrollment enrollment : enrollments) {

            responses.add(getResponse(enrollment));
        }

        return responses;
    }

    // Trainer - View Enrolled Students

    public List<EnrollmentResponse> getEnrolledStudents(
            Integer courseId, String token) {

        if (courseId == null || courseId <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid course ID");
        }

        checkTrainerCourse(courseId, token);

        List<Enrollment> enrollments =
                enrollmentRepository.findByCourseId(courseId);

        List<EnrollmentResponse> responses = new ArrayList<>();

        for (Enrollment enrollment : enrollments) {

            if ("ACTIVE".equals(enrollment.getEnrollmentStatus())) {

                responses.add(getResponse(enrollment));
            }
        }

        return responses;
    }

    // Admin - View All Enrollments

    public List<EnrollmentResponse> getAllEnrollments() {

        List<Enrollment> enrollments =
                enrollmentRepository.findAll();

        List<EnrollmentResponse> responses = new ArrayList<>();

        for (Enrollment enrollment : enrollments) {

            responses.add(getResponse(enrollment));
        }

        return responses;
    }

    // Admin - View Enrollment By ID

    public EnrollmentResponse getEnrollmentById(Integer id) {

        Enrollment enrollment =
                enrollmentRepository.findById(id).orElse(null);

        if (enrollment == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Enrollment not found");
        }

        return getResponse(enrollment);
    }

    // Admin - Update Enrollment Status

    public EnrollmentResponse updateEnrollmentStatus(
            Integer id, String status) {

        Enrollment enrollment =
                enrollmentRepository.findById(id).orElse(null);

        if (enrollment == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Enrollment not found");
        }

        if (!"ACTIVE".equals(status) &&
                !"INACTIVE".equals(status)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid enrollment status");
        }

        enrollment.setEnrollmentStatus(status);

        enrollment = enrollmentRepository.save(enrollment);

        return getResponse(enrollment);
    }
}