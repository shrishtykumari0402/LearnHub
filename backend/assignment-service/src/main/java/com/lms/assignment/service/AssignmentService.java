package com.lms.assignment.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import com.lms.assignment.dto.AssignmentRequest;
import com.lms.assignment.dto.AssignmentResponse;
import com.lms.assignment.dto.CourseResponse;
import com.lms.assignment.dto.EnrollmentResponse;
import com.lms.assignment.entity.Assignment;
import com.lms.assignment.repository.AssignmentRepository;

@Service
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;

    private final RestTemplate restTemplate;

    public AssignmentService(
            AssignmentRepository assignmentRepository,
            RestTemplate restTemplate) {

        this.assignmentRepository = assignmentRepository;
        this.restTemplate = restTemplate;
    }

    // Check trainer's assigned course

    public void checkTrainerCourse(Integer courseId, String token) {

        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", token);

        HttpEntity<Void> entity = new HttpEntity<>(headers);

        String url = "http://course-service/api/courses/trainer/assigned";

        ResponseEntity<CourseResponse[]> response =
                restTemplate.exchange(url, HttpMethod.GET,
                        entity, CourseResponse[].class);

        CourseResponse[] courses = response.getBody();

        if (courses != null) {

            for (CourseResponse course : courses) {

                if (courseId.equals(course.getId())) {
                    return;
                }
            }
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Course is not assigned to you");
    }

    // Check student enrollment

    public void checkStudentEnrollment(Integer courseId, String token) {

        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", token);

        HttpEntity<Void> entity = new HttpEntity<>(headers);

        String url = "http://enrollment-service/api/enrollments/my-courses";

        ResponseEntity<EnrollmentResponse[]> response =
                restTemplate.exchange(url, HttpMethod.GET,
                        entity, EnrollmentResponse[].class);

        EnrollmentResponse[] enrollments = response.getBody();

        if (enrollments != null) {

            for (EnrollmentResponse enrollment : enrollments) {

                if (courseId.equals(enrollment.getCourseId())
                        && "ACTIVE".equals(enrollment.getEnrollmentStatus())) {

                    return;
                }
            }
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "You are not actively enrolled in this course");
    }

    // Trainer creates assignment

    public AssignmentResponse createAssignment(
            AssignmentRequest request, String token) {

        checkTrainerCourse(request.getCourseId(), token);

        Assignment assignment = new Assignment();

        assignment.setCourseId(request.getCourseId());
        assignment.setAssignmentTitle(request.getAssignmentTitle());
        assignment.setDescription(request.getDescription());
        assignment.setDueDate(request.getDueDate());
        assignment.setTotalMarks(request.getTotalMarks());

        Assignment savedAssignment =
                assignmentRepository.save(assignment);

        return convertToResponse(savedAssignment);
    }

    // Trainer views assignments

    public List<AssignmentResponse> getTrainerAssignments(
            Integer courseId, String token) {

        checkTrainerCourse(courseId, token);

        return getAssignmentsByCourse(courseId);
    }

    // Student views assignments

    public List<AssignmentResponse> getStudentAssignments(
            Integer courseId, String token) {

        checkStudentEnrollment(courseId, token);

        return getAssignmentsByCourse(courseId);
    }

    // Get assignments using course ID

    private List<AssignmentResponse> getAssignmentsByCourse(
            Integer courseId) {

        List<Assignment> assignments =
                assignmentRepository.findByCourseId(courseId);

        List<AssignmentResponse> responses = new ArrayList<>();

        for (Assignment assignment : assignments) {

            responses.add(convertToResponse(assignment));
        }

        return responses;
    }

    // Convert entity to response

    private AssignmentResponse convertToResponse(
            Assignment assignment) {

        AssignmentResponse response = new AssignmentResponse();

        response.setId(assignment.getId());
        response.setCourseId(assignment.getCourseId());
        response.setAssignmentTitle(assignment.getAssignmentTitle());
        response.setDescription(assignment.getDescription());
        response.setDueDate(assignment.getDueDate());
        response.setTotalMarks(assignment.getTotalMarks());

        return response;
    }
}